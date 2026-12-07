#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const base = new URL("./", import.meta.url);
const settings = JSON.parse(await readFile(new URL("MyWebAppContentSettings.recipe.json", base), "utf8"));
const testData = JSON.parse(await readFile(new URL("MyWebAppTestData.fa.recipe.json", base), "utf8"));
const displaySettingsRecipe = JSON.parse(await readFile(new URL("MyWebAppHomepageDisplaySettings.recipe.json", base), "utf8"));

assert.equal(settings.name, "MyWebAppContentSettings");
assert.equal(testData.name, "MyWebAppTestDataFa");
assert.equal(displaySettingsRecipe.name, "MyWebAppHomepageDisplaySettings");
const settingsSteps = settings.steps ?? [];
const localization = settingsSteps.find(x => x.name === "settings")?.LocalizationSettings;
assert.equal(localization?.DefaultCulture, "fa-IR", "DefaultCulture must be fa-IR");
assert.deepEqual([...(localization?.SupportedCultures ?? [])].sort(), ["ar-SA", "en-US", "fa-IR"]);
assert(!settingsSteps.some(x => x.name === "content"), "Settings recipe must not seed content items");

const features = settingsSteps.find(x => x.name === "feature")?.enable ?? [];
for (const feature of ["OrchardCore.Contents", "OrchardCore.ContentTypes", "OrchardCore.ContentFields", "OrchardCore.Media", "OrchardCore.ContentLocalization", "OrchardCore.Apis.GraphQL"]) {
  assert(features.includes(feature), `Missing feature: ${feature}`);
}
const definitions = settingsSteps.find(x => x.name === "ContentDefinition");
assert(definitions, "ContentDefinition step is missing");
const expectedTypes = [
  "HomePage", "HomePageDisplaySettings", "SiteConfiguration", "SiteMenuItem", "HeroSection", "HeroSlide", "AboutSection",
  "ProductShowcaseSection", "GallerySection", "TestimonialsSection", "ContactSection",
  "ProductCategory", "Product", "ProductSpecification", "ProductFaq", "Testimonial", "NewsArticle", "Event",
  "ServicesSection", "ServiceItem", "ApproachSection", "CallToActionSection",
  "AboutFeature", "AboutContentBlock", "FAQSection", "FAQItem", "NewsSection", "EventsSection", "StatisticsSection", "BranchesSection", "Statistic", "Branch"
];
const typeNames = new Set((definitions.ContentTypes ?? []).map(x => x.Name));
for (const name of expectedTypes) assert(typeNames.has(name), `Missing Content Type: ${name}`);
expectedTypes.push("SiteResource");
assert(typeNames.has("SiteResource"), "SiteResource Content Type is required");
assert.equal(typeNames.size, expectedTypes.length, "Unexpected Content Type was added");
assert(!typeNames.has("ContactMessage"), "ContactMessage submissions must be stored in SQL, not an Orchard Content Type");

// Match the SiteResource definition to the Orchard Content Definitions export contract.
// Export record wrappers are represented in a Recipe by ContentTypes/ContentParts arrays.
const siteResourceType = definitions.ContentTypes.find(x => x.Name === "SiteResource");
assert.deepEqual(
  (siteResourceType.ContentTypePartDefinitionRecords ?? []).map(x => x.PartName),
  ["SiteResource", "TitlePart", "LocalizationPart"],
  "SiteResource must attach its custom part, TitlePart, and Orchard LocalizationPart"
);
assert.deepEqual(
  siteResourceType.Settings?.ContentTypeSettings,
  { Creatable: true, Listable: true, Draftable: true, Versionable: true, Securable: true },
  "SiteResource ContentTypeSettings differ from the supplied Orchard definition"
);
const siteResourcePart = definitions.ContentParts.find(x => x.Name === "SiteResource");
assert(siteResourcePart, "SiteResource ContentPart definition is missing");
assert.deepEqual(
  (siteResourcePart.ContentPartFieldDefinitionRecords ?? []).map(x => [x.Name, x.FieldName]),
  [["Key", "TextField"], ["Value", "TextField"], ["Category", "TextField"], ["Description", "TextField"]],
  "SiteResource fields must be Key, Value, Category, Description, all TextField"
);
for (const requiredField of ["Key", "Value"]) {
  const field = siteResourcePart.ContentPartFieldDefinitionRecords.find(x => x.Name === requiredField);
  assert.equal(field.Settings?.TextFieldSettings?.Required, true, `SiteResource.${requiredField} must be required`);
}

