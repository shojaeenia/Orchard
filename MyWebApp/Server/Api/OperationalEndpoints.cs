using Microsoft.EntityFrameworkCore;
using MyWebApp.Data;
using MyWebApp.Security;
using System.Security.Claims;
using System.Text.Json;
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
        endpoints.MapGet("/api/products", async (MyWebAppDbContext db, [Microsoft.AspNetCore.Mvc.FromServices] YesSql.ISession session) =>
        {
            var contentProducts = await session.Query<ContentItem, ContentItemIndex>(
                x => x.ContentType == "SiteProduct" && x.Published).ListAsync();
            var activeIds = contentProducts.Select(x => x.ContentItemId).ToHashSet(StringComparer.Ordinal);
            foreach (var item in contentProducts)
            {
                var node = JsonSerializer.SerializeToNode(item);
                var part = node?["SiteProduct"];
                var name = node?["DisplayText"]?.GetValue<string>() ?? item.DisplayText ?? "محصول";
                var code = "CMS-" + item.ContentItemId;
                var product = await db.Products.SingleOrDefaultAsync(x => x.OrchardContentItemId == item.ContentItemId);
                if (product is null)
                {
                    product = new Product { OrchardContentItemId = item.ContentItemId, Code = code, NameFa = name, NameEn = name };
                    db.Products.Add(product);
                }
                product.Code = code;
                product.NameFa = name;
                product.NameEn = part?["Title"]?["Text"]?.GetValue<string>() ?? name;
                product.DescriptionFa = part?["Description"]?["Text"]?.GetValue<string>();
                product.IsActive = true;
                product.UpdatedUtc = DateTime.UtcNow;
            }
            var stale = await db.Products.Where(x => x.OrchardContentItemId != null && x.IsActive).ToListAsync();
            foreach (var product in stale.Where(x => !activeIds.Contains(x.OrchardContentItemId!))) product.IsActive = false;
            if (contentProducts.Any() || stale.Count > 0) await db.SaveChangesAsync();
            return Results.Ok(await db.Products.AsNoTracking().Where(x => x.IsActive).OrderBy(x => x.NameFa)
                .Select(x => new { x.Id, x.Code, x.NameFa, x.NameEn, x.DescriptionFa, x.DescriptionEn }).ToListAsync());
        });

        endpoints.MapGet("/api/profile", async Task<IResult> (ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            var userId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Results.Unauthorized();
            var profile = await db.CustomerProfiles.AsNoTracking().Where(x => x.OrchardUserId == userId)
                .Select(x => new { x.DisplayName, x.Email, x.PhoneNumber, x.AddressFa, x.AddressEn }).SingleOrDefaultAsync();
            return profile is null ? Results.NotFound() : Results.Ok(profile);
        }).RequireAuthorization();

        endpoints.MapPut("/api/profile", async Task<IResult> (ProfileUpdateRequest request, ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            if (string.IsNullOrWhiteSpace(request.DisplayName)) return Results.BadRequest();
            var userId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Results.Unauthorized();
            var profile = await db.CustomerProfiles.SingleOrDefaultAsync(x => x.OrchardUserId == userId);
            if (profile is null) return Results.NotFound();
            profile.DisplayName = request.DisplayName.Trim(); profile.AddressFa = request.AddressFa;
            profile.AddressEn = request.AddressEn; profile.UpdatedUtc = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return Results.Ok(new { profile.DisplayName, profile.AddressFa, profile.AddressEn });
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
                .Select(x => new { x.Id, x.OrderNumber, status = x.Status.ToString(), x.CreatedUtc, x.CustomerNote,
                    itemCount = x.Items.Count, items = x.Items.Select(i => new { i.ProductName, i.ProductCode, i.Quantity }),
                    history = x.StatusHistory.OrderByDescending(h => h.ChangedUtc).Select(h => new { status = h.NewStatus.ToString(), h.PublicMessage, h.ChangedUtc }) })
                .ToListAsync();
            return Results.Ok(orders);
        }).RequireAuthorization();

        endpoints.MapGet("/api/surveys", async (MyWebAppDbContext db) => Results.Ok(
            await db.Surveys.AsNoTracking().Where(x => x.IsPublished).OrderByDescending(x => x.CreatedUtc)
                .Select(x => new { x.Id, x.TitleFa, x.TitleEn, questions = x.Questions.OrderBy(q => q.SortOrder)
                    .Select(q => new { q.Id, q.TextFa, q.TextEn, q.IsRequired }) }).ToListAsync()));

        endpoints.MapPost("/api/orders", async Task<IResult> (
            CreateOrderRequest request, ClaimsPrincipal user, MyWebAppDbContext db,
            ILocalCaptchaService captcha) =>
        {
            var userId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Results.Unauthorized();
            if (request.Items is null || request.Items.Count == 0 || request.Items.Count > 50 ||
                request.Items.Any(x => x.ProductId <= 0 || x.Quantity < 1 || x.Quantity > 1000) ||
                request.Items.Select(x => x.ProductId).Distinct().Count() != request.Items.Count)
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
            var productIds = request.Items.Select(x => x.ProductId).ToArray();
            var products = await db.Products.Where(x => productIds.Contains(x.Id) && x.IsActive).ToDictionaryAsync(x => x.Id);
            if (products.Count != productIds.Length) return Results.BadRequest(new { error = "یک یا چند محصول نامعتبر یا غیرفعال است." });
            var order = new CustomerOrder
            {
                OrderNumber = $"ORD-{now:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..8].ToUpperInvariant()}",
                CustomerProfileId = customer.Id, Status = OrderStatus.Submitted,
                CustomerNote = request.CustomerNote?.Trim(),
                Items = request.Items.Select(item => new OrderItem
                {
                    ProductId = item.ProductId, ProductCode = products[item.ProductId].Code,
                    ProductName = products[item.ProductId].NameFa, Quantity = item.Quantity
                }).ToList()
            };
            customer.LastOrderSubmittedUtc = now;
            customer.UpdatedUtc = now;
            db.Orders.Add(order);
            await db.SaveChangesAsync();
            return Results.Created($"/api/orders/{order.Id}", new { order.Id, order.OrderNumber,
                status = order.Status.ToString(), order.CreatedUtc, cooldownMinutes = 15 });
        }).RequireAuthorization().RequireRateLimiting("captcha-submit");

        endpoints.MapGet("/api/captcha", (ILocalCaptchaService captcha) => Results.Ok(captcha.Create()))
            .AllowAnonymous().RequireRateLimiting("captcha-challenge");

        // Compatibility alias for clients using the previous survey CAPTCHA route.
        endpoints.MapGet("/api/surveys/captcha", (ILocalCaptchaService captcha) => Results.Ok(captcha.Create()))
            .AllowAnonymous().RequireRateLimiting("captcha-challenge");

        endpoints.MapGet("/api/surveys/status", (HttpContext context) =>
            Results.Ok(new { canRespond = !context.Request.Cookies.ContainsKey("mywebapp-survey-cooldown") })).AllowAnonymous();

        endpoints.MapPost("/api/surveys/{surveyId:long}/responses", async Task<IResult> (
            long surveyId, SubmitSurveyRequest request, ClaimsPrincipal user, MyWebAppDbContext db,
            ILocalCaptchaService captcha, HttpContext context) =>
        {
            if (context.Request.Cookies.ContainsKey("mywebapp-survey-cooldown"))
                return Results.StatusCode(StatusCodes.Status429TooManyRequests);

            if (!string.IsNullOrWhiteSpace(request.Website))
                return Results.Accepted();

            if (!captcha.Validate(request.CaptchaToken, request.CaptchaAnswer))
                return Results.BadRequest(new { error = "پاسخ کپچا اشتباه است یا اعتبار آن تمام شده است. کپچای تازه دریافت کنید." });

            var survey = await db.Surveys.Include(x => x.Questions).SingleOrDefaultAsync(x => x.Id == surveyId && x.IsPublished);
            if (survey is null) return Results.NotFound();
            if (request.Answers is null || request.Answers.Count == 0)
                return Results.BadRequest(new { error = "حداقل یک پاسخ لازم است." });
            var questionMap = survey.Questions.ToDictionary(x => x.Id);
            if (request.Answers.Any(x => !questionMap.ContainsKey(x.QuestionId) || string.IsNullOrWhiteSpace(x.Answer) || x.Answer.Length > 4000))
                return Results.BadRequest(new { error = "پاسخ‌ها نامعتبر هستند." });
            var suppliedIds = request.Answers.Select(x => x.QuestionId).ToHashSet();
            if (survey.Questions.Any(x => x.IsRequired && !suppliedIds.Contains(x.Id)))
                return Results.BadRequest(new { error = "پاسخ به همه پرسش‌های الزامی ضروری است." });

            var response = new SurveyResponse
            {
                CustomerSurveyId = surveyId,
                OrchardUserId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value,
                Answers = request.Answers.Select(x => new SurveyAnswer { SurveyQuestionId = x.QuestionId, Answer = x.Answer.Trim() }).ToList()
            };
            db.SurveyResponses.Add(response);
            await db.SaveChangesAsync();
            context.Response.Cookies.Append("mywebapp-survey-cooldown", "1", new CookieOptions
            {
                HttpOnly = true, Secure = context.Request.IsHttps, SameSite = SameSiteMode.Lax,
                IsEssential = true, Path = "/", MaxAge = TimeSpan.FromDays(1)
            });
            return Results.Created($"/api/surveys/{surveyId}/responses/{response.Id}", new { response.Id, response.SubmittedUtc, cooldownHours = 24 });
        }).AllowAnonymous().RequireRateLimiting("captcha-submit");

        var admin = endpoints.MapGroup("/api/admin").RequireAuthorization(policy => policy.RequireRole("Administrator", "SiteManager"));
        admin.MapGet("/overview", async (MyWebAppDbContext db) => Results.Ok(new {
            products = await db.Products.CountAsync(), customers = await db.CustomerProfiles.CountAsync(),
            orders = await db.Orders.CountAsync(), openOrders = await db.Orders.CountAsync(x => x.Status != OrderStatus.Delivered && x.Status != OrderStatus.Cancelled && x.Status != OrderStatus.Rejected),
            surveys = await db.Surveys.CountAsync()
        }));
        admin.MapGet("/customers", async (MyWebAppDbContext db) => Results.Ok(await db.CustomerProfiles.AsNoTracking()
            .OrderByDescending(x => x.CreatedUtc).Select(x => new { x.Id, x.DisplayName, x.Email, x.PhoneNumber, x.CreatedUtc }).Take(200).ToListAsync()));
        admin.MapGet("/orders", async (MyWebAppDbContext db) => Results.Ok(await db.Orders.AsNoTracking().Include(x => x.Customer).Include(x => x.Items)
            .OrderByDescending(x => x.CreatedUtc).Take(200).Select(x => new {
                x.Id, x.OrderNumber, customer = x.Customer.DisplayName, email = x.Customer.Email,
                phone = x.Customer.PhoneNumber, status = x.Status.ToString(), x.CustomerNote,
                x.CreatedUtc, x.UpdatedUtc, itemCount = x.Items.Count,
                items = x.Items.Select(i => new { i.ProductName, i.ProductCode, i.Quantity })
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
    public sealed record ProfileUpdateRequest(string DisplayName, string? AddressFa, string? AddressEn);
    public sealed record CreateOrderRequest(List<CreateOrderItem> Items, string? CustomerNote, string? CaptchaToken, string? CaptchaAnswer);
    public sealed record CreateOrderItem(int ProductId, int Quantity);
    public sealed record SubmitSurveyRequest(List<SubmitSurveyAnswer>? Answers, string? CaptchaToken, string? CaptchaAnswer, string? Website);
    public sealed record SubmitSurveyAnswer(long QuestionId, string Answer);
}
