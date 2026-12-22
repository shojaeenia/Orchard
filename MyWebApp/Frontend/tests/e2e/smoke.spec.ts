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