for (const [typeName, partName, fields] of [
  ["NewsArticle", "NewsArticle", ["Summary", "Body", "Author", "PublishDate", "FeaturedImage", "Tags"]],
  ["Event", "Event", ["Summary", "Description", "StartDateTime", "EndDateTime", "Location", "RegistrationUrl", "EventMode", "FeaturedImage", "Organizer"]]
]) {
  const type = definitions.ContentTypes.find(x => x.Name === typeName);
  assert(type, `Missing editorial Content Type: ${typeName}`);
  assert.deepEqual(type.ContentTypePartDefinitionRecords.map(x => x.PartName), [partName, "TitlePart", "AutoroutePart", "LocalizationPart"],
    `${typeName} must support title, localized routes, and Orchard localization`);
  const part = definitions.ContentParts.find(x => x.Name === partName);
  assert(part, `Missing Content Part: ${partName}`);
  for (const name of fields) assert(part.ContentPartFieldDefinitionRecords.some(x => x.Name === name),
    `Missing ${typeName} field: ${name}`);
}

const allFieldDefinitions = (definitions.ContentParts ?? []).flatMap(part =>
  (part.ContentPartFieldDefinitionRecords ?? []).map(field => ({ part: part.Name, ...field }))
);
for (const field of allFieldDefinitions) {
  assert.equal(typeof field.FieldName, "string", `FieldName is missing: ${field.part}.${field.Name}`);
  assert(field.FieldName.length > 0, `FieldName is empty: ${field.part}.${field.Name}`);
  assert(field.Settings?.[`${field.FieldName}Settings`] !== undefined,
    `Missing matching ${field.FieldName}Settings: ${field.part}.${field.Name}`);
  assert(!/(Fa|En|Ar)$/.test(field.Name), `Language-suffixed field is not allowed: ${field.part}.${field.Name}`);
}

const contentSteps = testData.steps ?? [];
assert.equal(contentSteps.length, 1, "Test-data recipe must contain only the content step");
assert.equal(contentSteps[0].name, "content");
const items = contentSteps[0].Data ?? [];
assert(items.length > 0, "Persian test data is empty");
for (const item of items) {
  assert.equal(typeof item.ContentItemId, "string", "ContentItemId must be a string");
  assert(item.ContentItemId.length <= 26, `ContentItemId exceeds Orchard/YesSQL index capacity (26): ${item.ContentItemId} (${item.ContentItemId.length})`);
}
const ids = new Set(items.map(x => x.ContentItemId));
assert.equal(ids.size, items.length, "Duplicate ContentItemId");
assert(!items.some(x => x.ContentType === "ContactMessage"), "ContactMessage must be runtime-created, not seeded");
assert.equal(items.filter(x => x.ContentType === "NewsArticle").length, 2, "Expected two Persian NewsArticle samples");
assert.equal(items.filter(x => x.ContentType === "Event").length, 2, "Expected two Persian Event samples");
assert.equal(items.filter(x => x.ContentType === "AboutFeature").length, 3, "Expected three dynamic About features");
assert.equal(items.filter(x => x.ContentType === "AboutContentBlock").length, 2, "Expected two About content blocks");
assert.equal(items.filter(x => x.ContentType === "FAQItem").length, 3, "Expected three FAQ items");
assert.equal(items.filter(x => x.ContentType === "Statistic").length, 3, "Expected three KPI samples");
assert.equal(items.filter(x => x.ContentType === "Branch").length, 2, "Expected two branch samples");
assert.equal(items.filter(x => x.ContentType === "StatisticsSection").length, 1, "Expected one KPI section");
assert.equal(items.filter(x => x.ContentType === "BranchesSection").length, 1, "Expected one branch section");
const sharedFeaturePart = definitions.ContentParts.find(x => x.Name === "Feature");
assert(sharedFeaturePart, "Shared Feature Content Part is missing");
assert.deepEqual(sharedFeaturePart.ContentPartFieldDefinitionRecords.map(x => x.Name), ["Title", "Description", "Icon", "Value", "ValueType", "DisplayType", "Unit"]);
for (const typeName of ["AboutFeature", "ProductSpecification"]) {
  const type = definitions.ContentTypes.find(x => x.Name === typeName);
  assert(type.ContentTypePartDefinitionRecords.some(x => x.PartName === "Feature"), `${typeName} must attach the shared Feature part`);
}
assert(!["Feature1Title","Feature1Text","Feature2Title","Feature2Text"].some(name => items.find(x => x.ContentType === "AboutSection")?.AboutSection?.[name]),
  "AboutSection must not retain the two fixed feature pairs");
