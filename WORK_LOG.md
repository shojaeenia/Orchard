

## Phase 4 — Server-side contact storage, editorial content, and test data
### P4-001 — Work start — 2026-11-24
- User requested server-only changes; public UI work is explicitly paused. Do not modify homepage, header, menu, footer, or frontend components in this phase.
- Scope: replace new public contact-form submissions from Orchard Content Items with a SQL Server table; require the existing server-issued single-use CAPTCHA and rate limiting; add Orchard Content Types for News and Events; add Persian sample records to the existing fa-IR test-data Recipe; expose server APIs needed by the later client phase.
- Existing architecture audit: `POST /api/site/contact` currently creates a draft Orchard `ContactMessage` item; admin GET/status routes query/update Orchard items. `GET /api/captcha` and `ILocalCaptchaService` already provide five-minute single-use arithmetic CAPTCHA. `MyWebAppDbContext` is SQL Server-backed with hand-authored migrations. `ContactSection` is site configuration/content and will remain in Orchard; only submitted contact messages move to SQL.
- News/events will remain Orchard editorial content, with localization, draft/published workflow, and media support. The existing Recipe currently seeds 686 items and validates all Content Picker references and translations.
- No frontend files will be changed. Existing public form will need the subsequent client phase to send CAPTCHA token/answer; until that client change lands, its current request shape will be rejected by the newly secured endpoint.
