# Phase 2 — Implementation Design and Audit

**Date:** 2026-11-23  
**Branch:** `phase-2/implementation`  
**Baseline commit:** `bbb1550ab99ef15e12eaf009c351fe18691bfaf2`

## 1. Executive Summary

Phase 2 is an implementation workstream, not a documentation-only exercise. OrchardCore remains the authority for editorial Content Items and their translations. ASP.NET Core resolves the active culture and exposes culture-resolved content/UI resources. Next.js renders those responses and does not choose between parallel language-suffixed fields. SQL Server remains the operational store.

No legacy-data transfer is required. The initial schema is a fresh-install schema and may be adjusted before first deployment. The existing catalog-finalization SQL script is not part of fresh install and must not be run as a generic setup step.

## 2. P2-001 — Localization Audit (Completed)

### 2.1 OrchardCore Recipes and content definitions

The baseline content settings Recipe defined 16 Content Types. Phase 2 retains those types and adds four justified types because the baseline had no structured model for Services, Approach, and Call-to-Action sections:

- `HomePage`
- `SiteConfiguration`
- `SiteMenuItem`
- `HeroSection`
- `HeroSlide`
- `AboutSection`
- `ProductShowcaseSection`
- `GallerySection`
- `TestimonialsSection`
- `ContactSection`
- `ProductCategory`
- `Product`
- `ProductSpecification`
- `Testimonial`
- `ProductFaq`
- `ContactMessage`
- `ServicesSection`
- `ServiceItem`
- `ApproachSection`
- `CallToActionSection`

All editorial types except `ContactMessage` include `LocalizationPart`. The four added types are not duplicates: they model previously fixed homepage blocks and service cards as managed Content Items. The Persian sample Recipe has 22 Content Items and every seeded item currently has `LocalizationPart.Culture = "fa"`. It includes one `HomePage`, one `SiteConfiguration`, three `HeroSlide` items and the other section/catalog items. The current culture tag is `fa`; target tags will be full BCP 47 values, beginning with `fa-IR`, `en-US`, and `ar-SA` when those cultures are enabled in the Orchard Tenant.

The Recipe also contains `SiteConfiguration.ProfileAddressFa` and `ProfileAddressEn`; these are UI label strings, not distinct business facts, and must move to application UI resources.

### 2.2 Frontend audit

The homepage currently declares `Slide` and `Product` models with parallel `Fa`, `En`, and `Ar` properties. During GraphQL mapping it copies the same resolved Orchard value into all three language properties, then selects a property in the browser. This is redundant and incorrectly makes the client appear to own localization.

The homepage currently performs its own GraphQL request and sends a culture variable from the browser. It reads `SiteConfiguration`, `HeroSlide`, `Product`, and `Testimonial`, but does not resolve the configured `HomePage.Sections` relationship. The available `HeroSection`, `AboutSection`, `ProductShowcaseSection`, `GallerySection`, `TestimonialsSection`, and `ContactSection` content is therefore not the complete source of the rendered page.

The shared `loadSiteContent()` helper also performs a browser-side GraphQL query for UI strings stored in `SiteConfiguration`. Orders, login and profile pages consume it. Profile UI and profile data currently contain `AddressFa` / `AddressEn`; these represent one customer address, not translated editorial content.

The management page contains fixed Persian labels and a survey builder with `titleFa/titleEn`, `descriptionFa/descriptionEn`, and question `textFa/textEn` payloads. The customer profile page branches on those fields to choose question text.

The route folders `/en` and `/ar` are thin redirect pages; the root page also exposes a language selector that redirects through OrchardCore's `RedirectToLocalizedContent` route. The culture endpoint currently reports the current request culture and supported cultures, but the homepage then resolves content itself in the browser.

### 2.3 Server/API audit

- `/api/site/home` exists but currently queries the obsolete `LandingPage` type and returns a small subset of content; it does not implement the Homepage Sections contract.
- `/api/products` already inspects `LocalizationPart.Culture` and filters Product items, but returns both a canonical `name` and redundant `nameFa/nameEn` properties.
- `/api/newcms/profile` and `/api/profile` expose `AddressFa/AddressEn`.
- Survey endpoints and DTOs persist and expose language-suffixed titles, descriptions, question text, and follow-up prompts.
- Generic Orchard CMS management endpoints are schema-driven and should remain culture-aware without hard-coded localized field variants.

### 2.4 SQL audit

