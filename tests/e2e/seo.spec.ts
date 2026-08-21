import { expect, test } from "@playwright/test";

test.describe("SEO and GEO output", () => {
  test("returns a permanent default-locale redirect", async ({ request }) => {
    const response = await request.get("/?utm_source=preview", { maxRedirects: 0 });

    expect(response.status()).toBe(308);
    expect(response.headers().location).toBe("/en?utm_source=preview");
  });

  test("renders English metadata and a stable profile entity", async ({ page }) => {
    await page.goto("/en/studio");

    await expect(page).toHaveTitle("Lior Bentov (PESH) — Artist & Studio");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /Lior Bentov/u,
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/u,
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
      "content",
      "en_US",
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /\/en\/studio$/u,
    );

    const alternates = page.locator('link[rel="alternate"][hreflang]');
    await expect(alternates).toHaveCount(2);
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute(
      "href",
      /\/en\/studio$/u,
    );
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute(
      "href",
      /\/en\/studio$/u,
    );
    await expect(page.locator('link[hreflang="it"]')).toHaveCount(0);
    await expect(page.locator('link[hreflang="he"]')).toHaveCount(0);

    const graph = await page
      .locator('script[type="application/ld+json"]')
      .first()
      .evaluate((element) => JSON.parse(element.textContent ?? "{}"));
    const entities = graph["@graph"] as Array<Record<string, unknown>>;
    const person = entities.find((entity) => entity["@type"] === "Person");
    const profile = entities.find((entity) => entity["@type"] === "ProfilePage");

    expect(person?.["@id"]).toMatch(/\/#artist$/u);
    expect(profile?.mainEntity).toEqual({ "@id": person?.["@id"] });
  });

  test("withholds artwork schema until facts and image rights are cleared", async ({ page }) => {
    await page.goto("/en/works/sirkin-21");
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);

    await page.goto("/en/works/imagine-frankfurt");
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
  });

  test("keeps the English wordmark inside a mobile viewport without locale controls", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en");

    const wordmark = page.locator("[data-wordmark]");
    const box = await wordmark.boundingBox();
    expect(box).not.toBeNull();
    expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
    expect((box?.x ?? 0) + (box?.width ?? 361)).toBeLessThanOrEqual(360);

    await expect(page.getByRole("link", { name: "IT", exact: true })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "HE", exact: true })).toHaveCount(0);
  });

  test("keeps private crawler surfaces closed and excludes restricted works", async ({ request }) => {
    const [robots, sitemap, llms, socialCard] = await Promise.all([
      request.get("/robots.txt"),
      request.get("/sitemap.xml"),
      request.get("/llms.txt"),
      request.get("/social-card"),
    ]);

    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain("Disallow: /");

    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).not.toContain("<url>");

    expect(llms.status()).toBe(200);
    expect(llms.headers()["content-type"]).toContain("text/plain");
    const llmsText = await llms.text();
    expect(llmsText).toContain("No work records are cleared");
    expect(llmsText).not.toContain("Italian home");
    expect(llmsText).not.toContain("Hebrew home");
    expect(llmsText).not.toContain("Imagine");
    expect(llmsText).not.toContain("Sirkin 21");

    expect(socialCard.status()).toBe(200);
    expect(socialCard.headers()["content-type"]).toContain("image/png");
  });
});
