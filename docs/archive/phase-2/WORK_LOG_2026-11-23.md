# Work Log — Phase 2

> **Phase 2 baseline date:** 2026-11-23  
> **Baseline:** Current repository state on `main`, as audited on 2026-11-23.  
> **Phase 1 archive:** The previous active work log and project tracker were copied unchanged to `docs/archive/phase-1/`. See the archive note below.

## Phase 2 — Point Zero: Existing State

### Baseline architecture
- OrchardCore is the source of truth for website content, content definitions, localization, media, and editorial content items.
- ASP.NET Core hosts the application APIs and operational workflows.
- Next.js is the presentation layer and API client; it must not become a parallel CMS or own localization rules.
- SQL Server stores operational data such as customers, orders, order lines, order status history, feedback, surveys, questions, responses, and answers.
- Product/catalog content is owned by OrchardCore Content Items. Order lines retain immutable product snapshots so historical orders do not depend on the current product definition.

### Existing implementation at the baseline
- The repository contains separate OrchardCore Recipes for content/settings and Persian sample content.
- The content settings Recipe defines 16 Content Types. The Persian test-data Recipe contains 22 Content Items, including three HeroSlide items. ContactMessage is intentionally created at runtime rather than seeded.
- A schema-driven OrchardCore content manager exists in the Next.js management area. It supports common Orchard field editors and uses Orchard's Media APIs; the Attached media editor and in-dialog upload are not implemented.
- Operational management areas exist for orders, customers, feedback, surveys, and contact messages.
- The homepage reads several content sources from OrchardCore (including configuration, navigation, hero slides, products, and testimonials), but the page is not fully driven by its available section content model.
- Some homepage structures and presentation details remain fixed in the frontend/CSS, including the number of service cards, About features, background imagery, product display limit/fallback icons, testimonial star rendering, brand mark, footer structure/links, and copyright year.
- Management UI labels/status mappings and parts of the survey creation experience remain fixed in the frontend.
- The current frontend contains legacy language-suffixed view-model properties such as `titleLine1Fa`, `titleLine1En`, `descriptionFa`, `descriptionEn`, and corresponding Arabic properties. This is a Phase 2 localization-design concern; it is not evidence that all underlying Orchard content is already correctly localized.
- The SQL model contains operational entities. The repository also contains a catalog/schema retirement SQL script, but its execution against a target database has not been verified.
- No target Tenant import, live GraphQL validation, real CRUD smoke test, Media permission test, SQL execution, or end-to-end order test is claimed by this baseline audit.

### Baseline boundaries and evidence
- This baseline describes repository source and checked-in configuration, not a live production/staging database or Tenant.
- The existence of a Recipe, endpoint, migration, or SQL script does not prove it has been imported or executed.
- No production data was accessed or changed as part of the Phase 2 baseline.
- The Phase 1 logs are preserved as historical records and are not the active source of Phase 2 status.

## Phase 2 — User Decisions and Additional Requirements

### REQ-P2-001: Culture-based localization; no language-suffixed fields
**Decision**
- Do not design persisted content or data contracts with duplicated language columns/properties such as `NameFa`, `NameEn`, `TitleAr`, etc.
- For OrchardCore Content Items, use OrchardCore's localization model: `LocalizationPart`, its `Culture` value (BCP 47 culture tag such as `fa-IR` or `en-US`), and `LocalizationSet` to associate translated variants of the same logical content item.
- Use the standard term/property `Culture` rather than a generic `Localization` string field when a culture tag is required. Do not invent a second custom localization mechanism alongside OrchardCore.
- A localized Content Item is a culture-specific variant. Fields keep one canonical name; the value is supplied by the Content Item variant for the requested culture.
- Next.js consumes the already culture-resolved server response. It must not duplicate the same value into Fa/En/Ar properties, choose translations from client-side language-suffixed fields, or become the authority for culture resolution.
- For SQL operational records, keep business facts language-neutral by default. Do not add a Culture column to every operational table automatically. If a persisted SQL record is genuinely culture-specific (for example, a reusable localized template), use a `Culture` column with a BCP 47 tag and define its uniqueness/query semantics explicitly. Orchard `LocalizationSet` is specific to Orchard content and should not be copied into unrelated operational tables.
- UI chrome translations (labels, validation messages, button text) must follow the server/application localization resource strategy; they are not duplicated as Fa/En columns in business tables.

**Design acceptance criteria**
1. No new schema/DTO/view-model design introduces language-suffixed fields.
2. Orchard localized variants use `LocalizationPart.Culture` and `LocalizationSet`.
3. Culture tags use consistent BCP 47 values and match the cultures configured in OrchardCore.
4. Culture-neutral operational entities remain culture-neutral.
5. The API/frontend contract represents one canonical field per localized Content Item response.

### REQ-P2-002: Responsibilities for CRUD and tests
- The user owns execution of CRUD operations and all manual/runtime tests on their environment.
- Assistant scope for Phase 2 is design, architecture review, data/content modeling, contracts, and documentation unless the user explicitly changes this boundary.
- Do not claim that CRUD, Recipe import, browser tests, integration tests, database tests, or deployment validation have been executed by the assistant.
- Provide the user with clear test scenarios and expected outcomes when useful, but do not execute tests or CRUD on the user's environment.

