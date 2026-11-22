#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const file = new URL("./MyWebAppLandingSite.recipe.json", import.meta.url);
const recipe = JSON.parse(await readFile(file, "utf8"));
assert.equal(recipe.name, "MyWebAppLandingSite");

const steps = recipe.steps ?? [];
const localizationSettings = steps.find(x => x.name === "settings")?.LocalizationSettings;
assert.equal(localizationSettings?.DefaultCulture, "fa", "DefaultCulture must be Persian (fa)");
assert.deepEqual([...(localizationSettings?.SupportedCultures ?? [])].sort(), ["ar", "en", "fa"], "Expected fa/en/ar cultures");
const features = steps.find(x => x.name === "feature")?.enable ?? [];
for (const feature of [
  "OrchardCore.Contents",
  "OrchardCore.ContentTypes",
  "OrchardCore.ContentFields",
  "OrchardCore.Media",
  "OrchardCore.ContentLocalization",
  "OrchardCore.Apis.GraphQL"
]) assert(features.includes(feature), `Missing feature: ${feature}`);

const definitions = steps.find(x => x.name === "ContentDefinition");
assert(definitions, "ContentDefinition step is missing");
const typeNames = new Set((definitions.ContentTypes ?? []).map(x => x.Name));
for (const required of [
  "HomePage", "SiteConfiguration", "SiteMenuItem", "HeroSection", "HeroSlide",
  "AboutSection", "ProductShowcaseSection", "GallerySection", "TestimonialsSection",
  "ContactSection", "ProductCategory", "Product", "ProductSpecification",
  "ProductFaq", "Testimonial", "ContactMessage"
]) assert(typeNames.has(required), `Missing Content Type: ${required}`);

const fields = (definitions.ContentParts ?? []).flatMap(part =>
  (part.ContentPartFieldDefinitionRecords ?? []).map(field => ({ part: part.Name, ...field }))
);
const fieldByKey = (part, name) => fields.find(x => x.part === part && x.Name === name);
const mediaFields = fields.filter(x => x.FieldName === "MediaField");
assert(mediaFields.length >= 8, "Expected Orchard MediaFields for site/product/slide/gallery assets");
for (const field of mediaFields) {
  const settings = field.Settings?.MediaFieldSettings;
  assert(settings, `MediaFieldSettings missing: ${field.part}.${field.Name}`);
  assert(Array.isArray(settings.MediaTypes) && settings.MediaTypes.length, `MediaTypes missing: ${field.part}.${field.Name}`);
  if (settings.Multiple) assert.equal(settings.Editor, "Gallery", `Multiple media must use Gallery editor: ${field.part}.${field.Name}`);
}
const heroMedia = fieldByKey("HeroSlide", "Media");
assert(heroMedia && heroMedia.FieldName === "MediaField", "HeroSlide.Media must be a MediaField");
assert.deepEqual(heroMedia.Settings.MediaFieldSettings.MediaTypes.sort(), ["Image", "Video"]);
assert.equal(fieldByKey("Product", "PrimaryImage")?.FieldName, "MediaField");
assert.equal(fieldByKey("Product", "Gallery")?.Settings.MediaFieldSettings.Editor, "Gallery");
assert.equal(fieldByKey("Product", "Faqs")?.FieldName, "ContentPickerField");

const forbidden = new Set(["ImageUrl", "MediaUrl", "PosterUrl", "GalleryJson", "ImagesJson", "ImageUrlsJson"]);
for (const field of fields) assert(!forbidden.has(field.Name), `Manual media URL field is forbidden: ${field.part}.${field.Name}`);

