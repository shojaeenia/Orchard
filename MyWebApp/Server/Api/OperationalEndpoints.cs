using Microsoft.EntityFrameworkCore;
using MyWebApp.Data;
using MyWebApp.Security;
using System.Security.Claims;
using System.Text.Json;
using System.Text.Json.Nodes;
using OrchardCore.ContentManagement;
using OrchardCore.ContentManagement.Records;
using YesSql;
using IConfiguration = Microsoft.Extensions.Configuration.IConfiguration;
using Microsoft.AspNetCore.RateLimiting;

namespace MyWebApp.Api;

public static class OperationalEndpoints
{
    public static IEndpointRouteBuilder MapOperationalEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapGet("/api/products", async (
            HttpContext context,
            [Microsoft.AspNetCore.Mvc.FromServices] YesSql.ISession session,
            Microsoft.Extensions.Options.IOptions<Microsoft.AspNetCore.Builder.RequestLocalizationOptions> localizationOptions) =>
        {
            var culture = context.Features.Get<Microsoft.AspNetCore.Localization.IRequestCultureFeature>()?
                .RequestCulture.UICulture.Name ?? localizationOptions.Value.DefaultRequestCulture.UICulture.Name;
            var defaultCulture = localizationOptions.Value.DefaultRequestCulture.UICulture.Name;
            var items = await session.Query<ContentItem, ContentItemIndex>(x => x.Published).ListAsync();
            var nodes = items.ToDictionary(x => x.ContentItemId,
                x => JsonSerializer.SerializeToNode(x)!.AsObject(), StringComparer.OrdinalIgnoreCase);

            string ItemCulture(ContentItem item) =>
                nodes[item.ContentItemId]["LocalizationPart"]?["Culture"]?.GetValue<string>() ?? string.Empty;
            string? LocalizationSet(ContentItem item) =>
                nodes[item.ContentItemId]["LocalizationPart"]?["LocalizationSet"]?.GetValue<string>();

            ContentItem? Resolve(ContentItem? item)
            {
                if (item is null) return null;
                if (string.Equals(ItemCulture(item), culture, StringComparison.OrdinalIgnoreCase)) return item;
                var set = LocalizationSet(item);
                if (string.IsNullOrWhiteSpace(set)) return null;
                var candidates = items.Where(x => string.Equals(LocalizationSet(x), set, StringComparison.OrdinalIgnoreCase)).ToArray();
                return candidates.FirstOrDefault(x => string.Equals(ItemCulture(x), culture, StringComparison.OrdinalIgnoreCase))
                    ?? candidates.FirstOrDefault(x => string.Equals(ItemCulture(x), defaultCulture, StringComparison.OrdinalIgnoreCase));
            }

            ContentItem? Find(string? id) => !string.IsNullOrWhiteSpace(id) &&
                items.FirstOrDefault(x => string.Equals(x.ContentItemId, id, StringComparison.OrdinalIgnoreCase)) is { } source
                    ? Resolve(source) : null;
            JsonObject? Part(ContentItem? item) => item is null ? null : nodes[item.ContentItemId][item.ContentType] as JsonObject;
            string Text(JsonObject? part, string field) =>
                part?[field]?["Text"]?.GetValue<string>() ?? part?[field]?["Value"]?.ToString() ?? string.Empty;
            IEnumerable<string> References(JsonObject? part, string field) =>
                (part?[field]?["ContentItemIds"] as JsonArray ?? new JsonArray())
                    .Select(x => x?.GetValue<string>()).OfType<string>();
            string? MediaUrl(JsonObject? field)
            {
                var path = (field?["Paths"] as JsonArray)?.FirstOrDefault()?.GetValue<string>();
                if (string.IsNullOrWhiteSpace(path)) return null;
                return path.StartsWith("/", StringComparison.Ordinal) ? path : "/media/" + path.TrimStart('/');
            }

            var selected = items.Where(x => x.ContentType == "Product")
                .GroupBy(x => string.IsNullOrWhiteSpace(LocalizationSet(x)) ? x.ContentItemId : LocalizationSet(x)!,
                    StringComparer.OrdinalIgnoreCase)
                .Select(group => group.FirstOrDefault(x => string.Equals(ItemCulture(x), culture, StringComparison.OrdinalIgnoreCase))
                    ?? group.FirstOrDefault(x => string.Equals(ItemCulture(x), defaultCulture, StringComparison.OrdinalIgnoreCase)))
                .Where(x => x is not null).Cast<ContentItem>()
                .Select(item =>
                {
                    var part = Part(item);
                    var category = Find(References(part, "Category").FirstOrDefault());
                    var categoryPart = Part(category);
                    var specifications = References(part, "Specifications").Select(Find).Where(x => x is not null).Cast<ContentItem>()
                        .Select(x =>
                        {
                            var feature = Part(x)?["Feature"] as JsonObject ?? Part(x);
                            return new
                            {
                                id = x.ContentItemId,
                                label = Text(feature, "Title") is { Length: > 0 } title ? title : Text(feature, "Label"),
                                description = Text(feature, "Description"),
                                icon = Text(feature, "Icon"),
                                value = Text(feature, "Value") is { Length: > 0 } value ? value : Text(feature, "Value"),
                                valueType = Text(feature, "ValueType"),
                                displayType = Text(feature, "DisplayType"),
                                unit = Text(feature, "Unit"),
                                displayOrder = int.TryParse(Text(feature, "DisplayOrder"), out var order) ? order : int.MaxValue
                            };
                        })
                        .OrderBy(x => x.displayOrder).ToArray();
                    var faqs = References(part, "Faqs").Select(Find).Where(x => x is not null).Cast<ContentItem>()
                        .Select(x => new { id = x.ContentItemId, question = Text(Part(x), "Question"), answer = Text(Part(x), "Answer"),
                            displayOrder = int.TryParse(Text(Part(x), "DisplayOrder"), out var order) ? order : int.MaxValue })
                        .OrderBy(x => x.displayOrder).ToArray();
                    var primaryImage = part?["PrimaryImage"] as JsonObject;
                    return new
                    {
                        id = item.ContentItemId,
                        orchardContentItemId = item.ContentItemId,
                        contentCulture = ItemCulture(item),
                        code = Text(part, "SKU"),
                        name = Limit(item.DisplayText ?? "Product", 250),
                        description = Text(part, "Description"),
                        summary = Text(part, "Summary"),
                        displayOrder = int.TryParse(Text(part, "DisplayOrder"), out var displayOrder) ? displayOrder : int.MaxValue,
                        categoryId = category?.ContentItemId ?? string.Empty,
                        categoryName = category?.DisplayText ?? Text(categoryPart, "Description"),
                        imageUrl = MediaUrl(primaryImage),
                        specifications,
                        faqs
                    };
                })
                .OrderBy(x => x.displayOrder)
                .ToList();
            context.Response.Headers.CacheControl = "no-store";
            return Results.Ok(new { culture, products = selected });
        });

