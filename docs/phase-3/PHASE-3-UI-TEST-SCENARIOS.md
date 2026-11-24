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


## P3-009 — Homepage navigation and local order cart

### Homepage navigation and hero
- [ ] Click every header anchor and section-rail dot; the destination section starts flush at the viewport top with no visible strip of the previous section.
- [ ] Navigate to the CTA section and verify the CTA rail dot, not Contact, is active; repeat by scrolling manually in both directions.
- [ ] Verify each section's bottom arrow navigates to the next Orchard-provided section in the existing content order; the final section has no next arrow.
- [ ] On initial load, verify the hero begins at the top edge and fills exactly one viewport, with the top strip and navigation overlaid on it.
- [ ] Verify header transitions from its initial overlay position to compact top position after scrolling, including mobile menu behavior.
- [ ] Check RTL/LTR, 360px, 768px, 1024px, desktop, keyboard focus, and reduced-motion behavior.

### Product cart and order submission
- [ ] Add products from homepage showcase cards, catalog cards, and product details; verify quantities persist after navigation, refresh, and reopening /orders/.
- [ ] Increment, decrement, directly edit, and remove quantities from both catalog cards and the order cart.
- [ ] Verify the order cart contains only selected products and sends each Orchard Content Item ID with the selected quantity using the existing /api/orders payload.
- [ ] Verify an empty cart cannot be submitted and links back to the catalog.
- [ ] Verify failed submission preserves the cart; successful submission clears it and displays the order number.
- [ ] Verify quantities are constrained to integer values from 1 to 1000 and stale product IDs are discarded when products reload.
- [ ] Verify existing CAPTCHA, eligibility lockout, customer note, and server-side order validation remain unchanged.
- [ ] Verify localStorage access failures do not crash either page or erase previously stored data; cross-route cart persistence requires browser storage to be available.

> P3-009 implementation is source-reviewed only. Build/typecheck, browser navigation, persistence, and real order submission checks remain pending until executed by the owner or CI with evidence.


## P3-010 — Content Item editor, theme palettes, and header polish

### Orchard Content Item editing
- [ ] In management → Content Items, choose several existing Content Types and click Edit on an existing record.
- [ ] Verify Display Text, Published state, and every supported field value populate from the selected record (including fields nested in OrchardCore Content / ContentItem response envelopes).
- [ ] Verify MediaField paths/texts, ContentPickerField IDs, LinkField URL/text, booleans, numbers, dates, HTML, and Markdown retain their saved values.
- [ ] Change one field, save, reopen the same record, and confirm the updated value is shown; do not test against production data without a backup/approval.

