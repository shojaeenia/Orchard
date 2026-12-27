# B2A — Business-to-AI-Agent readiness

**Status:** Public discovery and read-only product catalog foundation implemented  
**Date:** 2026-12-27  
**Source of truth:** OrchardCore published content

## Goal

Allow AI agents to discover the business, understand its public capabilities, retrieve current published products and specifications, and direct users to the canonical website. This complements B2B and B2C; it does not replace the human customer journey.

## Public discovery surface

| Resource | Purpose |
|---|---|
| `/robots.txt` | Allows public pages and explicitly exposes the public catalog/manifest while disallowing private account and management areas. |
| `/sitemap.xml` | Lists canonical public entry pages for search engines and crawlers. |
| `/llms.txt` | Human- and model-readable site guide, catalog links, supported languages, and usage constraints. |
| `/api/agents/manifest` | Machine-readable JSON describing the business, supported languages, public capabilities, API paths, and safety boundaries. |
| `/api/products` | Existing published OrchardCore catalog, including localized names, descriptions, specifications, and FAQs. |

The manifest is deliberately a small discovery contract. It points to the existing catalog endpoint instead of creating a second product database or copying Orchard content into a static feed.

## Configuration

Set these optional environment variables for the actual business identity and canonical public origin:

```bash
AgentDiscovery__BusinessName="Your business name"
AgentDiscovery__Description="A concise, factual description of the business and its products."
AgentDiscovery__PublicBaseUrl="https://www.example.com"
```

If `PublicBaseUrl` is absent or invalid, absolute links are built from the incoming request origin. Production should set the canonical HTTPS URL explicitly.

## Agent integration

Read the discovery contract:

```bash
curl -fsS https://www.example.com/api/agents/manifest
```

Read the live product catalog:

```bash
curl -fsS https://www.example.com/api/products
```

The catalog follows OrchardCore's active request culture and default-culture fallback. It is the authoritative source for published product facts. Agents must not infer stock, pricing, delivery, warranty, certification, or contractual terms when those facts are not present.

## Security and transaction boundary

The current B2A surface is intentionally **public and read-only**:

- No anonymous order creation or checkout.
- No payment initiation.
- No access to customer profiles, order history, messages, or other personal data.
- No CMS writes or administrative actions.
- No agent credentials or broad CORS policy are introduced.

The existing human-authenticated B2B/B2C order and account flows remain unchanged. Public product information can be retrieved by agents without granting them access to customer sessions.

## Transactional B2A — separate authorization milestone

To let an agent request a quote, reserve stock, create an order, or pay on behalf of a user, implement a separately authenticated agent integration rather than exposing the existing cookie-authenticated endpoints. Minimum requirements:

1. OAuth 2.0 client credentials or another revocable agent identity, with per-agent registration.
2. Narrow scopes such as `catalog:read`, `quote:create`, and (only if approved) `order:create`; never grant account or admin scopes by default.
3. Explicit end-user consent and a clear confirmation step before a commercial commitment.
4. Server-side validation of customer eligibility, product availability, pricing, tax, shipping, and terms at action time.
5. Idempotency keys, rate limits, replay protection, audit logs, revocation, and abuse monitoring.
6. Human-readable order/quote confirmation and a traceable link back to the website.

Do not expose a generic agent tool that can submit arbitrary Orchard content or invoke existing management endpoints.

## Verification checklist

- [ ] `/api/agents/manifest` returns JSON without authentication and declares only read-only public capabilities.
- [ ] `/api/products` returns published products in the selected culture and does not expose customer/order data.
- [ ] `/llms.txt` uses the configured canonical HTTPS origin and points to the live catalog and manifest.
- [ ] `/robots.txt` allows public catalog discovery but disallows account, order, and management routes.
- [ ] `/sitemap.xml` is valid XML and uses the configured canonical origin.
- [ ] Run the same checks through the production reverse proxy after deployment.