Operational entities are otherwise language-neutral. `CustomerProfile.AddressFa/AddressEn` should become one canonical `Address` field because an address is a single customer fact, not a translated CMS item.

Survey title/description and question/prompt text are genuinely culture-specific content. They should use one canonical property per value and a `Culture` field on the survey version. A unique key on `(Code, Culture)` identifies the translated survey variant. Questions inherit culture through their parent survey and must not duplicate a Culture column. Orders, order items, status history, feedback, survey responses, and answers remain language-neutral.

## 3. P2-002 — Canonical Orchard Content Model

1. Keep all existing Content Types and add only the four missing structured types: `ServicesSection`, `ServiceItem`, `ApproachSection`, and `CallToActionSection`. These are required because the baseline had no existing model for these homepage blocks.
2. Keep `LocalizationPart` on editorial types. A localized variant has one canonical field name and a full BCP 47 culture tag.
3. Use `LocalizationSet` to associate translations of the same logical content item.
4. Keep `ContactMessage` outside editorial localization. It is a user-submitted operational message, not a translated variant of another message.
5. Keep `SiteConfiguration` for site identity, contact details, social links, and navigation references. Remove UI-only labels and placeholders from this content type and serve them through application resources.
6. Keep `HomePage.Sections` as the ordered list of authoritative homepage sections. Reuse the existing section types and their picker relationships.
7. Keep `HeroSection.Slides`, `ProductShowcaseSection.Products`, and `TestimonialsSection.Testimonials` as the authoritative child relationships.
8. Product catalog fields and their localized display text remain in OrchardCore. OrderItem continues to snapshot product name/code/description/price/currency at order time.

## 4. P2-003 — Server Culture Resolution

- OrchardCore Tenant culture configuration is authoritative for the set of supported cultures.
- Resolve the request culture in ASP.NET Core/Orchard middleware; never accept an arbitrary browser-supplied culture as authoritative.
- The culture selector navigates through OrchardCore's localized-content route. The server validates the selected culture against the Tenant-supported culture list and persists it using the supported request-culture mechanism.
- API responses expose the resolved culture and only content items matching that culture.
- Exact-culture content is preferred. If a translated item is absent, fallback to the default Tenant culture only where explicitly permitted and report the actual content culture in the response. Never merge fields from different cultures into one item.
- Next.js sets document `lang` and `dir` from the resolved API response; it does not select localized fields or issue culture-filtered GraphQL queries.

## 5. P2-004 / P2-005 — Homepage Ownership and Contract

The `HomePage` item is the root page document. Its ordered `Sections` Content Picker is the only authority for which sections appear and in what order. It now supports Hero, About, Services, Approach, Product Showcase, Gallery, Testimonials, Contact, and Call-to-Action. ServicesSection references ordered ServiceItem Content Items. The server resolves each referenced section using the active culture and returns a normalized payload:

- `culture`: resolved request culture.
- `contentCulture`: culture of the returned root/section item.
- `page`: SEO title, SEO description, and resolved section order.
- `site`: brand identity, contact details, social links, header and footer navigation.
- `sections[]`: ordered typed section payloads. Each payload includes `contentType`, `contentItemId`, `displayText`, and canonical fields.
- `catalog`: culture-resolved products used by the homepage and product page.
- `testimonials`: only the selected items referenced by the TestimonialsSection.

The renderer handles each section type with a corresponding component. It must not hard-code section count, product count, testimonial star values, or the section order. Media URLs come from Orchard Media fields. Missing optional sections are omitted; required page configuration errors are visible and logged rather than silently replaced with unrelated static content.

## 6. P2-006 — SQL Culture Classification

| Entity | Culture decision | Reason |
|---|---|---|
| CustomerProfile | No Culture; one `Address` | A customer address is a business fact |
| CustomerOrder / OrderItem / OrderStatusHistory | No Culture | Transaction and immutable snapshot data |
| CustomerFeedback | No Culture | Customer-authored business record |
| CustomerSurvey | `Culture` required | Survey definition has localized wording |
| SurveyQuestion | Inherits parent Survey culture | Child text belongs to one survey variant |
| SurveyResponse / SurveyAnswer | No Culture | Responses are tied to a concrete survey version and are business records |

Use BCP 47 values and a unique index on `(Code, Culture)` for survey variants. Do not add a general LocalizationSet column to SQL.

## 7. P2-007 — UI Resource Localization

