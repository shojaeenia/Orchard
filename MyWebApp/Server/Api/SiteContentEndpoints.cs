using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Localization;
using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using OrchardCore.ContentManagement;
using OrchardCore.ContentManagement.Records;
using YesSql;
using MyWebApp.Data;
using MyWebApp.Security;
using System.Net.Mail;

namespace MyWebApp.Api;

public static class SiteContentEndpoints
{
    private static readonly string[] HomepageSectionTypes =
    [
        "HeroSection", "AboutSection", "ServicesSection", "ApproachSection",
        "ProductShowcaseSection", "GallerySection", "TestimonialsSection", "ContactSection", "CallToActionSection",
        "NewsSection", "EventsSection", "FAQSection", "StatisticsSection", "BranchesSection"
    ];

    public static IEndpointRouteBuilder MapSiteContentEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapGet("/api/site/ui-resources", async (
            HttpContext context,
            IStringLocalizer<UiResource> localizer,
            [FromServices] YesSql.ISession session,
            [FromServices] IOptions<RequestLocalizationOptions> localizationOptions) =>
        {
            var culture = context.Features.Get<IRequestCultureFeature>()?.RequestCulture.UICulture.Name ?? CultureInfo.CurrentUICulture.Name;
            var defaultCulture = localizationOptions.Value.DefaultRequestCulture.UICulture.Name;
            context.Response.Headers.CacheControl = "no-store";

            // Framework/application chrome remains available as a safe fallback.
            // Orchard SiteResource Content Items override those values per culture.
            var resources = localizer.GetAllStrings(includeParentCultures: true)
                .GroupBy(x => x.Name, StringComparer.OrdinalIgnoreCase)
                .ToDictionary(group => group.Key, group => group.First().Value, StringComparer.OrdinalIgnoreCase);

            var orchardResources = await session.Query<ContentItem, ContentItemIndex>(
                x => x.ContentType == "SiteResource" && x.Published).ListAsync();
            var selected = orchardResources
                .Select(item => new
                {
                    Culture = ReadCulture(ToNode(item)),
                    Key = ReadText(ToNode(item)["SiteResource"] as JsonObject, "Key"),
                    Value = ReadText(ToNode(item)["SiteResource"] as JsonObject, "Value")
                })
                .Where(item => !string.IsNullOrWhiteSpace(item.Key) && !string.IsNullOrWhiteSpace(item.Value))
                .Where(item => string.Equals(item.Culture, culture, StringComparison.OrdinalIgnoreCase)
                    || string.Equals(item.Culture, defaultCulture, StringComparison.OrdinalIgnoreCase))
                .GroupBy(item => item.Key, StringComparer.OrdinalIgnoreCase);

            foreach (var group in selected)
            {
                var exact = group.FirstOrDefault(item => string.Equals(item.Culture, culture, StringComparison.OrdinalIgnoreCase));
                var fallback = group.FirstOrDefault(item => string.Equals(item.Culture, defaultCulture, StringComparison.OrdinalIgnoreCase));
                var chosen = exact ?? fallback;
                if (chosen is not null) resources[group.Key] = chosen.Value;
            }

            return Results.Ok(new { culture, defaultCulture, source = "OrchardCore+ApplicationFallback", resources });
        }).AllowAnonymous();

