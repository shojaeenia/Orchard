# Phase 3 — Frontend UI Audit

> **Date:** 2026-11-23  
> **Method:** Repository source review of the merged Phase 2 frontend. No live browser/session testing was performed.

## 1. Audited surface

- Global stylesheet: `MyWebApp/Frontend/app/globals.css`.
- App shell: `app/layout.tsx`.
- Public homepage: `app/page.tsx`.
- Catalog/product presentation: `app/products/page.tsx`.
- Orders: `app/orders/page.tsx`.
- Profile: `app/profile/page.tsx`.
- Authentication: `app/login/page.tsx`, `app/register/page.tsx`, `app/change-password/page.tsx`.
- Management: `app/management/page.tsx`, `app/management/DynamicContentManager.tsx`.
- Shared public shell: `components/SiteChrome.tsx`.
- Shared culture selectors: `components/CultureSelector.tsx`, `components/AuthLanguageSelector.tsx`.

## 2. Current UI structure

| Area | Current presentation structure | Initial assessment |
|---|---|---|
| Homepage | Full landing page with hero, service cards, about, CTA, products, gallery, testimonials, contact, footer, section rail | Richest visual page; styles have evolved in multiple layers and need consolidation |
| Catalog | Search/filter, product cards, detail modal, FAQ/specification content, shared SiteChrome | Functional structure exists; visual consistency with homepage and order page needs refinement |
| Orders | Product selection, quantities, notes, CAPTCHA, submit feedback, SiteChrome | Source is highly compressed into very few lines; needs readable component structure and a responsive visual pass |
| Profile | Account overview, profile form, order history, surveys, feedback | Uses account-specific header/layout and many admin-shared CSS classes; needs clearer hierarchy and consistent form/card styling |
| Login/register/change password | Shared auth-card pattern with culture selector on login/register | Basic reusable visual pattern exists; needs consistent spacing, form states, responsive sizing, and accessibility polish |
| Management | Sidebar, topbar, dashboard, operational tables, survey modal, order modal | Dense desktop-first admin presentation; mobile/tablet behavior and table handling need focused audit |
| Orchard Content Manager | Schema-driven list/editor, media/content pickers, modal editor | Rich functionality but many nested controls; modal sizing, picker ergonomics, and responsive behavior need attention |

## 3. CSS and design-system findings

### 3.1 One large global stylesheet
- The frontend currently imports one global CSS file from `app/layout.tsx`.
- The stylesheet is approximately 40,253 characters across 171 lines, with some individual lines exceeding 6,000 characters.
- Source parsing found approximately 514 selector blocks and 202 distinct class selectors.
- There are no page-level CSS Modules in the audited frontend paths.
- Many selectors and component styles are concatenated into dense one-line blocks, making cascade ownership and safe refinement difficult.

### 3.2 Conflicting theme declarations
- The stylesheet defines two global `:root` palettes: an earlier violet palette and a later green palette.
- The later declaration overrides shared tokens globally, while several older component rules still contain hard-coded violet colors/shadows.
- This creates a mixed palette and makes it difficult to predict a component's effective visual language.
- First design-system task should establish one canonical token set and replace conflicting hard-coded values gradually, without changing behavior.

### 3.3 Duplicate and overlapping selectors
- Source parsing found repeated selectors including `.main-header`, `.hero`, `.section`, `.parallax-bg`, `.product-card`, `.footer-main`, `.admin-sidebar`, `.admin-form-grid`, and others.
- Several selectors are intentionally overridden by later responsive/theme blocks, but the cascade is not documented and should be consolidated carefully.
- Generic classes such as `.section`, `.admin-field`, `.admin-form-grid`, `.btn`, and `.empty-state` are shared across different page families; page-scoped variants or consistent component contracts would reduce accidental cross-page effects.

### 3.4 Responsive breakpoints
- The stylesheet currently uses 13 media-query blocks across max-width values of 900px, 680px, 640px, and 700px, plus reduced-motion handling.
- Breakpoint rules are distributed throughout the file rather than grouped by component or a documented scale.
- Phase 3 should define a small, consistent breakpoint scale and validate public, account, and admin layouts separately.
- Existing reduced-motion support is present and should be preserved.

### 3.5 Typography and direction
- Vazirmatn is the primary declared font; the stylesheet imports it from Google Fonts and also declares a local font-face fallback.
- RTL is used throughout much of the markup, while some hero positions explicitly switch direction for left-aligned content.
- `app/layout.tsx` currently hard-codes document `lang="fa"` and `dir="rtl"`. Correctly making document language/direction culture-aware may require server-resolved culture data. This is recorded as a boundary dependency; Phase 3 must not invent a client-side culture map or alter server culture resolution.
- CSS refinements should use logical properties and respect existing `dir` context.

