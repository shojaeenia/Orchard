import { expect, test } from "@playwright/test";

test("cinematic sections keep viewport-sized visuals and reserve a separate pin runway", async ({ page }) => {
  await page.route("**/api/site/culture**", route => route.fulfill({
    json: { culture: "en-US", defaultCulture: "en-US", direction: "ltr", supportedCultures: ["en-US"], supportedCultureOptions: [] }
  }));
  await page.route("**/api/site/home", route => route.fulfill({
    json: {
      culture: "en-US",
      page: { seoTitle: "Scroll geometry test" },
      site: { fields: { BrandName: { Text: "Test site" } }, headerMenu: [], footerMenu: [] },
      sections: [
        {
          id: "hero-test", contentType: "HeroSection", displayText: "Hero",
          fields: { Title: { Text: "Hero title" } },
          items: [
            { id: "hero-slide-1", fields: { Title: { Text: "Slide one" } } },
            { id: "hero-slide-2", fields: { Title: { Text: "Slide two" } } }
          ]
        },
        {
          id: "products-test", contentType: "ProductShowcaseSection", displayText: "Products",
          fields: { Title: { Text: "Products" }, Columns: { Text: "4" } }, items: [
            { id: "product-card-1", contentType: "Product", displayText: "Product card one", fields: { Summary: { Text: "Product summary" } } },
            { id: "product-card-2", contentType: "Product", displayText: "Product card two", fields: { Summary: { Text: "Second summary" } } }
          ]
        },
        {
          id: "gallery-test", contentType: "GallerySection", displayText: "Gallery",
          fields: { Title: { Text: "Gallery" }, Images: ["/media/one.jpg", "/media/two.jpg"] }, items: []
        }
      ],
      products: [
        { id: "product-1", contentType: "Product", displayText: "Product one", fields: {} },
        { id: "product-2", contentType: "Product", displayText: "Product two", fields: {} }
      ],
      testimonials: []
    }
  }));
  await page.route("**/api/site/ui-resources", route => route.fulfill({ json: { resources: {} } }));
  await page.route("**/api/captcha", route => route.fulfill({ json: { token: "test-token", question: "2 + 2?" } }));
  await page.route("**/api/auth/me", route => route.fulfill({ status: 401, body: "" }));

  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator('[data-gsap-hero]')).toBeAttached();
  await expect(page.locator('[data-gsap-sequence="gallery"]')).toBeAttached();

  await expect.poll(async () => page.locator(".pin-spacer").count()).toBeGreaterThanOrEqual(2);
  await expect(page.locator('[data-gsap-sequence="products"]')).toHaveCount(0);
  await expect(page.locator(".homepage-products-grid .homepage-product-card")).toHaveCount(2);
  await expect(page.getByRole("heading", { name: "Product card one" })).toBeVisible();
  const geometry = await page.evaluate(() => {
    const selectors = ["[data-gsap-hero]", '[data-gsap-sequence="gallery"]'];
    return selectors.map(selector => {
      const section = document.querySelector<HTMLElement>(selector);
      const spacer = section?.parentElement;
      return {
        sectionHeight: section?.getBoundingClientRect().height ?? 0,
        spacerHeight: spacer?.classList.contains("pin-spacer") ? spacer.getBoundingClientRect().height : 0,
        viewportHeight: window.innerHeight
      };
    });
  });

  for (const item of geometry) {
    expect(item.sectionHeight).toBeGreaterThanOrEqual(item.viewportHeight * 0.95);
    expect(item.spacerHeight).toBeGreaterThan(item.sectionHeight);
  }

  const galleryStops = page.locator(".gallery-cinema-thumbnails button");
  await expect(galleryStops).toHaveCount(2);
  await expect(galleryStops.nth(1)).toHaveAttribute("aria-label", "Select image 2");
});
