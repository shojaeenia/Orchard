# Phase 6 — Shared features, statistics, branches and public UX verification

> Use a disposable Orchard Core tenant and back up any tenant with existing content before importing updated Recipes. The Content Settings Recipe is additive for new definitions; existing AboutFeature records are not automatically converted or deleted. On an upgraded tenant, create equivalent Feature items, copy each old record's title/description/icon, set the value/type/display/unit fields, repoint AboutSection/AboutContentBlock pickers to the new Feature IDs, verify the public pages, and only then decide whether legacy records can be archived.

## 1. Recipe and content definitions
1. Run `node MyWebApp/Modules/MyWebApp.Content/Recipes/validate-recipe.mjs`.
2. Import `MyWebAppContentSettings`, then `MyWebAppTestDataFa`.
3. Confirm 33 Content Types and 33 Content Parts; test data contains 712 items, including 55 Persian content items and 657 SiteResource translations (219 per culture).
4. Confirm the 14 HomePage sections include StatisticsSection and BranchesSection in the configured order.
5. Confirm all Content Picker references resolve to existing items of the permitted type and same culture.

## 2. Shared About/Product Feature
1. Open a Feature item. Verify Title, Description, Icon, Value, ValueType, DisplayType, Unit and DisplayOrder are editable.
2. Use ValueType values `number`, `string`, `boolean`, `currency`; use DisplayType values `stars`, `percentage`, `progress`, `normal`.
3. Confirm AboutSection.Features and AboutContentBlock.Features both allow Feature items.
4. Confirm Product.Features allows Feature items.
5. Confirm AboutSection no longer exposes Feature1Title, Feature1Text, Feature2Title or Feature2Text.
6. Confirm the legacy AboutFeature Content Type is non-creatable but remains listable for safe manual migration; new pickers must only allow Feature.
7. Verify homepage About and /about/ render icon, title, description, value, unit, stars, percentage and progress presentations.
8. Verify /api/products returns the new features array, sorted by DisplayOrder, without breaking the legacy specifications/FAQ fields.

## 3. Hero slide UX
1. Confirm each slide uses 30% text and 70% media on desktop.
2. Verify images and videos both fill the media pane without distortion; overlay opacity remains subtle and CMS-controlled.
3. At mobile widths, confirm the image/media is presented first and the text/CTA panel follows in a readable stacked layout.
4. Test all slide dots, autoplay behavior if enabled, CTA links, RTL/LTR, and reduced-motion preferences.

## 4. Gallery slideshow
1. Select a GallerySection with at least four images.
2. Confirm one large featured image is shown above a horizontal thumbnail strip.
3. Click each thumbnail and verify the featured image changes and the active thumbnail is marked.
4. Test previous/next controls, opening the full-screen viewer, arrow keys, Escape, backdrop close, and scroll restoration.
5. Check desktop, tablet and narrow mobile widths in RTL and LTR.

## 5. Statistics / KPI
1. Create, edit, publish and unpublish Statistic items.
2. Add/remove/reorder Statistic references in StatisticsSection.
3. Verify number, string and currency values, units, Lucide icons and descriptions render correctly.
4. Verify KPI cards remain readable with two/four-column responsive layouts and do not show draft items.

## 6. Branches
1. Create one individual Branch and one legal Branch.
2. For individual records, verify FirstName and LastName; for legal records, verify OrganizationName.
3. Verify Landline, Mobile and Address display correctly and phone values use `tel:` links.
4. Add/remove/reorder Branch references in BranchesSection; unpublished branches must not appear.

## 7. Product presentation
1. Verify homepage product cards show image, category/code, summary and up to two shared feature highlights.
2. Verify product catalog cards have consistent image framing, hover treatment, feature highlights and responsive spacing.
3. Open product details and verify image, description, shared features, legacy specifications and FAQ remain visible.
4. Add/increase/decrease/remove products from the cart; confirm the cart behavior and product IDs are unchanged.

## 8. API, culture and verification
1. Request `GET /api/site/home` and verify StatisticsSection, BranchesSection, AboutSection.features, and AboutContentBlock.items are populated with published localized content.
2. Request `GET /api/products` and verify each product includes `features`, with culture fallback matching the active Tenant culture.
3. Verify fa-IR RTL, en-US LTR and ar-SA RTL; do not send client-selected culture to replace server resolution.
4. Run `npm run typecheck` and `npm run build` in `MyWebApp/Frontend`; run `.NET build` for the server/host.
5. Import both Recipes and perform CRUD/publish checks in a disposable tenant; test desktop/tablet/mobile and keyboard interaction in a browser.

**Verification note:** Source edits and JSON structural audits do not establish a successful Recipe import, API runtime, .NET build, frontend build, or browser test. Record owner-run results separately.
