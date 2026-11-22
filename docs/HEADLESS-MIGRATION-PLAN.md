# Orchard-first Headless CMS — implementation plan

Date: 2026-11-22
Status: Canonical Recipe v2.1.0 committed; structural validation passed. Disposable-tenant runtime verification is still pending.

## User clarification: new system, no legacy data

The user confirmed there is no existing business/content data to migrate. Therefore:
- Do not create a legacy data import/mapping process.
- Do not retain SQL Products/ProductGroups/ProductSpecifications/ProductFaqs/HeroSlides/SiteSettings for backward compatibility.
- Once the Recipe is verified on a disposable tenant, simplify the initial SQL schema and EF model directly.
- Orders remain in SQL, but OrderItem must reference Orchard Product by ProductContentItemId (string) from the first clean schema. Preserve immutable ProductCode and ProductName snapshots, plus any agreed price/variant snapshots. Do not create a SQL Product FK/table.
- Customer identity remains Orchard Core Identity; customer profile, order, status history, feedback, and survey response records remain SQL operational data where they are needed.

## Canonical Orchard content types

The Recipe is the single source of truth for public website content definitions:
- HomePage, SiteConfiguration, SiteMenuItem
- HeroSection, HeroSlide
- AboutSection, ProductShowcaseSection, GallerySection, TestimonialsSection, ContactSection
- ProductCategory, Product, ProductSpecification, ProductFaq, Testimonial
- ContactMessage (inbound form submissions; excluded from public GraphQL schema)

Localized website content uses Orchard Content Localization for fa, en, and ar. The Recipe seeds a sample localized homepage, sections, product, specification, and FAQ for each culture.

## Orchard Media ownership

All authored media references must be Orchard MediaField values:
- Single image: MediaField, Multiple=false, Editor=Standard.
- Multi-image album: MediaField, Multiple=true, Editor=Gallery.
- Hero media: MediaField, MediaTypes=[Image, Video]; poster: single-image MediaField.
- Product primary image and gallery, category image, site logo/favicon, About image/gallery, GallerySection images, testimonial avatar all use MediaFields.
- No manually authored ImageUrl, MediaUrl, PosterUrl, ImagesJson, GalleryJson, or similar URL-array fields are part of canonical Content Parts.
- Standard and Gallery editors select existing Orchard Media Library assets through the Media Picker; Gallery supports visual ordering.

## GraphQL exposure and privacy

- Orchard GraphQL is enabled; Anonymous has ExecuteGraphQL for public published content.
- ContactMessage contains personal data and is hidden from GraphQL schema through GraphQLContentOptions.
- The disposable tenant must verify the generated schema and prove ContactMessage is not queryable anonymously.
- Do not expose order, customer, CRM, internal notes, or unpublished content through public GraphQL.
- Review query depth/complexity and anonymous content visibility before production.

## Recipe validation and tenant test

- Recipe version: 2.1.0.
- Content types: 16.
- Localized seed content items: 30.
- Orchard MediaFields: 11.
- validate-recipe.mjs checks feature activation, required content types/fields, MediaField editor rules, no legacy media URL fields, localized seed data, unique content IDs, and ContentPicker references.
- TENANT-VERIFICATION.md contains the disposable tenant import and verification checklist.
- Source-level JSON and relationship checks passed in this work session.
- Runtime tenant execution has NOT been performed: repository access does not provide a running disposable tenant or its database/admin session.

## Next implementation sequence

1. Import Recipe v2.1.0 into a disposable Orchard Core 3.0.1 tenant and complete the checklist.
2. After the tenant passes, remove SQL-owned public content entities/endpoints from the clean initial EF model and migration: Products, ProductGroups, ProductSpecifications, ProductFaqs, HeroSlides, SiteSettings.
3. Keep operational tables: CustomerProfiles, Orders, OrderItems, OrderStatusHistory, CustomerFeedback, Surveys, SurveyQuestions, SurveyResponses, SurveyAnswers (review CRM scope separately).
4. Change clean OrderItem schema to ProductContentItemId (string) plus immutable product snapshots; validate published Orchard Product before accepting an order.
5. Remove/deactivate legacy content CRUD endpoints that accept media URLs or store duplicate product/slide/site settings data.
6. Switch Next.js from hardcoded/REST content to GraphQL runtime rendering by culture. Use a component registry only for presentation; page sections, copy, order, media, and product content come from Orchard.

## Safety / status

No SQL database or Orchard tenant has been changed. No production or legacy data exists to migrate per user clarification. The tenant import and runtime GraphQL/media picker checks remain a required gate; do not mark them complete until performed against a real disposable tenant.
