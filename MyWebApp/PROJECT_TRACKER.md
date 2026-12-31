# MyWebApp — Phase 3 Project Tracker

> **Phase:** 3 — UI / CSS only  
> **Status:** Started  
> **Base commit:** `04f2f9ea605b3914a51156c759cdd714bd6dfbe1`  
> **Branch:** `phase-3/ui-css`  
> **Phase 2 archive:** [Work Log](../../docs/archive/phase-2/WORK_LOG_2026-11-23.md) · [Tracker](../../docs/archive/phase-2/PROJECT_TRACKER_2026-11-23.md)

## 1. Binding scope

Phase 3 is exclusively frontend presentation work.

**Allowed:** Next.js page/component presentation markup, CSS, responsive behavior, visual system, typography, colors, spacing, visual states, animation, and presentation-level accessibility.

**Not allowed without separate approval:** APIs, server code, authentication/business logic, data fetching semantics, database/EF, SQL, OrchardCore models/Recipes/Tenant settings, localization resolution, DTOs, and data contracts.

If a visual requirement cannot be completed without changing an excluded area, document the dependency and ask before proceeding.

## 2. Phase 3 work items

| ID | Work item | Status | Notes |
|---|---|---|---|
| P3-001 | Audit current pages, shared components, CSS, RTL/LTR, and responsive behavior | Done | Source findings and prioritized plan in PHASE-3-UI-AUDIT.md |
| P3-002 | Define a consistent visual design system and shared loading/page-shell patterns | In Progress | Initial green/teal tokens, route/client skeletons, and public shell order implemented; broader token cleanup and verification remain |
| P3-003 | Refine public homepage visual hierarchy and responsive presentation | In Progress | Homepage green/teal styling and client-data skeleton implemented; owner browser/build verification pending |
| P3-004 | Refine public catalog and product presentation | In Progress | Catalog visual system, responsive product cards/detail dialog, and semantic dialog controls implemented; verification pending |
| P3-005 | Refine account/auth/profile/orders presentation | In Progress | Account/profile/order and auth visual treatment implemented; auth autocomplete, labels, and feedback semantics improved; verification pending |
| P3-006 | Refine management/admin UI presentation | In Progress | Management shell, dashboard, tables, Orchard editor/pickers, and mobile overflow styling refined; navigation semantics improved; verification pending |
| P3-007 | Accessibility and interaction-state polish | In Progress | Global focus/contrast/motion rules, responsive polish, dialog Escape handling, status announcements, and auth form semantics implemented; verification pending |
| P3-008 | Frontend visual/build verification and owner handoff | Todo | Record CI and owner-run browser checks separately |
| P3-009 | Homepage navigation and temporary order cart | In Progress | Section alignment, CTA active state, full-viewport hero, next-section arrows, and localStorage-backed multi-product cart implemented; build/browser/order verification pending |
| P3-010 | Content Item editor, themes, and header polish | In Progress | Editor response normalization, six persistent palettes, first-section chevron, top-strip culture flag, and synchronized scroll transition implemented; build/browser/CRUD verification pending |

## 3. Design principles
- Preserve server-owned culture resolution and existing culture-aware content contracts.
- Support RTL and LTR layouts without duplicating page implementations.
- Prioritize responsive behavior, readability, and consistent component patterns.
- Use geometry-preserving skeleton states for server/API-dependent regions; use Next.js route loading UI and/or Suspense only where it matches the existing client/data architecture.
- Public shared shells must keep the footer after the route's main content, never inside the header region.
- Use shared tokens and reusable presentation components instead of page-specific CSS patches where practical.
- Avoid unnecessary dependencies and avoid changing the application architecture.
- Keep the UI visually coherent across public, account, and management areas while respecting their different shells.

## 4. Working rules
1. Read `WORK_LOG.md` and this tracker before each workstream.
2. Log the start before editing.
3. Make focused UI/CSS-only commits on `phase-3/ui-css`.
4. Do not change APIs, data contracts, server logic, database, or OrchardCore.
5. Update this tracker, Work Log, and UI test scenarios after each workstream.
6. Never claim browser/runtime verification that was not performed.

## 5. Phase 2 closure
- PR #2 merged to `main`; merge commit `04f2f9ea605b3914a51156c759cdd714bd6dfbe1`.
- Phase 2 Work Log and Tracker archived under `docs/archive/phase-2/`.
- Owner-run Tenant/database/browser checks remain pending and are not part of Phase 3 implementation.


## P3-001 audit summary
- [x] Audited all primary Next.js routes and shared presentation components.
- [x] Identified CSS token conflicts, duplicate selectors, responsive breakpoint fragmentation, and shell differences.
- [x] Recorded the fixed root lang/dir attribute as a culture-aware presentation dependency; no localization behavior changed.
- [ ] Browser/device verification remains owner-run and pending.


## P3-002 implementation checkpoint
- [x] Green/teal canonical token foundation and initial shared accent updates.
- [x] Shared public shell now places route content between Header and Footer on products/orders.
- [x] Added Next.js route `loading.tsx` fallbacks for products and orders.
- [x] Added local skeleton states for client-effect data loading in catalog and order product lists.
- [x] Added reduced-motion handling and verification scenarios.
- [ ] Complete remaining hard-coded legacy color cleanup across page families.
- [ ] Run frontend typecheck and production build.
- [ ] Owner browser verification at mobile/tablet/desktop widths and RTL/LTR.


## P3-003 implementation checkpoint
- [x] Scoped homepage visual refinement for hero, section rhythm, cards, CTA, contact form, and footer.
- [x] Responsive homepage presentation adjustments and reduced-motion behavior.
- [x] Local skeleton for the homepage's client-effect culture/content/resource loading.
- [x] Preserve Orchard-driven section order and content mapping.
- [x] Add homepage loading and visual test scenarios.
- [ ] Owner browser verification for RTL/LTR and responsive breakpoints.
- [ ] Frontend typecheck and production build.


## P3-004 to P3-007 implementation checkpoint — 2026-11-23
- P3-004: refined catalog intro/tools, responsive product grid/cards, image treatment, empty state, product specifications/FAQ, and product details dialog. Added accessible names, dialog semantics, lazy-loaded product images, and Escape-to-close behavior.
- P3-005: aligned profile/account panels, order history, feedback and survey cards, form controls, and auth-card layouts with the green/teal design system. Added autocomplete hints, accessible input names, and announced auth feedback without changing authentication requests or behavior.
- P3-006: refined management sidebar/topbar, dashboard cards, panels, data tables, Orchard schema editor, media/content pickers, and small-screen overflow behavior. Added current/expanded navigation state and live status/error announcements.
- P3-007: strengthened global focus visibility, disabled states, status presentation, reduced-motion handling, responsive breakpoints, and narrow-screen layouts.
- No API endpoints, fetch methods, request/response mappings, auth rules, routes, OrchardCore definitions, or server-owned culture behavior were changed.
- Implementation is source-reviewed only. TypeScript, production build, browser, keyboard-only, screen-reader, RTL/LTR, and viewport verification are still pending.


## Homepage production-build parser correction
- [x] Rewrote the homepage Footer JSX into explicit multiline conditional markup to make TSX parsing boundaries clear.
- [x] Preserved logo fallback, footer links, social links, contact details, and account links.
- [ ] Owner reruns `npm run build` and reports the result; no build success is claimed by this source-only correction.


## P3-009 — Homepage navigation and temporary order cart — In Progress
- [ ] Correct section-rail active tracking when navigating from the hero CTA.
- [ ] Align target sections flush with the viewport top for header and rail navigation; add next-section controls.
- [ ] Make the hero fill the initial viewport with the header overlaid.
- [ ] Inspect the existing order API contract; if supported, implement a localStorage-backed multi-product quantity cart with increment/decrement/removal and existing order submission.
- [ ] Add test scenarios and source-review notes; owner browser and order submission verification pending.


### P3-009 implementation checkpoint — 2026-11-23
- [x] Section-rail active state now includes all Orchard-provided section IDs, including the CTA section.
- [x] Header/rail navigation aligns target sections to the viewport top.
- [x] Added next-section arrows in Orchard section order.
- [x] Hero occupies the initial viewport with top strip and header overlaid.
- [x] Added a reusable localStorage cart helper storing Orchard Content Item IDs and quantities only.
- [x] Added homepage and catalog add/increment/decrement/remove controls and matching order-page cart editing/removal.
- [x] Reused the existing /api/orders payload and submission flow; successful submission clears the cart, errors retain it. Product-list loading failures do not erase saved cart data.
- [x] Updated owner test scenarios.
- [ ] TypeScript and Next.js production build.
- [ ] Owner browser checks for section alignment, CTA active state, hero, responsive RTL/LTR, and cart persistence.
- [ ] Owner end-to-end order submission, including CAPTCHA and eligibility checks.
- No backend/API/data-contract/OrchardCore changes were made. Implementation is source-reviewed only; runtime/build success is not claimed.


