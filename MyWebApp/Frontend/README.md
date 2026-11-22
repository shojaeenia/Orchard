# NewCms

NewCms is an independent Next.js frontend and static export project. The existing MyWebApp/frontend is intentionally kept unchanged.

## Run
- Development: npm install && npm run dev
- Type check: npm run typecheck
- Static production export: npm run build (output: out/)

## Routes
- Public homepage: /
- Product catalog: /products/
- Customer orders: /orders/
- Customer account and CRM notes: /profile/
- Login / registration / password change: /login/, /register/, /change-password/
- NewCms administration: /management/

The administration route deliberately uses /management/ instead of /admin/ because /Admin is reserved by Orchard Core's built-in admin UI.

## Architecture
- Orchard Core owns identity, credentials, roles, cookie authentication and the existing CMS.
- Operational data is stored in dedicated SQL Server tables through MyWebAppDbContext/EF Core.
- The NewCms frontend calls same-origin /api endpoints and uses cookie credentials.
- Next.js is configured for static export; no Next.js SSR is used.
- Existing MyWebApp/frontend remains separate and is not copied into or overwritten by NewCms.

## Data modules
Product groups; products; normalized specifications and FAQs; hero image/video slides; bilingual site settings and social/contact links; customer profiles; orders and status history; comment-only CRM customer feedback.

The SQL migration source is in MyWebApp/Data/Migrations. Applying it to a database is a separate, explicitly approved deployment step. Current UI/API work does not run SQL against a configured database automatically.
