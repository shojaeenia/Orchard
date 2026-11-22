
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


### Canonical Recipe v2.1.0 implementation — 2026-11-22
- User clarified this is a new system with no existing business/content data to migrate. The plan was revised: skip all legacy data import/mapping; after tenant verification, simplify the initial EF schema directly. OrderItem will use Orchard Product ContentItemId plus immutable product snapshots from the clean schema, without a SQL Products FK/table.
- Updated MyWebAppLandingSite.recipe.json to v2.1.0. Added localized ProductFaq Content Type/Part and wired Product.Faqs through ContentPickerField; seeded one localized FAQ per culture.
- Added ContactMessage Content Type/Part and all fields required by SiteContentEndpoints' form inbox.
- Added DisplayOrder fields to HeroSlide and Testimonial, which the existing content API ordering code expects.
- Canonical Recipe now defines 16 Content Types and 30 localized seed content items. It has 11 MediaFields. Product primary image, product gallery, site logo/favicon, slide media/poster, About image/gallery, gallery section, category image, and testimonial avatar all use Orchard MediaField. Every multi-image MediaField uses Gallery editor; HeroSlide.Media allows Image and Video. No manual media URL/JSON-array fields exist in Recipe Content Parts.
- Added validate-recipe.mjs for repeatable validation of features, content types/fields, media picker/editor rules, absence of manual media URL fields, localized seed items, ContentPicker references, and FAQ relationships.
- Added TENANT-VERIFICATION.md with import, content definition, localization, GraphQL, privacy, and media picker checks.
- Added OrchardCore.Apis.GraphQL reference and module Startup configuration hiding ContactMessage from the public GraphQL schema because it stores personal data.
- Structural validation executed in this session: JSON parsed; 16 types, 30 unique seed IDs, 11 MediaFields, 3 Product items, 3 localized FAQ items, all FAQ ContentPicker references valid, all localized cultures fa/en/ar present, ContactMessage GraphQL hide config present; zero structural errors.
- Runtime limitation: no reachable disposable Orchard tenant, admin session, or database configuration is available through the connected GitHub repository. Recipe import, GraphQL runtime schema query, media picker interaction, and module build are therefore NOT verified. Do not mark tenant test complete.
- Existing legacy SQL/REST content CRUD endpoints have not yet been removed; they are to be retired in the clean-schema/API cutover after the Recipe passes the disposable tenant test. Avoid claiming that the entire application has already switched off those legacy routes.
- Commits: Recipe FAQ `49e22a6f6fe0630a97d8318781dc1f615071af32`; validator `b71567da5cb65519ed22e6e8f4a4a14c7ea66689` / fix `23412430253596e53bae1ea43d9e06264300624e`; ContactMessage `0abb13267ea336792015d347db5b141e5c359b8d`; ordering fields `3bc30ee9f04a940b06eafe56fc5a7980667538e3`; validator update `8220b2f590017dfa38bda2bd7bfb2e57b982026e`; module GraphQL config `7c19695a5d161a8aba421e7c207a34af54f9ac1b` and `ebddcd833bb6500c148ebee7d13c3efd58cb1ca8`; tenant checklist `0db9c1f87e7de8010ae3aaf698cacff22cdf6fbb`; clean-system plan `b6a8a930720446a3017390e6a0c7656a379150c4`.


## 2026-11-22 — رفع خطای Build ماژول GraphQL (REQ-019)

### گزارش خطای کاربر
- Build ماژول `MyWebApp.Content` روی `.NET 10` با خطای CS0246 در `Startup.cs:12` متوقف شده است: نوع `GraphQLContentOptions` یافت نمی‌شود؛ پروژه اصلی نیز ۱۴ هشدار گزارش کرده است.
- پیش از اصلاح، فایل Work Log و Project Tracker بررسی شدند.
- بررسی مستندات و سورس Orchard Core 3.0.1 نشان داد namespace صحیح نوع `OrchardCore.ContentManagement.GraphQL.Options` است و پیاده‌سازی آن در پکیج `OrchardCore.ContentManagement.GraphQL` قرار دارد؛ ارجاع فعلی `OrchardCore.Apis.GraphQL` به‌تنهایی برای این نوع کافی نیست.
- دامنه اصلاح برنامه‌ریزی‌شده: افزودن package reference نسخه همسان 3.0.1 و اصلاح using؛ بدون تغییر Recipe، Tenant، دیتابیس یا Migration.
- وضعیت آزمون پیش از اصلاح: فقط خطای گزارش‌شده توسط کاربر در دسترس است؛ build محلی در محیط این اتصال اجرا نشده است.


