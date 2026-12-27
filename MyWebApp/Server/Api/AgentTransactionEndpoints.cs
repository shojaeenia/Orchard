using System.Net.Mail;
using System.Security.Claims;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using MyWebApp.Data;
using MyWebApp.Security;
using OrchardCore.ContentManagement;
using OrchardCore.ContentManagement.Records;
using IConfiguration = Microsoft.Extensions.Configuration.IConfiguration;
using ISession = YesSql.ISession;
using YesSql;

namespace MyWebApp.Api;

public static class AgentTransactionEndpoints
{
    public static IEndpointRouteBuilder MapAgentTransactionEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapPost("/api/agents/quotes", async Task<IResult> (
            AgentQuoteCreateRequest request,
            HttpContext context,
            IConfiguration configuration,
            IHostEnvironment environment,
            MyWebAppDbContext db,
            IOptions<RequestLocalizationOptions> localizationOptions,
            [FromServices] ISession session) =>
        {
            if (!context.Request.IsHttps && !environment.IsDevelopment()) return Results.BadRequest(new { error = "Agent API requests require HTTPS." });
            if (!AgentClientAuthenticator.TryAuthenticate(context.Request, configuration, "quotes:create", out var agentClientId))
                return Results.Unauthorized();

            context.Response.Headers.CacheControl = "no-store";
            var idempotencyKey = context.Request.Headers["Idempotency-Key"].ToString().Trim();
            if (idempotencyKey.Length is < 8 or > 128 ||
                idempotencyKey.Any(character => !(char.IsAsciiLetterOrDigit(character) || character is '-' or '_' or '.')))
                return Results.BadRequest(new { error = "A valid Idempotency-Key header (8-128 letters, digits, '-', '_' or '.') is required." });

            var existing = await db.AgentQuoteRequests.AsNoTracking()
                .Where(x => x.AgentClientId == agentClientId && x.IdempotencyKey == idempotencyKey)
                .Select(x => new { x.Id, x.RequestNumber, x.Status, x.CreatedUtc })
                .SingleOrDefaultAsync();
            if (existing is not null)
                return Results.Ok(new { existing.Id, existing.RequestNumber, existing.Status, existing.CreatedUtc, idempotentReplay = true });

            if (request.Items is null || request.Items.Count is < 1 or > 50 ||
                request.Items.Any(item => string.IsNullOrWhiteSpace(item.OrchardContentItemId) ||
                    item.OrchardContentItemId.Length > 256 || item.Quantity is < 1 or > 1000) ||
                request.Items.Select(item => item.OrchardContentItemId).Distinct(StringComparer.Ordinal).Count() != request.Items.Count)
                return Results.BadRequest(new { error = "Quote items must contain 1-50 unique published product IDs with quantities between 1 and 1000." });

            if (request.CustomerNote?.Length > 2000 ||
                request.ExternalCustomerReference?.Length > 128 ||
                request.Consent is null || !request.Consent.Granted ||
                string.IsNullOrWhiteSpace(request.Consent.Reference) || request.Consent.Reference.Length > 128)
                return Results.BadRequest(new { error = "Explicit customer consent, a consent reference, and bounded request details are required." });

            if (!MailAddress.TryCreate(request.ContactEmail, out var email) || email is null ||
                !string.Equals(email.Address, request.ContactEmail.Trim(), StringComparison.OrdinalIgnoreCase) ||
                email.Address.Length > 254)
                return Results.BadRequest(new { error = "A valid customer contact email is required with the customer's consent." });

            var now = DateTime.UtcNow;
            var consentAt = request.Consent.GrantedAtUtc.UtcDateTime;
            if (consentAt > now.AddMinutes(1) || consentAt < now.AddHours(-24))
                return Results.BadRequest(new { error = "Customer consent must have been granted within the last 24 hours." });

            var culture = context.Features.Get<Microsoft.AspNetCore.Localization.IRequestCultureFeature>()?
                .RequestCulture.UICulture.Name ?? localizationOptions.Value.DefaultRequestCulture.UICulture.Name;
            var defaultCulture = localizationOptions.Value.DefaultRequestCulture.UICulture.Name;
            var catalogItems = await session.Query<ContentItem, ContentItemIndex>(
                item => item.ContentType == "Product" && item.Published).ListAsync();
            var catalogNodes = catalogItems.ToDictionary(item => item.ContentItemId,
                item => JsonSerializer.SerializeToNode(item), StringComparer.Ordinal);
            string ItemCulture(ContentItem item) =>
                catalogNodes[item.ContentItemId]?["LocalizationPart"]?["Culture"]?.GetValue<string>() ?? string.Empty;
            string? ItemSet(ContentItem item) =>
                catalogNodes[item.ContentItemId]?["LocalizationPart"]?["LocalizationSet"]?.GetValue<string>();
            var selectedProducts = catalogItems
                .GroupBy(item => string.IsNullOrWhiteSpace(ItemSet(item)) ? item.ContentItemId : ItemSet(item)!,
                    StringComparer.OrdinalIgnoreCase)
                .Select(group => group.FirstOrDefault(item =>
                        string.Equals(ItemCulture(item), culture, StringComparison.OrdinalIgnoreCase))
                    ?? group.FirstOrDefault(item =>
                        string.Equals(ItemCulture(item), defaultCulture, StringComparison.OrdinalIgnoreCase)))
                .Where(item => item is not null).Cast<ContentItem>()
                .Where(item => request.Items.Any(line =>
                    string.Equals(line.OrchardContentItemId, item.ContentItemId, StringComparison.Ordinal)))
                .ToDictionary(item => item.ContentItemId, item => catalogNodes[item.ContentItemId], StringComparer.Ordinal);

            if (selectedProducts.Count != request.Items.Count)
                return Results.BadRequest(new { error = "One or more requested products are not currently published in the selected culture." });

            var quote = new AgentQuoteRequest
            {
                RequestNumber = $"AQR-{now:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..8].ToUpperInvariant()}",
                AgentClientId = agentClientId,
                IdempotencyKey = idempotencyKey,
                ExternalCustomerReference = Clean(request.ExternalCustomerReference),
                ContactEmail = email.Address,
                ConsentReference = request.Consent.Reference.Trim(),
                ConsentGrantedUtc = consentAt,
                Culture = culture,
                CustomerNote = Clean(request.CustomerNote),
                Status = "PendingReview",
                CreatedUtc = now,
                UpdatedUtc = now,
                Items = request.Items.Select(line =>
                {
                    var product = selectedProducts[line.OrchardContentItemId];
                    var productPart = product?["Product"];
                    var name = product?["DisplayText"]?.GetValue<string>() ?? "Product";
                    return new AgentQuoteItem
                    {
                        OrchardContentItemId = line.OrchardContentItemId,
                        ProductCode = ReadText(productPart, "SKU", 64) ?? "PRD-" + line.OrchardContentItemId,
                        ProductName = Limit(name, 250),
                        ProductDescription = ReadText(productPart, "Description", 4000) ?? ReadText(productPart, "Summary", 4000),
                        Quantity = line.Quantity
                    };
                }).ToList()
            };

            db.AgentQuoteRequests.Add(quote);
            try
            {
                await db.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                var replay = await db.AgentQuoteRequests.AsNoTracking()
                    .Where(x => x.AgentClientId == agentClientId && x.IdempotencyKey == idempotencyKey)
                    .Select(x => new { x.Id, x.RequestNumber, x.Status, x.CreatedUtc })
                    .SingleOrDefaultAsync();
                if (replay is null) throw;
                return Results.Ok(new { replay.Id, replay.RequestNumber, replay.Status, replay.CreatedUtc, idempotentReplay = true });
            }

            return Results.Created($"/api/agents/quotes/{quote.Id}", new
            {
                quote.Id, quote.RequestNumber, quote.Status, quote.CreatedUtc,
                message = "Quote request submitted for business review. This does not create an order or reserve stock."
            });
        }).AllowAnonymous().RequireRateLimiting("agent-quotes");

