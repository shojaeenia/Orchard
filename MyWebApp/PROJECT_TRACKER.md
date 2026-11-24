

## P4-001 — Server-side contact storage, news/events content, and test Recipe — In Progress
- [ ] Store public contact submissions in SQL Server rather than Orchard ContactMessage Content Items; require server CAPTCHA and rate limiting.
- [ ] Move admin contact-message listing/status APIs to the SQL table.
- [ ] Add Orchard NewsArticle and Event Content Types with localized editorial fields and media.
- [ ] Add Persian sample news and event records to MyWebAppTestDataFa Recipe.
- [ ] Add public read APIs for published news and events, culture-resolved by Orchard localization.
- [ ] Update Recipe validator and tenant verification instructions.
- [ ] Build/validate Recipe and server; SQL migration execution and tenant Recipe import remain owner-run verification.
- Scope excludes all frontend/UI files until the next client phase.


- [x] Added a dedicated `dbo.ContactMessages` SQL entity/table migration and moved new contact submissions/admin status operations to EF Core; existing Orchard contact records remain visible through a compatibility read/update path.
- [x] Reused the existing single-use server CAPTCHA service and rate-limiting policy for public contact submissions.
- [x] Removed the `ContactMessage` content type/part from the settings Recipe for new tenants; retained the Orchard GraphQL hiding rule for any legacy items.
- [x] Added localized Orchard `NewsArticle` and `Event` content types and a culture-resolved published-content API.
- [x] Added two Persian news and two Persian event records to the test-data Recipe; updated Recipe validation and tenant verification instructions.
- [ ] Execute EF migration against disposable SQL Server and verify contact submit/admin status APIs.
- [ ] Import both Recipes into disposable Orchard tenant and verify NewsArticle/Event CRUD, publication, localization, and `GET /api/site/news-events`.
- [ ] Run Recipe validator and .NET build; not yet executed in this source-edit environment.