### اصلاح کد — 2026-11-22
- سورس رسمی Orchard Core نشان داد namespace نوع `GraphQLContentOptions` برابر `OrchardCore.ContentManagement.GraphQL.Options` است؛ namespace قبلی `OrchardCore.Apis.GraphQL` اشتباه بود.
- در `MyWebApp.Content.csproj` پکیج `OrchardCore.ContentManagement.GraphQL` با نسخه دقیق 3.0.1 اضافه شد؛ پکیج `OrchardCore.Apis.GraphQL` نیز حفظ شد.
- `Startup.cs` با using صحیح اصلاح شد و پیکربندی مخفی‌سازی `ContactMessage` از GraphQL بدون تغییر باقی ماند.
- Commitها: Startup `8da3ae8797fd327fc130ddc7162d6014b0492a8b`؛ csproj `c5da265b1aeb34ac91bbad1a8357f0e83dccfecd`.
- تأیید Build هنوز انجام نشده است: اتصال GitHub در این محیط امکان اجرای dotnet build ندارد و برای commit اصلاح نیز Workflow run قابل‌مشاهده‌ای برنگشت. بنابراین خطای CS0246 از نظر منبع اصلاح شده، اما نتیجه Build باید روی سیستم توسعه تأیید شود.
- ۱۴ هشدار پروژه اصلی از گزارش فعلی قابل تشخیص نیستند؛ برای تحلیل دقیق باید متن کامل Warningها (کد، فایل و شماره خط) ارائه شود.
- هیچ تغییری در Recipe، Tenant، SQL Server، دیتابیس یا Migration انجام نشد.


## 2026-11-22 — Orchard-owned localization and presentation-only Next.js (REQ-020)

### User clarification and approved scope
- User reiterates the agreed architecture: localization, culture selection, translations, public content, and page composition belong to Orchard Core/server; Next.js is only the visual theme/renderer.
- The user approved implementation ("پس انجام دهید").
- Before implementation, WORKLOG.md and MyWebApp/PROJECT_TRACKER.md were read. The canonical Recipe and frontend source were inspected.
- Initial audit confirms the canonical Recipe already enables Orchard Content Localization, Content Culture Picker, and Localization for cultures fa, en, and ar; however, the Next.js homepage still owns a hard-coded copy dictionary for fa/en, toggles language locally, contains hard-coded service/section copy, and uses fallback hero slides with external image URLs. The frontend is static-exported and currently reads legacy REST endpoints rather than Orchard GraphQL.
- Root layout hard-codes lang=fa and dir=rtl. The frontend has no Arabic language selection or CMS-driven language/menu configuration.
- Existing Recipe seeds localized HomePage, SiteConfiguration, HeroSection/HeroSlide, AboutSection, ProductShowcaseSection, ContactSection, Product, ProductSpecification, ProductFaq, and related content. However, page section composition and menu content must be treated as CMS-managed data, not inferred from frontend constants.

### Implementation plan and architecture constraints
- Make Orchard's configured culture and localized Content Items the authority for locale/content. Culture selection must be persisted/recognized server-side using Orchard's Culture Picker/Localization middleware, not maintained as an independent React translation state.
- Ensure the public renderer consumes localized Orchard content through the server's GraphQL API (or a narrowly scoped server-side adapter only if the Orchard 3.0.1 GraphQL schema/runtime requires it); do not introduce a parallel translation dictionary or content database in Next.js.
- Keep Next.js static presentation-only if it can safely consume runtime same-origin CMS data; do not pretend static build-time data is live CMS content. If runtime delivery cannot be made reliable under the current static-export hosting model, document the blocker and propose the smallest architecture correction rather than silently duplicating translations.
- Ensure fa/en/ar direction and document language are derived from the server-selected culture; language switcher options/labels and navigation are delivered by Orchard content/settings.
- Extend Recipe/validator only where the source audit proves missing CMS-owned localization/menu/page composition definitions. Keep SQL operational/CRM data untouched.
- Do not execute Recipe, alter a tenant/database, or apply EF migrations in this task. Runtime validation requires an authorized disposable Orchard tenant.
- Build/typecheck/Recipe structural validation must be run where the available environment permits; report exact limitations and never claim runtime verification without it.

### Baseline source findings
- MyWebApp/Frontend/app/page.tsx: hard-coded fa/en copy, local useState language switch, bilingual slide/product shape, two fallback slides, and multiple hard-coded labels/content; legacy REST calls remain.
- MyWebApp/Frontend/app/layout.tsx: hard-coded Persian RTL root html.
- MyWebApp/Frontend/next.config.ts: output=export; ASP.NET host builds and copies static assets.
- MyWebApp/Modules/MyWebApp.Content/Recipes/MyWebAppLandingSite.recipe.json: Orchard localization features and fa/en/ar localized seed items are present.


