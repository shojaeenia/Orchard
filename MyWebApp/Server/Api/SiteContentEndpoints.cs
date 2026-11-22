using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Globalization;
using OrchardCore.ContentManagement;
using OrchardCore.ContentManagement.Records;
using YesSql;

namespace MyWebApp.Api;

public static class SiteContentEndpoints
{
    public static IEndpointRouteBuilder MapSiteContentEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapGet("/api/site/home", async ([FromServices] YesSql.ISession session) =>
        {
            var pages = await session.Query<ContentItem, ContentItemIndex>(
                x => x.ContentType == "LandingPage" && x.Published).ListAsync();

            var products = await session.Query<ContentItem, ContentItemIndex>(
                x => x.ContentType == "SiteProduct" && x.Published).ListAsync();

            var heroSlides = await session.Query<ContentItem, ContentItemIndex>(
                x => x.ContentType == "HeroSlide" && x.Published).ListAsync();

            var testimonials = await session.Query<ContentItem, ContentItemIndex>(
                x => x.ContentType == "Testimonial" && x.Published).ListAsync();

            return Results.Ok(new
            {
                page = pages.OrderByDescending(x => x.PublishedUtc).Select(ToPublicItem).FirstOrDefault(),
                products = products.OrderBy(x => ReadText(x, "SiteProduct", "DisplayOrder"))
                    .Select(ToPublicItem),
                heroSlides = heroSlides.OrderBy(x => int.TryParse(ReadText(x, "HeroSlide", "DisplayOrder"), out var order) ? order : int.MaxValue)
                    .Select(ToPublicItem),
                testimonials = testimonials.OrderBy(x => int.TryParse(ReadText(x, "Testimonial", "DisplayOrder"), out var order) ? order : int.MaxValue)
                    .Select(ToPublicItem)
            });
        }).AllowAnonymous();

        endpoints.MapPost("/api/site/contact", async (
            [FromBody] ContactMessageRequest request,
            [FromServices] IContentManager contentManager) =>
        {
            if (!string.IsNullOrWhiteSpace(request.Website))
                return Results.Accepted();

            if (string.IsNullOrWhiteSpace(request.Name) ||
                string.IsNullOrWhiteSpace(request.Email) ||
                string.IsNullOrWhiteSpace(request.Message))
            {
                return Results.BadRequest(new { error = "نام، ایمیل و متن پیام الزامی است." });
            }

            if (request.Name.Length > 120 || request.Email.Length > 254 ||
                (request.Phone?.Length ?? 0) > 40 || (request.Subject?.Length ?? 0) > 180 ||
                request.Message.Length > 5000)
            {
                return Results.BadRequest(new { error = "طول یکی از فیلدها بیش از حد مجاز است." });
            }

            var item = await contentManager.NewAsync("ContactMessage");
            var itemJson = JsonSerializer.SerializeToNode(item)!.AsObject();
            itemJson["DisplayText"] = $"پیام وب‌سایت - {request.Name.Trim()}";
            itemJson["ContactMessage"] = new JsonObject
            {
                ["Name"] = new JsonObject { ["Text"] = request.Name.Trim() },
                ["Email"] = new JsonObject { ["Text"] = request.Email.Trim() },
                ["Phone"] = new JsonObject { ["Text"] = request.Phone?.Trim() ?? string.Empty },
                ["Subject"] = new JsonObject { ["Text"] = request.Subject?.Trim() ?? string.Empty },
                ["Message"] = new JsonObject { ["Text"] = request.Message.Trim() },
                ["SubmittedUtc"] = new JsonObject { ["Text"] = DateTime.UtcNow.ToString("O") }
            };
            item = itemJson.Deserialize<ContentItem>()!;

            // Public messages are saved as drafts so an editor can review them in Orchard.
            var created = await contentManager.CreateAsync(item, VersionOptions.Draft);
            return created
                ? Results.Accepted(value: new { received = true })
                : Results.Problem("پیام ذخیره نشد. لطفاً دوباره تلاش کنید.");
        }).AllowAnonymous();

