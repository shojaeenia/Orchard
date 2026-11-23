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
| P3-004 | Refine public catalog and product presentation | Todo | UI/CSS only |
| P3-005 | Refine account/auth/profile/orders presentation | Todo | No auth or business logic changes |
| P3-006 | Refine management/admin UI presentation | Todo | Preserve Orchard CRUD and operational API behavior |
| P3-007 | Accessibility and interaction-state polish | Todo | Focus, contrast, keyboard, reduced motion |
| P3-008 | Frontend visual/build verification and owner handoff | Todo | Record CI and owner-run browser checks separately |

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
