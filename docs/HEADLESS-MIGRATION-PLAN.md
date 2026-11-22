# Orchard-first Headless CMS Migration Plan

Date: 2026-11-22
Status: Audit complete; implementation staged and not yet applied.

## 1. Target architecture

- Orchard Core 3.0.1 is the authoritative store for public website content, page composition, localization, media, navigation, products, categories, specifications, FAQs, hero slides, testimonials, and site configuration.
- Orchard Content Localization owns the fa/en/ar variants. The frontend must not maintain a parallel translation dictionary for authored site content.
- Orchard Media owns image/video assets. Content fields must use MediaField/Media Gallery rather than user-entered URLs or JSON URL arrays.
- Orchard GraphQL is the public content delivery API. Next.js is a renderer/theme only: layout components and presentation behavior are code; page structure, text, ordering, and content come from Orchard.
- SQL Server via MyWebAppDbContext remains for transactional and CRM records: CustomerProfile, Orders, OrderItems, OrderStatusHistory, CustomerFeedback, SurveyResponses, SurveyAnswers, and (until a deliberate CRM workflow redesign) Survey/SurveyQuestion definitions.

## 2. Repository audit findings

### Content ownership conflicts
- Entities.cs and MyWebAppDbContext.cs currently define SQL ProductGroup, Product, ProductSpecification, ProductFaq, HeroSlide, and SiteSetting.
- NewCmsEndpoints exposes public product, product group, hero slide, and site settings endpoints directly from those SQL tables, and provides CRUD endpoints for the same entities.
- The current landing page calls /api/newcms/hero-slides, /api/newcms/products, /api/newcms/site-settings/{language}, and /api/site/home. It contains hardcoded fallback slides and authored Persian/English copy for navigation, about, services, contact, CTA, and footer.
- Frontend currently has static export enabled and does not query GraphQL. Its visible language switch supports fa/en only.
- OperationalEndpoints also queries Orchard SiteProduct content, then mirrors content into SQL Products. Order creation still accepts numeric ProductId and requires the SQL Products row. This projection is a compatibility bridge, not a final single-source-of-truth design.
- SiteContentEndpoints contains a separate SiteProduct/HeroSlide/LandingPage/Testimonial content API path and currently writes plain text MediaUrl/ImageUrl/JSON URL fields. This must be reconciled with the newer Recipe's Product/ProductCategory/ProductSpecification/HeroSlide and Orchard MediaField definitions before either path is treated as canonical.
- The current Recipe has not been imported into a real Orchard tenant. JSON parsing alone does not prove ContentDefinition/ContentPicker/MediaField/GraphQL behavior.

### Transactional coupling
- OrderItem currently has a required FK to SQL Product and stores ProductCode/ProductName snapshots.
- New order creation reads SQL Products by integer IDs; the UI and API are coupled to that identity.
- Order history already stores product name/code snapshots. Those snapshots must remain immutable and readable even after the CMS product is renamed, unpublished, or deleted.
- SurveyAnswers references SurveyQuestions by SQL FK; SurveyResponse references Survey by SQL FK. Survey definitions therefore cannot be dropped without first designing durable question/survey version snapshots and updating response validation/reporting.

## 3. Ownership decisions

| Data | Target owner | Notes |
|---|---|---|
| Home page composition and sections | Orchard Content Items | CMS controls section selection/order |
| Navigation and site configuration | Orchard Content Items | localized fa/en/ar |
| Products, categories, specifications, FAQs | Orchard Content Items | localized content; Orchard media fields |
| Hero slides and testimonials | Orchard Content Items | media references, order and publication managed in Orchard |
| Media and galleries | Orchard Media | no manually authored URLs |
| Customer identity and credentials | Orchard Core Identity | already the target identity provider |
| Customer profile | SQL initially | operational CRM data; reassess Orchard custom user settings separately |
| Orders, order items, status history | SQL | transactional and auditable |
| Customer feedback | SQL | customer/order relationship and CRM workflow |
| Survey/SurveyQuestion definitions | SQL initially | retain until versioned definition snapshot strategy is implemented |
| SurveyResponse/SurveyAnswer | SQL | immutable operational responses |