        var admin = endpoints.MapGroup("/api/admin").RequireAuthorization(policy => policy.RequireRole("Administrator", "SiteManager"));
        admin.MapGet("/contact-messages", async ([FromServices] YesSql.ISession session) =>
        {
            var messages = await session.Query<ContentItem, ContentItemIndex>(
                x => x.ContentType == "ContactMessage" && x.Latest).ListAsync();
            return Results.Ok(messages.OrderByDescending(x => ReadText(x, "ContactMessage", "SubmittedUtc"))
                .Take(200).Select(item => new {
                    id = item.ContentItemId,
                    name = ReadText(item, "ContactMessage", "Name"),
                    email = ReadText(item, "ContactMessage", "Email"),
                    phone = ReadText(item, "ContactMessage", "Phone"),
                    subject = ReadText(item, "ContactMessage", "Subject"),
                    message = ReadText(item, "ContactMessage", "Message"),
                    submittedUtc = ReadText(item, "ContactMessage", "SubmittedUtc"),
                    status = item.Published ? "Published" : "Pending",
                    adminStatus = ReadText(item, "ContactMessage", "AdminStatus") is { Length: > 0 } status ? status : "Unread"
                }));
        });

        admin.MapPut("/contact-messages/{id}/status", async (string id, [FromBody] ContactStatusRequest request,
            [FromServices] IContentManager manager) =>
        {
            if (request.Status is not ("Unread" or "Read" or "Archived")) return Results.BadRequest();
            var item = await manager.GetAsync(id, VersionOptions.DraftRequired);
            if (item is null || item.ContentType != "ContactMessage") return Results.NotFound();
            var node = JsonSerializer.SerializeToNode(item)!.AsObject();
            if (node["ContactMessage"] is not JsonObject part) return Results.BadRequest();
            part["AdminStatus"] = new JsonObject { ["Text"] = request.Status };
            item = node.Deserialize<ContentItem>()!;
            await manager.UpdateAsync(item);
            await manager.SaveDraftAsync(item);
            return Results.Ok(new { id, status = request.Status });
        });

        admin.MapGet("/site-content/{contentType}", async (string contentType, [FromServices] YesSql.ISession session) =>
        {
            if (contentType is not ("SiteProduct" or "HeroSlide" or "LandingPage" or "Testimonial")) return Results.BadRequest();
            var items = await session.Query<ContentItem, ContentItemIndex>(x => x.ContentType == contentType && x.Latest).ListAsync();
            return Results.Ok(items.OrderBy(x => ReadText(x, contentType, "DisplayOrder"))
                .Select(item => ToPublicItem(item)));
        });

        admin.MapPost("/site-content/{contentType}", async (string contentType, [FromBody] AdminContentRequest request,
            [FromServices] IContentManager manager) =>
        {
            if (contentType is not ("SiteProduct" or "HeroSlide" or "Testimonial")) return Results.BadRequest();
            var validation = ValidateAdminContent(contentType, request);
            if (validation is not null) return Results.BadRequest(new { error = validation });
            var item = await manager.NewAsync(contentType);
            var node = JsonSerializer.SerializeToNode(item)!.AsObject();
            ApplyAdminContent(node, contentType, request);
            item = node.Deserialize<ContentItem>()!;
            await manager.CreateAsync(item, VersionOptions.Draft);
            await manager.PublishAsync(item);
            return Results.Created("/api/admin/site-content/" + contentType + "/" + item.ContentItemId, ToPublicItem(item));
        });