        endpoints.MapGet("/api/site/home", async (
            HttpContext context,
            [FromServices] YesSql.ISession session,
            [FromServices] IOptions<RequestLocalizationOptions> localizationOptions) =>
        {
            var localization = localizationOptions.Value;
            var supportedCultures = localization.SupportedUICultures?.Select(x => x.Name).ToArray() ?? [];
            var defaultCulture = localization.DefaultRequestCulture.UICulture.Name;
            var requestedCulture = context.Features.Get<IRequestCultureFeature>()?.RequestCulture.UICulture.Name
                ?? CultureInfo.CurrentUICulture.Name;
            var culture = supportedCultures.FirstOrDefault(x =>
                string.Equals(x, requestedCulture, StringComparison.OrdinalIgnoreCase)) ?? defaultCulture;

            // Read only published content types used by the homepage and its picker references.
            // Orchard remains authoritative; picker resolution still uses the active tenant culture.
            var published = await session.Query<ContentItem, ContentItemIndex>(x =>
                x.Published && (
                x.ContentType == "HomePage" ||
                x.ContentType == "SiteConfiguration" ||
                x.ContentType == "HomePageDisplaySettings" ||
                x.ContentType == "HeroSection" ||
                x.ContentType == "AboutSection" ||
                x.ContentType == "ServicesSection" ||
                x.ContentType == "ApproachSection" ||
                x.ContentType == "ProductShowcaseSection" ||
                x.ContentType == "GallerySection" ||
                x.ContentType == "TestimonialsSection" ||
                x.ContentType == "ContactSection" ||
                x.ContentType == "CallToActionSection" ||
                x.ContentType == "NewsSection" ||
                x.ContentType == "EventsSection" ||
                x.ContentType == "FAQSection" ||
                x.ContentType == "StatisticsSection" ||
                x.ContentType == "BranchesSection" ||
                x.ContentType == "HeroSlide" ||
                x.ContentType == "Product" ||
                x.ContentType == "ProductSpecification" ||
                x.ContentType == "ProductFaq" ||
                x.ContentType == "ProductCategory" ||
                x.ContentType == "SiteMenuItem" ||
                x.ContentType == "Testimonial" ||
                x.ContentType == "ServiceItem" ||
                x.ContentType == "AboutFeature" ||
                x.ContentType == "AboutContentBlock" ||
                x.ContentType == "FAQItem" ||
                x.ContentType == "Statistic" ||
                x.ContentType == "Branch" ||
                x.ContentType == "NewsArticle" ||
                x.ContentType == "Event")).ListAsync();
            var byId = published.Where(x => !string.IsNullOrWhiteSpace(x.ContentItemId))
                .ToDictionary(x => x.ContentItemId, StringComparer.OrdinalIgnoreCase);
            var nodes = published.ToDictionary(x => x.ContentItemId, ToNode, StringComparer.OrdinalIgnoreCase);
            var byLocalizationSet = published
                .Select(item => new
                {
                    Item = item,
                    Set = nodes[item.ContentItemId]["LocalizationPart"]?["LocalizationSet"]?.GetValue<string>()
                })
                .Where(entry => !string.IsNullOrWhiteSpace(entry.Set))
                .GroupBy(entry => entry.Set!, StringComparer.OrdinalIgnoreCase)
                .ToDictionary(group => group.Key, group => group.Select(entry => entry.Item).ToArray(), StringComparer.OrdinalIgnoreCase);

            ContentItem? Resolve(ContentItem? source)
            {
                if (source is null) return null;
                var sourceNode = nodes[source.ContentItemId];
                var sourceCulture = ReadCulture(sourceNode);
                if (string.Equals(sourceCulture, culture, StringComparison.OrdinalIgnoreCase)) return source;

                var localizationSet = sourceNode["LocalizationPart"]?["LocalizationSet"]?.GetValue<string>();
                if (string.IsNullOrWhiteSpace(localizationSet) ||
                    !byLocalizationSet.TryGetValue(localizationSet, out var candidates)) return null;

                return candidates.FirstOrDefault(candidate =>
                           string.Equals(ReadCulture(nodes[candidate.ContentItemId]), culture, StringComparison.OrdinalIgnoreCase))
                       ?? candidates.FirstOrDefault(candidate =>
                           string.Equals(ReadCulture(nodes[candidate.ContentItemId]), defaultCulture, StringComparison.OrdinalIgnoreCase));
            }

            ContentItem? Find(string? id, bool retainSourceAsFallback = false)
            {
                if (string.IsNullOrWhiteSpace(id) || !byId.TryGetValue(id, out var item)) return null;
                // Content Picker references are exact published item IDs. If a selected
                // product has no translation/localization set, keep that published item
                // after trying the active and default cultures instead of dropping it.
                return Resolve(item) ?? (retainSourceAsFallback ? item : null);
            }

            JsonObject? Node(ContentItem? item) => item is null ? null : nodes[item.ContentItemId].DeepClone().AsObject();

            JsonArray? PickerIds(JsonObject? part, string field) =>
                part?[field]?["ContentItemIds"] as JsonArray;

            object[] ResolvePicker(JsonObject? part, string field, bool retainSourceAsFallback = false) =>
                (PickerIds(part, field)?.Select(x => x?.GetValue<string>()).Where(x => !string.IsNullOrWhiteSpace(x))
                    .Select(id => Find(id, retainSourceAsFallback)).Where(x => x is not null).Cast<ContentItem>()
                    .Select(ToPublicItem).ToArray()) ?? [];

            var homePage = published.Where(x => x.ContentType == "HomePage")
                .Select(Resolve).FirstOrDefault(x => x is not null);
            var homeNode = Node(homePage);
            var homePart = homeNode?["HomePage"] as JsonObject;

            var siteConfiguration = published.Where(x => x.ContentType == "SiteConfiguration")
                .Select(Resolve).FirstOrDefault(x => x is not null);
            var siteNode = Node(siteConfiguration);
            var sitePart = siteNode?["SiteConfiguration"] as JsonObject;

            var headerMenu = ResolvePicker(sitePart, "HeaderMenu");
            var footerMenu = ResolvePicker(sitePart, "FooterLinks");

            // Homepage display settings are localized independently from the homepage content.
            // If a culture-specific settings item is missing, use the default-culture item;
            // if no settings item exists at all, retain the legacy HomePage.Sections picker.
            var displaySettingsItems = published.Where(x => x.ContentType == "HomePageDisplaySettings").ToArray();
            var displaySettingsItem = displaySettingsItems.FirstOrDefault(item =>
                    string.Equals(ReadCulture(nodes[item.ContentItemId]), culture, StringComparison.OrdinalIgnoreCase))
                ?? displaySettingsItems.FirstOrDefault(item =>
                    string.Equals(ReadCulture(nodes[item.ContentItemId]), defaultCulture, StringComparison.OrdinalIgnoreCase));
            var displaySettingsNode = Node(displaySettingsItem);
            var displaySettingsPart = displaySettingsNode?["HomePageDisplaySettings"] as JsonObject;
            var configuredSectionIds = PickerIds(displaySettingsPart, "Sections") ?? PickerIds(homePart, "Sections");
            var orderedSectionIds = configuredSectionIds?
                .Select(x => x?.GetValue<string>())
                .Where(x => !string.IsNullOrWhiteSpace(x))
                .Cast<string>()
                .Distinct(StringComparer.OrdinalIgnoreCase)
                ?? Enumerable.Empty<string>();
            var disabledSectionIds = (PickerIds(displaySettingsPart, "DisabledSections")?
                .Select(x => x?.GetValue<string>())
                .Where(x => !string.IsNullOrWhiteSpace(x))
                .Cast<string>()
                .Select(id => Find(id)?.ContentItemId ?? id)
                ?? Enumerable.Empty<string>())
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            var sections = new List<object>();
            var products = new List<object>();
            var testimonials = new List<object>();

            foreach (var sectionId in orderedSectionIds)
            {
                var sectionItem = Find(sectionId);
                if (sectionItem is null
                    || disabledSectionIds.Contains(sectionId)
                    || disabledSectionIds.Contains(sectionItem.ContentItemId)
                    || !HomepageSectionTypes.Contains(sectionItem.ContentType, StringComparer.Ordinal))
                    continue;

                var sectionNode = Node(sectionItem)!;
                var part = sectionNode[sectionItem.ContentType] as JsonObject;
                var sectionItems = new object[] { };

                if (sectionItem.ContentType == "HeroSection")
                    sectionItems = ResolvePicker(part, "Slides");
                else if (sectionItem.ContentType == "ServicesSection")
                    sectionItems = ResolvePicker(part, "Services");
                else if (sectionItem.ContentType == "ProductShowcaseSection")
                {
                    sectionItems = (PickerIds(part, "Products")?.Select(x => x?.GetValue<string>())
                        .Where(x => !string.IsNullOrWhiteSpace(x))
                        .Select(id => Find(id, retainSourceAsFallback: true))
                        .Where(x => x is not null)
                        .Cast<ContentItem>()
                        .DistinctBy(product => product.ContentItemId, StringComparer.OrdinalIgnoreCase)
                        .Select(product =>
                        {
                            var productNode = Node(product)!;
                            var productPart = productNode["Product"] as JsonObject;
                            return (object)new
                            {
                                id = product.ContentItemId,
                                contentType = product.ContentType,
                                displayText = product.DisplayText,
                                contentCulture = ReadCulture(productNode),
                                fields = productPart?.DeepClone(),
                                specifications = ResolvePicker(productPart, "Specifications", retainSourceAsFallback: true)
                            };
                        }).ToArray()) ?? [];
                    products.AddRange(sectionItems);
                }
                else if (sectionItem.ContentType == "TestimonialsSection")
                {
                    sectionItems = ResolvePicker(part, "Testimonials");
                    testimonials.AddRange(sectionItems);
                }
                else if (sectionItem.ContentType == "FAQSection")
                    sectionItems = ResolvePicker(part, "FAQs");
                else if (sectionItem.ContentType == "StatisticsSection")
                    sectionItems = ResolvePicker(part, "Statistics");
                else if (sectionItem.ContentType == "BranchesSection")
                    sectionItems = ResolvePicker(part, "Branches");
                else if (sectionItem.ContentType == "AboutSection")
                {
                    sectionItems = (PickerIds(part, "ContentBlocks")?.Select(x => x?.GetValue<string>())
                        .Where(x => !string.IsNullOrWhiteSpace(x)).Select(id => Find(id)).Where(x => x is not null)
                        .Cast<ContentItem>().Select(block =>
                        {
                            var blockNode = Node(block)!;
                            var blockPart = blockNode["AboutContentBlock"] as JsonObject;
                            return (object)new
                            {
                                id = block.ContentItemId,
                                contentType = block.ContentType,
                                displayText = block.DisplayText,
                                contentCulture = ReadCulture(blockNode),
                                fields = blockPart?.DeepClone(),
                                items = ResolvePicker(blockPart, "Features")
                            };
                        }).ToArray()) ?? [];
                }
                else if (sectionItem.ContentType is "NewsSection" or "EventsSection")
                {
                    var type = sectionItem.ContentType == "NewsSection" ? "NewsArticle" : "Event";
                    sectionItems = published.Where(x => x.ContentType == type)
                        .GroupBy(x =>
                        {
                            var set = nodes[x.ContentItemId]["LocalizationPart"]?["LocalizationSet"]?.GetValue<string>();
                            return string.IsNullOrWhiteSpace(set) ? x.ContentItemId : set;
                        }, StringComparer.OrdinalIgnoreCase)
                        .Select(group => group.FirstOrDefault(x => string.Equals(ReadCulture(nodes[x.ContentItemId]), culture, StringComparison.OrdinalIgnoreCase))
                            ?? group.FirstOrDefault(x => string.Equals(ReadCulture(nodes[x.ContentItemId]), defaultCulture, StringComparison.OrdinalIgnoreCase)))
                        .Where(x => x is not null).Cast<ContentItem>()
                        .Select(item =>
                        {
                            var node = nodes[item.ContentItemId];
                            var itemPart = node[item.ContentType] as JsonObject;
                            string? image = (itemPart?["FeaturedImage"]?["Paths"] as JsonArray)?.FirstOrDefault()?.GetValue<string>();
                            if (!string.IsNullOrWhiteSpace(image)) image = image.StartsWith("/", StringComparison.Ordinal) ? image : "/media/" + image.TrimStart('/');
                            return (object)new
                            {
                                id = item.ContentItemId,
                                contentType = item.ContentType,
                                title = item.DisplayText,
                                slug = node["AutoroutePart"]?["Path"]?.GetValue<string>(),
                                culture = ReadCulture(node),
                                summary = ReadText(itemPart, "Summary"),
                                body = ReadText(itemPart, item.ContentType == "NewsArticle" ? "Body" : "Description"),
                                publishDate = ReadText(itemPart, item.ContentType == "NewsArticle" ? "PublishDate" : "StartDateTime"),
                                author = ReadText(itemPart, "Author"),
                                location = ReadText(itemPart, "Location"),
                                eventMode = ReadText(itemPart, "EventMode"),
                                featuredImageUrl = image
                            };
                        }).ToArray();
                }

                sections.Add(new
                {
                    contentType = sectionItem.ContentType,
                    contentItemId = sectionItem.ContentItemId,
                    displayText = sectionItem.DisplayText,
                    contentCulture = ReadCulture(sectionNode),
                    fields = part?.DeepClone(),
                    items = sectionItems
                });
            }

            context.Response.Headers.CacheControl = "no-store";
            return Results.Ok(new
            {
                culture,
                defaultCulture,
                page = homePage is null ? null : new
                {
                    contentItemId = homePage.ContentItemId,
                    displayText = homePage.DisplayText,
                    contentCulture = ReadCulture(homeNode!),
                    seoTitle = ReadText(homePart, "SeoTitle"),
                    seoDescription = ReadText(homePart, "SeoDescription")
                },
                sectionDisplaySettings = displaySettingsItem is null ? null : new
                {
                    contentItemId = displaySettingsItem.ContentItemId,
                    contentCulture = ReadCulture(displaySettingsNode!)
                },
                site = siteConfiguration is null ? null : new
                {
                    contentItemId = siteConfiguration.ContentItemId,
                    displayText = siteConfiguration.DisplayText,
                    contentCulture = ReadCulture(siteNode!),
                    fields = sitePart?.DeepClone(),
                    headerMenu,
                    footerMenu
                },
                sections,
                products = products.DistinctBy(x => JsonSerializer.Serialize(x)).ToArray(),
                testimonials = testimonials.DistinctBy(x => JsonSerializer.Serialize(x)).ToArray()
            });
        }).AllowAnonymous();

