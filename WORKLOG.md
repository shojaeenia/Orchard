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


## 2026-11-21 — Start of source port into MyWebApp

### Transfer scope
- Port the version-aligned Orchard backend and `MyWebApp.Content` module from the inspected source branch.
- Port the independent `NewCms/` frontend as the destination Next.js frontend; do not bring over the legacy `MyWebApp/frontend/` as the active UI.
- Keep the destination layout under `MyWebApp/`: solution at the root, backend host under `Server/`, Orchard module under `Modules/MyWebApp.Content/`, and Next.js app under `Frontend/`.
- Adapt project references, frontend build target, static export path and CI workflow to the destination layout; preserve Orchard `/Admin` and NewCms `/management/`.
- Copy the source project tracker into the destination project as `MyWebApp/PROJECT_TRACKER.md` for task continuity; keep this root `WORKLOG.md` as the destination repository's authoritative development log.

### Safety and validation
- Source contains no solution file, so create a new `MyWebApp.sln`.
- Source log says latest NewCms TypeScript/.NET builds, API tests and SQL migration verification are pending; do not represent them as passed.
- Do not execute/apply SQL migrations during the source transfer.
- Do not copy any source secrets; keep connection strings as placeholders and use environment/secret configuration.
