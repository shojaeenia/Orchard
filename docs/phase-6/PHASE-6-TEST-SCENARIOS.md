# Phase 6 — Shared features, KPI, branches, Hero, Gallery, and product experience

> Execute CMS import scenarios only on a fresh disposable Orchard Core tenant/database. Never use a production tenant. The test-data Recipe is not an idempotent migration.

## A. Preflight and Recipe validation

1. Run `node MyWebApp/Modules/MyWebApp.Content/Recipes/validate-recipe.mjs` from the repository root. Expect 32 Content Types, 710 items, 657 SiteResource items, and 14 homepage sections. Any assertion failure blocks import.
2. Confirm Settings Recipe version `3.5.0` and Test Data Recipe version `1.8.0`.
3. Confirm there are 32 Content Types and 33 Content Parts.
4. Confirm the Test Data Recipe contains 710 unique ContentItemIds no longer than 26 characters.
5. Confirm 657 SiteResource items are split evenly across fa-IR, en-US, and ar-SA (219 each); every resource key/value must match the corresponding RESX source.
6. Confirm all Content Picker references resolve, target an allowed Content Type, and remain within the source culture.

## B. Shared Feature model

1. In Orchard Admin, open Content Definitions → Content Parts → Feature. Confirm the seven fields and order: Title, Description, Icon, Value, ValueType, DisplayType, Unit.
2. Confirm each field is a TextField and has a Persian display label.
3. Open AboutFeature and ProductSpecification definitions. Confirm both attach the same Feature part and present its fields in the same order.
4. Create an AboutFeature and a ProductSpecification. Enter different title, description, Lucide icon, value, value type, display type, and unit. Save/publish both.
5. Verify the public UI renders the same field contract for both content types; no type-specific fixed feature fields should be needed.
6. Exercise ValueType values: number, string, boolean, currency. Check that values and units remain legible and correctly formatted.
7. Exercise DisplayType values: normal, stars, percentage, progress. Confirm star count and progress values are clamped safely to their supported range.
8. Open AboutSection. Confirm the former fixed Feature1Title/Feature1Text/Feature2Title/Feature2Text fields are absent. Confirm AboutFeature picker/content references provide the dynamic feature list.

## C. KPI / statistics

1. Open StatisticsSection and confirm title, eyebrow, description, and Statistics picker.
2. Confirm the seed references three published Statistic items and the picker target type is restricted to Statistic.
3. Verify each Statistic can be authored with value, unit, Lucide icon, description, and display order.
4. On the homepage, confirm KPI cards render all three items with a clear hierarchy, responsive layout, and no overflow in RTL.
5. Add a fourth Statistic, publish it, add it to the section picker, refresh, and verify it appears without frontend code changes.
6. Remove one item from the picker (do not delete the Content Item) and confirm it no longer appears on the public homepage.

## D. Branches / representatives

1. Open BranchesSection and confirm title, eyebrow, description, and Branches picker.
2. Confirm the two sample Branch items represent one individual and one legal entity.
3. For an individual, verify first/last name, landline, mobile, and address are shown; for a legal entity, verify organization name is shown without a blank person-name label.
4. Verify phone values use `tel:` links where appropriate and long addresses wrap without breaking the card layout.
5. Add and publish a third Branch; add it to the section picker and verify the public list updates.
6. Remove a Branch from the picker and verify the item is hidden from the section but remains in CMS.

## E. Hero composition

1. Desktop ≥ 1024px: verify the image/video fills the Hero and the text, subtitle, description, and actions sit directly over the media rather than in a separate side panel.
2. Verify each Hero text/action element independently enters from a randomly selected left or right direction when the active slide changes; ensure the elements do not all share one animation direction.
3. Verify image and video slides remain clearly visible behind the copy; confirm the title area has a theme-colored animated texture and soft outward-fading shadow (no hard rectangular border), text contrast, clearly visible/clickable slide dots, slide transition behavior, and left/right/center CMS text positions.
4. Confirm each slide's CMS AnimationDuration value controls the media transition duration (including a non-default test value); do not confuse transition duration with the automatic 7-second rotation interval.
5. Test 1440px, 1280px, and 1024px widths; confirm left/right copy is inset only slightly from the physical screen edge, the dark copy surface is approximately 95% opaque, and there is no overlap, clipping, or horizontal scroll.
6. Mobile 320px, 375px, and 430px: verify full-bleed media remains visible with copy overlaid near the bottom, readable title and CTA, usable slide controls, colored title texture/shadow, and no media distortion.
7. Repeat in fa-IR RTL, en-US LTR, and ar-SA RTL.

## F. Gallery slideshow

