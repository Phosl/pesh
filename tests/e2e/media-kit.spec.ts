import { expect, test } from "@playwright/test";

const localizedRoutes = [
  {
    locale: "en",
    direction: "ltr",
    heading: "Brand and press downloads",
    badge: "Draft",
    brochure: "pesh-brochure-en-v1-2026-08.pdf",
  },
  {
    locale: "it",
    direction: "ltr",
    heading: "Download per stampa e partner",
    badge: "Bozza",
    brochure: "pesh-brochure-it-v1-2026-08.pdf",
  },
  {
    locale: "he",
    direction: "rtl",
    heading: "הורדות לעיתונות ולשותפים",
    badge: "טיוטה",
    brochure: "pesh-brochure-he-v1-2026-08.pdf",
  },
] as const;

test.describe("localized downloads", () => {
  for (const route of localizedRoutes) {
    test(`${route.locale} exposes review-only draft downloads`, async ({ page }) => {
      await page.goto(`/${route.locale}/downloads`);

      await expect(page.locator("html")).toHaveAttribute("dir", route.direction);
      await expect(
        page.getByRole("heading", { level: 1, name: route.heading }),
      ).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        /noindex/u,
      );
      const cards = page.locator("main article");
      await expect(cards).toHaveCount(3);
      await expect(cards.getByText(route.badge, { exact: true })).toHaveCount(3);

      const links = page.locator("main a[download]");
      await expect(links).toHaveCount(3);
      await expect(links.nth(0)).toHaveAttribute(
        "href",
        "/downloads/pesh/pesh-brandbook-v1-2026-08.pdf",
      );
      await expect(links.nth(1)).toHaveAttribute(
        "href",
        `/downloads/pesh/${route.brochure}`,
      );
      await expect(links.nth(2)).toHaveAttribute(
        "href",
        "/downloads/pesh/pesh-logo-pack-v1-2026-08.zip",
      );
    });
  }

  test("navigation, language switch and Studio/footer links preserve the downloads route", async ({ page }) => {
    await page.goto("/en/studio");
    await page.getByRole("link", { name: "Open downloads" }).click();
    await expect(page).toHaveURL(/\/en\/downloads$/u);
    await expect(
      page.getByRole("navigation", { name: "Primary navigation" })
        .getByRole("link", { name: "Downloads", exact: true }),
    ).toHaveAttribute("aria-current", "page");

    await page.getByRole("link", { name: "HE", exact: true }).click();
    await expect(page).toHaveURL(/\/he\/downloads$/u);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    await page.locator("footer").scrollIntoViewIfNeeded();
    await expect(page.locator('footer a[href="/he/downloads"]')).toBeVisible();
  });

  test("keeps the legacy media-kit URL as a permanent redirect", async ({ request }) => {
    const response = await request.get("/it/media-kit", { maxRedirects: 0 });

    expect(response.status()).toBe(308);
    expect(response.headers().location).toBe("/it/downloads");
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
