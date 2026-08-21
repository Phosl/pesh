import { describe, expect, it } from "vitest";

import { buildRobots } from "@/app/robots";
import { buildSitemap } from "@/app/sitemap";
import { MockContentRepository } from "@/server/content";
import { mediaKitAssets } from "@/content/mock";
import { areMediaKitAssetsPublicationReady } from "@/domain/publication";
import { buildLlmsText } from "@/lib/llms";
import {
  areProductsIndexable,
  buildPageMetadata,
  buildRobotsMetadata,
  getSeoCopy,
  getWorkSeoTitle,
  isProductIndexable,
  isWorkIndexable,
} from "@/lib/seo";
import {
  ARTIST_ENTITY_ID,
  buildHomeStructuredData,
  buildStudioStructuredData,
  buildWorkStructuredData,
  buildWorksStructuredData,
} from "@/lib/structured-data";

const repository = new MockContentRepository();

describe("SEO and GEO contracts", () => {
  it("builds English canonical, Open Graph and Twitter metadata", () => {
    const copy = getSeoCopy("en").works;
    const metadata = buildPageMetadata({
      locale: "en",
      pathname: "/works",
      title: copy.title,
      description: copy.description,
    });

    expect(metadata.title).toEqual({ absolute: copy.title });
    expect(metadata.alternates?.canonical?.toString()).toMatch(/\/en\/works$/u);
    expect(metadata.alternates?.languages).toEqual({
      en: expect.stringMatching(/\/en\/works$/u),
      "x-default": expect.stringMatching(/\/en\/works$/u),
    });
    expect(metadata.openGraph).toMatchObject({
      title: copy.title,
      description: copy.description,
      locale: "en_US",
      alternateLocale: [],
      siteName: "PESH",
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: copy.title,
    });
    expect(JSON.stringify(metadata.twitter)).toContain("Murals");
  });

  it("keeps private previews noindex and allows rich previews only in public mode", () => {
    expect(buildRobotsMetadata(true, false)).toMatchObject({
      index: false,
      follow: false,
      noarchive: true,
    });
    expect(buildRobotsMetadata(true, true)).toMatchObject({
      index: true,
      follow: true,
      googleBot: {
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    });
    expect(buildRobotsMetadata(false, true)).toMatchObject({
      index: false,
      follow: true,
    });
  });

  it("separates AI search access from known training crawlers", () => {
    expect(buildRobots(false)).toEqual({
      rules: { userAgent: "*", disallow: "/" },
    });

    const publicRules = buildRobots(true).rules;
    expect(publicRules).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ userAgent: "*", allow: "/" }),
        expect.objectContaining({
          userAgent: expect.arrayContaining([
            "OAI-SearchBot",
            "Claude-SearchBot",
            "PerplexityBot",
          ]),
          allow: "/",
        }),
        expect.objectContaining({
          userAgent: expect.arrayContaining(["GPTBot", "ClaudeBot"]),
          disallow: "/",
        }),
      ]),
    );
  });

  it("indexes only fully verified works and approved products", async () => {
    const works = await repository.listWorks("en");
    const products = await repository.listProducts("en");
    const imagine = works.find((work) => work.slug === "imagine-frankfurt");
    const product = products[0];

    expect(imagine).toBeDefined();
    expect(product).toBeDefined();
    expect(works.every((work) => !isWorkIndexable(work))).toBe(true);
    expect(products.every((item) => !isProductIndexable(item))).toBe(true);
    expect(areProductsIndexable(products)).toBe(false);

    if (!imagine || !product) throw new Error("fixture records missing");

    const approvedWork = {
      ...imagine,
      gallery: imagine.gallery.map((image) => ({
        ...image,
        rightsStatus: "approved" as const,
      })),
    };
    const approvedProduct = {
      ...product,
      demo: false,
      priceStatus: "approved" as const,
      availability: "available" as const,
      media: { ...product.media, rightsStatus: "approved" as const },
    };

    expect(isWorkIndexable(approvedWork)).toBe(true);
    expect(isProductIndexable(approvedProduct)).toBe(true);
  });

  it("keeps download pages blocked until every localized asset is approved", async () => {
    const assets = await repository.listMediaKitAssets("en");
    expect(areMediaKitAssetsPublicationReady(assets)).toBe(false);

    const approved = mediaKitAssets.map((asset) => ({
      ...asset,
      approvalStatus: "approved" as const,
      byteSize: 1024,
      sha256: "a".repeat(64),
    }));
    expect(areMediaKitAssetsPublicationReady(approved)).toBe(true);
  });

  it("shares one artist entity and exposes only publication-ready artwork", async () => {
    const [profile, works] = await Promise.all([
      repository.getProfile("en"),
      repository.listWorks("en"),
    ]);
    const imagine = works.find((work) => work.slug === "imagine-frankfurt");
    const sirkin = works.find((work) => work.slug === "sirkin-21");

    expect(imagine).toBeDefined();
    expect(sirkin).toBeDefined();
    if (!imagine || !sirkin) throw new Error("fixture records missing");

    const home = buildHomeStructuredData(profile, "en", "PESH", profile.biography);
    const studio = buildStudioStructuredData(
      profile,
      "en",
      "PESH Studio",
      profile.biography,
    );
    const approvedWork = {
      ...imagine,
      gallery: imagine.gallery.map((image) => ({
        ...image,
        src: "/media/works/imagine-frankfurt.jpg",
        rightsStatus: "approved" as const,
      })),
    };
    const artwork = buildWorkStructuredData(
      approvedWork,
      profile,
      "en",
      "Works",
    );
    const currentCollection = buildWorksStructuredData(
      works,
      "en",
      "Works",
      "Selected works",
    );

    expect(buildWorkStructuredData(sirkin, profile, "en", "Works")).toBeNull();
    expect(buildWorkStructuredData(imagine, profile, "en", "Works")).toBeNull();
    expect(JSON.stringify(home)).toContain(ARTIST_ENTITY_ID);
    expect(JSON.stringify(studio)).toContain(ARTIST_ENTITY_ID);
    const homeGraph = home["@graph"] as readonly Record<string, unknown>[];
    const website = homeGraph.find((entry) => entry["@type"] === "WebSite");
    expect(website?.inLanguage).toEqual(["en"]);
    expect(website?.url).toMatch(/\/en$/u);
    expect(currentCollection).toMatchObject({
      mainEntity: { numberOfItems: 0, itemListElement: [] },
    });
    expect(artwork).not.toBeNull();
    expect(JSON.stringify(artwork)).toContain(ARTIST_ENTITY_ID);
    expect(JSON.stringify(artwork)).not.toContain("/media/preview/");

    const graph = artwork?.["@graph"] as readonly Record<string, unknown>[];
    const visualArtwork = graph.find((entry) => entry["@type"] === "VisualArtwork");
    expect(visualArtwork).toMatchObject({
      dateCreated: "2021",
      artform: "Mural",
      creator: { "@id": ARTIST_ENTITY_ID },
      locationCreated: { "@type": "Place" },
    });
  });

  it("generates llms.txt from the same publication-ready records", async () => {
    const [profile, works] = await Promise.all([
      repository.getProfile("en"),
      repository.listWorks("en"),
    ]);
    const text = buildLlmsText(profile, works);

    expect(text).toContain("# PESH");
    expect(text).toContain("No work records are cleared");
    expect(text).not.toContain("Imagine");
    expect(text).not.toContain("Yad Haruzim 4");
    expect(text).not.toContain("Ceramic Wall Study");
    expect(text).not.toContain("Italian home");
    expect(text).not.toContain("Hebrew home");

    const imagine = works.find((work) => work.slug === "imagine-frankfurt");
    if (!imagine) throw new Error("fixture record missing");
    const approvedWork = {
      ...imagine,
      gallery: imagine.gallery.map((image) => ({
        ...image,
        rightsStatus: "approved" as const,
      })),
    };
    const approvedText = buildLlmsText(profile, [approvedWork]);
    expect(approvedText).toContain("Imagine");
    expect(approvedText).toContain("Murals Art Frankfurt");
  });

  it("keeps preview sitemaps empty and public sitemaps limited to cleared pages", async () => {
    await expect(buildSitemap(false)).resolves.toEqual([]);

    const publicSitemap = await buildSitemap(true);
    expect(publicSitemap).toHaveLength(3);
    expect(publicSitemap.every((entry) => !entry.url.includes("/shop"))).toBe(true);
    expect(publicSitemap.every((entry) => !entry.url.includes("/commissions"))).toBe(true);
    expect(publicSitemap.every((entry) => !entry.url.includes("/works/imagine"))).toBe(true);
    expect(publicSitemap.every((entry) => !entry.url.includes("/it"))).toBe(true);
    expect(publicSitemap.every((entry) => !entry.url.includes("/he"))).toBe(true);
    expect(publicSitemap[0]?.alternates?.languages).toEqual({
      en: expect.any(String),
      "x-default": expect.any(String),
    });
  });

  it("writes concise English work titles", async () => {
    const work = (await repository.listWorks("en"))[0];
    expect(work).toBeDefined();
    if (!work) throw new Error("fixture record missing");
    expect(getWorkSeoTitle("en", work)).toMatch(/ by PESH$/u);
  });
});
