using System.Net;
using System.Net.Http.Json;
using System.Net.Mail;
using System.Text.Json;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;
using MyWebApp.Data;

namespace MyWebApp.Api;

public static class NotificationEnqueuer
{
    public static async Task EnqueueAsync(MyWebAppDbContext db, string eventKey,
        IReadOnlyDictionary<string, string> values, string? email, string? phone,
        CancellationToken cancellationToken = default)
    {
        var policy = await db.NotificationEventPolicies.AsNoTracking()
            .SingleOrDefaultAsync(x => x.EventKey == eventKey, cancellationToken);
        if (policy is null || !policy.IsEnabled) return;

        var channels = JsonSerializer.Deserialize<string[]>(policy.ChannelsJson) ?? [];
        if (channels.Length == 0) return;
        var providers = await db.CommunicationProviders
            .Where(x => x.IsEnabled && channels.Contains(x.Channel))
            .ToListAsync(cancellationToken);

        var body = string.IsNullOrWhiteSpace(policy.Template)
            ? eventKey == "ProductOrderRegistered" ? "سفارش شما با شماره {OrderNumber} ثبت شد." : "اعلان جدید"
            : policy.Template;
        foreach (var pair in values)
            body = body.Replace("{" + pair.Key + "}", pair.Value, StringComparison.OrdinalIgnoreCase);

        foreach (var provider in providers)
        {
            var settings = JsonSerializer.Deserialize<JsonElement>(provider.SettingsJson);
            string? destination = provider.Channel switch
            {
                "Sms" => phone,
                "Email" => email,
                "Bale" => ReadString(settings, "DefaultChatId"),
                _ => null
            };
            if (string.IsNullOrWhiteSpace(destination)) continue;
            db.NotificationOutbox.Add(new NotificationOutbox
            {
                EventKey = eventKey, Channel = provider.Channel, ProviderId = provider.Id,
                Destination = destination.Trim(), MessageBody = body,
                Status = "Pending", AttemptCount = 0, NextAttemptUtc = DateTime.UtcNow,
                CreatedUtc = DateTime.UtcNow, UpdatedUtc = DateTime.UtcNow
            });
        }
    }

    private static string? ReadString(JsonElement value, string name) =>
        value.ValueKind == JsonValueKind.Object && value.TryGetProperty(name, out var property) &&
        property.ValueKind == JsonValueKind.String ? property.GetString() : null;
}

public sealed class CommunicationDeliveryService(
    IHttpClientFactory httpClientFactory,
    IDataProtectionProvider protection)
{
    public async Task SendAsync(CommunicationProvider provider, string destination, string message,
        CancellationToken cancellationToken)
    {
        var settings = JsonSerializer.Deserialize<JsonElement>(provider.SettingsJson);
        var protector = protection.CreateProtector("MyWebApp.Communications.ProviderSecrets.v1");
        var secretsJson = string.IsNullOrWhiteSpace(provider.ProtectedSecrets) ? "{}" : protector.Unprotect(provider.ProtectedSecrets);
        var secrets = JsonSerializer.Deserialize<Dictionary<string, string>>(secretsJson) ?? [];
        string Setting(string name, string fallback = "") =>
            settings.ValueKind == JsonValueKind.Object && settings.TryGetProperty(name, out var value)
                ? value.ToString() : fallback;
        string Secret(string name) => secrets.TryGetValue(name, out var value) ? value : "";

        if (provider.Channel == "Email")
        {
            var host = Setting("Host");
            var from = Setting("From");
            if (string.IsNullOrWhiteSpace(host) || string.IsNullOrWhiteSpace(from) ||
                !int.TryParse(Setting("Port", "587"), out var port) || port is < 1 or > 65535)
                throw new InvalidOperationException("Email configuration is incomplete.");
            using var mail = new MailMessage(from, destination)
            {
                Subject = "اعلان سایت",
                Body = message,
                IsBodyHtml = false
            };
            using var smtp = new SmtpClient(host, port)
            {
                EnableSsl = !string.Equals(Setting("EnableSsl", "true"), "false", StringComparison.OrdinalIgnoreCase),
                DeliveryMethod = SmtpDeliveryMethod.Network,
                Timeout = 15000
            };
            if (!string.IsNullOrEmpty(Secret("Username")))
                smtp.Credentials = new NetworkCredential(Secret("Username"), Secret("Password"));
            await smtp.SendMailAsync(mail, cancellationToken);
            return;
        }

        if (provider.Channel == "Sms")
        {
            var endpoint = Setting("Endpoint");
            if (!Uri.TryCreate(endpoint, UriKind.Absolute, out var uri) || uri.Scheme != Uri.UriSchemeHttps)
                throw new InvalidOperationException("SMS endpoint must be an absolute HTTPS URL.");
            using var request = new HttpRequestMessage(HttpMethod.Post, uri)
            {
                Content = JsonContent.Create(new { to = destination, message, sender = Setting("Sender") })
            };
            if (!string.IsNullOrWhiteSpace(Secret("ApiKey")))
                request.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", Secret("ApiKey"));
            using var response = await httpClientFactory.CreateClient("communication-delivery")
                .SendAsync(request, HttpCompletionOption.ResponseHeadersRead, cancellationToken);
            if (!response.IsSuccessStatusCode)
                throw new InvalidOperationException("SMS provider rejected the delivery.");
            return;
        }

        if (provider.Channel == "Bale")
        {
            var token = Secret("BotToken");
            if (string.IsNullOrWhiteSpace(token) || token.Contains('/') || token.Contains('?'))
                throw new InvalidOperationException("Bale bot token is missing or invalid.");
            var endpoint = $"https://tapi.bale.ai/bot{Uri.EscapeDataString(token)}/sendMessage";
            using var response = await httpClientFactory.CreateClient("communication-delivery")
                .PostAsJsonAsync(endpoint, new { chat_id = destination, text = message }, cancellationToken);
            if (!response.IsSuccessStatusCode)
                throw new InvalidOperationException("Bale provider rejected the delivery.");
            using var responseStream = await response.Content.ReadAsStreamAsync(cancellationToken);
            using var payload = await JsonDocument.ParseAsync(responseStream, cancellationToken: cancellationToken);
            if (payload.RootElement.TryGetProperty("ok", out var ok) &&
                ok.ValueKind == JsonValueKind.False)
                throw new InvalidOperationException("Bale provider rejected the delivery.");
            return;
        }

        throw new InvalidOperationException("Unsupported communication channel.");
    }
}

