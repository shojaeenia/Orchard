using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyWebApp.Data;
using OrchardCore.Users;
using OrchardCore.Users.Models;
using OrchardCore.Users.Services;

namespace MyWebApp.Api;

public static class AuthEndpoints
{
    public static IEndpointRouteBuilder MapAuthEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints.MapGroup("/api/auth").WithTags("Authentication");

        group.MapPost(
            "/login",
            async Task<IResult> (
                LoginRequest request,
                [FromServices] IUserService users,
                [FromServices] UserManager<IUser> userManager,
                [FromServices] SignInManager<IUser> signInManager
            ) =>
            {
                if (string.IsNullOrWhiteSpace(request.Identifier) ||
                    string.IsNullOrWhiteSpace(request.Password))
                {
                    return Results.BadRequest(new
                    {
                        error = "شناسه ورود و رمز عبور الزامی است."
                    });
                }

                var identifier = request.Identifier.Trim();
                var user = await userManager.FindByEmailAsync(identifier)
                    ?? await users.GetUserAsync(identifier);

                if (user is null)
                {
                    return Results.Unauthorized();
                }

                var result = await signInManager.CheckPasswordSignInAsync(
                    user,
                    request.Password,
                    lockoutOnFailure: true
                );

                if (!result.Succeeded)
                {
                    return Results.Unauthorized();
                }

                await signInManager.SignInAsync(user, isPersistent: request.RememberMe);

                return Results.Ok(new
                {
                    authenticated = true,
                    userName = user.UserName
                });
            }
        ).AllowAnonymous();

        group.MapPost(
            "/register",
            async Task<IResult> (
                RegisterRequest request,
                [FromServices] IUserService users,
                [FromServices] UserManager<IUser> userManager,
                [FromServices] MyWebAppDbContext db
            ) =>
            {
                if (string.IsNullOrWhiteSpace(request.UserName) ||
                    string.IsNullOrWhiteSpace(request.Email) ||
                    string.IsNullOrWhiteSpace(request.Password) ||
                    string.IsNullOrWhiteSpace(request.DisplayName) || (request.PhoneNumber?.Length ?? 0) > 40)
                {
                    return Results.BadRequest(new
                    {
                        error = "نام کاربری، ایمیل، نام نمایشی و رمز عبور الزامی است."
                    });
                }

                var errors = new List<string>();
                var newUser = await users.RegisterAsync(
                    new RegisterUserForm
                    {
                        UserName = request.UserName.Trim(),
                        Email = request.Email.Trim(),
                        Password = request.Password
                    },
                    (key, message) => errors.Add($"{key}: {message}")
                );

                if (newUser is null || errors.Count > 0)
                {
                    return Results.ValidationProblem(
                        new Dictionary<string, string[]>
                        {
                            ["registration"] = errors.Count == 0
                                ? ["ثبت‌نام توسط تنظیمات Orchard پذیرفته نشد."]
                                : errors.ToArray()
                        }
                    );
                }

                var orchardUserId = await userManager.GetUserIdAsync(newUser);

                db.CustomerProfiles.Add(new CustomerProfile
                {
                    OrchardUserId = orchardUserId,
                    DisplayName = request.DisplayName.Trim(),
                    Email = request.Email.Trim(),
                    PhoneNumber = string.IsNullOrWhiteSpace(request.PhoneNumber) ? null : request.PhoneNumber.Trim()
                });

                await db.SaveChangesAsync();

                return Results.Created(
                    "/api/auth/me",
                    new
                    {
                        registered = true,
                        userName = newUser.UserName
                    }
                );
            }
        ).AllowAnonymous();

        group.MapPost(
            "/change-password",
            async Task<IResult> (
                ChangePasswordRequest request,
                ClaimsPrincipal principal,
                [FromServices] UserManager<IUser> userManager
            ) =>
            {
                if (string.IsNullOrWhiteSpace(request.CurrentPassword) ||
                    string.IsNullOrWhiteSpace(request.NewPassword))
                {
                    return Results.BadRequest(new
                    {
                        error = "رمز عبور فعلی و رمز عبور جدید الزامی هستند."
                    });
                }

                if (request.NewPassword.Length < 8)
                {
                    return Results.BadRequest(new
                    {
                        error = "رمز عبور جدید باید حداقل ۸ نویسه داشته باشد."
                    });
                }

                var user = await userManager.GetUserAsync(principal);

                if (user is null)
                {
                    return Results.Unauthorized();
                }

                var result = await userManager.ChangePasswordAsync(
                    user,
                    request.CurrentPassword,
                    request.NewPassword
                );

                if (!result.Succeeded)
                {
                    return Results.ValidationProblem(
                        result.Errors
                            .GroupBy(error => error.Code)
                            .ToDictionary(
                                group => group.Key,
                                group => group.Select(error => error.Description).ToArray()
                            )
                    );
                }

                return Results.Ok(new
                {
                    changed = true,
                    message = "رمز عبور با موفقیت تغییر کرد."
                });
            }
        ).RequireAuthorization();

        group.MapPost(
            "/logout",
            async ([FromServices] SignInManager<IUser> signInManager) =>
            {
                await signInManager.SignOutAsync();

                return Results.Ok(new
                {
                    authenticated = false
                });
            }
        ).RequireAuthorization();

        group.MapGet(
            "/me",
            IResult (HttpContext context) =>
            {
                if (context.User.Identity?.IsAuthenticated != true)
                {
                    return Results.Unauthorized();
                }

                return Results.Ok(new
                {
                    authenticated = true,
                    userName = context.User.Identity.Name,
                    userId = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value,
                    roles = context.User.FindAll(ClaimTypes.Role).Select(claim => claim.Value)
                });
            }
        ).RequireAuthorization();

        return endpoints;
    }

    public sealed record LoginRequest(
        string Identifier,
        string Password,
        bool RememberMe = false
    );

    public sealed record RegisterRequest(
        string UserName,
        string Email,
        string Password,
        string DisplayName,
        string? PhoneNumber = null
    );

    public sealed record ChangePasswordRequest(
        string CurrentPassword,
        string NewPassword
    );
}