## 4. Safe OrderItem transition

Do not drop Products or change ProductId in place.

1. Keep the existing ProductId FK nullable-compatible during transition; preserve every existing product row and order snapshot.
2. Add nullable ProductContentItemId to OrderItem (indexed, no FK into Orchard's private database tables).
3. Add an explicit legacy ProductId mapping to Orchard ContentItemId. Never infer mapping from display names.
4. For new orders, validate that the selected ContentItemId refers to a published Product, then snapshot stable SKU/code, localized display name, and any price/variant data required by the business into OrderItem.
5. Existing orders retain their ProductId and original ProductName/ProductCode snapshots. New orders may have ProductContentItemId and null ProductId after the API/UI cutover.
6. Update order history/admin/customer DTOs to display snapshots first and optionally link to the current CMS product.
7. Only after verifying all existing order items have durable snapshots and all clients use ContentItemId may the legacy Product FK/table be retired in a later migration.

## 5. Required implementation sequence

### Phase A — schema and Recipe convergence
- Choose one canonical set of Orchard content types. Prefer the new trilingual Recipe types: HomePage, SiteConfiguration, SiteMenuItem, HeroSection/HeroSlide, AboutSection, ProductShowcaseSection, ContactSection, ProductCategory, Product, ProductSpecification, Testimonial, and supporting sections.
- Remove or adapt conflicting SiteProduct/LandingPage definitions and APIs only after all frontend/admin consumers have been ported.
- Convert every image/video/gallery field to Orchard MediaField with appropriate media type/editor.
- Validate ContentPicker field JSON and localized content relationships using an actual disposable tenant.

### Phase B — content APIs and admin ownership
- Stop SQL CRUD for CMS-owned entities once the Orchard editor workflow is proven.
- Use Orchard's native content management UI for public content editing; do not duplicate it with SQL CRUD screens.
- Keep SQL order and CRM endpoints separate and authenticated as currently required.
- Add a controlled migration/import utility for legacy SQL content. It must be repeatable, idempotent, log source IDs to destination ContentItemIds, and never delete source rows during import.

### Phase C — GraphQL renderer
- Introduce a typed GraphQL client and query published page composition by culture.
- Runtime-fetch GraphQL data; static export is incompatible with fresh CMS edits unless a browser-side runtime fetch is used. Prefer server rendering/dynamic routes if the deployment host supports a persistent Next.js server; otherwise retain static export but fetch GraphQL in client components.
- Render sections through a registry of presentation components keyed by CMS section/content type. The registry contains no authored site copy or business data.
- Route locale handling: fa (RTL), en (LTR), ar (RTL), with CMS localized route/content resolution and culture-aware metadata.
- Remove hardcoded fallback slide/copy arrays. If CMS content is unavailable, render a neutral empty/error state rather than sample business content.

### Phase D — order integration
- Switch product selection from SQL integer IDs to Orchard ContentItemIds only after the additive migration and compatibility release.
- Preserve ProductCode/ProductName snapshots for every order item.
- Test unpublished/deleted/renamed products, legacy orders, and concurrent order submission before retiring the compatibility mapping.

## 6. Security and validation gates

- Review anonymous ExecuteGraphQL permissions and restrict public access to published, intended content types/fields only.
- Do not expose customer, order, CRM, internal notes, or unpublished content through GraphQL.
- Do not execute Recipe or EF migrations against a configured/live database without explicit environment approval and backup.
- Current source-level audit does not confirm runtime GraphQL, localization, media gallery, Recipe import, or database behavior.
- Build/typecheck and disposable-tenant import are mandatory before production rollout.

## 7. Current status

- Completed: repository and endpoint audit; content-vs-operational ownership decisions; safe OrderItem transition design.
- Not done: no SQL/Orchard tenant was changed, no content data was imported, no tables or migrations were removed, and no GraphQL frontend cutover was committed.
- Blocking verification: actual Orchard tenant/GraphQL schema and deployment mode are not available from repository source alone.