- Use ASP.NET Core localization resources (resx) for application chrome: labels, placeholders, validation, status captions, and action messages.
- Implemented `UiResource` resx dictionaries for `fa-IR`, `en-US`, and `ar-SA`, and a read-only `/api/site/ui-resources` endpoint that returns the request culture's resource dictionary.
- The shared account/catalog loader and homepage consume the server resource contract. Auth, orders, profile, product-catalog, and homepage chrome labels have been moved out of SiteConfiguration.
- Editorial marketing copy remains in OrchardCore Content Items. Remaining management-dashboard hard-coded labels/statuses are still part of the UI-resource audit and must be completed before P2-007 is marked Done.
- Editorial marketing copy remains in OrchardCore Content Items.
- Management UI labels/status captions must use the same resource contract; business status values remain culture-neutral enum/code values.

## 8. P2-008 — SEO, Navigation, Routes

- SEO title/description belong to the localized HomePage item and are returned by the server.
- Header/footer links are resolved from localized SiteMenuItem Content Items and their configured Content Picker references.
- Language switching uses OrchardCore localized content routes and preserves the current logical content route where a localized variant exists.
- The server controls culture cookies, redirects, and fallback. The client must not construct language-specific data models.
- HTML `lang`, `dir`, page title, and SEO metadata are set from server-resolved response data.

## 9. P2-009 — Target API/Frontend Rules

- Remove all language-suffixed DTO and view-model properties (`Fa`, `En`, `Ar`).
- Return canonical names such as `name`, `description`, `title`, `questionText`, and `address`.
- Include culture metadata only where it materially describes the selected localized record.
- Never copy the same value into multiple language properties.
- Never use client-side fallback from one language's field to another.

## 10. P2-010 — User-Run Verification Scenarios

1. Import the content settings Recipe, then the Persian test-data Recipe into a fresh Orchard Tenant.
2. Confirm the 20 Content Types and their expected fields exist; confirm ContactMessage is not seeded.
3. Confirm each editorial item has LocalizationPart.Culture and a LocalizationSet; seed culture is `fa-IR`. Create English and Arabic variants using `en-US` and `ar-SA` and associate them with the Persian source item.
4. Configure supported cultures in Orchard Tenant settings; verify unsupported culture values are rejected.
5. Load the homepage in each supported culture; verify only that culture's HomePage, SiteConfiguration, sections, slides, products, menus, and testimonials are returned.
6. Remove one translated section variant and verify the documented fallback behavior without mixed-language fields.
7. Reorder HomePage.Sections and verify rendered section order changes without frontend code changes.
8. Add/remove a HeroSlide, Product, and Testimonial in Orchard and verify the public page reflects the changes.
9. Change SEO title/description and navigation links in Orchard and verify rendered metadata and routes.
10. Create a customer profile and verify a single Address value is saved and returned.
11. Create two survey variants with the same Code but different Culture values; verify uniqueness and correct localized rendering.
12. Submit a survey response in each culture and verify each response attaches to the correct survey variant and analytics aggregate correctly.
13. Verify no SQL legacy data migration is run; verify the initial migration creates the intended fresh schema.
14. Verify contact messages remain culture-neutral and are created as drafts for editorial review.
15. Verify role-protected CMS/admin endpoints remain inaccessible to anonymous users and accessible to authorized roles.

## 11. P2-011 — Fresh Install and Existing DDL Script

The existing `20261122_FinalizeOrchardCatalog.sql` is a conditional schema-retirement/DDL script. It drops legacy SQL catalog/site-content tables and removes the obsolete OrderItems.ProductId relationship while adding the Orchard content-item snapshot columns. It does not transfer business records, but it is destructive to the named legacy tables.

The initial EF migration already defines the current OrchardContentItemId/ProductDescription/UnitPrice/CurrencyCode OrderItem columns and does not create the obsolete catalog tables. Therefore the finalization script is not required for a fresh install. It must not be executed as part of the fresh setup flow. It is retained as historical/manual DDL only unless a separately approved environment-specific schema retirement is ever required.

## 12. Implementation and Verification Boundary

Code and documentation changes are made on `phase-2/implementation`. The repository checkout could not be cloned in the current execution environment because DNS resolution for github.com is unavailable; changes are therefore applied through the connected GitHub interface. Do not report local .NET/Next.js builds as passed unless an actual runner executes them. Live Orchard Tenant imports, SQL execution, CRUD, and browser verification remain user-run operations and are covered by the scenarios above.