### REQ-P2-003: No legacy data migration
- The target server/database has no existing business/content data to migrate.
- Do not create or propose a legacy-data transfer script, old-to-new data migration job, record matching process, or historical data conversion.
- Fresh schema creation/configuration and OrchardCore Recipe import are separate deployment/setup concerns; they are not legacy data migration.
- Existing checked-in schema scripts must be described accurately by purpose. A DDL/schema retirement script is not a data-transfer script; do not run or repurpose it as one without a separate explicit decision.

## Phase 2 Design Workstream

1. Audit current Orchard Content Types, fields, Recipes, GraphQL/API contracts, and frontend models against the Culture-based localization decision.
2. Define the canonical content model for the homepage and determine which existing Section Content Types are authoritative. Avoid adding duplicate Content Types before this review.
3. Design culture-aware content retrieval and fallback behavior at the server boundary; Next.js should render the selected culture only.
4. Design localization for UI resources separately from editorial Content Items.
5. Review operational SQL entities and classify each field as language-neutral business data or genuinely culture-specific data. Add `Culture` only where justified.
6. Review API DTOs and frontend types to remove the Fa/En/Ar parallel-property pattern from the target design.
7. Document the design and handoff CRUD/test scenarios to the user.

## Explicitly Out of Scope Unless Re-authorized
- Running CRUD against the user's Tenant or database.
- Running manual, integration, browser, or end-to-end tests.
- Importing Recipes into a live Tenant.
- Executing SQL scripts against a target database.
- Creating legacy-data migration scripts or moving old records into the new model.
- Deleting live content, tables, or records.

## Archive Note
On 2026-11-23, the previous active files were archived unchanged:
- `WORK_LOG.md` → `docs/archive/phase-1/WORK_LOG_2026-11-23.md`
- `MyWebApp/PROJECT_TRACKER.md` → `docs/archive/phase-1/PROJECT_TRACKER_2026-11-23.md`

The archive copies preserve the historical Phase 1 entries. The active files at the original paths have been reset to the Phase 2 baseline and requirements. The previous files are archived; they are not deleted from repository history.

## Change Log
- 2026-11-23: Established Phase 2 point-zero baseline from the repository audit.
- 2026-11-23: Recorded Culture-based localization, user-owned CRUD/testing, and no-legacy-data-migration decisions.
- 2026-11-23: Archived the previous work log and tracker unchanged under `docs/archive/phase-1/`.


## Phase 2 Execution — Started 2026-11-23
- User explicitly authorized implementation of the complete Phase 2 workstream (all 12 tracked items), not documentation-only planning.
- Execution begins with repository-wide source audit. Code changes and repository-available automated checks are in scope; live Tenant/SQL operations will be reported separately and will not be represented as completed without runtime access/evidence.
- Repository checkout via local `git clone` was attempted but the execution environment could not resolve `github.com`; work will use the connected GitHub repository interface and its file/search operations.


## Phase 2 Execution Update — 2026-11-23

### P2-001 — Localization audit
- Completed source audit of the Orchard content Recipe, Persian sample Recipe, homepage, shared site-content loader, product/catalog page, orders/profile pages, management UI, public product/profile APIs, survey APIs, SQL entities, EF configuration, initial SQL schema, and catalog-retirement DDL.
- Confirmed 16 existing Content Types. All except ContactMessage have LocalizationPart. The Persian test Recipe currently seeds 22 Content Items, all with Culture=`fa`.
- Confirmed Homepage has a root HomePage.Sections picker and existing Hero/About/ProductShowcase/Gallery/Testimonials/Contact section types; current homepage does not use that section graph and instead makes a browser-side GraphQL request.
- Found language-suffixed properties in homepage Slide/Product models, customer profile address, and SQL survey definitions/questions. Found redundant nameFa/nameEn properties in the product API.
- Detailed findings and target contracts are recorded in `docs/phase-2/PHASE-2-DESIGN.md`.

### Implementation started on phase-2/implementation
- Added the server-side culture-resolved homepage contract at `GET /api/site/home`. It reads the published Orchard content graph, resolves Content Picker references, selects exact-culture variants, and falls back to the Tenant default culture without merging fields across variants.
- Updated `/api/site/culture` to map language-only route hints (for example `en`) to the full supported Tenant culture tag (for example `en-US`).
- Changed the operational customer profile model/API from AddressFa/AddressEn to one canonical Address field.
- Changed survey schema/model/API from Fa/En fields to canonical Title/Description/Text/FollowUpPrompt plus Culture on the survey variant. Survey questions inherit culture from their parent survey. Survey uniqueness is now Code+Culture.
- Changed the product API to return canonical localized fields and expanded its payload with category, specifications, FAQs, and media path data. The orders and product pages have been started on the new API contract; browser/runtime verification remains pending.

### P2-011 — DDL review
- Reviewed `20261122_FinalizeOrchardCatalog.sql`: it is a conditional destructive schema-retirement script, not a legacy-data transfer script.
- The initial fresh-install schema already contains the current OrderItem snapshot columns and does not create the obsolete catalog tables. The retirement script is therefore unnecessary for fresh install and must not be run during setup.
- No database script was executed.

### Verification boundary
- A local clone/build could not run because the current execution environment could not resolve github.com. The code is being changed through the connected GitHub interface; CI/build verification is still pending.
- No Recipe import, Tenant CRUD, SQL execution, or live browser test is claimed.


## Phase 2 Implementation Update — 2026-11-23 (continued)