### Site color themes
- [ ] Select each of the six palettes: teal-green, blue (#263f49 family), modern orange, modern red, burgundy/crimson, and indigo.
- [ ] Verify primary buttons, navigation active state, links, cards, CTA, forms, and management accents use the selected palette with readable contrast.
- [ ] Refresh and navigate between homepage, catalog, account, and management routes; verify the chosen theme persists.
- [ ] Verify the default teal palette remains active when no valid saved theme exists or localStorage is unavailable.

### Homepage arrows and top strip
- [ ] Verify the chevrons-down control appears only beneath the first Orchard-provided section and navigates to the second section.
- [ ] Verify the top strip contains the culture selector and current culture flag; changing culture still uses OrchardCore RedirectToLocalizedContent.
- [ ] Scroll through the height of the top strip and verify the strip disappears while the menu transitions to the top without an extra scroll interval/delay.
- [ ] Verify theme and culture controls remain usable at 360px, 768px, 1024px, and desktop widths, in RTL and LTR.
- [ ] Verify the mobile top strip prioritizes theme and language controls without horizontal overflow.

> P3-010 implementation is source-reviewed only. Owner must run TypeScript/build, existing Content Item edit/save round-trip, responsive browser checks, and culture/theme persistence tests.


### P3-011 — Theme coverage regression checks
- Switch through teal, blue, orange, red, burgundy, and indigo without refreshing; confirm the hero base color and hero image overlay change with each palette.
- Confirm the hero title highlight, light eyebrow, selected slide dot, parallax shade/highlight, product-section background, header tint, and top-strip text follow the active palette.
- Confirm hero text remains readable over both image and no-image states, including RTL and LTR.
- Confirm the chosen palette remains persisted after refresh and remains consistent on catalog, account, and management routes.
- Confirm Orchard-provided hero/media images and their content are not replaced or recolored beyond the intentional contrast overlay.


### P3-012 — Theme inheritance and lighter gradients
- Select each palette and confirm primary buttons, login links, brand mark, active section rail, text links, stat values, and management accents no longer remain teal unless teal is selected.
- Confirm hero/video overlays, CTA, experience card, admin sidebar, and parallax gradients move from the primary tone toward the lighter accent; verify text contrast remains readable.
- Confirm homepage loading skeleton, catalog, account, and auth backgrounds reflect the selected palette rather than fixed teal-tinted colors.
- Verify saved palette persists across route navigation and refresh. Verify default teal applies if localStorage is unavailable or contains an unsupported value.
- Test RTL/LTR and narrow screens; check all six themes on desktop and mobile.


## P3-013 — 50px sticky header, complete homepage theme tokens, and scroll motion

### Header transition
- [ ] Scroll from 49px to 50px: verify the top strip has moved out of view and the main navigation is in its compact, sticky-at-zero state.
- [ ] Verify header height, background blur, border, and shadow transition smoothly without a visible vertical jump; scroll back above 50px and verify the expanded state returns.
- [ ] Repeat with RTL and LTR, desktop and mobile widths; verify the mobile menu opens below the compact header and remains usable.

### Theme token coverage
- [ ] Select each of the six palettes and verify homepage headings/body copy, `--home-ink`, muted copy, cards, services, testimonials, gallery, forms, section backgrounds, footer, controls, and shadows change consistently.
- [ ] Confirm intentional neutral/contrast colors (e.g. white hero/footer text and semantic warning/error states) remain readable and do not become palette-colored incorrectly.
- [ ] Refresh and confirm the selected palette remains consistent with the existing theme persistence behavior.

### Scroll reveals and counters
- [ ] Scroll to About: verify the image enters from the left and copy from the right in LTR, with directions reversed appropriately in RTL.
- [ ] Scroll to services, products, testimonials, and gallery: verify items fade/rise in a short stagger rather than appearing all at once.
- [ ] If Experience Years contains a numeric value, verify it counts from zero to the configured number once when About enters the viewport; non-numeric values remain unchanged.
- [ ] Scroll away and back: verify content remains visible and counters do not restart unexpectedly.
- [ ] Enable operating-system reduced motion: verify reveal transitions are disabled and counters resolve immediately to their final values.
- [ ] Verify content remains visible if IntersectionObserver is unavailable; no content or section order may depend on animation execution.

> P3-013 source implementation is recorded; TypeScript/build and owner browser verification remain pending.


## P3-014 — Unified public shell, sticky header, and dark theme

### Shared public shell and route consistency
- [ ] Verify /, /ar/, /en/, /products/, /orders/, /profile/, /login/, /register/, and /change-password/ all render exactly one shared header and one shared footer.
- [ ] Confirm header brand, Orchard-driven navigation, account/orders links, top-strip contacts/social links, theme selector, culture selector/flag, footer links, contact details, and copyright remain correct on each route.
- [ ] Confirm profile password-change navigation remains available for signed-in customers.
- [ ] Confirm management remains a separate shell (admin sidebar/topbar and no public footer/header duplication) while the theme selector is available in its topbar.
- [ ] Verify no route loses its main content, loading state, error state, form actions, or route-specific controls after shell consolidation.

### Sticky navigation and homepage hero
- [ ] On /orders/ and every public route, scroll until the top strip exits; verify the main menu remains pinned at the viewport top using the same shared behavior.
- [ ] At 49px/50px scroll, verify compact header styling transitions smoothly without a vertical jump; scrolling back restores the expanded state.
- [ ] On the homepage initial load, verify the top strip and main menu overlay the hero and do not consume document-flow height.
- [ ] Verify the homepage hero and its loading placeholder fill the complete viewport height (100svh) at desktop and mobile sizes; the next section must not appear after only a few pixels of scrolling.
- [ ] Verify the top strip moves out of view while the main menu remains pinned, without the hero height changing or collapsing.
- [ ] Test mobile menu open/close, anchor navigation, section rail, next-section arrow, and back-to-top with the sticky header present.

### Dark theme and contrast
- [ ] Select the seventh dark palette from the public top strip; verify it persists after refresh and navigation to every public route and management.
- [ ] Verify main text, headings, muted text, links, nav items, buttons, form labels, inputs, placeholders, select options, checkboxes, tables, status badges, cards, modal/editor content, footer, and admin surfaces remain readable on dark backgrounds.
- [ ] Specifically verify primary buttons and accent-colored surfaces use a contrasting foreground (not white on a pale accent and not dark text on dark surfaces).
- [ ] Verify the dark hero, media overlays, CTA, experience card, footer, and management sidebar retain sufficient contrast.
- [ ] Switch from dark to each of the six existing light themes and confirm the same surfaces return to their appropriate light palette; verify the default remains teal when storage is empty/unavailable.

### Responsive, culture, and accessibility
- [ ] Test RTL and LTR at 360px, 480px, 768px, 1024px, and wide desktop; confirm no horizontal overflow and that the header controls remain usable.
- [ ] Confirm culture selection and flags still come from server-provided culture data and changing culture retains the existing OrchardCore redirect behavior.
- [ ] Check keyboard focus, mobile navigation accessibility, reduced-motion behavior, and sufficient text/control contrast in both dark and light themes.
- [ ] Run frontend TypeScript check and Next.js production build.

> P3-014 is source-reviewed only. Build, browser, route-by-route theme, responsive, accessibility, and contrast-tool checks remain pending.

- [ ] During Next.js route transitions into /products/ and /orders/, verify their loading skeletons retain the same shared public header/footer rather than flashing a separate page shell.


### P3-015 — Hero media
- [ ] Configure a hero slide with MediaType `Video` (capitalized) and an MP4 URL; verify it renders as a full-cover video, not a CSS background.
- [ ] Verify a video URL with a recognized extension and blank MediaType still uses the video element.
- [ ] Verify poster appears before playback where supported, video is muted/inline/looping, and image slides continue to use background-image.
- [ ] Repeat on mobile and desktop; confirm slide overlay/text remain legible and video does not intercept pointer or keyboard interaction.