        endpoints.MapGet("/api/site/search", async (
            HttpContext context,
            string? q,
            [FromServices] YesSql.ISession session,
            IOptions<RequestLocalizationOptions> localizationOptions) =>
        {
            var query = (q ?? string.Empty).Trim();
            if (query.Length < 3) return Results.Ok(new { products = Array.Empty<object>(), news = Array.Empty<object>(), events = Array.Empty<object>() });
            query = query.Length > 120 ? query[..120] : query;
            var culture = context.Features.Get<IRequestCultureFeature>()?.RequestCulture.UICulture.Name
                ?? localizationOptions.Value.DefaultRequestCulture.UICulture.Name;
            var defaultCulture = localizationOptions.Value.DefaultRequestCulture.UICulture.Name;
            var published = await session.Query<ContentItem, ContentItemIndex>(x => x.Published &&
                (x.ContentType == "Product" || x.ContentType == "NewsArticle" || x.ContentType == "Event")).ListAsync();
            var nodes = published.ToDictionary(x => x.ContentItemId, ToNode, StringComparer.OrdinalIgnoreCase);
            var localized = published.GroupBy(item =>
                {
                    var set = nodes[item.ContentItemId]["LocalizationPart"]?["LocalizationSet"]?.GetValue<string>();
                    return item.ContentType + ":" + (string.IsNullOrWhiteSpace(set) ? item.ContentItemId : set);
                }, StringComparer.OrdinalIgnoreCase)
                .Select(group => group.FirstOrDefault(item => string.Equals(ReadCulture(nodes[item.ContentItemId]), culture, StringComparison.OrdinalIgnoreCase))
                    ?? group.FirstOrDefault(item => string.Equals(ReadCulture(nodes[item.ContentItemId]), defaultCulture, StringComparison.OrdinalIgnoreCase)))
                .Where(item => item is not null).Cast<ContentItem>();
            object Project(ContentItem item)
            {
                var node = nodes[item.ContentItemId];
                var part = node[item.ContentType] as JsonObject;
                var title = item.DisplayText ?? string.Empty;
                var summary = ReadText(part, "Summary");
                var image = (part?["FeaturedImage"]?["Paths"] as JsonArray)?.FirstOrDefault()?.GetValue<string>();
                if (string.IsNullOrWhiteSpace(image))
                    image = (part?["Image"]?["Paths"] as JsonArray)?.FirstOrDefault()?.GetValue<string>();
                if (!string.IsNullOrWhiteSpace(image))
                    image = image.StartsWith("/", StringComparison.Ordinal) ? image : "/media/" + image.TrimStart('/');
                var path = node["AutoroutePart"]?["Path"]?.GetValue<string>() ?? string.Empty;
                var url = item.ContentType == "Product"
                    ? "/products/detail/?id=" + Uri.EscapeDataString(item.ContentItemId)
                    : (item.ContentType == "NewsArticle" ? "/news/detail/?slug=" : "/events/detail/?slug=") + Uri.EscapeDataString(path);
                return new { id = item.ContentItemId, title, summary, imageUrl = image, url, contentType = item.ContentType };
            }
            static bool ContainsQuery(string? value, string query) =>
                !string.IsNullOrWhiteSpace(value) && value.Contains(query, StringComparison.CurrentCultureIgnoreCase);

            var matches = localized
                .Where(item => item is not null && nodes.ContainsKey(item.ContentItemId))
                .Select(item => new { Item = item, Part = nodes[item.ContentItemId]?[item.ContentType] as JsonObject })
                .Where(entry => ContainsQuery(entry.Item.DisplayText, query)
                    || ContainsQuery(ReadText(entry.Part, "Summary"), query)
                    || ContainsQuery(ReadText(entry.Part, "Description"), query)
                    || ContainsQuery(ReadText(entry.Part, "Tags"), query))
                .ToArray();
            context.Response.Headers.CacheControl = "no-store";
            return Results.Ok(new
            {
                products = matches.Where(x => x.Item.ContentType == "Product").Take(8).Select(x => Project(x.Item)).ToArray(),
                news = matches.Where(x => x.Item.ContentType == "NewsArticle").Take(8).Select(x => Project(x.Item)).ToArray(),
                events = matches.Where(x => x.Item.ContentType == "Event").Take(8).Select(x => Project(x.Item)).ToArray()
            });
        }).AllowAnonymous();