const aboutDefinition = definitions.ContentParts.find(x => x.Name === "AboutSection");
assert(aboutDefinition, "AboutSection Content Part is missing");
assert(!aboutDefinition.ContentPartFieldDefinitionRecords.some(x => ["Feature1Title","Feature1Text","Feature2Title","Feature2Text"].includes(x.Name)),
  "AboutSection definition must not contain the legacy fixed feature fields");
const sharedFeatureFields = ["Title", "Description", "Icon", "Value", "ValueType", "DisplayType", "Unit"];
assert.deepEqual(sharedFeaturePart.ContentPartFieldDefinitionRecords.map(x => x.Name), sharedFeatureFields,
  "Shared Feature fields or order differ from the approved contract");
for (const field of sharedFeaturePart.ContentPartFieldDefinitionRecords) {
  assert.equal(field.FieldName, "TextField", `Feature.${field.Name} must use TextField`);
}
for (const item of items.filter(x => ["AboutFeature", "ProductSpecification"].includes(x.ContentType))) {
  const feature = item.Feature;
  assert(feature, `${item.ContentType} seed must include shared Feature part`);
  for (const field of sharedFeatureFields) assert(feature[field] !== undefined, `Missing shared Feature field ${item.ContentType}.${field}`);
  assert(["number", "string", "boolean", "currency"].includes(feature.ValueType.Text), `Invalid Feature.ValueType: ${item.ContentItemId}`);
  assert(["stars", "percentage", "progress", "normal"].includes(feature.DisplayType.Text), `Invalid Feature.DisplayType: ${item.ContentItemId}`);
}
const statisticsSection = items.find(x => x.ContentType === "StatisticsSection");
assert.equal(statisticsSection?.StatisticsSection?.Statistics?.ContentItemIds?.length, 3, "StatisticsSection must reference three Statistic items");
for (const id of statisticsSection.StatisticsSection.Statistics.ContentItemIds) {
  assert.equal(items.find(x => x.ContentItemId === id)?.ContentType, "Statistic", `StatisticsSection has invalid Statistic reference: ${id}`);
}
const branchesSection = items.find(x => x.ContentType === "BranchesSection");
assert.equal(branchesSection?.BranchesSection?.Branches?.ContentItemIds?.length, 2, "BranchesSection must reference two Branch items");
for (const id of branchesSection.BranchesSection.Branches.ContentItemIds) {
  assert.equal(items.find(x => x.ContentItemId === id)?.ContentType, "Branch", `BranchesSection has invalid Branch reference: ${id}`);
}
for (const branch of items.filter(x => x.ContentType === "Branch")) {
  assert(["individual", "legal"].includes(branch.Branch?.EntityType?.Text), `Invalid Branch.EntityType: ${branch.ContentItemId}`);
  assert(branch.Branch?.Mobile?.Text, `Branch mobile is required in test data: ${branch.ContentItemId}`);
  assert(branch.Branch?.Address?.Text, `Branch address is required in test data: ${branch.ContentItemId}`);
}
const resources = items.filter(x => x.ContentType === "SiteResource");
assert.equal(items.length, 710, "Expected 710 test items for Phase 6");
assert.equal(resources.length, 657, "Expected 657 localized SiteResource items (219 per culture)");
assert.equal(items.length - resources.length, 53, "Expected 53 Persian editorial/content items");
const aboutSeed = items.find(x => x.ContentType === "AboutSection");
assert(aboutSeed?.AboutSection?.SummaryHtml?.Html, "AboutSection must seed its HTML summary");
assert.equal(aboutSeed.AboutSection.ContentBlocks.ContentItemIds.length, 2, "AboutSection must reference two dynamic content blocks");
const faqSeed = items.find(x => x.ContentType === "FAQSection");
assert.equal(faqSeed?.FAQSection?.FAQs?.ContentItemIds?.length, 3, "FAQSection must reference three FAQ items");
for (const item of items) {
  assert(typeNames.has(item.ContentType), `Undefined Content Type: ${item.ContentType}`);
  const itemCulture = item.LocalizationPart?.Culture;
  assert(["fa-IR", "en-US", "ar-SA"].includes(itemCulture), `Unsupported test culture: ${item.ContentItemId}`);
  if (item.ContentType !== "SiteResource") assert.equal(itemCulture, "fa-IR", `Non-fa-IR editorial item: ${item.ContentItemId}`);
  for (const key of Object.keys(item[item.ContentType] ?? {})) {
    assert(!/(Fa|En|Ar)$/.test(key), `Language-suffixed seed field is not allowed: ${item.ContentType}.${key}`);
  }
}