const siteConfigurationPart = definitions.ContentParts.find(x => x.Name === "SiteConfiguration");
const requiredUiFields = [
  "NavHome", "NavAbout", "NavServices", "NavProducts", "NavTestimonials", "NavContact",
  "HeroCta", "AboutTitle", "AboutText", "ServicesTitle", "Service1Title", "Service1Text",
  "Service2Title", "Service2Text", "Service3Title", "Service3Text", "Service4Title", "Service4Text",
  "ProductsTitle", "ContactTitle", "ContactText", "Send", "More", "Cta", "CtaText",
  "MessageSent", "MessageError", "NamePlaceholder", "EmailPlaceholder", "PhonePlaceholder",
  "SubjectPlaceholder", "MessagePlaceholder", "ExperienceLabel", "AdminLabel", "AccountLabel",
  "LoginLabel", "OrderHistoryLabel", "ProductDetailsLabel", "FooterManagementLabel", "BackToTopLabel",
  "MenuLabel", "TestimonialsTitle", "ProductsEmpty", "TestimonialsEmpty", "WorkTogetherLabel", "ExperienceYears",
  "Phone", "Email", "Address",
  "CatalogEyebrow", "CatalogTitle", "CatalogDescription", "CatalogSearchPlaceholder", "CatalogAllCategories",
  "CatalogDetails", "CatalogSpecifications", "CatalogFaq", "CatalogOrderButton", "CatalogLoading", "CatalogEmpty",
  "AuthWelcomeEyebrow", "AuthLoginTitle", "AuthLoginDescription", "AuthIdentifierLabel", "AuthPasswordLabel", "AuthIdentifierPlaceholder",
  "AuthRememberLabel", "AuthLoginButton", "AuthLoggingIn", "AuthRegisterLink", "AuthChangePasswordLink",
  "AuthOrchardNote", "AuthRegisterTitle", "AuthRegisterDescription", "AuthDisplayNameLabel", "AuthUsernameLabel",
  "AuthPhoneLabel", "AuthEmailLabel", "AuthPasswordMinLabel", "AuthRegisterButton", "AuthRegistering",
  "AuthAlreadyRegistered", "AuthChangeTitle", "AuthChangeDescription", "AuthCurrentPasswordLabel",
  "AuthNewPasswordLabel", "AuthConfirmPasswordLabel", "AuthSavePassword", "AuthSaving", "AuthBackProfile",
  "OrdersEyebrow", "OrdersTitle", "OrdersDescription", "OrdersAccountLink", "OrdersLoadingProducts",
  "OrdersQuantity", "OrdersNote", "OrdersCaptchaHint", "OrdersCaptchaRefresh", "OrdersCaptchaAnswerPlaceholder", "OrdersSubmit", "OrdersSubmitting",
  "OrdersSelectAtLeastOne", "OrdersWaitMessage", "ProfileEyebrow", "ProfileTitle", "ProfileDescription",
  "ProfileChangePassword", "ProfileNewOrder", "ProfileCustomerInfo", "ProfileName", "ProfileEmail", "ProfilePhone",
  "ProfileAddressFa", "ProfileAddressEn", "ProfileSave", "ProfileOrderHistory", "ProfileOrderHistoryDesc",
  "ProfileSurveyTitle", "ProfileSurveyDesc", "ProfileFeedbackTitle", "ProfileFeedbackDesc",
  "ProfileFeedbackPlaceholder", "ProfileFeedbackSubmit", "ProfileFeedbackOrderOptional", "ProfileNoOrders", "ProfileNoSurveys", "ProfileNoFeedback"
];
for (const fieldName of requiredUiFields) {
  assert(siteConfigurationPart?.ContentPartFieldDefinitionRecords?.some(x => x.Name === fieldName),
    `SiteConfiguration is missing CMS-owned UI label: ${fieldName}`);
}

const content = steps.find(x => x.name === "content")?.Data ?? [];
const ids = new Set(content.map(x => x.ContentItemId));
assert.equal(ids.size, content.length, "Duplicate ContentItemId in seed content");
for (const item of content) {
  assert(typeNames.has(item.ContentType), `Seed references undefined type: ${item.ContentType}`);
  assert(item.LocalizationPart?.Culture && ["fa", "en", "ar"].includes(item.LocalizationPart.Culture),
    `Missing/unsupported culture for ${item.ContentItemId}`);
}
function visit(value, key = "") {
  if (key === "ContentItemIds") {
    for (const id of value ?? []) assert(ids.has(id), `Broken ContentPicker reference: ${id}`);
    return;
  }
  if (Array.isArray(value)) return value.forEach(x => visit(x, key));
  if (!value || typeof value !== "object") return;
  for (const [k, v] of Object.entries(value)) visit(v, k);
}
content.forEach(item => visit(item));

const locales = new Set(content.map(x => x.LocalizationPart.Culture));
for (const typeName of typeNames) {
  if (typeName === "ContactMessage") continue; // Operational messages must never be seeded as public sample data.
  assert(content.some(x => x.ContentType === typeName), `Missing localized seed items for Content Type: ${typeName}`);
}
for (const culture of ["fa", "en", "ar"]) assert(locales.has(culture), `Missing seed locale: ${culture}`);
for (const config of content.filter(x => x.ContentType === "SiteConfiguration")) {
  const menuIds = config.SiteConfiguration?.HeaderMenu?.ContentItemIds ?? [];
  assert.equal(menuIds.length, 6, `Expected six CMS-managed navigation items for ${config.LocalizationPart.Culture}`);
  for (const id of menuIds) {
    const menu = content.find(x => x.ContentItemId === id);
    assert.equal(menu?.ContentType, "SiteMenuItem", `Invalid navigation reference: ${id}`);
    assert.equal(menu?.LocalizationPart?.Culture, config.LocalizationPart.Culture, "Navigation culture must match site configuration");
  }
  for (const fieldName of requiredUiFields) {
    assert(config.SiteConfiguration?.[fieldName]?.Text, `Missing localized UI text ${fieldName} for ${config.LocalizationPart.Culture}`);
  }
}

for (const item of content.filter(x => x.ContentType === "Product")) {
  const refs = item.Product?.Faqs?.ContentItemIds ?? [];
  assert(refs.length > 0, `Product has no FAQ references: ${item.ContentItemId}`);
  for (const id of refs) {
    const faq = content.find(x => x.ContentItemId === id);
    assert.equal(faq?.ContentType, "ProductFaq", `Invalid FAQ reference: ${id}`);
    assert.equal(faq?.LocalizationPart?.Culture, item.LocalizationPart.Culture, "FAQ culture must match product culture");
  }
}
console.log(`Recipe OK: ${typeNames.size} content types, ${content.length} localized seed items, ${mediaFields.length} Orchard MediaFields.`);