        endpoints.MapGet("/api/site/news-events", async (
            HttpContext context,
            [FromServices] YesSql.ISession session,
            IOptions<RequestLocalizationOptions> localizationOptions) =>
        {
            var culture = context.Features.Get<IRequestCultureFeature>()?.RequestCulture.UICulture.Name
                ?? localizationOptions.Value.DefaultRequestCulture.UICulture.Name;
            var defaultCulture = localizationOptions.Value.DefaultRequestCulture.UICulture.Name;
            var published = await session.Query<ContentItem, ContentItemIndex>(x => x.Published && (x.ContentType == "NewsArticle" || x.ContentType == "Event")).ListAsync();
            var nodes = published.ToDictionary(x => x.ContentItemId, ToNode, StringComparer.OrdinalIgnoreCase);
            var editorial = published.Where(x => x.ContentType is "NewsArticle" or "Event");
            var localized = editorial
                .GroupBy(item =>
                {
                    var set = nodes[item.ContentItemId]["LocalizationPart"]?["LocalizationSet"]?.GetValue<string>();
                    return item.ContentType + ":" + (string.IsNullOrWhiteSpace(set) ? item.ContentItemId : set);
                }, StringComparer.OrdinalIgnoreCase)
                .Select(group => group.FirstOrDefault(item =>
                        string.Equals(ReadCulture(nodes[item.ContentItemId]), culture, StringComparison.OrdinalIgnoreCase))
                    ?? group.FirstOrDefault(item =>
                        string.Equals(ReadCulture(nodes[item.ContentItemId]), defaultCulture, StringComparison.OrdinalIgnoreCase)))
                .Where(item => item is not null).Cast<ContentItem>().ToArray();

            JsonObject? Part(ContentItem item) => nodes[item.ContentItemId][item.ContentType] as JsonObject;
            string Text(JsonObject? part, string name) => ReadText(part, name);
            string? Image(JsonObject? part)
            {
                var path = (part?["FeaturedImage"]?["Paths"] as JsonArray)?.FirstOrDefault()?.GetValue<string>();
                if (string.IsNullOrWhiteSpace(path)) return null;
                return path.StartsWith("/", StringComparison.Ordinal) ? path : "/media/" + path.TrimStart('/');
            }
            DateTimeOffset SortDate(ContentItem item, string field)
            {
                var raw = Text(Part(item), field);
                return DateTimeOffset.TryParse(raw, CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal, out var parsed)
                    ? parsed : DateTimeOffset.MinValue;
            }
            object News(ContentItem item)
            {
                var part = Part(item);
                var node = nodes[item.ContentItemId];
                return new
                {
                    id = item.ContentItemId,
                    title = item.DisplayText,
                    slug = node["AutoroutePart"]?["Path"]?.GetValue<string>(),
                    culture = ReadCulture(node),
                    summary = Text(part, "Summary"),
                    body = Text(part, "Body"),
                    author = Text(part, "Author"),
                    publishDate = Text(part, "PublishDate"),
                    tags = Text(part, "Tags"),
                    featuredImageUrl = Image(part)
                };
            }
            object EventItem(ContentItem item)
            {
                var part = Part(item);
                var node = nodes[item.ContentItemId];
                return new
                {
                    id = item.ContentItemId,
                    title = item.DisplayText,
                    slug = node["AutoroutePart"]?["Path"]?.GetValue<string>(),
                    culture = ReadCulture(node),
                    summary = Text(part, "Summary"),
                    description = Text(part, "Description"),
                    startDateTime = Text(part, "StartDateTime"),
                    endDateTime = Text(part, "EndDateTime"),
                    location = Text(part, "Location"),
                    registrationUrl = Text(part, "RegistrationUrl"),
                    eventMode = Text(part, "EventMode"),
                    organizer = Text(part, "Organizer"),
                    featuredImageUrl = Image(part)
                };
            }

            context.Response.Headers.CacheControl = "no-store";
            return Results.Ok(new
            {
                culture,
                defaultCulture,
                news = localized.Where(x => x.ContentType == "NewsArticle")
                    .OrderByDescending(x => SortDate(x, "PublishDate")).Select(News).ToArray(),
                events = localized.Where(x => x.ContentType == "Event")
                    .OrderBy(x => SortDate(x, "StartDateTime") == DateTimeOffset.MinValue ? DateTimeOffset.MaxValue : SortDate(x, "StartDateTime"))
                    .Select(EventItem).ToArray()
            });
        }).AllowAnonymous();


