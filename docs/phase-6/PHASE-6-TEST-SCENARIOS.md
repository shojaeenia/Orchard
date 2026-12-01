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
