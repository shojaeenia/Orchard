# Phase 2 — Owner Test Plan

**Purpose:** This document lists the manual verification steps to run in the target OrchardCore Tenant and SQL Server environment after the Phase 2 branch is reviewed and deployed.

**Execution ownership:** The project owner performs Recipe imports, Tenant CRUD, SQL execution, and browser/end-to-end tests. CI checks do not substitute for these environment-specific tests. No step in this document is marked as executed.

## 1. Fresh Tenant and Recipe import

1. Create/use a fresh OrchardCore Tenant with the configured SQL Server connection.
2. Import `MyWebAppContentSettings.recipe.json`.
3. In OrchardCore settings, confirm the default culture is `fa-IR` and supported cultures are `fa-IR`, `en-US`, and `ar-SA`.
4. Confirm these 21 Content Types exist:
   - HomePage, SiteConfiguration, SiteMenuItem
   - HeroSection, HeroSlide, AboutSection, ServicesSection, ServiceItem, ApproachSection
   - ProductShowcaseSection, GallerySection, TestimonialsSection, ContactSection, CallToActionSection
   - ProductCategory, Product, ProductSpecification, ProductFaq, Testimonial, ContactMessage, SiteResource
5. Import `MyWebAppTestData.fa.recipe.json`.
6. Confirm there are 686 seeded Content Items: 29 Persian editorial items plus 657 SiteResource items (219 for each of fa-IR, en-US, and ar-SA); also confirm three published HeroSlide items, six navigation items, and nine ordered HomePage.Sections references.
7. Confirm ContactMessage has no seeded item and is available for runtime submission.
8. Confirm no duplicate Content Item IDs, no broken Content Picker references, and no picker references to an unsupported target Content Type.

**Expected:** Settings import succeeds before data import; all seeded editorial items use `LocalizationPart.Culture = fa-IR`; each localized item has a LocalizationSet.

## 2. Localization and fallback

1. Open the homepage with the default `fa-IR` culture.
2. Request `/api/site/culture` and `/api/site/home`; confirm the response culture is `fa-IR`.
3. Create a translated SiteConfiguration, HomePage, all nine section items, and relevant child items in OrchardCore using `en-US`; associate each with the source LocalizationSet.
4. Repeat for `ar-SA`.
5. Switch culture using the language selector. Confirm it sends the full BCP 47 culture tag to OrchardCore's localized-content redirect.
6. Confirm header/footer menus, section order, hero slides, products, testimonials, and contact details all resolve in the selected culture.
7. Temporarily leave one child item untranslated. Confirm the server returns the complete default-culture item for that reference; it must not combine individual fields from two cultures.
8. Confirm a short path culture such as `/en` resolves to the Tenant's full culture tag, e.g. `en-US`, and the next API request uses that culture.

**Expected:** The server is the only authority for culture resolution. The frontend does not select among Fa/En/Ar field variants.

## 3. Homepage content management

1. In OrchardCore, reorder the HomePage.Sections picker and publish the HomePage.
2. Add, remove, and reorder ServiceItem references in ServicesSection.
3. Edit the AboutSection, ApproachSection, ProductShowcaseSection, GallerySection, TestimonialsSection, ContactSection, and CallToActionSection fields.
4. Add, remove, and reorder HeroSlide references in HeroSection.
5. Add media to the About image, Gallery, Approach background, and HeroSlide media fields.
6. Refresh the homepage after publishing.

**Expected:** The homepage follows HomePage.Sections order and the published Orchard content; section count and content are not hard-coded in Next.js.

## 4. UI resource localization

For each of `fa-IR`, `en-US`, and `ar-SA`:

1. Confirm OrchardCore contains 219 published `SiteResource` Content Items for the culture, with the same 219 unique keys and matching `LocalizationSet` values across cultures.
2. In the management content editor, create, edit, publish, and delete a disposable `SiteResource`; confirm duplicate Key values are rejected within the same culture and a translated key joins the existing LocalizationSet.
3. Request `/api/site/ui-resources`; confirm Orchard `SiteResource.Value` values override the application fallback dictionary. If a translation is absent, confirm whole-key fallback to the default culture.
   - Use the Tenant's canonical HTTPS origin. Expected final response: HTTP 200 JSON; the endpoint is anonymous. If the first response is 302, inspect its `Location` header and final destination before classifying it as failure. A redirect to login is different from the normal POST/redirect/GET after executing a Recipe in Orchard Admin.
