import { expect, test } from "@playwright/test";

test("homepage renders the public chrome without a client exception", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("header.nav-header")).toBeVisible();
  await expect(page.locator("footer.footer")).toBeAttached();
  await expect(page.locator("html")).toHaveAttribute("dir", /^(rtl|ltr)$/);
  expect(pageErrors).toEqual([]);
});

test("homepage remains within the viewport on a narrow screen", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("header.nav-header")).toBeVisible();

  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
});


test("homepage contact form exposes accessible names for every field", async ({ page }) => {
  await page.route("**/api/site/culture**", route => route.fulfill({
    json: { culture: "en-US", defaultCulture: "en-US", direction: "ltr", supportedCultures: ["en-US"], supportedCultureOptions: [] }
  }));
  await page.route("**/api/site/home", route => route.fulfill({
    json: {
      culture: "en-US",
      page: { seoTitle: "Accessibility test" },
      site: { fields: { BrandName: { Text: "Test site" } }, headerMenu: [], footerMenu: [] },
      sections: [{
        id: "contact-test", contentType: "ContactSection", displayText: "Contact",
        fields: {
          Title: { Text: "Contact us" }, Description: { Text: "Send a message" },
          Address: { Text: "Address" }, Phone: { Text: "Phone" }, Email: { Text: "Email" }
        }, items: []
      }],
      products: [], testimonials: []
    }
  }));
  await page.route("**/api/site/ui-resources", route => route.fulfill({
    json: { resources: {
      namePlaceholder: "Full name", emailPlaceholder: "Email address",
      phonePlaceholder: "Phone number", subjectPlaceholder: "Subject",
      messagePlaceholder: "Message", contactFormLabel: "Contact form"
    } }
  }));
  await page.route("**/api/captcha", route => route.fulfill({ json: { token: "test-token", question: "2 + 2?" } }));
  await page.route("**/api/auth/me", route => route.fulfill({ status: 401, body: "" }));

  await page.goto("/", { waitUntil: "domcontentloaded" });
  const form = page.getByRole("form", { name: "Contact form" });
  await expect(form).toBeVisible();
  await expect(form.getByRole("textbox", { name: "Full name" })).toBeVisible();
  await expect(form.getByRole("textbox", { name: "Email address" })).toBeVisible();
  await expect(form.getByRole("textbox", { name: "Phone number" })).toBeVisible();
  await expect(form.getByRole("textbox", { name: "Subject" })).toBeVisible();
  await expect(form.getByRole("textbox", { name: "Message" })).toBeVisible();
});
