# MyWebApp Work Log

## 2026-11-21 — Repository initialization and project handoff

### Target
- Repository: https://github.com/shojaeenia/Orchard
- Repository default branch: main
- Planned solution/project name: MyWebApp

### Confirmed project direction
- Build on Orchard Core.
- Keep the solution and the application-owned projects under a top-level `MyWebApp/` directory.
- Include the primary application/backend projects and the Next.js frontend as separate projects.
- Base the UI on the previously discussed `newcms` baseline.
- Preserve SQL Server as the intended database provider.
- The preceding project discussions include customer authentication (mobile/email and password), CAPTCHA-protected order submission, order status management, multiple products and quantities per order, Persian-calendar dates, and Orchard Core content-driven/modular website pages.

### Repository inspection
- The target repository exists and the connected GitHub account has push/admin permissions.
- The repository was empty at inspection time; it had no initial commit or source tree.
- No authoritative latest Work Log document or exact `newcms` source package was found in the accessible project files during the initial handoff.

### Current status
- This log is the first repository commit and records the handoff before implementation.
- No application code, project files, solution files, or UI assets have been fabricated or claimed as migrated.
- Implementation was held pending the exact latest Work Log and the `newcms` baseline source.

## 2026-11-21 — Source baseline supplied

### User-provided source
- Source repository: https://github.com/shojaeenia/ehs-erp/tree/feature/newcms
- Source repository/branch is now identified as the authoritative `newcms` baseline supplied for inspection.
- Next action: inspect its tree, recent history, existing Work Log(s), solution/project layout, framework versions, and UI assets before deciding what to port.

### Scope and guardrails
- Keep the destination project in `shojaeenia/Orchard` under `MyWebApp/`.
- Preserve source provenance; do not blindly copy unrelated ERP modules.
- Record architecture decisions, porting steps, and verification outcomes in this Work Log before/while implementing them.
- No destination application files have yet been created in this step.

## 2026-11-21 — Audit of supplied newcms source branch

### Source revision inspected
- Source: https://github.com/shojaeenia/ehs-erp/tree/feature/newcms
- Inspected branch head: `2cf2d341aa71d84e0a40afa679375ab7cb0a9e05`.
- The branch contains 745 tree entries; the recursive tree response is complete (not truncated).
- The authoritative source Work Log is root `WORK_LOG.md`; the project task tracker is root `PROJECT_TRACKER.md`. Both were inspected through their latest entries.

### Confirmed source architecture
- `MyWebApp/MyWebApp.csproj`: ASP.NET Core Web application targeting `net10.0`, Orchard Core CMS targets `3.0.1`, EF Core SQL Server `10.0.0`.
- `MyWebApp.Content/MyWebApp.Content.csproj`: Orchard Core module targeting `net10.0`, Orchard module targets `3.0.1`; contains full and incremental Orchard recipes.
- `NewCms/`: independent Next.js 15 / React 19 static-export frontend. It is separate from the older `MyWebApp/frontend/` and is the intended UI baseline.
- The NewCms public routes include `/`, `/products/`, `/orders/`, `/profile/`, `/login/`, `/register/`, `/change-password/`; its admin workspace is `/management/` to avoid collision with Orchard Core's reserved `/Admin`.
- Backend uses Orchard Core as the single identity, role, cookie-authentication and CMS provider; SQL Server/EF Core stores operational catalog, orders, customers and CRM feedback.
- Existing APIs include authentication, order submission/status, customer profile, catalog, hero slides, site settings, customer feedback and site content/contact workflows.
- Local arithmetic CAPTCHA is server-side, single-use and five-minute; rate limiting is configured. Existing order cooldown is 15 minutes.
- The branch includes the Orchard content module and recipe files, including the landing-site recipe and incremental slide/product FAQ recipe.
- No `.sln` file exists in the inspected source branch; destination solution creation remains part of this project.

