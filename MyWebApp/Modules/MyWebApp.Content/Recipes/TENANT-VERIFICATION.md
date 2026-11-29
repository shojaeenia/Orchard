# MyWebApp Recipes — Phase 6 disposable-tenant verification

> **Safety:** Import only into a newly created disposable Orchard Core tenant/database. Never use a production tenant or a tenant containing valuable content. Take a database backup before any repeat import. The test-data Recipe is a seed, not an idempotent content migration.

## Prerequisites

- The deployed host uses the repository's pinned Orchard Core version (currently Orchard Core 3.0.1) and .NET 10.
- The `MyWebApp.Content` module is deployed and enabled.
- Administrator access to Orchard Admin and recipe import.
- A fresh tenant and a fresh database (recommended); note its base URL and tenant identifier.
- Required media files referenced by the seed are present in the deployed media store. Missing optional media must be recorded separately from recipe import success.

## Validate before importing

From the repository root:

```bash
node MyWebApp/Modules/MyWebApp.Content/Recipes/validate-recipe.mjs
```

Expected final summary:

```text
Recipes OK: 32 content types; 710 test items (including 657 localized SiteResource items); DefaultCulture=fa-IR; 14 ordered homepage sections.
```

A non-zero exit code means stop; do not import. The validator checks JSON parsing, definitions, shared Feature contract, legacy About-field removal, content counts, culture, localization resource parity, Content Picker references and target types, Hero slide references, and homepage section ordering.

## Import order

1. In Orchard Admin on the disposable tenant, import `MyWebAppContentSettings.recipe.json`.
2. Wait for the recipe execution to finish and inspect its result/error message. Confirm the tenant returns to Admin normally.
3. Import `MyWebAppTestData.fa.recipe.json`.
4. Inspect the result/error message again. Do not interpret an HTTP redirect alone as success or failure; verify the destination page and the resulting content.
5. Do not re-import the test-data Recipe into the same tenant without restoring the original clean database. It creates seeded Content Items and is not intended as an update/merge operation.

## Expected definitions and seed inventory

- **32 Content Types** and **33 Content Parts**.
- **710 Content Items** total:
  - 657 `SiteResource` items: 219 each for `fa-IR`, `en-US`, and `ar-SA`.
  - 53 Persian content/editorial items, including 3 HeroSlide, 2 NewsArticle, 2 Event, 3 AboutFeature, 2 AboutContentBlock, 3 FAQItem, 3 Statistic, and 2 Branch items, plus their sections and related site content.
- **14 ordered homepage sections**:
  1. HeroSection
  2. AboutSection
  3. StatisticsSection
  4. NewsSection
  5. EventsSection
  6. BranchesSection
  7. ServicesSection
  8. ApproachSection
  9. ProductShowcaseSection
  10. GallerySection
  11. TestimonialsSection
  12. FAQSection
  13. ContactSection
  14. CallToActionSection

## Content Definition checks

### Shared Feature

- Confirm the reusable `Feature` Content Part contains exactly these TextFields, in this order:
  1. `Title`
  2. `Description`
  3. `Icon`
  4. `Value`
  5. `ValueType`
  6. `DisplayType`
  7. `Unit`
- Confirm both `AboutFeature` and `ProductSpecification` attach the shared `Feature` part.
- Confirm editor field labels are Persian and that the field order is shared by both Content Types.
- Confirm `ValueType` values used by the UI are `number`, `string`, `boolean`, and `currency`.
- Confirm `DisplayType` values used by the UI are `stars`, `percentage`, `progress`, and `normal`.
- Confirm `AboutSection` no longer defines or stores `Feature1Title`, `Feature1Text`, `Feature2Title`, or `Feature2Text`.

### Statistics / KPI

- Confirm `StatisticsSection` has a Content Picker to `Statistic` items.
- Confirm the seeded section references exactly three published `Statistic` items.
- Confirm each statistic exposes value, unit, Lucide icon, description, and display order.
- Create a fourth statistic, publish it, add it to the section picker, and confirm the public page reflects the new item after refresh.

### Branches / representatives

- Confirm `BranchesSection` has a Content Picker to `Branch` items.
- Confirm the two seeded records cover both `individual` and `legal` entity types.
- Confirm fields: entity type, first name, last name, organization name, landline, mobile, address, and display order.
- Verify the individual record displays a person's name and the legal record displays the organization name.
- Create and publish a third branch, add it to the section picker, and confirm the public list reflects it.

## Content and localization checks

- Confirm HomeRoute points to the seeded fa-IR `HomePage`.
- Confirm all 14 HomePage section references resolve and appear in the exact order above.
- Confirm three HeroSlide items are published, referenced exactly once, and ordered 1–3.
- Confirm two NewsArticle and two Event items are published and have valid localized routes.
- Confirm AboutSection contains an HTML summary and two AboutContentBlock references; AboutFeature items are dynamic Content Items.
- Confirm FAQSection references three FAQItem items.
- Confirm every Content Picker target exists, is an allowed target Content Type, and has the same culture as its source item.
- Confirm all 53 non-resource seed items use `LocalizationPart.Culture=fa-IR`.
- Confirm each supported culture has exactly 219 unique SiteResource keys, with matching LocalizationSets across translations and values matching the checked-in RESX files.

## Public/API smoke checks

Run these against the disposable tenant after import and host startup:

- Open the localized homepage for `fa-IR`; confirm the Hero, About, KPI, News, Events, Branches, Services, Products, Gallery, FAQ, Contact, and CTA sections load.
- Open the About page; verify its dynamic feature list and HTML summary.
- Open the product listing and a product detail; verify shared feature values and their selected display modes.
- Open a news detail and an event detail; verify route, title, image, and localized content.
- Verify `GET /api/site/ui-resources` returns HTTP 200 and the expected culture/resource JSON.
- Verify the homepage content API includes the StatisticsSection and BranchesSection records and product feature fields.
- Verify the product details API exposes Feature fields: title/label, description, icon, value, value type, display type, and unit.
- Verify API responses contain only published content for the requested culture.

## Import failure handling

- Capture the exact Recipe execution error and relevant server log excerpt (remove secrets, cookies, tokens, and personal data).
- If the Settings Recipe fails, do not run the Test Data Recipe.
- If Test Data fails after Settings succeeds, discard the disposable tenant/database and recreate it before retrying; do not attempt repeated partial imports on the same tenant.
- Record Orchard Core version, recipe filename/version, tenant culture, failing step, and exception.
- A successful static validator is not proof of a successful OrchardCore runtime import. Record those outcomes separately.
