using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace MyWebApp.Data.Migrations;

[DbContext(typeof(MyWebAppDbContext))]
[Migration("20261231110000_NotificationOutbox")]
public sealed class NotificationOutboxMigration : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            CREATE TABLE dbo.NotificationOutbox (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_NotificationOutbox PRIMARY KEY,
                EventKey nvarchar(64) NOT NULL,
                Channel nvarchar(16) NOT NULL,
                ProviderId int NOT NULL,
                Destination nvarchar(320) NOT NULL,
                MessageBody nvarchar(4000) NULL,
                Status nvarchar(20) NOT NULL CONSTRAINT DF_NotificationOutbox_Status DEFAULT N'Pending',
                AttemptCount int NOT NULL CONSTRAINT DF_NotificationOutbox_AttemptCount DEFAULT 0,
                NextAttemptUtc datetime2 NOT NULL,
                CreatedUtc datetime2 NOT NULL,
                UpdatedUtc datetime2 NOT NULL,
                LastError nvarchar(500) NULL
            );
            CREATE INDEX IX_NotificationOutbox_Status_NextAttemptUtc_CreatedUtc
                ON dbo.NotificationOutbox(Status, NextAttemptUtc, CreatedUtc);
            CREATE INDEX IX_NotificationOutbox_EventKey_CreatedUtc
                ON dbo.NotificationOutbox(EventKey, CreatedUtc);

            CREATE TABLE dbo.NotificationDeliveryAttempts (
                Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_NotificationDeliveryAttempts PRIMARY KEY,
                NotificationOutboxId bigint NOT NULL,
                AttemptedUtc datetime2 NOT NULL,
                Succeeded bit NOT NULL,
                Diagnostic nvarchar(500) NULL,
                CONSTRAINT FK_NotificationDeliveryAttempts_NotificationOutbox
                    FOREIGN KEY (NotificationOutboxId) REFERENCES dbo.NotificationOutbox(Id) ON DELETE CASCADE
            );
            CREATE INDEX IX_NotificationDeliveryAttempts_Outbox_AttemptedUtc
                ON dbo.NotificationDeliveryAttempts(NotificationOutboxId, AttemptedUtc);
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            DROP TABLE IF EXISTS dbo.NotificationDeliveryAttempts;
            DROP TABLE IF EXISTS dbo.NotificationOutbox;
            """);
    }
}