using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using System.Text.Json.Nodes;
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

        return endpoints;
    }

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

    public sealed record ContactStatusRequest(string Status);

    public sealed record ContactMessageRequest(
        string Name,
        string Email,
        string? Phone,
        string? Subject,
        string Message,
        string? Website);
}
