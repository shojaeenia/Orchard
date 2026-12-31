using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyWebApp.Data;

namespace MyWebApp.Api;

public static class CommunicationsEndpoints
{
    private static readonly HashSet<string> Channels = new(StringComparer.OrdinalIgnoreCase) { "Sms", "Bale", "Email" };
    private static readonly HashSet<string> Events = new(StringComparer.Ordinal)
    {
        "LoginTwoFactor", "ProductOrderRegistered", "WarrantyStarted"
    };

    public static IEndpointRouteBuilder MapCommunicationsEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var admin = endpoints.MapGroup("/api/admin/communications")
            .WithTags("Communications")
            .RequireAuthorization(policy => policy.RequireRole("Administrator", "SiteManager"));

        admin.MapGet("/providers", async (MyWebAppDbContext db) =>
            Results.Ok(await db.CommunicationProviders.AsNoTracking().OrderBy(x => x.Channel).ThenBy(x => x.Name)
                .Select(x => new ProviderView(x.Id, x.Name, x.Channel, x.SettingsJson, x.IsEnabled,
                    !string.IsNullOrEmpty(x.ProtectedSecrets), x.CreatedUtc, x.UpdatedUtc))
                .ToListAsync()));

        admin.MapPost("/providers", async Task<IResult> (
            ProviderRequest request, MyWebAppDbContext db, IDataProtectionProvider protection) =>
        {
            var channel = NormalizeChannel(request.Channel);
            if (channel is null || string.IsNullOrWhiteSpace(request.Name) || request.Name.Trim().Length > 120)
                return Results.BadRequest(new { error = "نام ارائه‌دهنده یا نوع کانال معتبر نیست." });
            if (!IsJsonObject(request.SettingsJson, 8000))
                return Results.BadRequest(new { error = "تنظیمات ارائه‌دهنده باید یک شیء JSON معتبر و حداکثر ۸۰۰۰ نویسه باشد." });
            if (request.Secrets is { Count: > 0 } && request.Secrets.Any(x =>
                string.IsNullOrWhiteSpace(x.Key) || x.Key.Length > 80 || (x.Value?.Length ?? 0) > 4000))
                return Results.BadRequest(new { error = "اطلاعات محرمانه ارائه‌دهنده معتبر نیست." });
            var name = request.Name.Trim();
            if (await db.CommunicationProviders.AnyAsync(x => x.Channel == channel && x.Name == name))
                return Results.Conflict(new { error = "ارائه‌دهنده‌ای با این نام در این کانال وجود دارد." });
            var protector = protection.CreateProtector("MyWebApp.Communications.ProviderSecrets.v1");
            var secretJson = JsonSerializer.Serialize(request.Secrets ?? new Dictionary<string, string>());
            var provider = new CommunicationProvider
            {
                Name = name, Channel = channel, SettingsJson = request.SettingsJson,
                ProtectedSecrets = protector.Protect(secretJson), IsEnabled = false,
                CreatedUtc = DateTime.UtcNow, UpdatedUtc = DateTime.UtcNow
            };
            db.CommunicationProviders.Add(provider);
            await db.SaveChangesAsync();
            return Results.Created($"/api/admin/communications/providers/{provider.Id}",
                new ProviderView(provider.Id, provider.Name, provider.Channel, provider.SettingsJson,
                    provider.IsEnabled, request.Secrets is { Count: > 0 }, provider.CreatedUtc, provider.UpdatedUtc));
        });

        admin.MapPut("/providers/{id:int}", async Task<IResult> (
            int id, ProviderUpdateRequest request, MyWebAppDbContext db, IDataProtectionProvider protection) =>
        {
            var provider = await db.CommunicationProviders.SingleOrDefaultAsync(x => x.Id == id);
            if (provider is null) return Results.NotFound();
            if (!string.IsNullOrWhiteSpace(request.Name) && request.Name.Trim().Length > 120)
                return Results.BadRequest(new { error = "نام ارائه‌دهنده بیش از حد مجاز است." });
            if (request.SettingsJson is not null && !IsJsonObject(request.SettingsJson, 8000))
                return Results.BadRequest(new { error = "تنظیمات باید یک شیء JSON معتبر باشد." });
            if (request.Secrets is { Count: > 0 })
            {
                if (request.Secrets.Any(x => string.IsNullOrWhiteSpace(x.Key) || x.Key.Length > 80 || (x.Value?.Length ?? 0) > 4000))
                    return Results.BadRequest(new { error = "اطلاعات محرمانه معتبر نیست." });
                var protector = protection.CreateProtector("MyWebApp.Communications.ProviderSecrets.v1");
                provider.ProtectedSecrets = protector.Protect(JsonSerializer.Serialize(request.Secrets));
            }
            if (!string.IsNullOrWhiteSpace(request.Name))
            {
                var normalizedName = request.Name.Trim();
                if (await db.CommunicationProviders.AnyAsync(x => x.Id != id && x.Channel == provider.Channel && x.Name == normalizedName))
                    return Results.Conflict(new { error = "ارائه‌دهنده‌ای با این نام در این کانال وجود دارد." });
                provider.Name = normalizedName;
            }
            if (request.SettingsJson is not null) provider.SettingsJson = request.SettingsJson;
            if (request.IsEnabled == true)
            {
                var otherProviders = await db.CommunicationProviders
                    .Where(x => x.Id != id && x.Channel == provider.Channel && x.IsEnabled).ToListAsync();
                foreach (var other in otherProviders)
                {
                    other.IsEnabled = false;
                    other.UpdatedUtc = DateTime.UtcNow;
                }
            }
            if (request.IsEnabled.HasValue) provider.IsEnabled = request.IsEnabled.Value;
            provider.UpdatedUtc = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return Results.Ok(new ProviderView(provider.Id, provider.Name, provider.Channel,
                provider.SettingsJson, provider.IsEnabled, !string.IsNullOrEmpty(provider.ProtectedSecrets),
                provider.CreatedUtc, provider.UpdatedUtc));
        });