1. Verify the selected/main image is displayed prominently above the thumbnail strip.
2. Click each thumbnail; confirm the selected image changes and selected-thumbnail state updates.
3. Confirm thumbnails have a restrained dimensional/perspective treatment with only a slight hover/selection lift, retain visible focus, and do not clip.
4. Verify the main Gallery image and thumbnails use `object-fit: contain` so complete images remain visible without cropping.
5. Click the main image; verify the lightbox displays the full image uncropped with `object-fit: contain` and centered sizing.
6. Verify keyboard focus and activation for thumbnails, previous/next navigation, and first/last image behavior.
7. Test 320px, 375px, 768px, and desktop widths; thumbnails must remain usable without causing page overflow.
8. Verify image alt text, loading behavior, and graceful behavior when the gallery has one image or no images.

## G. Product homepage/catalog/detail

1. Homepage product cards show a clear image, title, concise description, and selected feature chips when feature data exists.
2. Catalog cards maintain equal visual rhythm when a product has no image, no description, or no feature values.
3. Product detail displays all shared Feature fields and honors normal/stars/percentage/progress display types.
4. Verify boolean values, currency values, numeric values, and units render without malformed strings.
5. Verify cards and details are responsive in RTL and LTR; long product names and values must wrap.
6. Confirm existing product category filters, detail selection, and navigation still work.

## H. Regression and responsive checks

1. Verify all 14 homepage sections appear in the order asserted by the validator.
2. Verify secondary-page breadcrumbs, localized header fragment links, and culture prefixes remain functional.
3. Verify news/event cards and detail pages, FAQ interactions, contact form, and footer links remain functional.
4. Test all supported theme palettes; avoid fixed colors where theme variables exist.
5. Test reduced-motion preference; parallax and transitions must respect it.
6. Run frontend checks from `MyWebApp/Frontend`: `npm install`, `npm run typecheck`, and `npm run build`.
7. Run .NET checks from repository root: `dotnet restore MyWebApp/MyWebApp.sln` and `dotnet build MyWebApp/MyWebApp.sln --configuration Release`.
8. Perform the disposable-tenant import and API smoke checks described in `MyWebApp/Modules/MyWebApp.Content/Recipes/TENANT-VERIFICATION.md`.

## Verification record

Record each result as **Pass / Fail / Not Run**. Include:
- Git branch and commit SHA.
- Orchard Core/.NET versions.
- Settings/Test Data Recipe versions.
- Disposable tenant identifier (do not include credentials or secrets).
- Validator output.
- Recipe import result for each Recipe and any exception/log excerpt.
- Browser/device, culture, theme, and viewport for UI checks.
- API route, HTTP status, and a redacted response excerpt.

Do not mark the phase complete while Recipe import, frontend build/typecheck, .NET build, or critical browser checks remain unverified.


## I. Theme palettes and subtle background texture

1. Confirm the six original color themes remain available with their original identifiers and visual character: teal, blue, orange, red, burgundy, and indigo. The existing dark theme remains available as a separate seventh legacy option.
2. Confirm five additional industrial palettes are selectable: industrial navy/safety orange, cobalt/industrial yellow, olive/titanium, graphite/matte copper, and mineral blue/sand.
3. Confirm each new industrial palette uses five coordinated colors and verify the graphite/copper swatches remain exactly `#292c2d`, `#555b5c`, `#a16f51`, `#d1c6b8`, `#f0eee9`.
4. Switch through all 12 options from the homepage and secondary pages (including News and Products); verify the selected palette applies immediately and remains unchanged after navigating back to the homepage, refreshing, or opening another route.
5. Verify palette colors apply to buttons/links/forms/cards/header/footer, Hero overlay/highlight, and product/admin surfaces.
6. Confirm the subtle geometric texture is visible on the Hero media and site sections, remains low-contrast behind text/cards, follows the selected palette, and does not reduce readability or interfere with images and controls.
7. With reduced motion enabled, confirm Hero entry animation and thumbnail depth transitions are suppressed while all content remains visible.


## J. Approved section textures and randomized title entrances

1. Approach section: verify the supplied diagonal carbon-fiber/checker-inspired texture is visible, layered over the approach background, and remains subtle enough for the copy to read.
2. Hero: verify the title-area texture uses the active theme's colors, animates into view with the slide, and fades softly outward; confirm there is no hard border and the slide's photo/video remains a recognizable focal point on desktop and mobile.
3. Final CTA section: verify the irregular faceted Polygon texture is visible and palette-aware without reducing button/text contrast.
4. Other homepage sections: verify low-opacity diagonal bands and translucent geometric planes, with absolutely no dots appear over the section background without covering cards, imagery, or controls.
5. Verify section eyebrow/title headings independently choose top, bottom, left, or right entrance directions when first revealed; confirm timing is smooth, staggered, and not distracting.
6. Verify Hero eyebrow, title, subtitle, description, and CTA independently choose among all four entrance directions on slide changes.
7. Repeat with all 12 themes, fa-IR RTL and en-US LTR, and at desktop/tablet/mobile widths. Check no clipping, horizontal overflow, or contrast regressions.
8. Enable reduced-motion preference; all text must remain visible without entrance animation, while static textures remain legible.


