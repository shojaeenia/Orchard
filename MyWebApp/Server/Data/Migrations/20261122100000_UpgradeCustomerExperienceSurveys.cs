using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace MyWebApp.Data.Migrations;

[DbContext(typeof(MyWebAppDbContext))]
[Migration("20261122100000_UpgradeCustomerExperienceSurveys")]
public sealed class UpgradeCustomerExperienceSurveys : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            -- The initial schema already contains generic/public survey tables.
            -- Preserve their historical data, but mark those instruments as legacy and
            -- extend the same schema for customer-owned CRM instruments.
            ALTER TABLE dbo.Surveys ADD
                Code nvarchar(80) NULL,
                DescriptionFa nvarchar(max) NULL,
                DescriptionEn nvarchar(max) NULL,
                MetricType nvarchar(16) NOT NULL CONSTRAINT DF_Surveys_MetricType DEFAULT ('CUSTOM'),
                TriggerEvent nvarchar(40) NOT NULL CONSTRAINT DF_Surveys_TriggerEvent DEFAULT ('Manual'),
                AllowMultipleResponses bit NOT NULL CONSTRAINT DF_Surveys_AllowMultipleResponses DEFAULT (0),
                StartsUtc datetime2 NULL,
                EndsUtc datetime2 NULL,
                UpdatedUtc datetime2 NOT NULL CONSTRAINT DF_Surveys_UpdatedUtc DEFAULT (SYSUTCDATETIME());

            UPDATE dbo.Surveys
            SET Code = CONCAT('LEGACY-', Id),
                MetricType = 'LEGACY',
                UpdatedUtc = CreatedUtc;

            ALTER TABLE dbo.Surveys ALTER COLUMN Code nvarchar(80) NOT NULL;
            CREATE UNIQUE INDEX IX_Surveys_Code ON dbo.Surveys(Code);
            CREATE INDEX IX_Surveys_IsPublished_StartsUtc_EndsUtc
                ON dbo.Surveys(IsPublished, StartsUtc, EndsUtc);

            ALTER TABLE dbo.SurveyQuestions ADD
                QuestionType nvarchar(24) NOT NULL CONSTRAINT DF_SurveyQuestions_QuestionType DEFAULT ('Text'),
                MetricKey nvarchar(16) NULL,
                OptionsJson nvarchar(4000) NULL,
                ScaleMin int NOT NULL CONSTRAINT DF_SurveyQuestions_ScaleMin DEFAULT (1),
                ScaleMax int NOT NULL CONSTRAINT DF_SurveyQuestions_ScaleMax DEFAULT (5),
                FollowUpPromptFa nvarchar(500) NULL,
                FollowUpPromptEn nvarchar(500) NULL;

            -- Align the pre-existing cascade relationship with the current EF model:
            -- survey responses are retained/restricted rather than cascaded away on survey deletion.
            ALTER TABLE dbo.SurveyResponses DROP CONSTRAINT FK_SurveyResponses_Surveys_CustomerSurveyId;
            ALTER TABLE dbo.SurveyResponses ADD CONSTRAINT FK_SurveyResponses_Surveys_CustomerSurveyId
                FOREIGN KEY (CustomerSurveyId) REFERENCES dbo.Surveys(Id) ON DELETE NO ACTION;

            ALTER TABLE dbo.SurveyResponses ADD
                CustomerProfileId int NULL,
                CustomerOrderId bigint NULL,
                Channel nvarchar(32) NOT NULL CONSTRAINT DF_SurveyResponses_Channel DEFAULT ('Legacy'),
                CompletionDurationSeconds int NULL;

            ALTER TABLE dbo.SurveyResponses ADD CONSTRAINT FK_SurveyResponses_CustomerProfiles_CustomerProfileId
                FOREIGN KEY (CustomerProfileId) REFERENCES dbo.CustomerProfiles(Id) ON DELETE NO ACTION;
            ALTER TABLE dbo.SurveyResponses ADD CONSTRAINT FK_SurveyResponses_Orders_CustomerOrderId
                FOREIGN KEY (CustomerOrderId) REFERENCES dbo.Orders(Id) ON DELETE SET NULL;
            CREATE INDEX IX_SurveyResponses_CustomerSurveyId_CustomerProfileId_SubmittedUtc
                ON dbo.SurveyResponses(CustomerSurveyId, CustomerProfileId, SubmittedUtc);

            ALTER TABLE dbo.SurveyAnswers ADD
                AnswerValue nvarchar(4000) NOT NULL CONSTRAINT DF_SurveyAnswers_AnswerValue DEFAULT (''),
                NumericValue decimal(18,2) NULL,
                TextValue nvarchar(2000) NULL;
            UPDATE dbo.SurveyAnswers
            SET AnswerValue = LEFT(Answer, 4000),
                TextValue = CASE WHEN LEN(Answer) > 0 THEN LEFT(Answer, 2000) ELSE NULL END;
            ALTER TABLE dbo.SurveyAnswers ADD CONSTRAINT FK_SurveyAnswers_SurveyQuestions_SurveyQuestionId
                FOREIGN KEY (SurveyQuestionId) REFERENCES dbo.SurveyQuestions(Id) ON DELETE NO ACTION;
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            ALTER TABLE dbo.SurveyAnswers DROP CONSTRAINT FK_SurveyAnswers_SurveyQuestions_SurveyQuestionId;
            DROP INDEX IX_SurveyResponses_CustomerSurveyId_CustomerProfileId_SubmittedUtc ON dbo.SurveyResponses;
            ALTER TABLE dbo.SurveyResponses DROP CONSTRAINT FK_SurveyResponses_Orders_CustomerOrderId;
            ALTER TABLE dbo.SurveyResponses DROP CONSTRAINT FK_SurveyResponses_CustomerProfiles_CustomerProfileId;
            ALTER TABLE dbo.SurveyResponses DROP CONSTRAINT FK_SurveyResponses_Surveys_CustomerSurveyId;
            ALTER TABLE dbo.SurveyResponses ADD CONSTRAINT FK_SurveyResponses_Surveys_CustomerSurveyId
                FOREIGN KEY (CustomerSurveyId) REFERENCES dbo.Surveys(Id) ON DELETE CASCADE;
            ALTER TABLE dbo.SurveyAnswers DROP CONSTRAINT DF_SurveyAnswers_AnswerValue;
            ALTER TABLE dbo.SurveyAnswers DROP COLUMN AnswerValue, NumericValue, TextValue;
            ALTER TABLE dbo.SurveyResponses DROP CONSTRAINT DF_SurveyResponses_Channel;
            ALTER TABLE dbo.SurveyResponses DROP COLUMN CustomerProfileId, CustomerOrderId, Channel, CompletionDurationSeconds;
            ALTER TABLE dbo.SurveyQuestions DROP CONSTRAINT DF_SurveyQuestions_QuestionType;
            ALTER TABLE dbo.SurveyQuestions DROP CONSTRAINT DF_SurveyQuestions_ScaleMin;
            ALTER TABLE dbo.SurveyQuestions DROP CONSTRAINT DF_SurveyQuestions_ScaleMax;
            ALTER TABLE dbo.SurveyQuestions DROP COLUMN QuestionType, MetricKey, OptionsJson, ScaleMin, ScaleMax, FollowUpPromptFa, FollowUpPromptEn;
            DROP INDEX IX_Surveys_Code ON dbo.Surveys;
            DROP INDEX IX_Surveys_IsPublished_StartsUtc_EndsUtc ON dbo.Surveys;
            ALTER TABLE dbo.Surveys DROP CONSTRAINT DF_Surveys_MetricType;
            ALTER TABLE dbo.Surveys DROP CONSTRAINT DF_Surveys_TriggerEvent;
            ALTER TABLE dbo.Surveys DROP CONSTRAINT DF_Surveys_AllowMultipleResponses;
            ALTER TABLE dbo.Surveys DROP CONSTRAINT DF_Surveys_UpdatedUtc;
            ALTER TABLE dbo.Surveys DROP COLUMN Code, DescriptionFa, DescriptionEn, MetricType, TriggerEvent,
                AllowMultipleResponses, StartsUtc, EndsUtc, UpdatedUtc;
            """);
    }
}
