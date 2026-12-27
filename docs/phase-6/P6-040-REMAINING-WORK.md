# P6-040 — Remaining quality work and B2A readiness

**Branch:** `phase-6/immersive-sections`  
**Date:** 2026-12-27  
**Scope:** Close remaining safe engineering tasks from P6-039 and document validations that require a live Orchard tenant or deployment access.

## Completed in this checkpoint

- Extracted the homepage GSAP/ScrollTrigger coordinator lifecycle into `Frontend/hooks/useHomepageScrollExperience.ts`. The hook owns pinned Hero/Products/Gallery timelines, section-rail ScrollTriggers, reveal/parallax/counter effects, and geometry refresh/cleanup. Existing section geometry and navigation mapping remain unchanged.
- Strengthened `:focus-visible` with a higher-specificity global selector so it overrides legacy `outline:none` declarations for links, buttons, inputs, selects, textareas, summaries, and tabindex controls. Expanded Playwright coverage checks contact form Tab order and theme selector focus. Native FAQ uses browser details/summary semantics; its keyboard activation remains in the manual live-page audit because ScrollTrigger reveal hides inactive CMS sections in the mocked fixture.
- Added safe reverse-proxy support: forwarded client IP and scheme are honored only from known proxies; forwarded host is disabled by default and requires an explicit host allow-list. The middleware runs before HTTPS redirection and the same-origin guard.
- Extended the standalone .NET security harness to exercise trusted and untrusted proxy forwarded-proto behavior.
- Added a reproducible live endpoint benchmark script for homepage, news/events, and UI-resource GET endpoints.

## CSS cascade audit

A conservative exact-rule scan found repeated identical declarations in foundation/themes/homepage styles. Some are inside responsive/reduced-motion contexts or separated by intervening declarations, so deleting them without computed-style/visual regression could change the cascade. No risky selector consolidation was performed. The duplicates are recorded as cleanup candidates; next pass should use a CSS parser plus before/after computed-style snapshots on the real tenant.

## Live OrchardCore performance validation

Full CI passed in [run #52080106715](https://github.com/shojaeenia/Orchard/actions/runs/52080106715), including desktop/mobile Playwright, .NET restore/build/publish, EF migration generation, publish verification, and the 21-case same-origin/forwarded-header harness. The CI environment still has no connection string or access to the production/staging Orchard SQL/YesSQL database. The benchmark script measures real endpoint latency and response size without mutating content:

```bash
BASE_URL=https://staging.example.com CULTURE=fa-IR ITERATIONS=50 CONCURRENCY=3 node MyWebApp/Performance/benchmark-site-content.mjs
```

Run it against the same tenant/culture before and after the query changes, preferably outside peak traffic. Save the JSON outputs. To establish database-level impact, also capture SQL Server Query Store/actual execution plans and YesSQL document-query timings for `/api/site/home`, `/api/site/news-events`, and `/api/site/ui-resources`. Do not infer database speedup from HTTP latency alone.

## Reverse-proxy deployment requirements

- Set `ReverseProxy:KnownProxies` to the exact IP addresses of trusted proxy hops that connect directly to ASP.NET.
- Keep `ReverseProxy:ForwardedHostEnabled=false` when the proxy preserves the original Host header (preferred).
- If the proxy rewrites Host and emits `X-Forwarded-Host`, enable the flag and provide a non-empty `ReverseProxy:AllowedHosts` list.
- Configure exactly one trusted forwarding hop unless the deployment topology and `ForwardLimit` are deliberately changed.

Example environment variables (replace the sample proxy IP and host with deployment values):

```bash
ReverseProxy__KnownProxies__0=10.0.0.10
# Only if the proxy rewrites Host and sends X-Forwarded-Host:
ReverseProxy__ForwardedHostEnabled=true
ReverseProxy__AllowedHosts__0=www.example.com
```

- Verify that direct untrusted requests cannot spoof `X-Forwarded-Proto` or `X-Forwarded-For`; validate HTTPS redirects and same-origin POST/PUT/PATCH/DELETE behavior through the actual proxy.

## Remaining environment-gated checks

1. Execute the endpoint benchmark against a representative live Orchard tenant and capture Query Store/actual plans.
2. Confirm proxy IPs, TLS termination, Host preservation/rewrite, and forwarded headers in the deployed environment.
3. Run manual keyboard-only, NVDA/VoiceOver, zoom, RTL/LTR, and reduced-motion review on actual CMS content.
4. Perform visual/computed-style regression before merging any duplicate CSS selectors.
5. Confirm whether the new B2A request means SEO content/landing pages or a CEO-facing product/management workflow before implementing a new public-sector commercial path. B2A is treated as Business-to-Administration pending that clarification.

## Validation boundary

Static CI validates TypeScript, Playwright mocked pages, .NET compilation/publish and the 21 deterministic security harness cases. The ScrollTrigger scroller-setter refinement passed desktop/mobile Playwright and the full pipeline in [run #52080464382](https://github.com/shojaeenia/Orchard/actions/runs/52080464382). It cannot prove live database query performance, production proxy topology, or manual assistive-technology outcomes.
