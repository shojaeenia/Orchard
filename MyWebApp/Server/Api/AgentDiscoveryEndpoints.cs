using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace MyWebApp.Api;

public static class AgentDiscoveryEndpoints
{
    public static IEndpointRouteBuilder MapAgentDiscoveryEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapGet("/api/agents/manifest", (
            HttpContext context,
            IConfiguration configuration,
            IOptions<RequestLocalizationOptions> localizationOptions) =>
        {
            var cultures = localizationOptions.Value.SupportedUICultures?
                .Select(culture => culture.Name)
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToArray() ?? [];

            context.Response.Headers.CacheControl = "public, max-age=300";
            context.Response.Headers["Vary"] = "Accept-Language, Cookie";

            return Results.Ok(new
            {
                schemaVersion = "1.0",
                protocol = "business-to-ai-agent",
                name = configuration["AgentDiscovery:BusinessName"] ?? "Business website",
                description = configuration["AgentDiscovery:Description"]
                    ?? "Public business information and product catalog for AI agents.",
                website = GetPublicBaseUrl(context, configuration),
                contentAuthority = "OrchardCore published content",
                supportedLanguages = cultures,
                capabilities = new
                {
                    publicRead = new[]
                    {
                        "business-profile",
                        "published-product-catalog",
                        "product-specifications",
                        "product-faq",
                        "localized-content"
                    },
                    authenticatedActions = new[] { "request-quote", "read-own-quote-status" },
                    unavailableActions = new[]
                    {
                        "place-order",
                        "accept-quote",
                        "make-payment",
                        "read-customer-account",
                        "read-private-customer-data",
                        "modify-cms-content"
                    }
                },
                endpoints = new
                {
                    catalog = new
                    {
                        method = "GET",
                        path = "/api/products",
                        authentication = "none",
                        description = "Published products in the negotiated OrchardCore culture, including specifications and product FAQs.",
                        responseMediaType = "application/json"
                    },
                    manifest = new
                    {
                        method = "GET",
                        path = "/api/agents/manifest",
                        authentication = "none",
                        responseMediaType = "application/json"
                    },
                    quoteRequest = new
                    {
                        method = "POST",
                        path = "/api/agents/quotes",
                        authentication = "X-Agent-Key",
                        requiredScope = "quotes:create",
                        idempotencyHeader = "Idempotency-Key",
                        requiresEndUserConsent = true,
                        responseMediaType = "application/json"
                    },
                    quoteStatus = new
                    {
                        method = "GET",
                        path = "/api/agents/quotes/{id}",
                        authentication = "X-Agent-Key",
                        requiredScope = "quotes:read",
                        responseMediaType = "application/json"
                    },
                    sitemap = new
                    {
                        method = "GET",
                        path = "/sitemap.xml",
                        authentication = "none",
                        responseMediaType = "application/xml"
                    },
                    llms = new
                    {
                        method = "GET",
                        path = "/llms.txt",
                        authentication = "none",
                        responseMediaType = "text/plain"
                    }
                },
                agentGuidance = new
                {
                    sourceOfTruth = "Use the live catalog endpoint for current product facts; do not infer availability, price, delivery, or contractual terms when absent.",
                    attribution = "Link users to the canonical website pages when presenting business or product information.",
                    privacy = "Do not attempt to access account, order, administrative, or other non-public endpoints.",
                    transactions = "Registered agents may request quotations and read only their own quote status using scoped API keys and customer consent. No order placement, stock reservation, invoice issuance, or payment capability is provided."
                }
            });
        }).AllowAnonymous();