## 4. Shared-shell observations
- Homepage has its own data-driven header/footer markup.
- Catalog and orders use the new `SiteChrome` component.
- Profile has an account-specific header rather than the public SiteChrome; auth and management use separate shells by design.
- Phase 3 can align the visual system across these shells while preserving their route boundaries and behavior.

## 5. Prioritized Phase 3 plan

1. **P3-002 — Establish the design foundation:** canonical CSS variables, type scale, spacing, radii, shadows, focus rings, button/form styles, and breakpoint tokens. Remove conflicting theme tokens only with careful visual review.
2. **P3-003 — Public homepage:** refine visual hierarchy, spacing, hero composition, section rhythm, cards, gallery, testimonials, contact, and footer responsiveness. Preserve Orchard-driven section data/order.
3. **P3-004 — Catalog/product:** unify header, catalog tools, product cards, detail modal, specs, and FAQ visual treatment.
4. **P3-005 — Account pages:** orders, profile, survey, and feedback layouts; consistent forms, status badges, and mobile behavior.
5. **P3-006 — Authentication:** login, registration, and password-change visual consistency and accessibility.
6. **P3-007 — Management:** sidebar/topbar, dashboard cards, data tables, modals, media picker, and small-screen behavior.
7. **P3-008 — Accessibility and verification:** keyboard focus, contrast, semantic structure, reduced motion, responsive review, TypeScript/build CI, and owner-run browser validation.

## 6. Guardrails and verification
- All observations above are source-level findings, not claims of browser defects.
- No API, server, data contract, database, Recipe, OrchardCore, or localization behavior was changed during this audit.
- Browser/device verification remains pending and must be reported separately from source review and CI.
- Any request that needs new content/data from the server must be paused for separate approval.


## 7. P3-002 follow-up source findings and implementation
- Confirmed the catalog/orders footer-order issue: `SiteChrome` originally returned both the header and footer as a single fragment, and both routes mounted that fragment before their own page content. The component now accepts route children and renders them between the shared header and footer.
- Added a green/teal token foundation and shared focus/skeleton styles. Some legacy hard-coded violet declarations remain in page-specific rules and are scheduled for later page-family refinement; this checkpoint is not a claim that every selector has been fully recolored.
- Added route-level Next.js loading fallbacks for catalog and orders. Since their API requests currently execute in client-side effects, route fallbacks are complemented by local skeleton states around the actual data-dependent regions.
- Source changes do not establish visual correctness. Browser validation and frontend CI remain pending.


## 8. P3-003 homepage refinement checkpoint
- Homepage's content, culture, and UI-resource data are fetched in a client-side effect. Added a local geometry-preserving skeleton for the existing loading interval rather than changing data fetching or introducing a mismatched route-level loading boundary.
- The homepage success path still renders `payload.sections.map(renderSection)`; Orchard-provided section ordering and field bindings remain the source of truth.
- Added scoped homepage styling for the hero, section spacing, cards, CTA, contact form, and footer, with responsive and reduced-motion adjustments.
- Shared catalog/orders shell correction keeps the sticky header unconstrained and places route children before the footer.
- Remaining work: complete cross-page legacy palette cleanup, run the existing frontend CI/typecheck/build, and perform owner browser validation. No browser verification is claimed.


## 9. P3-004 to P3-007 source implementation review
- Catalog/product: scoped catalog layout and responsive cards, detail dialog, specification/FAQ presentation, empty state, accessible labels, lazy image loading, and Escape close behavior were added. Product API and mapping/filter logic were preserved.
- Account/auth: profile, order history, survey, feedback, and auth surfaces now share the green/teal visual language and responsive form/card treatment. Auth requests and payloads were not changed.
- Management: dashboard, sidebar/topbar, tables, schema-driven content editor, and media/content pickers received responsive presentation updates. Existing OrchardCore API operations and content serialization were not changed.
- Accessibility: keyboard focus visibility, reduced-motion handling, disabled states, navigation state semantics, auth autocomplete/name hints, alert/status roles, and dialog semantics were improved.
- The global stylesheet still contains older legacy declarations earlier in the cascade. The final Phase 3 token overrides and targeted page-family styles improve the affected surfaces, but a complete legacy-selector removal and cascade simplification should remain part of P3-002/P3-008 review rather than be claimed as finished.
- Source-only review. No browser/device, keyboard-only, screen-reader, TypeScript, or production-build verification was performed for this checkpoint.
