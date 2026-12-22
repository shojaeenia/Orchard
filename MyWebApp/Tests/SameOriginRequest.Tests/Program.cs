using Microsoft.AspNetCore.Http;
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

Console.WriteLine($"Same-origin validator: {passed} cases passed.");
