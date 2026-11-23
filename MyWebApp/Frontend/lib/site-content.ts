export type SiteContent = Record<string, string> & { culture: "fa" | "en" | "ar" };

const fields = [
  "brandName", "tagline", "phone", "secondaryPhone", "email", "address",
  "catalogEyebrow", "catalogTitle", "catalogDescription", "catalogSearchPlaceholder",
  "catalogAllCategories", "catalogDetails", "catalogSpecifications", "catalogFaq",
  "catalogOrderButton", "catalogLoading", "catalogEmpty",
  "authWelcomeEyebrow", "authLoginTitle", "authLoginDescription", "authIdentifierLabel",
  "authPasswordLabel", "authIdentifierPlaceholder", "authRememberLabel", "authLoginButton", "authLoggingIn",
  "authRegisterLink", "authChangePasswordLink", "authOrchardNote", "authRegisterTitle",
  "authRegisterDescription", "authDisplayNameLabel", "authUsernameLabel", "authPhoneLabel",
  "authEmailLabel", "authPasswordMinLabel", "authRegisterButton", "authRegistering",
  "authAlreadyRegistered", "authChangeTitle", "authChangeDescription",
  "authCurrentPasswordLabel", "authNewPasswordLabel", "authConfirmPasswordLabel",
  "authSavePassword", "authSaving", "authBackProfile",
  "ordersEyebrow", "ordersTitle", "ordersDescription", "ordersAccountLink",
  "ordersLoadingProducts", "ordersQuantity", "ordersNote", "ordersCaptchaHint",
  "ordersCaptchaRefresh", "ordersCaptchaAnswerPlaceholder", "ordersSubmit", "ordersSubmitting", "ordersSelectAtLeastOne",
  "ordersWaitMessage",
  "profileEyebrow", "profileTitle", "profileDescription", "profileChangePassword",
  "profileNewOrder", "profileCustomerInfo", "profileName", "profileEmail", "profilePhone",
   "profileSave", "profileOrderHistory",
  "profileOrderHistoryDesc", "profileSurveyTitle", "profileSurveyDesc", "profileFeedbackTitle",
  "profileFeedbackDesc", "profileFeedbackPlaceholder", "profileFeedbackSubmit", "profileFeedbackOrderOptional",
  "profileNoOrders", "profileNoSurveys", "profileNoFeedback"
] as const;

function readText(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "text" in value) {
    const text = (value as { text?: unknown }).text;
    return typeof text === "string" ? text : "";
  }
  return "";
}

function toPascalCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export async function loadSiteContent(): Promise<SiteContent> {
  const response = await fetch("/api/site/home", {
    credentials: "same-origin",
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`OrchardCore content request failed: HTTP ${response.status}`);
  const payload = await response.json();
  if (!payload?.site?.fields) throw new Error("No published SiteConfiguration exists for the active culture.");

  const cultureTag = String(payload.culture || "fa-IR");
  const cultureCode = cultureTag.split("-")[0];
  const culture = (["fa", "en", "ar"].includes(cultureCode) ? cultureCode : "fa") as SiteContent["culture"];
  const site = payload.site.fields as Record<string, unknown>;
  const content: Record<string, string> = {};
  for (const field of fields) content[field] = readText(site[toPascalCase(field)]);
  if (typeof document !== "undefined") {
    document.documentElement.lang = cultureTag;
    document.documentElement.dir = culture === "en" ? "ltr" : "rtl";
    document.title = [content.brandName, content.tagline].filter(Boolean).join(" | ") || document.title;
  }
  return { ...content, culture };
}
