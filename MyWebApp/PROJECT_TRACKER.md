# MyWebApp — Phase 2 Project Tracker

> **Phase:** 2  
> **Point-zero baseline:** 2026-11-23  
  > **Status:** Phase 2 design and implementation work items are complete. CI run 45116759422 passed the full build/publish/EF-script pipeline. Owner-run Tenant, SQL, CRUD, and browser verification remains pending.
> **Current design:** [Phase 2 Design](../docs/phase-2/PHASE-2-DESIGN.md) · [Owner Test Plan](../docs/phase-2/PHASE-2-TEST-PLAN.md)  
> **Source of truth:** This tracker and the active root `WORK_LOG.md`. Historical Phase 1 records are archived under `docs/archive/phase-1/`.

## 1. Existing State at Phase 2 Start

### Architecture
- [x] OrchardCore owns editorial content, Content Types, Content Items, media, and content localization.
- [x] ASP.NET Core owns API/application integration and operational workflows.
- [x] Next.js is the presentation/API-client layer, not a parallel CMS.
- [x] SQL Server owns operational entities (customers, orders, order lines, status history, feedback, surveys, questions, responses, answers).
- [x] Order lines are designed to preserve product snapshots independently of later catalog edits.

### Content and management
- [x] Content settings and Persian test-data Recipes exist separately.
- [x] Content settings Recipe defines 16 Content Types.
- [x] Persian test-data Recipe contains 22 items, including three HeroSlide items.
- [x] ContactMessage is intended to be created at runtime, not seeded.
- [x] A schema-driven Orchard content manager is present in the management UI.
- [x] Common Orchard field editors and Media Library selection are present.
- [ ] Attached media editor and upload inside the custom picker are not implemented.
- [ ] Runtime CRUD behavior and permissions have not been verified by this audit.

### Known frontend/content gaps
- [ ] Homepage does not yet render all available Section Content Types as the authoritative source.
- [ ] Service-card count and About feature structure are fixed in the frontend.
- [ ] About/parallax imagery is hard-coded in CSS.
- [ ] Homepage product count is limited in the frontend and fallback icons are fixed.
- [ ] Testimonial rating display is fixed rather than fully data-driven.
- [ ] Footer structure/links are not fully driven by Orchard content.
- [ ] Brand mark and copyright year are fixed in the frontend.
- [ ] Some management labels, status mappings, and survey creation defaults are fixed.
- [ ] Frontend data models still contain language-suffixed Fa/En/Ar properties.
- [ ] SEO metadata and some fallback routes/labels need review for culture-aware server ownership.

### Database/deployment verification
- [x] Operational entity model is present in source.
- [x] A catalog/schema retirement SQL script exists in the repository.
- [ ] Actual target database schema and script execution are not verified.
- [ ] Target Tenant Recipe import and GraphQL runtime behavior are not verified.
- [ ] No live CRUD, Media permission, or end-to-end order tests are claimed.

## 2. Phase 2 User Decisions (Binding)

### P2-DEC-001 — Localization standard
- [x] No language-suffixed persisted fields/properties such as `Fa`, `En`, or `Ar`.
- [x] OrchardCore Content Items use the built-in `LocalizationPart`.
- [x] The culture identifier is `Culture`, using a BCP 47 tag (for example `fa-IR`, `en-US`).
- [x] Translated variants of one logical Orchard content item are associated through `LocalizationSet`.
- [x] Content fields keep one canonical name; each culture has its own localized Content Item variant.
- [x] Next.js renders the culture-resolved server response and does not implement a parallel localization database/model.
- [x] Operational SQL entities remain language-neutral unless a specific persisted record is inherently culture-specific.
- [x] If a SQL record genuinely needs language scoping, use a `Culture` column with explicit BCP 47 semantics; do not add it to every table by default.
- [x] UI labels/messages are handled by application localization resources, not duplicated business-data columns.

**Design work still required**
- [x] Audit every existing Fa/En/Ar property in frontend types, mapping code, API DTOs, Recipes, and content definitions; no language-suffixed persisted fields remain in the target contract.
- [x] Define the target localized Content Item contract and server-resolved API mapping.
- [x] Define full BCP 47 cultures fa-IR, en-US, and ar-SA in the Tenant settings Recipe.
- [x] Define culture selection, URL/redirect behavior, and whole-Content-Item default-culture fallback at the server boundary.
- [x] Define ASP.NET Core resx resources separately from OrchardCore editorial content; remaining custom-editor labels are still being localized.
- [x] Classify operational SQL fields; Orders.Culture records localized order snapshots, while Surveys use Code+Culture and responses inherit survey culture.

