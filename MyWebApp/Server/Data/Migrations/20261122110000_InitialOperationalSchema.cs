using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace MyWebApp.Data.Migrations;

[DbContext(typeof(MyWebAppDbContext))]
[Migration("20261122110000_InitialOperationalSchema")]
public sealed class InitialOperationalSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            CREATE TABLE dbo.CustomerProfiles (
                Id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_CustomerProfiles PRIMARY KEY,
                OrchardUserId nvarchar(256) NOT NULL,
                DisplayName nvarchar(200) NOT NULL,
                PhoneNumber nvarchar(32) NULL,
                Email nvarchar(320) NULL,
                AddressFa nvarchar(max) NULL,
                AddressEn nvarchar(max) NULL,
                CreatedUtc datetime2 NOT NULL,
                UpdatedUtc datetime2 NOT NULL,
                LastOrderSubmittedUtc datetime2 NULL
            );

            CREATE TABLE dbo.Orders (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Orders PRIMARY KEY,
                OrderNumber nvarchar(40) NOT NULL,
                CustomerProfileId int NOT NULL,
                Status nvarchar(32) NOT NULL,
                CustomerNote nvarchar(max) NULL,
                CreatedUtc datetime2 NOT NULL,
                UpdatedUtc datetime2 NOT NULL,
                CONSTRAINT FK_Orders_CustomerProfiles_CustomerProfileId
                    FOREIGN KEY (CustomerProfileId) REFERENCES dbo.CustomerProfiles(Id) ON DELETE NO ACTION
            );

            CREATE TABLE dbo.OrderItems (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_OrderItems PRIMARY KEY,
                CustomerOrderId bigint NOT NULL,
                OrchardContentItemId nvarchar(256) NULL,
                ProductCode nvarchar(64) NOT NULL,
                ProductName nvarchar(250) NOT NULL,
                ProductDescription nvarchar(4000) NULL,
                UnitPrice decimal(18,2) NULL,
                CurrencyCode nvarchar(8) NOT NULL CONSTRAINT DF_OrderItems_CurrencyCode DEFAULT N'IRR',
                Quantity int NOT NULL,
                CONSTRAINT FK_OrderItems_Orders_CustomerOrderId
                    FOREIGN KEY (CustomerOrderId) REFERENCES dbo.Orders(Id) ON DELETE CASCADE
            );

            CREATE TABLE dbo.OrderStatusHistory (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_OrderStatusHistory PRIMARY KEY,
                CustomerOrderId bigint NOT NULL,
                PreviousStatus nvarchar(32) NULL,
                NewStatus nvarchar(32) NOT NULL,
                PublicMessage nvarchar(max) NULL,
                InternalNote nvarchar(max) NULL,
                ChangedByOrchardUserId nvarchar(256) NOT NULL,
                ChangedUtc datetime2 NOT NULL,
                CONSTRAINT FK_OrderStatusHistory_Orders_CustomerOrderId
                    FOREIGN KEY (CustomerOrderId) REFERENCES dbo.Orders(Id) ON DELETE CASCADE
            );

            CREATE TABLE dbo.CustomerFeedback (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_CustomerFeedback PRIMARY KEY,
                CustomerProfileId int NOT NULL,
                CustomerOrderId bigint NULL,
                Comment nvarchar(4000) NOT NULL,
                CreatedUtc datetime2 NOT NULL,
                CONSTRAINT FK_CustomerFeedback_CustomerProfiles_CustomerProfileId
                    FOREIGN KEY (CustomerProfileId) REFERENCES dbo.CustomerProfiles(Id) ON DELETE NO ACTION,
                CONSTRAINT FK_CustomerFeedback_Orders_CustomerOrderId
                    FOREIGN KEY (CustomerOrderId) REFERENCES dbo.Orders(Id) ON DELETE SET NULL
            );

            CREATE TABLE dbo.Surveys (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Surveys PRIMARY KEY,
                Code nvarchar(80) NOT NULL,
                TitleFa nvarchar(250) NOT NULL,
                TitleEn nvarchar(250) NOT NULL,
                DescriptionFa nvarchar(max) NULL,
                DescriptionEn nvarchar(max) NULL,
                MetricType nvarchar(16) NOT NULL,
                TriggerEvent nvarchar(40) NOT NULL,
                IsPublished bit NOT NULL,
                AllowMultipleResponses bit NOT NULL,
                StartsUtc datetime2 NULL,
                EndsUtc datetime2 NULL,
                CreatedUtc datetime2 NOT NULL,
                UpdatedUtc datetime2 NOT NULL
            );

            CREATE TABLE dbo.SurveyQuestions (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_SurveyQuestions PRIMARY KEY,
                CustomerSurveyId bigint NOT NULL,
                TextFa nvarchar(1000) NOT NULL,
                TextEn nvarchar(1000) NOT NULL,
                QuestionType nvarchar(24) NOT NULL,
                MetricKey nvarchar(16) NULL,
                OptionsJson nvarchar(4000) NULL,
                ScaleMin int NOT NULL,
                ScaleMax int NOT NULL,
                SortOrder int NOT NULL,
                IsRequired bit NOT NULL,
                FollowUpPromptFa nvarchar(500) NULL,
                FollowUpPromptEn nvarchar(500) NULL,
                CONSTRAINT FK_SurveyQuestions_Surveys_CustomerSurveyId
                    FOREIGN KEY (CustomerSurveyId) REFERENCES dbo.Surveys(Id) ON DELETE CASCADE
            );

            CREATE TABLE dbo.SurveyResponses (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_SurveyResponses PRIMARY KEY,
                CustomerSurveyId bigint NOT NULL,
                CustomerProfileId int NULL,
                CustomerOrderId bigint NULL,
                OrchardUserId nvarchar(256) NULL,
                Channel nvarchar(32) NOT NULL,
                CompletionDurationSeconds int NULL,
                SubmittedUtc datetime2 NOT NULL,
                CONSTRAINT FK_SurveyResponses_Surveys_CustomerSurveyId
                    FOREIGN KEY (CustomerSurveyId) REFERENCES dbo.Surveys(Id) ON DELETE NO ACTION,
                CONSTRAINT FK_SurveyResponses_CustomerProfiles_CustomerProfileId
                    FOREIGN KEY (CustomerProfileId) REFERENCES dbo.CustomerProfiles(Id) ON DELETE NO ACTION,
                CONSTRAINT FK_SurveyResponses_Orders_CustomerOrderId
                    FOREIGN KEY (CustomerOrderId) REFERENCES dbo.Orders(Id) ON DELETE SET NULL
            );

            CREATE TABLE dbo.SurveyAnswers (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_SurveyAnswers PRIMARY KEY,
                SurveyResponseId bigint NOT NULL,
                SurveyQuestionId bigint NOT NULL,
                AnswerValue nvarchar(4000) NOT NULL,
                NumericValue decimal(18,2) NULL,
                TextValue nvarchar(2000) NULL,
                CONSTRAINT FK_SurveyAnswers_SurveyResponses_SurveyResponseId
                    FOREIGN KEY (SurveyResponseId) REFERENCES dbo.SurveyResponses(Id) ON DELETE CASCADE,
                CONSTRAINT FK_SurveyAnswers_SurveyQuestions_SurveyQuestionId
                    FOREIGN KEY (SurveyQuestionId) REFERENCES dbo.SurveyQuestions(Id) ON DELETE NO ACTION
            );

            CREATE UNIQUE INDEX IX_CustomerProfiles_OrchardUserId ON dbo.CustomerProfiles(OrchardUserId);
            CREATE UNIQUE INDEX IX_Orders_OrderNumber ON dbo.Orders(OrderNumber);
            CREATE INDEX IX_Orders_CustomerProfileId ON dbo.Orders(CustomerProfileId);
            CREATE INDEX IX_OrderItems_CustomerOrderId ON dbo.OrderItems(CustomerOrderId);
            CREATE INDEX IX_OrderStatusHistory_CustomerOrderId_ChangedUtc ON dbo.OrderStatusHistory(CustomerOrderId, ChangedUtc);
            CREATE INDEX IX_CustomerFeedback_CustomerProfileId_CreatedUtc ON dbo.CustomerFeedback(CustomerProfileId, CreatedUtc);
            CREATE INDEX IX_CustomerFeedback_CustomerOrderId ON dbo.CustomerFeedback(CustomerOrderId);
            CREATE UNIQUE INDEX IX_Surveys_Code ON dbo.Surveys(Code);
            CREATE INDEX IX_Surveys_IsPublished_StartsUtc_EndsUtc ON dbo.Surveys(IsPublished, StartsUtc, EndsUtc);
            CREATE INDEX IX_SurveyQuestions_CustomerSurveyId_SortOrder ON dbo.SurveyQuestions(CustomerSurveyId, SortOrder);
            CREATE INDEX IX_SurveyResponses_CustomerSurveyId_CustomerProfileId_SubmittedUtc ON dbo.SurveyResponses(CustomerSurveyId, CustomerProfileId, SubmittedUtc);
            CREATE UNIQUE INDEX IX_SurveyAnswers_SurveyResponseId_SurveyQuestionId ON dbo.SurveyAnswers(SurveyResponseId, SurveyQuestionId);
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            DROP TABLE IF EXISTS dbo.SurveyAnswers;
            DROP TABLE IF EXISTS dbo.SurveyResponses;
            DROP TABLE IF EXISTS dbo.SurveyQuestions;
            DROP TABLE IF EXISTS dbo.Surveys;
            DROP TABLE IF EXISTS dbo.CustomerFeedback;
            DROP TABLE IF EXISTS dbo.OrderStatusHistory;
            DROP TABLE IF EXISTS dbo.OrderItems;
            DROP TABLE IF EXISTS dbo.Orders;
            DROP TABLE IF EXISTS dbo.CustomerProfiles;
            """);
    }
}
