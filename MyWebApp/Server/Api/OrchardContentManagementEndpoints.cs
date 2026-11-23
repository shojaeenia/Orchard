using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Localization;
using System.Globalization;
using Microsoft.AspNetCore.Mvc;
using OrchardCore.ContentManagement;
using OrchardCore.ContentManagement.Metadata;
using OrchardCore.ContentManagement.Records;
using YesSql;

namespace MyWebApp.Api;

/// <summary>
/// Generic, role-protected management API. OrchardCore Content Definitions are
/// the schema source; this endpoint intentionally has no hard-coded content-type list.
/// </summary>
public static class OrchardContentManagementEndpoints
{
    private const int MaxItemsPerType = 200;
    private const int MaxPayloadLength = 512 * 1024;

    public static IEndpointRouteBuilder MapOrchardContentManagementEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var admin = endpoints.MapGroup("/api/cms")
            .RequireAuthorization(policy => policy.RequireRole("Administrator", "SiteManager"));

        admin.MapGet("/definitions", async ([FromServices] IContentDefinitionManager definitions) =>
        {
            var types = await definitions.ListTypeDefinitionsAsync();
            var result = types
                .OrderBy(x => x.DisplayName)
                .Select(type => new
                {
                    name = type.Name,
                    displayName = type.DisplayName,
                    settings = type.Settings,
                    parts = type.Parts.Select(part => new
                    {
                        name = part.Name,
                        settings = part.Settings,
                        fields = part.PartDefinition.Fields.Select(field => new
                        {
                            name = field.Name,
                            displayName = ReadDisplayName(field.Settings, field.Name),
                            fieldType = field.FieldDefinition.Name,
                            settings = field.Settings
                        })
                    })
                });

            return Results.Ok(new { items = result });
        }).WithTags("Orchard CMS Management");

        admin.MapGet("/items/{contentType}", async (
            string contentType,
            [FromServices] IContentDefinitionManager definitions,
            [FromServices] YesSql.ISession session) =>
        {
            if (!await IsKnownTypeAsync(definitions, contentType))
                return Results.NotFound(new { error = "نوع محتوای درخواستی در OrchardCore تعریف نشده است." });

            var items = await session.Query<ContentItem, ContentItemIndex>(
                x => x.ContentType == contentType && x.Latest)
                .Take(contentType == "SiteResource" ? 1000 : MaxItemsPerType)
                .ListAsync();

            return Results.Ok(new
            {
                items = items.OrderByDescending(x => x.ModifiedUtc ?? x.CreatedUtc)
                    .Select(ToJson)
            });
        }).WithTags("Orchard CMS Management");

        admin.MapGet("/items/{contentType}/{id}", async (
            string contentType,
            string id,
            [FromServices] IContentManager manager) =>
        {
            var item = await manager.GetAsync(id, VersionOptions.Latest);
            return item is null || item.ContentType != contentType
                ? Results.NotFound()
                : Results.Ok(ToJson(item));
        }).WithTags("Orchard CMS Management");

        admin.MapPost("/items/{contentType}", async (
            string contentType,
            [FromBody] ContentItemWriteRequest request,
            [FromServices] IContentDefinitionManager definitions,
            [FromServices] IContentManager manager,
            [FromServices] YesSql.ISession session,
            HttpContext context) =>
        {
            var definition = await definitions.GetTypeDefinitionAsync(contentType);
            if (definition is null) return Results.NotFound(new { error = "نوع محتوا یافت نشد." });
            var validation = ValidatePayload(definition, request);
            if (validation is not null) return Results.BadRequest(new { error = validation });

            var item = await manager.NewAsync(contentType);
            var node = JsonSerializer.SerializeToNode(item)!.AsObject();
            ApplyPayload(node, request);
            var resourceError = await ConfigureSiteResourceAsync(node, contentType, item.ContentItemId, null, null, context, session);
            if (resourceError is not null) return Results.BadRequest(new { error = resourceError });
            item = node.Deserialize<ContentItem>()!;

            if (!await manager.CreateAsync(item, VersionOptions.Draft))
                return Results.Problem("ایجاد پیش‌نویس محتوا ناموفق بود.");

            if (request.Published)
                await manager.PublishAsync(item);

            return Results.Created(
                $"/api/cms/items/{contentType}/{item.ContentItemId}",
                ToJson(item));
        }).WithTags("Orchard CMS Management");

