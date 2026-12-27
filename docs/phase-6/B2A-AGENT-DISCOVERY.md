# B2A — Business-to-AI-Agent readiness

**Status:** Public discovery and authenticated agent quotation workflow implemented; full CI passed (#52084530257)  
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

The public discovery surface remains read-only, while registered agents can use a separate, narrowly scoped quotation workflow:

- Agents can submit quotation requests and read only requests owned by their registered client identity.
- Each request requires a client API key with quotes:create, an idempotency key, a contact email, and a recent explicit end-user consent attestation with a reference.
- Registered clients use separate quotes:create and quotes:read scopes; API keys are stored only as SHA-256 hashes in server configuration.
- Authorized Administrator/SiteManager staff can review the queue and publish an offer with a reference, total, currency, expiry, and public note.
- Quote requests snapshot published Orchard product identifiers and descriptions. The server does not invent or calculate a price.
- No agent order placement, stock reservation, invoice issuance, payment, account access, customer account data, or CMS writes are provided.

The existing human-authenticated B2B/B2C order and account flows remain unchanged. Public product information can be retrieved by agents without granting them access to customer sessions.


## Registered agent configuration

Register each trusted integration through server-side configuration. Never place raw API keys in source control.

Example configuration:

    AgentClients: [
      {
        ClientId: "partner-agent-01",
        SecretSha256: "<64-character SHA-256 hex digest>",
        Scopes: ["quotes:create", "quotes:read"]
      }
    ]

Generate a cryptographically random secret of at least 32 characters and store the SHA-256 digest in server configuration. The raw secret belongs only in the agent's secret manager. Send it in the X-Agent-Key header over HTTPS. Rotate a key by issuing a new secret and replacing its digest; revoke a client by removing its configuration entry.

The agent quote API is rate-limited to 10 requests per minute per source IP and rejects non-HTTPS requests outside Development. Authentication failures return a generic 401.

## Agent quotation API

Submit a quote request using POST /api/agents/quotes with X-Agent-Key and Idempotency-Key headers:

    {
      "items": [
        { "orchardContentItemId": "<published-product-content-item-id>", "quantity": 25 }
      ],
      "contactEmail": "buyer@example.com",
      "externalCustomerReference": "buyer-reference-123",
      "customerNote": "Please provide a formal quotation.",
      "consent": {
        "granted": true,
        "reference": "consent-record-123",
        "grantedAtUtc": "2026-12-27T10:00:00Z"
      }
    }

The product IDs must come from the live /api/products catalog. The consent timestamp must be within the previous 24 hours (with a one-minute clock-skew allowance). The consent reference is the agent's traceable record of the user's permission; the website records the assertion but does not independently verify the agent's consent UX. Reusing the same idempotency key for the same client returns the original request rather than creating a duplicate.

Read a request using GET /api/agents/quotes/{id} and the X-Agent-Key header. This requires quotes:read and returns only a request belonging to the authenticated agent client.

Authorized staff workflow:

- GET /api/admin/agent-quotes/ — list recent requests for Administrator/SiteManager.
- PUT /api/admin/agent-quotes/{id}/status — mark a request UnderReview, Declined, or Closed.
- PUT /api/admin/agent-quotes/{id}/offer — publish a manually reviewed quote reference, total, currency, expiry (within 90 days), and customer-facing note.

A quotation is not a pro-forma invoice, binding order, stock reservation, or payment authorization. The current agent API deliberately has no quote acceptance or order-creation action. Do not expose the existing cookie-authenticated /api/orders endpoint to agents.

## Later transactional milestone

Before quote acceptance, pro-forma invoice generation, or order/payment actions are added, implement a customer-bound approval step and an independently revocable agent authorization model. Validate stock, current prices, tax, shipping, and terms at action time; require fresh user confirmation; use idempotency, replay protection, audit history, rate limits, revocation, and reconciliation. Payment credentials and customer sessions must never be delegated to an agent.
