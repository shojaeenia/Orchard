# MyWebApp Recipes — disposable tenant verification

Import these recipes only on a disposable Orchard Core 3.0.1 tenant. Do not run against a tenant containing important content without a verified backup.

## Prerequisites
- .NET 10 / Orchard Core 3.0.1 host with MyWebApp.Content deployed.
- Administrator access for content definitions, recipes, media, and GraphQL.
- Use a disposable tenant/database.

## Import order
1. Import **MyWebAppContentSettings**. It enables required features, configures DefaultCulture=`fa-IR` and SupportedCultures=`fa-IR`, `en-US`, `ar-SA`, and defines 21 Content Types including `SiteResource`.
2. Import **MyWebAppTestDataFa**. It seeds 686 sample Content Items: 29 Persian editorial items plus 657 localized `SiteResource` items (219 per supported culture).
3. Confirm HomeRoute points to the seeded fa-IR HomePage.

## Content and reference checks
- Confirm all 21 Content Types exist, including `SiteResource`.
- Confirm the three HeroSlide items and all nine ordered HomePage.Sections references.
- Confirm every Content Picker reference resolves to an existing Content Item of the intended type.
- Confirm all 29 Persian editorial items use `LocalizationPart.Culture=fa-IR`; Resource items cover all three supported cultures.
- Confirm `SiteResource` has 219 unique keys per culture and that each translation shares a LocalizationSet with its corresponding key in other cultures.
- Confirm ContactMessage has no seeded item; it is created only by runtime submission.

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
- Query HomePage, Product, HeroSlide, and SiteConfiguration in each supported culture.
- Confirm anonymous permissions expose only intended published public content and never ContactMessage.
- Confirm selected MediaField paths resolve through the Tenant media URL pipeline.

## Result record
Record the tenant URL (without credentials), date, Orchard version, recipe import results, CRUD results, API payloads, GraphQL results, and errors. Do not mark runtime verification complete until these checks pass.
