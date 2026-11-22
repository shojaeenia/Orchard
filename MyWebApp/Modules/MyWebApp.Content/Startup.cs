using Microsoft.Extensions.DependencyInjection;
using OrchardCore.ContentManagement.GraphQL.Options;
using OrchardCore.Modules;

namespace MyWebApp.Content;

public sealed class Startup : StartupBase
{
    public override void ConfigureServices(IServiceCollection services)
    {
        // Contact messages contain personal data and must never be part of the public GraphQL schema.
        services.Configure<GraphQLContentOptions>(options =>
        {
            options.ConfigureContentType("ContactMessage", contentType => contentType.Hidden = true);
        });
    }
}