        endpoints.MapGet("/api/site/news-events/detail", async (
            HttpContext context,
            string type,
            string slug,
            [FromServices] YesSql.ISession session,
            IOptions<RequestLocalizationOptions> localizationOptions) =>
        {
            var contentType = type.Equals("news", StringComparison.OrdinalIgnoreCase) ? "NewsArticle"
                : type.Equals("event", StringComparison.OrdinalIgnoreCase) ? "Event" : null;
            if (contentType is null || string.IsNullOrWhiteSpace(slug)) return Results.BadRequest();
            var culture = context.Features.Get<IRequestCultureFeature>()?.RequestCulture.UICulture.Name
                ?? localizationOptions.Value.DefaultRequestCulture.UICulture.Name;
            var defaultCulture = localizationOptions.Value.DefaultRequestCulture.UICulture.Name;
            var published = await session.Query<ContentItem, ContentItemIndex>(x => x.Published && x.ContentType == contentType).ListAsync();
            var nodes = published.ToDictionary(x => x.ContentItemId, ToNode, StringComparer.OrdinalIgnoreCase);
            var localized = published.Where(x => x.ContentType == contentType)
                .GroupBy(item =>
                {
                    var set = nodes[item.ContentItemId]["LocalizationPart"]?["LocalizationSet"]?.GetValue<string>();
                    return string.IsNullOrWhiteSpace(set) ? item.ContentItemId : set;
                }, StringComparer.OrdinalIgnoreCase)
                .Select(group => group.FirstOrDefault(item => string.Equals(ReadCulture(nodes[item.ContentItemId]), culture, StringComparison.OrdinalIgnoreCase))
                    ?? group.FirstOrDefault(item => string.Equals(ReadCulture(nodes[item.ContentItemId]), defaultCulture, StringComparison.OrdinalIgnoreCase)))
                .Where(item => item is not null).Cast<ContentItem>();
            var item = localized.FirstOrDefault(candidate =>
            {
                var path = nodes[candidate.ContentItemId]["AutoroutePart"]?["Path"]?.GetValue<string>() ?? "";
                return string.Equals(candidate.ContentItemId, slug, StringComparison.OrdinalIgnoreCase)
                    || string.Equals(path, slug, StringComparison.OrdinalIgnoreCase)
                    || path.EndsWith("/" + slug, StringComparison.OrdinalIgnoreCase);
            });
            if (item is null) return Results.NotFound();
            var node = nodes[item.ContentItemId];
            var part = node[item.ContentType] as JsonObject;
            string? image = (part?["FeaturedImage"]?["Paths"] as JsonArray)?.FirstOrDefault()?.GetValue<string>();
            if (!string.IsNullOrWhiteSpace(image)) image = image.StartsWith("/", StringComparison.Ordinal) ? image : "/media/" + image.TrimStart('/');
            context.Response.Headers.CacheControl = "no-store";
            return Results.Ok(new
            {
                id = item.ContentItemId,
                contentType = item.ContentType,
                title = item.DisplayText,
                slug = node["AutoroutePart"]?["Path"]?.GetValue<string>(),
                culture = ReadCulture(node),
                summary = ReadText(part, "Summary"),
                body = ReadText(part, item.ContentType == "NewsArticle" ? "Body" : "Description"),
                author = ReadText(part, "Author"),
                publishDate = ReadText(part, item.ContentType == "NewsArticle" ? "PublishDate" : "StartDateTime"),
                endDateTime = ReadText(part, "EndDateTime"),
                location = ReadText(part, "Location"),
                registrationUrl = ReadText(part, "RegistrationUrl"),
                eventMode = ReadText(part, "EventMode"),
                organizer = ReadText(part, "Organizer"),
                tags = ReadText(part, "Tags"),
                featuredImageUrl = image
            });
        }).AllowAnonymous();