function validateReferences(value, key = "") {
  if (key === "ContentItemIds") {
    for (const id of value ?? []) assert(ids.has(id), `Broken or cross-culture ContentPicker reference: ${id}`);
    return;
  }
  if (Array.isArray(value)) return value.forEach(x => validateReferences(x, key));
  if (!value || typeof value !== "object") return;
  for (const [k, v] of Object.entries(value)) validateReferences(v, k);
}
items.forEach(item => validateReferences(item));

// Validate every Content Picker against both the seeded ID and the field allowed target types.
const contentTypesByName = new Map((definitions.ContentTypes ?? []).map(type => [type.Name, type]));
for (const item of items) {
  const typeDefinition = contentTypesByName.get(item.ContentType);
  for (const partRecord of typeDefinition?.ContentTypePartDefinitionRecords ?? []) {
    const partDefinition = definitions.ContentParts.find(part => part.Name === partRecord.Name);
    const partValue = item[partRecord.PartName] ?? item[partRecord.Name];
    for (const field of partDefinition?.ContentPartFieldDefinitionRecords ?? []) {
      if (field.FieldName !== "ContentPickerField") continue;
      const allowedTypes = field.Settings?.ContentPickerFieldSettings?.DisplayedContentTypes ?? [];
      const targetIds = partValue?.[field.Name]?.ContentItemIds ?? [];
      for (const targetId of targetIds) {
        const target = items.find(candidate => candidate.ContentItemId === targetId);
        assert(target, `Broken Content Picker reference ${item.ContentItemId}.${field.Name} -> ${targetId}`);
        if (allowedTypes.length) assert(allowedTypes.includes(target.ContentType),
          `Invalid Content Picker target type ${target.ContentType} for ${item.ContentType}.${field.Name}`);
        assert.equal(target.LocalizationPart?.Culture, item.LocalizationPart?.Culture,
          `Cross-culture Content Picker reference ${item.ContentItemId}.${field.Name} -> ${targetId}`);
      }
    }
  }
}

