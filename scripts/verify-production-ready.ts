import { createHash } from "node:crypto";
import { readFile, readdir, stat } from "node:fs/promises";
import { isIP } from "node:net";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import nextEnv from "@next/env";

import {
  brandAssets,
  cvEntries,
  media,
  mediaKitAssets,
  mediaKitSourceMedia,
  products,
  works,
} from "../src/content/mock/index";
import type {
  BrandAssetRecord,
  CvEntry,
  MediaAsset,
  MediaKitAssetRecord,
  MediaKitSourceRecord,
  ProductRecord,
  WorkRecord,
} from "../src/domain/content";
import {
  canExposeDraftMediaKitAssets,
  expectedMediaKitExtension,
  isProductPublicationReady,
  isWorkPublicationReady,
  mediaKitAssetHref,
} from "../src/domain/publication";
import { isInquiryDeliveryLive } from "../src/features/inquiry/status";

const { loadEnvConfig } = nextEnv;

type MediaKitCoverageAsset = Pick<MediaKitAssetRecord, "kind" | "language">;

const requiredMediaKitSlots = [
  "brandbook:multi",
  "logo-pack:multi",
  "video:multi",
  "instagram-kit:multi",
  "brochure:en",
  "brochure:it",
  "brochure:he",
] as const;

function mediaKitSlot(asset: MediaKitCoverageAsset): string {
  return `${asset.kind}:${asset.language}`;
}

export function getMediaKitCoverageBlockers(
  assets: readonly MediaKitCoverageAsset[],
): readonly string[] {
  const requiredSlots = new Set<string>(requiredMediaKitSlots);
  const counts = new Map<string, number>();
  const coverageBlockers: string[] = [];

  for (const asset of assets) {
    const slot = mediaKitSlot(asset);
    counts.set(slot, (counts.get(slot) ?? 0) + 1);
  }

  for (const slot of requiredMediaKitSlots) {
    const count = counts.get(slot) ?? 0;
    if (count === 0) coverageBlockers.push(`media kit is missing required asset ${slot}`);
    if (count > 1) coverageBlockers.push(`media kit has duplicate required asset ${slot}`);
  }

  for (const slot of counts.keys()) {
    if (!requiredSlots.has(slot)) {
      coverageBlockers.push(`media kit has unexpected asset ${slot}`);
    }
  }

  return coverageBlockers;
}

const isDirectExecution =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
loadEnvConfig(process.cwd());

const isPublic = process.env.NEXT_PUBLIC_SITE_VISIBILITY === "public";
const isProductionDeployment = process.env.VERCEL_ENV === "production";
const allowDraftMediaKitAssets = canExposeDraftMediaKitAssets(
  process.env.VERCEL_ENV,
  process.env.NEXT_PUBLIC_SITE_VISIBILITY,
);

if (!isProductionDeployment) {
  console.log("Release guard: local/preview mode; production-only checks skipped.");
  process.exit(0);
}

const blockers: string[] = [];
const contentMedia: readonly MediaAsset[] = Object.values(media);
const mediaById = new Map(contentMedia.map((asset) => [asset.id, asset]));
const contentBrandAssets: readonly BrandAssetRecord[] = brandAssets;
const brandAssetById = new Map(
  contentBrandAssets.map((asset) => [asset.id, asset]),
);
const contentSourceMedia: readonly MediaKitSourceRecord[] = mediaKitSourceMedia;
const sourceMediaById = new Map(
  contentSourceMedia.map((asset) => [asset.id, asset]),
);
const contentMediaKitAssets: readonly MediaKitAssetRecord[] = mediaKitAssets;

blockers.push(...getMediaKitCoverageBlockers(contentMediaKitAssets));

function hasExpectedSignature(
  asset: MediaKitAssetRecord,
  contents: Uint8Array,
): boolean {
  if (asset.mimeType === "application/pdf") {
    return Buffer.from(contents.subarray(0, 5)).toString("ascii") === "%PDF-";
  }

  if (asset.mimeType === "video/mp4") {
    return Buffer.from(contents.subarray(4, 8)).toString("ascii") === "ftyp";
  }

  return contents[0] === 0x50 && contents[1] === 0x4b;
}

