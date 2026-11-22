using System.Security.Claims;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using MyWebApp.Data;

namespace MyWebApp.Api;

public static class CustomerSurveyEndpoints
{
    public static IEndpointRouteBuilder MapCustomerSurveyEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var admin = endpoints.MapGroup("/api/admin/customer-surveys")
            .RequireAuthorization(policy => policy.RequireRole("Administrator", "SiteManager"));

        admin.MapGet("/", async (MyWebAppDbContext db) =>
        {
            var surveys = await db.Surveys.AsNoTracking().Where(x => x.MetricType != "LEGACY")
                .Include(x => x.Questions)
                .Include(x => x.Responses).ThenInclude(x => x.Answers).ThenInclude(x => x.Question)
                .OrderByDescending(x => x.CreatedUtc).ToListAsync();

            return Results.Ok(surveys.Select(s =>
            {
                var customerResponses = s.Responses.Where(r => r.CustomerProfileId != null && r.Channel == "CustomerPortal").ToList();
                var nps = customerResponses.SelectMany(r => r.Answers)
                    .Where(a => a.Question.MetricKey == "NPS" && a.NumericValue != null)
                    .Select(a => (double)a.NumericValue!.Value).ToArray();
                var csat = customerResponses.SelectMany(r => r.Answers)
                    .Where(a => a.Question.MetricKey == "CSAT" && a.NumericValue != null)
                    .Select(a => (double)a.NumericValue!.Value).ToArray();
                var ces = customerResponses.SelectMany(r => r.Answers)
                    .Where(a => a.Question.MetricKey == "CES" && a.NumericValue != null)
                    .Select(a => (double)a.NumericValue!.Value).ToArray();
                var npsScore = nps.Length == 0 ? (double?)null :
                    (nps.Count(x => x >= 9) - nps.Count(x => x <= 6)) * 100d / nps.Length;
                return new
                {
                    s.Id, s.Code, s.TitleFa, s.TitleEn, s.DescriptionFa, s.DescriptionEn,
                    s.MetricType, s.TriggerEvent, s.IsPublished, s.AllowMultipleResponses,
                    s.StartsUtc, s.EndsUtc, s.CreatedUtc,
                    questionCount = s.Questions.Count, responseCount = customerResponses.Count,
                    npsScore, csatAverage = csat.Length == 0 ? (double?)null : csat.Average(),
                    cesAverage = ces.Length == 0 ? (double?)null : ces.Average(),
                    questions = s.Questions.OrderBy(q => q.SortOrder).Select(q => new
                    {
                        q.Id, q.TextFa, q.TextEn, q.QuestionType, q.MetricKey,
                        options = string.IsNullOrWhiteSpace(q.OptionsJson) ? Array.Empty<string>() : JsonSerializer.Deserialize<string[]>(q.OptionsJson) ?? Array.Empty<string>(),
                        q.ScaleMin, q.ScaleMax, q.SortOrder, q.IsRequired,
                        q.FollowUpPromptFa, q.FollowUpPromptEn
                    })
                };
            }));
        });