for (const typeName of typeNames) {
  if (typeName === "ContactMessage" || typeName === "HomePageDisplaySettings") continue;
  assert(items.some(x => x.ContentType === typeName && x.LocalizationPart?.Culture === "fa-IR"), `No fa-IR test item for Content Type: ${typeName}`);
}
const resourceCultures = ["fa-IR", "en-US", "ar-SA"];
for (const culture of resourceCultures) {
  const cultureResources = resources.filter(x => x.LocalizationPart?.Culture === culture);
  assert.equal(cultureResources.length, 219, `Expected all 219 UI resource items for ${culture}`);
  const keys = cultureResources.map(x => x.SiteResource?.Key?.Text);
  assert.equal(new Set(keys).size, keys.length, `Duplicate SiteResource key in ${culture}`);
  assert.equal(new Set(keys).size, 219, `Incomplete SiteResource dictionary for ${culture}`);
}
// The .resx files remain the checked-in source dictionary used as a framework fallback.
// Ensure the Orchard Content Items are an exact, culture-by-culture copy, not a stale subset.
function decodeXml(value) {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#([0-9]+);/g, (_, code) => String.fromCodePoint(parseInt(code, 10)))
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
}
function readResxEntries(xml, culture) {
  const entries = [...xml.matchAll(/<data\b[^>]*\bname="([^"]+)"[^>]*>[\s\S]*?<value>([\s\S]*?)<\/value>[\s\S]*?<\/data>/g)]
    .map(match => [match[1], decodeXml(match[2])]);
  assert(entries.length > 0, `No UI resources found in the ${culture} RESX source`);
  assert.equal(new Set(entries.map(([key]) => key)).size, entries.length, `Duplicate RESX key in ${culture}`);
  return new Map(entries);
}
for (const culture of resourceCultures) {
  const resxUrl = new URL(`../../../Server/Resources/Api/UiResource.${culture}.resx`, base);
  const resx = readResxEntries(await readFile(resxUrl, "utf8"), culture);
  const orchardItems = resources.filter(x => x.LocalizationPart?.Culture === culture);
  const orchardValues = new Map(orchardItems.map(x => [x.SiteResource.Key.Text, x.SiteResource.Value.Text]));
  assert.equal(orchardValues.size, resx.size, `SiteResource count differs from RESX for ${culture}`);
  for (const [key, value] of resx) {
    assert(orchardValues.has(key), `SiteResource key missing from Orchard recipe for ${culture}: ${key}`);
    assert.equal(orchardValues.get(key), value, `SiteResource value differs from RESX for ${culture}: ${key}`);
  }
}
const resourceKeysByCulture = resourceCultures.map(culture => new Set(resources.filter(x => x.LocalizationPart?.Culture === culture).map(x => x.SiteResource?.Key?.Text)));
for (const key of resourceKeysByCulture[0]) {
  assert(resourceKeysByCulture.every(keys => keys.has(key)), `Missing translated SiteResource key: ${key}`);
}
const localizationSetByResourceKey = new Map();
const resourceKeyByLocalizationSet = new Map();
for (const resource of resources) {
  const key = resource.SiteResource?.Key?.Text;
  const localizationSet = resource.LocalizationPart?.LocalizationSet;
  assert(key, `SiteResource key missing: ${resource.ContentItemId}`);
  assert(resource.SiteResource?.Value?.Text !== undefined, `SiteResource value missing: ${resource.ContentItemId}`);
  assert.equal(typeof localizationSet, "string", `SiteResource LocalizationSet missing: ${resource.ContentItemId}`);
  assert(localizationSet.length <= 26, `LocalizationSet exceeds Orchard/YesSQL index capacity (26): ${localizationSet} (${localizationSet.length})`);
  if (localizationSetByResourceKey.has(key)) {
    assert.equal(localizationSetByResourceKey.get(key), localizationSet, `Translations do not share a LocalizationSet: ${key}`);
  } else {
    localizationSetByResourceKey.set(key, localizationSet);
  }
  if (resourceKeyByLocalizationSet.has(localizationSet)) {
    assert.equal(resourceKeyByLocalizationSet.get(localizationSet), key, `LocalizationSet is shared by different SiteResource keys: ${localizationSet}`);
  } else {
    resourceKeyByLocalizationSet.set(localizationSet, key);
  }
}
assert.equal(localizationSetByResourceKey.size, 219, "Expected 219 distinct SiteResource LocalizationSets");
assert.equal(resourceKeyByLocalizationSet.size, 219, "SiteResource LocalizationSets must be unique per resource key");
const configs = items.filter(x => x.ContentType === "SiteConfiguration");
assert.equal(configs.length, 1, "Expected exactly one fa-IR SiteConfiguration");
const home = items.find(x => x.ContentType === "HomePage");
assert(home, "fa-IR HomePage is missing");
assert.equal(settingsSteps.find(x => x.name === "settings")?.HomeRoute?.ContentItemId, home.ContentItemId, "HomeRoute must point to the fa-IR HomePage");

