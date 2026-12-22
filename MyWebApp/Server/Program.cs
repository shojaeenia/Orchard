using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Localization;
using System.Globalization;
using Microsoft.Extensions.Options;
using MyWebApp.Api;
using MyWebApp.Data;
using MyWebApp.Security;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

// Orchard Core remains the single identity, CMS, role and cookie-authentication provider.
builder.Services.AddLocalization(options => options.ResourcesPath = "Resources");
builder.Services.AddOrchardCms();
builder.Services.AddHttpClient();
builder.Services.AddSingleton<ILocalCaptchaService, LocalCaptchaService>();
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.OnRejected = async (context, cancellationToken) =>
    {
        context.HttpContext.Response.ContentType = "application/json";
        await context.HttpContext.Response.WriteAsJsonAsync(
            new { error = "تعداد درخواست‌ها بیش از حد مجاز است. چند دقیقه بعد دوباره تلاش کنید." },
            cancellationToken);
    };
    options.AddPolicy("captcha-challenge", context =>
        RateLimitPartition.GetFixedWindowLimiter(context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions { PermitLimit = 12, Window = TimeSpan.FromMinutes(1), QueueLimit = 0, AutoReplenishment = true }));
    options.AddPolicy("captcha-submit", context =>
        RateLimitPartition.GetFixedWindowLimiter(context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions { PermitLimit = 20, Window = TimeSpan.FromMinutes(5), QueueLimit = 0, AutoReplenishment = true }));
});

var connectionString = builder.Configuration.GetConnectionString("MyWebApp")
    ?? throw new InvalidOperationException("Connection string 'MyWebApp' is missing. Configure ConnectionStrings:MyWebApp.");

builder.Services.AddDbContext<MyWebAppDbContext>(options => options.UseSqlServer(connectionString));

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseRateLimiter();

app.Use(async (context, next) =>
{
    if (string.Equals(context.Request.Path.Value?.TrimEnd('/'), "/ui", StringComparison.OrdinalIgnoreCase))
    {
        context.Response.Redirect("/", permanent: true);
        return;
    }
    await next();
});

// Protect cookie-authenticated state changes from cross-origin browser requests.
// Browsers send Origin on API writes; Referer is accepted as a compatibility fallback.
// Compare scheme and authority (including a non-default port), not just the hostname.
app.Use(async (context, next) =>
{
    if (context.Request.Path.StartsWithSegments("/api") &&
        (HttpMethods.IsPost(context.Request.Method) || HttpMethods.IsPut(context.Request.Method) ||
         HttpMethods.IsPatch(context.Request.Method) || HttpMethods.IsDelete(context.Request.Method)))
    {
        var origin = context.Request.Headers["Origin"].ToString();
        var source = string.IsNullOrWhiteSpace(origin)
            ? context.Request.Headers["Referer"].ToString()
            : origin;
        var expectedPort = context.Request.Host.Port ??
            (string.Equals(context.Request.Scheme, "https", StringComparison.OrdinalIgnoreCase) ? 443 : 80);

        if (string.IsNullOrWhiteSpace(source) ||
            !Uri.TryCreate(source, UriKind.Absolute, out var sourceUri) ||
            !string.IsNullOrEmpty(sourceUri.UserInfo) ||
            !string.Equals(sourceUri.Scheme, context.Request.Scheme, StringComparison.OrdinalIgnoreCase) ||
            !string.Equals(sourceUri.Host, context.Request.Host.Host, StringComparison.OrdinalIgnoreCase) ||
            sourceUri.Port != expectedPort)
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            return;
        }
    }

    await next();
});

app.UseDefaultFiles();
app.UseStaticFiles();
app.UseOrchardCore();

app.MapGet("/api/site/culture", (HttpContext context, IOptions<RequestLocalizationOptions> localizationOptions) =>
{
    context.Response.Headers.CacheControl = "no-store";
    var requestCulture = context.Features.Get<IRequestCultureFeature>()?.RequestCulture;
    var supportedCultures = localizationOptions.Value.SupportedUICultures?
        .Select(culture => culture.Name)
        .ToArray() ?? [];
    var pathCulture = context.Request.Query["pathCulture"].ToString();
    var selectedPathCulture = supportedCultures.FirstOrDefault(culture =>
        string.Equals(culture, pathCulture, StringComparison.OrdinalIgnoreCase))
        ?? supportedCultures.FirstOrDefault(culture =>
            culture.StartsWith(pathCulture + "-", StringComparison.OrdinalIgnoreCase));
    var currentCulture = selectedPathCulture
        ?? supportedCultures.FirstOrDefault(culture =>
            string.Equals(culture, requestCulture?.UICulture.Name, StringComparison.OrdinalIgnoreCase))
        ?? localizationOptions.Value.DefaultRequestCulture.UICulture.Name;

    // Static Next.js locale entry routes (/en and /ar) are presentation routes.
    // When one is opened directly, let the server validate it against Orchard's
    // supported cultures and persist the selection using ASP.NET Core's culture cookie.
    if (selectedPathCulture is not null &&
        !string.Equals(requestCulture?.UICulture.Name, selectedPathCulture, StringComparison.OrdinalIgnoreCase))
    {
        context.Response.Cookies.Append(
            CookieRequestCultureProvider.DefaultCookieName,
            CookieRequestCultureProvider.MakeCookieValue(new RequestCulture(selectedPathCulture)),
            new CookieOptions
            {
                IsEssential = true,
                HttpOnly = false,
                Secure = context.Request.IsHttps,
                SameSite = SameSiteMode.Lax,
                Path = "/",
                Expires = DateTimeOffset.UtcNow.AddDays(14)
            });
    }

    var direction = CultureInfo.GetCultureInfo(currentCulture).TextInfo.IsRightToLeft ? "rtl" : "ltr";
    var supportedCultureOptions = supportedCultures.Select(tag =>
    {
        var cultureInfo = CultureInfo.GetCultureInfo(tag);
        string? regionCode = null;
        try
        {
            regionCode = new RegionInfo(tag).TwoLetterISORegionName.ToUpperInvariant();
        }
        catch (ArgumentException)
        {
            // Some valid cultures are not associated with a geographic region.
        }
        var flagEmoji = string.IsNullOrWhiteSpace(regionCode)
            ? null
            : string.Concat(regionCode.Select(character =>
                char.ConvertFromUtf32(0x1F1E6 + character - 'A')));
        return new
        {
            culture = tag,
            nativeName = cultureInfo.NativeName,
            englishName = cultureInfo.EnglishName,
            regionCode,
            flagEmoji
        };
    }).ToArray();

    return Results.Ok(new
    {
        culture = currentCulture,
        defaultCulture = localizationOptions.Value.DefaultRequestCulture.UICulture.Name,
        direction,
        supportedCultures,
        supportedCultureOptions
    });
});

app.MapAuthEndpoints();
app.MapOperationalEndpoints();
app.MapNewCmsEndpoints();
app.MapOrchardContentManagementEndpoints();
app.MapSiteContentEndpoints();
app.MapCustomerSurveyEndpoints();

app.Run();
