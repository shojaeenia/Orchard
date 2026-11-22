# MyWebApp Recipes — disposable tenant verification

The module now contains two independent recipes. Import them in the order below on a disposable Orchard Core 3.0.1 tenant. Do not run these instructions against a tenant with important content without taking a backup first.

## Prerequisites

- Use a disposable tenant/database.
- Run the .NET 10 / Orchard Core 3.0.1 host with MyWebApp.Content deployed.
- Sign in as an Orchard administrator with content-definition, recipe, media-library, and GraphQL permissions.
- Do not upload placeholder images as if they were customer assets.

## Import order

1. Import **MyWebAppContentSettings** first. It enables the required features, sets DefaultCulture=fa and supported cultures fa/en/ar, adds the Anonymous GraphQL read permissions, and creates all 16 Content Types/Parts/Fields. It does not create sample Content Items.
2. Import **MyWebAppTestDataFa** second. It creates only 20 Persian (`fa`) sample Content Items. It is intentionally not a multilingual content seed.
3. Confirm the home route points to the seeded Persian HomePage.

## Content Definition checks

- Confirm the canonical content types exist: HomePage, SiteConfiguration, SiteMenuItem, HeroSection, HeroSlide, AboutSection, ProductShowcaseSection, GallerySection, TestimonialsSection, ContactSection, ProductCategory, Product, ProductSpecification, ProductFaq, Testimonial, ContactMessage.
- Confirm MediaFields use Orchard Media Library pickers; select actual assets after import.
- Confirm Product.Faqs and Product.Specifications only allow their corresponding content types.

## Persian sample-data checks

- Confirm all 20 seeded Content Items have LocalizationPart.Culture=fa.
- Confirm each ContentPicker reference resolves to another seeded fa item.
- Confirm the HomePage, SiteConfiguration, navigation, product, FAQ, category, testimonial and page sections are connected.
- Confirm no ContactMessage is seeded; real customer messages must be operational data.

## GraphQL checks

- Query HomePage, Product, HeroSlide, and SiteConfiguration using the fa culture.
- Confirm anonymous ExecuteGraphQL and ApiViewContent permissions expose only intended published public content.
- Confirm unpublished content and ContactMessage are not exposed to anonymous users.
- Confirm selected MediaField paths resolve through the tenant media URL pipeline.

## Result record

Record the tenant URL (without credentials), date, Orchard version, each recipe import result, GraphQL query result, and any errors here or in WORK_LOG.md. Do not mark runtime verification complete until these checks pass.
