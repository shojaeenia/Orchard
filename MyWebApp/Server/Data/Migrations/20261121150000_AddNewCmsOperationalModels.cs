using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace MyWebApp.Data.Migrations;

[DbContext(typeof(MyWebAppDbContext))]
[Migration("20261121150000_AddNewCmsOperationalModels")]
public sealed class AddNewCmsOperationalModels : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            CREATE TABLE dbo.ProductGroups (
                Id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_ProductGroups PRIMARY KEY,
                Code nvarchar(64) NOT NULL,
                NameFa nvarchar(250) NOT NULL,
                NameEn nvarchar(250) NOT NULL,
                DescriptionFa nvarchar(max) NULL,
                DescriptionEn nvarchar(max) NULL,
                DisplayOrder int NOT NULL,
                IsActive bit NOT NULL,
                CreatedUtc datetime2 NOT NULL,
                UpdatedUtc datetime2 NOT NULL
            );
            CREATE UNIQUE INDEX IX_ProductGroups_Code ON dbo.ProductGroups(Code);

            ALTER TABLE dbo.Products ADD ProductGroupId int NULL;
            ALTER TABLE dbo.Products ADD CONSTRAINT FK_Products_ProductGroups_ProductGroupId
                FOREIGN KEY (ProductGroupId) REFERENCES dbo.ProductGroups(Id) ON DELETE NO ACTION;
            CREATE INDEX IX_Products_ProductGroupId ON dbo.Products(ProductGroupId);

            CREATE TABLE dbo.ProductSpecifications (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_ProductSpecifications PRIMARY KEY,
                ProductId int NOT NULL,
                LabelFa nvarchar(160) NOT NULL,
                LabelEn nvarchar(160) NOT NULL,
                ValueFa nvarchar(1000) NOT NULL,
                ValueEn nvarchar(1000) NOT NULL,
                DisplayOrder int NOT NULL,
                CONSTRAINT FK_ProductSpecifications_Products_ProductId
                    FOREIGN KEY (ProductId) REFERENCES dbo.Products(Id) ON DELETE CASCADE
            );
            CREATE INDEX IX_ProductSpecifications_ProductId_DisplayOrder
                ON dbo.ProductSpecifications(ProductId, DisplayOrder);

            CREATE TABLE dbo.ProductFaqs (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_ProductFaqs PRIMARY KEY,
                ProductId int NOT NULL,
                QuestionFa nvarchar(1000) NOT NULL,
                QuestionEn nvarchar(1000) NOT NULL,
                AnswerFa nvarchar(4000) NOT NULL,
                AnswerEn nvarchar(4000) NOT NULL,
                DisplayOrder int NOT NULL,
                CONSTRAINT FK_ProductFaqs_Products_ProductId
                    FOREIGN KEY (ProductId) REFERENCES dbo.Products(Id) ON DELETE CASCADE
            );
            CREATE INDEX IX_ProductFaqs_ProductId_DisplayOrder ON dbo.ProductFaqs(ProductId, DisplayOrder);

            CREATE TABLE dbo.HeroSlides (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_HeroSlides PRIMARY KEY,
                EyebrowFa nvarchar(250) NOT NULL,
                EyebrowEn nvarchar(250) NOT NULL,
                TitleLine1Fa nvarchar(250) NOT NULL,
                TitleLine1En nvarchar(250) NOT NULL,
                TitleLine2Fa nvarchar(250) NOT NULL,
                TitleLine2En nvarchar(250) NOT NULL,
                BodyFa nvarchar(1000) NOT NULL,
                BodyEn nvarchar(1000) NOT NULL,
                PrimaryLabelFa nvarchar(120) NULL,
                PrimaryLabelEn nvarchar(120) NULL,
                PrimaryUrl nvarchar(2048) NULL,
                SecondaryLabelFa nvarchar(120) NULL,
                SecondaryLabelEn nvarchar(120) NULL,
                SecondaryUrl nvarchar(2048) NULL,
                MediaType nvarchar(16) NOT NULL,
                MediaUrl nvarchar(2048) NOT NULL,
                PosterUrl nvarchar(2048) NULL,
                MediaAltFa nvarchar(250) NOT NULL,
                MediaAltEn nvarchar(250) NOT NULL,
                OverlayPosition nvarchar(16) NOT NULL,
                Effect nvarchar(32) NOT NULL,
                DisplayOrder int NOT NULL,
                IsPublished bit NOT NULL,
                CreatedUtc datetime2 NOT NULL,
                UpdatedUtc datetime2 NOT NULL
            );
            CREATE INDEX IX_HeroSlides_IsPublished_DisplayOrder ON dbo.HeroSlides(IsPublished, DisplayOrder);

            CREATE TABLE dbo.SiteSettings (
                Id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_SiteSettings PRIMARY KEY,
                LanguageCode nvarchar(5) NOT NULL,
                SiteName nvarchar(160) NOT NULL,
                Tagline nvarchar(500) NULL,
                Phone nvarchar(40) NULL,
                SecondaryPhone nvarchar(40) NULL,
                Email nvarchar(254) NULL,
                Address nvarchar(500) NULL,
                WhatsAppUrl nvarchar(500) NULL,
                InstagramUrl nvarchar(500) NULL,
                TelegramUrl nvarchar(500) NULL,
                LinkedInUrl nvarchar(500) NULL,
                FacebookUrl nvarchar(500) NULL,
                XUrl nvarchar(500) NULL,
                FooterText nvarchar(500) NULL,
                UpdatedUtc datetime2 NOT NULL
            );
            CREATE UNIQUE INDEX IX_SiteSettings_LanguageCode ON dbo.SiteSettings(LanguageCode);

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
            CREATE INDEX IX_CustomerFeedback_CustomerProfileId_CreatedUtc
                ON dbo.CustomerFeedback(CustomerProfileId, CreatedUtc);
            CREATE INDEX IX_CustomerFeedback_CustomerOrderId ON dbo.CustomerFeedback(CustomerOrderId);
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            DROP TABLE IF EXISTS dbo.CustomerFeedback;
            DROP TABLE IF EXISTS dbo.SiteSettings;
            DROP TABLE IF EXISTS dbo.HeroSlides;
            DROP TABLE IF EXISTS dbo.ProductFaqs;
            DROP TABLE IF EXISTS dbo.ProductSpecifications;
            DROP INDEX IF EXISTS IX_Products_ProductGroupId ON dbo.Products;
            ALTER TABLE dbo.Products DROP CONSTRAINT FK_Products_ProductGroups_ProductGroupId;
            ALTER TABLE dbo.Products DROP COLUMN ProductGroupId;
            DROP TABLE IF EXISTS dbo.ProductGroups;
            """);
    }
}
