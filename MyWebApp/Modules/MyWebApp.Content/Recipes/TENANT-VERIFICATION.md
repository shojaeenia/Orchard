# MyWebApp Recipes — disposable tenant verification

Import these recipes only on a disposable Orchard Core 3.0.1 tenant. Do not run against a tenant containing important content without a verified backup.

## Prerequisites
- .NET 10 / Orchard Core 3.0.1 host with MyWebApp.Content deployed.
- Administrator access for content definitions, recipes, media, and GraphQL.
- Use a disposable tenant/database.

## Import order
1. Import **MyWebAppContentSettings**. It enables required features, configures DefaultCulture=`fa-IR` and SupportedCultures=`fa-IR`, `en-US`, `ar-SA`, and defines 33 Content Types including `SiteResource`, `NewsArticle`, `Event`, the shared `Feature`, statistics/KPI, branch records, dynamic About blocks, FAQ, and homepage News/Events sections.
2. Import **MyWebAppTestDataFa**. It seeds 712 sample Content Items: 55 Persian content items (including shared About/Product features, four KPI statistics, two branches, three FAQ items, two `NewsArticle`, and two `Event` items) plus 657 localized `SiteResource` items (219 per supported culture).
3. Confirm HomeRoute points to the seeded fa-IR HomePage.

## Content and reference checks
- Confirm all 33 Content Types exist, including `SiteResource`, `NewsArticle`, `Event`, `Feature`, `StatisticsSection`, `Statistic`, `Branch`, `BranchesSection`, `AboutContentBlock`, `FAQSection`, `FAQItem`, `NewsSection`, and `EventsSection`. The legacy `AboutFeature` type is retained as listable but non-creatable for manual migration; new About and Product pickers use `Feature`. On an upgraded tenant, copy legacy values into new Feature items and repoint pickers before archiving old records. A fresh tenant no longer defines `ContactMessage`; an upgraded tenant may retain its old definition, but new submissions must not create items of that type.
- Confirm the three HeroSlide items and all fourteen ordered HomePage.Sections references, including StatisticsSection and BranchesSection.
- Confirm every Content Picker reference resolves to an existing Content Item of the intended type.
- Confirm all 46 Persian editorial items use `LocalizationPart.Culture=fa-IR`; verify two published news articles and two published events with localized routes and ISO 8601 date fields; verify the AboutSection HTML summary, three shared Feature references, two AboutContentBlock references whose Features pickers also target Feature, one Product Features picker, four Statistic items, two Branch records (individual and legal), and FAQSection with three FAQItem references; Resource items cover all three supported cultures.
- Confirm `SiteResource` has 219 unique keys per culture and that each translation shares a LocalizationSet with its corresponding key in other cultures.
- Contact submissions are stored in SQL Server table `dbo.ContactMessages`, not Orchard Content Items. Apply the operational EF migration before testing `POST /api/site/contact`. The endpoint requires `CaptchaToken` and `CaptchaAnswer` from `GET /api/captcha`; new messages are visible through the admin contact-message API. Legacy Orchard `ContactMessage` items remain hidden from public GraphQL and are retained in the admin API for backward visibility.

## Recipe format and SiteResource definition contract
- The JSON supplied from Orchard's Content Definitions export uses the wrapper names `ContentTypeDefinitionRecords` and `ContentPartDefinitionRecords`. Inside an Orchard Recipe, the same records are represented by the supported `ContentDefinition` step arrays `ContentTypes` and `ContentParts`; do not paste the export wrapper object as a Recipe step.
- `SiteResource` attaches parts in this order: `SiteResource`, `TitlePart`, `LocalizationPart`.
- The reusable `SiteResource` part contains exactly four TextFields: `Key` (required), `Value` (required), `Category`, and `Description`.
- The Recipe validator compares all three Orchard dictionaries against the corresponding checked-in `UiResource.fa-IR.resx`, `UiResource.en-US.resx`, and `UiResource.ar-SA.resx` files, including every key and value.

## Understanding HTTP 302 during verification
- A 302 response by itself does not prove that a Recipe or resource request failed. The browser's Recipe execution form may use POST/redirect/GET after execution; inspect the `Location` response header and the destination page/result message.
- The public resource endpoint is `GET /api/site/ui-resources` and is configured with `AllowAnonymous`. When requested on the canonical HTTPS Tenant origin, its expected result is HTTP 200 with JSON containing `culture`, `defaultCulture`, `source`, and `resources`.
- Check the redirect without automatically following it: `curl -i https://YOUR-TENANT-HOST/api/site/ui-resources`. Then follow it to inspect the final response: `curl -i -L https://YOUR-TENANT-HOST/api/site/ui-resources`.
- If `Location` points to a login page, record the full request URL, method, response `Location`, and whether the response came from the app/API or Orchard Admin. If it points to the HTTPS or canonical host, retry directly at that destination. Do not treat the intermediate 302 as a failed import without checking the final response.
- Do not share cookies, authorization headers, passwords, or other credentials when reporting the redirect.

## Resource management checks
- Sign in as Administrator or SiteManager and open the Orchard Content management area in the application.
- Select the `SiteResource` Content Type. Create, edit, publish, and delete a test resource item.
- Verify the Key is unique within a culture and Value is returned by `GET /api/site/ui-resources` for the active culture.
- Verify an absent translated key falls back to the Tenant default culture; it must not merge partial values from an unrelated item.

## Culture selector checks
- Request `GET /api/site/culture`; verify `supportedCultures` and `supportedCultureOptions` are generated from Orchard's configured cultures.
- Confirm each option includes its native display name and region-derived flag; no culture/flag list is maintained in Next.js.
- Switch cultures on homepage, login, registration, and products. Verify OrchardCore's `RedirectToLocalizedContent` retains the current route and the server reports the selected culture after redirect.

## GraphQL and media checks
- Query HomePage, Product, HeroSlide, SiteConfiguration, NewsArticle, and Event in each supported culture. Verify `GET /api/site/news-events` returns only published items resolved to the active culture (falling back to the tenant default culture).
- Confirm anonymous permissions expose only intended published public content and never ContactMessage.
- Confirm selected MediaField paths resolve through the Tenant media URL pipeline.

## Result record
Record the tenant URL (without credentials), date, Orchard version, recipe import results, CRUD results, API payloads, GraphQL results, and errors. Do not mark runtime verification complete until these checks pass.