### Orchard localization and content model
- Updated Tenant LocalizationSettings to use full BCP 47 culture tags: default `fa-IR`; supported `fa-IR`, `en-US`, `ar-SA`.
- Updated Persian sample items to `LocalizationPart.Culture = fa-IR` and revised the test-data Recipe to version `1.2.0`; settings Recipe is version `3.1.0`.
- Kept the original content types and added four justified models that did not exist in the baseline: `ServicesSection`, `ServiceItem`, `ApproachSection`, and `CallToActionSection`. Added section-owned About features/experience fields and a ProductShowcase eyebrow.
- HomePage.Sections now defines the full order: Hero, About, Services, Approach, Product Showcase, Gallery, Testimonials, Contact, Call-to-Action.
- Seeded four ServiceItem records and the three additional section records in Persian test data. The Recipe validator now verifies all 20 Content Types, all 29 seeded items, full BCP 47 culture tags, all picker references, all nine section order entries, and absence of Fa/En/Ar-suffixed content fields.

### Server and frontend implementation
- Added `GET /api/site/ui-resources` backed by ASP.NET Core `IStringLocalizer<UiResource>` and resx dictionaries for `fa-IR`, `en-US`, and `ar-SA`.
- Moved application UI chrome (auth, orders, profile, catalog, common labels, management navigation/status captions) out of Orchard SiteConfiguration and into resources. Shared account/catalog loading and the homepage consume the resource API.
- Replaced the homepage browser GraphQL query with `GET /api/site/home`; the page now renders the ordered HomePage.Sections graph and the new structured section types.
- Replaced the public product page GraphQL query with the culture-resolved `GET /api/products` contract. Product details include category, specifications, FAQs, and primary media path data.
- Culture selection now maps short route hints to full Tenant culture tags; the API returns the path-selected culture on the first request. Order submission validates Product Content Item IDs against the server-selected culture/default fallback.
- Updated customer profile and survey models/APIs to canonical Address, Title, Description, Text, and FollowUpPrompt fields. Survey variants are keyed by Code+Culture; questions inherit the survey culture. Profile and management pages now consume the new contracts and localized status/date labels.

### Verification
- Programmatic Recipe consistency check passed locally in the connected GitHub execution: 20 types, 29 seed items, all cultures `fa-IR`, all Content Picker references resolve, expected section order matches, and no language-suffixed fields remain.
- CI run `45115575276` on PR #2 has passed the Recipe validator. Frontend dependency installation, TypeScript validation, Next static build, .NET build/publish, and EF script generation are still running/pending at the time of this log entry.
- PR #2 is the active draft review/CI branch: `phase-2/implementation-ci`. Superseded draft PR #1 was closed without merging.
- No Tenant Recipe import, runtime CRUD, SQL execution, or live browser test has been performed or claimed.


## Phase 2 Verification and Data Classification Update — 2026-11-23

- Added `Orders.Culture` to record the language of immutable localized ProductName/ProductDescription snapshots and customer-facing order messages. Customer profiles and free-text feedback remain language-neutral; Survey variants retain Culture and responses inherit it.
- Updated the EF model and fresh-install initial schema for Orders.Culture. No data migration or database execution was added.
- Added `docs/phase-2/PHASE-2-TEST-PLAN.md` with owner-run scenarios for Recipe import, localization/fallback, homepage CRUD, UI resources, catalog/media, order snapshots, profile/feedback, surveys, contact permissions, fresh SQL schema, and SEO/routing.
- CI run 45115769937 passed Recipe validation, TypeScript validation, and Next static build; its .NET build failed on the UI resource marker namespace. The marker has been moved into the API namespace and resource files now follow the matching Resources/Api path. A new CI run is in progress.
- CI also reports pre-existing package vulnerability warnings (including HtmlSanitizer, ImageSharp, AngleSharp, MySqlConnector, and System.Security.Cryptography.Pkcs) and Roslyn dependency-version warnings. These are recorded for separate dependency remediation; they are not runtime test results.
- SEO boundary documented: static export currently applies metadata after hydration, which is not equivalent to server-rendered metadata for every crawler.
- Owner test plan is prepared but not executed. No Tenant CRUD, Recipe import, SQL execution, or browser end-to-end test is claimed.


## Phase 2 UI Refinement and CI Update — 2026-11-23

- Localized the management content editor's Content Type and field labels through the server UI-resource dictionary; translated field/type keys are provided for fa-IR, en-US, and ar-SA, with canonical field/type names as a safe fallback for non-Persian cultures.
- Management navigation, status captions, and date formatting now use the active culture resources; customer order-history status captions and date formatting do as well.
- Homepage brand logo and favicon are now read from Orchard SiteConfiguration media fields; footer logo and brand are dynamic too.
- CI run `45116252906` completed successfully across Recipe validation, TypeScript validation, Next static build, .NET restore/build, ASP.NET publish, idempotent EF script generation, and publish-output verification.
- The latest refinement CI run `45116759422` has passed Recipe validation, dependency installation, TypeScript validation, Next static build, and static asset staging; .NET restore/build/publish and EF script generation are still in progress.
- Runtime Tenant import, Orchard CRUD, SQL execution, and browser end-to-end tests remain owner-run tasks documented in `docs/phase-2/PHASE-2-TEST-PLAN.md`.


## Phase 2 Implementation Sign-off — 2026-11-23

