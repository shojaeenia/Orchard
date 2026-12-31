using Microsoft.EntityFrameworkCore;

namespace MyWebApp.Data;

public sealed class MyWebAppDbContext(DbContextOptions<MyWebAppDbContext> options) : DbContext(options)
{
    public DbSet<CustomerProfile> CustomerProfiles => Set<CustomerProfile>();
    public DbSet<CustomerOrder> Orders => Set<CustomerOrder>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<OrderStatusHistory> OrderStatusHistory => Set<OrderStatusHistory>();
    public DbSet<CustomerFeedback> CustomerFeedback => Set<CustomerFeedback>();
    public DbSet<ContactMessage> ContactMessages => Set<ContactMessage>();
    public DbSet<AgentQuoteRequest> AgentQuoteRequests => Set<AgentQuoteRequest>();
    public DbSet<AgentQuoteItem> AgentQuoteItems => Set<AgentQuoteItem>();
    public DbSet<CommunicationProvider> CommunicationProviders => Set<CommunicationProvider>();
    public DbSet<NotificationEventPolicy> NotificationEventPolicies => Set<NotificationEventPolicy>();
    public DbSet<NotificationOutbox> NotificationOutbox => Set<NotificationOutbox>();
    public DbSet<NotificationDeliveryAttempt> NotificationDeliveryAttempts => Set<NotificationDeliveryAttempt>();
    public DbSet<CustomerSurvey> Surveys => Set<CustomerSurvey>();
    public DbSet<SurveyQuestion> SurveyQuestions => Set<SurveyQuestion>();
    public DbSet<SurveyResponse> SurveyResponses => Set<SurveyResponse>();
    public DbSet<SurveyAnswer> SurveyAnswers => Set<SurveyAnswer>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.Entity<CustomerProfile>(b =>
        {
            b.HasIndex(x => x.OrchardUserId).IsUnique();
            b.Property(x => x.OrchardUserId).HasMaxLength(256);
            b.Property(x => x.DisplayName).HasMaxLength(200).IsRequired();
            b.Property(x => x.PhoneNumber).HasMaxLength(32);
            b.Property(x => x.Email).HasMaxLength(320);
            b.Property(x => x.Address).HasMaxLength(4000);
        });
        modelBuilder.Entity<CustomerOrder>(b =>
        {
            b.HasIndex(x => x.OrderNumber).IsUnique();
            b.Property(x => x.OrderNumber).HasMaxLength(40).IsRequired();
            b.Property(x => x.Culture).HasMaxLength(35).IsRequired();
            b.Property(x => x.Status).HasConversion<string>().HasMaxLength(32);
            b.HasOne(x => x.Customer).WithMany().HasForeignKey(x => x.CustomerProfileId).OnDelete(DeleteBehavior.Restrict);
        });
        modelBuilder.Entity<OrderItem>(b =>
        {
            b.Property(x => x.OrchardContentItemId).HasMaxLength(256);
            b.HasIndex(x => x.OrchardContentItemId);
            b.Property(x => x.ProductCode).HasMaxLength(64).IsRequired();
            b.Property(x => x.ProductName).HasMaxLength(250).IsRequired();
            b.Property(x => x.ProductDescription).HasMaxLength(4000);
            b.Property(x => x.UnitPrice).HasPrecision(18, 2);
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
        modelBuilder.Entity<ContactMessage>(b =>
        {
            b.Property(x => x.Name).HasMaxLength(120).IsRequired();
            b.Property(x => x.Email).HasMaxLength(254).IsRequired();
            b.Property(x => x.Phone).HasMaxLength(40);
            b.Property(x => x.Subject).HasMaxLength(180);
            b.Property(x => x.Message).HasMaxLength(5000).IsRequired();
            b.Property(x => x.Culture).HasMaxLength(35).IsRequired();
            b.Property(x => x.Status).HasConversion<string>().HasMaxLength(16).IsRequired();
            b.HasIndex(x => new { x.Status, x.CreatedUtc });
        });
        modelBuilder.Entity<CustomerSurvey>(b =>
        {
            b.Property(x => x.Code).HasMaxLength(80).IsRequired();
            b.Property(x => x.Culture).HasMaxLength(35).IsRequired();
            b.Property(x => x.Title).HasMaxLength(250).IsRequired();
            b.Property(x => x.Description).HasMaxLength(2000);
            b.Property(x => x.MetricType).HasMaxLength(16).IsRequired();
            b.Property(x => x.TriggerEvent).HasMaxLength(40).IsRequired();
            b.HasIndex(x => new { x.Code, x.Culture }).IsUnique();
            b.HasIndex(x => new { x.IsPublished, x.StartsUtc, x.EndsUtc });
        });
        modelBuilder.Entity<SurveyQuestion>(b =>
        {
            b.Property(x => x.QuestionType).HasMaxLength(24).IsRequired();
            b.Property(x => x.MetricKey).HasMaxLength(16);
            b.Property(x => x.OptionsJson).HasMaxLength(4000);
            b.Property(x => x.Text).HasMaxLength(1000).IsRequired();
            b.Property(x => x.FollowUpPrompt).HasMaxLength(500);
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

        modelBuilder.Entity<CommunicationProvider>(b =>
        {
            b.Property(x => x.Name).HasMaxLength(120).IsRequired();
            b.Property(x => x.Channel).HasMaxLength(16).IsRequired();
            b.Property(x => x.SettingsJson).HasMaxLength(8000).IsRequired();
            b.Property(x => x.ProtectedSecrets).HasMaxLength(12000).IsRequired();
            b.HasIndex(x => new { x.Channel, x.Name }).IsUnique();
        });
        modelBuilder.Entity<NotificationOutbox>(b =>
        {
            b.Property(x => x.EventKey).HasMaxLength(64).IsRequired();
            b.Property(x => x.Channel).HasMaxLength(16).IsRequired();
            b.Property(x => x.Destination).HasMaxLength(320).IsRequired();
            b.Property(x => x.MessageBody).HasMaxLength(4000);
            b.Property(x => x.Status).HasMaxLength(20).IsRequired();
            b.Property(x => x.LastError).HasMaxLength(500);
            b.HasIndex(x => new { x.Status, x.NextAttemptUtc, x.CreatedUtc });
            b.HasIndex(x => new { x.EventKey, x.CreatedUtc });
            b.HasMany(x => x.Attempts).WithOne(x => x.Outbox)
                .HasForeignKey(x => x.NotificationOutboxId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<NotificationDeliveryAttempt>(b =>
        {
            b.Property(x => x.Diagnostic).HasMaxLength(500);
            b.HasIndex(x => new { x.NotificationOutboxId, x.AttemptedUtc });
        });
        modelBuilder.Entity<NotificationEventPolicy>(b =>
        {
            b.Property(x => x.EventKey).HasMaxLength(64).IsRequired();
            b.Property(x => x.ChannelsJson).HasMaxLength(256).IsRequired();
            b.Property(x => x.Template).HasMaxLength(4000).IsRequired();
            b.HasIndex(x => x.EventKey).IsUnique();
        });

        modelBuilder.Entity<AgentQuoteRequest>(b =>
        {
            b.Property(x => x.RequestNumber).HasMaxLength(40).IsRequired();
            b.Property(x => x.AgentClientId).HasMaxLength(100).IsRequired();
            b.Property(x => x.IdempotencyKey).HasMaxLength(128).IsRequired();
            b.Property(x => x.ExternalCustomerReference).HasMaxLength(128);
            b.Property(x => x.ContactEmail).HasMaxLength(254).IsRequired();
            b.Property(x => x.ConsentReference).HasMaxLength(128).IsRequired();
            b.Property(x => x.Culture).HasMaxLength(35).IsRequired();
            b.Property(x => x.Status).HasMaxLength(24).IsRequired();
            b.Property(x => x.CustomerNote).HasMaxLength(2000);
            b.Property(x => x.QuoteReference).HasMaxLength(64);
            b.Property(x => x.QuotedTotal).HasPrecision(18, 2);
            b.Property(x => x.CurrencyCode).HasMaxLength(3);
            b.Property(x => x.ResponseNote).HasMaxLength(2000);
            b.Property(x => x.ReviewedByOrchardUserId).HasMaxLength(256);
            b.HasIndex(x => new { x.AgentClientId, x.IdempotencyKey }).IsUnique();
            b.HasIndex(x => x.RequestNumber).IsUnique();
            b.HasIndex(x => new { x.Status, x.CreatedUtc });
        });
        modelBuilder.Entity<AgentQuoteItem>(b =>
        {
            b.Property(x => x.OrchardContentItemId).HasMaxLength(256).IsRequired();
            b.Property(x => x.ProductCode).HasMaxLength(64).IsRequired();
            b.Property(x => x.ProductName).HasMaxLength(250).IsRequired();
            b.Property(x => x.ProductDescription).HasMaxLength(4000);
            b.HasIndex(x => x.AgentQuoteRequestId);
            b.HasOne(x => x.Request).WithMany(x => x.Items)
                .HasForeignKey(x => x.AgentQuoteRequestId).OnDelete(DeleteBehavior.Cascade);
        });
    }
}