        admin.MapPut("/items/{contentType}/{id}", async (
            string contentType,
            string id,
            [FromBody] ContentItemWriteRequest request,
            [FromServices] IContentDefinitionManager definitions,
            [FromServices] IContentManager manager,
            [FromServices] YesSql.ISession session,
            HttpContext context) =>
        {
            var definition = await definitions.GetTypeDefinitionAsync(contentType);
            if (definition is null) return Results.NotFound(new { error = "نوع محتوا یافت نشد." });
            var validation = ValidatePayload(definition, request);
            if (validation is not null) return Results.BadRequest(new { error = validation });

            var item = await manager.GetAsync(id, VersionOptions.DraftRequired);
            if (item is null || item.ContentType != contentType) return Results.NotFound();

            var node = JsonSerializer.SerializeToNode(item)!.AsObject();
            var previousResourceKey = ReadText(node["SiteResource"] as JsonObject, "Key");
            var previousLocalizationSet = node["LocalizationPart"]?["LocalizationSet"]?.GetValue<string>();
            ApplyPayload(node, request);
            var resourceError = await ConfigureSiteResourceAsync(node, contentType, id, previousResourceKey, previousLocalizationSet, context, session);
            if (resourceError is not null) return Results.BadRequest(new { error = resourceError });
            item = node.Deserialize<ContentItem>()!;
            await manager.UpdateAsync(item);

            if (request.Published)
                await manager.PublishAsync(item);
            else
                await manager.SaveDraftAsync(item);

            return Results.Ok(ToJson(item));
        }).WithTags("Orchard CMS Management");

        admin.MapDelete("/items/{contentType}/{id}", async (
            string contentType,
            string id,
            [FromServices] IContentManager manager) =>
        {
            var item = await manager.GetAsync(id, VersionOptions.Latest);
            if (item is null || item.ContentType != contentType) return Results.NotFound();
            await manager.RemoveAsync(item);
            return Results.NoContent();
        }).WithTags("Orchard CMS Management");

