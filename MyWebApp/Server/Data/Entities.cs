namespace MyWebApp.Data;

public sealed class CustomerProfile
{
    public int Id { get; set; }
    // Identity and credentials remain managed by Orchard Core.
    public string OrchardUserId { get; set; } = "";
    public string DisplayName { get; set; } = "";
    public string? PhoneNumber { get; set; }
    public string? Email { get; set; }
    public string? Address { get; set; }
    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedUtc { get; set; } = DateTime.UtcNow;
    public DateTime? LastOrderSubmittedUtc { get; set; }
}

public enum OrderStatus { Submitted = 0, UnderReview = 1, Approved = 2, Preparing = 3, Shipped = 4, Delivered = 5, Rejected = 6, Cancelled = 7 }

public sealed class CustomerOrder
{
    public long Id { get; set; }
    public string OrderNumber { get; set; } = "";
    // Product name/description snapshots and customer-facing order messages use this culture.
    public string Culture { get; set; } = "fa-IR";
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
    public string? OrchardContentItemId { get; set; }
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

public enum ContactMessageStatus { Unread = 0, Read = 1, Archived = 2 }

public sealed class ContactMessage
{
    public long Id { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string? Phone { get; set; }
    public string? Subject { get; set; }
    public string Message { get; set; } = "";
    public string Culture { get; set; } = "fa-IR";
    public ContactMessageStatus Status { get; set; } = ContactMessageStatus.Unread;
    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedUtc { get; set; } = DateTime.UtcNow;
}

public sealed class CustomerSurvey
{
    public long Id { get; set; }
    public string Code { get; set; } = "";
    public string Culture { get; set; } = "fa-IR";
    public string Title { get; set; } = "";
    public string? Description { get; set; }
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
    public string Text { get; set; } = "";
    // Nps, Csat, Ces, Rating, SingleChoice, MultiChoice, YesNo or Text.
    public string QuestionType { get; set; } = "Text";
    public string? MetricKey { get; set; }
    public string? OptionsJson { get; set; }
    public int ScaleMin { get; set; } = 1;
    public int ScaleMax { get; set; } = 5;
    public int SortOrder { get; set; }
    public bool IsRequired { get; set; }
    public string? FollowUpPrompt { get; set; }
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


public sealed class AgentQuoteRequest
{
    public long Id { get; set; }
    public string RequestNumber { get; set; } = "";
    public string AgentClientId { get; set; } = "";
    public string IdempotencyKey { get; set; } = "";
    public string? ExternalCustomerReference { get; set; }
    public string ContactEmail { get; set; } = "";
    public string ConsentReference { get; set; } = "";
    public DateTime ConsentGrantedUtc { get; set; }
    public string Culture { get; set; } = "";
    public string Status { get; set; } = "PendingReview";
    public string? CustomerNote { get; set; }
    public string? QuoteReference { get; set; }
    public decimal? QuotedTotal { get; set; }
    public string? CurrencyCode { get; set; }
    public DateTime? ValidUntilUtc { get; set; }
    public string? ResponseNote { get; set; }
    public string? ReviewedByOrchardUserId { get; set; }
    public DateTime? ReviewedUtc { get; set; }
    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedUtc { get; set; } = DateTime.UtcNow;
    public List<AgentQuoteItem> Items { get; set; } = [];
}

public sealed class AgentQuoteItem
{
    public long Id { get; set; }
    public long AgentQuoteRequestId { get; set; }
    public AgentQuoteRequest Request { get; set; } = null!;
    public string OrchardContentItemId { get; set; } = "";
    public string ProductCode { get; set; } = "";
    public string ProductName { get; set; } = "";
    public string? ProductDescription { get; set; }
    public int Quantity { get; set; }
}


public sealed class CommunicationProvider
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    // Sms, Bale, Email. Adapter-specific delivery is implemented in a later increment.
    public string Channel { get; set; } = "";
    public string SettingsJson { get; set; } = "{}";
    // Protected with ASP.NET Core Data Protection; never returned by admin APIs.
    public string ProtectedSecrets { get; set; } = "";
    public bool IsEnabled { get; set; }
    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedUtc { get; set; } = DateTime.UtcNow;
}

public sealed class NotificationEventPolicy
{
    public int Id { get; set; }
    // LoginTwoFactor, ProductOrderRegistered, WarrantyStarted.
    public string EventKey { get; set; } = "";
    public bool IsEnabled { get; set; }
    public string ChannelsJson { get; set; } = "[]";
    public string Template { get; set; } = "";
    public DateTime UpdatedUtc { get; set; } = DateTime.UtcNow;
}


public sealed class NotificationOutbox
{
    public long Id { get; set; }
    public string EventKey { get; set; } = "";
    public string Channel { get; set; } = "";
    public int ProviderId { get; set; }
    public string Destination { get; set; } = "";
    // Transient delivery payload; cleared after terminal success/failure.
    public string? MessageBody { get; set; }
    public string Status { get; set; } = "Pending";
    public int AttemptCount { get; set; }
    public DateTime NextAttemptUtc { get; set; } = DateTime.UtcNow;
    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedUtc { get; set; } = DateTime.UtcNow;
    public string? LastError { get; set; }
    public List<NotificationDeliveryAttempt> Attempts { get; set; } = [];
}

public sealed class NotificationDeliveryAttempt
{
    public long Id { get; set; }
    public long NotificationOutboxId { get; set; }
    public NotificationOutbox Outbox { get; set; } = null!;
    public DateTime AttemptedUtc { get; set; } = DateTime.UtcNow;
    public bool Succeeded { get; set; }
    public string? Diagnostic { get; set; }
}
