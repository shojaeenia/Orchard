using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace MyWebApp.Data.Migrations;

[DbContext(typeof(MyWebAppDbContext))]
[Migration("20261115150000_InitialOperationalSchema")]
public sealed class InitialOperationalSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            CREATE TABLE dbo.Products (
                Id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Products PRIMARY KEY,
                Code nvarchar(64) NOT NULL,
                NameFa nvarchar(250) NOT NULL,
                NameEn nvarchar(250) NOT NULL,
                DescriptionFa nvarchar(max) NULL,
                DescriptionEn nvarchar(max) NULL,
                ImageUrl nvarchar(max) NULL,
                IsActive bit NOT NULL,
                CreatedUtc datetime2 NOT NULL,
                UpdatedUtc datetime2 NOT NULL
            );
            CREATE UNIQUE INDEX IX_Products_Code ON dbo.Products(Code);

            CREATE TABLE dbo.CustomerProfiles (
                Id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_CustomerProfiles PRIMARY KEY,
                OrchardUserId nvarchar(256) NOT NULL,
                DisplayName nvarchar(200) NOT NULL,
                PhoneNumber nvarchar(32) NULL,
                Email nvarchar(320) NULL,
                AddressFa nvarchar(max) NULL,
                AddressEn nvarchar(max) NULL,
                CreatedUtc datetime2 NOT NULL,
                UpdatedUtc datetime2 NOT NULL
            );
            CREATE UNIQUE INDEX IX_CustomerProfiles_OrchardUserId ON dbo.CustomerProfiles(OrchardUserId);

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
            CREATE UNIQUE INDEX IX_Orders_OrderNumber ON dbo.Orders(OrderNumber);
            CREATE INDEX IX_Orders_CustomerProfileId ON dbo.Orders(CustomerProfileId);

            CREATE TABLE dbo.Surveys (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Surveys PRIMARY KEY,
                TitleFa nvarchar(max) NOT NULL,
                TitleEn nvarchar(max) NOT NULL,
                IsPublished bit NOT NULL,
                CreatedUtc datetime2 NOT NULL
            );

            CREATE TABLE dbo.OrderItems (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_OrderItems PRIMARY KEY,
                CustomerOrderId bigint NOT NULL,
                ProductId int NOT NULL,
                ProductCode nvarchar(64) NOT NULL,
                ProductName nvarchar(250) NOT NULL,
                Quantity int NOT NULL,
                CONSTRAINT FK_OrderItems_Orders_CustomerOrderId
                    FOREIGN KEY (CustomerOrderId) REFERENCES dbo.Orders(Id) ON DELETE CASCADE,
                CONSTRAINT FK_OrderItems_Products_ProductId
                    FOREIGN KEY (ProductId) REFERENCES dbo.Products(Id) ON DELETE NO ACTION
            );
            CREATE INDEX IX_OrderItems_CustomerOrderId ON dbo.OrderItems(CustomerOrderId);
            CREATE INDEX IX_OrderItems_ProductId ON dbo.OrderItems(ProductId);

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
            CREATE INDEX IX_OrderStatusHistory_CustomerOrderId_ChangedUtc
                ON dbo.OrderStatusHistory(CustomerOrderId, ChangedUtc);

            CREATE TABLE dbo.SurveyQuestions (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_SurveyQuestions PRIMARY KEY,
                CustomerSurveyId bigint NOT NULL,
                TextFa nvarchar(max) NOT NULL,
                TextEn nvarchar(max) NOT NULL,
                SortOrder int NOT NULL,
                IsRequired bit NOT NULL,
                CONSTRAINT FK_SurveyQuestions_Surveys_CustomerSurveyId
                    FOREIGN KEY (CustomerSurveyId) REFERENCES dbo.Surveys(Id) ON DELETE CASCADE
            );
            CREATE INDEX IX_SurveyQuestions_CustomerSurveyId_SortOrder
                ON dbo.SurveyQuestions(CustomerSurveyId, SortOrder);

            CREATE TABLE dbo.SurveyResponses (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_SurveyResponses PRIMARY KEY,
                CustomerSurveyId bigint NOT NULL,
                OrchardUserId nvarchar(256) NULL,
                SubmittedUtc datetime2 NOT NULL,
                CONSTRAINT FK_SurveyResponses_Surveys_CustomerSurveyId
                    FOREIGN KEY (CustomerSurveyId) REFERENCES dbo.Surveys(Id) ON DELETE CASCADE
            );
            CREATE INDEX IX_SurveyResponses_CustomerSurveyId_SubmittedUtc
                ON dbo.SurveyResponses(CustomerSurveyId, SubmittedUtc);

            CREATE TABLE dbo.SurveyAnswers (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_SurveyAnswers PRIMARY KEY,
                SurveyResponseId bigint NOT NULL,
                SurveyQuestionId bigint NOT NULL,
                Answer nvarchar(max) NOT NULL,
                CONSTRAINT FK_SurveyAnswers_SurveyResponses_SurveyResponseId
                    FOREIGN KEY (SurveyResponseId) REFERENCES dbo.SurveyResponses(Id) ON DELETE CASCADE
            );
            CREATE UNIQUE INDEX IX_SurveyAnswers_SurveyResponseId_SurveyQuestionId
                ON dbo.SurveyAnswers(SurveyResponseId, SurveyQuestionId);
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            DROP TABLE IF EXISTS dbo.SurveyAnswers;
            DROP TABLE IF EXISTS dbo.SurveyResponses;
            DROP TABLE IF EXISTS dbo.SurveyQuestions;
            DROP TABLE IF EXISTS dbo.OrderStatusHistory;
            DROP TABLE IF EXISTS dbo.OrderItems;
            DROP TABLE IF EXISTS dbo.Surveys;
            DROP TABLE IF EXISTS dbo.Orders;
            DROP TABLE IF EXISTS dbo.CustomerProfiles;
            DROP TABLE IF EXISTS dbo.Products;
            """);
    }
}