        admin.MapDelete("/providers/{id:int}", async (int id, MyWebAppDbContext db) =>
        {
            var provider = await db.CommunicationProviders.SingleOrDefaultAsync(x => x.Id == id);
            if (provider is null) return Results.NotFound();
            db.CommunicationProviders.Remove(provider);
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        admin.MapPost("/providers/{id:int}/test", async Task<IResult> (
            int id, TestDeliveryRequest request, MyWebAppDbContext db,
            CommunicationDeliveryService delivery, CancellationToken cancellationToken) =>
        {
            if (string.IsNullOrWhiteSpace(request.Destination) || request.Destination.Length > 320)
                return Results.BadRequest(new { error = "مقصد آزمایش معتبر نیست." });
            var provider = await db.CommunicationProviders.AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == id && x.IsEnabled, cancellationToken);
            if (provider is null) return Results.NotFound(new { error = "ارائه‌دهنده فعال پیدا نشد." });
            try
            {
                await delivery.SendAsync(provider, request.Destination.Trim(),
                    string.IsNullOrWhiteSpace(request.Message) ? "پیام آزمایشی سامانه" : request.Message[..Math.Min(request.Message.Length, 500)],
                    cancellationToken);
                return Results.Ok(new { success = true, message = "ارسال آزمایشی با موفقیت به ارائه‌دهنده تحویل شد." });
            }
            catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested) { throw; }
            catch
            {
                return Results.Problem("ارسال آزمایشی انجام نشد. تنظیمات ارائه‌دهنده و گزارش سرور را بررسی کنید.",
                    statusCode: StatusCodes.Status502BadGateway);
            }
        });

        admin.MapGet("/deliveries", async (MyWebAppDbContext db, int? take) =>
        {
            var limit = Math.Clamp(take ?? 100, 1, 200);
            var rows = await db.NotificationOutbox.AsNoTracking().OrderByDescending(x => x.CreatedUtc)
                .Take(limit).Select(x => new
                {
                    x.Id, x.EventKey, x.Channel, x.Status, x.AttemptCount, x.CreatedUtc,
                    x.UpdatedUtc, x.NextAttemptUtc, x.LastError, x.Destination,
                    attempts = x.Attempts.OrderByDescending(a => a.AttemptedUtc)
                        .Select(a => new { a.AttemptedUtc, a.Succeeded, a.Diagnostic }).ToArray()
                }).ToListAsync();
            return Results.Ok(rows.Select(x => new
            {
                x.Id, x.EventKey, x.Channel, x.Status, x.AttemptCount, x.CreatedUtc,
                x.UpdatedUtc, x.NextAttemptUtc, x.LastError,
                destination = x.Destination.Length <= 4 ? "••••" :
                    new string('•', Math.Min(8, x.Destination.Length - 4)) + x.Destination[^4..],
                x.attempts
            }));
        });

        admin.MapPost("/deliveries/{id:long}/retry", async Task<IResult> (
            long id, MyWebAppDbContext db) =>
        {
            var item = await db.NotificationOutbox.SingleOrDefaultAsync(x => x.Id == id);
            if (item is null) return Results.NotFound();
            if (item.Status != "Failed" || string.IsNullOrWhiteSpace(item.MessageBody))
                return Results.Conflict(new { error = "فقط اعلان ناموفق دارای محتوای صف قابل تلاش مجدد است." });
            item.Status = "Pending";
            item.AttemptCount = 0;
            item.NextAttemptUtc = DateTime.UtcNow;
            item.UpdatedUtc = DateTime.UtcNow;
            item.LastError = null;
            await db.SaveChangesAsync();
            return Results.Accepted($"/api/admin/communications/deliveries/{id}", new { item.Id, item.Status });
        });

