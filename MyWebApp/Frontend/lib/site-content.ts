const fields = [
  "brandName", "tagline", "phone", "secondaryPhone", "email", "address", "navHome",
  "catalogEyebrow", "catalogTitle", "catalogDescription", "catalogSearchPlaceholder", "catalogLoadError",
  "catalogAllCategories", "catalogDetails", "catalogSpecifications", "catalogFaq",
  "catalogOrderButton", "catalogLoading", "catalogEmpty",
  "authLanguageLabel", "authWelcomeEyebrow", "authLoginTitle", "authLoginDescription", "authIdentifierLabel",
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
  "profileNewOrder", "profileCustomerInfo", "profileName", "profileEmail", "profilePhone", "profileAddress",
  "profileSave", "yes", "no", "selectRating", "selectOption", "npsLow", "npsNeutral", "npsHigh", "npsLegend", "profileOrderHistory",
  "profileOrderHistoryDesc", "profileSurveyTitle", "profileSurveyDesc", "profileFeedbackTitle",
  "profileFeedbackDesc", "profileFeedbackPlaceholder", "profileFeedbackSubmit", "profileFeedbackOrderOptional",
  "profileNoOrders", "profileNoSurveys", "profileNoFeedback",
  "managementTitle", "managementOverview", "managementContent", "managementOrders", "managementCustomers",
  "managementFeedback", "managementSurveys", "managementMessages", "managementLiveData", "managementLatestOrders",
  "managementDatabaseInfo", "managementViewAll", "managementSurveyBuilder", "managementSurveyBuilderDescription",
  "managementSurveyResults", "managementSurveyResultsDescription", "managementSave", "managementStatusCurrent",
  "managementStatusNext", "managementCustomerMessage", "managementSubmit", "managementNoSurveys", "managementNoOrders",
  "statusSubmitted", "statusUnderReview", "statusApproved", "statusPreparing", "statusShipped", "statusDelivered",
  "statusRejected", "statusCancelled"
] as const;

export type SiteChromePayload = { site?: { fields?: Record<string, unknown>; headerMenu?: Array<{ id?: string; fields?: Record<string, unknown> }>; footerMenu?: Array<{ id?: string; fields?: Record<string, unknown> }> } };

export type SiteContent = Record<string, any> & {
  siteChrome: SiteChromePayload;
  culture: string;
  cultureTag: string;
  direction: "ltr" | "rtl";
  supportedCultures: string[];
};

function readText(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && ("Text" in value || "text" in value)) {
    const text = (value as { Text?: unknown; text?: unknown }).Text ?? (value as { text?: unknown }).text;
    return typeof text === "string" ? text : "";
  }
  return "";
}

function toPascalCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export async function loadSiteContent(): Promise<SiteContent> {
  const [homeResponse, resourceResponse, cultureResponse] = await Promise.all([
    fetch("/api/site/home", { credentials: "same-origin", cache: "no-store" }),
    fetch("/api/site/ui-resources", { credentials: "same-origin", cache: "no-store" }),
    fetch("/api/site/culture", { credentials: "same-origin", cache: "no-store" })
  ]);
  if (!homeResponse.ok) throw new Error(`OrchardCore content request failed: HTTP ${homeResponse.status}`);
  if (!resourceResponse.ok) throw new Error(`UI resource request failed: HTTP ${resourceResponse.status}`);
  if (!cultureResponse.ok) throw new Error(`Culture configuration request failed: HTTP ${cultureResponse.status}`);
  const [home, ui, culturePayload] = await Promise.all([homeResponse.json(), resourceResponse.json(), cultureResponse.json()]);
  if (!home?.site?.fields) throw new Error("No published SiteConfiguration exists for the active culture.");

  const cultureTag = String(home.culture || culturePayload.culture || "");
  if (!cultureTag) throw new Error("The server did not resolve an active culture.");
  if (culturePayload.direction !== "rtl" && culturePayload.direction !== "ltr") throw new Error("The server did not provide a valid text direction.");
  const direction = culturePayload.direction;
  const supportedCultures = Array.isArray(culturePayload.supportedCultures)
    ? culturePayload.supportedCultures.filter((value: unknown): value is string => typeof value === "string")
    : [];
  if (!supportedCultures.includes(cultureTag)) throw new Error("The resolved culture is not in the server-supported culture list.");
  const site = home.site.fields as Record<string, unknown>;
  const resources = (ui?.resources || {}) as Record<string, string>;
  const content: Record<string, string> = {};
  for (const key of fields) {
    content[key] = typeof resources[key] === "string" ? resources[key] : readText(site[toPascalCase(key)]);
  }
  if (typeof document !== "undefined") {
    document.documentElement.lang = cultureTag;
    document.documentElement.dir = direction;
    document.title = [content.brandName, content.tagline].filter(Boolean).join(" | ") || document.title;
  }
  return { ...content, siteChrome: { site: { fields: home.site.fields, headerMenu: Array.isArray(home.site.headerMenu) ? home.site.headerMenu : [], footerMenu: Array.isArray(home.site.footerMenu) ? home.site.footerMenu : [] } }, culture: cultureTag.split("-")[0], cultureTag, direction, supportedCultures };
}