        endpoints.MapGet("/api/agents/quotes/{id:long}", async Task<IResult> (
            long id, HttpContext context, IConfiguration configuration, IHostEnvironment environment, MyWebAppDbContext db) =>
        {
            if (!context.Request.IsHttps && !environment.IsDevelopment()) return Results.BadRequest(new { error = "Agent API requests require HTTPS." });
            if (!AgentClientAuthenticator.TryAuthenticate(context.Request, configuration, "quotes:read", out var agentClientId))
                return Results.Unauthorized();

            context.Response.Headers.CacheControl = "no-store";
            var quote = await db.AgentQuoteRequests.AsNoTracking()
                .Where(item => item.Id == id && item.AgentClientId == agentClientId)
                .Select(item => new
                {
                    item.Id, item.RequestNumber, item.Status, item.Culture, item.CreatedUtc, item.UpdatedUtc,
                    item.CustomerNote, item.QuoteReference, item.QuotedTotal, item.CurrencyCode,
                    item.ValidUntilUtc, item.ResponseNote,
                    items = item.Items.Select(line => new
                    {
                        line.OrchardContentItemId, line.ProductCode, line.ProductName, line.ProductDescription, line.Quantity
                    })
                }).SingleOrDefaultAsync();

            return quote is null ? Results.NotFound() : Results.Ok(quote);
        }).AllowAnonymous().RequireRateLimiting("agent-quotes");

        var admin = endpoints.MapGroup("/api/admin/agent-quotes")
            .RequireAuthorization(policy => policy.RequireRole("Administrator", "SiteManager"));