const expectedSections = [
  "HeroSection", "AboutSection", "StatisticsSection", "NewsSection", "EventsSection", "BranchesSection",
  "ServicesSection", "ApproachSection", "ProductShowcaseSection", "GallerySection", "TestimonialsSection",
  "FAQSection", "ContactSection", "CallToActionSection"
];
const sectionIds = home.HomePage?.Sections?.ContentItemIds ?? [];
const actualSections = sectionIds.map(id => items.find(x => x.ContentItemId === id)?.ContentType);
assert.deepEqual(actualSections, expectedSections, "HomePage.Sections must contain every managed section in the configured order");

const displaySettingsType = definitions.ContentTypes.find(x => x.Name === "HomePageDisplaySettings");
assert(displaySettingsType, "HomePageDisplaySettings Content Type is missing");
assert.deepEqual(
  displaySettingsType.ContentTypePartDefinitionRecords.map(x => x.PartName),
  ["HomePageDisplaySettings", "TitlePart", "LocalizationPart"],
  "HomePageDisplaySettings must attach its custom part, TitlePart, and LocalizationPart"
);
const displaySettingsPart = definitions.ContentParts.find(x => x.Name === "HomePageDisplaySettings");
assert(displaySettingsPart, "HomePageDisplaySettings Content Part definition is missing");
assert.deepEqual(
  displaySettingsPart.ContentPartFieldDefinitionRecords.map(x => [x.Name, x.FieldName]),
  [["Sections", "ContentPickerField"], ["DisabledSections", "ContentPickerField"]],
  "Homepage display settings must contain ordered Sections and DisabledSections Content Picker fields"
);
for (const field of displaySettingsPart.ContentPartFieldDefinitionRecords) {
  assert.deepEqual(field.Settings?.ContentPickerFieldSettings?.DisplayedContentTypes, expectedSections,
    `Unexpected allowed section types in HomePageDisplaySettings.${field.Name}`);
  assert.equal(field.Settings?.ContentPickerFieldSettings?.Multiple, true,
    `HomePageDisplaySettings.${field.Name} must allow multiple selections`);
}
const displayItems = displaySettingsRecipe.steps?.find(x => x.name === "content")?.Data ?? [];
assert.equal(displayItems.length, 3, "Display-settings recipe must create exactly three localized items");
assert.deepEqual(
  displayItems.map(x => x.LocalizationPart?.Culture).sort(),
  ["ar-SA", "en-US", "fa-IR"],
  "Display-settings recipe must seed fa-IR, en-US, and ar-SA"
);
assert.equal(new Set(displayItems.map(x => x.ContentItemId)).size, 3, "Display-settings ContentItemIds must be unique");
const displayLocalizationSets = new Set(displayItems.map(x => x.LocalizationPart?.LocalizationSet));
assert.equal(displayLocalizationSets.size, 1, "Localized display settings must share one LocalizationSet");
for (const item of displayItems) {
  assert.equal(item.ContentType, "HomePageDisplaySettings");
  assert(item.ContentItemId.length <= 26, `Display-settings ContentItemId exceeds 26 characters: ${item.ContentItemId}`);
  assert.equal(item.LocalizationPart.LocalizationSet.length <= 26, true,
    `Display-settings LocalizationSet exceeds Orchard/YesSQL index capacity (26): ${item.LocalizationPart.LocalizationSet}`);
  assert.deepEqual(item.HomePageDisplaySettings?.Sections?.ContentItemIds, sectionIds,
    `Display-settings order differs from HomePage.Sections for ${item.LocalizationPart.Culture}`);
  assert.deepEqual(item.HomePageDisplaySettings?.DisabledSections?.ContentItemIds, [],
    `All homepage sections must be enabled initially for ${item.LocalizationPart.Culture}`);
  for (const id of item.HomePageDisplaySettings.Sections.ContentItemIds) {
    const target = items.find(candidate => candidate.ContentItemId === id);
    assert(target, `Display-settings picker references missing section: ${id}`);
    assert(expectedSections.includes(target.ContentType), `Display-settings picker references invalid section type: ${target.ContentType}`);
  }
}