        endpoints.MapPost("/api/site/contact", async (
            [FromBody] ContactMessageRequest request,
            HttpContext context,
            MyWebAppDbContext db,
            ILocalCaptchaService captcha,
            IOptions<RequestLocalizationOptions> localizationOptions) =>
        {
            // Honeypot submissions are accepted without persistence to avoid revealing bot detection.
            if (!string.IsNullOrWhiteSpace(request.Website))
                return Results.Accepted();

            if (string.IsNullOrWhiteSpace(request.Name) ||
                string.IsNullOrWhiteSpace(request.Email) ||
                string.IsNullOrWhiteSpace(request.Message))
                return Results.BadRequest(new { error = "نام، ایمیل و متن پیام الزامی است." });

            if (request.Name.Trim().Length > 120 || request.Email.Trim().Length > 254 ||
                (request.Phone?.Trim().Length ?? 0) > 40 || (request.Subject?.Trim().Length ?? 0) > 180 ||
                request.Message.Trim().Length > 5000)
                return Results.BadRequest(new { error = "طول یکی از فیلدها بیش از حد مجاز است." });

            if (!MailAddress.TryCreate(request.Email.Trim(), out _))
                return Results.BadRequest(new { error = "نشانی ایمیل معتبر نیست." });

            if (!captcha.Validate(request.CaptchaToken, request.CaptchaAnswer))
                return Results.BadRequest(new { error = "پاسخ کپچا اشتباه است یا اعتبار آن تمام شده است. کپچای تازه دریافت کنید." });

            var culture = context.Features.Get<IRequestCultureFeature>()?.RequestCulture.UICulture.Name
                ?? localizationOptions.Value.DefaultRequestCulture.UICulture.Name;
            var now = DateTime.UtcNow;
            var message = new ContactMessage
            {
                Name = request.Name.Trim(),
                Email = request.Email.Trim(),
                Phone = string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim(),
                Subject = string.IsNullOrWhiteSpace(request.Subject) ? null : request.Subject.Trim(),
                Message = request.Message.Trim(),
                Culture = culture,
                Status = ContactMessageStatus.Unread,
                CreatedUtc = now,
                UpdatedUtc = now
            };
            db.ContactMessages.Add(message);
            await db.SaveChangesAsync();
            return Results.Accepted(value: new { received = true, submittedUtc = message.CreatedUtc });
        }).AllowAnonymous().RequireRateLimiting("captcha-submit");

