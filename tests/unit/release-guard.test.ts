import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

import { getMediaKitCoverageBlockers } from "../../scripts/verify-production-ready";
import { canExposeDraftMediaKitAssets } from "../../src/domain/publication";

function runGuard(environment: { readonly NEXT_PUBLIC_SITE_URL?: string }) {
  return spawnSync(process.execPath, ["--import", "tsx", "scripts/verify-production-ready.ts"], {
    cwd: process.cwd(),
    encoding: "utf8",
    env: {
      ...process.env,
      VERCEL_ENV: "production",
      NEXT_PUBLIC_SITE_VISIBILITY: "public",
      ...environment,
    },
  });
}

describe("public release guard", () => {
  it("exposes draft downloads only outside public production", () => {
    expect(canExposeDraftMediaKitAssets("preview", "public")).toBe(true);
    expect(canExposeDraftMediaKitAssets("production", "private")).toBe(true);
    expect(canExposeDraftMediaKitAssets("production", undefined)).toBe(true);
    expect(canExposeDraftMediaKitAssets("production", "public")).toBe(false);
  });

  it("requires the exact media-kit kind and language coverage", () => {
    const complete = [
      { kind: "brandbook", language: "multi" },
      { kind: "logo-pack", language: "multi" },
      { kind: "video", language: "multi" },
      { kind: "instagram-kit", language: "multi" },
      { kind: "brochure", language: "en" },
      { kind: "brochure", language: "it" },
      { kind: "brochure", language: "he" },
    ] as const;

    expect(getMediaKitCoverageBlockers([])).toEqual([
      "media kit is missing required asset brandbook:multi",
      "media kit is missing required asset logo-pack:multi",
      "media kit is missing required asset video:multi",
      "media kit is missing required asset instagram-kit:multi",
      "media kit is missing required asset brochure:en",
      "media kit is missing required asset brochure:it",
      "media kit is missing required asset brochure:he",
    ]);
    expect(getMediaKitCoverageBlockers(complete.slice(0, 6))).toEqual([
      "media kit is missing required asset brochure:he",
    ]);
    expect(getMediaKitCoverageBlockers([...complete, complete[4]])).toEqual([
      "media kit has duplicate required asset brochure:en",
    ]);
    expect(
      getMediaKitCoverageBlockers([
        ...complete,
        { kind: "brandbook", language: "en" },
      ]),
    ).toEqual(["media kit has unexpected asset brandbook:en"]);
    expect(getMediaKitCoverageBlockers(complete)).toEqual([]);
  });

  it("skips production-only checks for local and preview builds", () => {
    const result = spawnSync(
      process.execPath,
      ["--import", "tsx", "scripts/verify-production-ready.ts"],
      {
        cwd: process.cwd(),
        encoding: "utf8",
        env: {
          ...process.env,
          VERCEL_ENV: "preview",
          NEXT_PUBLIC_SITE_VISIBILITY: "private",
        },
      },
    );

    expect(result.status).toBe(0);
    expect(result.stdout).toContain("local/preview mode");
  });

  it("allows integrity-checked drafts in private noindex production", () => {
    const result = spawnSync(
      process.execPath,
      ["--import", "tsx", "scripts/verify-production-ready.ts"],
      {
        cwd: process.cwd(),
        encoding: "utf8",
        env: {
          ...process.env,
          VERCEL_ENV: "production",
          NEXT_PUBLIC_SITE_VISIBILITY: "private",
        },
      },
    );

    expect(result.status).toBe(0);
    expect(result.stdout).toContain("private noindex production");
    expect(result.stdout).toContain("draft approvals remain pending");
  });

  it("rejects missing, temporary and reserved canonical origins", () => {
    const missing = runGuard({ NEXT_PUBLIC_SITE_URL: "" });
    const temporary = runGuard({
      NEXT_PUBLIC_SITE_URL: "https://pesh-studio.vercel.app",
    });
    const reserved = runGuard({
      NEXT_PUBLIC_SITE_URL: "https://pesh.example",
    });

    expect(missing.status).toBe(1);
    expect(missing.stderr).toContain("NEXT_PUBLIC_SITE_URL is required");
    expect(temporary.status).toBe(1);
    expect(temporary.stderr).toContain("HTTPS custom-domain origin");
    expect(reserved.status).toBe(1);
    expect(reserved.stderr).toContain("HTTPS custom-domain origin");
  });

  it("rejects every current editorial and commerce blocker", () => {
    const result = runGuard({ NEXT_PUBLIC_SITE_URL: "https://pesh-studio.art" });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("preview-only media files remain");
    expect(result.stderr).toContain("demo products remain");
    expect(result.stderr).toContain("media assets have unapproved rights");
    expect(result.stderr).toContain("visible records remain partially verified or unconfirmed");
    expect(result.stderr).toContain("product prices remain unapproved");
    expect(result.stderr).toContain("published works are not publication-ready");
    expect(result.stderr).toContain("products are not publication-ready");
    expect(result.stderr).toContain("commission inquiry delivery remains local-draft only");
    expect(result.stderr).toContain("media kit asset brand-asset-brandbook-v1 remains draft");
    expect(result.stderr).toContain("has unapproved rights");
    expect(result.stderr).toContain(
      "brand source brand-source-pesh-cargo-wordmark-902x563 is not approved",
    );
    expect(result.stderr).toContain(
      "private source media-massif-frankfurt-2025-video-process has unapproved rights",
    );
  });
});