4. Confirm the response culture matches the active culture and the resource dictionary contains common, auth, orders, profile, catalog, management-navigation, and order-status keys.
5. Open login, registration, change-password, product catalog, order, profile, and management pages.
6. Confirm labels, placeholders, status captions, and date formatting follow the active culture.

**Expected:** OrchardCore `SiteResource` Content Items are the editable source for UI resource values; ASP.NET Core resx dictionaries remain a safe fallback for missing keys and framework/application diagnostics. Orchard content is resolved on the server by active culture with default-culture fallback.

## 5. Product catalog and media

1. Request `/api/products` under each culture.
2. Confirm only one localized variant per product LocalizationSet is returned, with default-culture fallback where a translation is absent.
3. Confirm category, primary image, specifications, and FAQs resolve to the correct localized Content Items.
4. Change a product in OrchardCore, publish it, and refresh the catalog.

**Expected:** Product listing/detail pages consume the server API and do not query public Orchard GraphQL from the browser.

## 6. Order creation and snapshot behavior

1. Sign in as a customer and submit an order with multiple products and quantities.
2. Confirm CAPTCHA validation, order number generation, and the configured order rate-limit behavior.
3. Inspect the SQL `Orders` row: `Culture` must equal the active request culture.
4. Inspect `OrderItems`: ProductName, ProductDescription, ProductCode, UnitPrice, CurrencyCode, Quantity, and OrchardContentItemId must be snapshots from the selected localized product.
5. Change the source Product in OrchardCore and submit another order.
6. Confirm the previous order snapshot remains unchanged.
7. Attempt to submit a Product Content Item ID from a different culture when an active-culture variant exists.

**Expected:** The server rejects cross-culture Product IDs not returned by its active-culture catalog resolver. The order retains its creation culture and immutable product snapshots.

## 7. Customer profile and feedback

1. Register/sign in as a customer.
2. Update display name, phone number, and the single canonical Address field.
3. Confirm the customer profile API and SQL row contain `Address`, not AddressFa/AddressEn.
4. Submit a customer feedback note, with and without an associated order.
5. Confirm the feedback is linked to the customer profile and optional order.

**Expected:** Customer profile data is language-neutral; no language-suffixed address fields are used.

## 8. CRM surveys

1. In management, create a survey while the active culture is `fa-IR`.
2. Switch to `en-US` and create a translation with the same Code.
3. Repeat for `ar-SA`.
4. Confirm the SQL uniqueness rule permits the same Code once per Culture and rejects duplicate Code+Culture.
5. Publish the relevant culture variant and sign in as a customer.
6. Confirm the available-survey endpoint returns the active culture's variant, falling back to the Tenant default only when the active variant is absent.
7. Submit required and optional questions; confirm an empty optional follow-up is omitted and does not block survey creation.
8. Confirm responses and answers reference the correct Survey and Question records.
9. Confirm repeated-response rules and trigger-event rules still apply.

**Expected:** Survey title, description, and question text are canonical fields on a culture-specific survey variant. Survey questions inherit the culture from their parent survey; no Fa/En columns exist.

## 9. Contact messages and permissions

1. Submit a contact message from the public homepage.
2. Confirm it is saved as a draft ContactMessage item in OrchardCore.
3. Sign in as an Administrator/SiteManager and confirm the message appears in the management inbox.
4. Change its administrative status and confirm the draft is updated.
5. Sign in as a normal customer and confirm management endpoints are forbidden.
6. Confirm anonymous users cannot access administrative contact-message or operational endpoints.

**Expected:** ContactMessage is runtime-created, reviewable in OrchardCore, and protected by the intended roles.

## 10. SQL fresh-install verification

1. Review the idempotent SQL script generated by CI.
2. Apply the initial EF schema only to a fresh/empty target database, following the deployment procedure.
3. Confirm the nine operational tables and their current columns/indexes exist.
4. Confirm Orders.Culture and Surveys.Culture exist.
5. Do not run `20261122_FinalizeOrchardCatalog.sql` during fresh install. It is a conditional destructive retirement script for obsolete catalog tables, not a data migration, and is unnecessary when creating a fresh schema.
6. Confirm no legacy data migration job/script was added.

**Expected:** Fresh schema creation only; no legacy data transfer, mapping, or destructive retirement is performed.

