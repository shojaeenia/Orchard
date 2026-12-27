using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace MyWebApp.Data.Migrations;

[DbContext(typeof(MyWebAppDbContext))]
[Migration("20261227120000_AgentQuoteRequests")]
public sealed class AgentQuoteRequests : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            CREATE TABLE dbo.AgentQuoteRequests (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_AgentQuoteRequests PRIMARY KEY,
                RequestNumber nvarchar(40) NOT NULL,
                AgentClientId nvarchar(100) NOT NULL,
                IdempotencyKey nvarchar(128) NOT NULL,
                ExternalCustomerReference nvarchar(128) NULL,
                ContactEmail nvarchar(254) NOT NULL,
                ConsentReference nvarchar(128) NOT NULL,
                ConsentGrantedUtc datetime2 NOT NULL,
                Culture nvarchar(35) NOT NULL,
                Status nvarchar(24) NOT NULL CONSTRAINT DF_AgentQuoteRequests_Status DEFAULT N'PendingReview',
                CustomerNote nvarchar(2000) NULL,
                QuoteReference nvarchar(64) NULL,
                QuotedTotal decimal(18,2) NULL,
                CurrencyCode nvarchar(3) NULL,
                ValidUntilUtc datetime2 NULL,
                ResponseNote nvarchar(2000) NULL,
                ReviewedByOrchardUserId nvarchar(256) NULL,
                ReviewedUtc datetime2 NULL,
                CreatedUtc datetime2 NOT NULL,
                UpdatedUtc datetime2 NOT NULL
            );

            CREATE UNIQUE INDEX IX_AgentQuoteRequests_AgentClientId_IdempotencyKey
                ON dbo.AgentQuoteRequests(AgentClientId, IdempotencyKey);
            CREATE UNIQUE INDEX IX_AgentQuoteRequests_RequestNumber
                ON dbo.AgentQuoteRequests(RequestNumber);
            CREATE INDEX IX_AgentQuoteRequests_Status_CreatedUtc
                ON dbo.AgentQuoteRequests(Status, CreatedUtc DESC);

            CREATE TABLE dbo.AgentQuoteItems (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_AgentQuoteItems PRIMARY KEY,
                AgentQuoteRequestId bigint NOT NULL,
                OrchardContentItemId nvarchar(256) NOT NULL,
                ProductCode nvarchar(64) NOT NULL,
                ProductName nvarchar(250) NOT NULL,
                ProductDescription nvarchar(4000) NULL,
                Quantity int NOT NULL,
                CONSTRAINT FK_AgentQuoteItems_AgentQuoteRequests_AgentQuoteRequestId
                    FOREIGN KEY (AgentQuoteRequestId) REFERENCES dbo.AgentQuoteRequests(Id) ON DELETE CASCADE
            );

            CREATE INDEX IX_AgentQuoteItems_AgentQuoteRequestId
                ON dbo.AgentQuoteItems(AgentQuoteRequestId);
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            DROP TABLE IF EXISTS dbo.AgentQuoteItems;
            DROP TABLE IF EXISTS dbo.AgentQuoteRequests;
            """);
    }
}
