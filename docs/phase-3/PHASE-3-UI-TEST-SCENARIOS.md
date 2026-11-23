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
