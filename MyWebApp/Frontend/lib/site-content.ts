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
  "profileAddressFa", "profileAddressEn", "profileSave", "profileOrderHistory",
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

export async function loadSiteContent(): Promise<SiteContent> {
  const cultureResponse = await fetch("/api/site/culture", { credentials: "same-origin", cache: "no-store" });
  const culturePayload = cultureResponse.ok ? await cultureResponse.json() : null;
  const supported = (culturePayload?.supportedCultures || ["fa"]).map((x: string) => x.split("-")[0]);
  const requested = String(culturePayload?.culture || "fa").split("-")[0];
  const culture = (supported.includes(requested) ? requested : "fa") as SiteContent["culture"];
  const query = `query SitePageContent($culture: String!) {
    siteConfiguration(where: { localization: { culture: $culture } }) {
      ${fields.join(" ")}
    }
  }`;
  const response = await fetch("/api/graphql", {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { culture } })
  });
  if (!response.ok) throw new Error(`OrchardCore content request failed: HTTP ${response.status}`);
  const payload = await response.json();
  if (payload?.errors?.length) throw new Error(payload.errors.map((x: { message?: string }) => x.message || "GraphQL error").join("; "));
  const item = payload?.data?.siteConfiguration?.[0];
  if (!item) throw new Error(`No published SiteConfiguration exists for culture '${culture}'.`);
  const content: Record<string, string> = {};
  for (const field of fields) content[field] = readText(item[field]);
  if (typeof document !== "undefined") {
    document.documentElement.lang = culture;
    document.documentElement.dir = culture === "en" ? "ltr" : "rtl";
    document.title = [content.brandName, content.tagline].filter(Boolean).join(" | ") || document.title;
  }
  return { ...content, culture };
}
