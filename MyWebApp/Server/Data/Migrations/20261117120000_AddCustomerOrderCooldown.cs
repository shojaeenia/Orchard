using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace MyWebApp.Data.Migrations;

[DbContext(typeof(MyWebAppDbContext))]
[Migration("20261117120000_AddCustomerOrderCooldown")]
public sealed class AddCustomerOrderCooldown : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<DateTime>(name: "LastOrderSubmittedUtc", schema: "dbo", table: "CustomerProfiles", type: "datetime2", nullable: true);
        migrationBuilder.AddColumn<string>(name: "OrchardContentItemId", schema: "dbo", table: "Products", type: "nvarchar(256)", maxLength: 256, nullable: true);
        migrationBuilder.CreateIndex(name: "IX_Products_OrchardContentItemId", schema: "dbo", table: "Products", column: "OrchardContentItemId", unique: true, filter: "[OrchardContentItemId] IS NOT NULL");
    }
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(name: "IX_Products_OrchardContentItemId", schema: "dbo", table: "Products");
        migrationBuilder.DropColumn(name: "OrchardContentItemId", schema: "dbo", table: "Products");
        migrationBuilder.DropColumn(name: "LastOrderSubmittedUtc", schema: "dbo", table: "CustomerProfiles");
    }
}