        admin.MapGet("/", async (MyWebAppDbContext db) =>
            Results.Ok(await db.AgentQuoteRequests.AsNoTracking()
                .OrderBy(item => item.Status == "PendingReview" ? 0 : 1)
                .ThenByDescending(item => item.CreatedUtc)
                .Take(200)
                .Select(item => new
                {
                    item.Id, item.RequestNumber, item.AgentClientId, item.ExternalCustomerReference,
                    item.ContactEmail, item.ConsentReference, item.ConsentGrantedUtc, item.Culture,
                    item.Status, item.CustomerNote, item.CreatedUtc, item.UpdatedUtc,
                    item.QuoteReference, item.QuotedTotal, item.CurrencyCode, item.ValidUntilUtc, item.ResponseNote,
                    items = item.Items.Select(line => new
                    {
                        line.OrchardContentItemId, line.ProductCode, line.ProductName, line.ProductDescription, line.Quantity
                    })
                }).ToListAsync()));

        admin.MapPut("/{id:long}/offer", async Task<IResult> (
            long id, AgentQuoteOfferRequest request, ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            if (string.IsNullOrWhiteSpace(request.QuoteReference) || request.QuoteReference.Length > 64 ||
                request.TotalAmount <= 0 || request.TotalAmount > 9999999999999999m ||
                request.CurrencyCode is null || request.CurrencyCode.Length != 3 ||
                request.CurrencyCode.Any(character => !char.IsAsciiLetter(character)) ||
                request.ValidUntilUtc <= DateTimeOffset.UtcNow ||
                request.ValidUntilUtc > DateTimeOffset.UtcNow.AddDays(90) ||
                (request.PublicNote?.Length ?? 0) > 2000)
                return Results.BadRequest(new { error = "Quote reference, positive total, ISO-style 3-letter currency, expiry within 90 days and bounded note are required." });

            var quote = await db.AgentQuoteRequests.SingleOrDefaultAsync(item => item.Id == id);
            if (quote is null) return Results.NotFound();
            if (quote.Status is "Declined" or "Closed")
                return Results.Conflict(new { error = "A declined or closed quote request cannot receive an offer." });

            quote.QuoteReference = request.QuoteReference.Trim();
            quote.QuotedTotal = request.TotalAmount;
            quote.CurrencyCode = request.CurrencyCode.ToUpperInvariant();
            quote.ValidUntilUtc = request.ValidUntilUtc.UtcDateTime;
            quote.ResponseNote = Clean(request.PublicNote);
            quote.Status = "Quoted";
            quote.ReviewedByOrchardUserId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            quote.ReviewedUtc = DateTime.UtcNow;
            quote.UpdatedUtc = DateTime.UtcNow;
            await db.SaveChangesAsync();

            return Results.Ok(new { quote.Id, quote.RequestNumber, quote.Status, quote.QuoteReference,
                quote.QuotedTotal, quote.CurrencyCode, quote.ValidUntilUtc, quote.ResponseNote });
        });

        admin.MapPut("/{id:long}/status", async Task<IResult> (
            long id, AgentQuoteStatusRequest request, ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            if (request.Status is not ("UnderReview" or "Declined" or "Closed"))
                return Results.BadRequest(new { error = "Status must be UnderReview, Declined or Closed." });
            var quote = await db.AgentQuoteRequests.SingleOrDefaultAsync(item => item.Id == id);
            if (quote is null) return Results.NotFound();
            if (quote.Status == "Quoted" && request.Status != "Closed")
                return Results.Conflict(new { error = "A quoted request can only be closed; issue a revised offer through the offer endpoint." });
            quote.Status = request.Status;
            quote.ReviewedByOrchardUserId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            quote.ReviewedUtc = DateTime.UtcNow;
            quote.UpdatedUtc = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return Results.Ok(new { quote.Id, quote.RequestNumber, quote.Status, quote.UpdatedUtc });
        });

        return endpoints;
    }

    private static string? Clean(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static string Limit(string value, int maxLength) =>
        value.Length <= maxLength ? value : value[..maxLength];

    private static string? ReadText(JsonNode? part, string field, int maxLength)
    {
        var value = part?[field]?["Text"]?.ToString() ?? part?[field]?["Value"]?.ToString();
        if (string.IsNullOrWhiteSpace(value)) return null;
        value = value.Trim();
        return value.Length <= maxLength ? value : value[..maxLength];
    }

    public sealed record AgentQuoteCreateRequest(
        List<AgentQuoteLineInput>? Items,
        string ContactEmail,
        AgentConsentInput? Consent,
        string? ExternalCustomerReference = null,
        string? CustomerNote = null);

    public sealed record AgentQuoteLineInput(string OrchardContentItemId, int Quantity);
    public sealed record AgentConsentInput(bool Granted, string Reference, DateTimeOffset GrantedAtUtc);
    public sealed record AgentQuoteOfferRequest(
        string QuoteReference, decimal TotalAmount, string CurrencyCode,
        DateTimeOffset ValidUntilUtc, string? PublicNote = null);
    public sealed record AgentQuoteStatusRequest(string Status);
}
