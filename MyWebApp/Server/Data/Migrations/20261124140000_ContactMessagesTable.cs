using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace MyWebApp.Data.Migrations;

[DbContext(typeof(MyWebAppDbContext))]
[Migration("20261124140000_ContactMessagesTable")]
public sealed class ContactMessagesTable : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            CREATE TABLE dbo.ContactMessages (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_ContactMessages PRIMARY KEY,
                Name nvarchar(120) NOT NULL,
                Email nvarchar(254) NOT NULL,
                Phone nvarchar(40) NULL,
                Subject nvarchar(180) NULL,
                Message nvarchar(5000) NOT NULL,
                Culture nvarchar(35) NOT NULL,
                Status nvarchar(16) NOT NULL CONSTRAINT DF_ContactMessages_Status DEFAULT N'Unread',
                CreatedUtc datetime2 NOT NULL,
                UpdatedUtc datetime2 NOT NULL
            );

            CREATE INDEX IX_ContactMessages_Status_CreatedUtc
                ON dbo.ContactMessages(Status, CreatedUtc DESC);
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("DROP TABLE IF EXISTS dbo.ContactMessages;");
    }
}