public sealed class NotificationOutboxWorker(
    IServiceScopeFactory scopeFactory,
    ILogger<NotificationOutboxWorker> logger) : BackgroundService
{
    private const int MaxAttempts = 5;

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                var worked = await ProcessOneAsync(stoppingToken);
                if (!worked) await Task.Delay(TimeSpan.FromSeconds(5), stoppingToken);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { break; }
            catch (Exception ex)
            {
                logger.LogError("Notification worker iteration failed: {ErrorType}", ex.GetType().Name);
                await Task.Delay(TimeSpan.FromSeconds(10), stoppingToken);
            }
        }
    }

    private async Task<bool> ProcessOneAsync(CancellationToken cancellationToken)
    {
        using var scope = scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<MyWebAppDbContext>();
        var now = DateTime.UtcNow;
        await db.NotificationOutbox
            .Where(x => x.Status == "Processing" && x.NextAttemptUtc <= now && x.AttemptCount >= MaxAttempts)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(x => x.Status, "Failed")
                .SetProperty(x => x.LastError, "Delivery attempts exhausted.")
                .SetProperty(x => x.UpdatedUtc, now), cancellationToken);
        var item = await db.NotificationOutbox.AsNoTracking()
            .Where(x => (x.Status == "Pending" || x.Status == "Processing") &&
                x.NextAttemptUtc <= now && x.AttemptCount < MaxAttempts)
            .OrderBy(x => x.CreatedUtc).FirstOrDefaultAsync(cancellationToken);
        if (item is null) return false;

        var claimed = await db.NotificationOutbox.Where(x => x.Id == item.Id &&
                ((x.Status == "Pending" || x.Status == "Processing") && x.NextAttemptUtc <= now && x.AttemptCount < MaxAttempts))
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(x => x.Status, "Processing")
                .SetProperty(x => x.AttemptCount, x => x.AttemptCount + 1)
                .SetProperty(x => x.NextAttemptUtc, now.AddMinutes(5))
                .SetProperty(x => x.UpdatedUtc, now), cancellationToken);
        if (claimed == 0) return true;

        var current = await db.NotificationOutbox.SingleAsync(x => x.Id == item.Id, cancellationToken);
        try
        {
            var provider = await db.CommunicationProviders.AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == current.ProviderId && x.IsEnabled, cancellationToken)
                ?? throw new InvalidOperationException("Provider is missing or disabled.");
            if (string.IsNullOrWhiteSpace(current.MessageBody))
                throw new InvalidOperationException("Queued message payload is missing.");
            var sender = scope.ServiceProvider.GetRequiredService<CommunicationDeliveryService>();
            await sender.SendAsync(provider, current.Destination, current.MessageBody, cancellationToken);
            current.Status = "Sent";
            current.MessageBody = null;
            current.LastError = null;
            current.UpdatedUtc = DateTime.UtcNow;
            db.NotificationDeliveryAttempts.Add(new NotificationDeliveryAttempt
            {
                NotificationOutboxId = current.Id, AttemptedUtc = DateTime.UtcNow,
                Succeeded = true, Diagnostic = "Delivered"
            });
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested) { throw; }
        catch (Exception ex)
        {
            current.LastError = SafeError(ex);
            current.UpdatedUtc = DateTime.UtcNow;
            var terminal = current.AttemptCount >= MaxAttempts;
            current.Status = terminal ? "Failed" : "Pending";
            current.NextAttemptUtc = terminal ? DateTime.MaxValue :
                DateTime.UtcNow.AddMinutes(Math.Min(60, Math.Pow(2, current.AttemptCount)));

            db.NotificationDeliveryAttempts.Add(new NotificationDeliveryAttempt
            {
                NotificationOutboxId = current.Id, AttemptedUtc = DateTime.UtcNow,
                Succeeded = false, Diagnostic = current.LastError
            });
        }
        await db.SaveChangesAsync(cancellationToken);
        return true;
    }

    private static string SafeError(Exception exception) => exception switch
    {
        SmtpException => "SMTP delivery failed.",
        HttpRequestException => "HTTP provider request failed.",
        TaskCanceledException => "Provider request timed out.",
        InvalidOperationException ex when ex.Message.Contains("disabled", StringComparison.OrdinalIgnoreCase) => "Provider is unavailable.",
        InvalidOperationException ex when ex.Message.Contains("configuration", StringComparison.OrdinalIgnoreCase) => "Provider configuration is incomplete.",
        _ => "Provider delivery failed."
    };
}
