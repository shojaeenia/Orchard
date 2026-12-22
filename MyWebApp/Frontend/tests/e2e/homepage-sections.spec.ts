import { expect, test } from "@playwright/test";

test("homepage editorial and FAQ sections render CMS content after component extraction", async ({ page }) => {
  await page.route("**/api/site/culture**", route => route.fulfill({
    json: { culture: "en-US", defaultCulture: "en-US", direction: "ltr", supportedCultures: ["en-US"], supportedCultureOptions: [] }
  }));
  await page.route("**/api/site/home", route => route.fulfill({
    json: {
      culture: "en-US",
      page: { seoTitle: "Section renderer regression" },
      site: { fields: { BrandName: { Text: "Test site" } }, headerMenu: [], footerMenu: [] },
      sections: [
        {
          id: "news-section", contentType: "NewsSection", displayText: "News",
          fields: { Eyebrow: { Text: "Updates" }, Title: { Text: "Latest news" }, Description: { Text: "News description" }, DisplayCount: { Text: "3" } },
          items: [
            { id: "news-1", title: "CMS news item", slug: "cms-news-item", summary: "News summary", publishDate: "2026-12-20T10:00:00Z", featuredImageUrl: "/media/news.jpg" }
          ]
        },
        {
          id: "faq-section", contentType: "FAQSection", displayText: "FAQ",
          fields: { Eyebrow: { Text: "Help" }, Title: { Text: "Frequently asked questions" }, Description: { Text: "FAQ description" } },
          items: [
            { id: "faq-1", displayText: "Question", fields: { Question: { Text: "Does the FAQ render?" }, Answer: { Html: "<p>Yes, from Orchard content.</p>" } } }
          ]
        }
      ],
      products: [], testimonials: []
    }
  }));
  await page.route("**/api/site/ui-resources", route => route.fulfill({ json: { resources: { more: "More" } } }));
  await page.route("**/api/captcha", route => route.fulfill({ json: { token: "test-token", question: "2 + 2?" } }));
  await page.route("**/api/auth/me", route => route.fulfill({ status: 401, body: "" }));

  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Latest news" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "CMS news item" })).toBeVisible();
  await expect(page.getByRole("link", { name: "More" }).filter({ has: page.locator('[href*="/news/detail/"]') })).toHaveCount(0);
  await expect(page.getByText("Does the FAQ render?")).toBeVisible();
  await expect(page.getByText("Yes, from Orchard content.")).toBeAttached();
});