## K. Four-zone homepage reference and Hero media rendering

1. Approach section: verify the supplied diagonal woven/checker texture with broad angled bands and no dots match the top-left reference; the Orchard-selected background image remains visible, especially toward the open/faded side; text stays readable in RTL and LTR.
2. Hero: verify each selected image displays as the full slide background and each selected video plays muted/looped/inline without being hidden by overlays. Test MediaField paths stored as relative `media/...`, root-relative `/media/...`, and absolute HTTP(S) URLs.
3. Hero copy: verify each active slide selects one of three related theme-colored texture variants, the radial shadow fades outward, and the background photo/video remains clearly recognizable.
4. Hero controls: verify the existing slide count and dot controls are unchanged and clickable, keyboard accessible, and horizontally adjacent as one centered group on desktop and mobile.
5. Final CTA: verify the dark irregular Polygon field with restrained warm accent resembles the bottom-left reference and maintains text/button contrast.
6. Other homepage sections: verify low-contrast diagonal planes and geometric bands without dots resemble the bottom-right reference, adapt to active themes, and do not cover media/cards/controls.
7. Verify all checks in fa-IR RTL and en-US LTR at desktop/tablet/mobile widths; include reduced-motion mode.


## L. Modular texture CSS and strict background-only scope

1. Confirm the five texture folders exist under `MyWebApp/Frontend/app/styles/textures`: `01-slides`, `02-default`, `03-approach`, `04-final-section`, and `05-header-footer`.
2. Confirm each folder composes its texture from the local files referenced by its `index.css`; Header and Footer remain separate CSS files in folder 05.
3. Search every texture stylesheet for dot grids, radial circle dots, halftone, point patterns, or equivalent motifs; expected result: none.
4. Confirm the Hero title background uses theme-colored diagonal layers and a soft outward fade; selected slide image/video remains visible and existing animation/controls are unchanged.
5. Confirm Default texture uses the bottom-right reference family (diagonal bands and translucent planes) on other homepage sections and public-page background surfaces.
6. Confirm Approach uses the supplied woven/checker diagonal reference; Final Section uses irregular polygon facets; Header/Footer use separate restrained diagonal background treatments.
7. Compare before/after CSS declarations: only background/texture-related properties may change. Typography, dimensions, spacing, borders, component shadows, positioning/layout, controls, animation behavior, and media rendering must remain unchanged.
8. Verify all 12 themes, fa-IR RTL, en-US LTR, desktop/tablet/mobile, and reduced-motion. Ensure decorative layers remain non-interactive and do not obscure content.


## M. Modern depth and directional texture refinement

1. Hero: inspect each slide at desktop and mobile. The theme-colored title texture must feather out on all edges into the selected image/video; no rectangular/rounded panel edge or abrupt contrast boundary. The actual slide media must remain clearly visible beneath and around the copy.
2. Header/Footer: verify the header sweep is weighted to one side and the footer treatment to the opposite side; patterns must be asymmetrical, non-tiled, and not visibly repeat across wide screens.
3. Approach: verify the three visual planes in order: selected background image (rear), moving diagonal texture (middle), and readable text (front). Scroll through the section and confirm a restrained depth/parallax effect without obscuring the image or copy. Check reduced-motion behavior.
4. Default: verify the revised angular glass planes and long diagonal cuts on other sections/pages; ensure low contrast and no dot, halftone, or point motifs.
5. Confirm all changes remain limited to background/texture layers and the Approach decorative plane; typography, component dimensions, spacing, cards, controls, media selection, and business behavior remain unchanged.


## N. Modern monochrome textures and three-speed Approach depth