        admin.MapGet("/policies", async (MyWebAppDbContext db) =>
        {
            var saved = await db.NotificationEventPolicies.AsNoTracking().ToListAsync();
            return Results.Ok(Events.OrderBy(x => x).Select(key =>
            {
                var item = saved.SingleOrDefault(x => x.EventKey == key);
                return new PolicyView(key, item?.IsEnabled ?? false,
                    item is null ? Array.Empty<string>() : JsonSerializer.Deserialize<string[]>(item.ChannelsJson) ?? [],
                    item?.Template ?? "", item?.UpdatedUtc);
            }));
        });

        admin.MapPut("/policies/{eventKey}", async Task<IResult> (
            string eventKey, PolicyRequest request, MyWebAppDbContext db) =>
        {
            if (!Events.Contains(eventKey))
                return Results.BadRequest(new { error = "رویداد اعلان ناشناخته است." });
            var channels = (request.Channels ?? []).Select(NormalizeChannel).ToArray();
            if (channels.Any(x => x is null) || channels.Distinct(StringComparer.OrdinalIgnoreCase).Count() != channels.Length)
                return Results.BadRequest(new { error = "کانال‌ها باید از میان SMS، بله و ایمیل و بدون تکرار انتخاب شوند." });
            var normalizedChannels = channels.Select(x => x!).ToArray();
            if ((request.Template?.Length ?? 0) > 4000)
                return Results.BadRequest(new { error = "قالب پیام بیش از ۴۰۰۰ نویسه است." });
            // LoginTwoFactor remains configuration-only until the secure challenge and delivery flow is deployed.
            var item = await db.NotificationEventPolicies.SingleOrDefaultAsync(x => x.EventKey == eventKey);
            if (item is null)
            {
                item = new NotificationEventPolicy { EventKey = eventKey };
                db.NotificationEventPolicies.Add(item);
            }
            item.IsEnabled = eventKey == "LoginTwoFactor" ? false : request.IsEnabled;
            item.ChannelsJson = JsonSerializer.Serialize(normalizedChannels);
            item.Template = request.Template ?? "";
            item.UpdatedUtc = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return Results.Ok(new PolicyView(item.EventKey, item.IsEnabled, normalizedChannels, item.Template, item.UpdatedUtc));
        });

        return endpoints;
    }

    private static string? NormalizeChannel(string? value) =>
        Channels.FirstOrDefault(x => string.Equals(x, value, StringComparison.OrdinalIgnoreCase));

    private static bool IsJsonObject(string? value, int maxLength)
    {
        if (string.IsNullOrWhiteSpace(value) || value.Length > maxLength) return false;
        try
        {
            if (JsonNode.Parse(value) is not JsonObject root) return false;
            return ContainsNoSecretProperties(root);
        }
        catch (JsonException) { return false; }
    }

    private static bool ContainsNoSecretProperties(JsonNode node)
    {
        if (node is JsonObject obj)
        {
            foreach (var property in obj)
            {
                var key = property.Key.Replace("_", "", StringComparison.Ordinal)
                    .Replace("-", "", StringComparison.Ordinal).ToLowerInvariant();
                if (key.Contains("password", StringComparison.Ordinal) ||
                    key.Contains("secret", StringComparison.Ordinal) ||
                    key.Contains("token", StringComparison.Ordinal) ||
                    key.Contains("apikey", StringComparison.Ordinal) ||
                    key.Contains("credential", StringComparison.Ordinal))
                    return false;
                if (property.Value is not null && !ContainsNoSecretProperties(property.Value)) return false;
            }
        }
        else if (node is JsonArray array)
        {
            foreach (var item in array)
                if (item is not null && !ContainsNoSecretProperties(item)) return false;
        }
        return true;
    }

    public sealed record ProviderRequest(string Name, string Channel, string SettingsJson,
        Dictionary<string, string>? Secrets = null);
    public sealed record ProviderUpdateRequest(string? Name, string? SettingsJson,
        Dictionary<string, string>? Secrets = null, bool? IsEnabled = null);
    public sealed record ProviderView(int Id, string Name, string Channel, string SettingsJson,
        bool IsEnabled, bool HasSecrets, DateTime CreatedUtc, DateTime UpdatedUtc);
    public sealed record PolicyRequest(bool IsEnabled, string[]? Channels, string? Template);
    public sealed record TestDeliveryRequest(string Destination, string? Message);
    public sealed record PolicyView(string EventKey, bool IsEnabled, string[] Channels,
        string Template, DateTime? UpdatedUtc);
}