for (const asset of contentMediaKitAssets) {
  const label = `media kit asset ${asset.id}`;
  const extension = expectedMediaKitExtension(asset.mimeType);
  const isVersioned = /-v\d+(?:-\d{4}-\d{2})?\.(?:pdf|zip|mp4)$/u.test(
    asset.fileName,
  );

  if (!allowDraftMediaKitAssets && asset.approvalStatus !== "approved") {
    blockers.push(`${label} remains draft`);
  }
  if (asset.byteSize <= 0) blockers.push(`${label} has no approved byte size`);
  if (!/^[a-f0-9]{64}$/u.test(asset.sha256)) {
    blockers.push(`${label} has no valid SHA-256`);
  }
  if (!/^\d+\.\d+$/u.test(asset.revision) || !isVersioned) {
    blockers.push(`${label} does not use a versioned revision and filename`);
  }
  if (
    !asset.fileName.endsWith(extension) ||
    asset.href !== mediaKitAssetHref(asset)
  ) {
    blockers.push(`${label} has inconsistent MIME, filename or download path`);
  }
  if (asset.sourceMediaIds.length === 0) {
    blockers.push(`${label} has no source media`);
  }

  if (asset.mimeType === "video/mp4") {
    const preview = asset.videoPreview;
    const posterName = preview ? basename(preview.posterHref) : "";
    if (
      !preview ||
      preview.posterHref !== `/media/video/${posterName}` ||
      preview.posterMimeType !== "image/jpeg" ||
      preview.posterByteSize <= 0 ||
      !/^[a-f0-9]{64}$/u.test(preview.posterSha256) ||
      preview.width <= 0 ||
      preview.height <= 0 ||
      preview.durationSeconds <= 0
    ) {
      blockers.push(`${label} has no valid video preview`);
    } else {
      try {
        const [posterInfo, posterContents] = await Promise.all([
          stat(resolve("public", preview.posterHref.slice(1))),
          readFile(resolve("public", preview.posterHref.slice(1))),
        ]);
        if (!posterInfo.isFile()) blockers.push(`${label} poster path is not a file`);
        if (posterInfo.size !== preview.posterByteSize) {
          blockers.push(`${label} poster byte size does not match`);
        }
        const posterDigest = createHash("sha256").update(posterContents).digest("hex");
        if (posterDigest !== preview.posterSha256) {
          blockers.push(`${label} poster SHA-256 does not match`);
        }
        if (
          posterContents[0] !== 0xff ||
          posterContents[1] !== 0xd8 ||
          posterContents[2] !== 0xff
        ) {
          blockers.push(`${label} poster signature does not match its MIME type`);
        }
      } catch (error) {
        if (error instanceof Error && "code" in error && error.code === "ENOENT") {
          blockers.push(`${label} poster is missing`);
        } else {
          throw error;
        }
      }
    }
  }

  for (const sourceId of asset.sourceMediaIds) {
    const source = mediaById.get(sourceId);
    const brandSource = brandAssetById.get(sourceId);
    const privateSource = sourceMediaById.get(sourceId);
    if (!source && !brandSource && !privateSource) {
      blockers.push(`${label} references missing source media ${sourceId}`);
    } else if (
      !allowDraftMediaKitAssets &&
      source &&
      source.rightsStatus !== "approved"
    ) {
      blockers.push(`${label} source media ${sourceId} has unapproved rights`);
    } else if (
      !allowDraftMediaKitAssets &&
      brandSource &&
      brandSource.approvalStatus !== "approved"
    ) {
      blockers.push(`${label} brand source ${sourceId} is not approved`);
    } else if (
      !allowDraftMediaKitAssets &&
      privateSource &&
      privateSource.rightsStatus !== "approved"
    ) {
      blockers.push(`${label} private source ${sourceId} has unapproved rights`);
    }
  }

  if (basename(asset.fileName) !== asset.fileName) {
    blockers.push(`${label} filename must not contain a path`);
    continue;
  }

  const filePath = resolve("public", asset.href.slice(1));
  try {
    const [fileInfo, contents] = await Promise.all([stat(filePath), readFile(filePath)]);
    if (!fileInfo.isFile()) blockers.push(`${label} download path is not a file`);
    if (fileInfo.size !== asset.byteSize) blockers.push(`${label} byte size does not match`);
    const digest = createHash("sha256").update(contents).digest("hex");
    if (digest !== asset.sha256) blockers.push(`${label} SHA-256 does not match`);
    if (!hasExpectedSignature(asset, contents)) {
      blockers.push(`${label} file signature does not match its MIME type`);
    }
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      blockers.push(`${label} file is missing`);
    } else {
      throw error;
    }
  }
}