1. Final CTA: verify the section texture is fully achromatic (graphite, smoke, silver); no blue, teal, or active-theme hue appears in its background or polygon facets. Confirm copy and CTA contrast remain clear across all 12 themes, including dark.
2. Header: verify the glass-ribbon texture is asymmetrical, concentrated toward one side, and remains visible over the translucent/compact public header surfaces without tiling.
3. Footer: verify the deeper angular facets are weighted toward the opposite side from the Header; confirm the texture remains visible over the theme footer surface and does not interfere with links or newsletter controls.
4. Default: scroll across consecutive homepage sections and public pages. The geometric field should feel continuous, with no obvious restart, hard edge, or texture seam at section boundaries. Verify the texture remains subtle behind cards and content.
5. Approach: while scrolling through the section, compare three planes: the background image drifts very slowly, the middle geometric texture moves at a noticeably faster but still restrained rate, and the foreground text follows normal page scrolling without independent animation. Confirm the text remains the topmost layer.
6. Repeat at desktop/tablet/mobile widths, fa-IR RTL and en-US LTR, and all themes. Enable reduced motion and confirm both moving planes become static while the text remains readable and in normal flow.
7. Confirm no decorative dots/halftone are introduced and no content, dimensions, spacing, media selection, controls, or business behavior changes.


## O. P6-013 — Remove Default/Footer textures, neutral Final CTA, and true Approach parallax

1. Scroll across adjacent homepage sections and public pages. Confirm Default decorative textures are absent: no geometric bands, planes, background texture canvas, or pseudo-element overlays. Verify section background colors and content layout remain unchanged and no visible seams are introduced by texture removal.
2. Inspect the Footer on desktop, tablet, and mobile. Confirm all decorative background textures are absent while the existing theme-driven footer surface, text, links, social controls, and newsletter remain intact.
3. Inspect the Final CTA under all 12 themes, including dark. Confirm its background is a blended graphite/smoke gradient with only grayscale tonal transitions. Its geometric texture must use light/shadow and transparency only; no blue, teal, orange, copper, active-theme hue, colored polygon, or colored accent may appear in the CTA background/texture.
4. Verify the Final CTA heading, eyebrow, body, and button remain legible against the neutral dark background at desktop/mobile widths and in RTL/LTR.
5. Scroll slowly through Approach. The background image must move in the same general direction as the page but at a visibly slower relative rate; the middle texture must move faster than the image but slower than the page; the foreground copy must remain in normal flow and move exactly with the page scroll (no independent parallax transform).
6. Scroll both down and up, pause, and change scroll speed. Confirm both parallax planes respond directly to scroll position without time-based drift, looping, or motion while the page is stationary. Confirm no abrupt jumps, clipping, or horizontal overflow.
7. Enable prefers-reduced-motion. Confirm the image and texture offsets become zero/static and copy remains in normal flow. Toggle the preference while the page is open if supported.
8. Repeat at desktop/tablet/mobile widths and fa-IR RTL/en-US LTR. Confirm the image remains visible, texture remains behind text, and text remains the topmost readable layer.
9. Run frontend `npm run typecheck` and `npm run build`; record CI separately. Browser visual checks must be marked pending unless actually performed.

## P. P6-014 — Persian dates, editorial sequence/pagination, storefront, and texture cleanup

1. Across News, Events, their detail pages, homepage editorial cards, profile order/history/feedback, and Management customer/order/feedback/message views, verify every visible date uses the Persian (Jalali) calendar. Check date-only values do not shift by one day in different time zones; check date-time values retain the correct local time.
2. On News and Events pages, verify the editorial hero is substantially shorter and does not dominate the first viewport on desktop/mobile.
3. Return 1–6, 7–12, and 13+ records from the existing endpoint. Verify the list preserves the exact server array order and visible ordinals are 01…N based on array position, not a JSON field, ID, or sort. Verify no pagination for six or fewer items and pagination appears at seven or more; previous/next and direct page buttons work, ordinals continue across pages, and navigation resets to page one after a fresh load.
4. Verify the homepage Product Showcase cards and /products/ catalog cards share the same modern responsive visual language, show image/category/title/summary/features clearly, and navigate to /products/{id} without a modal.
5. Open product details from both homepage and catalog. Verify the dedicated detail page resolves the correct API product by ID or Orchard content item ID and displays image, category, code, summary/description, technical specifications, FAQ, and order action. Verify add/decrease/increase quantity persists in the existing order cart and /orders/ continues correctly.
6. Verify Approach has no decorative texture pseudo-element or texture imports. Scroll up/down: only the enlarged background image moves subtly relative to the section; foreground text remains in natural page flow. Confirm no visible image edges or blank gaps at all viewport sizes and under reduced motion.
7. Verify Final CTA has no pseudo-element texture, polygons, or repeating geometry. Only a smooth grayscale blended gradient remains, with no theme hue tint in light/dark themes.
8. Check desktop/tablet/mobile, RTL/LTR, keyboard focus, and reduced motion. Run frontend TypeScript validation and static build; record full CI result separately. Browser visual verification must remain pending unless actually performed.