        admin.MapPut("/site-content/{contentType}/{id}", async (string contentType, string id,
            [FromBody] AdminContentRequest request, [FromServices] IContentManager manager) =>
        {
            if (contentType is not ("SiteProduct" or "HeroSlide" or "LandingPage" or "Testimonial")) return Results.BadRequest();
            var validation = ValidateAdminContent(contentType, request);
            if (validation is not null) return Results.BadRequest(new { error = validation });
            var item = await manager.GetAsync(id, VersionOptions.DraftRequired);
            if (item is null || item.ContentType != contentType) return Results.NotFound();
            var node = JsonSerializer.SerializeToNode(item)!.AsObject();
            ApplyAdminContent(node, contentType, request);
            item = node.Deserialize<ContentItem>()!;
            await manager.UpdateAsync(item);
            await manager.PublishAsync(item);
            return Results.Ok(ToPublicItem(item));
        });

        admin.MapDelete("/site-content/{contentType}/{id}", async (string contentType, string id,
            [FromServices] IContentManager manager) =>
        {
            if (contentType is not ("SiteProduct" or "HeroSlide" or "Testimonial")) return Results.BadRequest();
            var item = await manager.GetAsync(id, VersionOptions.Latest);
            if (item is null || item.ContentType != contentType) return Results.NotFound();
            await manager.RemoveAsync(item);
            return Results.NoContent();
        });