### Implementation results — REQ-020 — 2026-11-22

- Canonical Orchard Recipe upgraded to `2.2.0`; retained 16 Content Types and expanded localized seed content from 30 to 48 items.
- Extended the Orchard-owned SiteConfiguration Content Part with localized shared UI labels, contact details, social links, footer data, and the experience metric. The values are seeded independently for fa/en/ar; optional social links remain empty until configured by the site editor.
- Seeded six SiteMenuItem Content Items for each culture and connected each localized SiteConfiguration.HeaderMenu to its matching six menu items. The navigation is now read from Orchard GraphQL rather than a hard-coded Next.js array.
- Added `/api/site/culture` to the ASP.NET host. It reports the current request UI culture and supported UI cultures from the server's RequestLocalization feature/options and sets `Cache-Control: no-store`.
- Replaced the homepage's local fa/en copy dictionary and local language toggle. The language picker now calls Orchard Core's ContentCulturePicker redirect route; available culture choices come from the server endpoint. The frontend only derives `lang`/`dir` presentation attributes from the server-selected culture.
- The homepage now queries Orchard `/api/graphql` for the culture-filtered SiteConfiguration, localized HeroSlide items and Orchard MediaField files, Product items and media, and Testimonial items. Removed the homepage's legacy REST calls for hero slides, products, and site settings; removed fallback hero slides with hard-coded external image URLs.
- Moved homepage navigation, shared UI labels, contact/social settings, services/approach copy, footer labels, form placeholders, and remaining visible homepage copy into localized Orchard SiteConfiguration fields. Next.js contains no parallel translation dictionary for the homepage.
- Updated Recipe validator to verify localized UI fields, three culture configurations, six menu references per culture, matching menu cultures, and all ContentPicker references. Updated CI to execute the validator before frontend/.NET builds. Updated Frontend README to document Orchard-first ownership and runtime GraphQL delivery.
- Source-level Recipe validation was independently executed in this session: JSON parsed; 16 content types; 48 unique seed items; three SiteConfiguration items; six menu references per culture; all required localized fields populated; no broken menu references; zero structural errors.
- CI runs were triggered for the frontend, API, Recipe and validator commits. At the time of this log update, the latest run for commit `f805ea3b73e2bdf22ff2822e999fc78d53981c9e` was still in progress; do not report build/typecheck success until its conclusion is checked.
- Runtime GraphQL schema validation and actual Culture Picker switching remain pending because no reachable disposable Orchard tenant/admin session is available in this environment. The route and GraphQL query must be tested against the actual Orchard Core 3.0.1 tenant before production release.
- Scope note: this pass converts the public homepage to Orchard-owned localization/content. Other frontend routes (catalog detail, orders, profile, login/register, management) and fully CMS-driven homepage section ordering still need a follow-up pass; they are not claimed complete here.
- No Recipe was imported into a tenant; no SQL database, operational data, EF migration, or Orchard runtime configuration was modified.
- Key implementation commits: Recipe UI fields `a46de36`, navigation seeds `54b8704`, contact/social settings `3e614a6`, additional UI labels `5e53a96`, experience metric `91ccdb6`; culture endpoint `aa2aaef` / no-cache `7e0c7a4`; homepage GraphQL renderer `f42f32e`, localized nav `b60614c`, CMS UI labels `692a44f`, fallback cleanup `9245651`, experience metric renderer `f805ea3`; Recipe validator `b1336f8` / `198c498` / `ac4d185`; CI validator step `bb08961`; frontend architecture README `545bdda`.


### Static locale routes and server cookie persistence — REQ-020 — 2026-11-22

- Added Next.js static entry routes `/en/` and `/ar/` that reuse the same homepage renderer. This ensures Orchard ContentCulturePicker redirects to an existing static route for English/Arabic instead of a missing path.
- Enhanced `/api/site/culture` to validate the optional route culture against Orchard's configured SupportedUICultures, persist a validated direct-entry selection using ASP.NET Core's standard culture cookie, and return the server-selected culture. The homepage passes only its current route segment to the server; it does not decide which cultures are supported.
- Updated the frontend README with the locale entry routes.
- The CI Recipe validation step completed successfully on workflow run `45010471550` before the remaining install/typecheck/build stages completed. Full CI result remains pending at the time of this note.
- Commits: static locale routes `39a9e6f` and `01987a4`; server path validation/cookie `e7e51ab`; frontend route culture forwarding `5e8f57e`; README route documentation `3c434cb`.