        return endpoints;
    }

    private static async Task<string?> ConfigureSiteResourceAsync(
        JsonObject node,
        string contentType,
        string contentItemId,
        string? previousKey,
        string? previousLocalizationSet,
        HttpContext context,
        YesSql.ISession session)
    {
        if (!string.Equals(contentType, "SiteResource", StringComparison.Ordinal)) return null;

        var part = node["SiteResource"] as JsonObject;
        var key = ReadText(part, "Key").Trim();
        var value = ReadText(part, "Value");
        if (string.IsNullOrWhiteSpace(key) || string.IsNullOrWhiteSpace(value))
            return "کلید و مقدار Resource الزامی است.";
        if (key.Length > 160) return "کلید Resource حداکثر ۱۶۰ نویسه می‌تواند داشته باشد.";

        var localization = node["LocalizationPart"] as JsonObject ?? new JsonObject();
        var culture = localization["Culture"]?.GetValue<string>();
        if (string.IsNullOrWhiteSpace(culture))
            culture = context.Features.Get<IRequestCultureFeature>()?.RequestCulture.UICulture.Name
                ?? CultureInfo.CurrentUICulture.Name;

        var existingItems = await session.Query<ContentItem, ContentItemIndex>(
            x => x.ContentType == "SiteResource" && x.Latest).ListAsync();
        string? matchingSet = null;
        foreach (var existing in existingItems)
        {
            if (string.Equals(existing.ContentItemId, contentItemId, StringComparison.OrdinalIgnoreCase)) continue;
            var existingNode = ToJson(existing);
            var existingPart = existingNode["SiteResource"] as JsonObject;
            var existingKey = ReadText(existingPart, "Key");
            var existingCulture = existingNode["LocalizationPart"]?["Culture"]?.GetValue<string>();
            if (!string.Equals(existingKey, key, StringComparison.OrdinalIgnoreCase)) continue;
            if (string.Equals(existingCulture, culture, StringComparison.OrdinalIgnoreCase))
                return $"برای کلید «{key}» در فرهنگ {culture} یک Resource دیگر وجود دارد.";
            matchingSet ??= existingNode["LocalizationPart"]?["LocalizationSet"]?.GetValue<string>();
        }

        var currentSet = string.Equals(previousKey, key, StringComparison.OrdinalIgnoreCase)
            ? previousLocalizationSet
            : null;
        localization["Culture"] = culture;
        localization["LocalizationSet"] = matchingSet ?? currentSet ?? Guid.NewGuid().ToString("N");
        node["LocalizationPart"] = localization;
        return null;
    }

    private static async Task<bool> IsKnownTypeAsync(IContentDefinitionManager definitions, string name)
        => await definitions.GetTypeDefinitionAsync(name) is not null;

    private static string ReadDisplayName(JsonObject settings, string fallback)
    {
        foreach (var source in new[] { settings, settings["ContentPartFieldSettings"] as JsonObject })
        {
            if (source is null) continue;

            foreach (var key in new[] { "DisplayName", "Hint" })
            {
                if (source[key] is JsonValue value && value.TryGetValue<string>(out var text) &&
                    !string.IsNullOrWhiteSpace(text))
                    return text;
            }
        }

        return fallback;
    }

    private static string? ValidatePayload(
        OrchardCore.ContentManagement.Metadata.Models.ContentTypeDefinition definition,
        ContentItemWriteRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.DisplayText) || request.DisplayText.Length > 500)
            return "عنوان نمایشی الزامی است و حداکثر ۵۰۰ نویسه می‌تواند داشته باشد.";

        if (request.Content.ToJsonString().Length > MaxPayloadLength)
            return "حجم محتوای ارسالی بیش از حد مجاز است.";

        var allowedParts = definition.Parts.ToDictionary(x => x.Name, StringComparer.OrdinalIgnoreCase);
        foreach (var part in request.Content)
        {
            if (!allowedParts.TryGetValue(part.Key, out var partDefinition))
                return $"بخش «{part.Key}» در تعریف این نوع محتوا وجود ندارد.";

            if (part.Value is not JsonObject fields)
                return $"مقدار بخش «{part.Key}» باید یک شیء JSON باشد.";

            var knownFields = partDefinition.PartDefinition.Fields
                .Select(x => x.Name)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            // Built-in parts such as TitlePart have their own properties rather than
            // ContentField definitions. Custom parts are validated against their fields.
            if (knownFields.Count > 0)
            {
                foreach (var field in fields)
                {
                    if (!knownFields.Contains(field.Key))
                        return $"فیلد «{field.Key}» در بخش «{part.Key}» تعریف نشده است.";
                }
            }
        }

        return null;
    }

    private static void ApplyPayload(JsonObject node, ContentItemWriteRequest request)
    {
        node["DisplayText"] = request.DisplayText.Trim();

        foreach (var part in request.Content)
        {
            // Culture and LocalizationSet are server-owned Orchard metadata, not editable field payload.
            if (string.Equals(part.Key, "LocalizationPart", StringComparison.OrdinalIgnoreCase)) continue;
            node[part.Key] = part.Value?.DeepClone();
        }
    }

    private static JsonObject ToJson(ContentItem item)
        => JsonSerializer.SerializeToNode(item)!.AsObject();

    private static string ReadText(JsonObject? part, string field)
        => part?[field]?["Text"]?.GetValue<string>() ?? string.Empty;

    public sealed record ContentItemWriteRequest(
        string DisplayText,
        JsonObject Content,
        bool Published);
}
