# P6-039 — Approved quality and maintainability program

**Branch:** `phase-6/immersive-sections`  
**Started:** 2026-12-22  
**Policy:** Work is committed directly to the active branch. No PR or merge without explicit user instruction.

## Workstream status

| # | Workstream | Status | Delivered / remaining |
|---|---|---|---|
| 1 | Browser regression automation | Implemented; CI baseline passed | Playwright desktop Chromium and Pixel 7 Chromium emulation, static-export server, homepage smoke checks, mocked GSAP geometry, contact accessibility, and extracted-section/accessibility-name regression tests. Extracted renderer and visible-button accessibility tests passed in full pipeline run #50996989232. Products/Gallery scene selection and pin-runway tests, 17-case security harness, and the full .NET/EF pipeline passed in #50999814100. |
| 2 | CSS consolidation | Partial | The global stylesheet was split into ordered foundation, themes, editorial and homepage modules with byte-for-byte rule-body preservation. A conservative scan found no adjacent identical blocks; repeated selectors span media/theme/sequence contexts, so selector merging remains deferred until computed-style visual parity can be checked. Fixed a real contact-field focus-ring cascade issue with a higher-specificity `:focus-visible` rule. |
| 3 | Homepage module decomposition | Partial | CMS view-model types and pure field/media/background/section helpers moved to `Frontend/lib`. Hero, Services, About, Approach, CTA, News/Events, FAQ, Testimonials, Statistics, Branches, Contact, Products, Gallery, and loading-skeleton renderers are separate components. The page module is now 31,725 bytes (about 40% smaller than its 52,826-byte baseline). State ownership and side effects remain in `app/page.tsx`: GSAP/ScrollTrigger coordinator, product cart, Gallery lightbox and keyboard lifecycle, contact submission/CAPTCHA, and CMS/culture loading. Product and Gallery scene selection now have browser regression coverage; extracting the coordinator itself remains deferred until its lifecycle can be tested independently. |
| 4 | OrchardCore query optimization | Implemented structurally; runtime benchmark pending | Homepage query narrowed to 32 content types; LocalizationSet groups pre-indexed; editorial list/detail queries restricted to required content types. No unsafe cache added. Live tenant payload parity, query plan and before/after timings remain unmeasured. |
| 5 | Viewport geometry vs pin runway | Regression added; geometry refactor deferred | Mocked-content browser test verifies Hero/Products/Gallery visual height and separate GSAP pin-spacer runway. Existing 108svh sticky overlap is intentionally unchanged pending real Orchard visual comparison. |
| 6 | Same-origin / CSRF hardening | Implemented; deployment verification pending | State-changing `/api` requests use a shared same-origin validator requiring matching scheme/host/effective port. A dependency-free .NET harness now covers 17 Origin/Referer cases, including malformed/empty Origin, path/query, user-info, default ports and fallback precedence. Reverse-proxy/TLS behavior and supported non-browser clients still require deployment verification. |
| 7 | Accessibility | Partial implementation | Homepage contact form has accessible names, autocomplete, named form landmark, live status announcement, keyboard Tab-order coverage and a verified visible focus ring. All visible homepage buttons are checked for accessible names. Auth forms already had aria-label/autocomplete; profile forms use Field labels. Manual screen-reader/keyboard and RTL/LTR audit remains. |
| 8 | Documentation and status reconciliation | <completed for this checkpoint> | Work Log, Project Tracker, test scenarios and this status document are reconciled for the current implementation checkpoint. Historical phase records remain intact; future implementation stages must continue updating these records. |

## CI evidence

- Baseline Playwright + full .NET pipeline: [run #50991953079](https://github.com/shojaeenia/Orchard/actions/runs/50991953079) — success.
- Homepage helper extraction path correction: [run #50992670431](https://github.com/shojaeenia/Orchard/actions/runs/50992670431) — success.
- OrchardCore query narrowing: [run #50994689208](https://github.com/shojaeenia/Orchard/actions/runs/50994689208) — success.
- Scroll geometry regression: [run #50995072196](https://github.com/shojaeenia/Orchard/actions/runs/50995072196) — success. Contact accessibility regression: [run #50994984989](https://github.com/shojaeenia/Orchard/actions/runs/50994984989) — success. Same-origin normalized-port hardening: [run #50995458131](https://github.com/shojaeenia/Orchard/actions/runs/50995458131) — success. Extracted homepage renderer and visible-button accessible-name tests passed in [run #50996989232](https://github.com/shojaeenia/Orchard/actions/runs/50996989232) — full pipeline success. The 17-case .NET Origin/Referer validator harness and complete pipeline passed in [run #50998265167](https://github.com/shojaeenia/Orchard/actions/runs/50998265167). Products/Gallery navigation interactions, same-origin guard tests, .NET publish and EF migration generation passed in [run #50999814100](https://github.com/shojaeenia/Orchard/actions/runs/50999814100). The focus-ring correction, keyboard-order regression, and complete CI passed in [run #51002245947](https://github.com/shojaeenia/Orchard/actions/runs/51002245947).

## Validation boundaries

- Static export and mocked CMS payloads do not prove live OrchardCore integration, SQL/YesSQL query performance, real content payload parity, or the behavior of production reverse proxies.
- A passing Playwright smoke suite does not replace full keyboard, assistive-technology, RTL/LTR, reduced-motion, and visual regression testing on a representative live tenant.
- CSS rule merging and ScrollTrigger geometry changes remain conservative until their before/after behavior can be observed in a real browser with real CMS data.
- OrchardCore remains the source of truth for content and localization. The Next.js frontend remains a presentation layer.
- No dot/halftone textures are introduced. Existing Header-only texture behavior remains governed by the current project rules.