        endpoints.MapGet("/api/profile", async Task<IResult> (ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            var userId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Results.Unauthorized();
            var profile = await db.CustomerProfiles.AsNoTracking().Where(x => x.OrchardUserId == userId)
                .Select(x => new { x.DisplayName, x.Email, x.PhoneNumber, x.Address }).SingleOrDefaultAsync();
            return profile is null ? Results.NotFound() : Results.Ok(profile);
        }).RequireAuthorization();

        endpoints.MapPut("/api/profile", async Task<IResult> (ProfileUpdateRequest request, ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            if (string.IsNullOrWhiteSpace(request.DisplayName)) return Results.BadRequest();
            var userId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Results.Unauthorized();
            var profile = await db.CustomerProfiles.SingleOrDefaultAsync(x => x.OrchardUserId == userId);
            if (profile is null) return Results.NotFound();
            profile.DisplayName = request.DisplayName.Trim(); profile.Address = request.Address?.Trim(); profile.UpdatedUtc = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return Results.Ok(new { profile.DisplayName, profile.Address });
        }).RequireAuthorization();

        endpoints.MapGet("/api/orders/eligibility", async Task<IResult> (ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            var userId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Results.Unauthorized();
            var profile = await db.CustomerProfiles.AsNoTracking().Where(x => x.OrchardUserId == userId)
                .Select(x => new { x.LastOrderSubmittedUtc }).SingleOrDefaultAsync();
            if (profile is null) return Results.Conflict(new { error = "پروفایل مشتری برای این حساب ایجاد نشده است." });
            var availableAt = profile.LastOrderSubmittedUtc?.AddMinutes(15);
            var remainingSeconds = availableAt is null ? 0 : Math.Max(0, (int)Math.Ceiling((availableAt.Value - DateTime.UtcNow).TotalSeconds));
            return Results.Ok(new { canOrder = remainingSeconds == 0, remainingSeconds });
        }).RequireAuthorization();

