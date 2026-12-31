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


## U. P6-019 — GSAP ScrollTrigger cinematic homepage

1. Confirm GSAP and ScrollTrigger are registered once after homepage CMS content is available. Verify cleanup on unmount/reinitialization and ScrollTrigger.refresh() after image loads.
2. Hero: scroll through each slide and verify the Hero pins for the slide sequence, image/content transitions scrub continuously with scroll, snap settles on each slide, reverse scrolling restores prior slides, and the next section receives a clean handoff. Verify slide dots navigate to the corresponding snap point. No custom wheel handler or wheel preventDefault remains.
3. Products: verify each Orchard product is a separate full-viewport scene in server order. Its image fills the viewport; product title, summary, up to three specifications, product detail link, and cart quantity actions match that item. Verify the kinetic curved arc progresses with the sequence and the product-group label is centered within its motif. Confirm there is no circular/orbit product arrangement.
4. Products: verify the scene remains pinned while scroll scrubs the outgoing/incoming image, copy, and arc. Snap must land on each product; reverse scroll must restore the prior scene; after the last product the next CMS section must continue naturally. Product index navigation must target the corresponding snap position.
5. Gallery: verify each CMS image fills the entire viewport edge-to-edge. Scrub the image mask/zoom transition, snap to each image, reverse through prior images, and verify numbered thumbnails and active counter remain synchronized. Thumbnail navigation must move to the matching scroll position.
6. Gallery: verify thumbnail rail spacing and legibility on desktop, horizontal thumbnail rail on mobile, previous/next controls, and the existing fullscreen lightbox including Escape and arrow-key navigation.
7. Confirm Products and Gallery use CMS-provided item order and media paths only. Product detail URLs and cart actions retain the original Orchard item IDs; gallery lightbox still opens the selected CMS image. No mock content or API changes.
8. Verify standard homepage section reveals, statistics counters, and active-section state are ScrollTrigger-driven. Confirm no homepage IntersectionObserver reveal system, native sequence-index scroll polling, or custom wheel interception remains.
9. Test fa-IR RTL and en-US LTR at 320px, 375px, 430px, 768px, 1024px, and desktop. Confirm the pinned stages do not overlap the site header, section rail, back-to-top, or fixed controls; no horizontal overflow or clipped long text.
10. Under prefers-reduced-motion, verify pin/scrub/snap are disabled, all product/gallery scenes remain visible in normal document flow, scene navigation and product/cart/lightbox actions still work, and counters display their final values without interpolation.
11. Run frontend TypeScript validation and production build, then inspect the full CI workflow. Browser visual verification remains Not Run until actually performed.

### P6-019 snap type regression check
- Build/typecheck must accept the conditional ScrollTrigger snap configuration. For sequences with more than one scene, verify snap lands on each step; for a single scene, verify snap is omitted (`undefined`) and the scene remains normally reachable without a snap point.


## V. P6-020 — Gallery snap pacing, full product collection, and static counter

1. Configure two or more products in the homepage ProductShowcaseSection while the section relation contains fewer items than the homepage `products` collection. Confirm all intended products render in the API-provided order, with their original IDs, images, detail links, specifications, and cart actions. If the section relation already contains multiple products, confirm its order is retained.
2. In Gallery, use a deliberate wheel/trackpad gesture and a high-delta/fast gesture. After each completed snap, the active image must advance or reverse by at most one image; inertia must not fling across multiple images. Repeat from middle and final images.
3. Confirm Gallery's upper heading remains fixed. No repeated title/caption appears at the bottom. The image counter is outside the scene timeline, updates immediately with the active image, and has no opacity/scale/position animation.
4. Confirm only the full-screen image media receives clip-path/scale scrub transitions. Scene wrappers, vignette, upper heading, thumbnails, and counter remain stationary. The active image remains the only clickable lightbox target.
5. Click each thumbnail and previous/next control, including non-adjacent thumbnails. Verify navigation lands on the requested image even though ordinary scroll gestures are limited to one image per snap. Verify reverse scrolling and RTL reveal direction.
6. Confirm reduced-motion keeps every image reachable in normal flow, removes image transitions, preserves the static counter and lightbox, and does not apply snap/pin.
7. Run frontend TypeScript validation and production build. Browser verification remains Not Run until actually performed.


## W. P6-021 — Menu/section navigation, homepage product source, and Gallery media
1. Click every header-menu hash link from the top, from a pinned Hero state, and from Products/Gallery. It must land at the requested section after ScrollTrigger has inserted pin spacers.
2. Repeat using every section-rail item, the Hero next-section affordance, footer hash links, and Back to Top. Confirm no target is offset by one or more pinned viewport lengths.
3. Click every Hero slide dot. Confirm the selected dot and slide remain synchronized and reverse navigation works; repeat with reduced motion enabled.
4. Verify Gallery Images MediaField data with both a single Paths entry and multiple entries. Every image should load edge-to-edge; thumbnails and the lightbox must use the same normalized source.
5. Simulate a missing Gallery image URL. Confirm a visible fallback appears and the failed URL is reported in the browser console rather than showing an unexplained black frame.
6. In Orchard, select two published products in ProductShowcaseSection.Products. Verify /api/site/home returns both selected IDs in picker order for the active culture, including items without a localized sibling; verify /api/products remains the full catalog. The P6-021 server resolver fallback is implemented; verify the active-culture/default-culture/source-item priority and picker order against live Orchard data.
7. Verify Products still preserves the selected product IDs, images, specification list, details links, and cart quantities after the server picker fix.
8. Test desktop/mobile, fa-IR RTL and en-US LTR, and prefers-reduced-motion. Run frontend typecheck/build and browser verification; do not mark as passed until actually run.


## X. P6-021 — Server product picker culture fallback
1. Select two published Product items in ProductShowcaseSection.Products, one in the active culture and one with no translation/LocalizationSet. Request /api/site/home in the active culture. Both selected products must be returned in the same order as the Content Picker.
2. Select a product whose LocalizationSet has an active-culture translation and a default-culture translation. The API must return the active-culture item.
3. Select a product whose LocalizationSet has no active-culture item but has a default-culture item. The API must return the default-culture item.
4. Select a product whose LocalizationSet has neither active nor default culture. The API must return the exact published item selected in the picker rather than dropping it.
5. Confirm the products collection is still only the curated ProductShowcaseSection.Products selection, not every published Product in the catalog.
6. Confirm product Specifications use the same fallback policy, while unrelated picker fields retain their existing strict localization behavior.
7. Confirm duplicate references that resolve to the same localized ContentItemId are emitted only once and that the first selected occurrence determines order.
8. Verify /api/products catalog behavior remains unchanged.


### P6-021 server resolver compile regression
- Build the Server project after adding optional parameters to local resolver functions. LINQ method-group selectors must remain compatible with the expected delegate signature; use an explicit lambda such as `.Select(id => Find(id))` when the resolver has additional optional parameters.
- Confirm AboutSection.ContentBlocks still uses strict culture resolution (no source fallback), while ProductShowcaseSection.Products and product Specifications retain their explicitly enabled source fallback.