### Latest source Work Log / Tracker status
- NewCms API-connected public site and admin workspace are recorded as implemented.
- Latest UI refinement adds a responsive mobile navigation toggle and dropdown.
- TASK-081 still records EF ModelSnapshot/build/SQL mapping verification as pending.
- TASK-086 records TypeScript/Next.js/.NET build, API tests and migration verification as pending.
- Source Work Log explicitly states that no successful final build/runtime/database verification is claimed for the latest NewCms branch.
- No SQL database was updated by the source work described in that log.

### Porting decisions
- Use the supplied `NewCms/` as the frontend source; do not use or overwrite the older `MyWebApp/frontend/` as the visual baseline.
- Port the Orchard Core application, content module/recipes, operational EF models/migrations, and the NewCms frontend together as one version-aligned unit.
- Place all destination solution and project files beneath `MyWebApp/`; create a new solution there because none exists in the source branch.
- Preserve Orchard Core's `/Admin` route and NewCms's `/management/` route.
- Do not apply migrations to any database during repository porting. Database changes require a separately approved test target.
- Before declaring completion, run/obtain CI for .NET restore/build/publish and Next.js typecheck/static build; review the missing EF ModelSnapshot and test recipe import/API ownership/security.

### Current destination status
- This audit and porting plan are recorded before the first application-code transfer.
- Destination currently contains only this `WORKLOG.md`; no application files have been copied yet.

## 2026-11-22 — Resume porting: prepare controlled first transfer batch

### Pre-work status
- Re-read the destination Work Log before making repository changes.
- Source baseline remains pinned to `ehs-erp/feature/newcms` at `2cf2d341aa71d84e0a40afa679375ab7cb0a9e05`.
- The previous bulk-transfer attempt did not create destination application files; no transfer is claimed from that attempt.

### This work session
- Begin with a deliberately small, auditable first batch: inspect and transfer the backend host's project/configuration/entry-point and core data/security files, plus the source tracker.
- Every destination path will be mapped under `MyWebApp/Server/` or `MyWebApp/`; source paths remain unchanged in provenance notes.
- Transfer only text files that can be read and verified. Defer binary/static assets and the large Next.js tree to separate batches.
- After the first batch, verify destination paths and commit contents before proceeding.
- No database migration will be executed. Build/test status remains unverified until actually run.


## 2026-11-22 — First backend and Orchard module transfer committed

### Completed transfer
- Destination commit: `7b3e3fa1cda4c66277cb2f9a4f4dd0fa4909fa4e`.
- Verified the committed destination tree through GitHub Git Trees API; all 21 expected files are present.
- Added `MyWebApp/MyWebApp.sln` with host and module projects.
- Ported backend host source into `MyWebApp/Server/`: API endpoints, EF entities/DbContext, design-time factory, migrations, local CAPTCHA service, Program.cs and project file.
- Ported Orchard module into `MyWebApp/Modules/MyWebApp.Content/`: module manifest, project file and both recipes.
- Copied source tracker to `MyWebApp/PROJECT_TRACKER.md`.
- Updated project references and static frontend build paths for the planned sibling `Frontend/` directory.
- Kept SQL connection strings as obvious placeholders; no credentials or live database access were introduced.

### Verification and limitations
- GitHub tree verification confirms repository contents only; no .NET or Next.js build has yet been run.
- The EF ModelSnapshot remains absent in the source baseline and is still a known verification task.
- The migration files were copied as source only; no SQL migration was executed.
- The copied tracker retains historical source-project status and must be augmented with destination porting tasks as the frontend transfer progresses.

### Next batch
- Transfer the independent `NewCms/` tree into `MyWebApp/Frontend/`.
- Preserve static export configuration and check all paths/API base assumptions against the sibling Server host.
- Exclude the legacy `MyWebApp/frontend/` tree.


## 2026-11-22 — NewCms frontend transfer committed