- Full CI run `45116759422` completed successfully on implementation commit `6d5ac01674aa93b5b0eb706433b6b0205e34b0fb`: Recipe validation, npm install, TypeScript validation, Next static build, static asset staging, .NET restore/build, ASP.NET publish, EF CLI setup, idempotent migration-script generation, and publish-output verification all passed.
- The later commits `e5a23d8`, `2696772`, and `9ef9322` update only work log/tracker/design documentation; application code is unchanged from the green CI head.
- All 12 Phase 2 design/implementation work items are marked Done in the active tracker. Owner-run Tenant Recipe import, CRUD, SQL application, permission checks, and browser end-to-end tests remain Not Run and are assigned to the project owner via the test plan.
- Active branch: `phase-2/implementation-ci`; review PR: https://github.com/shojaeenia/Orchard/pull/2. The PR is not merged.


## Runtime Bug Fix — UI Resource Dictionary Duplicate Keys — 2026-11-23

- User reported `GET /api/site/ui-resources` throws `ArgumentException` because `GetAllStrings(includeParentCultures: true)` yields duplicate resource names and the endpoint calls `ToDictionary` directly.
- Planned correction: collapse duplicate resource names deterministically before dictionary creation, retaining the first resolved value, so one duplicate cannot fail the entire UI resource endpoint.
- Scope: endpoint robustness and regression verification by CI only. No claim of testing against the user's running localhost instance.

- Resolution: `SiteContentEndpoints.cs` now groups UI resource entries by key using `OrdinalIgnoreCase` and keeps the first resolved value before building the dictionary. This prevents duplicate keys (including parent-culture duplicates and case-only collisions) from throwing. Commit: `360af923225cbea922d0ea37786b5c1c1a6f28ba`.
- CI run `45119573003` was triggered for the fix. Recipe validation has passed; the full workflow is still running. The user's localhost endpoint has not been directly exercised from this environment.


## Authentication Language Selection — Started 2026-11-23
- User confirmed the current application is otherwise working except for test data and `/products/index.html`, and requested language selection on both login and registration pages.
- Scope: add a shared language selector to `/login/` and `/register/` for `fa-IR`, `en-US`, and `ar-SA`; persist the choice through the existing server culture endpoint/cookie so OrchardCore/ASP.NET Core remains authoritative. Preserve the selected culture when navigating between the two auth pages.
- No auth behavior, identity provider, user records, or operational data will be changed. No live browser/runtime test is claimed.


### Authentication Language Selection — Implemented 2026-11-23
- Added a shared language selector to `/login/` and `/register/` with native labels for Persian, English, and Arabic.
- The selector calls the existing `GET /api/site/culture?pathCulture=...` endpoint. The server validates the requested short language code against Orchard/ASP.NET Core supported cultures, writes the standard ASP.NET Core request-culture cookie, and the page reloads to retrieve culture-resolved content and UI resources. No client-side localization authority or new culture persistence mechanism was introduced.
- Added the localized `authLanguageLabel` UI resource for `fa-IR`, `en-US`, and `ar-SA`, and styled the shared selector.
- The selected culture remains in the culture cookie while navigating between login and registration. Identity endpoints and request payloads are unchanged.
- Source changes are committed on `phase-2/implementation-ci`. CI/build and browser behavior have not yet been verified; no live login/register test is claimed.


## Follow-up: Auth culture persistence and product index route — Started 2026-11-23
- User reports that choosing a language on login/register returns to the default culture. Investigate the culture cookie write/read path and request-localization middleware before changing behavior.
- User asks where default data is configured; identify exact Recipe/resource/configuration files from the active branch.
- User's third point contains only the path `products/index.html` with no description. Inspect the route source, but do not guess the reported defect; ask for the observed behavior if it is not clear from source.
- No live browser, Tenant, Recipe import, or SQL tests are performed in this workstream.


### Auth culture persistence — correction 2026-11-23
- Root cause in the previous implementation approach: the custom selector wrote `.AspNetCore.Culture` directly through `/api/site/culture`, while OrchardCore's ContentCulturePicker is already enabled and configured to manage the culture cookie. This duplicated responsibility and did not follow the CMS's established culture-switching flow.
- Updated `AuthLanguageSelector` to use OrchardCore's existing `/RedirectToLocalizedContent` route with the full target culture (`fa-IR`, `en-US`, `ar-SA`) and the current login/register URL. This is the same server-owned switching mechanism already used by the products page. OrchardCore now owns setting the culture cookie and redirecting back to the current page.
- The selector no longer attempts to manage culture persistence from the browser or call the custom culture endpoint as a state-changing GET. No identity/authentication behavior was changed.
- Verification remains pending: CI and the owner-run browser check must confirm that the cookie survives the redirect and navigation between `/login/` and `/register/`.

