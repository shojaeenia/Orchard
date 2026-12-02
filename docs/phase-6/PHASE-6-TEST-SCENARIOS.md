# Phase 6 — Frontend regression test scenarios

## P6-014 — Persian dates, editorial lists, product experience, and texture cleanup

1. Confirm all visible homepage, editorial, profile, and management dates use the Persian calendar and do not shift date-only values by timezone.
2. Confirm News/Events listing order matches the server array, record numbers follow the original array index, and pagination appears only above six items.
3. Confirm product cards on the homepage and catalog navigate to the static product detail URL with the correct item ID; verify cart controls and existing order submission remain unchanged.
4. Confirm Approach and Final CTA contain no decorative dot/halftone texture; verify the CMS Approach image and neutral CTA treatment.
5. Test RTL/LTR, responsive widths, keyboard focus, and reduced-motion behavior. Browser verification must be explicitly recorded as Not Run until performed.

## Q. P6-015 — Consolidated backgrounds and full-viewport Approach navigation

1. Audit the final cascade for duplicate/obsolete Approach, CTA, and generic section texture declarations. Confirm superseded P6-006/P6-007/P6-008 decorative background blocks have been removed rather than merely hidden by another override. Preserve the existing independent theme surfaces and Header/Hero treatments.
2. Approach must occupy exactly one viewport height on desktop and mobile (100svh with 100vh fallback), with no decorative pseudo-elements, shade layer, colored gradient, texture, or background filter; only the CMS-selected photograph remains behind the copy.
3. Scroll through Approach in both directions. Confirm the image offset uses the 0.8 multiplier, tracks the page position without time-based drift, and the foreground copy remains in normal flow. Reduced-motion must make the image static.
4. Confirm the visible scrollbar is hidden on the homepage while wheel, touch, keyboard PageUp/PageDown, section-rail buttons, Hero next-section button, back-to-top, and header anchors continue to navigate. The page must not become scroll-locked.
5. Verify every Orchard-provided homepage section remains present and in server-provided order; the header, menu, footer, links, and all section content remain accessible. Confirm no mandatory snap behavior traps or skips variable-height sections.
6. Test 320px, 375px, 430px, 768px, 1024px, and desktop widths in fa-IR RTL and en-US LTR; verify no horizontal overflow, clipped content, or overlap with the overlaid header.
7. Run frontend typecheck/build and inspect GitHub Actions. Browser/device validation remains Not Run until performed in the deployed/local browser.


## R. P6-016 — Stationary Approach image and layered sticky section scroll

1. Confirm the Approach scroll listener/requestAnimationFrame parallax effect is removed from the homepage. Its CMS-selected background image remains stationary while the section is visible and while following sections cover it; no transform/transition/animation shifts the image.
2. Confirm every CMS section is rendered in the original server order as a viewport-height sticky layer. While scrolling down, the current section remains pinned and the next section visibly enters above it; scrolling upward reverses the stack naturally.
3. Confirm later section layers paint above earlier layers, including Hero, About, Services, Approach, CTA, Products, Gallery, Testimonials, Contact, and any additional CMS section types. Header and menu remain above all sections.
4. Confirm each section's full content remains reachable. For content taller than the viewport, scroll within that section; once its content is exhausted, normal scroll chaining advances to the next section. No mandatory scroll-snap or scroll lock.
5. Confirm section rail, header anchors, Hero next-section button, back-to-top, PageUp/PageDown, wheel, trackpad, and touch navigation still work and update active-section state.
6. Confirm footer remains reachable after the final CMS section and does not become trapped behind the final sticky layer.
7. Test RTL/LTR at 320px, 375px, 430px, 768px, 1024px, and desktop; check section overflow, cards/forms, gallery controls, sticky layer overlap, and fixed header.
8. Under prefers-reduced-motion, preserve the same accessible section order and stationary image; remove nonessential entrance animations. Run frontend typecheck/build and inspect CI. Browser visual verification remains Not Run until performed.


## S. P6-017 — Document scroll, Hero slide progression, section handoff, and Footer layer

1. From any current section, click every section-rail item above and below it. Each must reach the natural document position of the requested section; no click may scroll only an inner section or appear to do nothing.
2. Click homepage header anchors while positioned on later sticky layers. They must use the same document-level navigation and land on the requested section.
3. On the first Hero section, verify there is no timed/autoplay slide rotation. Each deliberate downward wheel/trackpad gesture advances exactly one slide with the configured transition; upward gestures return to prior slides. Manual slide dots remain functional.
4. After the final Hero slide, verify two additional deliberate scroll steps are absorbed and the next step releases progression to the following section. A subtle upper shadow on the entering layer should communicate the cover transition. Confirm the gate resets when returning to the top.
5. Confirm each CMS section remains in the exact OrchardCore array order, stays pinned while the next layer moves above it, and has a short handoff interval. Content taller than the viewport must scroll naturally in the document; there must be no nested per-section scrollbars or hidden content.
6. Verify the Approach image is present from initial page render, remains visually stationary while the Approach layer is pinned, and does not slide upward with the foreground. The content must remain above the image.
7. Verify the Footer enters as a full-viewport sticky layer after the last CMS section, with a visible top shadow. All footer columns, links, and copyright remain reachable; if content exceeds the viewport, normal document scrolling must expose it.
8. Verify header/menu remains above the section stack, and section rail, Hero next-section button, back-to-top, PageUp/PageDown, keyboard, touch, wheel, and trackpad remain usable.
9. Test 320px, 375px, 430px, 768px, 1024px, and desktop in fa-IR RTL and en-US LTR. Check theme palettes, horizontal overflow, fixed header overlap, Footer layout, and touch behavior.
10. Under prefers-reduced-motion, preserve all navigation and slide access while disabling nonessential transitions. Run frontend typecheck/build and inspect CI. Browser verification remains Not Run until actually performed.