        endpoints.MapGet("/api/orders", async Task<IResult> (ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            var userId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Results.Unauthorized();
            var profileId = await db.CustomerProfiles.Where(x => x.OrchardUserId == userId).Select(x => (int?)x.Id).SingleOrDefaultAsync();
            if (profileId is null) return Results.Ok(Array.Empty<object>());
            var orders = await db.Orders.AsNoTracking().Where(x => x.CustomerProfileId == profileId).OrderByDescending(x => x.CreatedUtc)
                .Select(x => new { x.Id, x.OrderNumber, x.Culture, status = x.Status.ToString(), x.CreatedUtc, x.CustomerNote,
                    itemCount = x.Items.Count, items = x.Items.Select(i => new { i.OrchardContentItemId, i.ProductName, i.ProductCode, i.ProductDescription, i.UnitPrice, i.CurrencyCode, i.Quantity }),
                    history = x.StatusHistory.OrderByDescending(h => h.ChangedUtc).Select(h => new { status = h.NewStatus.ToString(), h.PublicMessage, h.ChangedUtc }) })
                .ToListAsync();
            return Results.Ok(orders);
        }).RequireAuthorization();

        endpoints.MapPost("/api/orders", async Task<IResult> (
            CreateOrderRequest request, ClaimsPrincipal user, HttpContext context,
            Microsoft.Extensions.Options.IOptions<Microsoft.AspNetCore.Builder.RequestLocalizationOptions> localizationOptions,
            MyWebAppDbContext db, ILocalCaptchaService captcha,
            [Microsoft.AspNetCore.Mvc.FromServices] YesSql.ISession session) =>
        {
            var userId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Results.Unauthorized();
            if (request.Items is null || request.Items.Count == 0 || request.Items.Count > 50 ||
                request.Items.Any(x => string.IsNullOrWhiteSpace(x.OrchardContentItemId) || x.OrchardContentItemId.Length > 256 || x.Quantity < 1 || x.Quantity > 1000) ||
                request.Items.Select(x => x.OrchardContentItemId).Distinct(StringComparer.Ordinal).Count() != request.Items.Count)
                return Results.BadRequest(new { error = "اقلام سفارش نامعتبر است؛ کالاها را بدون تکرار و با تعداد معتبر انتخاب کنید." });
            if ((request.CustomerNote?.Length ?? 0) > 3000)
                return Results.BadRequest(new { error = "توضیحات سفارش بیش از حد مجاز است." });
            var customer = await db.CustomerProfiles.SingleOrDefaultAsync(x => x.OrchardUserId == userId);
            if (customer is null) return Results.Conflict(new { error = "ابتدا پروفایل مشتری را تکمیل کنید." });
            var now = DateTime.UtcNow;
            var availableAt = customer.LastOrderSubmittedUtc?.AddMinutes(15);
            if (availableAt > now)
                return Results.Json(new { error = "پس از ثبت هر سفارش، تا ۱۵ دقیقه امکان ثبت سفارش جدید وجود ندارد.",
                    remainingSeconds = (int)Math.Ceiling((availableAt.Value - now).TotalSeconds) }, statusCode: StatusCodes.Status429TooManyRequests);
            if (!captcha.Validate(request.CaptchaToken, request.CaptchaAnswer))
                return Results.BadRequest(new { error = "پاسخ کپچا اشتباه است یا اعتبار آن تمام شده است. کپچای تازه دریافت کنید." });
            var requestedContentIds = request.Items.Select(x => x.OrchardContentItemId).ToHashSet(StringComparer.Ordinal);
            var culture = context.Features.Get<Microsoft.AspNetCore.Localization.IRequestCultureFeature>()?
                .RequestCulture.UICulture.Name ?? localizationOptions.Value.DefaultRequestCulture.UICulture.Name;
            var defaultCulture = localizationOptions.Value.DefaultRequestCulture.UICulture.Name;
            var catalogItems = await session.Query<ContentItem, ContentItemIndex>(
                x => x.ContentType == "Product" && x.Published).ListAsync();
            var catalogNodes = catalogItems.ToDictionary(x => x.ContentItemId,
                x => JsonSerializer.SerializeToNode(x), StringComparer.Ordinal);
            string ItemCulture(ContentItem item) => catalogNodes[item.ContentItemId]?["LocalizationPart"]?["Culture"]?.GetValue<string>() ?? string.Empty;
            string? ItemSet(ContentItem item) => catalogNodes[item.ContentItemId]?["LocalizationPart"]?["LocalizationSet"]?.GetValue<string>();
            var availableProducts = catalogItems
                .GroupBy(x => string.IsNullOrWhiteSpace(ItemSet(x)) ? x.ContentItemId : ItemSet(x)!,
                    StringComparer.OrdinalIgnoreCase)
                .Select(group => group.FirstOrDefault(x => string.Equals(ItemCulture(x), culture, StringComparison.OrdinalIgnoreCase))
                    ?? group.FirstOrDefault(x => string.Equals(ItemCulture(x), defaultCulture, StringComparison.OrdinalIgnoreCase)))
                .Where(x => x is not null).Cast<ContentItem>();
            var products = availableProducts.Where(x => requestedContentIds.Contains(x.ContentItemId))
                .ToDictionary(x => x.ContentItemId, x => catalogNodes[x.ContentItemId], StringComparer.Ordinal);
            if (products.Count != requestedContentIds.Count)
                return Results.BadRequest(new { error = "یک یا چند محصول برای فرهنگ فعال منتشر نشده است. فهرست محصولات را تازه‌سازی کنید." });
            var order = new CustomerOrder
            {
                OrderNumber = $"ORD-{now:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..8].ToUpperInvariant()}",
                CustomerProfileId = customer.Id, Status = OrderStatus.Submitted,
                CustomerNote = request.CustomerNote?.Trim(),
                Items = request.Items.Select(item =>
                {
                    var productNode = products[item.OrchardContentItemId];
                    var productPart = productNode?["Product"];
                    var displayName = productNode?["DisplayText"]?.GetValue<string>() ?? "محصول";
                    return new OrderItem
                    {
                        OrchardContentItemId = item.OrchardContentItemId,
                        ProductCode = ReadText(productPart, "SKU", 64) ?? "PRD-" + item.OrchardContentItemId,
                        ProductName = Limit(displayName, 250),
                        ProductDescription = ReadText(productPart, "Description", 4000) ?? ReadText(productPart, "Summary", 4000),
                        UnitPrice = ReadDecimal(productPart, "UnitPrice"),
                        CurrencyCode = ReadText(productPart, "CurrencyCode", 8) ?? "IRR",
                        Quantity = item.Quantity
                    };
                }).ToList()
            };
            customer.LastOrderSubmittedUtc = now;
            customer.UpdatedUtc = now;
            db.Orders.Add(order);
            await NotificationEnqueuer.EnqueueAsync(db, "ProductOrderRegistered",
                new Dictionary<string, string> { ["OrderNumber"] = order.OrderNumber },
                customer.Email, customer.PhoneNumber, context.RequestAborted);
            await db.SaveChangesAsync();
            return Results.Created($"/api/orders/{order.Id}", new { order.Id, order.OrderNumber,
                status = order.Status.ToString(), order.CreatedUtc, cooldownMinutes = 15 });
        }).RequireAuthorization().RequireRateLimiting("captcha-submit");

