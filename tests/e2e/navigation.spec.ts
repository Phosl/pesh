import { expect, test } from "@playwright/test";

test.describe("localized portfolio navigation", () => {
  test("redirects the root route to the English home", async ({ page }) => {
    const response = await page.goto("/");

    expect(response?.ok()).toBe(true);
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });

  test("renders the English editorial home and its primary actions", async ({ page }) => {
    await page.goto("/en");

    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toContainText("PESH");
    await expect(heading).toContainText("Murals, ceramics and prints by Lior Bentov.");
    await expect(page.getByRole("heading", { name: "Selected works" })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Commission a work", exact: true }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Available works", exact: true }).first(),
    ).toBeVisible();
    await expect(page.locator("main article").first()).toBeVisible();
  });

  test("keeps the current work route while switching to Hebrew RTL", async ({ page }) => {
    await page.goto("/en/works/sirkin-21");

    await page.getByRole("link", { name: "HE", exact: true }).click();

    await expect(page).toHaveURL(/\/he\/works\/sirkin-21$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "he");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1, name: "סירקין 21" })).toBeVisible();
  });

  test("updates the language href after a client filter and preserves its hash", async ({ page }) => {
    await page.goto("/en/works");

    const filters = page.getByRole("navigation", {
      name: "Works in public and private space",
    });
    await filters.getByRole("link", { name: "Ceramics", exact: true }).click();

    await expect(page).toHaveURL(/\/en\/works\?medium=ceramic$/);

    const hebrew = page.getByRole("link", { name: "HE", exact: true });
    await expect(hebrew).toHaveAttribute("href", "/he/works?medium=ceramic");

    await page.evaluate(() => {
      window.location.hash = "main-content";
    });
    await expect(hebrew).toHaveAttribute(
      "href",
      "/he/works?medium=ceramic#main-content",
    );
    await hebrew.click();

    await expect(page).toHaveURL(/\/he\/works\?medium=ceramic#main-content$/);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test("filters the archive and opens a stable work deep-link", async ({ page }) => {
    await page.goto("/en/works");

    const filters = page.getByRole("navigation", {
      name: "Works in public and private space",
    });
    await filters.getByRole("link", { name: "Murals", exact: true }).click();

    await expect(page).toHaveURL(/\/en\/works\?medium=mural$/);
    await expect(
      filters.getByRole("link", { name: "Murals", exact: true }),
    ).toHaveAttribute("aria-current", "page");
    await expect(page.locator("main article")).toHaveCount(7);
    await expect(
      page.getByRole("heading", { level: 2, name: "Ceramic Wall Study" }),
    ).toHaveCount(0);

    const yadHaruzimCard = page.locator("main article").filter({
      has: page.getByRole("heading", { level: 2, name: "Yad Haruzim 4" }),
    });
    await yadHaruzimCard.getByRole("link").click();

    await expect(page).toHaveURL(/\/en\/works\/yad-haruzim-4$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Yad Haruzim 4" }),
    ).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Project navigation" })).toBeVisible();
  });

  test("returns real localized and global 404 responses", async ({ page }) => {
    const localizedResponse = await page.goto("/en/works/not-a-pesh-work");

    expect(localizedResponse?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
    await expect(page.getByRole("link", { name: "View all works" })).toHaveAttribute(
      "href",
      "/en/works",
    );

    const globalResponse = await page.goto("/not-a-pesh-route/also-missing");

    expect(globalResponse?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
    await expect(
      page.getByText(
        "This page may have moved or may not be part of the current preview.",
        { exact: true },
      ),
    ).toBeVisible();
  });
});
