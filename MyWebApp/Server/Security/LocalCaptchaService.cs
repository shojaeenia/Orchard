using System.Collections.Concurrent;
using System.Globalization;
using System.Security.Cryptography;
using System.Text;

namespace MyWebApp.Security;

public interface ILocalCaptchaService
{
    LocalCaptchaChallenge Create();
    bool Validate(string? token, string? answer);
}

public sealed record LocalCaptchaChallenge(string Token, string Question);

/// <summary>Single-use server-validated arithmetic challenges, valid for five minutes.</summary>
public sealed class LocalCaptchaService : ILocalCaptchaService
{
    private static readonly TimeSpan Lifetime = TimeSpan.FromMinutes(5);
    private readonly ConcurrentDictionary<string, ChallengeState> _challenges = new(StringComparer.Ordinal);

    public LocalCaptchaChallenge Create()
    {
        RemoveExpiredChallenges();
        var left = RandomNumberGenerator.GetInt32(2, 10);
        var right = RandomNumberGenerator.GetInt32(2, 10);
        var token = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32)).TrimEnd('=').Replace('+', '-').Replace('/', '_');
        _challenges[token] = new ChallengeState((left + right).ToString(CultureInfo.InvariantCulture), DateTimeOffset.UtcNow.Add(Lifetime));
        return new LocalCaptchaChallenge(token, $"حاصل جمع {ToPersianDigits(left)} + {ToPersianDigits(right)} چند می‌شود؟");
    }

    public bool Validate(string? token, string? answer)
    {
        if (string.IsNullOrWhiteSpace(token) || string.IsNullOrWhiteSpace(answer) || token.Length > 128 || answer.Length > 16)
            return false;
        if (!_challenges.TryRemove(token, out var challenge) || challenge.ExpiresAt <= DateTimeOffset.UtcNow)
            return false;
        var supplied = Encoding.UTF8.GetBytes(NormalizeDigits(answer));
        var expected = Encoding.UTF8.GetBytes(challenge.Answer);
        return supplied.Length == expected.Length && CryptographicOperations.FixedTimeEquals(supplied, expected);
    }

    private void RemoveExpiredChallenges()
    {
        var now = DateTimeOffset.UtcNow;
        foreach (var item in _challenges)
            if (item.Value.ExpiresAt <= now) _challenges.TryRemove(item.Key, out _);
    }

    private static string NormalizeDigits(string value)
    {
        var result = new StringBuilder(value.Length);
        foreach (var ch in value.Trim())
        {
            if (ch is >= '۰' and <= '۹') result.Append((char)('0' + ch - '۰'));
            else if (ch is >= '٠' and <= '٩') result.Append((char)('0' + ch - '٠'));
            else if (!char.IsWhiteSpace(ch)) result.Append(ch);
        }
        return result.ToString();
    }

    private static string ToPersianDigits(int value) =>
        value.ToString(CultureInfo.InvariantCulture).Replace('0', '۰').Replace('1', '۱').Replace('2', '۲')
            .Replace('3', '۳').Replace('4', '۴').Replace('5', '۵').Replace('6', '۶').Replace('7', '۷')
            .Replace('8', '۸').Replace('9', '۹');

    private sealed record ChallengeState(string Answer, DateTimeOffset ExpiresAt);
}
