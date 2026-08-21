import { describe, expect, it } from "vitest";

import { getDictionary, getLocaleDirection, isLocale, localizePath } from "@/i18n";
import { MockContentRepository } from "@/server/content";

const repository = new MockContentRepository();

describe("MockContentRepository", () => {
  it("returns published works in deterministic editorial order", async () => {
    const published = await repository.listWorks("en");

    expect(published.map((work) => work.slug)).toEqual([
      "bueina-nujidat-2024",
      "massif-frankfurt-2025",
      "imagine-frankfurt",
      "fresh-paint-2018",
      "yad-haruzim-4",
      "sirkin-21",
      "armon-hanatziv",
      "ceramic-wall-study-2026",
      "spray-on-mdf-2018",
    ]);
    expect(published.every((work) => work.editorialStatus === "published")).toBe(
      true,
    );
  });

  it("filters published works by medium and featured state", async () => {
    const murals = await repository.listWorks("it", { medium: "mural" });
    const ceramics = await repository.listWorks("it", { medium: "ceramic" });
    const prints = await repository.listWorks("it", { medium: "print" });
    const featured = await repository.listWorks("it", { featured: true });

    expect(murals).toHaveLength(7);
    expect(murals.every((work) => work.medium === "mural")).toBe(true);
    expect(ceramics.map((work) => work.slug)).toEqual([
      "ceramic-wall-study-2026",
    ]);
    expect(prints).toEqual([]);
    expect(featured.every((work) => work.featured)).toBe(true);
  });

  it("localizes nested content before returning it", async () => {
    const work = await repository.getWorkBySlug("he", "yad-haruzim-4");
    const profile = await repository.getProfile("it");
    const products = await repository.listProducts("he");
    const cv = await repository.listCv("it");
    const mediaKit = await repository.listMediaKitAssets("he");

    expect(work?.title).toBe("יד חרוצים 4");
    expect(work?.gallery[0]?.alt).toContain("ציור הקיר");
    expect(work?.credits[0]?.role).toBe("אמן");
    expect(profile.base).toBe("Tel Aviv, Israele");
    expect(products).toHaveLength(4);
    expect(products[0]?.name).toBe("עבודת קיר מקרמיקה");
    expect(cv[0]?.title).toBe("Dal municipio di Parigi ai muri di Gerusalemme");
    expect(mediaKit).toHaveLength(3);
    expect(mediaKit.map((asset) => asset.kind)).toEqual([
      "brandbook",
      "brochure",
      "logo-pack",
    ]);
    expect(mediaKit[0]?.title).toBe("ספר המותג של PESH");
  });

  it("does not expose draft slugs and derives non-wrapping neighbours", async () => {
    await expect(
      repository.getWorkBySlug("en", "paamonim-dove-of-peace"),
    ).resolves.toBeNull();

    await expect(
      repository.getAdjacentWorks("en", "bueina-nujidat-2024"),
    ).resolves.toMatchObject({
      previous: null,
      next: { slug: "massif-frankfurt-2025" },
    });
    await expect(
      repository.getAdjacentWorks("en", "spray-on-mdf-2018"),
    ).resolves.toMatchObject({
      previous: { slug: "ceramic-wall-study-2026" },
      next: null,
    });
    await expect(
      repository.getAdjacentWorks("en", "missing"),
    ).resolves.toEqual({ previous: null, next: null });
  });
});

describe("locale helpers", () => {
  it("recognizes supported locales and Hebrew direction", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("it")).toBe(true);
    expect(isLocale("he")).toBe(true);
    expect(isLocale("de")).toBe(false);
    expect(getLocaleDirection("he")).toBe("rtl");
    expect(getLocaleDirection("it")).toBe("ltr");
  });

  it("preserves route, query and hash when changing locale", () => {
    expect(localizePath("/en/works/imagine?view=full#credits", "he")).toBe(
      "/he/works/imagine?view=full#credits",
    );
    expect(localizePath("/works", "it")).toBe("/it/works");
    expect(localizePath("/", "he")).toBe("/he/");
  });

  it("returns a complete dictionary for each locale", () => {
    expect(getDictionary("en").nav.works).toBe("Works");
    expect(getDictionary("it").shop.demoNotice).toContain("Catalogo demo");
    expect(getDictionary("he").works.filters.ceramic).toBe("קרמיקה");
    expect(getDictionary("en").mediaKit.kinds["logo-pack"]).toBe("Logo pack");
    expect(getDictionary("it").mediaKit.kinds["logo-pack"]).toBe("Pacchetto logo");
    expect(getDictionary("he").mediaKit.kinds["logo-pack"]).toBe("ערכת לוגו");
    expect(getDictionary("en").nav.downloads).toBe("Downloads");
    expect(getDictionary("it").nav.downloads).toBe("Download");
    expect(getDictionary("he").nav.downloads).toBe("הורדות");
  });
});