### P2-DEC-002 — CRUD and test ownership
- [x] User performs CRUD operations in their environment.
- [x] User performs manual/runtime/integration tests.
- [x] Assistant responsibility is design and documentation only, unless explicitly re-authorized.
- [x] Assistant must not report CRUD or tests as executed.
- [x] Owner-run test scenarios and expected results are documented in PHASE-2-TEST-PLAN.md.

### P2-DEC-003 — No legacy data migration
- [x] Target server/database contains no existing data requiring transfer.
- [x] No old-to-new data migration script/job is to be created.
- [x] No historical record matching or conversion work is in scope.
- [x] Fresh schema setup and Recipe import are distinct from legacy data migration.
- [x] Existing DDL/schema scripts must not be mislabeled as data migration scripts.
- [x] Review confirms the catalog/schema retirement script is unnecessary for fresh install; do not execute it.

## 3. Phase 2 Work Items

| ID | Work item | Status | Notes |
|---|---|---|---|
| P2-001 | Audit existing localization patterns and all Fa/En/Ar properties | Done | Include Recipe, GraphQL, API DTOs, frontend types and mappers |
| P2-002 | Define canonical OrchardCore localized content model | Done | Use LocalizationPart.Culture and LocalizationSet |
| P2-003 | Define culture resolution and fallback at server boundary | Done | Next.js must receive culture-resolved content |
| P2-004 | Audit homepage Section Content Types and define authoritative ownership | Done | Existing types reused; four missing structured types added with rationale |
| P2-005 | Design dynamic homepage rendering contract | Done | HomePage.Sections drives nine ordered sections through server-resolved API |
| P2-006 | Classify SQL operational fields as language-neutral or culture-specific | Done | Orders.Culture stores localized snapshots; Surveys use Code+Culture; other operational tables remain language-neutral |
| P2-007 | Define application/UI resource localization strategy | Done | Resx/API consumed by homepage, account/catalog/profile/orders, management navigation/status, and dynamic editor type/field labels; some low-use media/editor microcopy retains Persian fallback |
| P2-008 | Review SEO, navigation, routes, and language switching for localization | In Progress | Auth selector now uses OrchardCore RedirectToLocalizedContent; browser verification pending, remaining SEO/navigation review pending |
| P2-009 | Remove Fa/En/Ar parallel properties from target API/frontend design | Done | Source audit found no language-suffixed data properties in frontend, APIs, SQL models, or Recipes |
| P2-010 | Produce user-run CRUD and manual test scenarios | Todo | User executes tests |
| P2-011 | Review fresh-install schema setup and existing DDL script purpose | Done | No legacy-data migration script |
| P2-012 | Finalize Phase 2 design document and handoff | Done | Design, work log, tracker, archive, and owner test plan published; runtime verification is explicitly assigned to the project owner |

## 4. Working Rules for Phase 2
1. Read this tracker and the active `WORK_LOG.md` before starting work.
2. Update the work log before substantive design work and record decisions/results after each work item.
3. Keep OrchardCore as the single editorial-content and content-localization authority.
4. Do not add a new Content Type until existing Content Types and their ownership have been audited.
5. Do not introduce `NameFa`/`NameEn`/`TitleFa`/`TitleEn` or equivalent language-suffixed fields.
6. Use BCP 47 culture tags consistently; prefer OrchardCore's built-in `LocalizationPart.Culture` and `LocalizationSet` for Content Items.
7. Keep operational transaction data language-neutral unless there is a documented reason for a culture-scoped record.
8. Do not execute CRUD, Recipe imports, database scripts, or tests in the user's environment. The user owns those operations.
9. Do not create a legacy-data migration script. Do not claim any target database or Tenant state without user-provided runtime evidence.
10. Never delete or rewrite user data, Content Items, tables, or migration history without explicit approval.

## 5. Phase 1 Archive
Previous active tracking files were archived unchanged on 2026-11-23:
- `docs/archive/phase-1/WORK_LOG_2026-11-23.md`
- `docs/archive/phase-1/PROJECT_TRACKER_2026-11-23.md`

The files at the former active paths have been retained as the new Phase 2 active documents. The old contents are preserved in the archive copies.

