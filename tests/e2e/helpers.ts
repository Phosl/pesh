import { expect, type Page } from "@playwright/test";

export const INQUIRY_STORAGE_KEY = "pesh:v1:inquiry-drafts";

export async function waitForInquiryReady(page: Page): Promise<void> {
  const form = page.locator("form");

  await expect(form).toBeVisible();
  await form.evaluate(
    () =>
      new Promise<void>((resolve) => {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => resolve());
        });
      }),
  );
  await expect(page.getByLabel("Name", { exact: true })).toBeEditable();
}

export async function waitForHeroDecision(page: Page): Promise<void> {
  const hero = page.locator("[data-hero-motion]");

  await expect(hero).toBeAttached();
  await hero.evaluate(
    () =>
      new Promise<void>((resolve) => {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => resolve());
        });
      }),
  );
}
