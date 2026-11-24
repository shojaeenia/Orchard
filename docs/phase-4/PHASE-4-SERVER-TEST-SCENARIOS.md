# Phase 4 — Server-side content verification

> Run against a disposable SQL Server database and disposable Orchard Core tenant. Do not apply schema/Recipe changes to production without a verified backup.

## Build and Recipe validation
- Run `node MyWebApp/Modules/MyWebApp.Content/Recipes/validate-recipe.mjs`.
- Run `dotnet build MyWebApp/Server/MyWebApp.csproj /p:SkipFrontendBuild=true` to validate the server independently of the paused frontend work.
- Generate an idempotent migration script with EF Core and inspect that it creates `dbo.ContactMessages`:
  `dotnet ef migrations script --idempotent --project MyWebApp/Server/MyWebApp.csproj --startup-project MyWebApp/Server/MyWebApp.csproj`.
- Apply the generated SQL to the disposable database; confirm `dbo.ContactMessages` and index `IX_ContactMessages_Status_CreatedUtc` exist.

## Contact form storage and CAPTCHA
1. Request `GET /api/captcha`; retain its `token` and answer.
2. Submit `POST /api/site/contact` with JSON fields `name`, `email`, `phone`, `subject`, `message`, `website` (honeypot), `captchaToken`, and `captchaAnswer`.
3. A valid request should return HTTP 202 and create one row in `dbo.ContactMessages`; verify the server-resolved `Culture`, `CreatedUtc`, and initial `Status=Unread`.
4. Submit with a missing, incorrect, expired, or reused CAPTCHA token; expect HTTP 400 and no new row.
5. Verify malformed email, missing required fields, and overlong values are rejected.
6. Verify the endpoint is rate-limited; repeated submissions from one IP should eventually return HTTP 429.
7. As Administrator/SiteManager, request `GET /api/admin/contact-messages`, then update a SQL-backed row with `PUT /api/admin/contact-messages/{id}/status` using `Read` or `Archived`. Verify `UpdatedUtc` and status in SQL.
8. If the tenant contains old Orchard `ContactMessage` items, confirm they remain visible in the admin response and their status can still be updated. New submissions must not create Orchard Content Items.

## News and Events Content Types
1. Import `MyWebAppContentSettings`, then `MyWebAppTestDataFa`.
2. Confirm the Content Types `NewsArticle` and `Event` exist with `TitlePart`, `AutoroutePart`, and `LocalizationPart`.
3. Create, edit, save as draft, publish, and unpublish one item of each type in Orchard Admin.
4. Verify NewsArticle fields: Summary, Body, Author, PublishDate, FeaturedImage, Tags.
5. Verify Event fields: Summary, Description, StartDateTime, EndDateTime, Location, RegistrationUrl, EventMode, FeaturedImage, Organizer.
6. Verify two Persian sample news and two Persian sample events are present, published, and have valid localized routes. Date/time values use ISO 8601.
7. Request `GET /api/site/news-events` in fa-IR, en-US, and ar-SA. Only published items should be returned; each localization set should resolve to the active culture or fall back to the configured default culture. Verify news are sorted newest-first and events by start date.
8. Confirm the existing HomePage, ContactSection, menu, footer, and other editorial content remain unchanged.

## Scope guard
- No frontend/UI files are part of this phase. The existing contact form will not send CAPTCHA fields until the later client phase; this is expected during the server-first transition.
