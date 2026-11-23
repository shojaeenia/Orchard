# Phase 3 — UI & CSS Scope

## Goal
Improve the visual quality, consistency, usability, accessibility, and responsive behavior of the existing website without changing its server foundation or data architecture.

## Scope boundary
Phase 3 is limited to:
- Next.js page/component presentation markup.
- CSS and visual design.
- Responsive layout for mobile, tablet, and desktop.
- Typography, colors, spacing, sizing, borders, shadows, iconography, and visual hierarchy.
- RTL/LTR presentation for server-selected cultures.
- Presentation-only interaction states and accessibility.

The following are frozen for this phase unless the owner separately authorizes a change:
- ASP.NET Core and all server-side business logic.
- REST/GraphQL APIs and their request/response contracts.
- Authentication/authorization behavior and data-fetching semantics.
- SQL, EF Core, migrations, and operational business rules.
- OrchardCore Content Types, Parts, Fields, Recipes, Tenant settings, and Content Items.
- Localization model, culture resolution, and server-side resource resolution.

## Implementation policy
1. Reuse the existing content and API contracts; do not introduce hard-coded replacement content.
2. Make presentation-only TSX changes when CSS alone is insufficient, but preserve component behavior and data flow.
3. Use shared design tokens/components for consistency.
4. Ensure RTL and LTR layouts remain correct.
5. If a visual request requires a backend or data-contract change, stop and ask for separate approval.

## Initial workstream
Audit all current Next.js pages, shared components, global styles, and page-specific styles. Produce a prioritized UI improvement plan before broad redesign work.