        endpoints.MapGet("/api/captcha", (ILocalCaptchaService captcha) => Results.Ok(captcha.Create()))
            .AllowAnonymous().RequireRateLimiting("captcha-challenge");

        // Compatibility alias for clients using the previous survey CAPTCHA route.
        var admin = endpoints.MapGroup("/api/admin").RequireAuthorization(policy => policy.RequireRole("Administrator", "SiteManager"));
        admin.MapGet("/overview", async (MyWebAppDbContext db, [Microsoft.AspNetCore.Mvc.FromServices] YesSql.ISession session) => Results.Ok(new {
            products = await session.Query<ContentItem, ContentItemIndex>(x => x.ContentType == "Product" && x.Published).CountAsync(), customers = await db.CustomerProfiles.CountAsync(),
            orders = await db.Orders.CountAsync(), openOrders = await db.Orders.CountAsync(x => x.Status != OrderStatus.Delivered && x.Status != OrderStatus.Cancelled && x.Status != OrderStatus.Rejected),
            surveys = await db.Surveys.CountAsync(x => x.MetricType != "LEGACY")
        }));
        admin.MapGet("/customers", async (MyWebAppDbContext db) => Results.Ok(await db.CustomerProfiles.AsNoTracking()
            .OrderByDescending(x => x.CreatedUtc).Select(x => new { x.Id, x.DisplayName, x.Email, x.PhoneNumber, x.CreatedUtc }).Take(200).ToListAsync()));
        admin.MapGet("/orders", async (MyWebAppDbContext db) => Results.Ok(await db.Orders.AsNoTracking().Include(x => x.Customer).Include(x => x.Items)
            .OrderByDescending(x => x.CreatedUtc).Take(200).Select(x => new {
                x.Id, x.OrderNumber, culture = x.Culture, customer = x.Customer.DisplayName, email = x.Customer.Email,
                phone = x.Customer.PhoneNumber, status = x.Status.ToString(), x.CustomerNote,
                x.CreatedUtc, x.UpdatedUtc, itemCount = x.Items.Count,
                items = x.Items.Select(i => new { i.OrchardContentItemId, i.ProductName, i.ProductCode, i.ProductDescription, i.UnitPrice, i.CurrencyCode, i.Quantity })
            }).ToListAsync()));

