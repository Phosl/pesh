import { describe, expect, it } from "vitest";

import {
  brandAssets,
  cvEntries,
  media,
  mediaKitAssets,
  mediaKitSourceMedia,
  products,
  sources,
  works,
} from "@/content/mock";
import type { LocalizedText } from "@/domain/content";
import { expectedMediaKitExtension, mediaKitAssetHref } from "@/domain/publication";
import { contentLocales } from "@/i18n";

function expectCompleteTranslation(value: LocalizedText): void {
  for (const locale of contentLocales) {
    expect(value[locale].trim(), `missing ${locale} translation`).not.toBe("");
  }
}

function expectUnique(values: readonly string[]): void {
  expect(new Set(values).size).toBe(values.length);
}

describe("mock content integrity", () => {
  it("keeps stable, unique work identifiers and all documented seed records", () => {
    expectUnique(works.map((work) => work.id));
    expectUnique(works.map((work) => work.slug));
    expect(works.filter((work) => work.editorialStatus === "published")).toHaveLength(
      9,
    );

    const slugs = new Set(works.map((work) => work.slug));
    expect(slugs.size).toBe(11);
    expect(slugs).toEqual(
      new Set([
        "bueina-nujidat-2024",
        "massif-frankfurt-2025",
        "fresh-paint-2018",
        "yad-haruzim-4",
        "sirkin-21",
        "armon-hanatziv",
        "imagine-frankfurt",
        "paamonim-dove-of-peace",
        "rahat-shapes-and-colors",
        "ceramic-wall-study-2026",
        "spray-on-mdf-2018",
      ]),
    );

    for (const work of works) {
      expect(work.id).toMatch(/^work-[a-z0-9-]+$/u);
      expect(work.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
      expectCompleteTranslation(work.title);
      expectCompleteTranslation(work.summary);
      expectCompleteTranslation(work.description);
      expectCompleteTranslation(work.location);
      expectCompleteTranslation(work.technique);
      expect(work.palette.length).toBeGreaterThanOrEqual(2);
      expect(work.palette.length).toBeLessThanOrEqual(3);
      expect(work.credits.length).toBeGreaterThan(0);
      expect(work.sources.length).toBeGreaterThan(0);

      if (work.editorialStatus === "published") {
        expect(work.gallery.length).toBeGreaterThan(0);
      }
    }
  });

  it("keeps media explicit, local and blocked from public release", () => {
    const assets = Object.values(media);

    expectUnique(assets.map((asset) => asset.id));

    for (const asset of assets) {
      expect(asset.src).toMatch(/^\/media\/preview\/[a-z0-9-]+\.jpg$/u);
      expect(asset.width).toBeGreaterThan(0);
      expect(asset.height).toBeGreaterThan(0);
      expect(asset.credit.trim()).not.toBe("");
      expect(asset.sourceUrl).toMatch(/^https:\/\//u);
      expect(asset.rightsStatus).toBe("preview-only");
      expect(asset.focalPoint.x).toBeGreaterThanOrEqual(0);
      expect(asset.focalPoint.x).toBeLessThanOrEqual(1);
      expect(asset.focalPoint.y).toBeGreaterThanOrEqual(0);
      expect(asset.focalPoint.y).toBeLessThanOrEqual(1);
      expectCompleteTranslation(asset.alt);
      expectCompleteTranslation(asset.caption);
    }
  });

  it("exposes four EUR demo products linked to real fixture records", () => {
    const workIds = new Set(works.map((work) => work.id));

    expect(products).toHaveLength(4);
    expectUnique(products.map((product) => product.id));
    expectUnique(products.map((product) => product.slug));

    for (const product of products) {
      expect(workIds.has(product.workId)).toBe(true);
      expect(product.currency).toBe("EUR");
      expect(product.priceCents).toBeGreaterThan(0);
      expect(product.priceStatus).toBe("preview");
      expect(product.availability).toBe("preview");
      expect(product.demo).toBe(true);
      expectCompleteTranslation(product.name);
      expectCompleteTranslation(product.description);
      expectCompleteTranslation(product.edition);
    }
  });

  it("keeps the media kit typed, versioned and draft-only", () => {
    const sourceIds = new Set([
      ...Object.values(media).map((asset) => asset.id),
      ...brandAssets.map((asset) => asset.id),
      ...mediaKitSourceMedia.map((asset) => asset.id),
    ]);

    expect(mediaKitAssets).toHaveLength(7);
    expectUnique(mediaKitAssets.map((asset) => asset.id));
    expectUnique(mediaKitAssets.map((asset) => asset.fileName));
    expectUnique(mediaKitAssets.map((asset) => asset.href));

    for (const asset of mediaKitAssets) {
      expect(asset.approvalStatus).toBe("draft");
      expect(asset.revision).toMatch(/^\d+\.\d+$/u);
      expect(asset.fileName).toMatch(/-v\d+-\d{4}-\d{2}\.(?:pdf|zip|mp4)$/u);
      expect(asset.href).toBe(mediaKitAssetHref(asset));
      expect(asset.byteSize).toBeGreaterThan(0);
      expect(asset.sha256).toMatch(/^[a-f0-9]{64}$/u);
      expect(asset.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
      expectCompleteTranslation(asset.title);
      expectCompleteTranslation(asset.description);
      expect(asset.sourceMediaIds.length).toBeGreaterThan(0);
      expect(
        asset.sourceMediaIds.every((sourceId) => sourceIds.has(sourceId)),
      ).toBe(true);

      const extension = expectedMediaKitExtension(asset.mimeType);
      expect(asset.fileName.endsWith(extension)).toBe(true);

      if (asset.mimeType === "video/mp4") {
        expect(asset.videoPreview).toMatchObject({
          posterByteSize: 367_187,
          posterMimeType: "image/jpeg",
          width: 1080,
          height: 1920,
          durationSeconds: 15,
        });
      }
    }

    expect(mediaKitSourceMedia).toHaveLength(4);
    expectUnique(mediaKitSourceMedia.map((asset) => asset.id));
    expect(mediaKitSourceMedia.every((asset) => asset.rightsStatus === "preview-only"))
      .toBe(true);
  });

  it("records the historical wordmark separately from downloadable files", () => {
    expect(brandAssets).toEqual([
      expect.objectContaining({
        id: "brand-source-pesh-cargo-wordmark-902x563",
        width: 902,
        height: 563,
        approvalStatus: "draft",
      }),
    ]);
    expect(brandAssets[0]?.src).toBe(
      "brand/pesh-logo-pack-v1-2026-08/reference/pesh-cargo-source-902x563.png",
    );
    expect(brandAssets[0]?.sourceUrl).toMatch(/^https:\/\/freight\.cargo\.site\//u);
    expect(
      mediaKitAssets.every((asset) => asset.sourceMediaIds.length > 0),
    ).toBe(true);
  });

  it("keeps provenance, profile and CV translations complete", () => {
    const sourceRecords = Object.values(sources);

    expectUnique(sourceRecords.map((source) => source.id));
    for (const source of sourceRecords) {
      expect(source.url).toMatch(/^https:\/\//u);
      expect(source.publisher.trim()).not.toBe("");
      expect(source.accessedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
    }

    expectUnique(cvEntries.map((entry) => entry.id));
    for (const entry of cvEntries) {
      expectCompleteTranslation(entry.title);
      expectCompleteTranslation(entry.location);
      expect(sourceRecords).toContain(entry.source);
    }
  });
});
