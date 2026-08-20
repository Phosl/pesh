import { expect, test } from "@playwright/test";

import { waitForHeroDecision } from "./helpers";

test.describe("progressive hero motion", () => {
  test("uses the Still poster when reduced motion is requested", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en");
    await waitForHeroDecision(page);

    const hero = page.locator("[data-hero-motion]");
    await expect(hero).toHaveAttribute("data-hero-motion", "still");
    await expect(hero).toHaveAttribute("data-hero-render", "poster");
    await expect(hero.locator("canvas")).toHaveCSS("opacity", "0");
  });

  test("falls back to the poster when WebGL is unavailable", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
        configurable: true,
        value: () => null,
      });
    });
    await page.goto("/en");
    await waitForHeroDecision(page);

    const hero = page.locator("[data-hero-motion]");
    await expect(hero).toHaveAttribute("data-hero-motion", "still");
    await expect(hero).toHaveAttribute("data-hero-render", "poster");
    await expect(hero.locator("canvas")).toBeAttached();
  });
});
