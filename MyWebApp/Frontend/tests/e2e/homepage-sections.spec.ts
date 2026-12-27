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
        },
        {
          id: "testimonial-section", contentType: "TestimonialsSection", displayText: "Testimonials",
          fields: { Title: { Text: "Customer stories" } },
          items: [{ id: "testimonial-1", displayText: "Customer name", fields: { Quote: { Text: "A great experience." }, Rating: { Text: "5" } } }]
        },
        {
          id: "statistics-section", contentType: "StatisticsSection", displayText: "Statistics",
          fields: { Title: { Text: "Our numbers" } },
          items: [{ id: "stat-1", displayText: "Projects", fields: { Icon: { Text: "BarChart3" }, Value: { Text: "125+" }, Unit: { Text: "projects" } } }]
        },
        {
          id: "branches-section", contentType: "BranchesSection", displayText: "Branches",
          fields: { Title: { Text: "Our branches" } },
          items: [{ id: "branch-1", displayText: "Central branch", fields: { EntityType: { Text: "legal" }, OrganizationName: { Text: "Central office" }, Address: { Text: "Main street" } } }]
        },
        {
          id: "contact-section", contentType: "ContactSection", displayText: "Contact",
          fields: { Title: { Text: "Contact us" }, Description: { Text: "Send a message" }, Address: { Text: "Main street" }, Phone: { Text: "123" }, Email: { Text: "test@example.com" } },
          items: []
        }
      ],
      products: [], testimonials: []
    }
  }));
  await page.route("**/api/site/ui-resources", route => route.fulfill({ json: { resources: { more: "More", contactFormLabel: "Contact form", namePlaceholder: "Full name", emailPlaceholder: "Email address" } } }));
  await page.route("**/api/captcha", route => route.fulfill({ json: { token: "test-token", question: "2 + 2?" } }));
  await page.route("**/api/auth/me", route => route.fulfill({ status: 401, body: "" }));

  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Latest news" })).toBeAttached();
  await expect(page.getByRole("heading", { name: "CMS news item" })).toBeAttached();
  await expect(page.locator('a[href*="/news/detail/"]')).toHaveAttribute("href", /cms-news-item/);
  await expect(page.getByText("Does the FAQ render?")).toBeAttached();
  await expect(page.getByText("Yes, from Orchard content.")).toBeAttached();
  const faqSummary = page.locator(".faq-item summary").first();
  await faqSummary.scrollIntoViewIfNeeded();
  await faqSummary.focus();
  await expect(faqSummary).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.locator(".faq-item").first()).toHaveJSProperty("open", true);
  await expect(page.getByRole("heading", { name: "Customer stories" })).toBeAttached();
  await expect(page.getByText("A great experience.")).toBeAttached();
  await expect(page.getByRole("heading", { name: "Our numbers" })).toBeAttached();
  await expect(page.getByRole("heading", { name: "Our branches" })).toBeAttached();
  const unnamedButtons = await page.locator("button:visible").evaluateAll(buttons => buttons.filter(button => {
    const element = button as HTMLButtonElement;
    return !((element.getAttribute("aria-label") || "").trim() || (element.innerText || "").trim() || (element.getAttribute("title") || "").trim());
  }).map(button => button.outerHTML.slice(0, 240)));
  expect(unnamedButtons, "visible buttons should expose an accessible name").toEqual([]);

  const contactForm = page.getByRole("form", { name: "Contact form" });
  const nameField = contactForm.getByRole("textbox", { name: "Full name" });
  const emailField = contactForm.getByRole("textbox", { name: "Email address" });
  await page.locator('.home-section-shell[data-section-id="contact"]').scrollIntoViewIfNeeded();
  await nameField.focus();
  await expect(nameField).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(emailField).toBeFocused();
  const focusRing = await emailField.evaluate(element => ({
    style: getComputedStyle(element).outlineStyle,
    width: getComputedStyle(element).outlineWidth
  }));
  expect(focusRing.style).not.toBe("none");
  expect(focusRing.width).not.toBe("0px");

  if (await page.evaluate(() => window.matchMedia("(max-width: 680px)").matches)) {
    await page.getByRole("button", { name: "باز کردن منو" }).click();
  }
  const themeSelect = page.getByRole("combobox", { name: "انتخاب تم رنگی" });
  await expect(themeSelect).toBeVisible();
  await themeSelect.focus();
  await expect(themeSelect).toBeFocused();
  const selectFocus = await themeSelect.evaluate(element => ({
    style: getComputedStyle(element).outlineStyle,
    width: getComputedStyle(element).outlineWidth
  }));
  expect(selectFocus.style).not.toBe("none");
  expect(selectFocus.width).not.toBe("0px");
});