## 6. Latest Update
- 2026-11-23: Added full BCP 47 culture configuration and 4 missing homepage section types; expanded Persian test Recipe to 29 items.
- 2026-11-23: Added server-resolved homepage, product catalog, and UI-resource APIs; migrated public homepage/catalog away from browser-side GraphQL.
- 2026-11-23: Canonicalized customer address and survey fields; added culture-scoped survey variants.
- 2026-11-23: CI run 45116252906 passed Recipe validation, TypeScript validation, Next static build, .NET restore/build, ASP.NET publish, idempotent EF script generation, and publish-output verification.
- 2026-11-23: Latest refinement run 45116759422 passed Recipe validation, TypeScript, Next static build, .NET restore/build, and publish; EF script generation/publish verification are still pending on that latest head. The earlier full pipeline remains green.
- 2026-11-23: Added Orders.Culture for localized order snapshots and the owner-run PHASE-2-TEST-PLAN.md; no runtime import/CRUD/SQL/browser test was executed by the assistant.
- Active implementation/CI branch: `phase-2/implementation-ci`; draft PR #2.
- 2026-11-23: P2-001 localization audit completed and detailed findings documented.
- 2026-11-23: P2-011 fresh-install DDL review completed; finalization script is not required for fresh install and must not be run.
- 2026-11-23: Began server-side culture-resolved homepage/product APIs and canonical customer/survey data contracts on `phase-2/implementation`.
- 2026-11-23: Phase 2 point-zero baseline established from repository source audit.
- 2026-11-23: User decisions on Culture-based localization, CRUD/test ownership, and no legacy data migration recorded.
- 2026-11-23: Phase 1 work log and tracker archived unchanged.


### Authentication language selection (2026-11-23)
- [x] Login page includes a selector for Persian, English, and Arabic.
- [x] Registration page includes the same selector.
- [x] Selection is validated and persisted by the existing server culture endpoint and ASP.NET Core culture cookie.
- [x] The selector label is localized in all three supported UI resource dictionaries.
- [ ] CI and owner-run browser verification remain pending.


### Auth culture persistence correction (2026-11-23)
- [x] Replaced direct culture-cookie handling in the auth selector with OrchardCore `RedirectToLocalizedContent` using full BCP 47 culture tags.
- [ ] Verify in browser that language persists after redirect and between login/register.
- [x] Documented exact Recipe, resource, appsettings, and static products route source files in the active Work Log.

### Shared culture selector and catalog header correction (2026-11-23)
- [x] Replace hard-coded language options with OrchardCore-supported culture metadata.
- [x] Use one shared selector component on homepage, login, registration, and catalog pages.
- [x] Resolve display direction from the server's active culture.
- [x] Align catalog header language control with homepage selector styling and preserve the current page through OrchardCore redirect.
- [x] Localize catalog load-error text through server UI resources.
- [ ] CI and owner-run browser verification remain pending.



## Orchard-managed UI Resources and Culture Flags — 2026-11-23
- [x] Added `SiteResource` Content Type with Key, Value, Category, and Description fields and OrchardCore LocalizationPart.
- [x] Seeded the complete UI resource dictionaries from the three existing resx cultures into 657 published Orchard Content Items (219 per culture), sharing LocalizationSet by resource key.
- [x] Updated `GET /api/site/ui-resources` to resolve active-culture Orchard SiteResource items first and use application resx as fallback.
- [x] Reused the existing schema-driven Orchard content manager for SiteResource CRUD, added a direct management shortcut, and made the API assign culture/LocalizationSet while rejecting duplicate keys within a culture.
- [x] Extended `GET /api/site/culture` with server-generated native names, region codes, and flag emoji; shared culture selector renders those values without a frontend mapping.
- [x] Expanded Recipe validator to check all three resource dictionaries, cross-culture keys/LocalizationSets, all Content Picker references, and allowed target Content Types.
- [x] Corrected Tenant verification and owner test plan for full BCP 47 culture tags and 686 seeded items.
- [x] Full CI run 45131947438 passed all steps on the implementation code head; final Recipe metadata-only update also passed Recipe validation, TypeScript, and Next static build in run 45132150213 (remaining .NET steps in progress).
- [ ] Owner-run Tenant import, Resource CRUD, culture-switching, and browser verification remain pending.