### Completed transfer
- Destination commit: `5ba82f308eee0ed019c5d96ac98dbed51cee5661`.
- Verified the previous backend/module commit and this frontend commit are on `main`.
- Transferred all 16 tracked files from source `NewCms/` to destination `MyWebApp/Frontend/`, including all public/customer pages, `/management/`, shared layout/styles, Next.js config, package manifest, TypeScript config, README and safe environment example.
- The legacy `MyWebApp/frontend/` source tree was not copied.
- No package lock exists in the source NewCms tree. Adjusted the host project target from `npm ci` to `npm install` so the frontend build does not fail solely due to a missing lockfile.

### Next verification stage
- Add CI for Next.js typecheck/static export and .NET restore/build.
- Review API path/origin assumptions and frontend export settings.
- Verify the final repository tree and inspect build logs before claiming compilation success.
- No database migration has been executed.


## 2026-11-22 — Destination CI added and first verification started

### CI workflow
- Added `.github/workflows/mywebapp.yml` to run Next.js install/typecheck/static export, stage the exported files into the ASP.NET host, then restore/build/publish the .NET solution.
- Added a `SkipFrontendBuild` MSBuild property so CI can validate the frontend once and avoid a duplicate Next.js build during .NET compilation.
- CI is triggered by application/module/frontend changes and workflow changes; documentation-only Work Log updates do not trigger redundant builds.

### First observed CI result
- Workflow run #2: https://github.com/shojaeenia/Orchard/actions/runs/44983269540
- Completed successfully so far: checkout, .NET setup, Node setup, npm install, TypeScript validation, Next.js static build and staging into Server/wwwroot.
- .NET restore is still in progress at the time of this log entry; .NET build/publish and artifact upload have not yet been confirmed.
- Repository tree verification returned 39 tracked files and confirmed all 16 NewCms frontend files plus the workflow are present.

### Current limits
- No successful .NET build is claimed yet.
- No EF ModelSnapshot has been generated.
- No SQL migration or Recipe import has been run.


## 2026-11-22 — User-reported Orchard runtime and UX/CRM corrections

### Reported issues and requested outcomes
- Runtime exception: `No service for type OrchardCore.Users.Services.IUserService has been registered` when invoking an authentication endpoint.
- Clarify and correct the Orchard Core Users feature/module activation and tenant-scoped service registration; do not paper over the exception by registering an incomplete fake `IUserService`.
- Customer surveys must be CRM customer-experience instruments, not anonymous/public text polls: tie surveys and responses to customer/order context, support standard question types and structured answer choices/scales, and include recognizable CRM metrics such as NPS, CSAT and CES.
- Main navigation must remain sticky/fixed while scrolling; the top information strip should appear at the top and scroll away. On scroll, use a transparent-light navigation treatment.
- Every major homepage section must support a configurable/minimum viewport height equivalent to `min-height: 100vh`.
- Visual direction must follow the supplied BootstrapMade Squadfree reference rather than the prior generic NewCms styling; inspect and redesign the visual system, layout, typography, navigation and section composition accordingly.

### Work sequence
1. Inspect current Orchard module/recipe feature configuration, authentication endpoints and tenant setup.
2. Correct feature activation and add a safe startup/health validation so missing Users services are caught before endpoint invocation.
3. Redesign CRM survey domain/API/admin/customer UI with structured question types and customer-scoped response context.
4. Refine sticky navigation/top strip/transparent-light scroll state and section viewport-height controls.
5. Rework homepage styling/layout to align with Squadfree reference while retaining existing bilingual content and API-backed data.
6. Update tracker and verify CI; never claim build/runtime success until the workflow confirms it. Do not apply SQL migrations to a live database.

### Current state before changes
- Re-read current destination Work Log and inspected Program.cs, authentication endpoints, content module manifest/recipe, homepage, layout, package manifest and global styles.
- Initial code changes are now prepared in Git objects; the next commit will include them and trigger CI. No database migration has been executed.


### CI artifact quota adjustment — 2026-11-22
- A prior run completed Next.js typecheck/static export and .NET restore/build/publish successfully, but failed only at `actions/upload-artifact` because the repository's GitHub Actions artifact storage quota was exhausted.
- Removed artifact upload from the CI workflow; added a deterministic check that the published `MyWebApp.dll` exists. CI now validates build/publish without consuming artifact storage.
- The newer CRM/Squadfree code commit is being validated in its own workflow run; its final result is not yet confirmed at this point.