        var admin = endpoints.MapGroup("/api/admin").RequireAuthorization(policy => policy.RequireRole("Administrator", "SiteManager"));
        admin.MapGet("/contact-messages", async (
            MyWebAppDbContext db,
            [FromServices] YesSql.ISession session) =>
        {
            var stored = await db.ContactMessages.AsNoTracking()
                .OrderByDescending(x => x.CreatedUtc).Take(200)
                .Select(x => new
                {
                    id = x.Id.ToString(),
                    name = x.Name,
                    email = x.Email,
                    phone = x.Phone,
                    subject = x.Subject,
                    message = x.Message,
                    submittedUtc = x.CreatedUtc,
                    status = "Pending",
                    adminStatus = x.Status.ToString(),
                    culture = x.Culture
                }).ToListAsync();

            // Keep already received legacy Orchard messages visible until operators archive them.
            var legacy = await session.Query<ContentItem, ContentItemIndex>(
                x => x.ContentType == "ContactMessage" && x.Latest).ListAsync();
            var legacyRows = legacy.OrderByDescending(x => ReadText(ToNode(x)["ContactMessage"] as JsonObject, "SubmittedUtc"))
                .Take(200).Select(item => (object)new
                {
                    id = item.ContentItemId,
                    name = ReadText(ToNode(item)["ContactMessage"] as JsonObject, "Name"),
                    email = ReadText(ToNode(item)["ContactMessage"] as JsonObject, "Email"),
                    phone = ReadText(ToNode(item)["ContactMessage"] as JsonObject, "Phone"),
                    subject = ReadText(ToNode(item)["ContactMessage"] as JsonObject, "Subject"),
                    message = ReadText(ToNode(item)["ContactMessage"] as JsonObject, "Message"),
                    submittedUtc = ReadText(ToNode(item)["ContactMessage"] as JsonObject, "SubmittedUtc"),
                    status = item.Published ? "Published" : "Pending",
                    adminStatus = ReadText(ToNode(item)["ContactMessage"] as JsonObject, "AdminStatus") is { Length: > 0 } status ? status : "Unread",
                    culture = ReadCulture(ToNode(item))
                });
            return Results.Ok(stored.Cast<object>().Concat(legacyRows).Take(200));
        });