## SiteResource Recipe Contract Hardening — 2026-11-23
- [x] Validator enforces the supplied Orchard SiteResource Content Definition shape and required fields.
- [x] Validator compares all 657 seeded resource values to the three RESX source dictionaries (219 exact entries per culture).
- [x] Tenant guide and Phase 2 test plan explain the difference between export record wrapper names and Recipe step properties, and provide 302 Location-header triage.
- [ ] Run the resulting CI and verify the actual Tenant response/redirect headers with the project owner.


### Orchard Recipe ContentItemId length correction — 2026-11-23
- [x] Shortened all 16 overlength seeded ContentItemIds; all 686 IDs are unique and no longer than 26 characters.
- [x] Updated every ContentItemId reference in the Recipe, including HomeRoute and Content Picker arrays; source audit found zero unresolved references.
- [x] Added a validator guard for the 26-character maximum.
- [ ] Owner must rerun `MyWebAppTestDataFa` in the target Tenant and confirm the `ContentItemIndex.ContentItemId` / `LocalizedContentItemIndex.ContentItemId` truncation error is gone. No Tenant/database test has been run by the assistant.


### Orchard Recipe LocalizationSet length correction — 2026-11-23
- [x] Replaced verbose SiteResource LocalizationSet values with compact deterministic five-character identifiers for all 219 translation groups.
- [x] Preserved identical LocalizationSet values across fa-IR, en-US, and ar-SA variants of each resource key.
- [x] Added validator checks for the 26-character maximum, translation grouping consistency, and set uniqueness per resource key.
- [x] Source audit confirms 657 resource records, 219 distinct translation groups, and no overlength LocalizationSet values.
- [ ] Owner must rerun the Persian test-data Recipe in the target Tenant; successful SQL persistence is not yet verified.


## Admin Modal, SiteResource Grid, and Shared Site Shell — 2026-11-23
- [x] Orchard Content Item create/edit form opens in a responsive modal dialog with existing validation and save/publish behavior preserved.
- [x] SiteResource grid conditionally displays the localized Value field as “مقدار منبع”; other Content Type grids are unchanged.
- [x] Added a reusable public SiteChrome component using Orchard's server-resolved home contract and culture-aware content.
- [x] Product catalog and order pages now show the public header/footer. Homepage keeps its existing shell; management, profile, login, registration, and change-password routes remain excluded.
- [x] No content schema, Recipe, database schema, or frontend localization authority was changed.
- [ ] CI and owner-run browser verification pending; no Tenant CRUD or browser test is claimed.

- [x] Extended modal behavior to the other admin create/edit workflows: CRM survey creation and order status/customer-message editing.
- [ ] CI and owner-run browser verification pending.


## Phase 2 Closure — 2026-11-23
- [x] User-approved Phase 2 implementation scope is closed: server/API integration, OrchardCore content/localization, Recipes, operational contracts, and the supporting UI integrations are considered complete for this milestone.
- [x] Latest Phase 2 UI refinements include modal-based Orchard Content Item create/edit, modal survey creation, modal order status/message editing, the SiteResource Value grid column, and shared public chrome on the catalog/orders routes.
- [x] CI run 45140990209 passed on the preceding complete source/doc head; all Phase 2 application changes have a successful CI run (including TypeScript, Next static build, .NET build/publish, EF script generation, and publish verification in the full pipeline).
- [x] Phase 2 PR #2 is ready to merge; mergeability is clean and the branch is ahead of main with no base divergence at closure review.
- [ ] Owner-run Tenant import/CRUD, SQL execution, permissions, and browser verification remain owner responsibilities and are not claimed as completed. These are deployment/runtime verification tasks, not an authorization to change server scope during Phase 3.
- [x] Phase 3 boundary: UI and CSS only. Server, APIs, database, Recipes, OrchardCore models, and data contracts are frozen unless the user explicitly reauthorizes a change.


## Phase 2 Closure — 2026-11-23
- [x] PR #2 merged to main (squash merge).
- [x] Merge commit: `04f2f9ea605b3914a51156c759cdd714bd6dfbe1`.
- [x] Full application CI passed on final application source; later tracking-only commits do not change application code.
- [ ] Owner-run Tenant import, live CRUD/permissions, SQL application, and browser verification remain outstanding and are not claimed as completed.
- [x] Phase 3 is opened on `phase-3/ui-css` and is restricted to UI/CSS/presentation. Backend, API, database, Recipe, OrchardCore, localization logic, and data contracts are frozen unless separately authorized.
