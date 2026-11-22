using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using MyWebApp.Data;

namespace MyWebApp.Api;

public static class NewCmsEndpoints
{
    public static IEndpointRouteBuilder MapNewCmsEndpoints(this IEndpointRouteBuilder endpoints)
    {

        endpoints.MapGet("/api/newcms/profile", async (ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            var userId = UserId(user);
            if (userId is null) return Results.Unauthorized();
            var profile = await db.CustomerProfiles.AsNoTracking().Where(x => x.OrchardUserId == userId)
                .Select(x => new { x.DisplayName, x.PhoneNumber, x.Email, x.AddressFa, x.AddressEn })
                .SingleOrDefaultAsync();
            return profile is null ? Results.NotFound() : Results.Ok(profile);
        }).RequireAuthorization();

        endpoints.MapPut("/api/newcms/profile", async (ProfileDetailsRequest request, ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            var userId = UserId(user);
            if (userId is null) return Results.Unauthorized();
            if (string.IsNullOrWhiteSpace(request.DisplayName) || request.DisplayName.Length > 200 ||
                (request.PhoneNumber?.Length ?? 0) > 32 || (request.AddressFa?.Length ?? 0) > 4000 ||
                (request.AddressEn?.Length ?? 0) > 4000)
                return Results.BadRequest(new { error = "اطلاعات پروفایل نامعتبر یا بیش از حد مجاز است." });
            var profile = await db.CustomerProfiles.SingleOrDefaultAsync(x => x.OrchardUserId == userId);
            if (profile is null) return Results.NotFound();
            profile.DisplayName = request.DisplayName.Trim();
            profile.PhoneNumber = Clean(request.PhoneNumber);
            profile.AddressFa = Clean(request.AddressFa);
            profile.AddressEn = Clean(request.AddressEn);
            profile.UpdatedUtc = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return Results.Ok(new { profile.DisplayName, profile.PhoneNumber, profile.Email, profile.AddressFa, profile.AddressEn });
        }).RequireAuthorization();

        var admin = endpoints.MapGroup("/api/newcms/admin")
            .RequireAuthorization(policy => policy.RequireRole("Administrator", "SiteManager"));

        endpoints.MapGet("/api/newcms/hero-slides", async (MyWebAppDbContext db) =>
            Results.Ok(await db.HeroSlides.AsNoTracking().Where(x => x.IsPublished)
                .OrderBy(x => x.DisplayOrder).ThenBy(x => x.Id).ToListAsync()));

        endpoints.MapGet("/api/newcms/site-settings/{languageCode}", async (string languageCode, MyWebAppDbContext db) =>
        {
            var code = NormalizeLanguage(languageCode);
            var settings = await db.SiteSettings.AsNoTracking().SingleOrDefaultAsync(x => x.LanguageCode == code);
            return settings is null ? Results.NotFound() : Results.Ok(settings);
        });

        endpoints.MapGet("/api/newcms/product-groups", async (MyWebAppDbContext db) =>
            Results.Ok(await db.ProductGroups.AsNoTracking().Where(x => x.IsActive)
                .OrderBy(x => x.DisplayOrder).ThenBy(x => x.NameFa)
                .Select(x => new { x.Id, x.Code, x.NameFa, x.NameEn, x.DescriptionFa, x.DescriptionEn, x.DisplayOrder })
                .ToListAsync()));

        endpoints.MapGet("/api/newcms/products", async (MyWebAppDbContext db) =>
            Results.Ok((await db.Products.AsNoTracking().Where(x => x.IsActive)
                .Include(x => x.Group).Include(x => x.Specifications).Include(x => x.Faqs)
                .OrderBy(x => x.Group == null ? int.MaxValue : x.Group.DisplayOrder).ThenBy(x => x.NameFa)
                .ToListAsync()).Select(ProductDto)));

        endpoints.MapGet("/api/newcms/products/{id:int}", async (int id, MyWebAppDbContext db) =>
        {
            var product = await db.Products.AsNoTracking().Include(x => x.Group)
                .Include(x => x.Specifications).Include(x => x.Faqs)
                .SingleOrDefaultAsync(x => x.Id == id && x.IsActive);
            return product is null ? Results.NotFound() : Results.Ok(ProductDto(product));
        });

        endpoints.MapGet("/api/newcms/feedback", async (ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            var userId = UserId(user);
            if (userId is null) return Results.Unauthorized();
            var profileId = await db.CustomerProfiles.Where(x => x.OrchardUserId == userId)
                .Select(x => (int?)x.Id).SingleOrDefaultAsync();
            if (profileId is null) return Results.Ok(Array.Empty<object>());
            return Results.Ok(await db.CustomerFeedback.AsNoTracking()
                .Where(x => x.CustomerProfileId == profileId)
                .OrderByDescending(x => x.CreatedUtc)
                .Select(x => new { x.Id, x.CustomerOrderId, x.Comment, x.CreatedUtc })
                .ToListAsync());
        }).RequireAuthorization();

        endpoints.MapPost("/api/newcms/feedback", async (CreateFeedbackRequest request, ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            var userId = UserId(user);
            if (userId is null) return Results.Unauthorized();
            if (string.IsNullOrWhiteSpace(request.Comment) || request.Comment.Trim().Length > 4000)
                return Results.BadRequest(new { error = "متن توضیحات الزامی است و حداکثر ۴۰۰۰ نویسه می‌تواند باشد." });
            var profile = await db.CustomerProfiles.SingleOrDefaultAsync(x => x.OrchardUserId == userId);
            if (profile is null) return Results.Conflict(new { error = "پروفایل مشتری یافت نشد." });
            if (request.OrderId is not null && !await db.Orders.AnyAsync(x => x.Id == request.OrderId && x.CustomerProfileId == profile.Id))
                return Results.BadRequest(new { error = "سفارش انتخاب‌شده متعلق به حساب شما نیست." });
            var feedback = new CustomerFeedback
            {
                CustomerProfileId = profile.Id,
                CustomerOrderId = request.OrderId,
                Comment = request.Comment.Trim(),
                CreatedUtc = DateTime.UtcNow
            };
            db.CustomerFeedback.Add(feedback);
            await db.SaveChangesAsync();
            return Results.Created($"/api/newcms/feedback/{feedback.Id}", new { feedback.Id, feedback.Comment, feedback.CreatedUtc });
        }).RequireAuthorization().RequireRateLimiting("captcha-submit");

        admin.MapGet("/product-groups", async (MyWebAppDbContext db) =>
            Results.Ok(await db.ProductGroups.AsNoTracking().OrderBy(x => x.DisplayOrder).ThenBy(x => x.NameFa).ToListAsync()));

        admin.MapPost("/product-groups", async (ProductGroupRequest request, MyWebAppDbContext db) =>
        {
            var error = ValidateGroup(request);
            if (error is not null) return Results.BadRequest(new { error });
            var code = request.Code.Trim();
            if (await db.ProductGroups.AnyAsync(x => x.Code == code)) return Results.Conflict(new { error = "کد گروه تکراری است." });
            var group = new ProductGroup
            {
                Code = code, NameFa = request.NameFa.Trim(), NameEn = request.NameEn.Trim(),
                DescriptionFa = Clean(request.DescriptionFa), DescriptionEn = Clean(request.DescriptionEn),
                DisplayOrder = request.DisplayOrder, IsActive = request.IsActive,
                CreatedUtc = DateTime.UtcNow, UpdatedUtc = DateTime.UtcNow
            };
            db.ProductGroups.Add(group);
            await db.SaveChangesAsync();
            return Results.Created($"/api/newcms/admin/product-groups/{group.Id}", group);
        });

        admin.MapPut("/product-groups/{id:int}", async (int id, ProductGroupRequest request, MyWebAppDbContext db) =>
        {
            var error = ValidateGroup(request);
            if (error is not null) return Results.BadRequest(new { error });
            var group = await db.ProductGroups.SingleOrDefaultAsync(x => x.Id == id);
            if (group is null) return Results.NotFound();
            var code = request.Code.Trim();
            if (await db.ProductGroups.AnyAsync(x => x.Id != id && x.Code == code)) return Results.Conflict(new { error = "کد گروه تکراری است." });
            group.Code = code; group.NameFa = request.NameFa.Trim(); group.NameEn = request.NameEn.Trim();
            group.DescriptionFa = Clean(request.DescriptionFa); group.DescriptionEn = Clean(request.DescriptionEn);
            group.DisplayOrder = request.DisplayOrder; group.IsActive = request.IsActive; group.UpdatedUtc = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return Results.Ok(group);
        });

        admin.MapDelete("/product-groups/{id:int}", async (int id, MyWebAppDbContext db) =>
        {
            var group = await db.ProductGroups.SingleOrDefaultAsync(x => x.Id == id);
            if (group is null) return Results.NotFound();
            if (await db.Products.AnyAsync(x => x.ProductGroupId == id))
                return Results.Conflict(new { error = "ابتدا محصولات این گروه را به گروه دیگری منتقل کنید." });
            db.ProductGroups.Remove(group);
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        admin.MapGet("/products", async (MyWebAppDbContext db) =>
            Results.Ok((await db.Products.AsNoTracking().Include(x => x.Group).Include(x => x.Specifications).Include(x => x.Faqs)
                .OrderByDescending(x => x.UpdatedUtc).ToListAsync()).Select(ProductDto)));

        admin.MapPost("/products", async (ProductRequest request, MyWebAppDbContext db) =>
        {
            var error = await ValidateProduct(request, db);
            if (error is not null) return Results.BadRequest(new { error });
            var code = request.Code.Trim();
            if (await db.Products.AnyAsync(x => x.Code == code)) return Results.Conflict(new { error = "کد محصول تکراری است." });
            var product = new Product
            {
                Code = code, ProductGroupId = request.ProductGroupId, NameFa = request.NameFa.Trim(), NameEn = request.NameEn.Trim(),
                DescriptionFa = Clean(request.DescriptionFa), DescriptionEn = Clean(request.DescriptionEn),
                ImageUrl = Clean(request.ImageUrl), IsActive = request.IsActive,
                CreatedUtc = DateTime.UtcNow, UpdatedUtc = DateTime.UtcNow,
                Specifications = MapSpecifications(request.Specifications),
                Faqs = MapFaqs(request.Faqs)
            };
            db.Products.Add(product);
            await db.SaveChangesAsync();
            return Results.Created($"/api/newcms/admin/products/{product.Id}", ProductDto(product));
        });

        admin.MapPut("/products/{id:int}", async (int id, ProductRequest request, MyWebAppDbContext db) =>
        {
            var error = await ValidateProduct(request, db);
            if (error is not null) return Results.BadRequest(new { error });
            var product = await db.Products.Include(x => x.Specifications).Include(x => x.Faqs).SingleOrDefaultAsync(x => x.Id == id);
            if (product is null) return Results.NotFound();
            var code = request.Code.Trim();
            if (await db.Products.AnyAsync(x => x.Id != id && x.Code == code)) return Results.Conflict(new { error = "کد محصول تکراری است." });
            product.Code = code; product.ProductGroupId = request.ProductGroupId;
            product.NameFa = request.NameFa.Trim(); product.NameEn = request.NameEn.Trim();
            product.DescriptionFa = Clean(request.DescriptionFa); product.DescriptionEn = Clean(request.DescriptionEn);
            product.ImageUrl = Clean(request.ImageUrl); product.IsActive = request.IsActive; product.UpdatedUtc = DateTime.UtcNow;
            db.ProductSpecifications.RemoveRange(product.Specifications);
            db.ProductFaqs.RemoveRange(product.Faqs);
            product.Specifications = MapSpecifications(request.Specifications);
            product.Faqs = MapFaqs(request.Faqs);
            await db.SaveChangesAsync();
            return Results.Ok(ProductDto(product));
        });

        admin.MapDelete("/products/{id:int}", async (int id, MyWebAppDbContext db) =>
        {
            var product = await db.Products.SingleOrDefaultAsync(x => x.Id == id);
            if (product is null) return Results.NotFound();
            if (await db.OrderItems.AnyAsync(x => x.ProductId == id))
                return Results.Conflict(new { error = "این محصول در سفارش‌های ثبت‌شده استفاده شده است؛ آن را غیرفعال کنید." });
            db.Products.Remove(product);
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        admin.MapGet("/hero-slides", async (MyWebAppDbContext db) =>
            Results.Ok(await db.HeroSlides.AsNoTracking().OrderBy(x => x.DisplayOrder).ThenBy(x => x.Id).ToListAsync()));

        admin.MapPost("/hero-slides", async (HeroSlideRequest request, MyWebAppDbContext db) =>
        {
            var error = ValidateSlide(request);
            if (error is not null) return Results.BadRequest(new { error });
            var slide = MapSlide(request);
            db.HeroSlides.Add(slide);
            await db.SaveChangesAsync();
            return Results.Created($"/api/newcms/admin/hero-slides/{slide.Id}", slide);
        });

        admin.MapPut("/hero-slides/{id:long}", async (long id, HeroSlideRequest request, MyWebAppDbContext db) =>
        {
            var error = ValidateSlide(request);
            if (error is not null) return Results.BadRequest(new { error });
            var slide = await db.HeroSlides.SingleOrDefaultAsync(x => x.Id == id);
            if (slide is null) return Results.NotFound();
            ApplySlide(slide, request);
            slide.UpdatedUtc = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return Results.Ok(slide);
        });

        admin.MapDelete("/hero-slides/{id:long}", async (long id, MyWebAppDbContext db) =>
        {
            var slide = await db.HeroSlides.SingleOrDefaultAsync(x => x.Id == id);
            if (slide is null) return Results.NotFound();
            db.HeroSlides.Remove(slide);
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        admin.MapGet("/site-settings", async (MyWebAppDbContext db) =>
            Results.Ok(await db.SiteSettings.AsNoTracking().OrderBy(x => x.LanguageCode).ToListAsync()));

        admin.MapPut("/site-settings/{languageCode}", async (string languageCode, SiteSettingRequest request, MyWebAppDbContext db) =>
        {
            var code = languageCode.Trim().ToLowerInvariant();
            if (code is not ("fa" or "en")) return Results.BadRequest(new { error = "زبان باید fa یا en باشد." });
            if (string.IsNullOrWhiteSpace(request.SiteName) || request.SiteName.Trim().Length > 160 ||
                (request.Email?.Length ?? 0) > 254 || (request.Address?.Length ?? 0) > 500)
                return Results.BadRequest(new { error = "نام سایت الزامی است یا طول یکی از فیلدها بیش از حد مجاز است." });
            if (!ValidOptionalUrl(request.WhatsAppUrl) || !ValidOptionalUrl(request.InstagramUrl) ||
                !ValidOptionalUrl(request.TelegramUrl) || !ValidOptionalUrl(request.LinkedInUrl) ||
                !ValidOptionalUrl(request.FacebookUrl) || !ValidOptionalUrl(request.XUrl))
                return Results.BadRequest(new { error = "آدرس شبکه اجتماعی باید یک URL معتبر با http یا https باشد." });
            var setting = await db.SiteSettings.SingleOrDefaultAsync(x => x.LanguageCode == code);
            if (setting is null)
            {
                setting = new SiteSetting { LanguageCode = code };
                db.SiteSettings.Add(setting);
            }
            setting.SiteName = request.SiteName.Trim(); setting.Tagline = Clean(request.Tagline);
            setting.Phone = Clean(request.Phone); setting.SecondaryPhone = Clean(request.SecondaryPhone);
            setting.Email = Clean(request.Email); setting.Address = Clean(request.Address);
            setting.WhatsAppUrl = Clean(request.WhatsAppUrl); setting.InstagramUrl = Clean(request.InstagramUrl);
            setting.TelegramUrl = Clean(request.TelegramUrl); setting.LinkedInUrl = Clean(request.LinkedInUrl);
            setting.FacebookUrl = Clean(request.FacebookUrl); setting.XUrl = Clean(request.XUrl);
            setting.FooterText = Clean(request.FooterText); setting.UpdatedUtc = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return Results.Ok(setting);
        });

        admin.MapGet("/feedback", async (MyWebAppDbContext db) =>
            Results.Ok(await db.CustomerFeedback.AsNoTracking().Include(x => x.Customer)
                .OrderByDescending(x => x.CreatedUtc).Take(500)
                .Select(x => new { x.Id, customer = x.Customer.DisplayName, email = x.Customer.Email,
                    phone = x.Customer.PhoneNumber, x.CustomerOrderId, x.Comment, x.CreatedUtc })
                .ToListAsync()));

        admin.MapGet("/customers", async (MyWebAppDbContext db) =>
            Results.Ok(await db.CustomerProfiles.AsNoTracking().OrderByDescending(x => x.CreatedUtc).Take(500)
                .Select(x => new { x.Id, x.DisplayName, x.Email, x.PhoneNumber, x.AddressFa, x.AddressEn, x.CreatedUtc })
                .ToListAsync()));

        return endpoints;
    }

    private static string? UserId(ClaimsPrincipal user) => user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
    private static string NormalizeLanguage(string value) => value.Trim().ToLowerInvariant() is "en" or "en-us" ? "en" : "fa";
    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    private static bool ValidOptionalUrl(string? value) => string.IsNullOrWhiteSpace(value) ||
        (Uri.TryCreate(value, UriKind.Absolute, out var uri) && uri.Scheme is "https" or "http");

    private static object ProductDto(Product product) => new
    {
        product.Id, product.Code, product.ProductGroupId, groupNameFa = product.Group?.NameFa,
        groupNameEn = product.Group?.NameEn, product.NameFa, product.NameEn, product.DescriptionFa,
        product.DescriptionEn, product.ImageUrl, product.IsActive,
        specifications = product.Specifications.OrderBy(x => x.DisplayOrder)
            .Select(x => new { x.Id, x.LabelFa, x.LabelEn, x.ValueFa, x.ValueEn, x.DisplayOrder }),
        faqs = product.Faqs.OrderBy(x => x.DisplayOrder)
            .Select(x => new { x.Id, x.QuestionFa, x.QuestionEn, x.AnswerFa, x.AnswerEn, x.DisplayOrder })
    };

    private static string? ValidateGroup(ProductGroupRequest request) =>
        string.IsNullOrWhiteSpace(request.Code) || request.Code.Trim().Length > 64 ||
        string.IsNullOrWhiteSpace(request.NameFa) || request.NameFa.Length > 250 ||
        string.IsNullOrWhiteSpace(request.NameEn) || request.NameEn.Length > 250
            ? "کد و نام فارسی و انگلیسی گروه الزامی است؛ طول کد حداکثر ۶۴ و نام حداکثر ۲۵۰ نویسه است."
            : (request.DescriptionFa?.Length ?? 0) > 4000 || (request.DescriptionEn?.Length ?? 0) > 4000
                ? "توضیحات گروه حداکثر ۴۰۰۰ نویسه می‌تواند باشد." : null;

    private static async Task<string?> ValidateProduct(ProductRequest request, MyWebAppDbContext db)
    {
        if (string.IsNullOrWhiteSpace(request.Code) || request.Code.Trim().Length > 64 ||
            string.IsNullOrWhiteSpace(request.NameFa) || request.NameFa.Length > 250 ||
            string.IsNullOrWhiteSpace(request.NameEn) || request.NameEn.Length > 250)
            return "کد و نام فارسی و انگلیسی محصول الزامی است.";
        if ((request.DescriptionFa?.Length ?? 0) > 10000 || (request.DescriptionEn?.Length ?? 0) > 10000 ||
            (request.ImageUrl?.Length ?? 0) > 2048 || !ValidMediaUrl(request.ImageUrl))
            return "توضیحات یا نشانی تصویر محصول نامعتبر است.";
        if (request.ProductGroupId is not null && !await db.ProductGroups.AnyAsync(x => x.Id == request.ProductGroupId))
            return "گروه محصول انتخاب‌شده وجود ندارد.";
        if ((request.Specifications?.Count ?? 0) > 100 || (request.Specifications ?? []).Any(x =>
            string.IsNullOrWhiteSpace(x.LabelFa) || string.IsNullOrWhiteSpace(x.LabelEn) ||
            string.IsNullOrWhiteSpace(x.ValueFa) || string.IsNullOrWhiteSpace(x.ValueEn) ||
            x.LabelFa.Length > 160 || x.LabelEn.Length > 160 || x.ValueFa.Length > 1000 || x.ValueEn.Length > 1000))
            return "مشخصات محصول نامعتبر است.";
        if ((request.Faqs?.Count ?? 0) > 100 || (request.Faqs ?? []).Any(x =>
            string.IsNullOrWhiteSpace(x.QuestionFa) || string.IsNullOrWhiteSpace(x.QuestionEn) ||
            string.IsNullOrWhiteSpace(x.AnswerFa) || string.IsNullOrWhiteSpace(x.AnswerEn) ||
            x.QuestionFa.Length > 1000 || x.QuestionEn.Length > 1000 || x.AnswerFa.Length > 4000 || x.AnswerEn.Length > 4000))
            return "پرسش‌های متداول محصول نامعتبر است.";
        return null;
    }

    private static List<ProductSpecification> MapSpecifications(List<ProductSpecificationRequest>? items) =>
        (items ?? []).Select((x, index) => new ProductSpecification
        {
            LabelFa = x.LabelFa.Trim(), LabelEn = x.LabelEn.Trim(), ValueFa = x.ValueFa.Trim(),
            ValueEn = x.ValueEn.Trim(), DisplayOrder = x.DisplayOrder == 0 ? index : x.DisplayOrder
        }).ToList();

    private static List<ProductFaq> MapFaqs(List<ProductFaqRequest>? items) =>
        (items ?? []).Select((x, index) => new ProductFaq
        {
            QuestionFa = x.QuestionFa.Trim(), QuestionEn = x.QuestionEn.Trim(), AnswerFa = x.AnswerFa.Trim(),
            AnswerEn = x.AnswerEn.Trim(), DisplayOrder = x.DisplayOrder == 0 ? index : x.DisplayOrder
        }).ToList();

    private static bool ValidMediaUrl(string? value) => string.IsNullOrWhiteSpace(value) ||
        (value.StartsWith('/') && !value.StartsWith("//")) ||
        (Uri.TryCreate(value, UriKind.Absolute, out var uri) && uri.Scheme is "https" or "http");

    private static string? ValidateSlide(HeroSlideRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.TitleLine1Fa) || string.IsNullOrWhiteSpace(request.TitleLine1En) ||
            string.IsNullOrWhiteSpace(request.TitleLine2Fa) || string.IsNullOrWhiteSpace(request.TitleLine2En))
            return "دو خط عنوان فارسی و انگلیسی اسلاید الزامی است.";
        if (request.MediaType is not ("image" or "video") || !ValidMediaUrl(request.MediaUrl) || !ValidMediaUrl(request.PrimaryUrl) || !ValidMediaUrl(request.SecondaryUrl) ||
            string.IsNullOrWhiteSpace(request.MediaUrl) || request.MediaUrl.Length > 2048 || !ValidMediaUrl(request.PosterUrl))
            return "نوع یا نشانی رسانه اسلاید نامعتبر است.";
        if (request.OverlayPosition is not ("right" or "center" or "left") ||
            request.Effect is not ("cinematic" or "parallax" or "reveal" or "glitch" or "fade" or "zoom"))
            return "محل نوشته یا افکت اسلاید نامعتبر است.";
        if ((request.BodyFa?.Length ?? 0) > 1000 || (request.BodyEn?.Length ?? 0) > 1000 ||
            (request.PrimaryUrl?.Length ?? 0) > 2048 || (request.SecondaryUrl?.Length ?? 0) > 2048)
            return "طول متن یا نشانی دکمه بیش از حد مجاز است.";
        return null;
    }

    private static HeroSlide MapSlide(HeroSlideRequest request)
    {
        var slide = new HeroSlide();
        ApplySlide(slide, request);
        slide.CreatedUtc = DateTime.UtcNow;
        slide.UpdatedUtc = DateTime.UtcNow;
        return slide;
    }

    private static void ApplySlide(HeroSlide slide, HeroSlideRequest request)
    {
        slide.EyebrowFa = request.EyebrowFa?.Trim() ?? ""; slide.EyebrowEn = request.EyebrowEn?.Trim() ?? "";
        slide.TitleLine1Fa = request.TitleLine1Fa.Trim(); slide.TitleLine1En = request.TitleLine1En.Trim();
        slide.TitleLine2Fa = request.TitleLine2Fa.Trim(); slide.TitleLine2En = request.TitleLine2En.Trim();
        slide.BodyFa = request.BodyFa?.Trim() ?? ""; slide.BodyEn = request.BodyEn?.Trim() ?? "";
        slide.PrimaryLabelFa = Clean(request.PrimaryLabelFa); slide.PrimaryLabelEn = Clean(request.PrimaryLabelEn);
        slide.PrimaryUrl = Clean(request.PrimaryUrl); slide.SecondaryLabelFa = Clean(request.SecondaryLabelFa);
        slide.SecondaryLabelEn = Clean(request.SecondaryLabelEn); slide.SecondaryUrl = Clean(request.SecondaryUrl);
        slide.MediaType = request.MediaType; slide.MediaUrl = request.MediaUrl.Trim();
        slide.PosterUrl = Clean(request.PosterUrl); slide.MediaAltFa = request.MediaAltFa?.Trim() ?? "";
        slide.MediaAltEn = request.MediaAltEn?.Trim() ?? ""; slide.OverlayPosition = request.OverlayPosition;
        slide.Effect = request.Effect; slide.DisplayOrder = request.DisplayOrder; slide.IsPublished = request.IsPublished;
    }

    public sealed record ProductGroupRequest(string Code, string NameFa, string NameEn, string? DescriptionFa,
        string? DescriptionEn, int DisplayOrder, bool IsActive);
    public sealed record ProductRequest(string Code, int? ProductGroupId, string NameFa, string NameEn,
        string? DescriptionFa, string? DescriptionEn, string? ImageUrl, bool IsActive,
        List<ProductSpecificationRequest>? Specifications, List<ProductFaqRequest>? Faqs);
    public sealed record ProductSpecificationRequest(string LabelFa, string LabelEn, string ValueFa, string ValueEn, int DisplayOrder);
    public sealed record ProductFaqRequest(string QuestionFa, string QuestionEn, string AnswerFa, string AnswerEn, int DisplayOrder);
    public sealed record HeroSlideRequest(string EyebrowFa, string EyebrowEn, string TitleLine1Fa, string TitleLine1En,
        string TitleLine2Fa, string TitleLine2En, string BodyFa, string BodyEn, string? PrimaryLabelFa,
        string? PrimaryLabelEn, string? PrimaryUrl, string? SecondaryLabelFa, string? SecondaryLabelEn,
        string? SecondaryUrl, string MediaType, string MediaUrl, string? PosterUrl, string MediaAltFa,
        string MediaAltEn, string OverlayPosition, string Effect, int DisplayOrder, bool IsPublished);
    public sealed record SiteSettingRequest(string SiteName, string? Tagline, string? Phone, string? SecondaryPhone,
        string? Email, string? Address, string? WhatsAppUrl, string? InstagramUrl, string? TelegramUrl,
        string? LinkedInUrl, string? FacebookUrl, string? XUrl, string? FooterText);
    public sealed record CreateFeedbackRequest(string Comment, long? OrderId);\n    public sealed record ProfileDetailsRequest(string DisplayName, string? PhoneNumber, string? AddressFa, string? AddressEn);
}
