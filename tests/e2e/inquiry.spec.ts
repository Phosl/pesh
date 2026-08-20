import { expect, test } from "@playwright/test";

import { INQUIRY_STORAGE_KEY, waitForInquiryReady } from "./helpers";

async function fillValidCommission(page: import("@playwright/test").Page) {
  await page.getByLabel("Name", { exact: true }).fill("Ada Example");
  await page.getByLabel("Email", { exact: true }).fill("ada@example.test");
  await page.getByLabel("Project or space type", { exact: true }).fill("Public courtyard");
  await page.getByLabel("Location", { exact: true }).fill("Rome");
  await page.getByLabel("Tell us more", { exact: true }).fill("A shaded wall facing the garden.");
}

test.describe("request and local draft flow", () => {
  test("prefills a product request from the shop CTA", async ({ page }) => {
    await page.goto("/en/shop");

    const product = page.locator("main article").filter({
      has: page.getByRole("heading", { level: 2, name: "Ceramic Wall Study" }),
    });
    await product.getByRole("link", { name: "Request this work" }).click();

    await expect(page).toHaveURL(
      /\/en\/commissions\?product=product-demo-ceramic-wall-study$/,
    );
    await waitForInquiryReady(page);
    await expect(page.getByLabel("Request an available work")).toBeChecked();
    await expect(page.getByLabel("Product or edition", { exact: true })).toHaveValue(
      "product-demo-ceramic-wall-study",
    );
  });

  test("saves, restores, and clears the versioned local draft", async ({ page }) => {
    await page.goto("/en/commissions");
    await waitForInquiryReady(page);
    await fillValidCommission(page);

    await page.getByRole("button", { name: "Save draft on this device" }).click();
    await expect(
      page.getByText("Draft saved on this device. Nothing has been sent.", { exact: true }),
    ).toBeVisible();

    const serialized = await page.evaluate(
      (storageKey) => window.localStorage.getItem(storageKey),
      INQUIRY_STORAGE_KEY,
    );
    expect(serialized).not.toBeNull();
    expect(JSON.parse(serialized as string)).toMatchObject({
      version: 1,
      draft: {
        kind: "commission",
        contact: { name: "Ada Example", email: "ada@example.test" },
        projectType: "Public courtyard",
        location: "Rome",
        message: "A shaded wall facing the garden.",
      },
    });

    await page.reload();
    await waitForInquiryReady(page);
    await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Ada Example");
    await expect(page.getByLabel("Email", { exact: true })).toHaveValue(
      "ada@example.test",
    );
    await expect(page.getByLabel("Location", { exact: true })).toHaveValue("Rome");
    await expect(
      page.getByText("Your saved draft has been restored.", { exact: true }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Clear draft" }).click();
    await expect(
      page.getByText("Draft cleared from this device.", { exact: true }),
    ).toBeVisible();
    await expect(page.getByLabel("Name", { exact: true })).toHaveValue("");
    await expect
      .poll(() =>
        page.evaluate(
          (storageKey) => window.localStorage.getItem(storageKey),
          INQUIRY_STORAGE_KEY,
        ),
      )
      .toBeNull();
  });

  test("keeps the form usable when browser storage is unavailable", async ({ page }) => {
    await page.addInitScript(() => {
      const unavailable = () => {
        throw new DOMException("Storage disabled for test", "SecurityError");
      };

      Object.defineProperties(Storage.prototype, {
        getItem: { configurable: true, value: unavailable },
        setItem: { configurable: true, value: unavailable },
        removeItem: { configurable: true, value: unavailable },
      });
    });
    await page.goto("/en/commissions");
    await waitForInquiryReady(page);

    await expect(
      page.getByText(
        "Browser storage is unavailable. You can still work on the form, but the draft may disappear when you leave.",
        { exact: true },
      ),
    ).toBeVisible();
    await fillValidCommission(page);
    await page.getByRole("button", { name: "Save draft on this device" }).click();
    await expect(
      page.getByText(
        "Draft kept temporarily for this visit. Browser storage is unavailable and nothing has been sent.",
        { exact: true },
      ),
    ).toBeVisible();
  });
});
