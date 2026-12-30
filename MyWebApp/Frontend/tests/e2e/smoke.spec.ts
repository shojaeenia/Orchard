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


test("product detail uses the same canonical navigation and footer as the homepage", async ({ page }) => {
  const homePayload = {
    culture: "en-US",
    site: {
      fields: { BrandName: { Text: "Mehrnegar" } },
      headerMenu: [
        { id: "home", fields: { Label: { Text: "Home" }, Url: { Text: "/" } } },
        { id: "products", fields: { Label: { Text: "Products" }, Url: { Text: "/products/" } } },
        { id: "about", fields: { Label: { Text: "About us" }, Url: { Text: "/about/" } } }
      ],
      footerMenu: [{ id: "footer-products", fields: { Label: { Text: "Products" }, Url: { Text: "/products/" } } }]
    },
    sections: [], products: [], testimonials: []
  };
  await page.route("**/api/site/home", route => route.fulfill({ json: homePayload }));
  await page.route("**/api/site/culture**", route => route.fulfill({
    json: { culture: "en-US", defaultCulture: "en-US", direction: "ltr", supportedCultures: ["en-US"], supportedCultureOptions: [] }
  }));
  await page.route("**/api/site/ui-resources", route => route.fulfill({ json: { resources: {} } }));
  await page.route("**/api/auth/me", route => route.fulfill({ status: 401, body: "" }));
  await page.route("**/api/products", route => route.fulfill({
    json: { products: [{ id: "product-a", orchardContentItemId: "product-a", name: "Product A", summary: "Test product" }] }
  }));

  const readChrome = async (url: string) => {
    await page.goto(url, { waitUntil: "domcontentloaded" });
    const header = page.locator("header.nav-header");
    await expect(header).toBeVisible();
    await expect(page.locator("footer.footer")).toBeAttached();
    await expect(header.locator(".nav-primary-links a")).toHaveCount(3);
    await expect(header.locator(".nav-primary-links a").nth(1)).toHaveAttribute("href", "/products/");
    await expect(page.locator(".top-strip, .nav-utility")).toHaveCount(0);
    await expect(header.locator(".nav-search-trigger")).toHaveCount(1);
    await expect(header.locator(".login-link")).toHaveAttribute("href", "/login/");
    await expect(header.locator(".login-link")).toHaveText("ورود / ثبت‌نام");
    await expect(header.locator(".orders-link")).toHaveCount(0);
    return {
      links: await header.locator(".nav-primary-links a").evaluateAll(nodes => nodes.map(node => ({
        text: node.textContent?.trim(), href: (node as HTMLAnchorElement).getAttribute("href")
      }))),
      footerLinks: await page.locator("footer.footer .footer-main a").evaluateAll(nodes => nodes.map(node => ({
        text: node.textContent?.trim(), href: (node as HTMLAnchorElement).getAttribute("href")
      })))
    };
  };
  const homepageChrome = await readChrome("/");
  const productChrome = await readChrome("/products/detail/?id=product-a");
  expect(productChrome).toEqual(homepageChrome);
});


test("site search opens a same-screen accessible modal and groups live results after three characters", async ({ page }) => {
  await page.route("**/api/site/culture**", route => route.fulfill({
    json: { culture: "en-US", defaultCulture: "en-US", direction: "ltr", supportedCultures: ["en-US"], supportedCultureOptions: [] }
  }));
  await page.route("**/api/site/home", route => route.fulfill({
    json: { culture: "en-US", site: { fields: { BrandName: { Text: "Mehrnegar" } }, headerMenu: [], footerMenu: [] }, sections: [], products: [], testimonials: [] }
  }));
  await page.route("**/api/site/ui-resources", route => route.fulfill({ json: { resources: {} } }));
  await page.route("**/api/auth/me", route => route.fulfill({ status: 401, body: "" }));
  let requested = "";
  await page.route("**/api/site/search**", async route => {
    requested = new URL(route.request().url()).searchParams.get("q") || "";
    await route.fulfill({ json: {
      products: [{ id: "p1", title: "Mehrnegar Ladder", summary: "Product", imageUrl: null, url: "/products/detail/?id=p1" }],
      news: [{ id: "n1", title: "Mehrnegar News", summary: "News", imageUrl: null, url: "/news/detail/?slug=mehrnegar-news" }],
      events: [{ id: "e1", title: "Mehrnegar Event", summary: "Event", imageUrl: null, url: "/events/detail/?slug=mehrnegar-event" }]
    } });
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "جستجو" }).click();
  const dialog = page.getByRole("dialog", { name: "چه چیزی را جستجو می‌کنید؟" });
  await expect(dialog).toBeVisible();
  const input = dialog.getByRole("searchbox");
  await expect(input).toHaveCSS("border-top-width", "0px");
  await input.fill("ab");
  await expect(page.getByText("برای جستجو حداقل ۳ حرف وارد کنید.")).toBeVisible();
  expect(requested).toBe("");
  await input.fill("ladder");
  await expect(dialog.getByRole("link", { name: /Mehrnegar Ladder/ })).toBeVisible();
  await expect(dialog.getByRole("link", { name: /Mehrnegar News/ })).toBeVisible();
  await expect(dialog.getByRole("link", { name: /Mehrnegar Event/ })).toBeVisible();
  await expect.poll(() => requested).toBe("ladder");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("button", { name: "جستجو" })).toBeFocused();
});