## Y. P6-022 — Natural scrolling, navigation, and mask-only image transitions
1. Confirm the homepage has natural document scrolling from Hero through Footer. No ScrollTrigger pin spacers, snap behavior, wheel interception, forced section lock, or Hero scroll-driven slide sequence is present.
2. From the top, middle, and bottom of the homepage, test every header hash link, section rail item, CTA/next-section link, footer link, and Back to Top. Each must land on the requested section with no offset caused by animation pinning.
3. Click every Hero slide dot. It must change the active slide without changing document scroll position. Confirm the Hero remains one normal viewport section.
4. Products: scroll down through each selected product. The incoming full-screen scene must start as a small irregular mask on a side edge (alternating sides) and expand to cover the prior scene. Product image and text are revealed together. Confirm no zoom, scale, fade, opacity, or translate animation. Scroll upward and confirm the exact reverse mask.
5. Gallery: scroll down through each image. The incoming scene must begin at the upper-left corner and expand toward the lower-right; the moving diagonal edge must travel across the image until it covers the prior image. Confirm the image itself does not zoom or fade; only the scene clip-path changes. Reverse scrolling must reverse the wipe.
6. Confirm product and gallery stages remain visually full-screen while their sections preserve normal document height. Verify no final blank viewport or premature handoff between the last scene and the next section.
7. Test product navigation numbers, gallery thumbnails, previous/next arrows, and lightbox. Direct selection must scroll to the intended scene using ordinary document coordinates and update the active state.
8. Test Gallery MediaField shapes including a direct string/array and object fields Paths, paths, MediaPaths, Url, Path, and Value. Confirm the renderer uses the normalized media list. For missing/invalid URLs, show the explicit error treatment; for an empty list, show the empty state rather than a black stage.
9. Verify all images and product IDs/order still come from Orchard; no hard-coded media or mock products.
10. Test desktop/mobile, fa-IR RTL and en-US LTR, and prefers-reduced-motion. Reduced-motion mode must disable scrub transitions, restore all scenes to normal document flow, and keep all navigation and lightbox controls usable.
11. Run frontend typecheck and production build, then perform browser verification. Do not mark as passed until actually run.


## Z. P6-023 — Section seams, Hero scroll slides, varied masks, and vertical product gauge

1. **Section seams:** scroll through the complete homepage on light and dark sections. Confirm each boundary has a restrained fading line and soft layered shadow, without a hard divider or visible texture pattern. Check the first Hero and final Footer boundaries, RTL/LTR, and mobile.
2. **Ordinary section pauses:** use wheel, trackpad, touch, and keyboard scrolling. Confirm proximity alignment provides a gentle stop at ordinary section starts but does not force a long content section to jump or prevent continuous scrolling. Confirm Hero and Products/Gallery are not affected by competing shell-level snap points.
3. **Hero progression:** with at least three CMS slides, scroll down one stage at a time. Each slide should remain readable during its dwell, then reveal the next slide with the configured circle/polygon/edge mask. Scroll upward to reverse each transition. Confirm no wheel interception, no whole-page pin, and no extra blank section after the final slide.
4. **Hero navigation:** click every Hero dot from the first, middle, and final slide. It must scroll to and settle on the matching slide; scroll direction and selected dot/count must stay synchronized. After the final slide, one further natural scroll should enter the next CMS section. Under reduced motion, dots should switch slides directly without animated scroll.
5. **Products masks:** with at least four selected products, verify the sequence cycles through gauge-origin circular reveal, diagonal polygon reveal, and side/edge wipe. Only the complete incoming product scene mask changes; images must not zoom, scale, fade, or translate. Reverse scroll must reverse the exact same mask.
6. **Gallery masks:** with at least four Gallery images, verify center-circle, diagonal polygon, and edge/inset reveals appear in sequence. Only the scene mask changes; image pixels do not zoom or fade. Reverse scroll must reverse each reveal.
7. **Scene dwell/snap:** use deliberate and high-delta wheel/trackpad gestures in Products and Gallery. Each ordinary settled gesture must advance or reverse by at most one scene. Confirm the last settled scene, natural release to the next section, and no blank viewport.
8. **Vertical product gauge:** confirm the old horizontal gauge is absent. The new vertical curved track should display a progress stroke, product markers, centered product-group label, and current/total index. Scroll between products and confirm group label, active marker, and progress update together. Click each marker, including a non-adjacent product, and verify it navigates to the requested product.
9. **Gauge-origin reveal:** confirm circular product transitions originate near the gauge's central position, with the origin mirrored appropriately in RTL/LTR. Confirm product copy does not collide with the gauge at desktop, tablet, and mobile widths.
10. **Data and actions:** verify all products and Gallery images remain in Orchard-provided order. Product detail links, specifications, cart quantity controls, Gallery thumbnails, and fullscreen lightbox continue to work and retain their original CMS IDs/media.
11. **Accessibility and responsive:** test keyboard focus/activation, touch scrolling, 320px/375px/430px/768px/1024px/desktop, fa-IR RTL and en-US LTR. Under prefers-reduced-motion, page snapping and scrub transitions must be disabled, all scene content must remain reachable, and Hero dots must remain usable.
12. Run frontend typecheck and production build, then perform browser verification. Mark each as passed only after the actual command/browser check is run.


## AA. P6-024 — Hero runway, scroll lag, and arrow removal

1. **Hero height:** verify the visible Hero stage remains exactly one viewport high. With N slides, the scroll runway should be one viewport plus 72svh for each additional slide, not N full viewports.
2. **Hero dots:** click every slide dot from the first, middle, and final slide. Confirm each click lands on the matching slide using the active ScrollTrigger coordinates, without landing in a blank/white region. Verify forward and backward scrolling and the final handoff to the next section.
3. **Hero reveal coverage:** test all three reveal types at desktop and mobile. Circle reveals must cover all four viewport corners; no white page should appear around the incoming slide.
4. **Products and Gallery responsiveness:** scroll slowly and with normal/high-delta wheel or trackpad gestures. Confirm mask progress tracks the scroll directly without a delayed catch-up or noticeable slowdown in the middle. Confirm snap only settles after the gesture and reverse scrolling reverses the mask.
5. **Circle mask coverage:** verify center-origin masks on products and gallery fully cover the stage corners at all aspect ratios.
6. **Next-section arrow:** confirm no arrow/chevron control appears at the bottom of the Hero.
7. **Reduced motion:** verify the Hero becomes normal-flow/non-sticky and the shell uses a single viewport; product/gallery scenes remain reachable without scrub animation.
8. Test fa-IR RTL, en-US LTR, and mobile widths. Run frontend typecheck and production build before marking this scenario complete.


## AB. P6-025 — Remove mid-sequence lag and compact the Hero scroll runway

1. Confirm the visible Hero stage is exactly 100svh on desktop and mobile, independent of the number of CMS slides.
2. With three or more Hero slides, verify the shell scroll runway is 100svh plus 42svh per additional slide and a short 14svh final-slide dwell; it must not create a large blank tail. The ScrollTrigger end must match the same 42% step distance.
3. Click every Hero slide dot from the first, middle, and final slide. Confirm it lands on the correct slide, without a blank/white viewport, and the final slide hands off naturally to the next section.
4. Scroll Products slowly and at normal/high wheel or trackpad speed. Confirm the mask progress follows scroll directly and uniformly; there must be no snap settling, pause, or delayed catch-up after the gesture.
5. Repeat for Gallery, including reverse scrolling. Confirm the same mask reverses continuously and no post-scroll snap animation is added.
6. Confirm product markers and Gallery thumbnails still navigate directly to the requested scene despite removal of sequence snapping.
7. Confirm Hero retains its own one-step directional snap/dwell, while Products/Gallery have no ScrollTrigger snap and no shell-level scroll snap.
8. Confirm the first-to-second-section arrow remains absent. Test keyboard, touch, RTL/LTR, mobile, and prefers-reduced-motion.
9. Run frontend TypeScript validation and production build; browser verification remains Not Run until actually performed.