### CI finding and correction — 2026-11-22
- Run #5 confirmed npm install, TypeScript validation and Next.js static export succeeded.
- .NET compilation exposed two model/API issues: a List<string>/string[] null-coalescing type mismatch in survey question option validation, and the nullable legacy customer foreign key had been applied to CustomerFeedback instead of SurveyResponse.
- Corrected the collection fallback, restored CustomerFeedback's required CustomerProfile relationship, and made only the legacy-compatible SurveyResponse.CustomerProfileId nullable to preserve old anonymous rows while the new API still requires an authenticated CustomerProfile.
- The latest code correction is committed separately; its CI result is pending. The previous failing run is not represented as a successful build.


## 2026-11-22 — CRM/Squadfree CI passed; begin pre-runtime audit

### CI result
- GitHub Actions run #8: https://github.com/shojaeenia/Orchard/actions/runs/44987397850
- Head commit: `d01fa0df18e0d317bff4ffd7ec87bfce269248f8`.
- Overall conclusion: `success`.
- Confirmed successful steps: npm install, TypeScript validation, Next.js static build, static asset staging, .NET restore, .NET solution build, ASP.NET publish and published DLL verification.
- This confirms compile/static-publish validation only; it does not prove Orchard tenant runtime behavior, Recipe import, browser behavior, or database migration correctness.

### Next work batch — pre-runtime safety audit
1. Review the customer survey endpoint authorization, customer/order ownership checks and validation against the final entity/DbContext mapping.
2. Review the initial and incremental SQL migrations against the actual model, including pre-existing survey constraints, nullable legacy relationships and foreign keys.
3. Verify OrchardCore.Users activation path for an existing tenant and ensure the upgrade Recipe is safe to run once.
4. Record any discovered blockers before proposing a test-database migration. No tenant or database has been modified in this batch.

### Guardrails
- Do not run SQL migrations or import Recipes into a live/unknown tenant.
- Do not claim runtime verification based on CI.
- ModelSnapshot is still not present in the destination tree and remains an explicit verification blocker.


### Pre-runtime audit findings — 2026-11-22
- CI run #8 was independently inspected at job/step level; every frontend and .NET restore/build/publish step completed successfully.
- The customer survey endpoint is located at `MyWebApp/Server/Api/CustomerSurveyEndpoints.cs`; its customer APIs require authentication and resolve the current CustomerProfile from the Orchard user ID. Submitted orders are checked against that same customer profile, and the AfterOrderDelivered trigger checks delivered status.
- Migration review found two schema/model consistency issues to correct before any SQL execution:
  1. The initial migration creates `FK_SurveyResponses_Surveys_CustomerSurveyId` with cascade delete, while the current EF mapping specifies Restrict/NO ACTION.
  2. `SurveyResponse.OrchardUserId` is nullable for preserved legacy responses, but the current DbContext mapping marks it required.
- The survey response endpoint also deserializes customer-supplied MultiChoice JSON without catching malformed JSON; malformed input can become a server error rather than a validation response.
- The EF ModelSnapshot is absent. This prevents treating the migration chain as fully design-time verified, even though the current migrations compile.
- Planned corrections: align the EF mapping with legacy nullability, explicitly change the existing survey-response FK to NO ACTION in the incremental migration (and reverse it in Down), and validate MultiChoice payloads without allowing malformed JSON to escape as an exception.
- No database, tenant, or Recipe was modified. These are source-level audit findings only.