        admin.MapPost("/", async (CreateCustomerSurveyRequest request, MyWebAppDbContext db) =>
        {
            if (string.IsNullOrWhiteSpace(request.Code) || request.Code.Trim().Length > 80 ||
                string.IsNullOrWhiteSpace(request.TitleFa) || string.IsNullOrWhiteSpace(request.TitleEn) ||
                request.TitleFa.Length > 250 || request.TitleEn.Length > 250 ||
                request.Questions is null || request.Questions.Count is < 1 or > 30)
                return Results.BadRequest(new { error = "کد، عنوان دوزبانه و حداقل یک پرسش (حداکثر ۳۰ پرسش) الزامی است." });

            var code = request.Code.Trim();
            if (await db.Surveys.AnyAsync(x => x.Code == code))
                return Results.Conflict(new { error = "کد این نظرسنجی قبلاً استفاده شده است." });

            var allowedTypes = new[] { "Nps", "Csat", "Ces", "Rating", "SingleChoice", "MultiChoice", "YesNo", "Text" };
            var survey = new CustomerSurvey
            {
                Code = code,
                TitleFa = request.TitleFa.Trim(),
                TitleEn = request.TitleEn.Trim(),
                DescriptionFa = request.DescriptionFa?.Trim(),
                DescriptionEn = request.DescriptionEn?.Trim(),
                MetricType = request.MetricType is "NPS" or "CSAT" or "CES" ? request.MetricType : "CUSTOM",
                TriggerEvent = request.TriggerEvent is "AfterOrderDelivered" or "Periodic" ? request.TriggerEvent : "Manual",
                IsPublished = request.IsPublished,
                AllowMultipleResponses = request.AllowMultipleResponses,
                StartsUtc = request.StartsUtc,
                EndsUtc = request.EndsUtc,
                CreatedUtc = DateTime.UtcNow,
                UpdatedUtc = DateTime.UtcNow
            };

            for (var i = 0; i < request.Questions.Count; i++)
            {
                var q = request.Questions[i];
                if (string.IsNullOrWhiteSpace(q.TextFa) || string.IsNullOrWhiteSpace(q.TextEn) ||
                    q.TextFa.Length > 1000 || q.TextEn.Length > 1000 ||
                    !allowedTypes.Contains(q.QuestionType) ||
                    q.ScaleMin < 0 || q.ScaleMax > 10 || q.ScaleMax <= q.ScaleMin ||
                    (q.Options?.Count ?? 0) > 30 || (q.Options ?? new List<string>()).Any(x => string.IsNullOrWhiteSpace(x) || x.Length > 180) ||
                    (q.QuestionType is "SingleChoice" or "MultiChoice" && (q.Options?.Count ?? 0) == 0) ||
                    (q.QuestionType == "Nps" && (q.ScaleMin != 0 || q.ScaleMax != 10)))
                    return Results.BadRequest(new { error = $"پرسش شماره {i + 1} معتبر نیست." });

                var metric = q.MetricKey is "NPS" or "CSAT" or "CES" ? q.MetricKey :
                    q.QuestionType switch { "Nps" => "NPS", "Csat" => "CSAT", "Ces" => "CES", _ => null };
                survey.Questions.Add(new SurveyQuestion
                {
                    TextFa = q.TextFa.Trim(), TextEn = q.TextEn.Trim(),
                    QuestionType = q.QuestionType, MetricKey = metric,
                    OptionsJson = q.Options is { Count: > 0 } ? JsonSerializer.Serialize(q.Options) : null,
                    ScaleMin = q.ScaleMin, ScaleMax = q.ScaleMax,
                    SortOrder = q.SortOrder == 0 ? i : q.SortOrder,
                    IsRequired = q.IsRequired,
                    FollowUpPromptFa = q.FollowUpPromptFa,
                    FollowUpPromptEn = q.FollowUpPromptEn
                });
            }

            db.Surveys.Add(survey);
            await db.SaveChangesAsync();
            return Results.Created($"/api/admin/customer-surveys/{survey.Id}", new { survey.Id, survey.Code });
        });

