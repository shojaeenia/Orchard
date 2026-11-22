
## 2026-11-22 — Trilingual Orchard-first headless CMS architecture

### User requirements
- Treat Orchard Core as the single source of truth for all website content and UI composition.
- Support Persian (fa), English (en), and Arabic (ar).
- GraphQL is the headless delivery API; Next.js is a presentation-only renderer with reusable theme/components and no business/content rules or authored site data.
- Prefer Orchard Core Content Items, Content Parts/Fields, Localization, Media, and Gallery features over custom SQL tables.
- Product content must include localized product information, structured specifications, a default/primary image, and an Orchard-managed image gallery (not manually entered URLs).
- Hero slides must support localized copy, image/video selected from Orchard media, optional poster/thumbnail, display mode, animation/effect settings, and ordering.
- Any mention of files, images, albums, or galleries means Orchard Core media management/picker/gallery, not manually stored URL strings.
- Provide an executable Orchard Recipe that provisions the content definitions and seed content.

### Initial source audit
- Existing recipe: `MyWebApp/Modules/MyWebApp.Content/Recipes/MyWebAppLandingSite.recipe.json`.
- Existing recipe contains URL/JSON string fields for product image, product image arrays/specifications/FAQs, and hero media URL. These conflict with the new requirements and must be replaced.
- Existing host references Orchard Core 3.0.1 and .NET 10; GraphQL and localization feature activation/configuration must be verified against this version before editing.
- Existing custom EF schema currently contains product groups/products/specifications/FAQs, hero slides and site settings. These are candidates to retire from custom tables after checking all API/CRM dependencies. Operational orders and order history remain custom data unless Orchard content workflows prove a better fit.
- Existing frontend README describes multiple business routes and API calls. It must be reviewed and narrowed so Next.js is a renderer for CMS-delivered page composition/content, not a parallel CMS/business application.

### Safety and execution
- Work Log updated before implementation.
- No SQL database, Orchard tenant, Recipe, or live runtime has been modified by this audit.
- Do not delete operational data tables or migrations until references, data retention, and upgrade path are mapped.
- Do not claim GraphQL/Localization/Media Gallery are enabled or working until verified against Orchard Core 3.0.1 and an actual tenant.
- Recipe must be idempotent/re-runnable where practical and must not embed external media URLs as if they were Orchard-managed assets.
- Seed media requires either included Orchard media files with correct media import steps or explicit post-import upload instructions; never fabricate media file paths.
