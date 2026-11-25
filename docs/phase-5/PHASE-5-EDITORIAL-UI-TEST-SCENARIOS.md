# Phase 5 — About, FAQ, News and Events verification

> Use a disposable Orchard Core tenant. Back up any tenant with existing content before re-importing the updated Recipes.

## Recipe and Content Definition
1. Run `node MyWebApp/Modules/MyWebApp.Content/Recipes/validate-recipe.mjs`.
2. Import the updated `MyWebAppContentSettings` Recipe, then `MyWebAppTestDataFa`.
3. Confirm 28 Content Types and 28 Content Parts; the test Recipe contains 703 items, including 46 Persian editorial items and the unchanged 219 SiteResource records per culture.
4. Confirm the twelve HomePage sections are ordered: Hero, About, News, Events, Services, Approach, Products, Gallery, Testimonials, FAQ, Contact, CTA.
5. Confirm all Content Picker references resolve to existing items of the allowed target type and same culture.

## About
1. Open the fa-IR AboutSection in Orchard Admin. Confirm `SummaryHtml` uses HtmlField / HTML editor and `Image` remains the introductory image.
2. Add, remove, and reorder AboutContentBlock items through the AboutSection Content Picker.
3. For each AboutContentBlock, edit its HTML Body, choose an image or video Media item, set MediaType, and select multiple AboutFeature items.
4. Add/edit/delete AboutFeature records and verify that the frontend renders the current set without code changes.
5. Open `/about/`: the intro summary and main image must appear first; repeatable blocks with their media and features must follow in configured picker order.
6. Verify old AboutSection Body and Feature1/Feature2 values remain a fallback when SummaryHtml/ContentBlocks are empty.

## FAQ
1. Create, edit, publish, and unpublish FAQItem records; Answer must use the HTML editor.
2. Add/remove/reorder FAQItem references in FAQSection.
3. Verify the homepage FAQ section only displays published items in the configured order and each answer renders its HTML.
4. Verify the FAQ accordion works with mouse and keyboard and is responsive in RTL and LTR.

## News and Events
1. Verify NewsSection and EventsSection are present in HomePage.Sections and are configurable independently (eyebrow, title, description, display count).
2. Verify the header menu contains News and Events links and About opens `/about/`.
3. Verify `GET /api/site/news-events` returns only published localized news/events and respects culture fallback.
4. Verify homepage News and Events cards link to their individual details.
5. Verify `/news/` and `/events/` show their corresponding listing; empty/loading/error states are understandable.
6. Open a detail URL generated from a card. The route uses a static-export-compatible query slug (for example `/news/detail/?slug=fa%2Fnews%2F...`); verify the detail endpoint resolves the active-culture item, body, image, dates, tags/author or event metadata/registration URL.
7. Request `GET /api/site/news-events/detail?type=news&slug=...` and the corresponding `type=event` request directly. Draft/unpublished items must return 404 and an unknown type/slug must not expose content.

## Existing contact form compatibility
1. Open the homepage contact section and confirm a server-issued CAPTCHA question is displayed.
2. Submit a valid message with the correct answer; expect success and one SQL row in `dbo.ContactMessages`.
3. Submit a wrong/expired answer; expect a readable error and a refreshed CAPTCHA challenge.
4. Confirm the contact form sends `captchaToken` and `captchaAnswer`; new messages must not become Orchard Content Items.

## Frontend and accessibility
- Run `npm run typecheck` and `npm run build` from `MyWebApp/Frontend`.
- Test homepage, About, News, Events, and both detail routes at mobile/tablet/desktop widths.
- Verify fa-IR RTL, en-US LTR, and ar-SA RTL direction; verify navigation, card links, media, FAQ keyboard interaction, reduced-motion behavior, and theme palette compatibility.
- Owner browser/API/Recipe tests are pending until run against the target tenant; source review alone is not runtime verification.

## P5-002 — Final navigation and visual interactions
1. Open About, News, Events, editorial detail, Products, Orders, Profile, Login and Register routes. Confirm the breadcrumb appears on secondary public routes, starts at Home, links parent levels, and marks the current page with `aria-current="page"`.
2. From a secondary page, activate each CMS-driven header and footer menu item whose URL begins with `#`. Confirm navigation returns to the homepage (preserving `/fa`, `/en`, or `/ar` prefix when present) and scrolls to the intended section. On the homepage, fragment links must remain in-page anchors.
3. In Orchard, set a service item's Icon field to `clipboard-list`, `calendar-days`, `chart-no-axes-combined`, and an unknown value. Confirm known names render their Lucide icon and unknown names render the safe Sparkles fallback.
4. Scroll slowly through Approach. Confirm its background image moves at a restrained rate, does not jitter, and remains static when `prefers-reduced-motion: reduce` is enabled.
5. Check every Hero slide theme with both image and video media. Confirm the underlying media is clearly visible while headings and CTA text remain legible.
6. Check Gallery at desktop (four columns), tablet (three columns), and mobile (two columns). Hover/focus a tile and confirm gentle zoom. Click a tile to open the full-screen viewer; test previous/next buttons, ArrowLeft/ArrowRight, Escape, backdrop click, and body-scroll restoration.
7. Run `npm install`, `npm run typecheck`, and `npm run build` from `MyWebApp/Frontend` after adding `lucide-react`.
8. Repeat breadcrumb, fragment navigation, gallery, and motion checks in fa-IR RTL, en-US LTR, and ar-SA RTL, plus the seven theme palettes.

Verification note: these are owner-run browser/build checks. Source-level changes alone do not establish successful runtime behavior.