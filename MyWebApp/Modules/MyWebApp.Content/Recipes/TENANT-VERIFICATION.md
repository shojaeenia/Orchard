# MyWebApp Recipe — disposable tenant verification

The source recipe is structurally validated, but this checklist must be completed against an actual Orchard Core 3.0.1 tenant before production use.

## Prerequisites

- Use a disposable tenant/database, not a tenant containing production or important content.
- Run the .NET 10 / Orchard Core 3.0.1 host with the MyWebApp.Content module deployed.
- Sign in as an Orchard administrator with content-definition, recipe, media-library, and GraphQL permissions.
- Do not upload placeholder images as if they were customer assets. Media selections can be tested with clearly named temporary test assets.

## Import

1. Open Orchard Core Admin → Configuration → Recipes.
2. Select **MyWebAppLandingSite** and execute the recipe.
3. Confirm the feature list includes Content Types, Content Fields, Media, Content Localization, Content Culture Picker, Localization, and GraphQL.
4. Confirm the default culture is fa and supported cultures are fa, en, ar.
5. Confirm the recipe completes without an error and the HomePage content item is set as the home route.

## Content Definition checks

- Confirm the canonical content types exist: HomePage, SiteConfiguration, SiteMenuItem, HeroSection, HeroSlide, AboutSection, ProductShowcaseSection, GallerySection, TestimonialsSection, ContactSection, ProductCategory, Product, ProductSpecification, ProductFaq, Testimonial, ContactMessage.
- Confirm Product.PrimaryImage is a single-image MediaField.
- Confirm Product.Gallery, AboutSection.Gallery, and GallerySection.Images are MediaFields with Multiple enabled and Gallery editor selected.
- Confirm HeroSlide.Media is a MediaField allowing Image and Video; HeroSlide.Poster is a single-image MediaField.
- Confirm SiteConfiguration.Logo/Favicon and ProductCategory.Image/Testimonial.Avatar are single-image MediaFields.
- In each media field, use the Orchard Media Picker to select assets from the Media Library. Confirm selected values are stored as MediaField Paths, not custom URL text fields.
- Confirm Product.Faqs and Product.Specifications only allow their corresponding content types.

## Localization and seed checks

- Confirm seed items exist in fa, en, and ar and that each culture's HomePage references only same-culture sections.
- Confirm the sample Product in each culture references FAQ and specification content items of the same culture.
- Confirm content picker relationships resolve and ordering fields are present for products, hero slides, specifications, FAQs, and testimonials.

## GraphQL checks

- Open the tenant's GraphQL endpoint using the configured Orchard GraphQL route.
- Verify anonymous ExecuteGraphQL permission is effective only for intended published public content.
- Query HomePage, Product, HeroSlide, and localized content in each culture.
- Confirm unpublished content and ContactMessage are not exposed to anonymous users.
- Confirm media paths resolve through the tenant's media URL pipeline.

## Result record

Record the tenant URL (without credentials), date, Orchard version, recipe import result, GraphQL query result, and any errors here or in WORKLOG.md. Do not mark runtime verification complete until these checks pass.