        endpoints.MapGet("/api/customer-surveys/available", async (ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            var userId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrWhiteSpace(userId)) return Results.Unauthorized();
            var customer = await db.CustomerProfiles.AsNoTracking().SingleOrDefaultAsync(x => x.OrchardUserId == userId);
            if (customer is null) return Results.Ok(Array.Empty<object>());

            var now = DateTime.UtcNow;
            var surveys = await db.Surveys.AsNoTracking().Where(x => x.IsPublished && x.MetricType != "LEGACY" &&
                (x.StartsUtc == null || x.StartsUtc <= now) && (x.EndsUtc == null || x.EndsUtc >= now))
                .Include(x => x.Questions).OrderByDescending(x => x.CreatedUtc).ToListAsync();
            var completedIds = await db.SurveyResponses.AsNoTracking()
                .Where(x => x.CustomerProfileId == customer.Id)
                .Select(x => x.CustomerSurveyId).Distinct().ToListAsync();
            var deliveredOrderExists = await db.Orders.AnyAsync(x => x.CustomerProfileId == customer.Id && x.Status == OrderStatus.Delivered);
            var available = surveys.Where(x => (x.AllowMultipleResponses || !completedIds.Contains(x.Id)) &&
                (x.TriggerEvent != "AfterOrderDelivered" || deliveredOrderExists));
            var orders = await db.Orders.AsNoTracking().Where(x => x.CustomerProfileId == customer.Id)
                .OrderByDescending(x => x.CreatedUtc).Select(x => new { x.Id, x.OrderNumber, status = x.Status.ToString(), x.CreatedUtc }).ToListAsync();
            return Results.Ok(new
            {
                orders,
                surveys = available.Select(s => new
                {
                    s.Id, s.Code, s.TitleFa, s.TitleEn, s.DescriptionFa, s.DescriptionEn,
                    s.MetricType, s.TriggerEvent,
                    questions = s.Questions.OrderBy(q => q.SortOrder).Select(q => new
                    {
                        q.Id, q.TextFa, q.TextEn, q.QuestionType, q.MetricKey,
                        options = string.IsNullOrWhiteSpace(q.OptionsJson) ? Array.Empty<string>() : JsonSerializer.Deserialize<string[]>(q.OptionsJson) ?? Array.Empty<string>(),
                        q.ScaleMin, q.ScaleMax, q.IsRequired, q.FollowUpPromptFa, q.FollowUpPromptEn
                    })
                })
            });
        }).RequireAuthorization();

        endpoints.MapPost("/api/customer-surveys/{surveyId:long}/responses", async (
            long surveyId, SubmitCustomerSurveyRequest request, ClaimsPrincipal user, MyWebAppDbContext db) =>
        {
            var userId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrWhiteSpace(userId)) return Results.Unauthorized();
            var customer = await db.CustomerProfiles.SingleOrDefaultAsync(x => x.OrchardUserId == userId);
            if (customer is null) return Results.NotFound(new { error = "پرونده مشتری یافت نشد." });

            var survey = await db.Surveys.Include(x => x.Questions)
                .SingleOrDefaultAsync(x => x.Id == surveyId && x.IsPublished);
            if (survey is null) return Results.NotFound();
            var now = DateTime.UtcNow;
            if ((survey.StartsUtc != null && survey.StartsUtc > now) || (survey.EndsUtc != null && survey.EndsUtc < now))
                return Results.BadRequest(new { error = "مهلت پاسخ‌گویی به این نظرسنجی فعال نیست." });
            if (!survey.AllowMultipleResponses && await db.SurveyResponses.AnyAsync(x => x.CustomerSurveyId == surveyId && x.CustomerProfileId == customer.Id))
                return Results.Conflict(new { error = "پاسخ این نظرسنجی قبلاً ثبت شده است." });
            if (survey.TriggerEvent == "AfterOrderDelivered" && (request.OrderId is null || !await db.Orders.AnyAsync(x => x.Id == request.OrderId && x.CustomerProfileId == customer.Id && x.Status == OrderStatus.Delivered)))
                return Results.BadRequest(new { error = "برای این نظرسنجی باید سفارش تحویل‌شده مرتبط را انتخاب کنید." });
            if (request.OrderId is not null && !await db.Orders.AnyAsync(x => x.Id == request.OrderId && x.CustomerProfileId == customer.Id))
                return Results.BadRequest(new { error = "سفارش انتخاب‌شده متعلق به این حساب نیست." });

            var questionMap = survey.Questions.ToDictionary(x => x.Id);
            if (request.Answers is null || request.Answers.Count > survey.Questions.Count ||
                request.Answers.Any(x => !questionMap.ContainsKey(x.QuestionId)) || request.Answers.GroupBy(x => x.QuestionId).Any(g => g.Count() > 1) ||
                survey.Questions.Any(q => q.IsRequired && !request.Answers.Any(a => a.QuestionId == q.Id && !string.IsNullOrWhiteSpace(a.Value))) ||
                !request.Answers.Any(a => !string.IsNullOrWhiteSpace(a.Value)))
                return Results.BadRequest(new { error = "پاسخ به پرسش‌های ضروری الزامی است." });

            var response = new SurveyResponse
            {
                CustomerSurveyId = surveyId, CustomerProfileId = customer.Id,
                CustomerOrderId = request.OrderId, OrchardUserId = userId,
                Channel = "CustomerPortal", CompletionDurationSeconds = request.CompletionDurationSeconds,
                SubmittedUtc = DateTime.UtcNow
            };
            foreach (var answer in request.Answers)
            {
                var q = questionMap[answer.QuestionId];
                var value = answer.Value?.Trim() ?? "";
                if (string.IsNullOrWhiteSpace(value) && !q.IsRequired) continue;
                if (value.Length > 4000) return Results.BadRequest(new { error = "طول پاسخ بیش از حد مجاز است." });
                decimal? numeric = null;
                if (q.QuestionType is "Nps" or "Csat" or "Ces" or "Rating")
                {
                    if (!decimal.TryParse(value, System.Globalization.NumberStyles.Number, System.Globalization.CultureInfo.InvariantCulture, out var score) ||
                        score < q.ScaleMin || score > q.ScaleMax)
                        return Results.BadRequest(new { error = $"امتیاز پرسش «{q.TextFa}» خارج از محدوده است." });
                    numeric = score;
                }
                else if (q.QuestionType is "SingleChoice" or "MultiChoice")
                {
                    string[] options = string.IsNullOrWhiteSpace(q.OptionsJson) ? Array.Empty<string>() : JsonSerializer.Deserialize<string[]>(q.OptionsJson) ?? Array.Empty<string>();
                    string[] selected;
                    if (q.QuestionType == "MultiChoice")
                    {
                        try
                        {
                            selected = JsonSerializer.Deserialize<string[]>(value) ?? Array.Empty<string>();
                        }
                        catch (JsonException)
                        {
                            return Results.BadRequest(new { error = $"قالب پاسخ چندگزینه‌ای برای «{q.TextFa}» معتبر نیست." });
                        }
                    }
                    else
                    {
                        selected = new[] { value };
                    }

                    if (selected.Length == 0 || selected.Any(x => string.IsNullOrWhiteSpace(x) || !options.Contains(x)) ||
                        selected.Distinct(StringComparer.Ordinal).Count() != selected.Length)
                        return Results.BadRequest(new { error = $"گزینه انتخاب‌شده برای «{q.TextFa}» معتبر نیست." });
                }
                else if (q.QuestionType == "YesNo" && value is not ("Yes" or "No"))
                    return Results.BadRequest(new { error = $"پاسخ پرسش «{q.TextFa}» معتبر نیست." });
                else if (q.QuestionType == "Text" && value.Length > 2000)
                    return Results.BadRequest(new { error = "پاسخ متنی حداکثر ۲۰۰۰ نویسه است." });

                response.Answers.Add(new SurveyAnswer
                {
                    SurveyQuestionId = q.Id, AnswerValue = value,
                    NumericValue = numeric, TextValue = q.QuestionType == "Text" ? value : null
                });
            }
            db.SurveyResponses.Add(response);
            await db.SaveChangesAsync();
            return Results.Created($"/api/customer-surveys/{surveyId}/responses", new { response.Id, submitted = true });
        }).RequireAuthorization();

        return endpoints;
    }

    public sealed record CreateCustomerSurveyRequest(string Code, string TitleFa, string TitleEn,
        string? DescriptionFa, string? DescriptionEn, string MetricType, string TriggerEvent,
        bool IsPublished, bool AllowMultipleResponses, DateTime? StartsUtc, DateTime? EndsUtc,
        List<SurveyQuestionInput>? Questions);
    public sealed record SurveyQuestionInput(string TextFa, string TextEn, string QuestionType, string? MetricKey,
        List<string>? Options, int ScaleMin, int ScaleMax, int SortOrder, bool IsRequired,
        string? FollowUpPromptFa, string? FollowUpPromptEn);
    public sealed record SubmitCustomerSurveyRequest(long? OrderId, int? CompletionDurationSeconds,
        List<SurveyAnswerInput>? Answers);
    public sealed record SurveyAnswerInput(long QuestionId, string? Value);
}
