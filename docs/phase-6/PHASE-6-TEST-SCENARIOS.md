/* P6-014 — Approach keeps only the photographic depth plane; no decorative texture. */
html body .site .parallax-band { position:relative; isolation:isolate; overflow:hidden; }
html body .site .parallax-band::before { content:none !important; display:none !important; background:none !important; }
html body .site .parallax-band .parallax-bg {
  z-index:0;
  inset:-22% 0;
  background-attachment:scroll;
  background-size:cover;
  transform:translate3d(0,var(--parallax-image-offset,0px),0) scale(1.32);
  transform-origin:50% 50%;
  will-change:transform;
  animation:none !important;
}
html body .site .parallax-band .parallax-shade {
  position:absolute; z-index:1; inset:0; pointer-events:none;
  background:linear-gradient(90deg,rgba(14,22,29,.72),rgba(22,39,48,.38) 52%,rgba(14,22,29,.68));
}
html body .site .parallax-band .parallax-content { position:relative; z-index:2; transform:none; }
@media(prefers-reduced-motion:reduce) {
  html body .site .parallax-band .parallax-bg { transform:scale(1.18) !important; will-change:auto; animation:none !important; }
}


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
