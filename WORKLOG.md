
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


### Initial trilingual headless Recipe committed — 2026-11-22
- Replaced the legacy `MyWebAppLandingSite.recipe.json` with version 2.0.0 for Orchard Core 3.0.1.
- Recipe enables Orchard GraphQL (`OrchardCore.Apis.GraphQL`), Content Localization, Culture Picker, Media, Content Fields, and required content-management features.
- Configured cultures `fa`, `en`, and `ar`, with Persian as the default culture.
- Added anonymous `ExecuteGraphQL` permission so the public Next.js renderer can query published CMS content. This permission is intentionally limited to GraphQL execution; the public API must still be reviewed for exposed content types and fields before production.
- Defined 14 Orchard content types: HomePage, SiteConfiguration, SiteMenuItem, HeroSection, HeroSlide, AboutSection, ProductShowcaseSection, GallerySection, TestimonialsSection, ContactSection, ProductCategory, Product, ProductSpecification, and Testimonial.
- Seeded 27 localized content items across the three cultures: site configuration, homepage, hero section/slide, about section, product showcase, contact section, sample product, and product specification.
- Product primary image and gallery are Orchard MediaFields; the gallery uses the Gallery editor. Hero media and poster are Orchard MediaFields, with image/video selection and CMS-managed animation/display settings. No manually-entered media URL fields are defined.
- Section order, selected slides, selected products, and product specifications use Orchard ContentPickerFields so the editor controls relationships and ordering.
- Recipe JSON was parsed successfully before commit. Commits: `a614434ce7f21450761e6e91f260d81a569bc745` (recipe replacement), `4d2e9e83d3a77e939394302814295eab96f7b437` (localized homepage/product routes).
- Important limitation: this is source/JSON validation only. The Recipe has not yet been executed against an Orchard tenant. Media fields are provisioned but left unselected because no real business images/videos were supplied; upload assets through Orchard Media Gallery and select them in the fields.
- No custom SQL tables or existing migrations have been dropped or altered in this step. Product/order foreign-key migration and the removal of CMS-owned tables require a separate data-safe refactor.
- Next audit/refactor: migrate public products, product groups/specifications/FAQs, hero slides, and site settings from EF tables/API endpoints to Orchard Content Items; retain transactional orders/order history and survey responses/answers as operational data where appropriate. Review whether customer profile and survey definitions should use Orchard user/content capabilities before retaining their custom tables.
- Next.js currently uses static export. To support CMS edits without rebuilding the site, the frontend must fetch GraphQL at runtime from browser-side components (or switch away from static export). Static data must not remain duplicated in Next.js.


## 2026-11-22 — Headless CMS migration audit (REQ-017)

### Scope and safety
- User approved the next step: audit and safely align the destination NewCms implementation with the Orchard-first, trilingual headless architecture.
- Work Log and Project Tracker were read before code changes; this entry is recorded before implementation.
- No SQL database, Orchard tenant, Recipe import, migration execution, or production data has been touched.
- No operational table or migration may be removed until references, existing data, order snapshots, and a reversible migration plan are proven.

### Initial findings
- The current destination MyWebApp/Server/Data/Entities.cs and MyWebAppDbContext.cs still model ProductGroup, Product, ProductSpecification, ProductFaq, HeroSlide, and SiteSetting as operational SQL entities. Product has an optional OrchardContentItemId, but OrderItem still has a required FK to SQL Product.
- CustomerOrder, OrderItem, OrderStatusHistory, CustomerProfile, CustomerFeedback, SurveyResponse, and SurveyAnswer are transactional/CRM records and should remain SQL-owned unless a separate identity/profile analysis establishes a safe alternative.
- Survey and SurveyQuestion currently represent CRM survey definitions as well as response capture; definition-vs-response ownership needs review before moving anything.
- Frontend uses Next.js static export (output: export); no conclusion about runtime GraphQL delivery is made until all data access and route dependencies are audited.
- Existing Orchard Recipe provisions localized CMS types and seed content, but it has not been runtime-imported in a tenant. Recipe schema and GraphQL exposure require validation against the actual Orchard 3.0.1 host.

### Audit plan
- Trace all references to the CMS-owned SQL entities through API endpoints, frontend routes/components, migration files, and Recipe definitions.
- Decide and document a backward-compatible product/order snapshot design before changing the OrderItem FK.
- Verify GraphQL query shape, localization routing, anonymous permissions, and runtime delivery constraints.
- Implement only changes supported by repository evidence; preserve compatibility or provide a staged migration path. Run builds/typechecks where possible; do not claim tenant/database verification without access.


### Audit results — 2026-11-22
- Completed dependency audit across Entities/DbContext, NewCmsEndpoints, OperationalEndpoints, SiteContentEndpoints, CustomerSurveyEndpoints, the initial EF migration, Recipe, and the Next.js homepage.
- Confirmed duplicate content ownership: SQL ProductGroup/Product/ProductSpecification/ProductFaq/HeroSlide/SiteSetting and competing Orchard Product/ProductCategory/ProductSpecification/HeroSlide/SiteProduct definitions/endpoints coexist. The frontend currently calls SQL-backed NewCms APIs; another endpoint mirrors Orchard SiteProduct into SQL Products.
- Confirmed the homepage is not yet a CMS renderer: it contains hardcoded fa/en copy, fallback slides, hardcoded section composition, and uses REST endpoints rather than GraphQL. Arabic UI/content routing is not implemented in the current NewCms frontend.
- Confirmed order safety dependency: OrderItem has required SQL ProductId FK; API validates numeric SQL ProductId. ProductCode/ProductName are already snapshots. Recommended additive ProductContentItemId transition while retaining legacy ProductId and snapshots until all old orders are verified.
- Confirmed Survey/SurveyQuestion definitions are referenced by SurveyResponse/SurveyAnswer FKs and runtime validation/reporting; keep them in SQL for now. SurveyResponse/SurveyAnswer remain operational SQL data.
- Created docs/HEADLESS-MIGRATION-PLAN.md with target ownership, safe order transition, Recipe convergence, GraphQL renderer phases, and security gates.
- No code, SQL schema, Orchard tenant, Recipe execution, production data, or existing migration was changed. This is intentional: the competing content schemas and missing tenant/runtime evidence make direct cutover unsafe.
- Next implementation must begin with canonical Recipe/type convergence and a disposable tenant verification; only then should SQL CRUD be retired and GraphQL renderer switched over.


## 2026-11-22 — Canonical Recipe and Orchard MediaField alignment (REQ-018)

### User clarification
- User confirms this is a new system and there is no existing business/content data requiring migration. Do not design or execute a legacy data migration. Keep only operational SQL schema needed by current workflows; obsolete CMS-owned SQL entities can be removed in a clean-schema refactor after runtime Recipe verification.

### Scope before implementation
- Consolidate public content definitions in the canonical Orchard Recipe, including product FAQs as localized content items.
- Ensure every image/video selection uses Orchard MediaField and image collections use MediaField Gallery editor; no authored media URL or JSON URL-array fields.
- Validate Recipe JSON structurally and add a repeatable source-level validation check.
- Attempt tenant execution only if a reachable disposable Orchard tenant and its authorized configuration are available. Repository access alone does not provide runtime/database credentials; do not claim runtime import without it.
- No database or tenant has been modified at this point.
