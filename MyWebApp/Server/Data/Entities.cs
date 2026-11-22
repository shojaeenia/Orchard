namespace MyWebApp.Data;

public sealed class ProductGroup
{
    public int Id { get; set; }
    public string Code { get; set; } = "";
    public string NameFa { get; set; } = "";
    public string NameEn { get; set; } = "";
    public string? DescriptionFa { get; set; }
    public string? DescriptionEn { get; set; }
    public int DisplayOrder { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedUtc { get; set; } = DateTime.UtcNow;
    public List<Product> Products { get; set; } = [];
}

public sealed class Product
{
    public int Id { get; set; }
    public string Code { get; set; } = "";
    public string? OrchardContentItemId { get; set; }
    public int? ProductGroupId { get; set; }
    public ProductGroup? Group { get; set; }
    public string NameFa { get; set; } = "";
    public string NameEn { get; set; } = "";
    public string? DescriptionFa { get; set; }
    public string? DescriptionEn { get; set; }
    public string? ImageUrl { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedUtc { get; set; } = DateTime.UtcNow;
    public List<ProductSpecification> Specifications { get; set; } = [];
    public List<ProductFaq> Faqs { get; set; } = [];
}

public sealed class ProductSpecification
{
    public long Id { get; set; }
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public string LabelFa { get; set; } = "";
    public string LabelEn { get; set; } = "";
    public string ValueFa { get; set; } = "";
    public string ValueEn { get; set; } = "";
    public int DisplayOrder { get; set; }
}

public sealed class ProductFaq
{
    public long Id { get; set; }
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public string QuestionFa { get; set; } = "";
    public string QuestionEn { get; set; } = "";
    public string AnswerFa { get; set; } = "";
    public string AnswerEn { get; set; } = "";
    public int DisplayOrder { get; set; }
}

public sealed class CustomerProfile
{
    public int Id { get; set; }
    // Identity and credentials remain managed by Orchard Core.
    public string OrchardUserId { get; set; } = "";
    public string DisplayName { get; set; } = "";
    public string? PhoneNumber { get; set; }
    public string? Email { get; set; }
    public string? AddressFa { get; set; }
    public string? AddressEn { get; set; }
    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedUtc { get; set; } = DateTime.UtcNow;
    public DateTime? LastOrderSubmittedUtc { get; set; }
}

public enum OrderStatus { Submitted = 0, UnderReview = 1, Approved = 2, Preparing = 3, Shipped = 4, Delivered = 5, Rejected = 6, Cancelled = 7 }

public sealed class CustomerOrder
{
    public long Id { get; set; }
    public string OrderNumber { get; set; } = "";
    public int CustomerProfileId { get; set; }
    public CustomerProfile Customer { get; set; } = null!;
    public OrderStatus Status { get; set; } = OrderStatus.Submitted;
    public string? CustomerNote { get; set; }
    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedUtc { get; set; } = DateTime.UtcNow;
    public List<OrderItem> Items { get; set; } = [];
    public List<OrderStatusHistory> StatusHistory { get; set; } = [];
}

public sealed class OrderItem
{
    public long Id { get; set; }
    public long CustomerOrderId { get; set; }
    public CustomerOrder Order { get; set; } = null!;
    // Immutable reference to the OrchardCore product at the time of order.
    public string OrchardContentItemId { get; set; } = "";
    public string ProductCode { get; set; } = "";
    public string ProductName { get; set; } = "";
    public string? ProductDescription { get; set; }
    public decimal? UnitPrice { get; set; }
    public string CurrencyCode { get; set; } = "IRR";
    public int Quantity { get; set; }
}

public sealed class OrderStatusHistory
{
    public long Id { get; set; }
    public long CustomerOrderId { get; set; }
    public CustomerOrder Order { get; set; } = null!;
    public OrderStatus? PreviousStatus { get; set; }
    public OrderStatus NewStatus { get; set; }
    public string? PublicMessage { get; set; }
    public string? InternalNote { get; set; }
    public string ChangedByOrchardUserId { get; set; } = "";
    public DateTime ChangedUtc { get; set; } = DateTime.UtcNow;
}

public sealed class CustomerFeedback
{
    public long Id { get; set; }
    public int CustomerProfileId { get; set; }
    public CustomerProfile Customer { get; set; } = null!;
    public long? CustomerOrderId { get; set; }
    public CustomerOrder? Order { get; set; }
    public string Comment { get; set; } = "";
    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
}

public sealed class HeroSlide
{
    public long Id { get; set; }
    public string EyebrowFa { get; set; } = "";
    public string EyebrowEn { get; set; } = "";
    public string TitleLine1Fa { get; set; } = "";
    public string TitleLine1En { get; set; } = "";
    public string TitleLine2Fa { get; set; } = "";
    public string TitleLine2En { get; set; } = "";
    public string BodyFa { get; set; } = "";
    public string BodyEn { get; set; } = "";
    public string? PrimaryLabelFa { get; set; }
    public string? PrimaryLabelEn { get; set; }
    public string? PrimaryUrl { get; set; }
    public string? SecondaryLabelFa { get; set; }
    public string? SecondaryLabelEn { get; set; }
    public string? SecondaryUrl { get; set; }
    public string MediaType { get; set; } = "image";
    public string MediaUrl { get; set; } = "";
    public string? PosterUrl { get; set; }
    public string MediaAltFa { get; set; } = "";
    public string MediaAltEn { get; set; } = "";
    public string OverlayPosition { get; set; } = "right";
    public string Effect { get; set; } = "cinematic";
    public int DisplayOrder { get; set; }
    public bool IsPublished { get; set; }
    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedUtc { get; set; } = DateTime.UtcNow;
}

public sealed class SiteSetting
{
    public int Id { get; set; }
    public string LanguageCode { get; set; } = "fa";
    public string SiteName { get; set; } = "";
    public string? Tagline { get; set; }
    public string? Phone { get; set; }
    public string? SecondaryPhone { get; set; }
    public string? Email { get; set; }
    public string? Address { get; set; }
    public string? WhatsAppUrl { get; set; }
    public string? InstagramUrl { get; set; }
    public string? TelegramUrl { get; set; }
    public string? LinkedInUrl { get; set; }
    public string? FacebookUrl { get; set; }
    public string? XUrl { get; set; }
    public string? FooterText { get; set; }
    public DateTime UpdatedUtc { get; set; } = DateTime.UtcNow;
}

public sealed class CustomerSurvey
{
    public long Id { get; set; }
    public string Code { get; set; } = "";
    public string TitleFa { get; set; } = "";
    public string TitleEn { get; set; } = "";
    public string? DescriptionFa { get; set; }
    public string? DescriptionEn { get; set; }
    // CRM instrument: NPS, CSAT, CES or CUSTOM.
    public string MetricType { get; set; } = "CUSTOM";
    // Manual, AfterOrderDelivered or Periodic.
    public string TriggerEvent { get; set; } = "Manual";
    public bool IsPublished { get; set; }
    public bool AllowMultipleResponses { get; set; }
    public DateTime? StartsUtc { get; set; }
    public DateTime? EndsUtc { get; set; }
    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedUtc { get; set; } = DateTime.UtcNow;
    public List<SurveyQuestion> Questions { get; set; } = [];
    public List<SurveyResponse> Responses { get; set; } = [];
}

public sealed class SurveyQuestion
{
    public long Id { get; set; }
    public long CustomerSurveyId { get; set; }
    public CustomerSurvey Survey { get; set; } = null!;
    public string TextFa { get; set; } = "";
    public string TextEn { get; set; } = "";
    // Nps, Csat, Ces, Rating, SingleChoice, MultiChoice, YesNo or Text.
    public string QuestionType { get; set; } = "Text";
    public string? MetricKey { get; set; }
    public string? OptionsJson { get; set; }
    public int ScaleMin { get; set; } = 1;
    public int ScaleMax { get; set; } = 5;
    public int SortOrder { get; set; }
    public bool IsRequired { get; set; }
    public string? FollowUpPromptFa { get; set; }
    public string? FollowUpPromptEn { get; set; }
}

public sealed class SurveyResponse
{
    public long Id { get; set; }
    public long CustomerSurveyId { get; set; }
    public CustomerSurvey Survey { get; set; } = null!;
    public int? CustomerProfileId { get; set; }
    public CustomerProfile? Customer { get; set; }
    public long? CustomerOrderId { get; set; }
    public CustomerOrder? Order { get; set; }
    public string? OrchardUserId { get; set; }
    public string Channel { get; set; } = "CustomerPortal";
    public int? CompletionDurationSeconds { get; set; }
    public DateTime SubmittedUtc { get; set; } = DateTime.UtcNow;
    public List<SurveyAnswer> Answers { get; set; } = [];
}

public sealed class SurveyAnswer
{
    public long Id { get; set; }
    public long SurveyResponseId { get; set; }
    public SurveyResponse Response { get; set; } = null!;
    public long SurveyQuestionId { get; set; }
    public SurveyQuestion Question { get; set; } = null!;
    public string AnswerValue { get; set; } = "";
    public decimal? NumericValue { get; set; }
    public string? TextValue { get; set; }
}