## AC. P6-026 — Discrete scroll commands and independent transition animation
1. Confirm Hero shell and visible stage are exactly 100svh; no slide-count-based extra height or blank scroll runway.
2. Each Hero wheel gesture changes exactly one slide and plays a fixed-duration reveal independent of wheel distance. At first/last slide, scrolling out remains natural.
3. Hero dots change the requested slide directly without scrolling to a phantom position.
4. In Products, each wheel gesture advances exactly one product and consumes one viewport of the sequence section; the sticky stage stays fixed and the reveal completes independently of scroll distance.
5. In Gallery, each wheel gesture advances exactly one image with independent animation.
6. Reverse gestures return to the previous item; no mask edge tracks wheel distance.
7. At first/last item, scrolling naturally exits the sequence. Product gauge and gallery thumbnails target the correct index.
8. Verify touch, keyboard, reduced motion, RTL/LTR, and fast repeated wheel input.
9. Run TypeScript, production build, and browser visual tests before declaring runtime success.


## AD. P6-027 — Homepage scroll architecture audit (no code changes)

1. Confirm the active branch HEAD and verify whether ScrollTrigger is imported/registered or used. Current P6-026 source should have no active ScrollTrigger; document the actual result rather than assuming an older phase is still current.
2. With the pointer over the sticky header/menu, scroll while Hero has multiple slides. Hero slide progression must not be bypassed.
3. At the first and final Hero slide, issue rapid repeated wheel gestures. Boundary gestures must hand off to the next/previous document section and must not be swallowed by a throttle lock.
4. Repeat rapid boundary gestures at the first/final Product and Gallery scenes, including trackpad momentum and touch.
5. Inspect computed animation ownership for every Hero effect class. Only one system may own the incoming slide's clip-path/transform at a time; CMS effects must not compete with GSAP.
6. Audit the final computed CSS for Hero shell/stage height, sticky behavior, Product/Gallery sequence height, overflow, scroll snapping, and reduced-motion. Retired P6-019–P6-026 overrides must be removed during the agreed refactor rather than counteracted with more overrides.
7. Verify Product/Gallery scene index and document scroll position remain synchronized during wheel, touch, reverse navigation, direct product selection, Gallery thumbnail selection, header navigation, and vertical rail navigation.
8. Architecture acceptance: one scroll coordinator and one active-location model; all four navigation surfaces use the same navigation functions and actual section/scene positions; no duplicate wheel interception or independent scrollTo offsets.
9. Run TypeScript, production build, and desktop/mobile browser tests (RTL/LTR, reduced motion, keyboard, touch, trackpad) before marking implementation complete.


## AE. P6-028 — Unified ScrollTrigger coordinator and hybrid homepage motion
1. Verify the homepage has one central ScrollTrigger setup and no local wheel/touch event interception. Confirm no 650ms gesture throttle or manually incremented viewport offsets remain.
2. Hero: verify the section pins at the viewport top, one slide maps to each timeline label, scrubbed mask transitions are continuous, directional snap settles on the nearest intended slide, and the final slide releases naturally to the next section.
3. Products: verify one pinned viewport per product, reversible scrubbed masks, directional snap, product progress gauge/group label synchronization, and product selector buttons navigate to exact timeline labels.
4. Gallery: verify one pinned viewport per image, reversible mask transitions, thumbnail/previous/next controls navigate to exact labels, counter stays synchronized, and lightbox remains functional.
5. Navigation integration: test every CMS header anchor and footer anchor, every vertical section-rail item, Hero dots, Product selector stops, and Gallery thumbnail/arrow controls. Each must use the shared coordinator; no blank landing area or duplicate scene advancement.
6. Verify ordinary sections (About, Services, Approach, News, Events, Testimonials, Statistics, Branches, FAQ, Contact, CTA) retain natural document flow and do not become pinned. Confirm active rail/menu state updates while scrolling forward and backward.
7. Verify Approach parallax and reveal/count-up effects run only on their own targets and do not animate Hero/Product/Gallery masks or interfere with pinned timelines.
8. Confirm `ScrollTrigger.refresh()` recalculates geometry after CMS images load, page load, font readiness, viewport resize, and responsive layout changes. Test multiple Hero slides, zero/one/many products, and zero/one/many Gallery images.
9. Test desktop/tablet/mobile, RTL/LTR, mouse wheel, high-momentum trackpad, touch swipe, keyboard scrolling, direct navigation during/after pinning, reverse scrolling, and first/last scene boundary handoff.
10. With prefers-reduced-motion enabled, verify pinned timelines are disabled, scenes remain readable in normal flow, and navigation still selects the correct item without geometric reveal motion.
11. Run `npm run typecheck` and `npm run build`. Browser/runtime verification remains Not Run until actually performed.

> P6-026 discrete-wheel scenarios are retained as historical regression context and are superseded by this P6-028 pinned ScrollTrigger model.


### P6-028 regression — duplicate scene navigation declarations
- Confirm `page.tsx` contains exactly one top-level declaration each for `jumpToSequence`, `jumpToHeroSlide`, and `selectGalleryImage`.
- Run frontend TypeScript validation and Next.js production build to ensure Webpack no longer reports duplicate identifier declarations.
- Re-test Hero dots, Product selector, and Gallery thumbnail/arrow navigation after the build succeeds.


## AF. P6-029 — Single-owner pin spacing and accessible inactive scenes
1. For Products and Gallery with zero/one scene, verify no multi-scene pin timeline is created and the section remains one normal viewport (empty state included).
2. For two or more Products, inspect the pinned section target: its computed height/min-height/max-height must each be 100svh; it must not include a sequence-count-based min-height. ScrollTrigger's pin spacer alone must contribute the extra scroll runway. After the last scene, the next CMS section must begin immediately without an extra blank viewport.
3. Repeat for Gallery with two or more images. Verify each scene occupies one timeline label and the section releases after the final image without duplicated sequence spacing.
4. With normal motion enabled, inspect the accessibility tree and keyboard Tab order: only the active Product scene's links/cart buttons and only the active Gallery scene's open-image button may be focusable. Inactive scenes must be both aria-hidden and inert. Changing scenes forward/backward and using direct selectors must update this state.
5. With prefers-reduced-motion enabled, verify pin/scrub is disabled, all Product/Gallery scenes stack in normal flow, all scenes are visible and accessible (not inert/aria-hidden), and no max-height/overflow clipping remains.
6. Toggle the operating-system reduced-motion preference while the page is open. The coordinator must clean up/rebuild and update scene accessibility without duplicate ScrollTriggers.
7. Test desktop/mobile, RTL/LTR, wheel, trackpad, keyboard, touch, direct header/rail/thumbnail navigation, and the first/last scene handoff.
8. Run frontend `npm run typecheck` and `npm run build`; record CI result. Browser verification remains Not Run until actually performed.


