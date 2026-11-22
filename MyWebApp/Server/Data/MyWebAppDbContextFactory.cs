using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace MyWebApp.Data;

public sealed class MyWebAppDbContextFactory : IDesignTimeDbContextFactory<MyWebAppDbContext>
{
    public MyWebAppDbContext CreateDbContext(string[] args)
    {
        var connectionString =
            Environment.GetEnvironmentVariable("ConnectionStrings__MyWebApp")
            ?? "Server=YOUR_SQL_SERVER_HOST,1433;Database=Test;User Id=test;Password=CHANGE_ME_NOT_A_REAL_PASSWORD;Encrypt=True;TrustServerCertificate=False;MultipleActiveResultSets=True";

        var options = new DbContextOptionsBuilder<MyWebAppDbContext>()
            .UseSqlServer(connectionString)
            .Options;

        return new MyWebAppDbContext(options);
    }
}