### Default data file locations — audited 2026-11-23
- Orchard structure/settings/default culture and Content Type/Field definitions: `MyWebApp/Modules/MyWebApp.Content/Recipes/MyWebAppContentSettings.recipe.json` (currently default `fa-IR`, supported `fa-IR`, `en-US`, `ar-SA`).
- Persian sample content items: `MyWebApp/Modules/MyWebApp.Content/Recipes/MyWebAppTestData.fa.recipe.json` (Recipe `MyWebAppTestDataFa`, version `1.2.0`; includes the seeded SiteConfiguration, homepage sections, slides, products and other sample content items). These files define import payloads; actual editable content after import is stored in the OrchardCore Tenant database.
- UI resource defaults: `MyWebApp/Server/Resources/Api/UiResource.fa-IR.resx`, `UiResource.en-US.resx`, and `UiResource.ar-SA.resx`.
- Runtime/host configuration (including connection strings): `MyWebApp/Server/appsettings.json` plus environment-specific configuration supplied at deployment. It is not the source of the website's editorial/sample content.
- Static products route: `MyWebApp/Frontend/app/products/page.tsx`; `next.config.ts` uses `output: "export"` and `trailingSlash: true`, so the build emits `out/products/index.html` for the public route `/products/`. `Program.cs` enables default/static files, so the URL users should normally visit is `/products/`, not the generated physical filename.
- User's third message only supplied the path `products/index.html` without the actual observed problem; no speculative change was made to this page.


## Dynamic culture selector and catalog header correction — started 2026-11-23
- User identified hard-coded culture options in `AuthLanguageSelector` and a catalog language control that did not match the homepage selector.
- Scope: inspect server culture metadata, remove the frontend's fixed culture list/default culture assumptions, reuse one server-driven culture selector across homepage/auth/catalog, align the catalog header control with the homepage styling, and remove user-visible fixed catalog error text.
- Preserve OrchardCore as the authority for supported cultures and culture switching; do not add frontend-owned language configuration or editorial data.
- No live Tenant, CRUD, Recipe, SQL, or browser tests will be run by the assistant.

## Dynamic culture selector and catalog header correction — implemented 2026-11-23
- Added a shared `CultureSelector` component. It obtains its options from the server-provided `supportedCultures`, displays culture names through `Intl.DisplayNames`, and delegates validation, persistence, and navigation to OrchardCore's `RedirectToLocalizedContent` endpoint.
- Replaced the fixed `fa`/`en`/`ar` option array and narrowed culture prop in the legacy auth selector; the old component path now re-exports the shared implementation for compatibility.
- Login and registration now pass the resolved BCP 47 culture tag and supported-culture list from `loadSiteContent`; no hard-coded language options or Persian language fallback remain in those selector calls.
- Homepage now uses the same shared selector as auth/catalog. Its culture, supported cultures, and text direction are validated from `/api/site/culture`; removed the hard-coded `fa-IR` initial culture fallback.
- `/api/site/culture` now returns server-derived `direction` using the resolved .NET `CultureInfo`, alongside culture/defaultCulture/supportedCultures.
- `SiteContent` now carries `cultureTag`, `direction`, and `supportedCultures`; `loadSiteContent` requires the server culture endpoint, validates the resolved culture against the server's supported list, and applies server-provided direction.
- Reworked the catalog header to use the shared selector and homepage header styling. Removed its independent three-language cycling logic, hard-coded Persian request error, and decorative no-image product fallback. Catalog load error is now supplied by the localized resource dictionaries.
- Added `catalogLoadError` to fa-IR, en-US, and ar-SA UI resources. Added `navHome` to the shared site-content resource key list.
- Automated CI and runtime verification have not yet been observed for this change. No browser test, Tenant operation, Recipe import, SQL operation, or CRUD was run by the assistant.



## Culture selector verification update — 2026-11-23
- CI exposed TypeScript compatibility issues while the shared culture metadata was added to the existing SiteContent contract and while removing the catalog's implicit any sort comparator. These were corrected; the shared contract retains existing culture-code consumers while adding the server-resolved BCP 47 tag, direction, and supported-culture list.
- Updated change-password, orders, profile, and management page direction handling to consume the server-provided direction rather than treating only English as LTR. Date locale fallbacks that assumed fa-IR were removed from the management/profile formatting paths touched in this pass.
- Latest relevant CI run: 45127684319 on commit 6b88dd0211ff35288bc3cba9de108a4c5b4e546a. Recipe validation, TypeScript validation, Next static build, and static asset staging have passed; .NET build/publish and EF script verification are still in progress at the time of this entry.
- Browser verification remains the project owner's task; no Tenant/SQL/Recipe import/CRUD/browser operation was performed by the assistant.


## UI Resources as Orchard Content, Culture Flags, and Recipe Identity Repair — Started 2026-11-23
- User requested a coordinated change: migrate UI resources from resx-only dictionaries into culture-localized OrchardCore Content Items seeded by Recipes; expose resource management in the site management UI; render culture selectors with flags instead of language names; and investigate the reported fixed ContentItemId concern; the initial source audit found HeroSlide IDs and picker references matched, so the validator was strengthened instead of churning stable IDs.
- Preserve OrchardCore as the source of truth for localized resource/content items and culture metadata. Do not hard-code culture lists or ContentItemIds in Next.js or server logic.
- First inspect the current Recipe import format, Content Picker references, content-management API/editor, culture API, and management navigation before defining the resource Content Type or editing seed references.
- Runtime Tenant import, CRUD, and browser verification remain owner-run; repository/Recipe consistency validation and CI are the assistant's verification scope.


## Orchard-managed UI Resources and Culture Flags — Started 2026-11-23

