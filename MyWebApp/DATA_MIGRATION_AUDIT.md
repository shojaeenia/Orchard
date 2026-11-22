# SQL content-table migration audit

Date: 2026-11-22  
Scope: `MyWebAppDbContext` entities, API references, operational order workflow, and OrchardCore Recipe content definitions.

## Decision

**No destructive SQL migration is safe to run from repository-only access.** The repository does not provide a confirmed live SQL Server connection or a data inventory, and several content-oriented tables are still referenced by operational order workflows. Do not drop tables until the staged migration below is completed against a backup of the target database.

## Table-by-table audit

| SQL table / entity | Current role and code dependency | Decision |
|---|---|---|
| `ProductGroups` / `ProductGroup` | Referenced by `Products.ProductGroupId`; public/admin NewCms endpoints still query it. | Retain until product catalogue and its API are fully moved to OrchardCore. |
| `Products` / `Product` | Product listing and order submission still query SQL products; `OrderItems.ProductId` has a restrictive FK to it. | **Must retain now.** First migrate product identities/content and change order submission to use Orchard ContentItemId while preserving historical product name/code snapshots. |
| `ProductSpecifications` / `ProductSpecification` | Child rows of SQL Products; Orchard Recipe already defines `ProductSpecification` content type. | Candidate for migration to Orchard; retain until row counts, content mapping, and references are verified. |
| `ProductFaqs` / `ProductFaq` | Child rows of SQL Products; Orchard Recipe already defines `ProductFaq` content type. | Candidate for migration to Orchard; retain until row counts and mappings are verified. |
| `HeroSlides` / `HeroSlide` | Legacy SQL entity/API exists; Orchard Recipe defines `HeroSlide` and current site content is read through Orchard. | Candidate for retirement after importing any live SQL rows and confirming no deployed client still calls the legacy endpoint. |
| `SiteSettings` / `SiteSetting` | Legacy SQL entity/API exists; Orchard Recipe defines `SiteConfiguration`. | Candidate for retirement after importing language-specific settings and checking runtime consumers. |
| `CustomerFeedback` / `CustomerFeedback` | CRM notes tied to `CustomerProfiles` and optionally `Orders`; operational data. | Retain in SQL unless a deliberate CRM migration preserves both relationships. |
| `CustomerProfiles` | Identity-linked customer profile referenced by orders, feedback, and survey responses. | Retain. |
| `Orders`, `OrderItems`, `OrderStatusHistory` | Transactional order, item snapshots, status and audit trail. | Retain in SQL. |
| `Surveys`, `SurveyQuestions`, `SurveyResponses`, `SurveyAnswers` | Operational CRM measurement and response records with FK relationships. | Retain in SQL. |

## Confirmed dependencies

- `Products.ProductGroupId` references `ProductGroups`.
- `ProductSpecifications.ProductId` and `ProductFaqs.ProductId` reference `Products`.
- `OrderItems.ProductId` references `Products` with `DeleteBehavior.Restrict`; order creation also looks up the selected SQL product to capture its code and name.
- `CustomerFeedback.CustomerProfileId` references `CustomerProfiles`; `CustomerOrderId` optionally references `Orders`.
- `Orders.CustomerProfileId` references `CustomerProfiles`.
- Survey responses reference surveys, customer profiles, and optionally orders; answers reference responses and questions.

## Target OrchardCore content definitions already present in Recipe

The Recipe defines `ProductCategory`, `Product`, `ProductSpecification`, `ProductFaq`, `HeroSlide`, and `SiteConfiguration` among other content types. These are the migration targets for catalogue and site configuration data. OrchardCore remains the source of truth for site content and localization; Next.js is a renderer and schema-driven management UI.

## Required safe migration sequence

1. Back up the target SQL database and record row counts, null counts, FK metadata, and representative records for every candidate table.
2. Import `ProductCategory`, `Product`, `ProductSpecification`, `ProductFaq`, `HeroSlide`, and `SiteConfiguration` records into OrchardCore with an idempotent mapping table from legacy SQL IDs to Orchard ContentItemIds.
3. Update order creation to accept an Orchard ContentItemId and persist immutable product code/name/price/description snapshots on each order item. Preserve historical SQL ProductId references until a reviewed compatibility migration is applied.
4. Update product listing and checkout to read published Orchard Product items; validate selected IDs against published Orchard content.
5. Import legacy HeroSlide and SiteSettings rows and verify public pages use Orchard values on all supported cultures.
6. Compare source/target row counts and field-level checksums; test order creation, old-order rendering, catalog edits, media, localization, and admin CRUD.
7. Deploy a compatibility release, observe usage, then generate and review an EF migration to remove only proven-unused tables and relationships. Do not use `EnsureDeleted`, manual DROP scripts, or remove FK-backed tables in advance.

## Current status

- Generic role-protected Orchard Content Definition and Content Item API: implemented in `/api/cms`.
- Next.js dynamic content management section: implemented and added to `/management`; fixed content-specific navigation entries have been replaced by the dynamic section. Operational order/customer/CRM sections remain separate.
- Fixed allowlist content CRUD routes in `SiteContentEndpoints`: removed; the generic API uses the actual Orchard definitions.
- Data migration and destructive SQL cleanup: blocked pending access to a target database backup, live row counts, and runtime verification. No SQL table or row was deleted.


## Temporary compatibility note

The order-entry page still calls `/api/newcms/products`, and `POST /api/orders` still validates SQL `ProductId` values before persisting order-line snapshots. Therefore the existing SQL product/group admin controls remain available as explicitly temporary compatibility controls in `/management`. The new OrchardCore content manager is the target for the actual site catalogue; the SQL catalog controls must not be removed until order creation and historical order rendering have been migrated to Orchard ContentItemIds and verified.
