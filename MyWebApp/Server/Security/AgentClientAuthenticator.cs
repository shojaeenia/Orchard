using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using System.Security.Cryptography;
using System.Text;

namespace MyWebApp.Security;

public static class AgentClientAuthenticator
{
    public static bool TryAuthenticate(
        HttpRequest request,
        IConfiguration configuration,
        string requiredScope,
        out string clientId)
    {
        clientId = string.Empty;
        var suppliedKey = request.Headers["X-Agent-Key"].ToString();
        if (suppliedKey.Length is < 32 or > 512) return false;

        var suppliedHash = SHA256.HashData(Encoding.UTF8.GetBytes(suppliedKey));
        foreach (var client in configuration.GetSection("AgentClients").GetChildren())
        {
            var configuredId = client["ClientId"];
            var configuredHash = client["SecretSha256"];
            if (string.IsNullOrWhiteSpace(configuredId) ||
                string.IsNullOrWhiteSpace(configuredHash) ||
                !(client.GetSection("Scopes").Get<string[]>() ?? []).Contains(requiredScope, StringComparer.Ordinal))
                continue;

            byte[] expectedHash;
            try { expectedHash = Convert.FromHexString(configuredHash); }
            catch (FormatException) { continue; }

            if (expectedHash.Length != suppliedHash.Length ||
                !CryptographicOperations.FixedTimeEquals(expectedHash, suppliedHash))
                continue;

            clientId = configuredId;
            return true;
        }

        return false;
    }
}