        endpoints.MapGet("/llms.txt", (
            HttpContext context,
            IConfiguration configuration,
            IOptions<RequestLocalizationOptions> localizationOptions) =>
        {
            var baseUrl = GetPublicBaseUrl(context, configuration);
            var name = configuration["AgentDiscovery:BusinessName"] ?? "Business website";
            var description = configuration["AgentDiscovery:Description"]
                ?? "Business information, services, and published product catalog.";
            var languages = string.Join(", ", localizationOptions.Value.SupportedUICultures?
                .Select(culture => culture.Name).Distinct(StringComparer.OrdinalIgnoreCase) ?? []);

            var content = $"""
                # {name}

                > {description}

                This file provides an entry point for search systems and AI agents. OrchardCore published content is the source of truth.

                ## Website

                - Home: {baseUrl}/
                - About: {baseUrl}/about/
                - Product catalog: {baseUrl}/products/
                - News: {baseUrl}/news/
                - Events: {baseUrl}/events/

                ## Machine-readable resources

                - Agent capability manifest: {baseUrl}/api/agents/manifest
                - Published product catalog (JSON): {baseUrl}/api/products
                - Sitemap: {baseUrl}/sitemap.xml
                - Robots policy: {baseUrl}/robots.txt

                ## Languages

                {languages}

                ## Usage rules

                - Use the live product catalog for current published product names, descriptions, specifications, and FAQs.
                - Respect the selected language and the language negotiation supported by the website.
                - Do not invent prices, stock, delivery dates, warranties, certifications, or commercial terms that are not explicitly published.
                - Quote requests require a registered agent key, the quotes:create scope, an Idempotency-Key and explicit recent end-user consent. Agents can read only quote requests belonging to their own client identity.\n- No agent order placement, stock reservation, invoice issuance, payment, account access, customer-data access, or CMS write operation is provided.
                - Link users to the website for inquiries and customer-authorized transactions.
                """;

            context.Response.Headers.CacheControl = "public, max-age=3600";
            return Results.Text(content, "text/plain; charset=utf-8");
        }).AllowAnonymous();

        endpoints.MapGet("/robots.txt", (HttpContext context, IConfiguration configuration) =>
        {
            var baseUrl = GetPublicBaseUrl(context, configuration);
            var content = $"""
                User-agent: *
                Allow: /
                Disallow: /management
                Disallow: /profile
                Disallow: /orders
                Disallow: /login
                Disallow: /register
                Disallow: /change-password
                Disallow: /api/
                Allow: /api/products
                Allow: /api/agents/manifest

                Sitemap: {baseUrl}/sitemap.xml
                # AI-agent guidance: {baseUrl}/llms.txt
                """;

            context.Response.Headers.CacheControl = "public, max-age=3600";
            return Results.Text(content, "text/plain; charset=utf-8");
        }).AllowAnonymous();

        endpoints.MapGet("/sitemap.xml", (
            HttpContext context,
            IConfiguration configuration) =>
        {
            var baseUrl = GetPublicBaseUrl(context, configuration);
            var paths = new[] { "/", "/about/", "/products/", "/news/", "/events/" };
            var entries = string.Join(
                Environment.NewLine,
                paths.Select(path => $"  <url><loc>{System.Security.SecurityElement.Escape(baseUrl + path)}</loc></url>"));
            var xml = $"<?xml version=\"1.0\" encoding=\"UTF-8\"?>{Environment.NewLine}" +
                $"<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">{Environment.NewLine}" +
                $"{entries}{Environment.NewLine}</urlset>";

            context.Response.Headers.CacheControl = "public, max-age=3600";
            return Results.Text(xml, "application/xml; charset=utf-8");
        }).AllowAnonymous();

        return endpoints;
    }

    private static string GetPublicBaseUrl(HttpContext context, IConfiguration configuration)
    {
        var configured = configuration["AgentDiscovery:PublicBaseUrl"];
        if (Uri.TryCreate(configured, UriKind.Absolute, out var publicUri) &&
            (publicUri.Scheme == Uri.UriSchemeHttps || publicUri.Scheme == Uri.UriSchemeHttp) &&
            string.IsNullOrEmpty(publicUri.UserInfo))
        {
            return publicUri.GetLeftPart(UriPartial.Authority).TrimEnd('/');
        }

        return $"{context.Request.Scheme}://{context.Request.Host}".TrimEnd('/');
    }
}