        admin.MapPut("/orders/{orderId:long}/status", async Task<IResult> (
            long orderId, UpdateOrderStatusRequest request, ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            if (!Enum.TryParse<OrderStatus>(request.Status, true, out var nextStatus) || !Enum.IsDefined(nextStatus))
                return Results.BadRequest(new { error = "وضعیت سفارش نامعتبر است." });
            if ((request.PublicMessage?.Length ?? 0) > 1000 || (request.InternalNote?.Length ?? 0) > 2000)
                return Results.BadRequest(new { error = "طول توضیحات بیش از حد مجاز است." });
            var order = await db.Orders.SingleOrDefaultAsync(x => x.Id == orderId);
            if (order is null) return Results.NotFound();
            var previous = order.Status;
            if (previous == nextStatus) return Results.Ok(new { order.Id, status = order.Status.ToString() });
            order.Status = nextStatus;
            order.UpdatedUtc = DateTime.UtcNow;
            db.OrderStatusHistory.Add(new OrderStatusHistory {
                CustomerOrderId = order.Id, PreviousStatus = previous, NewStatus = nextStatus,
                PublicMessage = request.PublicMessage?.Trim(), InternalNote = request.InternalNote?.Trim(),
                ChangedByOrchardUserId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "unknown",
                ChangedUtc = DateTime.UtcNow
            });
            await db.SaveChangesAsync();
            return Results.Ok(new { order.Id, status = order.Status.ToString(), order.UpdatedUtc });
        });
        return endpoints;
    }

    public sealed record UpdateOrderStatusRequest(string Status, string? PublicMessage, string? InternalNote);
    public sealed record ProfileUpdateRequest(string DisplayName, string? Address);
    public sealed record CreateOrderRequest(List<CreateOrderItem> Items, string? CustomerNote, string? CaptchaToken, string? CaptchaAnswer);
    public sealed record CreateOrderItem(string OrchardContentItemId, int Quantity);
    private static string? ReadText(System.Text.Json.Nodes.JsonNode? part, string field, int maxLength = 4000)
    {
        var node = part?[field];
        var value = node?["Text"]?.GetValue<string>() ?? node?["Value"]?.GetValue<string>();
        return string.IsNullOrWhiteSpace(value) ? null : Limit(value.Trim(), maxLength);
    }

    private static string Limit(string value, int maxLength) =>
        value.Length <= maxLength ? value : value[..maxLength];

    private static decimal? ReadDecimal(System.Text.Json.Nodes.JsonNode? part, string field)
    {
        var node = part?[field];
        var value = node?["Value"]?.ToString() ?? node?["Text"]?.ToString();
        return decimal.TryParse(value, System.Globalization.NumberStyles.Number,
            System.Globalization.CultureInfo.InvariantCulture, out var result) ? result : null;
    }

}