if (!isPublic) {
  if (blockers.length > 0) {
    console.error("Production deployment blocked:");
    for (const blocker of blockers) console.error(`- ${blocker}`);
    process.exit(1);
  }

  console.log(
    "Release guard: private noindex production media kit integrity is ready; draft approvals remain pending.",
  );
  process.exit(0);
}

async function listPreviewFiles(): Promise<readonly string[]> {
  try {
    return (await readdir(resolve("public/media/preview"), { recursive: true }))
      .filter((file) => file !== "README.md");
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return [];
    }
    throw error;
  }
}

const previewFiles = await listPreviewFiles();
const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const contentCvEntries: readonly CvEntry[] = cvEntries;
const contentProducts: readonly ProductRecord[] = products;
const contentWorks: readonly WorkRecord[] = works;

if (!configuredSiteUrl) {
  blockers.push("NEXT_PUBLIC_SITE_URL is required for public production");
} else {
  try {
    const canonicalUrl = new URL(configuredSiteUrl);
    const hasUnexpectedParts =
      canonicalUrl.pathname !== "/" ||
      canonicalUrl.search !== "" ||
      canonicalUrl.hash !== "" ||
      canonicalUrl.username !== "" ||
      canonicalUrl.password !== "";
    const reservedSuffixes = [
      ".example",
      ".invalid",
      ".local",
      ".localhost",
      ".test",
    ];
    const hostnameForIpCheck = canonicalUrl.hostname.replace(/^\[|\]$/gu, "");
    const isReservedHost = reservedSuffixes.some(
      (suffix) =>
        canonicalUrl.hostname === suffix.slice(1) ||
        canonicalUrl.hostname.endsWith(suffix),
    );
    const isTemporaryHost =
      canonicalUrl.hostname === "localhost" ||
      canonicalUrl.hostname === "127.0.0.1" ||
      canonicalUrl.hostname.endsWith(".vercel.app") ||
      isReservedHost ||
      isIP(hostnameForIpCheck) !== 0 ||
      !canonicalUrl.hostname.includes(".");

    if (
      canonicalUrl.protocol !== "https:" ||
      hasUnexpectedParts ||
      isTemporaryHost
    ) {
      blockers.push(
        "NEXT_PUBLIC_SITE_URL must be an HTTPS custom-domain origin without a path, query or hash",
      );
    }
  } catch {
    blockers.push("NEXT_PUBLIC_SITE_URL is not a valid URL");
  }
}

if (previewFiles.length > 0) {
  blockers.push(`${previewFiles.length} preview-only media files remain`);
}

const demoProducts = contentProducts.filter((product) => product.demo);
if (demoProducts.length > 0) {
  blockers.push(`${demoProducts.length} demo products remain`);
}

const unapprovedMedia = contentMedia.filter(
  (asset) => asset.rightsStatus !== "approved",
);
if (unapprovedMedia.length > 0) {
  blockers.push(`${unapprovedMedia.length} media assets have unapproved rights`);
}

const uncertainPublishedWorks = contentWorks.filter(
  (work) =>
    work.editorialStatus === "published" && work.factsStatus !== "verified",
);
const uncertainCvEntries = contentCvEntries.filter(
  (entry) => entry.factsStatus !== "verified",
);
if (uncertainPublishedWorks.length + uncertainCvEntries.length > 0) {
  blockers.push(
    `${uncertainPublishedWorks.length + uncertainCvEntries.length} visible records remain partially verified or unconfirmed`,
  );
}

const previewPrices = contentProducts.filter(
  (product) => product.priceStatus !== "approved",
);
if (previewPrices.length > 0) {
  blockers.push(`${previewPrices.length} product prices remain unapproved`);
}

const blockedWorks = contentWorks.filter(
  (work) =>
    work.editorialStatus === "published" && !isWorkPublicationReady(work),
);
if (blockedWorks.length > 0) {
  blockers.push(`${blockedWorks.length} published works are not publication-ready`);
}

const blockedProducts = contentProducts.filter(
  (product) => !isProductPublicationReady(product),
);
if (blockedProducts.length > 0) {
  blockers.push(`${blockedProducts.length} products are not publication-ready`);
}

if (!isInquiryDeliveryLive()) {
  blockers.push("commission inquiry delivery remains local-draft only");
}

if (blockers.length > 0) {
  console.error("Public production blocked:");
  for (const blocker of blockers) console.error(`- ${blocker}`);
  process.exit(1);
}

console.log("Release guard: no preview content blockers detected.");
}