        admin.MapPut("/contact-messages/{id}/status", async (
            string id,
            [FromBody] ContactStatusRequest request,
            MyWebAppDbContext db,
            [FromServices] IContentManager manager) =>
        {
            if (request.Status is not ("Unread" or "Read" or "Archived")) return Results.BadRequest();
            if (long.TryParse(id, out var messageId))
            {
                var stored = await db.ContactMessages.SingleOrDefaultAsync(x => x.Id == messageId);
                if (stored is not null)
                {
                    stored.Status = Enum.Parse<ContactMessageStatus>(request.Status);
                    stored.UpdatedUtc = DateTime.UtcNow;
                    await db.SaveChangesAsync();
                    return Results.Ok(new { id, status = request.Status });
                }
            }

            // Backward compatibility for legacy Orchard Content Items created before the table migration.
            var item = await manager.GetAsync(id, VersionOptions.DraftRequired);
            if (item is null || item.ContentType != "ContactMessage") return Results.NotFound();
            var node = ToNode(item);
            if (node["ContactMessage"] is not JsonObject part) return Results.BadRequest();
            part["AdminStatus"] = new JsonObject { ["Text"] = request.Status };
            item = node.Deserialize<ContentItem>()!;
            await manager.UpdateAsync(item);
            await manager.SaveDraftAsync(item);
            return Results.Ok(new { id, status = request.Status });
        });

        return endpoints;
    }

    private static JsonObject ToNode(ContentItem item) =>
        JsonSerializer.SerializeToNode(item)!.AsObject();

    private static string ReadCulture(JsonObject item) =>
        item["LocalizationPart"]?["Culture"]?.GetValue<string>() ?? string.Empty;

    private static string ReadText(JsonObject? part, string field) =>
        part?[field]?["Text"]?.GetValue<string>() ?? string.Empty;

    private static object ToPublicItem(ContentItem item)
    {
        var node = ToNode(item);
        var fields = (node["Feature"] ?? node[item.ContentType])?.DeepClone() as JsonObject
            ?? new JsonObject();

        // Homepage sections share optional background controls. Keep the existing
        // section-specific field shape intact and expose the shared part alongside it.
        if (node["SectionBackground"] is JsonObject sectionBackground)
            fields["SectionBackground"] = sectionBackground.DeepClone();

        return new
        {
            id = item.ContentItemId,
            contentType = item.ContentType,
            displayText = item.DisplayText,
            contentCulture = ReadCulture(node),
            fields
        };
    }

    public sealed record ContactStatusRequest(string Status);

    public sealed record ContactMessageRequest(
        string Name,
        string Email,
        string? Phone,
        string? Subject,
        string Message,
        string? Website,
        string? CaptchaToken,
        string? CaptchaAnswer);
}

/// <summary>Marker type for server-owned UI resource dictionaries.</summary>
public sealed class UiResource { }
