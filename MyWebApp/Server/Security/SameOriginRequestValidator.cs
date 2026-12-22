using Microsoft.AspNetCore.Http;

namespace MyWebApp.Security;

public static class SameOriginRequestValidator
{
    public static bool IsSameOrigin(HttpRequest request)
    {
        var origin = request.Headers["Origin"].ToString();
        var hasOrigin = request.Headers.ContainsKey("Origin");
        var source = hasOrigin ? origin : request.Headers["Referer"].ToString();
        var expectedPort = request.Host.Port ??
            (string.Equals(request.Scheme, "https", StringComparison.OrdinalIgnoreCase) ? 443 : 80);

        return !string.IsNullOrWhiteSpace(source) &&
            Uri.TryCreate(source, UriKind.Absolute, out var sourceUri) &&
            string.IsNullOrEmpty(sourceUri.UserInfo) &&
            (!hasOrigin || (sourceUri.AbsolutePath == "/" && sourceUri.Query.Length == 0 && sourceUri.Fragment.Length == 0)) &&
            string.Equals(sourceUri.Scheme, request.Scheme, StringComparison.OrdinalIgnoreCase) &&
            string.Equals(sourceUri.Host, request.Host.Host, StringComparison.OrdinalIgnoreCase) &&
            sourceUri.Port == expectedPort;
    }
}