### P6-029 verification record
- Source-level structural checks: 10/10 passed.
- GitHub Actions run [#46859313883](https://github.com/shojaeenia/Orchard/actions/runs/46859313883) passed TypeScript validation, Next.js static production build, .NET restore/build/publish, EF idempotent migration-script generation, and publish-output verification.
- Real-browser visual, keyboard, touch/trackpad, RTL/LTR, and reduced-motion checks remain pending.


### AG. P6-030 — Reversible scene layering and deterministic scene selection
1. Hero: move through every slide forward and backward. Each incoming slide must reveal from the inline edge (RTL/LTR-aware); no center-origin divider, collapsed polygon seam, blank frame, or abrupt unmasked swap.
2. Products: verify each product transition visibly blooms from its side-origin mask. Move forward through all products, then reverse one-by-one; the prior product must be restored above later scenes and no product may disappear or appear without its reveal.
3. Gallery: verify each image enters from the upper corner with a visible diagonal/radial reveal. Test 0→1→2→1→0, then non-adjacent thumbnail selections in both directions. The displayed image and active thumbnail/counter must always match the exact requested index.
4. Click thumbnails rapidly while a snap tween is settling. Direct selection must land immediately on the exact selected label without smooth-scroll interpolation, never an adjacent image.
5. Verify the timeline's scene z-index changes reverse with its playhead: incoming scene is topmost during its transition; after reversing, the previous scene is topmost. Check both RTL and LTR.
6. Re-test first/last pin handoff, direct header/rail navigation, reduced-motion stacked scenes, keyboard focus/inert state, desktop/mobile, and browser console.
7. Run frontend typecheck and production build. Keep browser verification marked Not Run unless an actual browser session is completed.


## AH. P6-031 — Per-culture homepage display settings and cinematic sequence regressions
1. Import `MyWebAppContentSettings.recipe.json` into a clean Orchard instance. Verify the `HomePageDisplaySettings` Content Type exists and contains ordered `Sections` and `DisabledSections` multi-select Content Picker fields restricted to the 14 homepage section types.
2. Import `MyWebAppHomepageDisplaySettings.recipe.json` after the existing homepage content recipe. Verify three published settings items exist, share one LocalizationSet, and have cultures `fa-IR`, `en-US`, and `ar-SA`.
3. Verify each settings item initially contains all 14 section IDs in the exact current HomePage order and an empty `DisabledSections` picker.
4. In Orchard admin, reorder sections for one culture and disable one section. Request `/api/site/home` under that culture: the response must preserve the configured order and omit the disabled section. Verify the other two cultures remain unchanged.
5. Create a translated section with the same LocalizationSet as its default-culture section. Verify the API resolves the translated section for the active culture while retaining the settings picker order.
6. Remove/omit a culture-specific settings item and verify default-culture settings are used. Remove all display-settings items and verify the legacy `HomePage.Sections` order is returned.
7. Hero: move through at least three slides forward/backward and click each dot, especially the middle slide. The requested dot, active counter, and visible scene must match exactly; no center seam or alternating adjacent-slide selection. The header/menu height and position must remain unchanged across all Hero slides, then resume compact mode after Hero exit.
8. Products and Gallery: on first entering each pinned section, the first product/image must remain fully visible for one complete viewport of scroll before the first transition begins. Verify label navigation and active index remain aligned after the added hold.
9. Products: verify reveal begins at the alternating inline edge (not the center), and reverse scrolling restores the prior scene. Gallery: verify adjacent and non-adjacent thumbnail navigation and forward/reverse scene layering remain exact.
10. Repeat for RTL/LTR, desktop/mobile, keyboard, touch/trackpad, and prefers-reduced-motion. Run frontend typecheck/build and .NET build/publish. Browser verification remains Not Run until an actual browser session is completed.


### P6-031 exact scene-label and coordinator lifecycle checks
- Verify Hero dots select the exact middle label in both scroll directions while snapping remains enabled; fast wheel/trackpad momentum must settle on the nearest label, not skip a middle slide due to directional snapping.
- Verify direct Product selectors and Gallery thumbnails land on their exact requested labels with nearest-label snapping.
- Toggle reduced-motion and change culture/content while Hero is pinned; the old coordinator must revert, the new coordinator must initialize with `heroPinned=false`, and the Header must not remain stuck in expanded/compact state.


### P6-031 verification record
- GitHub Actions run [#47082203442](https://github.com/shojaeenia/Orchard/actions/runs/47082203442) completed successfully on final source commit `e73e08996b0fcc186ce3db449fbff108e9b9b19e`. Recipe validation, TypeScript, Next.js build, .NET build/publish, EF migration script generation, and publish verification all passed.
- Static checks confirmed all three culture settings items seed all 14 sections in the current order with no disabled sections; API culture/default/legacy fallback and disabled filtering are present; Hero/Header coordination and Products/Gallery initial hold are present.
- Browser visual/device and live Orchard admin import tests: **Not Run**. Do not treat CI build success as visual acceptance.
- Clean-install recipe order: `MyWebAppContentSettings.recipe.json` → `MyWebAppTestData.fa.recipe.json` → `MyWebAppHomepageDisplaySettings.recipe.json`.


## AI. P6-032 — One-viewport homepage sections and scroll regression coverage
1. Inspect every rendered `.home-section-shell` in the homepage: each shell must have at least `100vh` height, with `100svh` taking precedence on supporting browsers. The first Hero shell must remain one viewport rather than multiplying its height by slide count.
2. For every normal-flow section (About, Services, Approach, News, Events, Testimonials, Statistics, Branches, FAQ, Contact, CTA, and any future CMS section), verify the section has a `100vh`/`100svh` minimum and grows beyond one viewport when its content requires it; no text, cards, form controls, or footer content may be clipped.
3. Verify Hero, Products, and Gallery targets remain exactly one viewport in normal-motion mode. ScrollTrigger `pinSpacing` must provide the additional scene runway; no sequence-count-based shell height or duplicate spacer may appear.
4. Verify Products and Gallery still scrub, snap to exact labels, reverse correctly, and hand off to the next section after the final scene. Hero dots and direct navigation must continue to work.
5. Verify ordinary sections remain naturally scrollable when their content exceeds one viewport; active section state, section rail, header/footer anchors, and back-to-top remain aligned.
6. Verify Approach parallax and section reveal/counter triggers still work. Parallax background remains clipped to its section while the section can grow if content requires it.
7. Test desktop, tablet, mobile browser chrome/short viewport, RTL/LTR, keyboard, touch, trackpad, and prefers-reduced-motion. In reduced-motion mode, Products/Gallery scenes must remain stacked and readable; the new viewport minimum must not restore pinning or clip the stack.
8. Run frontend TypeScript and Next.js production build plus the full repository CI. Browser verification remains Not Run until an actual browser session is completed.

### P6-032 source verification
- Static CSS/ScrollTrigger assertions: 10/10 passed. The assertions cover viewport minimums, content expansion, exact pinned target sizing, reduced-motion sequence release, parallax clipping/specificity, existing pin/scrub/snap, normal-section active-state triggers, navigation, and absence of legacy wheel/touch interception.
- GitHub Actions run and browser verification are pending at the initial implementation checkpoint.


## AH. P6-033 — Clean section surfaces, shell navigation, exact scene selection, and Orchard backgrounds
1. Confirm the Header is the only homepage area retaining the approved texture/gradient treatment. Hero, all other homepage sections, and Footer must have no decorative texture patterns, seam textures, or gradient surface fills. Actual Hero/Product/Gallery/Approach media must remain visible; media legibility overlays should be flat translucent colors, not gradients.
2. Confirm every `.home-section-shell` and ordinary section fills at least one viewport (`100vh`, enhanced by `100svh`) when content fits, while long content naturally expands without clipping or overlapping the next section. Hero and pinned Product/Gallery scene targets remain exactly one viewport; Footer is at least one viewport tall.
3. Scroll slowly and quickly through every shell in both directions. The side navigation active indicator must follow the shell currently crossing the viewport center, remain active throughout long sections and pinned sequences, and update correctly in RTL/LTR.
4. Click every side-rail item. The page must land at the top of its own `.home-section-shell`; Hero/Products/Gallery must land at the first scene label. Header/footer anchors and back-to-top must continue to work.
5. With at least three Hero slides, click first, middle, and last dots repeatedly from different scroll positions. Each click must land on the exact requested slide, including middle slides, and must not be pulled to first/last by an in-flight snap tween.
6. With at least three Gallery images, click first, middle, last, and non-adjacent thumbnails repeatedly in both directions. Each click must select the exact requested image. Verify normal wheel/trackpad snap and reverse scrolling still work.
7. In Orchard Admin, edit each supported section type and confirm `SectionBackground.TextureImage` offers a single image media picker with upload/select, and `GradientLayers` offers a multiline text area. Add one image and several gradient lines to a test section; save/publish and verify the image plus gradient layers appear in the intended order.
8. Verify empty background fields preserve the clean default surface. Verify unsupported CSS input (URL, expression, declaration, braces) is ignored and cannot inject arbitrary CSS. Verify multiple allowed gradient lines layer over the texture image.
9. Verify all 14 section Content Types expose the fields, existing seeded items remain publishable, and per-culture section content/order behavior remains unchanged. Run the recipe validator, frontend TypeScript/Next.js production build, .NET build/publish, and publish-output checks.
10. Verify reduced-motion behavior, mobile viewport chrome, touch/trackpad, keyboard focus, and content-heavy sections. Record browser/admin upload tests only after performing them.

### P6-033 static verification
- Static structural assertions: **16/16 passed**. Recipe structure confirms `SectionBackground` is attached to all 14 managed section types; API/frontend source paths expose and render its two optional fields.
- GitHub Actions run [#47761207278](https://github.com/shojaeenia/Orchard/actions/runs/47761207278) completed success for recipe validation, TypeScript, Next.js production build, .NET restore/build/publish, EF idempotent migration script, and publish-output verification.

- Browser visual checks and live Orchard media upload remain Not Run until an actual browser/admin session is completed.


## AI. P6-034 — Homepage navigation reliability and matte-free Hero/Product scenes
1. Click every side-rail item from the top, from the middle of a pinned sequence, and from a distant section. Each click must land at the exact top of its own `.home-section-shell`; the active rail item must match the destination.
2. While a Hero/Product/Gallery snap tween is pending, click a different side-rail item. The old snap must not pull the page back into the previous pinned section.
3. With at least three Hero slides, click first, middle, and last dots repeatedly from different scroll positions. The visible slide, counter, and selected dot must agree exactly.
4. With at least three Products, click first, middle, and last product stops, including immediately after entering/leaving Gallery or Hero. The selected product, title, counter, and navigation stop must agree.
5. With at least three Gallery images, click first, middle, last, and non-adjacent thumbnails and both arrows in either direction. The selected image and counter must agree; no snap may redirect the selection.
6. Verify ordinary wheel/trackpad scrub and nearest-label snap still work after direct navigation; verify reverse scene transitions and pin-to-next-section handoffs.
7. Verify reduced-motion and single-scene sequences still allow rail/dot/stop/thumbnail controls to navigate and update the requested scene state.
8. Verify Hero desktop/mobile has no dark pseudo-element overlay or translucent content panel. Verify Product scenes show their source images without a full-frame matte/shade overlay; the no-image placeholder remains visible when media is absent.
9. Repeat navigation and appearance checks in RTL/LTR, desktop/mobile, and keyboard/touch use. Run frontend typecheck/production build and full repository CI. Record visual/browser checks only after performing them.


### P6-034 source/CI verification
- Static source assertions: **12/12 passed**.
- GitHub Actions run [#47766700752](https://github.com/shojaeenia/Orchard/actions/runs/47766700752) completed success on source commit `09c88035b9e0c76f2d9dd26571c1f2134b56d001`; recipe validation, TypeScript, Next.js build, .NET restore/build/publish, EF idempotent migration script, and publish verification passed.
- Browser visual/interaction checks remain **Not Run** until an actual browser session is available.


## AJ. P6-035 — ScrollTrigger snap tween runtime guard
1. Click every side-rail item and Hero/Product/Gallery direct selector repeatedly while scrolling and immediately after a snap. No `kill is not a function` or other runtime exception may occur.
2. Confirm that non-Tween values returned by `getTween(true)` are ignored safely; actual tween values with callable `kill` are cancelled.
3. Confirm direct label selection and normal wheel/trackpad snap continue to work after the guard.
4. Run TypeScript and production build. Browser test status must be recorded separately from CI.


## AK. P6-036 — Unified Umbraco-inspired Nav Header
1. Confirm the former top utility strip and primary navigation are presented as one cohesive Nav Header, with no doubled vertical header bars or layout jump on scroll.
2. Confirm brand/logo, theme selector, culture selector, contact/social details, account/orders links, and all OrchardCore header menu destinations remain available.
3. Open each mega-menu group using pointer and keyboard. Confirm grouped columns contain only existing server-provided menu entries; no URL or label is fabricated. Escape and outside click close the panel; focus remains visible.
4. Search by a partial menu label and URL. Confirm results filter accurately, empty results are announced, and selecting a result navigates to the original destination.
5. Confirm compact-on-scroll and homepage Hero overlay behavior do not obscure pinned sections or change anchor navigation.
6. Test mobile menu open/close, accordion groups, touch targets, and scroll dismissal. Test RTL fa-IR/ar-SA and LTR en-US at 320px, 375px, 430px, 768px, 1024px, and desktop.
7. Run static source assertions, TypeScript, Next.js production build, and full CI. Browser visual/interaction testing must be reported separately and never inferred from build success.


### P6-036 implementation/source checkpoint
- Unified Nav Header implemented in `SiteChrome.tsx` and `globals.css`; OrchardCore menu data and existing route targets are preserved.
- Static source assertions: **12/12 passed**, including server menu preservation, mega-menu grouping, search, Escape/outside-click, CTA, mobile account/orders, culture/theme controls, RTL/LTR, compact behavior, and reduced-motion/mobile styles.
- Full CI pending. Browser visual/interaction testing remains **Not Run** and must be completed separately.


## AL. P6-037 — Umbraco-style single-row Nav Header
1. Confirm there is no separate top utility bar and no search icon, search field, search state, or search empty-state UI.
2. On desktop, confirm one compact horizontal row: brand/logo, original OrchardCore navigation links, theme/culture controls integrated into the main navigation, and the existing CTA. No invented menu groups or fabricated child links.
3. On the homepage at scroll position zero, confirm the header overlays the Hero with a transparent background and no opaque strip. On scroll, confirm the same header transitions to a lightly blurred solid surface without jumping or changing its document footprint.
4. Confirm the header remains expanded while the pinned Hero is active, then enters compact/solid state after leaving the Hero. Confirm homepage anchor links still land at the correct section.
5. Confirm theme and culture selectors are reachable in the desktop row and in the mobile navigation panel; changing either retains existing application behavior.
6. Confirm mobile navigation opens/closes by toggle, Escape, outside click, and link selection; verify account/orders/CTA remain available.
7. Test fa-IR/ar-SA RTL and en-US LTR at 320px, 375px, 430px, 768px, 1024px, and desktop. Confirm no horizontal overflow or overlapping controls.
8. Run TypeScript, Next.js production build, and full CI. Record browser visual/interaction testing separately from build success.


## AM. P6-038 — Floating capsule to edge-to-edge header transition
1. Load the homepage at scroll position zero. Verify the header sits 16px below the viewport top, has visible left/right margins, fully rounded capsule ends, and a transparent/glass surface through which Hero content remains visible.
2. Scroll/trackpad through every pinned Hero slide. Verify the Hero content changes while the header remains stationary in the same inset capsule state; it must not compact during the Hero pin.
3. Continue until the next homepage section becomes active. Verify a smooth transition: top offset closes, width expands to both viewport edges, capsule ends become square, and the surface becomes the compact blurred/solid state.
4. Reverse-scroll into the Hero. Verify the same transition reverses smoothly to the inset, top-offset, rounded capsule state.
5. Confirm no jump in Hero/section geometry while the wrapper changes state and no header/section content is obscured.
6. Verify logo image/text, every CMS menu link, theme selector, culture selector, and CTA do not overlap at 1181px, 1280px, 1440px, and 1920px. At 1180px and below, verify the mobile/tablet panel contains the same navigation and theme/culture controls.
7. Test fa-IR/ar-SA RTL and en-US LTR at 320px, 375px, 430px, 768px, 1024px, and desktop. Confirm no horizontal overflow, clipped menu labels, or controls painted over links.
8. Verify `prefers-reduced-motion` reduces the state transition. Run TypeScript, Next.js production build and full CI; browser visual results must be recorded separately.


## AN. P6-039 — Browser regression baseline and approved quality program
1. Build the static Next.js export, launch the generated output with the repository's test server, and run Playwright in desktop Chromium and mobile Chromium emulation.
2. Verify homepage header and footer render, document direction is set to a supported value, and no uncaught client exception occurs during initial render.
3. Verify the homepage does not create horizontal document overflow at the mobile viewport. Extend later tests to 320/375/430/768/1024/1280/1440/1920 widths and both RTL/LTR cultures when a representative CMS fixture and runtime API are available.
4. Treat these smoke tests as a first baseline only; they do not prove GSAP pin/scrub/snap transitions, CMS data correctness, actual header animation, or production Orchard integration.
5. Subsequent approved workstreams require separate regression coverage for CSS parity, homepage component decomposition, API query/cache behavior, section geometry/pin runway, CSRF/Origin enforcement, accessibility, and documentation state.
6. Run the full CI after each isolated implementation checkpoint; report browser tests, build checks, and untested production/admin behavior separately.


## AO. P6-039 — CSS module order and cascade parity
1. Confirm `app/globals.css` remains the only global stylesheet entry point and imports the font, existing texture stylesheets, then foundation, themes, editorial, and homepage modules in that exact order.
2. Confirm the four extracted stylesheets concatenate byte-for-byte to the original `globals.css` rule body (excluding the three preserved entry-point imports); no declarations, selector order, media queries, keyframes, or theme definitions are lost or reordered.
3. Run the production Next.js build and Playwright desktop/mobile smoke suite after the stylesheet split; no CSS import resolution error, runtime exception, or mobile horizontal overflow may be introduced.
4. Compare homepage Hero, pinned Products/Gallery, floating Nav Header, footer, public editorial pages, account/auth, and Orchard management screens in RTL/LTR and responsive widths before consolidating any repeated selector blocks.
5. Merge repeated declarations only when selector, cascade scope, breakpoint, theme context, and computed behavior are proven equivalent. Preserve reduced-motion, high-specificity overrides, and the Header-only texture exception; do not add dot/halftone textures.
6. Report visual parity as Not Run unless screenshots or real browser observations are actually captured; a successful static build alone is not visual verification.


## AP. P6-039 — Homepage module decomposition and behavior preservation
1. Confirm CMS view-model types remain structurally identical after moving to `lib/homepage-types.ts`; no OrchardCore response or API contract changes are allowed.
2. Confirm `field`, `media`, `sectionBackgroundStyle`, and `sectionId` retain their prior normalization, URL safety, gradient allowlist, and section mapping behavior after moving to `lib/homepage-content.ts`.
3. Confirm the homepage still requests culture, home content, and UI resources using the existing same-origin routes and preserves server-owned culture/direction behavior.
4. Run TypeScript, static production build, and desktop/mobile Playwright smoke tests. Confirm no new uncaught runtime exception or mobile horizontal overflow.
5. Confirm GSAP registration, ScrollTrigger creation/cleanup, pin/scrub/snap configuration, active-section updates, direct scene navigation, contact submission, cart, and Gallery lightbox behavior are unchanged.
6. Do not mark visual/interaction parity as passed until real browser checks cover the pinned sequences and CMS-backed sections.


## AQ. P6-039 — OrchardCore content query scope and localization parity
1. Validate the Persian recipe content-type inventory includes every homepage root, configured section, and picker target supported by the current content model; the homepage query must stay published-only and include all 32 required types.
2. Confirm `/api/site/home` still selects HomePage, SiteConfiguration and HomePageDisplaySettings with active-culture-first/default-culture fallback, and that disabled sections, configured order, and legacy HomePage.Sections fallback remain unchanged.
3. Confirm localized picker resolution preserves exact ContentItemId lookup, LocalizationSet matching, active-culture preference, default-culture fallback, and product/specification source fallback.
4. Confirm news/events list returns only published NewsArticle/Event items and detail lookup returns only the requested published content type; localized grouping and sort order remain unchanged.
5. Confirm UI resources remain restricted to published SiteResource items and application-localizer fallback remains intact.
6. Run recipe validation, TypeScript, frontend build, Playwright desktop/mobile smoke tests, .NET build and publish. For runtime confidence, exercise fa-IR and en-US against a real Orchard tenant and compare payload IDs/order/counts before and after; do not claim this integration test unless performed.
7. Measure query duration and materialized ContentItem counts on a representative tenant before/after. This repository CI does not currently provide a live database benchmark, so performance improvement is structurally expected but not quantified.


## AR. P6-039 — Request-origin validation
1. POST/PUT/PATCH/DELETE under /api with an Origin exactly matching request scheme, host, and port proceeds to endpoint handling.
2. A matching Referer is accepted when Origin is absent; Referer path/query do not affect authority comparison.
3. Missing Origin and Referer, malformed values, Origin `null`, a different hostname, a different port, or a different scheme return 403 before endpoint execution.
4. GET/HEAD requests are unaffected; no permissive CORS policy is introduced.
5. Verify the deployed reverse-proxy/TLS termination configuration supplies the correct request scheme and host before enabling the strict comparison in production. Test cookie-authenticated writes from the actual public origin and any supported non-browser API clients.

## AS. P6-039 — Contact form accessibility
1. The homepage contact form exposes a named form landmark and accessible names for name, email, phone, subject, and message controls even when placeholders are not visually present.
2. Name/email/telephone controls expose appropriate autocomplete tokens; CAPTCHA answer remains explicitly named.
3. Contact submission feedback is announced through a polite, atomic status region without moving focus unexpectedly.
4. Playwright verifies controls through accessible roles/names in a mocked Orchard payload. Also manually test keyboard-only navigation, focus visibility, RTL labels, and screen-reader announcements on a real content-backed page.

## AT. P6-039 — Pinned section geometry
1. With mocked CMS payloads containing at least two Hero slides, two Products, and two Gallery images, wait for all three GSAP ScrollTriggers to create pin spacers.
2. For each sequence, assert the visible pinned section retains at least 95% of the viewport height and its pin spacer is taller than the visible section, proving the scroll runway is additional to visual geometry.
3. Run on desktop Chromium and Pixel 7 Chromium emulation; assert no client exceptions or horizontal overflow.
4. Repeat against real Orchard content for RTL/LTR, reduced motion, one-scene and multi-scene sections before changing the existing 108svh sticky-shell overlap. Static mocked content does not prove real CMS visual parity.

5. Treat omitted HTTP/HTTPS ports as their protocol defaults (80/443); a same-origin URL with an explicitly written default port must be accepted, while a non-default port mismatch must be rejected. Reject source URIs containing user-info credentials.


## AU. P6-039 — Extracted homepage renderers
1. With mocked Orchard payloads, verify NewsSection and EventsSection retain item title, summary, Persian date, and detail URL behavior after delegation to HomepageEditorialSection.
2. Verify FAQ questions/answers, Testimonials quote/rating/customer fields, Statistics localized numeric counters, Branches section title/cards, Approach background/parallax, CTA URL/label, Services icon/title/description, About summary/features, and Hero slide media/text/actions are mounted by their extracted components.
3. Verify homepage loading skeleton appears while CMS payload is unavailable and is replaced after payload load.
4. Verify every visible homepage button has a non-empty accessible name from aria-label, visible text, or title; manually verify screen-reader semantics and keyboard focus on the actual RTL/LTR site.
5. Run desktop Chromium and Pixel 7 emulation, check browser exceptions and horizontal overflow, and do not claim live Orchard parity from mocked payloads.

## AV. P6-039 — CSS cascade audit
1. Preserve the current global stylesheet import order: texture defaults/header-footer, foundation, themes, editorial, homepage.
2. Audit repeated selectors together with their enclosing media queries, theme selectors, and sequence states. Only merge declarations when computed styles and breakpoint behavior are demonstrably equivalent.
3. Current four-module scan found no adjacent byte-identical rule blocks; repeated selector names span distinct cascade contexts. Do not perform text-only selector merging.

6. For Origin headers, reject path/query/fragment components in addition to cross-origin values; Referer fallback may contain a path/query/fragment and is compared by origin only.

7. If the Origin header is present but empty/whitespace, reject the request; only fall back to Referer when Origin is absent entirely.

6. Playwright keyboard regression: Tab from the contact name field moves to email; the focused email control exposes a visible focus outline. Run on desktop and Pixel 7 emulation. FAQ uses native `<details>/<summary>` semantics and remains manually keyboard-verifiable.


## P6-040 — Remaining quality and deployment regression scenarios

1. **Extracted homepage scroll hook:** with mocked multi-scene Hero, Products and Gallery CMS payloads, verify all three pin spacers are created, scene selection updates the active state, direct navigation reaches the selected label, and cleanup leaves no duplicate triggers after culture/motion preference changes.
2. **Global focus visibility:** keyboard-tab through the contact form and public theme selector; verify a visible outline and offset on input and select controls. Repeat for management/admin fields, buttons, links, textarea and summary controls.
3. **Trusted reverse proxy:** when the immediate peer is in `ReverseProxy:KnownProxies`, `X-Forwarded-Proto: https` is applied before HTTPS redirection and Origin validation.
4. **Untrusted forwarded metadata:** requests from an unlisted peer cannot change the effective scheme using `X-Forwarded-Proto`; a forged HTTPS Origin must fail same-origin validation.
5. **Forwarded host opt-in:** startup fails if `ForwardedHostEnabled=true` without `AllowedHosts`; only allow-listed forwarded host values are accepted.
6. **Live endpoint benchmark:** run `BASE_URL=...` with a fixed culture, 30+ measured requests and concurrency 3; retain p50/p95/response-size JSON for before/after comparison. Also capture SQL Query Store/actual execution plans; HTTP timing alone is not a database benchmark.
7. **Production/manual gates:** verify actual proxy IP and TLS topology, then perform keyboard-only, screen-reader, 200% zoom, reduced-motion and RTL/LTR checks with real Orchard content. Mark Not Run until executed.


## P6-041 — B2A (Business-to-AI-Agent) discovery scenarios

1. **Agent manifest:** anonymous `GET /api/agents/manifest` returns valid JSON, configured business identity, supported cultures, the published product catalog URL, and only the declared public read capabilities.
2. **No transaction escalation:** the manifest explicitly marks order placement, payments, customer account/private data, and CMS writes unavailable; no anonymous write endpoint is added for agents.
3. **Live catalog reuse:** `GET /api/products` remains the single source for published product descriptions, specifications, FAQs, and localized content. Verify draft/unpublished products and customer/order data are absent.
4. **LLM discovery:** `GET /llms.txt` returns UTF-8 plain text, links to the manifest and live catalog, includes supported languages, and uses `AgentDiscovery:PublicBaseUrl` when configured.
5. **Crawler policy:** `GET /robots.txt` allows public pages and catalog/manifest discovery but disallows account, order, and management routes.
6. **Sitemap:** `GET /sitemap.xml` returns parseable XML with canonical public URLs and the configured public origin.
7. **Production proxy:** repeat all discovery checks through the real HTTPS reverse proxy and verify the configured canonical host is stable.
8. **Future transactional B2A gate:** before enabling quote/order/payment tools, verify registered agent identity, narrow scopes, end-user consent, server-side commercial validation, idempotency, rate limits, audit trail and revocation.


## P6-042 — Authenticated B2A quotation workflow scenarios

1. **Agent authentication:** a configured SHA-256 API-key hash authenticates only the matching secret; missing, short, malformed or incorrect keys return 401. Cookie sessions do not authenticate agent calls. Production HTTP requests are rejected; verify HTTPS through the trusted reverse proxy.
2. **Scope isolation:** quotes:create can submit but cannot read requests; quotes:read can read owned requests but cannot create; unrelated scopes such as order:create are denied.
3. **Consent evidence:** reject absent/false consent, missing/oversized reference, timestamps older than 24 hours or more than one minute in the future, and invalid contact email.
4. **Published product validation:** reject unknown, unpublished, duplicate or wrong-culture product IDs and invalid quantities; snapshots are sourced from the OrchardCore published catalog.
5. **Idempotency:** require an 8-128 character Idempotency-Key; repeat the same key for the same client returns the original request, and the database unique index prevents concurrent duplicates.
6. **Ownership:** agent A cannot retrieve agent B's quote by ID; responses include only the authenticated client's request.
7. **Staff authorization:** anonymous and non-Administrator/SiteManager users cannot list or update quote requests; staff actions record reviewer identity and time.
8. **Quote offer validation:** reject non-positive totals, malformed currency, missing reference, expired or over-90-day validity, and oversized public notes. A valid offer is visible only to the owning agent.
9. **Rate limiting:** agent quote API calls exceed 10 requests per minute per source IP only with HTTP 429; both create and status reads use the named policy.
10. **Transaction boundary:** quote creation and offer publication never create a CustomerOrder, reserve inventory, issue an invoice, or initiate payment.
11. **Migration:** apply the AgentQuoteRequests migration to a disposable SQL Server database and verify unique idempotency/request-number indexes and cascade deletion of quote items.
12. **Deployment:** configure a random per-agent secret and its SHA-256 digest outside source control, require HTTPS, and verify rotation/revocation through the production proxy.


## P6-042 validation note

The full CI run #52084530257 passed. The ScrollTrigger geometry spec now validates viewport-sized pinned visuals, separate pin runway, and accessible navigation-control presence. It does not currently assert that clicking product/gallery navigation controls completes the matching scene transition; keep that as a separate focused browser regression before claiming full timeline-navigation coverage.


## P6-043 — Hero layout and product grid scenarios
1. Set Hero background to color, image and video; verify selected source, overlay color/opacity and fallback color.
2. Set independent media/text X/Y/width/z-index for multiple slides; verify overlap, stacking and responsive behavior; invalid values are clamped.
3. Verify cover/contain, video poster/muted/loop/playsInline, slide dots, CTA, RTL/LTR and reduced motion.
4. Verify products are no longer pinned and create no product pin-spacer; verify 4/3/2/1 responsive columns, card images, specs, detail links and cart actions.
5. Set ProductShowcaseSection.Columns to 3 and 4 and verify desktop column count.
6. Import/update content-definition recipe on existing tenant and verify old slide/product content remains compatible with defaults.


## P6-044 — Shared public chrome route parity
1. Mock one Orchard SiteConfiguration payload with header/footer menu items; visit homepage and product detail.
2. Assert identical header navigation labels/URLs and footer links on both routes.
3. Assert legacy top strip, search and utility-bar elements are absent from both routes.
4. Verify product detail uses the same SiteConfiguration payload loaded for its content, rather than a separate header/menu fetch.
5. Repeat in RTL and LTR, desktop and mobile; confirm responsive menu toggling and route navigation.


## P6-045 — Header search
1. Click header search on desktop and mobile; verify a same-screen accessible modal opens and input receives focus.
2. Enter fewer than three characters; verify no search request is sent.
3. Enter three or more characters; verify published product, news and event results are grouped and each link uses the corresponding detail route.
4. Verify empty and error states, close button, backdrop click, Escape, body scroll lock and focus restoration.
5. Verify localized results use active culture with default-culture fallback and do not expose unpublished content.


## P6-045 follow-up — Null-safe search content
1. Search published product/news/event records where DisplayText is null; endpoint must return HTTP 200 and omit records with no matching searchable text.
2. Search records with missing Summary, Description or Tags; endpoint must not throw and should match against remaining populated fields.
3. Confirm normal matching, localization fallback and published-only filtering remain unchanged.


## P6-046 — Header actions and borderless search
1. On desktop and mobile, the header search action displays only a magnifying-glass icon (no visible text) and retains the accessible name `جستجو`.
2. Open the search dialog and verify the search input and its wrapper have no visible border, outline or focus ring before and during focus; keyboard focus remains perceivable through the dialog/input context without restoring a border frame.
3. On public routes, verify the account action points to `/login/` and displays `ورود / ثبت‌نام`, independent of guest/customer/admin state.
4. Verify no `.orders-link` shortcut is rendered in the desktop header or mobile action panel; footer/order page functionality remains unchanged.
5. Compare the same Orchard header menu and footer payload on homepage, product detail and other SiteChrome-backed routes; verify responsive menu links, RTL/LTR, and no stale legacy header variant.
6. Run TypeScript, static frontend build and Playwright desktop/mobile tests. Do not claim production visual verification until the deployed tenant is inspected.


## AW. P6-047 — Communication providers and centrally controlled 2FA
1. With no global 2FA configuration, login succeeds through the existing password-only flow and no OTP is generated or sent.
2. If 2FA is enabled but no supported delivery channel is configured, settings validation prevents activation; it must not silently fall back to password-only.
3. Only an authorized site administrator can read/update global provider and 2FA settings. Ordinary users cannot select or override the channel.
4. With 2FA enabled and a valid admin-selected channel, correct password validation creates a short-lived challenge but does not issue an authenticated cookie until a correct OTP is verified.
5. Reject incorrect, expired, reused, malformed and over-attempt OTPs; enforce per-account and per-IP throttling; do not disclose whether an account exists through challenge responses.
6. Verify OTPs are stored only as a one-way keyed digest or equivalent protected representation, never returned to the browser, and never written to logs. Challenge state is single-use and invalidated after success or expiry.
7. Provider credentials are encrypted/protected at rest and masked in admin responses. Test-send actions require administrator authorization and never expose secrets.
8. Exercise SMS, Bale and email adapters with deterministic fake providers; verify timeout, provider rejection, retry and delivery-log behavior without relying on live credentials.
9. Verify product-order and warranty-start events enqueue notifications according to admin-selected channels and that provider outages do not roll back the underlying business transaction.
10. Verify each event can enable multiple channels, disable all channels, and use an event-specific template with safe variable substitution; unknown template variables are handled safely.
11. Verify delivery logs contain event/channel/status/time/recipient and sanitized provider diagnostics, but no OTP value, provider secret or unnecessary personal data; retries are authorized and idempotent.
12. Generate and inspect EF migrations; run the full TypeScript, Playwright desktop/mobile, .NET build/publish and migration-script CI pipeline. Actual SQL application and live provider delivery remain deployment checks.


## P6-047a — Content Recipe discoverability
1. An authorized Administrator/SiteManager opening Management → Content sees the two canonical Recipes: content definitions and Persian test data.
2. The settings Recipe is identified as definitions/settings only; the test-data Recipe is identified as seed content and must run second.
3. Both links open OrchardCore's native Recipe list; the native Recipe engine reports execution result/errors.
4. Test-data Recipe is not run against production or a tenant containing valuable content; import is verified only on a clean disposable tenant.
5. Verify the existing Recipe validator and run the frontend build/CI. No successful tenant import or browser check is claimed without execution evidence.


## P6-047b — Communications configuration
1. Confirm only Administrator/SiteManager can access all `/api/admin/communications` routes; anonymous/customer requests are denied.
2. Create SMS, Bale and Email providers; verify duplicate channel/name pairs are rejected and provider records default to disabled.
3. Verify secret payloads are Data Protection-protected, never returned by GET/POST/PUT responses, and replaced only by submitting a new value. Ensure secret-like property names (password/token/secret/API key/credential) are rejected in general SettingsJson.
4. Verify invalid JSON, oversized values, unknown channels/events and duplicate event channels are rejected.
5. Verify event policy GET returns safe defaults for LoginTwoFactor, ProductOrderRegistered and WarrantyStarted; LoginTwoFactor cannot be enabled in this increment.
6. Verify event channel/template configuration persists but does not send messages before delivery adapters/outbox integration are implemented.
7. Generate and inspect the EF migration; do not apply it to production without deployment review. Continue with adapter, outbox, OTP lifecycle, order/warranty event and failure/retry tests.


## P6-047c — Durable notification outbox and order event
1. Order creation persists its outbox entries atomically with the order; validation/captcha/cooldown failures enqueue nothing.
2. Event policy disabled, missing channels, disabled/missing providers, or missing recipient causes a safe non-send result and no order rollback.
3. Dispatcher claims pending entries safely, records attempt count/timestamps and sanitized status, and applies bounded exponential retry; concurrent workers must not send the same claimed entry.
4. SMS/Bale HTTP adapters reject non-HTTPS endpoints, apply finite timeout, never log request credentials/body, and treat non-success provider responses as failures.
5. SMTP adapter validates host/port/from/to and uses TLS where configured; credentials are unprotected only in process memory and never returned or logged.
6. Delivery history and manual retry are Administrator/SiteManager-only; retry is denied for sent entries and after the maximum attempt count unless explicitly reset by an authorized action.
7. Delivery records never contain OTP values, full message bodies, provider secrets or raw provider responses; destination is masked in admin views.
8. LoginTwoFactor remains forced off. WarrantyStarted remains non-dispatching until an authoritative warranty activation event exists.
9. Generate migration SQL and run full CI. Live SQL migration and actual SMS/Bale/SMTP sends are deployment checks requiring owner credentials.

### P6-047c — Outbox and order notification implementation
1. Verify order creation and selected notification outbox entries commit in one database SaveChanges operation; invalid CAPTCHA/cooldown/product data creates no outbox entry.
2. Confirm disabled policy/provider, missing destination and missing provider create no external send and do not block order persistence.
3. Confirm SMS sends only to an absolute HTTPS endpoint, Bale sends to configured DefaultChatId, and Email uses configured SMTP host/from/port with TLS enabled by default.
4. Test provider rejection, timeout, invalid configuration and disabled/deleted provider; verify sanitized failure diagnostics and bounded exponential retries.
5. Verify concurrent worker claims do not dispatch the same pending item twice; stale Processing leases become eligible after five minutes.
6. Verify successful items become Sent and clear transient message payload; terminal failures become Failed and can be retried only by Administrator/SiteManager while a payload remains.
7. Verify the admin delivery-history endpoint masks destinations and excludes message bodies/secrets; test-send and retry require admin authorization.
8. Verify ProductOrderRegistered outbox creation is atomic with the order. WarrantyStarted remains unconnected until the real warranty lifecycle is implemented; LoginTwoFactor remains forced off.
9. Generate migration SQL and run complete CI; live database migration and real SMS/Bale/SMTP sends require owner credentials and deployment environment.


10. Enabling a provider for a channel deactivates any previously active provider in that channel, preventing duplicate fan-out from the same event policy.
11. Verify attempt count increments on claim, stale processing leases are reclaimed, and a crashed worker cannot retry indefinitely beyond the configured five attempts.
12. For Bale, verify both HTTP success and the provider response JSON `ok` flag; a 200 response with `ok=false` must be treated as a failed attempt.