- User authorized implementation items 1–8 as one coordinated change: model editorial/site resources as OrchardCore Content Items, seed culture-specific Recipe data, expose server-resolved resource APIs, add management CRUD, provide server-driven culture flag metadata, harden Recipe identity/reference validation, and update documentation/CI.
- Before editing, re-read the active Phase 2 work log and project tracker. Existing project rules remain binding: OrchardCore owns editorial content/localization; Next.js is presentation only; user owns Tenant import/CRUD/browser/runtime tests; no live data or SQL is to be changed.
- Implementation begins with a source audit of the current UI-resource API, management content editor, culture API/selector, Recipe definitions/data, and CI workflow. Existing ASP.NET Core resx resources remain appropriate for application chrome and fallback/error messages; the new Orchard Content Type is for editable site/editorial resource entries, not a blanket replacement for framework diagnostics.
- Runtime Recipe import, Orchard CRUD, and browser verification are explicitly pending owner execution and will not be claimed as completed.


## Orchard-managed UI Resources and Culture Flags — Implementation Update — 2026-11-23

### Implemented in source
- Added the `SiteResource` Content Type to the settings Recipe with canonical Key, Value, Category, and Description fields plus OrchardCore LocalizationPart.
- Migrated the complete existing UI resource dictionaries into the test-data Recipe: 219 resource keys for each of `fa-IR`, `en-US`, and `ar-SA` (657 published SiteResource Content Items). Each translation set is grouped by the same `LocalizationSet`; values remain culture-specific Content Items.
- Updated `GET /api/site/ui-resources`: Orchard SiteResource values are the editable source and override the existing ASP.NET Core resource dictionary; the latter remains fallback for missing keys and application/framework diagnostics.
- Reused the schema-driven `/api/cms` management endpoints and DynamicContentManager for SiteResource listing and CRUD. The management API now assigns the active Culture, groups translations by resource Key, and rejects duplicate keys within one culture.
- Extended `GET /api/site/culture` with native display names, region codes, and region-derived flag emoji. The shared Next.js CultureSelector consumes these server-provided options; no culture-to-flag mapping is hard-coded in the frontend.
- Expanded Recipe validation to check 21 Content Types, unique IDs, supported culture tags, all 657 resource records, same-key translations/LocalizationSets, every Content Picker reference, and each picker's allowed target Content Types.
- Corrected Tenant verification and owner test plan: settings Recipe first, then data Recipe; 686 total sample items (29 editorial + 657 resources); full BCP 47 culture tags; Resource CRUD and flag checks.

### Automated verification
- CI run `45131093704` on application commit `a27f066cf6996b3867624feb4e8c7d40f44f65a7` has passed Recipe validation, frontend dependency installation, TypeScript validation, Next static build, static asset staging, and .NET restore. .NET build is still running at this log update.
- CI run `45130972361` also passed Recipe validation, TypeScript validation, and Next static build but is an earlier head.
- No local build was possible through the connected repository interface. Do not treat the in-progress .NET build as a pass.

### Verification boundary
- No Tenant import, Resource CRUD, browser test, SQL operation, or live Orchard verification was performed. These remain owner-run scenarios in `docs/phase-2/PHASE-2-TEST-PLAN.md`.
- The source-level HeroSlide IDs were already consistent with the picker references. The validator now checks all Content Picker IDs and target types rather than regenerating stable item IDs.


### Final UI and validator refinements — 2026-11-23
- Added a direct **مدیریت منابع سایت** action to the management content editor so SiteResource is explicitly discoverable rather than only available in the generic Content Type dropdown.
- Adjusted the culture selector to display the flag only (native culture name remains available as a tooltip), matching the explicit UI request.
- Strengthened the Recipe validator further: every Content Picker must resolve to an existing item, target an allowed Content Type, and remain within the source item's culture.
- Latest validation CI runs are in progress on the updated branch. Earlier run `45131093704` has passed Recipe validation, TypeScript, Next static build, .NET restore/build, and ASP.NET publish; idempotent EF script generation was still running when last checked.


### Delivery candidate and remaining verification — 2026-11-23
- The management editor now has an explicit shortcut to open the `SiteResource` type. Resource items remain managed through the same OrchardCore-backed CRUD flow as other Content Items.
- The culture selector displays only the flag emoji. Native culture names are retained as option tooltips for clarity/accessibility; if metadata is still loading or a valid culture has no geographic region, a neutral globe is shown instead of a language-name fallback.
- Server flag generation now tolerates supported cultures without an associated RegionInfo rather than failing the entire culture endpoint.
- The source Recipes contain 686 items total: 29 fa-IR editorial items and 657 SiteResource items. The Recipe validator has passed in CI on the resource-enabled commits, including the cross-culture Content Picker checks.
- Latest application commits include `d4c6096` and `45421ba`; CI for the final head is being checked. Earlier .NET build/publish and EF script steps have passed on the prior code head; final-head pipeline conclusion remains pending.


### Final verification snapshot — 2026-11-23
- Latest full application CI candidate run `45131947438` on code head `5c49f8d8eac660fc9bf448acb17ce01cf38fc385` passed Recipe validation, TypeScript validation, Next static build, static asset staging, .NET restore/build, and ASP.NET publish. The run has since completed successfully, including EF CLI setup, idempotent migration-script generation, and publish-output verification.
- The subsequent Recipe metadata-only commit `83d6cf1f1d987318d2a06d32caa373180e29f8ed` clarifies that the existing fa-named sample Recipe also seeds the three complete UI resource dictionaries; the resource validator had already passed on the same Recipe data structure.
- Resource management loads up to 1,000 SiteResource items (all 657 seeded entries) while preserving the existing 200-item limit for other Content Types.
- No live Tenant import, Orchard CRUD, SQL operation, or browser test has been performed. PR #2 remains open and unmerged pending CI completion and owner verification.

