import { readdir } from "node:fs/promises";
import { isIP } from "node:net";
import { resolve } from "node:path";

import nextEnv from "@next/env";

import {
  cvEntries,
  media,
  products,
  works,
} from "../src/content/mock/index";
import type {
  CvEntry,
  MediaAsset,
  ProductRecord,
  WorkRecord,
} from "../src/domain/content";
import {
  isProductPublicationReady,
  isWorkPublicationReady,
} from "../src/domain/publication";
import { isInquiryDeliveryLive } from "../src/features/inquiry/status";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const isPublic = process.env.NEXT_PUBLIC_SITE_VISIBILITY === "public";

if (!isPublic) {
  console.log("Release guard: private preview mode; production-only checks skipped.");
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
const blockers: string[] = [];
const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const contentCvEntries: readonly CvEntry[] = cvEntries;
const contentMedia: readonly MediaAsset[] = Object.values(media);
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
