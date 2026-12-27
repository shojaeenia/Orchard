using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using System.Net;
using MyWebApp.Security;

var passed = 0;

void Check(string name, bool expected, string? origin, string? referer, string scheme = "https", string host = "example.com")
{
    var context = new DefaultHttpContext();
    context.Request.Scheme = scheme;
    context.Request.Host = HostString.FromUriComponent(host);
    if (origin is not null) context.Request.Headers["Origin"] = origin;
    if (referer is not null) context.Request.Headers["Referer"] = referer;

    var actual = SameOriginRequestValidator.IsSameOrigin(context.Request);
    if (actual != expected)
        throw new InvalidOperationException($"{name}: expected {expected}, got {actual}");

    passed++;
    Console.WriteLine($"PASS {name}");
}

Check("same origin", true, "https://example.com", null);
Check("origin path rejected", false, "https://example.com/path", null);
Check("origin query rejected", false, "https://example.com?x=1", null);
Check("explicit default HTTPS port", true, "https://example.com:443", null);
Check("explicit default HTTP port", true, "http://example.com:80", null, "http");
Check("matching non-default port", true, "https://example.com:8443", null, "https", "example.com:8443");
Check("cross port", false, "https://example.com:444", null);
Check("cross scheme", false, "http://example.com", null);
Check("cross host", false, "https://evil.example", null);
Check("malformed origin", false, "not a URL", null);
Check("null origin", false, "null", null);
Check("credential-bearing origin", false, "https://user:pass@example.com", null);
Check("referer fallback", true, null, "https://example.com/path?q=1#fragment");
Check("cross-origin referer", false, null, "https://evil.example/path");
Check("missing source", false, null, null);
Check("Origin takes precedence over Referer", false, "https://evil.example", "https://example.com");
Check("empty Origin blocks Referer fallback", false, "", "https://example.com");

async Task CheckForwardedHeaders(string name, IPAddress proxyAddress, bool expected)
{
    var options = new ForwardedHeadersOptions
    {
        ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto,
        ForwardLimit = 1
    };
    options.KnownProxies.Add(IPAddress.Loopback);

    var context = new DefaultHttpContext();
    context.Connection.RemoteIpAddress = proxyAddress;
    context.Request.Scheme = "http";
    context.Request.Host = new HostString("example.com");
    context.Request.Headers["X-Forwarded-Proto"] = "https";
    context.Request.Headers["X-Forwarded-For"] = "203.0.113.10";
    context.Request.Headers["Origin"] = "https://example.com";

    var middleware = new ForwardedHeadersMiddleware(
        _ => Task.CompletedTask,
        NullLoggerFactory.Instance,
        Options.Create(options));
    await middleware.Invoke(context);

    var actual = SameOriginRequestValidator.IsSameOrigin(context.Request);
    if (actual != expected)
        throw new InvalidOperationException($"{name}: expected {expected}, got {actual}; scheme={context.Request.Scheme}");

    passed++;
    Console.WriteLine($"PASS {name}");
}

await CheckForwardedHeaders("trusted proxy HTTPS proto is applied before origin validation", IPAddress.Loopback, true);
await CheckForwardedHeaders("untrusted proxy forwarded proto is ignored", IPAddress.Parse("192.0.2.20"), false);

async Task CheckForwardedHost(string name, string forwardedHost, string expectedHost)
{
    var options = new ForwardedHeadersOptions
    {
        ForwardedHeaders = ForwardedHeaders.XForwardedHost,
        ForwardLimit = 1
    };
    options.KnownProxies.Add(IPAddress.Loopback);
    options.AllowedHosts.Add("public.example.com");

    var context = new DefaultHttpContext();
    context.Connection.RemoteIpAddress = IPAddress.Loopback;
    context.Request.Scheme = "https";
    context.Request.Host = new HostString("internal.local");
    context.Request.Headers["X-Forwarded-Host"] = forwardedHost;

    var middleware = new ForwardedHeadersMiddleware(
        _ => Task.CompletedTask,
        NullLoggerFactory.Instance,
        Options.Create(options));
    await middleware.Invoke(context);

    var actual = context.Request.Host.Host;
    if (!string.Equals(actual, expectedHost, StringComparison.OrdinalIgnoreCase))
        throw new InvalidOperationException($"{name}: expected {expectedHost}, got {actual}");

    passed++;
    Console.WriteLine($"PASS {name}");
}

await CheckForwardedHost("allow-listed forwarded host is applied", "public.example.com", "public.example.com");
await CheckForwardedHost("unlisted forwarded host is ignored", "attacker.example", "internal.local");

Console.WriteLine($"Same-origin validator and forwarded-header pipeline: {passed} cases passed.");
