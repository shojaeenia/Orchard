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

1. Desktop ≥ 1024px: verify text occupies approximately 30% and media approximately 70% of the Hero composition; the media must remain the dominant visual.
2. Verify image and video slides, overlay contrast, controls, and slide transition behavior.
3. Test 1440px, 1280px, and 1024px widths; confirm no overlap, clipped text, or horizontal scroll.
4. Mobile 320px, 375px, and 430px: verify the modern stacked/mobile layout, readable title and CTA, usable slide controls, and no media distortion.
5. Repeat in fa-IR RTL, en-US LTR, and ar-SA RTL.

## F. Gallery slideshow

1. Verify the selected/main image is displayed prominently above the thumbnail strip.
2. Click each thumbnail; confirm the selected image changes and selected-thumbnail state updates.
3. Verify keyboard focus and activation for thumbnails; confirm visible focus treatment.
4. Verify previous/next navigation if provided, and ensure the first/last image behavior is intentional.
5. Test 320px, 375px, 768px, and desktop widths; thumbnails must remain usable without causing page overflow.
6. Verify image alt text, loading behavior, and graceful behavior when the gallery has one image or no images.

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