        return endpoints;
    }

    private static string? ValidateAdminContent(string contentType, AdminContentRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Title) || request.Title.Length > 180)
            return "عنوان الزامی است و حداکثر ۱۸۰ نویسه می‌تواند داشته باشد.";
        if ((request.Description?.Length ?? 0) > 10000 || (request.Summary?.Length ?? 0) > 2000)
            return "طول توضیحات بیش از حد مجاز است.";
        if (contentType == "SiteProduct")
        {
            if ((request.ImagesJson?.Length ?? 0) > 12000 || (request.SpecificationsJson?.Length ?? 0) > 12000 || (request.FaqJson?.Length ?? 0) > 12000)
                return "حجم اطلاعات گالری، مشخصات یا FAQ بیش از حد مجاز است.";
            if (!ValidJsonArray(request.ImagesJson) || !ValidJsonArray(request.SpecificationsJson) || !ValidJsonArray(request.FaqJson))
                return "ساختار تصاویر، مشخصات و پرسش‌های متداول باید JSON معتبر از نوع آرایه باشد.";
        }
        if (contentType == "HeroSlide" && (request.MediaUrl?.Length ?? 0) > 2000)
            return "آدرس رسانه بیش از حد مجاز است.";
        if (contentType == "Testimonial")
        {
            if (string.IsNullOrWhiteSpace(request.Quote) || request.Quote.Length > 3000)
                return "متن نظر مشتری الزامی است و حداکثر ۳۰۰۰ نویسه می‌تواند باشد.";
            if ((request.CustomerName?.Length ?? 0) > 120 || (request.CustomerRole?.Length ?? 0) > 160)
                return "طول نام یا عنوان مشتری بیش از حد مجاز است.";
            if (!int.TryParse(request.Rating, out var rating) || rating is < 1 or > 5)
                return "امتیاز نظر باید عددی بین ۱ تا ۵ باشد.";
        }
        if (contentType == "LandingPage")
        {
            var hasLatitude = !string.IsNullOrWhiteSpace(request.MapLatitude);
            var hasLongitude = !string.IsNullOrWhiteSpace(request.MapLongitude);
            if (hasLatitude != hasLongitude)
                return "برای نمایش نقشه، هر دو مختصات عرض و طول جغرافیایی را وارد کنید.";
            if (hasLatitude && (!double.TryParse(request.MapLatitude, NumberStyles.Float, CultureInfo.InvariantCulture, out var latitude) || latitude is < -90 or > 90))
                return "عرض جغرافیایی باید عددی بین ۹۰- و ۹۰ باشد.";
            if (hasLongitude && (!double.TryParse(request.MapLongitude, NumberStyles.Float, CultureInfo.InvariantCulture, out var longitude) || longitude is < -180 or > 180))
                return "طول جغرافیایی باید عددی بین ۱۸۰- و ۱۸۰ باشد.";
            if (!string.IsNullOrWhiteSpace(request.MapZoom) && (!int.TryParse(request.MapZoom, out var zoom) || zoom is < 2 or > 20))
                return "بزرگ‌نمایی نقشه باید عددی بین ۲ تا ۲۰ باشد.";
            if ((request.MapLabel?.Length ?? 0) > 160)
                return "عنوان نشانگر نقشه حداکثر ۱۶۰ نویسه می‌تواند باشد.";
        }
        return null;
    }

    private static bool ValidJsonArray(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return true;
        try { return JsonNode.Parse(value) is JsonArray; } catch { return false; }
    }

    private static void ApplyAdminContent(JsonObject node, string contentType, AdminContentRequest request)
    {
        node["DisplayText"] = request.Title.Trim();
        var part = node[contentType] as JsonObject ?? new JsonObject();
        void Put(string name, string? value) => part[name] = new JsonObject { ["Text"] = value?.Trim() ?? string.Empty };
        if (contentType == "Testimonial")
        {
            Put("Quote", request.Quote); Put("CustomerName", request.CustomerName);
            Put("CustomerRole", request.CustomerRole); Put("Rating", request.Rating);
            Put("DisplayOrder", request.DisplayOrder);
        }
        else if (contentType == "LandingPage")
        {
            Put("MapLatitude", request.MapLatitude); Put("MapLongitude", request.MapLongitude);
            Put("MapZoom", request.MapZoom); Put("MapLabel", request.MapLabel);
        }
        else if (contentType == "SiteProduct")
        {
            Put("Category", request.Category); Put("Summary", request.Summary); Put("Description", request.Description);
            Put("Badge", request.Badge); Put("DisplayOrder", request.DisplayOrder);
            Put("ImageUrl", request.ImageUrl);
            Put("ImagesJson", request.ImagesJson); Put("SpecificationsJson", request.SpecificationsJson); Put("FaqJson", request.FaqJson);
        }
        else
        {
            Put("Eyebrow", request.Eyebrow); Put("Title", request.Title); Put("Description", request.Description);
            Put("PrimaryLabel", request.PrimaryLabel); Put("PrimaryUrl", request.PrimaryUrl);
            Put("SecondaryLabel", request.SecondaryLabel); Put("SecondaryUrl", request.SecondaryUrl);
            Put("MediaType", request.MediaType); Put("MediaUrl", request.MediaUrl); Put("MediaAlt", request.MediaAlt);
            Put("DisplayOrder", request.DisplayOrder);
        }
        node[contentType] = part;
    }

    public sealed record ContactStatusRequest(string Status);

    public sealed record AdminContentRequest(
        string Title, string? Category, string? Summary, string? Description, string? Badge, string? DisplayOrder,
        string? ImageUrl, string? ImagesJson, string? SpecificationsJson, string? FaqJson,
        string? Eyebrow, string? PrimaryLabel, string? PrimaryUrl, string? SecondaryLabel, string? SecondaryUrl,
        string? MediaType, string? MediaUrl, string? MediaAlt,
        string? MapLatitude, string? MapLongitude, string? MapZoom, string? MapLabel,
        string? Quote, string? CustomerName, string? CustomerRole, string? Rating);

    private static object ToPublicItem(ContentItem item) => new
    {
        id = item.ContentItemId,
        displayText = item.DisplayText,
        // ContentItemConverter writes custom parts as top-level JSON properties.
        content = JsonSerializer.SerializeToNode(item)
    };

    private static string ReadText(ContentItem item, string part, string field)
    {
        var content = JsonSerializer.SerializeToNode(item);
        return content?[part]?[field]?["Text"]?.GetValue<string>() ?? string.Empty;
    }

    public sealed record ContactMessageRequest(
        string Name,
        string Email,
        string? Phone,
        string? Subject,
        string Message,
        string? Website);
}
