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