### Survey/migration source corrections committed — 2026-11-22
- Updated EF mapping so `SurveyResponse.OrchardUserId` remains nullable, matching the entity and preserved legacy response rows; new authenticated submissions still populate it.
- Updated the incremental migration to replace the initial survey-response-to-survey cascade FK with NO ACTION, matching the current EF DeleteBehavior.Restrict mapping; the Down migration restores the original cascade relationship.
- Hardened MultiChoice answer parsing: malformed JSON now returns HTTP 400, empty/duplicate/unknown selections are rejected, and NPS questions are constrained to the standard 0–10 scale used by the CRM NPS calculation.
- Source changes are committed in:
  - `330a53ee17afa52e38c64d82a8adc51f8a551e8b` (nullable legacy user mapping)
  - `4d8129e4aa2f29052febce327aea142ea9c5ddd4` (migration FK behavior)
  - `df2f08029ae66cf92bbd0548f770d373de6fb0a7` (survey input validation)
- CI run #12 is validating the migration change: https://github.com/shojaeenia/Orchard/actions/runs/44991310729. Final result is pending at this log update.
- Remaining blockers: no EF ModelSnapshot; no database preflight for existing orphan SurveyAnswers; no test SQL Server/tenant runtime access. Migration has not been executed.


## 2026-11-22 — Admin route returns HTTP 404 (investigation opened)

### User report
- The local Orchard administration URL `https://localhost:56495/Admin` does not open and returns HTTP 404.
- This is a distinct symptom from the earlier missing `UserManager<IUser>` service error; the two issues must be diagnosed separately.

### Initial source inspection
- The ASP.NET host calls `builder.Services.AddOrchardCms()` and `app.UseOrchardCore()`.
- The landing-site recipe's feature step lists `OrchardCore.Users`, but a recipe declaration alone does not prove that the recipe was imported or that the feature is enabled in the currently running tenant.
- No code change or database operation has been made for this report.

### Investigation status
- Pending: establish whether the application has completed Orchard setup, which tenant is receiving the request, whether the Admin feature is enabled, and whether the local process is serving the expected project/port.
- Next: inspect the host configuration, module manifest, setup/tenant configuration and recipe activation path before proposing any code or database changes.


## 2026-11-22 — EF Core migration scripts reported as failing; clean rebuild requested

### User request
- User reports that the migration scripts are producing errors and requests removal of the previous migration files and creation of a clean initial migration.

### Safety and scope
- First inspect every migration, DbContext mapping, project package version, and migration-related CI/build configuration.
- Prior project notes state that no migration has been applied to a real database. This must be re-confirmed from available repository evidence; do not assume a database is empty or delete database migration history.
- Rebuild the migration set only after identifying the exact source of script errors and confirming the intended baseline/schema.
- No database commands, migration execution, or schema changes are authorized/performed as part of this repository cleanup.

### Status
- Investigation logged before migration-file changes. No migration file has been changed or deleted yet.


### Clean initial migration replacement — 2026-11-22
- Replaced the four incremental/manual EF migration classes with one fresh baseline migration: `MyWebApp/Server/Data/Migrations/20261122110000_InitialOperationalSchema.cs`.
- The new baseline creates the current operational schema in dependency order: product groups/products/specifications/FAQs, customers/orders/order items/status history, customer feedback, hero slides, site settings, and CRM surveys/questions/responses/answers.
- Included current nullability, field lengths, filtered unique product-content index, survey CRM columns, nullable legacy response/customer references, and configured FK delete behaviors from `MyWebAppDbContext`.
- Removed the four superseded migration files from the repository.
- No SQL Server connection was made; no migration was applied and no database/history table was deleted.
- Known limitation carried forward: EF `ModelSnapshot` is still absent. The migration class is source-level authored and must be validated by generating an idempotent SQL script and applying it to a disposable SQL Server database before production use.
- CI validation is required to confirm compile/publish after this replacement; runtime/schema correctness is not claimed until that validation completes.


### Migration script validation added to CI — 2026-11-22
- The existing CI run for the new baseline has completed frontend checks and is currently restoring the .NET solution; final status is pending.
- Next verification improvement: make CI install the matching EF Core CLI and generate an idempotent SQL migration script. This checks EF migration discovery/design-time creation and ensures the new migration can be scripted without connecting to SQL Server.
- This still does not replace execution against a disposable SQL Server instance or supply the missing ModelSnapshot.