- Final recipe-metadata commit `83d6cf1` has also passed Recipe validation, TypeScript validation, Next static build, and static asset staging in CI run `45132150213`; its .NET restore/build/publish pipeline is still running. The complete green run `45131947438` covers the identical application code and all 686 content records before the metadata-only Recipe description/version update.


## Orchard Recipe / SiteResource Import Diagnosis — 2026-11-23
- User supplied an OrchardCore Content Definitions export containing ContentTypeDefinitionRecords and ContentPartDefinitionRecords, including the exact SiteResource type/part/field contract.
- Audited the active MyWebAppContentSettings Recipe: its ContentDefinition step already uses Orchard's Recipe import contract (ContentTypes and ContentParts), and the SiteResource type, attached TitlePart/LocalizationPart, and four TextField definitions match the supplied export. Do not replace the Recipe step with the export wrapper keys; those are deployment/export record names, not the Recipe step schema.
- Compared every seeded SiteResource key and value against all three checked-in .resx dictionaries: fa-IR, en-US, and ar-SA each contain 219 entries; the Recipe has the exact same 219 keys and values in each culture (no missing, extra, or mismatched values).
- GET /api/site/ui-resources is explicitly marked AllowAnonymous; the endpoint returns JSON 200 when reached. A 302 cannot be diagnosed from the status alone: its Location header is required to distinguish an auth/login redirect from a canonical/host redirect or a normal POST/redirect/GET after recipe execution.
- Starting a focused hardening pass: make the validator enforce the supplied SiteResource Content Definition contract and exact RESX-to-Recipe parity; clarify the verification guide about HTTP 302 and the endpoint's expected status. No live Tenant request/import has been run.


### Focused Recipe/Resource hardening completed — 2026-11-23
- Strengthened validate-recipe.mjs to assert the supplied SiteResource contract: attached custom part + TitlePart + LocalizationPart, required Key/Value, and exactly the four TextField fields.
- Added exact per-culture parity checks between every SiteResource Content Item and the three checked-in RESX dictionaries. This catches missing/extra keys and value drift, not only item counts.
- Updated TENANT-VERIFICATION.md and PHASE-2-TEST-PLAN.md to distinguish Orchard's exported ContentTypeDefinitionRecords/ContentPartDefinitionRecords wrapper from the Recipe ContentDefinition step's ContentTypes/ContentParts arrays, and documented how to inspect the Location header when a 302 occurs.
- Static source audit confirms 219 keys and exact values per culture in the current Recipe (657 total); no missing, extra, or mismatched entries were found.
- CI is triggered by these changes; automated Recipe validator execution and live Tenant verification remain pending. No 302 response was reproduced because no Tenant URL/response headers were supplied.


## Orchard Recipe ContentItemId Length Fix — Started — 2026-11-23
- User reported SQL Server error 2628 during the Persian test-data Recipe content step. Orchard Autoroute's handler attempts to query/save ContentItemIndex and LocalizedContentItemIndex using explicit ContentItemId values that exceed the YesSQL/Orchard index column capacity.
- Initial source inspection found 16 overlength explicit ContentItemId values in the 686-item test-data Recipe; several are 27–30 characters. The reported failing examples match these seeded IDs.
- Planned fix: replace only the overlength stable IDs with unique IDs within the supported 26-character limit, update every Content Picker/HomeRoute reference through a complete JSON string replacement, and add a validator assertion for every ContentItemId length. No database schema alteration or data deletion is planned.
- Before/after verification will be source-level Recipe validation and CI only. Tenant import remains owner-run and will not be claimed as tested.


### Orchard Recipe ContentItemId Length Fix — 2026-11-23
- Replaced the 16 overlength stable IDs in `MyWebAppTestData.fa.recipe.json` with shorter unique IDs (21–24 characters); all existing IDs are now at most 26 characters, matching the Orchard/YesSQL index capacity indicated by the SQL truncation error.
- Applied the ID mapping throughout the complete Recipe JSON, including `ContentPickerField.ContentItemIds`, HomeRoute, and other references. No content records were removed and no field values, cultures, or resource dictionary entries were changed.
- Added a validator assertion rejecting any seeded ContentItemId longer than 26 characters.
- Source-level audit after the update: 686 items, 686 unique IDs, maximum ID length 26, zero overlength IDs, and zero unresolved Content Picker/ContentItemId references.
- This is a Recipe-source correction only. The project owner must rerun the Persian test-data Recipe in the Tenant to confirm the SQL 2628 import error is resolved; no live database or Tenant operation was performed by the assistant.
- CI was triggered by the Recipe and validator commits; final run status will be checked separately.


## Orchard Recipe LocalizationSet Length Fix — Started — 2026-11-23
- User reported SQL Server error 2628 on `LocalizedContentItemIndex.LocalizationSet`, with truncation of `site-resource-namePlacehol` during the test-data Recipe import.
- Source audit found 489 SiteResource records across 163 distinct `LocalizationSet` values longer than 26 characters (maximum 48); each long set is shared by the three fa-IR/en-US/ar-SA translations of the same resource key. No non-SiteResource editorial LocalizationSet exceeds the observed limit.
- The current validator explicitly requires the overlength `site-resource-${Key}` pattern, so the Recipe and validator contract both need correction.
- Planned fix: assign compact deterministic set IDs to all 219 SiteResource translation groups, preserve the same ID across all three cultures, enforce uniqueness/key grouping and the 26-character limit in validation, and leave ContentItemIds/content values unchanged. No database schema modification or data deletion.


