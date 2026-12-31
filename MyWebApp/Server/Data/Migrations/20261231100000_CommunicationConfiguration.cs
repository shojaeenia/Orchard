using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace MyWebApp.Data.Migrations;

[DbContext(typeof(MyWebAppDbContext))]
[Migration("20261231100000_CommunicationConfiguration")]
public sealed class CommunicationConfiguration : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            CREATE TABLE dbo.CommunicationProviders (
                Id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_CommunicationProviders PRIMARY KEY,
                Name nvarchar(120) NOT NULL,
                Channel nvarchar(16) NOT NULL,
                SettingsJson nvarchar(8000) NOT NULL CONSTRAINT DF_CommunicationProviders_Settings DEFAULT N'{}',
                ProtectedSecrets nvarchar(12000) NOT NULL,
                IsEnabled bit NOT NULL CONSTRAINT DF_CommunicationProviders_IsEnabled DEFAULT 0,
                CreatedUtc datetime2 NOT NULL,
                UpdatedUtc datetime2 NOT NULL
            );
            CREATE UNIQUE INDEX IX_CommunicationProviders_Channel_Name
                ON dbo.CommunicationProviders(Channel, Name);

            CREATE TABLE dbo.NotificationEventPolicies (
                Id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_NotificationEventPolicies PRIMARY KEY,
                EventKey nvarchar(64) NOT NULL,
                IsEnabled bit NOT NULL CONSTRAINT DF_NotificationEventPolicies_IsEnabled DEFAULT 0,
                ChannelsJson nvarchar(256) NOT NULL CONSTRAINT DF_NotificationEventPolicies_Channels DEFAULT N'[]',
                Template nvarchar(4000) NOT NULL CONSTRAINT DF_NotificationEventPolicies_Template DEFAULT N'',
                UpdatedUtc datetime2 NOT NULL
            );
            CREATE UNIQUE INDEX IX_NotificationEventPolicies_EventKey
                ON dbo.NotificationEventPolicies(EventKey);
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            DROP TABLE IF EXISTS dbo.NotificationEventPolicies;
            DROP TABLE IF EXISTS dbo.CommunicationProviders;
            """);
    }
}
