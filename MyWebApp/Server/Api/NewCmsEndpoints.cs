using System.Security.Claims;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using MyWebApp.Data;

namespace MyWebApp.Api;

public static class NewCmsEndpoints
{
    public static IEndpointRouteBuilder MapNewCmsEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapGet("/api/newcms/profile", async (ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            var userId = UserId(user);
            if (userId is null) return Results.Unauthorized();
            var profile = await db.CustomerProfiles.AsNoTracking().Where(x => x.OrchardUserId == userId)
                .Select(x => new { x.DisplayName, x.PhoneNumber, x.Email, x.AddressFa, x.AddressEn })
                .SingleOrDefaultAsync();
            return profile is null ? Results.NotFound() : Results.Ok(profile);
        }).RequireAuthorization();

        endpoints.MapPut("/api/newcms/profile", async (ProfileDetailsRequest request, ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            var userId = UserId(user);
            if (userId is null) return Results.Unauthorized();
            if (string.IsNullOrWhiteSpace(request.DisplayName) || request.DisplayName.Length > 200 ||
                (request.PhoneNumber?.Length ?? 0) > 32 || (request.AddressFa?.Length ?? 0) > 4000 ||
                (request.AddressEn?.Length ?? 0) > 4000)
                return Results.BadRequest(new { error = "اطلاعات پروفایل نامعتبر یا بیش از حد مجاز است." });
            var profile = await db.CustomerProfiles.SingleOrDefaultAsync(x => x.OrchardUserId == userId);
            if (profile is null) return Results.NotFound();
            profile.DisplayName = request.DisplayName.Trim();
            profile.PhoneNumber = Clean(request.PhoneNumber);
            profile.AddressFa = Clean(request.AddressFa);
            profile.AddressEn = Clean(request.AddressEn);
            profile.UpdatedUtc = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return Results.Ok(new { profile.DisplayName, profile.PhoneNumber, profile.Email, profile.AddressFa, profile.AddressEn });
        }).RequireAuthorization();

        endpoints.MapGet("/api/newcms/feedback", async (ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            var userId = UserId(user);
            if (userId is null) return Results.Unauthorized();
            var profileId = await db.CustomerProfiles.Where(x => x.OrchardUserId == userId)
                .Select(x => (int?)x.Id).SingleOrDefaultAsync();
            if (profileId is null) return Results.Ok(Array.Empty<object>());
            return Results.Ok(await db.CustomerFeedback.AsNoTracking()
                .Where(x => x.CustomerProfileId == profileId)
                .OrderByDescending(x => x.CreatedUtc)
                .Select(x => new { x.Id, x.CustomerOrderId, x.Comment, x.CreatedUtc })
                .ToListAsync());
        }).RequireAuthorization();

        endpoints.MapPost("/api/newcms/feedback", async (CreateFeedbackRequest request, ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            var userId = UserId(user);
            if (userId is null) return Results.Unauthorized();
            if (string.IsNullOrWhiteSpace(request.Comment) || request.Comment.Trim().Length > 4000)
                return Results.BadRequest(new { error = "متن توضیحات الزامی است و حداکثر ۴۰۰۰ نویسه می‌تواند باشد." });
            var profile = await db.CustomerProfiles.SingleOrDefaultAsync(x => x.OrchardUserId == userId);
            if (profile is null) return Results.Conflict(new { error = "پروفایل مشتری یافت نشد." });
            if (request.OrderId is not null &&
                !await db.Orders.AnyAsync(x => x.Id == request.OrderId && x.CustomerProfileId == profile.Id))
                return Results.BadRequest(new { error = "سفارش انتخاب‌شده متعلق به حساب شما نیست." });
            var feedback = new CustomerFeedback
            {
                CustomerProfileId = profile.Id,
                CustomerOrderId = request.OrderId,
                Comment = request.Comment.Trim(),
                CreatedUtc = DateTime.UtcNow
            };
            db.CustomerFeedback.Add(feedback);
            await db.SaveChangesAsync();
            return Results.Created($"/api/newcms/feedback/{feedback.Id}",
                new { feedback.Id, feedback.Comment, feedback.CreatedUtc });
        }).RequireAuthorization().RequireRateLimiting("captcha-submit");

        var admin = endpoints.MapGroup("/api/newcms/admin")
            .RequireAuthorization(policy => policy.RequireRole("Administrator", "SiteManager"));

        admin.MapGet("/customers", async (MyWebAppDbContext db) =>
            Results.Ok(await db.CustomerProfiles.AsNoTracking()
                .OrderByDescending(x => x.CreatedUtc)
                .Select(x => new { x.Id, x.DisplayName, x.Email, x.PhoneNumber, x.CreatedUtc })
                .Take(200).ToListAsync()));

        admin.MapGet("/feedback", async (MyWebAppDbContext db) =>
            Results.Ok(await db.CustomerFeedback.AsNoTracking()
                .Include(x => x.Customer)
                .OrderByDescending(x => x.CreatedUtc)
                .Take(200)
                .Select(x => new
                {
                    x.Id, customer = x.Customer.DisplayName, x.CustomerOrderId, x.Comment, x.CreatedUtc
                }).ToListAsync()));

        return endpoints;
    }

    private static string? UserId(ClaimsPrincipal user) =>
        user.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    private static string? Clean(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    public sealed record ProfileDetailsRequest(string DisplayName, string? PhoneNumber, string? AddressFa, string? AddressEn);
    public sealed record CreateFeedbackRequest(long? OrderId, string Comment);
}
