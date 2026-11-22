using Microsoft.EntityFrameworkCore;

namespace MyWebApp.Data;

public sealed class MyWebAppDbContext(DbContextOptions<MyWebAppDbContext> options) : DbContext(options)
{
    public DbSet<ProductGroup> ProductGroups => Set<ProductGroup>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductSpecification> ProductSpecifications => Set<ProductSpecification>();
    public DbSet<ProductFaq> ProductFaqs => Set<ProductFaq>();
    public DbSet<CustomerProfile> CustomerProfiles => Set<CustomerProfile>();
    public DbSet<CustomerOrder> Orders => Set<CustomerOrder>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<OrderStatusHistory> OrderStatusHistory => Set<OrderStatusHistory>();
    public DbSet<CustomerFeedback> CustomerFeedback => Set<CustomerFeedback>();
    public DbSet<HeroSlide> HeroSlides => Set<HeroSlide>();
    public DbSet<SiteSetting> SiteSettings => Set<SiteSetting>();
    public DbSet<CustomerSurvey> Surveys => Set<CustomerSurvey>();
    public DbSet<SurveyQuestion> SurveyQuestions => Set<SurveyQuestion>();
    public DbSet<SurveyResponse> SurveyResponses => Set<SurveyResponse>();
    public DbSet<SurveyAnswer> SurveyAnswers => Set<SurveyAnswer>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.Entity<ProductGroup>(b =>
        {
            b.HasIndex(x => x.Code).IsUnique();
            b.Property(x => x.Code).HasMaxLength(64).IsRequired();
            b.Property(x => x.NameFa).HasMaxLength(250).IsRequired();
            b.Property(x => x.NameEn).HasMaxLength(250).IsRequired();
            b.HasMany(x => x.Products).WithOne(x => x.Group).HasForeignKey(x => x.ProductGroupId).OnDelete(DeleteBehavior.Restrict);
        });
        modelBuilder.Entity<Product>(b =>
        {
            b.HasIndex(x => x.Code).IsUnique();
            b.HasIndex(x => x.OrchardContentItemId).IsUnique().HasFilter("[OrchardContentItemId] IS NOT NULL");
            b.HasIndex(x => x.ProductGroupId);
            b.Property(x => x.Code).HasMaxLength(64).IsRequired();
            b.Property(x => x.NameFa).HasMaxLength(250).IsRequired();
            b.Property(x => x.NameEn).HasMaxLength(250).IsRequired();
        });
        modelBuilder.Entity<ProductSpecification>(b =>
        {
            b.Property(x => x.LabelFa).HasMaxLength(160).IsRequired();
            b.Property(x => x.LabelEn).HasMaxLength(160).IsRequired();
            b.Property(x => x.ValueFa).HasMaxLength(1000).IsRequired();
            b.Property(x => x.ValueEn).HasMaxLength(1000).IsRequired();
            b.HasIndex(x => new { x.ProductId, x.DisplayOrder });
            b.HasOne(x => x.Product).WithMany(x => x.Specifications).HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<ProductFaq>(b =>
        {
            b.Property(x => x.QuestionFa).HasMaxLength(1000).IsRequired();
            b.Property(x => x.QuestionEn).HasMaxLength(1000).IsRequired();
            b.Property(x => x.AnswerFa).HasMaxLength(4000).IsRequired();
            b.Property(x => x.AnswerEn).HasMaxLength(4000).IsRequired();
            b.HasIndex(x => new { x.ProductId, x.DisplayOrder });
            b.HasOne(x => x.Product).WithMany(x => x.Faqs).HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<CustomerProfile>(b =>
        {
            b.HasIndex(x => x.OrchardUserId).IsUnique();
            b.Property(x => x.OrchardUserId).HasMaxLength(256);
            b.Property(x => x.DisplayName).HasMaxLength(200).IsRequired();
            b.Property(x => x.PhoneNumber).HasMaxLength(32);
            b.Property(x => x.Email).HasMaxLength(320);
        });
        modelBuilder.Entity<CustomerOrder>(b =>
        {
            b.HasIndex(x => x.OrderNumber).IsUnique();
            b.Property(x => x.OrderNumber).HasMaxLength(40).IsRequired();
            b.Property(x => x.Status).HasConversion<string>().HasMaxLength(32);
            b.HasOne(x => x.Customer).WithMany().HasForeignKey(x => x.CustomerProfileId).OnDelete(DeleteBehavior.Restrict);
        });
        modelBuilder.Entity<OrderItem>(b =>
        {
            b.Property(x => x.OrchardContentItemId).HasMaxLength(256).IsRequired();
            b.HasIndex(x => x.OrchardContentItemId);
            b.Property(x => x.ProductCode).HasMaxLength(64).IsRequired();
            b.Property(x => x.ProductName).HasMaxLength(250).IsRequired();
            b.Property(x => x.ProductDescription).HasMaxLength(4000);
            b.Property(x => x.CurrencyCode).HasMaxLength(8).IsRequired();
        });
        modelBuilder.Entity<OrderStatusHistory>(b =>
        {
            b.Property(x => x.NewStatus).HasConversion<string>().HasMaxLength(32);
            b.Property(x => x.PreviousStatus).HasConversion<string>().HasMaxLength(32);
            b.Property(x => x.ChangedByOrchardUserId).HasMaxLength(256).IsRequired();
            b.HasIndex(x => new { x.CustomerOrderId, x.ChangedUtc });
        });
        modelBuilder.Entity<CustomerFeedback>(b =>
        {
            b.Property(x => x.Comment).HasMaxLength(4000).IsRequired();
            b.HasIndex(x => new { x.CustomerProfileId, x.CreatedUtc });
            b.HasIndex(x => x.CustomerOrderId);
            b.HasOne(x => x.Customer).WithMany().HasForeignKey(x => x.CustomerProfileId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne(x => x.Order).WithMany().HasForeignKey(x => x.CustomerOrderId).OnDelete(DeleteBehavior.SetNull);
        });
        modelBuilder.Entity<HeroSlide>(b =>
        {
            b.Property(x => x.EyebrowFa).HasMaxLength(250).IsRequired();
            b.Property(x => x.EyebrowEn).HasMaxLength(250).IsRequired();
            b.Property(x => x.TitleLine1Fa).HasMaxLength(250).IsRequired();
            b.Property(x => x.TitleLine1En).HasMaxLength(250).IsRequired();
            b.Property(x => x.TitleLine2Fa).HasMaxLength(250).IsRequired();
            b.Property(x => x.TitleLine2En).HasMaxLength(250).IsRequired();
            b.Property(x => x.BodyFa).HasMaxLength(1000).IsRequired();
            b.Property(x => x.BodyEn).HasMaxLength(1000).IsRequired();
            b.Property(x => x.PrimaryLabelFa).HasMaxLength(120);
            b.Property(x => x.PrimaryLabelEn).HasMaxLength(120);
            b.Property(x => x.PrimaryUrl).HasMaxLength(2048);
            b.Property(x => x.SecondaryLabelFa).HasMaxLength(120);
            b.Property(x => x.SecondaryLabelEn).HasMaxLength(120);
            b.Property(x => x.SecondaryUrl).HasMaxLength(2048);
            b.Property(x => x.MediaType).HasMaxLength(16).IsRequired();
            b.Property(x => x.MediaUrl).HasMaxLength(2048).IsRequired();
            b.Property(x => x.PosterUrl).HasMaxLength(2048);
            b.Property(x => x.MediaAltFa).HasMaxLength(250).IsRequired();
            b.Property(x => x.MediaAltEn).HasMaxLength(250).IsRequired();
            b.Property(x => x.OverlayPosition).HasMaxLength(16).IsRequired();
            b.Property(x => x.Effect).HasMaxLength(32).IsRequired();
            b.HasIndex(x => new { x.IsPublished, x.DisplayOrder });
        });
        modelBuilder.Entity<SiteSetting>(b =>
        {
            b.Property(x => x.LanguageCode).HasMaxLength(5).IsRequired();
            b.Property(x => x.SiteName).HasMaxLength(160).IsRequired();
            b.Property(x => x.Tagline).HasMaxLength(500);
            b.Property(x => x.Phone).HasMaxLength(40);
            b.Property(x => x.SecondaryPhone).HasMaxLength(40);
            b.Property(x => x.Email).HasMaxLength(254);
            b.Property(x => x.Address).HasMaxLength(500);
            b.Property(x => x.WhatsAppUrl).HasMaxLength(500);
            b.Property(x => x.InstagramUrl).HasMaxLength(500);
            b.Property(x => x.TelegramUrl).HasMaxLength(500);
            b.Property(x => x.LinkedInUrl).HasMaxLength(500);
            b.Property(x => x.FacebookUrl).HasMaxLength(500);
            b.Property(x => x.XUrl).HasMaxLength(500);
            b.Property(x => x.FooterText).HasMaxLength(500);
            b.HasIndex(x => x.LanguageCode).IsUnique();
        });
        modelBuilder.Entity<CustomerSurvey>(b =>
        {
            b.Property(x => x.Code).HasMaxLength(80).IsRequired();
            b.Property(x => x.TitleFa).HasMaxLength(250).IsRequired();
            b.Property(x => x.TitleEn).HasMaxLength(250).IsRequired();
            b.Property(x => x.MetricType).HasMaxLength(16).IsRequired();
            b.Property(x => x.TriggerEvent).HasMaxLength(40).IsRequired();
            b.HasIndex(x => x.Code).IsUnique();
            b.HasIndex(x => new { x.IsPublished, x.StartsUtc, x.EndsUtc });
        });
        modelBuilder.Entity<SurveyQuestion>(b =>
        {
            b.Property(x => x.QuestionType).HasMaxLength(24).IsRequired();
            b.Property(x => x.MetricKey).HasMaxLength(16);
            b.Property(x => x.OptionsJson).HasMaxLength(4000);
            b.Property(x => x.TextFa).HasMaxLength(1000).IsRequired();
            b.Property(x => x.TextEn).HasMaxLength(1000).IsRequired();
            b.Property(x => x.FollowUpPromptFa).HasMaxLength(500);
            b.Property(x => x.FollowUpPromptEn).HasMaxLength(500);
            b.HasIndex(x => new { x.CustomerSurveyId, x.SortOrder });
            b.HasOne(x => x.Survey).WithMany(x => x.Questions).HasForeignKey(x => x.CustomerSurveyId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<SurveyResponse>(b =>
        {
            b.Property(x => x.OrchardUserId).HasMaxLength(256);
            b.Property(x => x.Channel).HasMaxLength(32).IsRequired();
            b.HasIndex(x => new { x.CustomerSurveyId, x.CustomerProfileId, x.SubmittedUtc });
            b.HasOne(x => x.Survey).WithMany(x => x.Responses).HasForeignKey(x => x.CustomerSurveyId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne(x => x.Customer).WithMany().HasForeignKey(x => x.CustomerProfileId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne(x => x.Order).WithMany().HasForeignKey(x => x.CustomerOrderId).OnDelete(DeleteBehavior.SetNull);
        });
        modelBuilder.Entity<SurveyAnswer>(b =>
        {
            b.Property(x => x.AnswerValue).HasMaxLength(4000).IsRequired();
            b.Property(x => x.TextValue).HasMaxLength(2000);
            b.HasIndex(x => new { x.SurveyResponseId, x.SurveyQuestionId }).IsUnique();
            b.HasOne(x => x.Question).WithMany().HasForeignKey(x => x.SurveyQuestionId).OnDelete(DeleteBehavior.Restrict);
        });
    }
}
