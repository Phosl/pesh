import { expect, test } from "@playwright/test";

test.describe("English downloads", () => {
  test("exposes review-only draft downloads", async ({ page }) => {
    await page.goto("/en/downloads");

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(
      page.getByRole("heading", { level: 1, name: "Brand and press downloads" }),
    ).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/u,
    );
    const cards = page.locator("main article");
    await expect(cards).toHaveCount(3);
    await expect(cards.getByText("Draft", { exact: true })).toHaveCount(3);

    const links = page.locator("main a[download]");
    await expect(links).toHaveCount(3);
    await expect(links.nth(0)).toHaveAttribute(
      "href",
      "/downloads/pesh/pesh-brandbook-v1-2026-08.pdf",
    );
    await expect(links.nth(1)).toHaveAttribute(
      "href",
      "/downloads/pesh/pesh-brochure-en-v1-2026-08.pdf",
    );
    await expect(links.nth(2)).toHaveAttribute(
      "href",
      "/downloads/pesh/pesh-logo-pack-v1-2026-08.zip",
    );
  });

  test("navigation and Studio/footer links preserve the downloads route", async ({ page }) => {
    await page.goto("/en/studio");
    await page.getByRole("link", { name: "Open downloads" }).click();
    await expect(page).toHaveURL(/\/en\/downloads$/u);
    await expect(
      page.getByRole("navigation", { name: "Primary navigation" })
        .getByRole("link", { name: "Downloads", exact: true }),
    ).toHaveAttribute("aria-current", "page");

    await page.locator("footer").scrollIntoViewIfNeeded();
    await expect(page.locator('footer a[href="/en/downloads"]')).toBeVisible();
  });

  test("keeps the legacy media-kit URL as a permanent redirect", async ({ request }) => {
    const [englishLegacy, italianDownloads, hebrewLegacy] = await Promise.all([
      request.get("/en/media-kit", { maxRedirects: 0 }),
      request.get("/it/downloads", { maxRedirects: 0 }),
      request.get("/he/media-kit", { maxRedirects: 0 }),
    ]);

    expect(englishLegacy.status()).toBe(308);
    expect(englishLegacy.headers().location).toBe("/en/downloads");
    expect(italianDownloads.status()).toBe(308);
    expect(italianDownloads.headers().location).toBe("/en/downloads");
    expect(hebrewLegacy.status()).toBe(308);
    expect(hebrewLegacy.headers().location).toBe("/en/downloads");
  });

  test("serves versioned files with download headers and a real missing-file 404", async ({
    request,
  }) => {
    const [brandbook, logoPack, missing] = await Promise.all([
      request.get("/downloads/pesh/pesh-brandbook-v1-2026-08.pdf"),
      request.get("/downloads/pesh/pesh-logo-pack-v1-2026-08.zip"),
      request.get("/downloads/pesh/not-a-pesh-file.pdf"),
    ]);

    expect(brandbook.status()).toBe(200);
    expect(brandbook.headers()["content-type"]).toContain("application/pdf");
    expect(logoPack.status()).toBe(200);
    expect(logoPack.headers()["content-type"]).toContain("application/zip");

    for (const response of [brandbook, logoPack]) {
      expect(response.headers()["content-disposition"]).toBe("attachment");
      expect(response.headers()["cache-control"]).toContain("max-age=31536000");
      expect(response.headers()["cache-control"]).toContain("immutable");
      expect(response.headers()["x-content-type-options"]).toBe("nosniff");
      expect(response.headers()["x-robots-tag"]).toContain("noindex");
    }

    expect(missing.status()).toBe(404);
  });
});