## 11. SEO, routing, and final browser pass

1. Publish localized HomePage SeoTitle and SeoDescription values.
2. Confirm `/api/site/home` returns the culture-resolved SEO fields and the homepage updates document title and description after hydration.
3. Confirm header and footer routes are sourced from OrchardCore menu Content Items.
4. Confirm language switching preserves the intended page URL where OrchardCore supports the localized route.
5. Test desktop/mobile layout, RTL/LTR direction, media loading, forms, and empty states in all supported cultures.

**Static-export limitation:** The frontend is built with Next.js static export. The current implementation applies Orchard-provided title/description metadata after client hydration; this is not equivalent to server-rendered HTML metadata and may not be sufficient for every social crawler. If strict pre-rendered SEO metadata is required, the hosting layer must inject metadata into the static HTML per resolved culture or the frontend hosting model must move away from static export.

## 12. Sign-off record

Record the following after owner execution:

| Area | Result | Notes / evidence |
|---|---|---|
| Fresh Tenant + Recipe import | Not run | |
| fa-IR / en-US / ar-SA localization | Not run | |
| Default-culture fallback | Not run | |
| Homepage section CRUD/order | Not run | |
| UI resource localization | Not run | |
| Product catalog/media | Not run | |
| Multi-product order + snapshots | Not run | |
| Customer profile + feedback | Not run | |
| Culture-specific surveys | Not run | |
| Contact messages + permissions | Not run | |
| Fresh SQL schema | Not run | |
| SEO/routing/browser pass | Not run | |


### Authentication language selection
1. Open `/login/` with no culture cookie; verify the default culture is Persian and the selector displays فارسی.
2. Change the language to English; verify the page reloads, text becomes English, and the document direction is LTR.
3. Navigate from login to `/register/`; verify English remains selected and registration UI remains English.
4. Change to العربية on registration; verify Arabic UI and RTL direction, then navigate back to `/login/` and verify the selection persists.
5. Repeat for Persian. Verify login and registration requests still use the existing `/api/auth/login` and `/api/auth/register` contracts.
6. Verify the server's `/api/site/culture` response reports the matching full BCP 47 culture (`fa-IR`, `en-US`, or `ar-SA`) and that a reload keeps the selected culture.


### Login/register culture switching (OrchardCore-owned)
1. Open `/login/`, choose English, and verify the browser is redirected through `/RedirectToLocalizedContent` back to `/login/` with English selected.
2. Verify the `.AspNetCore.Culture`/Orchard culture selection persists after a full reload and the server APIs report `en-US`.
3. Navigate to `/register/` and verify the language remains English; repeat for Arabic (`ar-SA`) and Persian (`fa-IR`).
4. Verify no client-side language state is needed and no authentication request payload or identity behavior changes.

### Shared culture selector and catalog header
1. Open the homepage, login, registration, and `/products/` pages under each culture configured in OrchardCore.
2. Confirm every selector presents exactly the cultures returned by `/api/site/culture` and uses their display names rather than a frontend-maintained language list.
3. Switch culture from `/products/`; confirm OrchardCore redirects back to the catalog page and subsequent `/api/site/home`, `/api/site/ui-resources`, and `/api/products` responses use the selected culture.
4. Confirm the selector and header styling on the catalog match the homepage selector/header treatment.
5. Confirm text direction follows the `direction` returned by `/api/site/culture`, including any supported culture beyond the currently configured set.
6. Confirm catalog API failures display the active culture's `catalogLoadError` resource.



## Admin UI and public site shell refinements
- [ ] In Orchard Content Manager, create and edit a Content Item: verify each opens in a centered responsive modal; test field validation, Media/Content Picker, publish checkbox, save, cancel, close button, and backdrop dismissal.
- [ ] Open SiteResource items: verify the grid shows the “مقدار منبع” column and displays the correct Value for Persian, English, and Arabic records; verify other Content Type grids do not show this column.
- [ ] Verify public header/footer appear on the homepage, product catalog, and order page.
- [ ] Verify the public header/footer do not appear on management, profile, login, registration, and change-password pages.
- [ ] Verify the shared header/footer navigation, culture selector, media logo, and links work in each supported culture.

- [ ] In the management panel, verify CRM survey creation opens in a modal and successful save closes it; verify failed save preserves entered data and allows correction.
- [ ] Verify order status/message editing opens in a modal; successful save closes it and failed save leaves it open.