## T. P6-018 — Reliable navigation, normal-flow sections, randomized reveals, and statistic counters

1. From every scroll position, click each section-rail control. Verify both earlier and later targets scroll to their correct normal-flow positions and the control remains above all section content and clickable.
2. Scroll down, activate Back to Top, and verify the document reaches scrollY=0 and the Hero is visible. Repeat after visiting the Footer and after using a header/footer anchor.
3. Confirm only the first Hero shell is sticky/scroll-driven. The Hero slides still advance/reverse by deliberate wheel/trackpad gestures; after its final slide the next normal-flow section covers it. No other content section pins or overlays another.
4. Confirm About, Services, Editorial, Statistics, Branches, FAQ, Products, Gallery, Testimonials, Contact, CTA, and unknown CMS sections remain in normal document flow with all content reachable and no nested scroll containers.
5. Confirm the Approach section is normal-flow content with its CMS image held by a fixed background plane while its foreground copy scrolls naturally over it. Verify the image is not translated or animated with scroll.
6. On each non-Hero/non-Approach section, verify entrance effects are selected from multiple models (rise, left/right, scale, blur) and assigned per content element with staggered timing. Re-entering a section must not replay or duplicate animations. Hero and Approach must not receive generic reveal transforms.
7. Verify statistics values count from zero when their cards enter view, format using the active culture, and retain any suffix and unit. Confirm the About experience-years counter still works.
8. Verify reduced-motion shows all content immediately, skips counter interpolation, and preserves the same section navigation and page flow.
9. Test RTL/LTR and 320px, 375px, 430px, 768px, 1024px, and desktop widths. Confirm rail/back-to-top hit targets, mobile touch, footer links, fixed header, and no horizontal overflow.
10. Run TypeScript validation, static frontend build, full .NET CI, and source audit. Browser/device validation remains Not Run until actually performed.


## U. P6-019 — Full-viewport sections, circular product showcase, and masked-scroll gallery

1. Confirm every homepage CMS section except the Hero has a minimum height of 100svh with a 100vh fallback. Verify long content expands naturally and remains fully reachable; the Hero's bounded scroll-driven stage remains unchanged.
2. Confirm the Products section uses only Orchard-provided products in original order. Select each circular product control and verify the featured image, title, summary, specifications, detail URL, and cart quantity actions update for the selected item.
3. Confirm previous/next product controls wrap correctly at the first and last product; verify the active orbit item is visibly distinguished and keyboard focus/activation works.
4. Confirm the Gallery uses the existing Orchard MediaField image paths. Click every thumbnail and verify the main image changes with a directional mask reveal, the selected thumbnail is highlighted, and previous/next controls wrap correctly.
5. Confirm thumbnails remain vertically aligned beside gallery navigation on desktop with deliberate spacing and scroll access for large image counts. On mobile, verify the rail becomes a horizontal thumbnail strip with usable previous/next controls.
6. Confirm clicking the main gallery image still opens the existing lightbox; Escape, previous/next lightbox controls, and image navigation continue to work.
7. Test fa-IR RTL and en-US LTR at 320px, 375px, 430px, 768px, 1024px, and desktop. Check no horizontal overflow, clipped orbit controls, overlap, or inaccessible thumbnails.
8. Under prefers-reduced-motion, confirm the product selector remains usable and gallery images switch without mask animation. Confirm all sections remain reachable and the section rail/header/back-to-top still work.
9. Run TypeScript validation, static frontend build, full .NET CI, and source audits. Browser/device validation remains Not Run until actually performed.


## V. P6-019 refinement — Native scroll-driven product and gallery sequences

1. Scroll into Products and verify its viewport stage pins while the document continues through one viewport-sized step per Orchard product. Each step must feature exactly the corresponding product in original server order; the circular product markers and 01/N counter must stay synchronized.
2. Continue past the final product and verify the next CMS section enters naturally. Scroll upward through Products and verify the prior products return in reverse order without wheel interception or scroll trapping.
3. Activate each circular product marker and previous/next control. Verify the page scrolls to the matching product step, including first/last boundary behavior. Product detail links and cart quantity controls must continue to work.
4. Scroll into Gallery and verify one CMS image per viewport-sized step, with the gallery stage pinned and a directional mask reveal between images. The active thumbnail, visible numeric index, and main image must remain synchronized.
5. Scroll beyond the final image and verify natural handoff to the next section; scroll upward to restore prior images. Activate each numbered thumbnail and previous/next control and verify document scroll moves to the corresponding image step.
6. Verify desktop thumbnails are vertically aligned with consistent spacing and visible numbering; mobile thumbnails form a horizontally scrollable strip that still shows image count and active state. The existing fullscreen lightbox and Escape/arrow-key controls remain available.
7. Test fa-IR RTL and en-US LTR at 320px, 375px, 430px, 768px, 1024px, and desktop. Verify the pinned stage does not cover the header, section rail, or back-to-top controls and no content is clipped.
8. Under prefers-reduced-motion, all steps remain reachable, mask/reveal transitions are removed, and native scrolling/navigation remains functional.
9. Run TypeScript validation, static frontend build, full .NET CI, and source audit. Browser/device validation remains Not Run until actually performed.