const sectionBackgroundPart = definitions.ContentParts.find(x => x.Name === "SectionBackground");
assert(sectionBackgroundPart, "Shared SectionBackground Content Part is missing");
assert.deepEqual(
  sectionBackgroundPart.ContentPartFieldDefinitionRecords.map(x => [x.Name, x.FieldName]),
  [["TextureImage", "MediaField"], ["GradientLayers", "TextField"]],
  "SectionBackground must expose a selectable/uploadable image and a multi-line gradient field"
);
const textureField = sectionBackgroundPart.ContentPartFieldDefinitionRecords.find(x => x.Name === "TextureImage");
assert.equal(textureField.Settings?.MediaFieldSettings?.Multiple, false, "SectionBackground.TextureImage must be a single image");
assert.deepEqual(textureField.Settings?.MediaFieldSettings?.MediaTypes, ["Image"], "SectionBackground.TextureImage must accept images only");
const gradientField = sectionBackgroundPart.ContentPartFieldDefinitionRecords.find(x => x.Name === "GradientLayers");
assert.equal(gradientField.Settings?.TextFieldSettings?.Editor, "TextArea", "SectionBackground.GradientLayers must use a multiline editor");
for (const sectionType of expectedSections) {
  const definition = definitions.ContentTypes.find(x => x.Name === sectionType);
  assert(definition?.ContentTypePartDefinitionRecords?.some(x => x.PartName === "SectionBackground"),
    `${sectionType} must attach the shared SectionBackground part`);
}
const heroSlides = items.filter(x => x.ContentType === "HeroSlide");
assert.equal(heroSlides.length, 3, "Expected exactly three fa-IR HeroSlide items");
const heroSection = items.find(x => x.ContentType === "HeroSection");
assert(heroSection, "fa-IR HeroSection is missing");
const heroSlideIds = heroSection.HeroSection?.Slides?.ContentItemIds ?? [];
assert.equal(heroSlideIds.length, 3, "HeroSection must reference exactly three slides");
assert.equal(new Set(heroSlideIds).size, 3, "HeroSection slide references must be unique");
for (const [index, id] of heroSlideIds.entries()) {
  const slide = items.find(x => x.ContentItemId === id);
  assert(slide, `Broken HeroSlide reference: ${id}`);
  assert.equal(slide.ContentType, "HeroSlide", `Hero reference is not a HeroSlide: ${id}`);
  assert.equal(slide.LocalizationPart?.Culture, "fa-IR", `Non-fa-IR HeroSlide: ${id}`);
  assert.equal(slide.HeroSlide?.DisplayOrder?.Text, String(index + 1), `Unexpected HeroSlide order: ${id}`);
}
const heroDefinition = definitions.ContentParts.find(x => x.Name === "HeroSlide");
const heroFieldNames = new Set((heroDefinition?.ContentPartFieldDefinitionRecords ?? []).map(x => x.Name));
for (const slide of heroSlides) {
  for (const fieldName of Object.keys(slide.HeroSlide ?? {})) {
    assert(heroFieldNames.has(fieldName), `HeroSlide field is not defined in settings Recipe: ${fieldName}`);
  }
}
const menuIds = configs[0].SiteConfiguration?.HeaderMenu?.ContentItemIds ?? [];
assert.equal(menuIds.length, 8, "Expected eight fa-IR navigation items");
for (const id of menuIds) assert.equal(items.find(x => x.ContentItemId === id)?.ContentType, "SiteMenuItem");

console.log(`Recipes OK: ${typeNames.size} content types; ${items.length} test items (including ${resources.length} localized SiteResource items); DefaultCulture=fa-IR; ${actualSections.length} ordered homepage sections.`);