### Orchard Recipe LocalizationSet Length Correction — 2026-11-23
- Corrected the second SQL truncation issue reported by the project owner: `LocalizedContentItemIndex.LocalizationSet` was receiving verbose `site-resource-${Key}` values (up to 48 characters).
- Replaced all 219 SiteResource translation-group identifiers with compact deterministic IDs (`sr000`…`sr062` in base-36 sequence; five characters maximum). Each of the three culture variants for a resource key retains the same LocalizationSet, and every distinct resource key has its own set.
- Extended the Recipe validator to enforce the 26-character LocalizationSet limit, same-set-across-translations rule, and unique-set-per-resource-key rule. Existing ContentItemIds remain unchanged by this correction.
- Source audit: 686 items; 657 SiteResource records; 219 resource keys/LocalizationSets; max LocalizationSet length 5; zero overlength sets or translation-group collisions. CI and owner-run Tenant import remain pending.


## Admin Modal, SiteResource Grid, and Shared Shell Refinement — Started — 2026-11-23
- User approved three UI refinements: open create/edit experiences in modal dialogs throughout the admin management area; show the SiteResource Value field in its grid; and render the public site header/footer on normal public pages while suppressing them on admin, profile, login, registration, and change-password routes.
- Planned source audit: inspect the shared Next.js layout and management route composition, the schema-driven Orchard content manager and its list/editor states, and the SiteResource resource/API contract. Preserve OrchardCore as the content/localization authority and keep operational/authentication routes outside the public site shell where specified.
- No Tenant CRUD, browser interaction, or runtime test will be performed by the assistant; implementation will be verified with repository source checks and CI where available.


## Admin Modal, SiteResource Grid, and Shared Site Shell — Implemented — 2026-11-23
- Converted the schema-driven Orchard Content Item create/edit form from an inline panel into a responsive, scrollable modal dialog. The modal supports backdrop dismissal when not saving, explicit close/cancel, retained required-field validation, and the existing OrchardCore save/publish flow.
- Added a conditional SiteResource-only “مقدار منبع” column to the Content Items grid, reading the TextField value from the Orchard SiteResource part. Other Content Type grids retain their previous columns.
- Added a reusable public SiteChrome component backed by the existing server-resolved `GET /api/site/home` contract and existing culture-aware SiteContent. It renders the Orchard-managed header/footer navigation, brand/media, contact details, social links, culture selector, and account/order links.
- Applied the shared public shell to the product catalog and order pages. The homepage retains its own existing dynamic shell; management, profile, login, registration, and change-password pages are not wrapped in SiteChrome.
- Added responsive modal and SiteResource value-cell styles. No Orchard content schema, Recipe, SQL schema, or localization logic was changed.
- Source-level review confirms the new component is only imported by the product and order routes; excluded routes remain unchanged. CI runs triggered by the implementation commits are pending at the time of this entry. No browser/runtime verification or Tenant CRUD was performed by the assistant.


## Admin Modal Coverage Extension — Started — 2026-11-23
- Follow-up source review found two additional inline edit/create workflows in the custom management panel: survey creation and order-status updates. To satisfy the user's “every admin create/edit” requirement consistently, these workflows will also be moved into modal dialogs using the shared modal styling. This is a UI-only adjustment; API contracts and persistence behavior remain unchanged.

- Extended modal coverage after reviewing the complete custom admin panel: CRM survey creation and order-status/message editing now also open in modal dialogs. Order edit remains open if the save fails; successful save closes it. This completes modal treatment for the panel's create/edit workflows rather than only Orchard Content Items.


## Phase 2 Closure and Phase 3 Handoff — Started — 2026-11-23
- User confirms that, from the project scope perspective, the server, APIs, and OrchardCore work are complete and requests Phase 2 closure/merge followed by Phase 3.
- Phase 3 boundary is UI and CSS only: presentation, layout, responsive behavior, visual design, animation, typography, styling, and UX. No server/API/database/Recipe/OrchardCore model or data-contract changes unless separately authorized.
- Before merge: verify current PR #2 head and CI, record Phase 2 sign-off while preserving owner-run runtime verification as not performed, then merge PR #2. After merge, archive Phase 2 tracking documents and establish dedicated Phase 3 tracking on a new branch from the merge commit.


## Phase 2 Closure — Completed — 2026-11-23
- PR #2 merged into `main` using squash merge.
- Merge commit: `04f2f9ea605b3914a51156c759cdd714bd6dfbe1`.
- The full application CI pipeline passed on the final application-source head (run [45140990209](https://github.com/shojaeenia/Orchard/actions/runs/45140990209)); later commits before merge updated closure/tracking text only.
- PR #2 is closed and merged. The Phase 2 implementation branch is now archived as a completed milestone; no further Phase 2 server/OrchardCore implementation is planned.
- Owner-run Tenant Recipe import, live CRUD/permissions, SQL application, and browser verification remain explicitly not performed by the assistant and remain deployment verification tasks for the project owner.
- Phase 3 begins from the merge commit on branch `phase-3/ui-css`; its authorized scope is limited to UI and CSS/presentation work.