## P3-010 implementation checkpoint — 2026-11-24
- [x] Normalize Content Item detail responses from flattened, OrchardCore Content, lower-camel, and item/contentItem wrapper shapes before hydrating the editor.
- [x] Add six persistent palettes (teal, blue #263f49, orange, red, burgundy, indigo) through a root ThemeProvider and shared CSS variables.
- [x] Show the chevrons-down control only after the first section.
- [x] Move culture selection and the active culture flag into the top strip, preserving OrchardCore culture redirect behavior.
- [x] Derive compact-header transition threshold from the top-strip height rather than a fixed 70px threshold.
- [x] Add responsive theme/culture control styling and owner test scenarios.
- [ ] Run TypeScript and Next.js production build.
- [ ] Owner verifies existing Content Item edit/save/reopen round-trip.
- [ ] Owner verifies palette consistency/persistence, flag display/culture switching, mobile overflow, and scroll transition in RTL/LTR.
- No backend/API/schema/localization changes were made. Source review only; runtime success is not claimed.


## P3-011 implementation checkpoint — 2026-11-24
- [x] Extended each of the six existing palettes with semantic hero background, highlight, readable hero text, image-overlay, and alternate-surface tokens.
- [x] Connected the homepage hero base, title highlight, light eyebrow, selected slide indicator, parallax shade/highlight, product-section surface, header tint, and top-strip text to the selected palette.
- [x] Replaced the homepage hero image's fixed dark-green overlay with the active palette's overlay tokens; Orchard-provided media URLs and slide behavior remain unchanged.
- [x] Kept high-contrast white/neutral text and media assets intentional where they serve readability or are content-driven.
- [ ] Owner verifies all six palettes on homepage (hero with/without image, parallax, product section, top strip) and across catalog/account/management routes.
- [ ] Run TypeScript and Next.js production build; no runtime/build verification is claimed by this source-only change.


## P3-012 implementation checkpoint — 2026-11-24
- [x] Removed the legacy component-scoped `--primary: #087f70` / `--primary-dark` override that forced buttons, login links, brand marks, experience cards, back-to-top, and active rail controls to teal regardless of the selected root theme.
- [x] Replaced remaining fixed teal accents in homepage text links, auth links, stat values, contact/account field styling, and management surfaces with semantic theme variables.
- [x] Rebalanced CTA and management gradients to progress from the selected primary color toward its lighter accent; softened the parallax/hero image overlays and connected them to theme overlay tokens.
- [x] Applied the active palette to the hero/video overlay, homepage loading hero, catalog/account page backgrounds, and product/account surface accents.
- [x] ThemeProvider now always initializes a valid default theme before reading localStorage, and applies a saved theme only when it matches the supported palette list. This also preserves a usable default when browser storage is unavailable.
- [ ] Owner verifies each of the six themes on homepage, catalog, account/auth, and management routes; check gradient direction/brightness and text contrast.
- [ ] Run frontend TypeScript and Next.js production build; no build or browser success is claimed.


## P3-013 — 50px header transition, theme token coverage, and scroll reveals — In Progress
- [x] Change the homepage compact-header trigger to exactly 50px; preserve sticky positioning and animate header height, surface, blur, and shadow.
- [x] Define `--home-ink` and companion semantic homepage tokens for all six palettes; connect remaining homepage text, surfaces, borders, forms, cards, and controls to theme tokens.
- [x] Add IntersectionObserver-based one-time section reveals, opposite-direction About image/text motion (RTL-aware), staggered card/gallery entrances, and count-up for numeric Experience Years content.
- [x] Respect `prefers-reduced-motion`; reveal content remains visible when motion is reduced.
- [ ] Owner verifies the 50px transition, top-strip exit, sticky navigation, and mobile menu in RTL/LTR.
- [ ] Owner verifies section reveal directions/staggering and counter behavior with populated Orchard content, including scrolling back and forth.
- [ ] Run TypeScript and Next.js production build; no build/browser verification is claimed.
- Implementation is frontend-only; APIs, OrchardCore content structure, data contracts, culture resolution, and business logic remain unchanged.


## P3-014 — Unified public shell, homepage hero/sticky header, and dark theme — In Progress
- [x] Consolidate homepage, catalog, orders, profile, login, registration, and change-password into the shared CMS-driven public header/footer shell.
- [x] Keep management structurally separate; expose the persistent theme selector in its own topbar.
- [x] Use one sticky header-stack behavior across public pages: top strip scrolls out naturally; main navigation pins to the viewport top; compact presentation begins at 50px.
- [x] Overlay the homepage header stack on the hero without consuming hero flow height; set the hero and loading placeholder to full small-viewport height.
- [x] Add persistent seventh dark theme with light/readable foregrounds, muted text, form controls, placeholders, tables, cards, footer, modals, and admin editor surfaces.
- [x] Preserve Orchard-driven navigation/footer/content, server-owned culture selection, routes, APIs, auth, and order contracts.
- [ ] Run frontend TypeScript check and Next.js production build.
- [ ] Owner verifies shared header/footer on every public route, admin shell separation, full-screen hero, sticky behavior, dark/light contrast, theme persistence, and RTL/LTR/mobile layouts.
- Implementation is source-reviewed only; no build/browser/contrast audit is claimed.

- [x] Source audit: public routes and catalog/order loading fallbacks use the shared shell; management remains structurally separate.
- [x] Source audit: homepage passes server-resolved culture data and culture-specific UI labels to the shared shell; no new culture list or mapping was introduced.
- [ ] Build and browser verification remain pending.

- [x] Fixed reported missing SiteChrome import in change-password page and source-verified the import.
- [ ] Owner reruns `npm run typecheck` and `npm run build`; subsequent compiler errors, if any, remain pending.


## P3-015 — Hero video slide rendering
- [x] Confirmed native video markup existed but the case-sensitive media-type check could route differently cased values into CSS background-image.
- [x] Normalize MediaType and detect common video file extensions; render video media with the native video element and keep CSS backgrounds for images only.
- [ ] Owner verifies MP4/WebM playback, poster fallback, autoplay/muted/loop behavior, and image slides in desktop/mobile browsers.
- [ ] Run frontend typecheck and production build; not executed as part of this source change.


## P4-001 — Server-side contact storage, news/events content, and test Recipe — In Progress
- [ ] Store public contact submissions in SQL Server rather than Orchard ContactMessage Content Items; require server CAPTCHA and rate limiting.
- [ ] Move admin contact-message listing/status APIs to the SQL table.
- [ ] Add Orchard NewsArticle and Event Content Types with localized editorial fields and media.
- [ ] Add Persian sample news and event records to MyWebAppTestDataFa Recipe.
- [ ] Add public read APIs for published news and events, culture-resolved by Orchard localization.
- [ ] Update Recipe validator and tenant verification instructions.
- [ ] Build/validate Recipe and server; SQL migration execution and tenant Recipe import remain owner-run verification.
- Scope excludes all frontend/UI files until the next client phase.


- [x] Added a dedicated `dbo.ContactMessages` SQL entity/table migration and moved new contact submissions/admin status operations to EF Core; existing Orchard contact records remain visible through a compatibility read/update path.
- [x] Reused the existing single-use server CAPTCHA service and rate-limiting policy for public contact submissions.
- [x] Removed the `ContactMessage` content type/part from the settings Recipe for new tenants; retained the Orchard GraphQL hiding rule for any legacy items.
- [x] Added localized Orchard `NewsArticle` and `Event` content types and a culture-resolved published-content API.
- [x] Added two Persian news and two Persian event records to the test-data Recipe; updated Recipe validation and tenant verification instructions.
- [ ] Execute EF migration against disposable SQL Server and verify contact submit/admin status APIs.
- [ ] Import both Recipes into disposable Orchard tenant and verify NewsArticle/Event CRUD, publication, localization, and `GET /api/site/news-events`.
- [ ] Run Recipe validator and .NET build; not yet executed in this source-edit environment.


## Phase 5 — Editorial and About experience (2026-11-25)
- **Branch:** phase-5/editorial-ui (based on phase-4/server-content).
- **Scope:** Orchard-managed About summary and repeatable blocks/features; FAQ content and homepage section; News/Events homepage sections, navigation, listing and detail routes; responsive RTL/LTR presentation.
- **Data ownership:** OrchardCore owns content definitions, localization, publication and media. Server API resolves culture and projects only published localized content. Next.js renders the returned data.
- **P5-001:** Work-start logged. Implementation and owner verification pending.
- **Verification boundary:** no build, Recipe import, live API, or browser verification is claimed until separately run.


## Phase 5 implementation checkpoint — 2026-11-25
- [x] Add dynamic About feature records and repeatable About content blocks with HTML, image/video media, and feature pickers.
- [x] Add HTML summary to AboutSection and render the About landing page with intro summary/image before dynamic blocks.
- [x] Add FAQSection/FAQItem and render a dedicated homepage FAQ accordion.
- [x] Add NewsSection/EventsSection, homepage cards, News/Events menu entries, listing pages, and individual detail routes.
- [x] Extend server projections for localized published About/FAQ/News/Events content and add the editorial detail endpoint.
- [x] Integrate the server CAPTCHA into the public contact form (token/answer, refresh, and validation feedback).
- [x] Update Persian test Recipe, structural validator assertions, tenant verification, and owner test scenarios.
- [ ] Run the actual Recipe validator, frontend typecheck/build, and .NET build.
- [ ] Owner imports updated Recipes and verifies Orchard editing/publishing, live API/detail lookups, CAPTCHA/contact submission, and browser/device RTL/LTR behavior.
- Source-level implementation only; runtime success is not claimed. See `docs/phase-5/PHASE-5-EDITORIAL-UI-TEST-SCENARIOS.md`.


## P5-002 — Final public-site refinements — In Progress
- [ ] Add a breadcrumb/site-map trail to all secondary public pages, with accessible current-page semantics and localized labels.
- [ ] Resolve CMS fragment links from secondary routes against the homepage while preserving in-home anchors and external URLs.
- [ ] Render service icon field values as Lucide icons dynamically, with safe fallback for unknown names.
- [ ] Add restrained, reduced-motion-aware scroll parallax to the Approach section image.
- [ ] Reduce the Hero media overlay so image/video media remains clearly visible while preserving text contrast.
- [ ] Change Gallery to a responsive four-column desktop grid with gentle hover zoom and keyboard-accessible full-screen lightbox (Escape and arrow navigation).
- [ ] Update owner test scenarios; run source audits and record build/runtime verification honestly.
- Work start recorded in WORK_LOG.md before source edits. Frontend-only scope; no API, server, Recipe, database, or Orchard schema changes planned.

### P5-002 implementation checkpoint — 2026-11-25
- [x] Added a shared breadcrumb trail to secondary public routes, with localized route labels, clickable ancestors, current-page semantics, and culture-prefix preservation.
- [x] Header and footer CMS fragment links now resolve to the homepage anchor from secondary routes; in-home anchors remain unchanged.
- [x] Added `lucide-react` and dynamic icon-name resolution for service Content Items (for example `clipboard-list` → `ClipboardList`), with a safe `Sparkles` fallback for unsupported names.
- [x] Added scroll-linked low-amplitude parallax to the Approach background and disabled it for reduced-motion preferences.
- [x] Reduced Hero image/video overlay opacity across the seven themes and improved video brightness so the media remains visible while retaining a subtle text-protection layer.
- [x] Reworked Gallery tiles into a four-column desktop grid, three-column tablet layout, and two-column mobile layout, with smooth hover/focus zoom and a full-screen lightbox supporting previous/next, arrow keys, Escape, backdrop close, and body-scroll locking.
- [x] Added owner verification scenarios for all six requested refinements and RTL/LTR/theme/responsive coverage.
- [ ] Owner runs `npm install`, `npm run typecheck`, and `npm run build`; browser interaction and visual verification remain owner-run.
- Source checks confirm all intended hooks/markup/styles are present and CSS brace depth is balanced. No local package installation, TypeScript check, Next.js build, or browser test was executed.

### P5-003 — Duplicate lightbox state compile fix — Fixed
- [x] Removed the second consecutive `lightboxIndex` state declaration from `MyWebApp/Frontend/app/page.tsx`.
- [x] Audited all 15 top-level `useState` declarations in the file; no duplicate state identifiers remain.
- [ ] Owner reruns `npm run build` (and preferably `npm run typecheck`) to confirm compilation in the local environment.
- Build was not executed in this environment; only source-level duplicate-declaration validation was performed.


## Phase 6 — Site experience and reusable content models (2026-11-25)
- **Branch:** `phase-6/site-experience`, based on `phase-5/editorial-ui`.
- **Status:** In Progress.
- **Scope:** Shared feature data model for About/Product; remove fixed About feature fields; responsive Hero slide layout; selected-image gallery slideshow; configurable KPI/statistics and branch/representative Content Types; richer homepage/catalog product cards and details; localized server projections; Persian test data and verification docs.
- **Data ownership:** OrchardCore owns definitions, localized content, publication and media. Server projects published content for the resolved culture; Next.js only renders it.
- **Phase 6-001:** Feature models, KPI/branch content types, server projections, Persian seed data, Hero/Gallery, and product UI implementation are present on this branch.
- **Phase 6-002:** Phase 6 test scenarios and disposable-tenant verification guide updated; Recipe validator strengthened for the shared Feature contract, legacy About fields, KPI/branch references, exact counts, and the 14-section homepage order.
- **Recipe data audit:** 32 Content Types, 33 Content Parts, 710 items (657 SiteResource + 53 fa-IR content items), 14 ordered homepage sections, 47 allowed same-culture Content Picker references. All three 219-key SiteResource dictionaries match their RESX sources in the in-memory structural audit.
- **CI:** MyWebApp CI now also triggers on pushes to `phase-6/site-experience`; the documentation/tracker commit is expected to trigger the validator, frontend checks, and .NET build. Record actual run result before marking CI verification complete.
- **Not yet verified:** No live disposable OrchardCore tenant/database or Admin session is connected in this environment, so Recipe import was not executed. Local `node validate-recipe.mjs`, frontend build/typecheck, .NET build, live APIs, and browser checks are not claimed as completed.


### Phase 6-002 — Documentation and Recipe validation — 2026-11-29
- [x] Updated `TENANT-VERIFICATION.md` with current recipe versions, exact inventory, import order, safety/rollback guidance, content definition checks, and API smoke checks.
- [x] Added `docs/phase-6/PHASE-6-TEST-SCENARIOS.md` covering shared features, About cleanup, KPI, branches, Hero, Gallery, products, localization, responsiveness, and regression.
- [x] Corrected Persian Test Data homepage ordering so StatisticsSection appears directly after AboutSection.
- [x] Strengthened `validate-recipe.mjs` for the Phase 6 14-section order, shared Feature field contract and attachments, removal of legacy About fields, KPI/branch picker references and values, and exact seed inventory.
- [x] Updated Recipe descriptions/tags to include shared Feature, statistics, and branches.
- [x] Added `phase-6/site-experience` to the MyWebApp CI push trigger so the next branch push runs the Node Recipe validator, frontend typecheck/build, and .NET build.
- [x] In-memory structural audit passed: 32 Content Types, 33 Content Parts, 710 unique IDs, 657 SiteResource items, 53 other fa-IR items, 14 ordered homepage sections, 47 allowed same-culture Content Picker references, and all 219 RESX keys/values matching in each of fa-IR, en-US, and ar-SA.
- [x] Node CLI validator passed in GitHub Actions run `46254414791`: 32 Content Types, 710 items, 657 localized SiteResource items, DefaultCulture=fa-IR, 14 ordered homepage sections.
- [x] Frontend dependency installation and TypeScript validation passed in run `46254414791`. npm reported 2 audit vulnerabilities (1 moderate, 1 high); no automatic dependency upgrade was applied.
- [ ] Static Next.js build is still running in `46254414791`; .NET restore/build and publish steps have not started yet.
- [ ] OrchardCore Recipe import not run: no live disposable OrchardCore tenant/database/Admin connection is available in this environment. Import instructions are documented; do not claim runtime import success.
- [ ] Live API and browser checks remain pending.


### Phase 6-003 — CI TypeScript contract fix — 2026-11-29
- [x] CI exposed that homepage `CmsItem` omitted the optional product `specifications` projection. Added a dedicated `CmsFeature` type and `specifications?: CmsFeature[]` to the homepage model; no `any` escape was introduced for this property.
- [x] Follow-up run `46254414791` passed the Recipe validator, npm install, and TypeScript validation.
- [ ] Next.js static build and subsequent .NET build/publish steps are still in progress/pending at the time of this update.


### Phase 6-004 — Hero, Gallery, textures, and industrial palettes — 2026-11-30
- [x] Restored full-bleed Hero media with overlaid copy on desktop and mobile; the former 30/70 split panel has been removed.
- [x] Added independent, per-slide left/right entrance directions for eyebrow, title, subtitle, description, and CTA elements; reduced-motion users see content without entrance animation.
- [x] Added perspective/alternating tilt and lifted hover/active states to Gallery thumbnails; lightbox image remains uncropped with contain sizing.
- [x] Added restrained CSS-only architectural texture to non-Hero sections and a finer Hero texture.
- [x] Preserved the six original palette identifiers and the existing dark option; added five industrial palettes (12 selectable options total).
- [x] Preserved the graphite/copper palette values exactly as supplied: #292c2d, #555b5c, #a16f51, #d1c6b8, #f0eee9.
- [ ] Run frontend typecheck and Next.js production build; inspect CI result.
- [ ] Owner browser verification for Hero, Gallery, texture, all palettes, persistence, reduced motion, RTL/LTR, and responsive sizes.
- Source changes are committed; no OrchardCore schemas, Recipes, APIs, database, localization, or business logic were changed. No PR or merge was created.


### P6-004 — Source audit and CI checkpoint — 2026-11-30
- [x] Source audit confirms 12 theme selector options (six original, five new industrial, one existing dark), exact graphite/copper swatches, six independent Hero entry directions, desktop/mobile overlay layouts, reduced-motion fallback, dimensional thumbnails, contain-mode lightbox, and CSS texture.
- [x] GitHub Actions run 46359933348 passed Recipe validation, frontend dependency installation, TypeScript validation, static Next.js build, and static frontend staging.
- [x] GitHub Actions run 46359933348 completed successfully: .NET restore/build, ASP.NET publish, EF Core CLI installation, idempotent EF migration script generation, and publish-output verification passed.
- [ ] Browser visual checks, live OrchardCore Recipe import, and runtime API checks remain owner-run.


### P6-004 — CI final result — 2026-11-30
- [x] GitHub Actions run 46359933348 passed all workflow steps, including Recipe validation, npm install, TypeScript validation, Next.js static build, .NET restore/build, ASP.NET publish, idempotent EF migration script generation, and publish-output verification.
- [ ] The EF script has not been executed against a database; live OrchardCore Recipe import, API smoke tests, and browser visual verification remain pending.


## P6-005 — Cross-route theme persistence and Hero/Gallery refinements — 2026-11-30
- [x] Correct ThemeProvider's supported palette list to include all 12 options; restore the saved theme on the document root using a layout effect, and ensure ThemeSelector also applies the resolved theme to the root on mount.
- [x] Make Hero slide dots visibly actionable with larger focusable targets and a full-width bottom control rail.
- [x] Read each HeroSlide's existing CMS `AnimationDuration` field and apply it to the slide transition CSS duration (clamped to a safe 200–10000 ms range).
- [x] Move left/right Hero copy closer to the physical screen edges with a small inset and use an approximately 95%-opaque theme-aware copy surface.
- [x] Reduce Gallery thumbnail tilt/lift and shadow; use `object-fit: contain` for the featured image and thumbnails.
- [x] Remove the P6-004 decorative Hero/section background texture rules.
- [x] Source audit passed for all 12 theme IDs, cross-route root restoration, CMS animation-duration binding, slide controls, Hero edge positioning/95% surface, Gallery contain sizing/restrained lift, texture removal, and balanced CSS.
- [x] CI run 46363970362 passed the full workflow on commit 44a14a2b8d793a321bdacf6889281baeefdb7474.
- [ ] Latest-source CI run 46364238358 passed Recipe validation, npm install, and TypeScript validation; static build was still running at the time of the Work Log checkpoint.
- [ ] Owner verifies all 12 themes while navigating between homepage, News, Products, and other public routes; verify selected theme survives route changes and refresh.
- [ ] Owner verifies slide-dot click behavior, CMS AnimationDuration, Hero edge positioning/opacity, Gallery contain sizing, restrained hover lift, and texture removal at desktop/mobile RTL/LTR.
- No API, server, OrchardCore schema, Recipe, data contract, database, culture-resolution, or business-rule changes. No PR or merge.


## P6-006 — Restore subtle site background texture — 2026-11-30
- [x] Clarified the owner's intent: texture was missing from the previous design and should be added, not removed.
- [x] Added a low-contrast CSS-only geometric texture to site sections using palette-aware fine dots and diagonal linework; alternating sections use a complementary diamond-like pattern.
- [x] Added a finer, low-opacity texture overlay to Hero slide media; no images, external assets, theme swatches, content models, APIs, or layout dimensions changed.
- [x] Texture layers are static, pointer-transparent, and respect reduced-motion preferences; owner scenarios now check visibility, subtlety, palette compatibility, and readability.
- [ ] Source audit and CI verification pending.
- No PR or merge.


## P6-007 — Approved section textures and directional entrance motion — 2026-11-30
- [x] Implement the supplied diagonal carbon-fiber-inspired Approach texture.
- [x] Add animated, theme-colored Hero title texture with outward-fading shadow; remove hard title-panel border and keep slide imagery clearly visible.
- [x] Add irregular Polygon texture to the final CTA section and subtle white-dot/diagonal texture to other sections.
- [x] Randomize Hero and section-title entrance directions across top, bottom, left, and right; honor reduced-motion.
- [x] Update owner test scenarios and pass the source audit (all four texture treatments, Hero visibility/fade, four-direction entrance logic, reduced-motion behavior, and CSS brace balance).
- [ ] GitHub Actions static build and remaining .NET workflow steps are still running; inspect final CI result.
- No PR or merge.


## P6-008 — Match visual reference and repair Hero media rendering — 2026-11-30
- [x] Map the four reference quadrants to Approach, Hero, final CTA, and remaining homepage sections.
- [x] Refine Approach into a pale diagonal-plane texture with dotted clusters and a visible background image.
- [x] Refine Hero media/copy layering, add three randomized title-texture variants per active slide, and keep the selected background media visible.
- [x] Keep slide-count and slide-dot controls unchanged in content/behavior and align them side by side in one compact bottom control group.
- [x] Refine final CTA into dark faceted Polygon styling and other sections into low-contrast diagonal/dot texture.
- [x] Harden media URL normalization for Orchard MediaField paths, absolute URLs, and common path variants.
- [x] Source audit passed, including URL normalization, media/video stacking, four-zone textures, adjacent controls, and CSS structure.
- [ ] Initial CI attempts exposed an escaping typo in the media URL helper; corrected in commit `8887d4ff06bba7fd94ac13fcb3ff4b5b7ad168e5`. Retry CI `46373558487` is queued. Browser check required to confirm real selected MediaField values load.
- No PR or merge.


## P6-009 — Modular texture CSS, no dots, background-only scope — 2026-11-30
- [x] Create five isolated CSS folders: Slides, Default, Approach, Final Section, and Header/Footer (with separate header.css and footer.css).
- [x] Compose each folder through its own index.css and import all five from globals.css.
- [x] Remove dot/halftone visual patterns from the active texture layers; use continuous woven/checker, diagonal bands, translucent planes, and irregular polygons only.
- [x] Make Default the shared subtle background family for homepage sections and general page background; keep Approach, Hero, Final CTA, Header, and Footer treatments independent.
- [x] Restrict new stylesheets to background/texture properties; preserve layout, typography, dimensions, spacing, component borders/shadows, controls, animations, and media behavior.
- [x] Update Phase 6 test scenarios and audit texture source files.
- [ ] TypeScript/build and CI verification pending; browser visual review remains owner-run.
- No PR or merge.


## P6-010 — CSS parser error repair — 2026-11-30
- [x] Fix the malformed comma after the final `linear-gradient(...)` in `globals.css` line 2067; terminate the `background-image` declaration with a semicolon.
- [x] Confirm the corrected source around the reported location; no visual values or non-background styles changed.
- [ ] Verify corrected commit through GitHub Actions frontend build and full workflow.
- No PR or merge.


## P6-011 — Modern depth and directional texture refinement — 2026-11-30
- [x] Feather Hero title texture on all edges with theme-colored fade and no hard panel boundary.
- [x] Replace repeated Header/Footer patterns with opposite-side asymmetric, non-tiled directional sweeps.
- [x] Establish Approach's rear image, middle animated texture plane, and foreground copy with reduced-motion fallback.
- [x] Refresh Default texture with subtle angular glass planes and diagonal cuts; preserve no-dot rule.
- [x] Update visual test scenarios; verify modules are background/texture scoped.
- [ ] Frontend build/CI and browser visual review pending.
- No PR or merge.


## P6-012 — Modern monochrome and seamless texture refinement — 2026-11-30
- [x] Redesign Final CTA as an achromatic graphite/smoke/silver polygon texture; remove blue and theme-colored tint, including the dark-theme override.
- [x] Refine Header and Footer with more modern, asymmetric glass-ribbon/faceted textures weighted toward opposite sides; preserve the overlays on public theme surfaces.
- [x] Make Default's geometric background continuous across adjacent sections with fixed-coordinate texture planes and soft vertical fades to avoid visible section seams.
- [x] Set Approach's rear image to very slow drift, middle texture to medium-speed motion, and foreground text to natural document scroll; retain image → texture → text stacking.
- [x] Add reduced-motion fallback and update owner visual test scenarios.
- [ ] Frontend build/CI and owner browser visual verification pending.
- Source-level CSS review only; no API, OrchardCore content, data contract, layout dimensions, or business logic changed. No PR or merge.


## P6-013 — Default/Footer removal, neutral Final CTA, and scroll-linked Approach parallax — In Progress
- [ ] Remove decorative texture from Default surfaces and Footer while preserving their existing base colors, content, and layout.
- [ ] Replace Final CTA styling with a softly blended neutral gradient and a new achromatic geometric texture using only grayscale light/shadow; eliminate blue/teal/theme-colored facets.
- [ ] Implement true scroll-position-linked parallax: rear image at low movement ratio, middle texture at medium ratio, and foreground copy in normal flow with no independent transform.
- [ ] Keep both moving layers static under prefers-reduced-motion and avoid layout shifts or horizontal overflow.
- [ ] Update test scenarios and perform source audit; inspect CI status. Browser verification remains pending unless performed with evidence.
- Scope is frontend presentation only; no API, OrchardCore, CMS content, localization, or business logic changes. No PR or merge.


### P6-013 — Implementation checkpoint — 2026-12-01
- [x] Remove Default decorative texture imports and disable remaining legacy generic-section pseudo-textures; preserve section surface colors and layout.
- [x] Remove Footer texture rules/import while preserving the independent Header texture and existing Footer theme surface.
- [x] Replace Final CTA color accents with a blended graphite/smoke gradient and achromatic grayscale geometric planes; retain readable CTA content.
- [x] Implement true scroll-linked Approach parallax: rear image at 12%, middle texture at 42%, foreground copy in natural flow; clamp offsets and honor reduced-motion, including live preference changes.
- [x] Add P6-013 regression scenarios for texture removal, neutral CTA, scroll direction/rates, stationary-page behavior, and reduced motion.
- [ ] Frontend typecheck/build and GitHub Actions verification.
- [ ] Owner browser verification across themes, RTL/LTR, and responsive widths; source review only so far.
- No API, OrchardCore, CMS content, localization, or business logic changes. No PR or merge.


## P6-015 — CSS background consolidation and full-viewport Approach navigation — In Progress
- [ ] Audit and consolidate duplicate/obsolete background and gradient rules; retain intentional theme surfaces and component states.
- [ ] Remove Approach decorative/background effects; retain photographic parallax only and change multiplier to 0.8.
- [ ] Make Approach 100svh/100vh responsive and hide scrollbar chrome without disabling scroll input or navigation.
- [ ] Validate section navigation, CMS section order, header/menu, touch/keyboard access, reduced motion, and responsive layouts.
- [ ] Update regression scenarios; inspect frontend build/CI. Browser visual verification pending unless evidenced.
- No backend/API/OrchardCore/data-contract changes. No PR or merge.

## P6-014 — Persian dates, editorial pagination, storefront redesign, and texture cleanup — In Progress
- [ ] Add shared Jalali date formatting and apply it to every visible frontend date (editorial lists/details, homepage news/events, profile order/history/feedback timestamps).
- [ ] Reduce News/Events editorial hero height substantially.
- [ ] Preserve News/Events API order; show sequential record numbers derived from array position; paginate at six items per page with working previous/next/page controls.
- [ ] Modernize product cards consistently on homepage and catalog, with responsive imagery, clearer hierarchy, and accessible navigation.
- [ ] Replace product details modal with a dedicated product detail route in an ecommerce-style layout (gallery/image, specifications, FAQ, and order action), reusing current API and cart.
- [ ] Remove all decorative texture layers from Approach and Final CTA; retain only a restrained scroll-linked background-image depth effect that does not move the copy.
- [ ] Update regression scenarios; source audit, TypeScript/build CI, and browser visual verification.
- No OrchardCore content/API/data-contract changes. No PR or merge.

### P6-014 — Implementation checkpoint — 2026-12-01
- [x] Add shared Jalali date formatting and apply it to homepage/editorial/profile/management date displays.
- [x] Reduce News/Events editorial hero height.
- [x] Preserve News/Events API order; show sequential record numbers derived from array position; paginate at six items per page.
- [x] Modernize product cards consistently on homepage and catalog, with responsive imagery, clearer hierarchy, and accessible navigation.
- [x] Replace product details modal with a dedicated ecommerce-style static detail route at /products/detail/?id=..., using the existing product API and cart.
- [x] Remove decorative texture layers from Approach and Final CTA; retain only a restrained scroll-linked background-image depth effect with copy in natural flow.
- [x] Update regression scenarios and source-audit key implementation conditions.
- [x] TypeScript validation passed on CI run 46613492139.
- [x] TypeScript validation and static frontend build passed on CI run 46613492139.
- [ ] Remaining .NET build/publish/migration workflow steps; CI run 46613492139 still in progress.
- [ ] Owner browser verification across product links, pagination, Jalali date displays, themes, RTL/LTR, and responsive widths.
- No OrchardCore content/API/data-contract changes. No PR or merge.
### P6-015 — Implementation checkpoint — 2026-12-01
- [x] Remove superseded duplicate generic-section, Approach, and CTA background/texture declarations; preserve independent theme surfaces, Hero, and Header treatments.
- [x] Remove Approach decorative shade/texture effects; retain the CMS-selected photo as the sole background plane.
- [x] Increase the parallax image multiplier to 0.8; foreground copy remains in normal flow and reduced-motion freezes the image.
- [x] Set Approach to 100svh/100vh and hide homepage scrollbar chrome without disabling native wheel/touch/keyboard scrolling or existing navigation.
- [x] Add P6-015 regression scenarios for section order, navigation, responsive, RTL/LTR, and reduced motion.
- [ ] GitHub Actions frontend/full workflow verification; browser visual verification across viewports and themes remains pending.
- Source checks passed: requested multiplier and 100svh present, shade markup removed, obsolete texture blocks removed, CSS braces balanced. No local browser/build execution performed.
- No backend/API/OrchardCore/data-contract changes. No PR or merge.

## P6-016 — Fixed Approach image and stacked sticky homepage sections — In Progress
- [ ] Remove Approach parallax listener and transform; keep the image stationary.
- [ ] Implement viewport-height sticky section layers with later sections covering earlier ones.
- [ ] Preserve access to long content, keyboard/touch/wheel navigation, anchors, section rail, header, and footer.
- [ ] Validate mobile and reduced-motion behavior; update regression scenarios and inspect CI.
- No backend/API/OrchardCore/data-contract changes. No PR or merge.

### P6-016 — Implementation checkpoint — 2026-12-01
- [x] Remove Approach parallax listener and transform; keep the image stationary.
- [x] Implement viewport-height sticky section layers with later sections covering earlier ones in CMS order.
- [x] Keep long content reachable in each section's scroll surface; preserve native scroll chaining without mandatory snap/scroll lock.
- [x] Preserve header/menu, anchors, section rail, Hero next-section, back-to-top, and footer placement.
- [x] Add P6-016 regression scenarios for section stack, long content, navigation, responsive, RTL/LTR, and reduced motion.
- [ ] GitHub Actions frontend/full workflow verification and browser visual verification.
- Source audit passed: no Approach parallax listener/formula remains; image transform disabled; section z-index follows CMS array order. No local browser/build execution performed.
- No backend/API/OrchardCore/data-contract changes. No PR or merge.


## P6-017 — Scroll navigation, scroll-driven Hero slides, section handoff, and Footer layer — In Progress
- [x] Fix section-rail and anchor navigation for both earlier and later sections; use natural document positions, not nested section scrollers.
- [x] Preserve safe root clipping (overflow:clip) and remove nested section overflow containers that hijacked navigation.
- [x] Replace Hero autoplay with wheel/trackpad-controlled animated slides and a two-step final-slide exit threshold; add a subtle incoming-layer shadow.
- [x] Add an 8svh section handoff interval while preserving natural document scrolling for long content.
- [x] Keep the Approach image stationary behind its pinned section layer and foreground content.
- [x] Make Footer a full-viewport sticky layer after the final CMS section, with a top shadow and natural scrolling for long content.
- [x] Preserve responsive RTL/LTR, reduced-motion, header/menu, section rail, back-to-top, and existing CMS content/routes in source.
- [x] Repair the Markdown regression-scenarios file and add P6-017 navigation, Hero, Approach, Footer, responsive, and accessibility checks.
- [x] Source audit and TypeScript validation passed (GitHub Actions run 46625911710).
- [x] Static frontend build and full .NET CI workflow passed (run 46625911710).
- [ ] Browser visual verification remains pending.
- Source review only for visual/interaction behavior; no browser/device test is claimed.
- No backend/API/OrchardCore/data-contract changes. No PR or merge.


## P6-018 — Reliable navigation, normal-flow sections, randomized reveals, and statistic counters — In Progress
- [x] Move section rail/back-to-top outside the main content stacking context and raise their z-index.
- [x] Navigate using cumulative section layout heights; back-to-top targets document scrollY=0. Header/footer anchors use the same navigation.
- [x] Keep only the Hero child sticky inside a bounded 108svh first-section wrapper; all other CMS sections use normal document flow.
- [x] Preserve Approach fixed background while its foreground moves naturally with document scrolling.
- [x] Add five randomized reveal models for non-Hero/non-Approach content, with stagger and reduced-motion support.
- [x] Animate numeric statistics using active-culture formatting and preserve suffix/unit; keep About experience counter.
- [x] Add P6-018 regression scenarios and pass source audit.
- [x] TypeScript validation, static frontend build, and full .NET CI passed on run 46629537586 for the implementation before the final bounded Hero-stage CSS refinement.
- [ ] Re-run CI for the final Hero-stage CSS; browser visual verification remains pending.
- No backend/API/OrchardCore/data-contract changes. No PR or merge.


## P6-019 — GSAP ScrollTrigger cinematic homepage — In Progress

- [x] Add GSAP and register ScrollTrigger in the homepage client.
- [x] Replace custom Hero wheel handling with a pinned, scrubbed, snap-driven slide timeline.
- [x] Replace circular/orbit Products UI with full-viewport CMS product scenes, cinematic image treatment, product-group kinetic arc motif, CMS details, product detail links, and existing cart actions.
- [x] Replace framed Gallery UI with full-viewport CMS image scenes, scrubbed mask/zoom transitions, numbered synchronized thumbnails, step navigation, and retained fullscreen lightbox.
- [x] Move standard homepage reveal effects, counters, and active-section tracking to ScrollTrigger; remove the previous IntersectionObserver and native sequence-index polling.
- [x] Preserve normal document scrolling, server-provided CMS order/media/IDs, RTL/LTR, responsive layout, and reduced-motion accessibility (normal-flow scenes, no forced pin/snap).
- [x] Source audit passed for GSAP registration, Pin+Scrub+Snap configuration, full-screen scene structure, removal of wheel interception/orbit selector/manual sequence polling, preserved product/cart/detail/gallery/lightbox behavior, reduced motion, RTL/LTR, and balanced CSS.
- [ ] TypeScript validation and frontend production build.
- [ ] Browser visual verification for desktop/mobile, RTL/LTR, Hero handoff, product scenes, gallery masks/thumbnails, and reduced-motion.
- CI not triggered: .github/workflows/mywebapp.yml push branches currently exclude phase-6/immersive-sections; no PR was created.
- Superseded by P6-022: homepage pin/snap sequences were removed in favor of natural document scrolling and mask-only Products/Gallery scrub.
- No backend/API/OrchardCore content/schema/localization/data-contract changes. No PR or merge.


### P6-019 snap typing correction — 2026-12-02
- [x] Replace the one-item sequence `snap: false` branch with `snap: undefined`; this matches GSAP ScrollTrigger's optional snap type while keeping snap disabled when only one scene exists.
- [ ] Re-run `npm run typecheck` and `npm run build` in the owner's checkout; remote source editing does not execute the frontend build.


## P6-020 — Gallery snap pacing, product collection completeness, and static gallery counter — In Progress
- [x] Prefer the homepage API's server-provided `products` collection for ProductShowcaseSection when populated, preserving server order and original product IDs; retain section item fallback.
- [x] Bound Gallery snap targets to at most one image step from the last settled image; disable snap inertia and keep reverse scrolling symmetrical.
- [x] Restrict Gallery scrub animation to image clip-path/scale only; keep scene wrappers and fixed heading static.
- [x] Remove repeated lower gallery title; add a static stage-level image counter that updates without entering the image transition timeline.
- [x] Preserve thumbnail/previous-next navigation, lightbox, product detail/cart actions, CMS media mapping, RTL/LTR, and reduced-motion behavior in source.
- [ ] TypeScript validation and frontend production build.
- [ ] Browser verification: rapid wheel/trackpad gestures, two-product display, static counter, image-only transitions, thumbnail jumps, reverse scroll, mobile and reduced-motion.
- No backend/API/OrchardCore/data-contract changes. No PR or merge.


## P6-021 — Navigation, homepage product picker, and Gallery media recovery — In Progress
- [x] Replace raw section-height accumulation in homepage section-rail/CTA navigation with live target coordinates that include ScrollTrigger pin spacing.
- [x] Apply the same pin-aware target calculation to header/footer hash navigation in SiteChrome.
- [x] Normalize supported Orchard Gallery MediaField path/url shapes, filter empty media values, and add image load/error handling with an explicit fallback instead of a silent black frame.
- [x] Audit homepage and catalog product APIs. Homepage uses selected ContentPicker IDs and shared culture resolution; catalog independently returns published products. Confirm the configured picker supports multiple products.
- [x] Correct server-side homepage picker resolution: active culture, then default culture in the same LocalizationSet, then the exact selected published source item as fallback for ProductShowcaseSection.Products and product Specifications. Preserve picker order and de-duplicate resolved IDs; other picker types keep strict behavior.
- [ ] Run frontend TypeScript validation, production build, and browser checks for menu, section rail, Hero dots, Gallery images, RTL/LTR, and reduced motion.
- No PR or merge.

- [ ] Run .NET build/CI and verify /api/site/home against two selected products in Orchard (including one without a localization sibling); verify culture preference and picker order.


### P6-021 server compile correction — 2026-12-02
- [x] Replace the incompatible `.Select(Find)` method group with `.Select(id => Find(id))` after adding the optional fallback parameter; preserve strict fallback behavior for About ContentBlocks.
- [x] Source audit confirms no remaining `.Select(Find)` method-group usages in the endpoint.
- [ ] Re-run the .NET Server build and verify the endpoint against live Orchard picker data; not run by this correction.



## P6-022 — Natural document scrolling and cinematic mask reveals — In Progress
- [x] Remove Hero pin/snap and all homepage ScrollTrigger pin/snap behavior; Hero dots now select slides without changing page scroll.
- [x] Remove global ScrollTrigger reveal/counter animations and retain only active-section tracking independent of animation.
- [x] Keep Products/Gallery in normal document flow with one CSS sticky viewport stage; section height accounts for each scene and mobile.
- [x] Products reveal each next full-screen scene from a small irregular side-edge polygon; no zoom, fade, opacity, or translation animation.
- [x] Gallery reveals each next scene with a top-left-to-bottom-right diagonal corner wipe; no image zoom, fade, opacity, or translation animation.
- [x] ScrollTriggers are scrub-only for Products/Gallery: no pin, pin spacing, snap, or wheel interception.
- [x] Product/Gallery navigation uses document coordinates; Hero dots select a slide directly; active section uses IntersectionObserver only for navigation state.
- [x] Fix Gallery source mismatch by rendering the normalized Orchard MediaField paths rather than reading only Images.Paths; add an empty state and retain failed-image diagnostics.
- [ ] Run frontend TypeScript validation and production build.
- [ ] Browser verification: header/menu, section rail, back-to-top, Hero dots, direct product/gallery navigation, reverse mask motion, image loading, mobile, RTL/LTR, and reduced motion.
- No PR or merge.


## P6-023 — Section seams, varied cinematic masks, vertical product gauge, and scroll-driven Hero — In Progress

- [x] Add a subtle layered shadow and fading seam between homepage section shells; do not introduce dot-grid, halftone, or point textures.
- [x] Restore Hero slide progression from document scroll using a bounded sticky viewport and Hero-only GSAP scrub/directional snap; retain direct dot navigation and natural handoff after the final slide.
- [x] Rotate Products and Gallery reveals among center-origin circle, diagonal polygon, and side/edge wipe masks; keep masks reversible and avoid image zoom/fade.
- [x] Replace the horizontal product arc with a vertical curved gauge, progress stroke, selectable product markers, and a centered live product-group label/index.
- [x] Add bounded one-scene directional snap for Products/Gallery; direct product/gallery navigation can still select non-adjacent scenes.
- [x] Add one proximity snap point at ordinary section starts; exclude Hero and cinematic sequences from competing shell-level snap points.
- [x] Preserve CMS order, IDs, media, product details/cart, Gallery lightbox, RTL/LTR, and reduced-motion behavior in source.
- [x] Source audit passed for Hero timeline/dots, no wheel interception or pin, varied reversible masks, bounded snap, vertical gauge, section seams, CSS brace balance, and reduced-motion overrides.
- [ ] Frontend TypeScript validation and Next.js production build.
- [ ] Browser verification: Hero scroll/dots/final handoff, one/two pause behavior, section shadows, all mask directions and reverse scroll, vertical gauge label/progress/markers, mobile, RTL/LTR, and reduced motion.
- CI not triggered: the active branch is excluded from workflow push triggers and the available connector has no workflow-dispatch action.
- No PR or merge.


## P6-024 — Hero scroll runway, direct scrub, and navigation cleanup — In Progress

- [x] Align Hero slide-dot navigation with live ScrollTrigger start/end coordinates.
- [x] Shorten Hero slide dwell to 72svh per transition while retaining a fixed 100svh sticky Hero stage; match the shell runway and ScrollTrigger end.
- [x] Expand center-origin circle masks to 150% to cover viewport corners across Hero, Products, and Gallery.
- [x] Remove numeric scrub smoothing from Hero, Products, and Gallery; use direct scrub and shorter snap settling.
- [x] Remove the next-section arrow button and obsolete adjacent-section variables.
- [x] Preserve reduced-motion layout by releasing the sticky Hero stage and reducing the shell to one viewport.
- [x] Source audit passed for trigger-coordinate navigation, matched runway, masks, direct scrub, arrow removal, and CSS balance.
- [ ] Frontend TypeScript validation and Next.js production build.
- [ ] Browser verification: Hero height and dot targets, no blank viewport after slides, smooth product/gallery mask tracking, arrow absence, mobile, RTL/LTR, and reduced motion.
- CI not triggered; browser/build checks remain pending.
- No PR or merge.


## P6-025 — Hero height/runway and Products/Gallery scrub latency — In Progress
- [ ] Reduce Hero's per-slide scroll runway while keeping the visible stage fixed at 100svh; align CSS runway and ScrollTrigger end using the same viewport measurement.
- [ ] Remove Products/Gallery ScrollTrigger snap settling so mask progress follows scroll directly and uniformly without post-scroll catch-up.
- [ ] Keep Hero slide navigation mapped to the exact trigger range; ensure no blank/white tail and no shell-level snap competition.
- [ ] Keep the first-to-second-section arrow removed.
- [ ] Update regression scenarios and source-audit the relevant selectors/timelines.
- [ ] Run frontend TypeScript/build and browser verification; mark pending until actually run.
- No PR or merge.


## P6-025 — Hero height/runway and Products/Gallery scrub latency — Implemented in source
- [x] Reduce Hero per-slide scroll runway to 42svh while keeping the visible stage fixed at 100svh; align shell runway and ScrollTrigger end to the same 42% step.
- [x] Remove Products/Gallery ScrollTrigger snap settling so mask progress follows scroll directly without post-scroll catch-up.
- [x] Keep Hero slide navigation mapped to the exact trigger range; add a 14svh final-slide dwell after trigger end so the last dot does not land on the sticky release boundary; exclude Hero from shell-level proximity snap and retain natural final handoff.
- [x] Keep the first-to-second-section arrow removed.
- [x] Update regression scenarios and source-audit relevant timelines/selectors.
- [ ] Run frontend TypeScript/build and browser verification; not run in this environment.
- No PR or merge.


## P6-026 — Discrete scroll transitions and single-viewport Hero — In Progress
- [ ] Hero shell and visible stage are exactly one viewport; remove extra slide runway and scrub/snap ScrollTrigger.
- [ ] Hero wheel/touch/keyboard changes one slide per gesture with fixed-duration mask animation; first/last boundaries hand off to normal page scroll.
- [ ] Products/Gallery change one item per gesture; mask animation runs independently of scroll distance and does not scrub.
- [ ] Support reverse gestures and direct dot/thumbnail/product navigation.
- [ ] Update regression scenarios and work log.
- [ ] Run frontend TypeScript/build and browser verification; report honestly.
- No PR or merge.


## P6-026 — Discrete scroll transitions and single-viewport Hero — Implemented in source
- [x] Hero shell and visible stage are exactly one viewport; remove extra slide runway and scrub/snap ScrollTrigger.
- [x] Hero wheel changes one slide per gesture with fixed-duration mask animation; first/last boundaries hand off to normal page scroll.
- [x] Products/Gallery change one item per wheel gesture; mask animation runs independently of scroll distance.
- [x] Support reverse wheel and touch gestures plus direct dot/thumbnail/product navigation.
- [x] Keep reduced-motion navigation discrete while disabling geometric reveals and hiding inactive scenes.
- [x] Update regression scenarios and work log.
- [ ] Run frontend TypeScript/build and browser verification; not run in this environment.
- No PR or merge.


## P6-027 — Homepage scroll architecture audit and navigation regression record — Audit only

- [x] Re-audit current branch HEAD and record the actual current implementation: P6-026 has removed ScrollTrigger from the homepage and uses local Wheel/Touch handlers.
- [x] Record Hero header-pointer event bypass risk.
- [x] Record throttle-before-boundary-check risk for Hero and sequence stages.
- [x] Record competing CSS CMS-effect and GSAP mask animation ownership.
- [x] Record accumulated/overlapping scroll CSS from P6-019 through P6-026.
- [x] Record coupling between Product/Gallery scene state and programmatic document scroll.
- [x] Keep this audit documentation-only; no application source changed.
- [ ] Browser reproduction, frontend TypeScript validation, and production build remain pending.
- Next design decision: define one site-wide ScrollTrigger coordinator with a single source of truth for active section/scene, and route all four navigation surfaces (header menu, vertical section rail, Hero dots, Product selector) through shared navigation APIs.
- No PR or merge.


## P6-028 — Unified ScrollTrigger architecture and stylesheet consolidation — Implemented in source
- [x] Reformat and centralize homepage scroll/navigation logic; remove independent wheel/touch interception and manually calculated per-scene scroll offsets.
- [x] Hero uses a pinned ScrollTrigger timeline with scrub, directional snap, and a label for each slide.
- [x] Products uses a pinned ScrollTrigger timeline with scrub, directional snap, and a label for each product.
- [x] Gallery uses a pinned ScrollTrigger timeline with scrub, directional snap, and a label for each image.
- [x] Route header/footer anchor links, vertical section rail, Hero dots, Product selector, and Gallery thumbnails/arrows through the same navigation coordinator and actual timeline labels.
- [x] Keep all other sections in natural flow; use ScrollTrigger for section state, reveals, Approach parallax, and statistic counters.
- [x] Consolidate accumulated P6-019–P6-026 cinema CSS; remove obsolete orbit, sticky-Hero, runway, scrub/snap override, and duplicate reduced-motion rules.
- [x] Preserve existing API calls, Orchard content contracts, culture resolution, gallery media handling, and order cart behavior.
- [ ] Run frontend TypeScript validation and Next.js production build.
- [ ] Browser-test desktop/mobile, RTL/LTR, keyboard, touch, trackpad, reduced motion, CMS slide/product/image counts, direct navigation, reverse scrolling, and pin-boundary handoff.
- TypeScript/production build and browser verification remain pending. The current CI push filter excludes `phase-6/immersive-sections`; the visible run is from the pre-P6-028 commit, not this implementation. Static source audit only. No PR or merge.


### P6-028 hotfix — duplicate navigation declaration — Fixed in source
- [x] Remove duplicate `jumpToSequence`, `jumpToHeroSlide`, and `selectGalleryImage` declarations causing Next.js/Webpack module parse failure.
- [x] Static audit confirms exactly one declaration for each navigation helper and no duplicate top-level const declarations.
- [ ] Re-run frontend TypeScript validation and production build; runtime/browser validation remains pending.


## P6-029 — Pinned sequence geometry and inactive-scene accessibility
- [x] Remove the sequence-count-based minimum height from the high-specificity Products/Gallery rules; each pinned scene target is exactly one viewport and ScrollTrigger pin spacing supplies the additional sequence runway.
- [x] Reset height, min-height, max-height, and overflow in reduced-motion mode so all scenes remain in normal flow and visible.
- [x] Synchronize `aria-hidden` and native `inert` on inactive Product/Gallery scenes; disable neither when reduced-motion mode presents all scenes as a readable stack.
- [x] Rebuild the ScrollTrigger coordinator when the reduced-motion preference changes at runtime.
- [x] Add regression coverage for one/multiple scenes, reduced motion, and keyboard focus.
- [x] TypeScript validation and Next.js production build via GitHub Actions.
- [x] Full CI run #46859313883 passed: frontend typecheck/build, .NET restore/build/publish, EF idempotent migration script, and publish-output verification.
- [ ] Browser verification for pin spacing, boundary handoff, keyboard focus, RTL/LTR, mobile, and reduced-motion.
- No PR or merge.


## P6-030 — Reversible cinema transitions and deterministic direct navigation
- [x] Replace permanent ascending scene z-index values with timeline-owned stacking changes that reverse with the playhead.
- [x] Replace Hero's degenerate center polygon/alternating masks with a deterministic direction-aware edge wipe.
- [x] Give Products and Gallery valid, distinct reveal masks (side-origin radial reveal for Products; upper-corner radial/diagonal reveal for Gallery).
- [x] Make Hero dots, Product stops, Gallery thumbnails/arrows land on the exact scene label; cancel an active snap tween and avoid competing smooth-scroll interpolation.
- [x] Add regression scenarios for forward/reverse layering, adjacent/non-adjacent direct selection, and no skipped thumbnails.
- [x] TypeScript validation and Next.js production build via GitHub Actions (run #46863654731 passed).
- [ ] Real-browser visual testing of Hero, Product/Gallery forward and reverse transitions, direct thumbnail selection, and pin-boundary handoff.
- [x] Full CI run #46863654731 passed: frontend typecheck/build, .NET restore/build/publish, EF idempotent migration script, and publish-output verification.
- Browser verification is not claimed until performed. No PR or merge.


## P6-031 — Localized homepage display settings and cinema behavior corrections
- [x] Add `HomePageDisplaySettings` Content Part and Content Type with ordered `Sections` and multi-select `DisabledSections` Content Picker fields restricted to supported homepage section types.
- [x] Add a separate importable recipe with one localized settings item for each supported culture (`fa-IR`, `en-US`, `ar-SA`); all 14 existing sections are enabled in their current order.
- [x] Resolve display settings by request culture in `/api/site/home`; fall back to default-culture settings, then legacy `HomePage.Sections` if no settings are installed. Preserve order and filter disabled sections after culture resolution.
- [x] Prevent Header compact-mode changes while the Hero is active/pinned; hand off active section state after Hero exit.
- [x] Remove competing CMS/CSS effect classes from Hero slide scenes and make GSAP the single owner of Hero background transitions.
- [x] Change Product radial reveal origins to exact alternating inline edges.
- [x] Add a full-viewport initial hold to Products and Gallery before the first transition; adjust timeline end, labels, and active index mapping.
- [x] Run frontend TypeScript validation and Next.js production build.
- [x] Run .NET restore/build/publish and recipe validation via CI (run #47082203442 passed all steps).
- [ ] Browser-test per-culture ordering/disable behavior, Hero dots and header stability, Product/Gallery first-scene hold, reverse transitions, and direct navigation. Not Run in this session; no browser automation/session was available.
- No PR or merge.


### P6-031 verification record
- Final commit `e73e08996b0fcc186ce3db449fbff108e9b9b19e`; full GitHub Actions run [#47082203442](https://github.com/shojaeenia/Orchard/actions/runs/47082203442) passed recipe validation, TypeScript, Next.js production build, .NET restore/build/publish, EF idempotent migration script, and publish-output verification.
- Clean-install recipe order: content/settings definitions, existing fa test-data recipe, then `MyWebAppHomepageDisplaySettings.recipe.json`.
- Browser/visual/device testing and live Orchard recipe import remain Not Run.
- No PR or merge.


## P6-032 — Full-viewport homepage sections with preserved scroll behavior
- [x] Apply `min-height: 100vh` with `100svh` enhancement to every homepage section shell.
- [x] Apply the same minimum viewport height to normal-flow section content; allow long content to expand naturally without clipping.
- [x] Keep Hero, Products, and Gallery pinned targets at exactly one viewport so GSAP ScrollTrigger `pinSpacing` remains the only extra sequence runway.
- [x] Preserve Approach parallax clipping/background, normal section active-state triggers, reveal/counter effects, and header/rail/back-to-top navigation.
- [x] Preserve reduced-motion sequence stacking by not adding a later high-specificity fixed-height override to Products/Gallery.
- [x] Static CSS/ScrollTrigger assertions: 10/10 passed, including reduced-motion sequence release and parallax clipping.
- [ ] GitHub Actions TypeScript/Next.js/.NET workflow is running; real-browser visual/device verification is not available in this session.
- No PR or merge.


## P6-033 — Clean surfaces, shell navigation, direct scene selection, and Orchard background fields
- [x] Remove decorative homepage texture imports from Slides/Approach/Final Section; retain Header texture only; disable Footer texture.
- [x] Remove decorative section/footer gradients and replace essential media overlays with flat colors; preserve actual content imagery/video.
- [x] Make every normal homepage shell/content fill at least `100vh` (`100svh` enhancement) and grow naturally when content exceeds the viewport; keep Hero/Products/Gallery pinned targets exact viewport; Footer at least one viewport.
- [x] Drive side-rail active state from `.home-section-shell` bounds and route rail clicks through the shared coordinator to the shell start/first pinned label.
- [x] Direct Hero/Product/Gallery scene navigation resolves exact timeline labels and kills pending snap tweens before moving; normal wheel/trackpad snap remains enabled.
- [x] Add shared OrchardCore `SectionBackground` part to all 14 homepage section Content Types: one image-only MediaField and one multiline gradient TextField.
- [x] Expose the shared background fields in `/api/site/home` while preserving existing section fields; validate gradient function allowlist before applying CSS.
- [x] Extend recipe validator for the shared part, field settings, and all 14 attachments.
- [x] Corrected structural source assertions: **16/16 passed**.
- [x] GitHub Actions run #47761207278 passed recipe validation, TypeScript, Next.js production build, .NET restore/build/publish, EF idempotent migration script, and publish-output verification.
- [ ] Real-browser visual/device tests and live Orchard media upload verification remain pending.
- No PR or merge.


## P6-034 — Homepage navigation repair and Hero/Product matte removal
- [x] Cancel pending snap tweens across active ScrollTriggers before direct section or scene navigation; retain normal wheel/trackpad scrub and snap behavior.
- [x] Resolve Hero/Product/Gallery destinations through ScrollTrigger's `labelToScroll` mapping, which respects refreshed pin geometry and initial holds; retain a bounded timeline-range fallback.
- [x] Make normal section-rail navigation jump to the exact top of its `.home-section-shell`, avoiding smooth-scroll/snap competition; update active state immediately.
- [x] Make single-scene and reduced-motion sequence controls navigate to their containing shell and update the requested scene state.
- [x] Remove Hero slide/video dimming pseudo-layers and the translucent Hero content panel across desktop and mobile.
- [x] Remove Product backdrop matte and hide the Product shade layer; preserve media and the no-image placeholder.
- [x] Static source assertions: 12/12 passed.
- [x] GitHub Actions run #47766700752 passed recipe validation, TypeScript, Next.js static production build, .NET restore/build/publish, EF idempotent migration-script generation, and publish-output verification.
- [ ] Browser-test every section-rail item, Hero dots, Product stops, Gallery thumbnails/arrows, reverse scrolling, pin handoffs, RTL/LTR, mobile, and reduced motion. Not Run until an actual browser is available.
- No PR or merge.


## P6-035 — Guard ScrollTrigger snap tween cancellation
- [x] Treat the return value of `ScrollTrigger.getTween(true)` as unknown; call `kill()` only after verifying the value is an object with a callable `kill` member.
- [x] Remove the unnecessary unguarded `getTween()?.progress(1)` call after direct navigation.
- [x] Preserve label-to-scroll mapping, cross-trigger snap cancellation, and immediate direct navigation.
- [ ] Run frontend and full CI; browser interaction test remains pending until an actual browser is available.
- No PR or merge.


## P6-036 — Unified Umbraco-inspired Nav Header
- [ ] Replace the separate top utility strip and primary nav with one unified sticky Nav Header.
- [ ] Add grouped multi-column mega menu using existing OrchardCore header menu entries only; preserve every existing destination and target.
- [ ] Add header search over existing navigation labels/URLs and a clear no-results state.
- [ ] Keep brand, culture/theme controls, social/contact access, account/orders actions, and CTA reachable without duplicating header bars.
- [ ] Add compact-on-scroll, keyboard/focus support, outside-click/Escape dismissal, and responsive mobile accordion/menu behavior.
- [ ] Verify RTL/LTR, homepage overlay, non-home routes, and existing anchor navigation through source checks and CI; browser checks remain pending until run in a browser.
- No PR or merge.

### P6-036 implementation checkpoint
- [x] Unified header replaces separate top strip and primary navigation.
- [x] OrchardCore header menu entries and their original URLs/targets remain the source of all navigation links.
- [x] Grouped mega menu, menu search, no-results state, Escape/outside-click dismissal, and contact CTA implemented.
- [x] Compact-on-scroll, mobile menu, mobile account/orders/CTA, culture/theme controls, focus-visible and reduced-motion styles implemented.
- [x] Static source assertions: 12/12 passed.
- [ ] Full CI pending; browser/device visual and interaction checks remain Not Run.
- No PR or merge.


## P6-037 — Umbraco header fidelity correction
- [x] Remove the separate utility/top bar and all navigation search state, controls, fields, and empty states.
- [x] Replace the invented search-led mega-menu trigger with a restrained single-row navigation using only the existing OrchardCore header menu entries and original destinations.
- [x] Move theme and culture selectors into the main desktop navigation row and the responsive mobile menu.
- [x] Make the homepage header transparent over the Hero and switch to a lightly blurred, solid surface on scroll; preserve the pinned-Hero expanded state and existing sticky footprint.
- [x] Keep CTA, brand, route/account links, homepage anchor navigation, RTL/LTR, Escape/outside-click dismissal, and reduced-motion behavior.
- [x] Static source assertions: 13/13 passed.
- [ ] TypeScript, Next.js production build, and full CI.
- [ ] Real-browser visual/interaction review of transparency, sticky transition, dropdown/mobile panel, RTL/LTR, and theme/culture controls.
- No PR or merge.


## P6-038 — Animated floating capsule to full-bleed header
- [x] Initial homepage header is inset from both sides, offset 16px from the top, capsule-shaped with fully rounded ends, and uses a transparent glass background.
- [x] Header wrapper remains sticky and stationary while Hero slides scrub/pin; Hero `activeSection=home` or `heroPinned=true` keeps the floating state.
- [x] When the Hero exits and the next section becomes active, transition the header to top-edge, full-width, square-corner state; reverse the same transition when returning to Hero.
- [x] Animate top offset, width, height, capsule radius, background and shadow with matching easing in both directions.
- [x] Fix overlap by explicit non-overlapping flex sizing, constrained logo text and controls, and move desktop nav/theme/culture into mobile panel at tablet breakpoint.
- [x] Preserve CMS links, CTA, theme/culture controls, no-search/no-top-strip requirement, and reduced-motion behavior.
- [x] Static source assertions: 17/17 passed.
- [ ] TypeScript, Next.js production build, and full CI.
- [ ] Browser visual verification of the pill geometry, transparent background, Hero pin stability, full-bleed transition, reverse transition, and responsive overflow.
- No PR or merge.


## P6-039 — Approved quality and maintainability program
- [x] Add Playwright desktop Chromium and mobile Chromium-emulation infrastructure, a static-export test server, and homepage smoke coverage. Baseline CI #50991953079 passed end-to-end.
- [x] Split global CSS into ordered foundation, themes, editorial, and homepage modules with byte-for-byte rule-body preservation. Repeated-selector merging is deferred pending visual/cascade parity.
- [x] Extract homepage CMS view-model types and pure content/background helpers to Frontend/lib. [ ] Further decompose ScrollTrigger lifecycle and section renderers; keep app/page.tsx as orchestration until interaction regression coverage supports safe extraction.
- [x] Narrow OrchardCore homepage/news/events queries and pre-index LocalizationSet groups. [ ] Live tenant payload parity and before/after database/query benchmarks remain outstanding; no unsafe caching introduced. CI #50994689208 passed.
- [x] Add mocked Playwright coverage for viewport-sized Hero/Products/Gallery visuals and additional GSAP pin-spacer runway. [ ] A real Orchard-backed visual baseline is still required before changing the existing sticky-shell overlap geometry.
- [x] Require matching Origin or Referer scheme+authority for state-changing /api requests; reject missing, malformed, cross-origin and cross-port sources. [ ] Verify production reverse-proxy/TLS behavior and supported external API clients.
- [x] Improve homepage contact form accessible names, autocomplete and live submission status; verify with a mocked CMS Playwright scenario. [ ] Complete keyboard-only and screen-reader manual audit across the real site.
- [x] Add P6-039 status plan and update Work Log, Tracker, and test scenarios per checkpoint.
- Browser visual/interaction verification is only claimed for tests that actually execute. No PR or merge.
- Detailed status and CI evidence: docs/phase-6/P6-039-QUALITY-PLAN.md.


### P6-039 Stage 1 and Stage 2 checkpoint — 2026-12-22
- [x] Playwright desktop Chromium and mobile Chromium-emulation smoke tests executed successfully in CI run [#50991953079](https://github.com/shojaeenia/Orchard/actions/runs/50991953079); header/footer, direction, uncaught client exceptions, and mobile overflow checks passed.
- [ ] Full CI run #50991953079 is still in progress at the .NET restore stage; final pipeline status is not yet known.
- [x] Split the 4,281-line / ~230 KB global stylesheet into ordered foundation, theme, editorial, and homepage modules; keep `globals.css` as the entry point and preserve all original imports.
- [x] Verified the four module files are non-empty and their concatenated contents preserve the original stylesheet body byte-for-byte (229,639 bytes); no declarations, selectors, breakpoints, or cascade order were changed in this extraction.
- [ ] Run a new full CI against the CSS modularization commits; inspect browser smoke results before marking CSS stage complete.
- CSS selector deduplication is deliberately deferred to a separate cascade-aware pass: repeated selectors occur across theme, responsive, and component contexts, so textual merging without computed-style parity would be unsafe.


### P6-039 Stage 3 checkpoint — 2026-12-22
- [x] Extracted homepage CMS view-model types into `app/lib/homepage-types.ts`.
- [x] Extracted pure CMS field/media normalization, safe section-background parsing, and content-type-to-section ID mapping into `app/lib/homepage-content.ts` without changing their implementations.
- [x] Updated `app/page.tsx` to import the extracted modules; removed approximately 3.8 KB of top-level declarations from the page module.
- [ ] TypeScript, static build, and Playwright checks for the decomposition are pending CI.
- [ ] ScrollTrigger lifecycle and section rendering remain in the page orchestration module; their extraction needs explicit lifecycle and browser regression coverage before further movement.


### P6-039 Stage 4 checkpoint — 2026-12-22
- [x] Homepage published-content query is restricted to the 32 Orchard content types used by the homepage, its configured sections, and picker references in the Persian test recipe.
- [x] LocalizationSet membership is indexed once per request; culture resolution now looks up a prebuilt group instead of rescanning every published item for each picker reference.
- [x] News/events list query is restricted to published NewsArticle and Event records; detail query is restricted to the requested published editorial content type.
- [x] UI resource query was already restricted to published SiteResource items; no unbounded content query or unsafe cache was added there.
- [ ] CI and Orchard integration/runtime query behavior must pass before stage completion; no SQL/YesSQL execution plan or production tenant benchmark is available in this repository-only workflow.


### P6-039 Stages 5–7 checkpoint — 2026-12-22
- [x] Added a mocked CMS-backed Playwright scenario for Hero, Products and Gallery to verify visible sequence sections remain viewport-height while GSAP pin spacers reserve additional scroll runway.
- [x] State-changing /api requests now require a valid Origin or Referer whose scheme and full authority (including port) match the request; missing, malformed, cross-origin and cross-port sources are rejected. Read-only requests are unchanged.
- [x] Homepage contact form fields now have accessible names, relevant autocomplete tokens, a named form landmark, and a polite status announcement for submission feedback.
- [ ] CI for the new geometry, accessibility, and request-origin changes is pending. Proxy/TLS termination and real Orchard interactions still need environment-specific verification.


### P6-039 Stages 2–3 continuation — 2026-12-22
- [x] Split global CSS into ordered modules and run a conservative duplicate-rule audit. No adjacent identical blocks were safe to remove; repeated selectors span responsive, theme, and sequence contexts, so cascade-aware merging remains deferred until computed-style visual regression is available.
- [x] Extracted Hero, Services, About, Approach, CTA, News/Events, FAQ, Testimonials, Statistics, Branches and loading-skeleton renderers into `components/homepage/`. Removed the now-unused Lucide namespace import from `app/page.tsx`.
- [x] Added Playwright CMS-mocked section-rendering coverage and visible-button accessible-name assertions. Initial test assertions and Hero prop typing were corrected based on CI feedback.
- [ ] Await final CI for latest branch-head component/test changes; Products/Gallery stateful renderers, ScrollTrigger coordinator, cart, lightbox and contact submission remain in the page pending dedicated interaction tests.


### P6-039 Stage 3 CI checkpoint — 2026-12-22
- [x] Full CI for extracted homepage renderers passed in [run #50996934359](https://github.com/shojaeenia/Orchard/actions/runs/50996934359), including TypeScript, static build, Playwright desktop/mobile, .NET build/publish, EF migration script generation and publish verification.
- [ ] A follow-up test-only change to assert the Branches section heading is running in #50996989232; documentation commit CI is also pending.


### P6-039 Stage 3 — Final regression confirmation — 2026-12-22
- [x] Final mocked CMS renderer/accessibility suite and complete .NET/EF pipeline passed in [run #50996989232](https://github.com/shojaeenia/Orchard/actions/runs/50996989232).
- [x] Status and evidence reconciled in `docs/phase-6/P6-039-QUALITY-PLAN.md`.


### P6-039 Stage 6 — Automated Origin validation — 2026-12-22
- [x] Extracted request-origin validation into a reusable server class and added a dependency-free .NET regression harness with 17 Origin/Referer cases.
- [x] The harness passed in CI run [#50998265167](https://github.com/shojaeenia/Orchard/actions/runs/50998265167). Deployment reverse-proxy/TLS and external-client compatibility checks remain outstanding.

- [x] Final 17-case Origin/Referer test harness and complete CI pipeline passed in [run #50998265167](https://github.com/shojaeenia/Orchard/actions/runs/50998265167), including Playwright, .NET publish, and EF migration script verification.


### P6-039 Stage 3 — Contact renderer checkpoint — 2026-12-22
- [x] Extracted the homepage ContactSection presentation into `components/homepage/HomepageContactSection.tsx`; submission and CAPTCHA orchestration remain in page.tsx.
- [x] TypeScript and desktop/mobile Playwright passed for commit `9ab04179b685cdfcb42e3529d712717e3e05640a`; the complete .NET/EF pipeline is still running in #50998920553.


### P6-039 Stage 3 — Products/Gallery extraction checkpoint — 2026-12-22
- [x] Extracted Products and Gallery presentation into dedicated components; cart, lightbox and GSAP/navigation state remain in page.tsx.
- [x] Added Playwright interaction checks for selecting product and gallery scene 2; both desktop/mobile browser suites passed in [run #50999814100](https://github.com/shojaeenia/Orchard/actions/runs/50999814100).
- [x] `app/page.tsx` reduced from 52,826 to 31,725 bytes (approximately 40% smaller). Final .NET/EF pipeline steps are still running.


### P6-039 Stage 3 — Final renderer extraction CI — 2026-12-22
- [x] Products/Gallery component extraction, scene-navigation interaction tests, same-origin guard unit harness, full .NET publish and EF migration checks all passed in [run #50999814100](https://github.com/shojaeenia/Orchard/actions/runs/50999814100).
- [x] `app/page.tsx` is 31,725 bytes, approximately 40% smaller than its original 52,826-byte size. Remaining coordinator extraction is intentionally deferred until independent GSAP lifecycle tests are added.


### P6-039 Stage 7 — Focus visibility regression — 2026-12-22
- [x] Fixed the contact form focus ring cascade so keyboard focus remains visibly outlined.
- [x] Playwright keyboard-order and focus-visible checks passed on desktop/mobile; full pipeline passed in [run #51002245947](https://github.com/shojaeenia/Orchard/actions/runs/51002245947).
- [ ] Complete manual keyboard, NVDA/VoiceOver, RTL/LTR and reduced-motion audit on a real Orchard tenant.


## P6-040 — Remaining quality tasks — 2026-12-27
| Item | Status | Evidence / boundary |
|---|---|---|
| Decompose homepage page shell into hooks | Implemented; CI pending | `page.tsx` reduced from 716 to 230 lines. Scroll lifecycle/navigation, contact+CAPTCHA, and culture-resolved CMS bootstrap moved to dedicated hooks; section renderer remains in page/components. |
| Global keyboard focus visibility | Implemented; full CI passed #52080464382 | High-specificity `:is(...):focus-visible` covers public and admin controls; Playwright checks contact fields and theme selector. |
| Reverse-proxy-aware same-origin validation | Implemented; 21-case harness and full CI passed #52080464382 | Forwarded IP/proto trusted only from configured proxy IPs; forwarded host is opt-in and allow-listed. Full run [#52080106715](https://github.com/shojaeenia/Orchard/actions/runs/52080106715) passed build, publish and migration checks. Deployment proxy IP/TLS verification remains. |
| Forwarded-header trust regression | Passed | 21 assertions passed, including trusted/untrusted proto and allow-listed/unlisted host behavior; full pipeline #52080106715 passed. |
| Live content endpoint benchmark | Script/documentation added; syntax checked in full CI #52080464382 | `MyWebApp/Performance/benchmark-site-content.mjs`; must be run against real tenant. |
| CSS duplicate consolidation | Partial | Removed nine exact same-scope duplicate rules after cascade checks; retained responsive/context-sensitive repeats pending real computed-style visual regression. |
| SQL/YesSQL query plan and latency benchmark | Not run — environment unavailable | Requires staging/production database access and Query Store/actual plans. |
| Manual screen-reader and production proxy verification | Not run — environment unavailable | Requires real deployment and assistive technology. |
| B2A (Business-to-AI-Agent) discovery and quote workflow | Implemented; full CI passed #52084530257 | Public discovery plus registered scoped agent keys, consent-bound/idempotent quote requests, own-request status, staff review/offer and EF persistence. No agent order/payment/invoice capability. Full CI passed TypeScript, Playwright desktop/mobile, security harness, .NET build/publish and idempotent migration-script generation. |


## P6-041 — B2A (Business-to-AI-Agent) discovery — 2026-12-27
| Item | Status | Evidence / boundary |
|---|---|---|
| Public AI-agent manifest | Implemented; full CI passed #52082451870 | `GET /api/agents/manifest`; machine-readable capabilities, supported cultures, catalog URL and explicit read-only boundary. |
| LLM/search discovery file | Implemented; full CI passed #52082451870 | `GET /llms.txt`; canonical site pages, product catalog and agent usage guidance. |
| Crawler policy and sitemap | Implemented; full CI passed #52082451870 | `GET /robots.txt` and `GET /sitemap.xml`; public routes discoverable, account/order/management areas disallowed. |
| OrchardCore product catalog for agents | Reused existing endpoint | `GET /api/products`; published localized products, specifications and FAQs remain CMS-authoritative. |
| Transactional agent actions | Not implemented by design | Requires registered agent identity, OAuth/scoped authorization, user consent, audit/idempotency and explicit business approval. |
| Configuration and rollout guide | Documented; source build/publish CI passed #52082451870 | `docs/phase-6/B2A-AGENT-DISCOVERY.md`; production must set canonical HTTPS origin and business identity. |

## P6-042 — Authenticated B2A quotation workflow — 2026-12-27

| Item | Status | Evidence / boundary |
|---|---|---|
| Per-agent API key authentication | Implemented; full CI passed #52084530257 | SHA-256 configured secrets, constant-time comparison, exact quotes:create / quotes:read scopes. |
| Consent-bound quote request | Implemented; full CI passed #52084530257 | Requires recent consent assertion, reference, contact email, published product IDs and bounded quantities. |
| Idempotency and ownership | Implemented; full CI passed #52084530257 | Unique (agent client, idempotency key); agent can retrieve only its own quote. |
| Quote persistence | Implemented; migration script CI passed #52084530257 | New AgentQuoteRequests / AgentQuoteItems tables and EF mapping. |
| Staff review and offer | Implemented; full CI passed #52084530257 | Administrator/SiteManager endpoints; staff-authored reference, total, currency, expiry and note. |
| Rate limiting | Implemented; full CI passed #52084530257 | 10 agent quote API calls/minute/source IP; HTTPS enforced outside Development. |
| Agent orders, pro-forma invoices and payments | Not exposed | Requires a separate customer-bound approval and transaction milestone. |


## P6-043 — Configurable Hero and product grid — 2026-12-28
| Item | Status | Notes |
|---|---|---|
| Hero background | Source implemented | Orchard fields: color/image/video, independent media opacity and overlay color/opacity (0–100). |
| Per-slide layers | Source implemented | Independent media/text X/Y, width and z-index; media overlay color/opacity. |
| Product collection | Source implemented | Responsive grid: 4 wide desktop, 3 medium, 2 compact tablet, 1 narrow mobile; GSAP product pin removed. |
| Orchard definitions | Recipe updated | Import/update MyWebAppContentSettings recipe before fields appear in admin. |
| Runtime visual validation | Pending | CI and actual Orchard tenant visual review required. |


## P6-044 — Shared header/menu/footer consistency — Source implemented, CI pending
- SiteChrome now receives the same Orchard SiteConfiguration/menu/footer payload that the page's loadSiteContent call already resolved; product detail no longer performs an independent duplicate menu fetch.
- Homepage continues to pass the live home payload to the same SiteChrome component. Product list/detail and other SiteContent-backed public pages use the same component and shared configuration.
- Added Playwright regression comparing homepage and product detail header/footer link data and checking that legacy utility/search/top-strip elements are not rendered.
- Production tenant/cache/deployment visual verification remains pending.


## P6-045 — Unified site search modal — Source implemented, CI pending
- Header consultation CTA replaced by Search button; mobile navigation uses the same modal action.
- Search modal is full-screen overlay within current route, minimum three characters, grouped Product / News / Event results, and navigates to existing detail routes.
- OrchardCore endpoint searches published content only, applies culture fallback, caps results by content type and returns title/summary/image/URL fields.
- Playwright regression added; final CI and live Orchard content verification pending.


### P6-045 follow-up — Search null-safety
- Fixed NullReferenceException in /api/site/search when DisplayText or optional search text fields are null.
- Added the null-content regression requirement to the test scenarios. CI pending.


## P6-046 — Header/search refinement — Source updated; CI pending
- Search field wrapper and input are borderless in idle and focus states; search trigger is a compact magnifier-only control with an accessible Persian name and title.
- The header account action is consistently `/login/` with the visible label `ورود / ثبت‌نام`; the header/mobile orders shortcut is removed.
- Public routes inspected (home, about, editorial listing, products, product detail, login, register, orders, profile, change-password) render the shared SiteChrome component. Editorial listing loads the same SiteConfiguration through loadSiteContent. Existing product-detail parity coverage remains; new assertions cover the refined controls.
- CI #52728301830 exposed stale browser assertions for the search trigger and its accessible name; updated the tests to match the intended accessible UI. Final CI pending; live deployment visual verification remains pending.


## P6-047 — Communication providers and centrally controlled 2FA — Started
| Item | Status | Notes |
|---|---|---|
| Extensible provider configuration (SMS/Bale/email) | Planned | Admin-managed provider settings, protected secrets, connection tests; no provider credentials supplied yet. |
| Central notification policy | Planned | Per-event channel selection for 2FA, product-order confirmation and warranty-start notification. |
| Central 2FA policy | Specified | Admin-only global setting; no configured/enabled method means 2FA is off; users cannot choose a channel. |
| Secure challenge lifecycle | Planned | Password check must not issue the auth cookie until OTP verification; expiry, bounded attempts, one-time use and rate limits required. |
| Delivery history and retry | Planned | Track channel, destination, event, status, provider response metadata and retry without recording OTP secrets. |
| Provider integrations | Pending credentials | Actual external delivery requires SMS provider details, Bale bot token/destination and SMTP/provider settings. |
| Validation | Pending | Automated security, event, migration, frontend and full CI checks; live provider tests require deployment credentials. |


## P6-047a — Content Recipe entry point
- [x] Surface the two existing canonical OrchardCore Recipes in the NewCms Content Management view without duplicating their definitions.
- [x] Link to OrchardCore's native Recipe list; preserve Orchard permissions and execution feedback.
- [x] Show settings-before-test-data order and disposable-tenant warning.
- [ ] Validate frontend build/CI; owner verifies actual Recipe execution on a disposable tenant. CI did not return a run for the current branch commits; browser and tenant import remain unverified.


## P6-047b — Communications foundation and admin configuration
| Item | Status | Notes |
|---|---|---|
| Provider configuration records and migration | Implemented, CI pending | SMS/Bale/email metadata, protected secret payloads, unique channel/name; migration not applied to a live database. |
| Admin-only provider configuration API | Implemented, CI pending | Secrets encrypted with Data Protection, masked in responses; plaintext-secret property names rejected in general settings. |
| Management communications UI | Implemented, CI pending | Provider registry and per-event channels/templates for login 2FA, order registration and warranty start. |
| Central 2FA activation | Intentionally disabled | API forces LoginTwoFactor policy off until secure challenge and verify-before-cookie flow is delivered. |
| Delivery adapters, test-send and queue/outbox | Planned | No real delivery is possible yet; provider credentials were not supplied. |
| Order/warranty event dispatch and delivery logs/retry | Planned | Order persistence boundary identified; warranty lifecycle still needs locating/defining. |
| Validation | In progress | CI #724 triggered; check final status. No live database migration or provider send. |


## P6-047c — Notification outbox and order event dispatch — In progress
| Item | Status | Notes |
|---|---|---|
| Durable outbox and delivery attempts | Started | Persist event/channel/provider/destination metadata and sanitized status; message content is not retained in logs. |
| Product order event | Started | Enqueue only after valid order creation, in the same database save operation. |
| Provider adapters and hosted dispatch | Planned | SMS/Bale HTTP and SMTP adapters require configuration and external credentials; no live delivery claim. |
| Admin delivery history and retry | Planned | Administrator/SiteManager only; retry must be bounded and idempotent. |
| Warranty-start event | Blocked on lifecycle audit | No authoritative warranty activation boundary found in the prior operational endpoint review. |
| 2FA | Intentionally disabled | No OTP generation or authentication-cookie changes in this increment. |
| Validation | Pending | CI, migration script and source/security review; production DB and provider tests remain deployment checks. |


### P6-047c — Notification outbox and order event
| Item | Status | Notes |
|---|---|---|
| Durable outbox and attempt history | Source implemented | `NotificationOutbox` / `NotificationDeliveryAttempts` tables; bounded retries and processing lease. Migration `20261231110000_NotificationOutbox` pending CI/deployment validation. |
| SMS / Bale / SMTP adapters | Source implemented | SMS HTTPS JSON endpoint, Bale Bot API (configured `DefaultChatId`), SMTP; actual delivery requires valid provider settings and credentials. |
| Admin test-send / history / retry | Source implemented | Admin-only routes; masked destinations, sanitized diagnostics, no message bodies or secrets in history. |
| ProductOrderRegistered | Source implemented | Outbox entries saved atomically with order. Provider outage does not roll back order. |
| WarrantyStarted | Pending lifecycle | No authoritative warranty activation event found; not wired to an invented trigger. |
| LoginTwoFactor | Intentionally disabled | No OTP flow or auth-cookie change; remains forced off. |
| CI / migration / live sends | Pending | CI and migration script must pass; production DB and provider sends require deployment credentials. |


#### P6-047c validation update
- Full CI run #742 passed on c64cff89ce9f5a1cb38fd4ec37c06e2ff540c8c9, including TypeScript, static frontend build, Playwright browser smoke suite, .NET build/publish, 27 security harness cases and idempotent migration script generation.
- Subsequent retry-lease, provider exclusivity, Bale response-validation and delivery-history query refinements were committed afterward; their newer CI runs remain pending. Do not mark the latest branch head as fully validated until those runs complete.
- No production DB migration or live provider delivery has been performed. 2FA remains intentionally off; WarrantyStarted is not wired without a confirmed lifecycle event.
