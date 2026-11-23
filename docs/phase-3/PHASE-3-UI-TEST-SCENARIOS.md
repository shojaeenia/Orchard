# Phase 3 — UI Verification Scenarios

## P3-002 — Design foundation, loading UI, and public page shell

### Source/build checks
- [ ] Frontend TypeScript check passes.
- [ ] Next.js production build passes.
- [ ] No API URL, HTTP method, credentials, request payload, response mapping, route, or culture-resolution behavior changed.

### Loading states
- [ ] Navigate to `/products/` from another route: Next.js route loading fallback preserves the page structure.
- [ ] Delay `/api/products`: six product skeleton cards appear in the catalog region without blanking the header or page shell.
- [ ] Delay `/api/products` on `/orders/`: product-row skeletons appear while other order form sections retain their layout.
- [ ] Order submit remains disabled until product/eligibility loading finishes.
- [ ] Skeleton shimmer is subtle and does not animate when reduced-motion is enabled.
- [ ] Verify loading-to-success, loading-to-empty, and loading-to-error transitions.

### Header/content/footer order
- [ ] On `/products/`, visual/DOM order is top strip, header, catalog content, footer.
- [ ] On `/orders/`, visual/DOM order is top strip, header, order content, footer.
- [ ] Footer remains the final public-shell section at mobile, tablet, and desktop widths.
- [ ] Homepage's own Orchard-driven header/footer structure remains unchanged.

### Theme and responsive behavior
- [ ] Green/teal tokens are consistently visible on primary buttons, links, focus rings, and accent surfaces.
- [ ] Check Persian RTL and English/LTR content direction.
- [ ] Check 360px, 768px, 1024px, and wide desktop viewports.
- [ ] Keyboard focus remains clearly visible on links, buttons, and form controls.

> Browser/device checks are owner-run unless explicitly reported with test evidence. Source changes and CI do not substitute for visual browser verification.


## P3-003 — Public homepage

### Homepage loading
- [ ] On a cold load with delayed `/api/site/culture`, `/api/site/home`, and `/api/site/ui-resources`, header, hero, section cards, and footer placeholders retain page geometry.
- [ ] After content resolves, skeletons are replaced by Orchard-driven content without changing section order.
- [ ] Verify no placeholder labels or empty navigation links remain after successful content load.
- [ ] Verify culture selector appears only after server-resolved culture and supported-culture data are available.

### Homepage visual review
- [ ] Hero title, supporting copy, and CTAs remain readable over image and video backgrounds.
- [ ] Services, products, testimonials, gallery, about, approach, CTA, and contact sections preserve Orchard-provided order and content.
- [ ] Green/teal accent, card borders, shadows, and focus states are consistent.
- [ ] Check RTL and LTR alignment, especially hero text positions and navigation.
- [ ] Check 360px, 768px, 1024px, and wide desktop widths.
- [ ] Verify reduced-motion preference suppresses decorative hover transforms and skeleton shimmer.


## P3-004 — Catalog and product details
- [ ] Verify catalog search and category filtering preserve current result behavior and can be operated by keyboard.
- [ ] Verify product cards at 360px, 480px, 768px, 1024px, and wide desktop; confirm images do not distort.
- [ ] Verify empty, error, loading, and populated catalog states.
- [ ] Open product details using keyboard and pointer; confirm dialog name, modal semantics, specification/FAQ readability, close button, backdrop close, and Escape close.
- [ ] Verify the order CTA still navigates to /orders/ and all product data remains Orchard/API-driven.

## P3-005 — Profile, orders, and authentication
- [ ] Verify account panels and profile fields at mobile/tablet/desktop widths in RTL and LTR.
- [ ] Verify order history, status history, surveys, feedback, and empty states with real account data.
- [ ] Verify profile save, feedback submission, survey submission, and order links retain existing API behavior.
- [ ] Verify login/register/change-password autocomplete, keyboard navigation, validation, busy/disabled states, and announced errors/success.
- [ ] Verify culture selector still uses server-provided culture options and selection behavior.

## P3-006 — Management and Orchard content manager
- [ ] Verify management sidebar expanded/collapsed states, active navigation, topbar actions, and access redirect behavior.
- [ ] Verify dashboard, orders, customers, feedback, surveys, and messages tables remain horizontally usable on narrow screens.
- [ ] Verify order status update, survey create, and contact-message status actions.
- [ ] Verify Orchard content type selection, item list, search, create/edit/delete, field editors, media picker, content picker, and JSON field sizing.
- [ ] Verify editor and media-picker dialogs fit small viewports and remain scrollable without hiding actions.
- [ ] Confirm no content type, field value, Content Item payload, API endpoint, or CRUD semantics changed.

## P3-007 — Accessibility and responsive polish
- [ ] Complete keyboard-only traversal on homepage, catalog, profile, auth, management, and Orchard editor.
- [ ] Verify visible focus on all interactive elements and sufficient contrast for text, controls, badges, alerts, and disabled states.
- [ ] Verify status/error announcements with a screen reader; check dialog naming and modal behavior.
- [ ] Verify reduced-motion preference suppresses decorative transitions and skeleton shimmer.
- [ ] Verify layouts at 360px, 480px, 768px, 1024px, and wide desktop, in RTL and LTR.
- [ ] Confirm no horizontal page overflow; data tables may scroll within their own wrapper.
- [ ] Run frontend TypeScript check and Next.js production build.

> P3-004 through P3-007 source implementation has been recorded. All checks above remain pending until executed with evidence; this document does not claim browser, assistive-technology, or build verification.
