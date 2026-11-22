# NewCms Frontend

NewCms is a Next.js 15 presentation layer. It owns the visual theme, responsive layout, and client-side interaction only; it is not a second CMS or a translation catalog.

## Run
- Development: `npm install && npm run dev`
- Type check: `npm run typecheck`
- Static production export: `npm run build` (output: `out/`)

## Routes
- Public homepage: `/` (Persian default), `/en/` (English), `/ar/` (Arabic)
- Product catalog: `/products/`
- Customer orders: `/orders/`
- Customer account and CRM notes: `/profile/`
- Login / registration / password change: `/login/`, `/register/`, `/change-password/`
- NewCms administration: `/management/`

The administration route deliberately uses `/management/` instead of `/admin/` because `/Admin` is reserved by Orchard Core.

## Ownership and localization
- Orchard Core is the single source of truth for public content, page copy, navigation, media, localization, supported cultures, and current request culture.
- Supported cultures are configured in Orchard Core Localization: Persian (`fa`), English (`en`), and Arabic (`ar`).
- The Orchard Content Culture Picker performs language switching and persists the selected culture with its culture cookie. Next.js does not maintain an independent language preference or translation dictionary.
- The homepage reads the server-selected culture from `/api/site/culture` and requests localized SiteConfiguration, HeroSlide, Product, and Testimonial content from Orchard's same-origin `/api/graphql` endpoint.
- Navigation labels and URLs, shared UI labels, contact/social details, hero copy/media, product copy/media, and testimonials are stored as localized Orchard Content Items/Fields. The Recipe provisions the initial localized content; editors maintain it in Orchard Admin.
- Next.js derives only presentation attributes such as `lang` and `dir` from the server-selected culture and renders the returned content.

## Operational workflows
- Orchard Core owns identity, credentials, roles, cookie authentication, and CMS content.
- Transactional and CRM data remains in dedicated SQL Server tables through `MyWebAppDbContext`.
- The frontend uses same-origin operational APIs for authentication, order submission, and contact-message submission. These APIs do not own public site translations or public content.
- Static export is retained for the theme assets; CMS data is fetched at runtime from the same ASP.NET/Orchard origin, so CMS edits do not require rebuilding the frontend.

## Validation and deployment
- Validate the canonical Recipe with `node MyWebApp/Modules/MyWebApp.Content/Recipes/validate-recipe.mjs` from the repository root.
- The Recipe must be imported into an authorized disposable Orchard tenant before production use. Confirm GraphQL fields and the Culture Picker route against the actual Orchard 3.0.1 tenant; source-level checks alone do not prove runtime schema compatibility.
- Applying SQL migrations remains a separate, explicitly approved deployment step.
