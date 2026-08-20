import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

function runGuard(environment: { readonly NEXT_PUBLIC_SITE_URL?: string }) {
  return spawnSync(process.execPath, ["--import", "tsx", "scripts/verify-production-ready.ts"], {
    cwd: process.cwd(),
    encoding: "utf8",
    env: {
      ...process.env,
      NEXT_PUBLIC_SITE_VISIBILITY: "public",
      ...environment,
    },
  });
}

describe("public release guard", () => {
  it("skips production-only checks for a private preview", () => {
    const result = spawnSync(
      process.execPath,
      ["--import", "tsx", "scripts/verify-production-ready.ts"],
      {
        cwd: process.cwd(),
        encoding: "utf8",
        env: {
          ...process.env,
          NEXT_PUBLIC_SITE_VISIBILITY: "private",
        },
      },
    );

    expect(result.status).toBe(0);
    expect(result.stdout).toContain("private preview mode");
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
  });
});
