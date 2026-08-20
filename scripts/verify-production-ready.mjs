import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const isPublic = process.env.NEXT_PUBLIC_SITE_VISIBILITY === "public";

if (!isPublic) {
  console.log("Release guard: private preview mode; production-only checks skipped.");
  process.exit(0);
}

const previewDirectory = resolve("public/media/preview");
const previewFiles = (await readdir(previewDirectory)).filter(
  (file) => file !== "README.md",
);
const fixtureDirectory = resolve("src/content/mock");
const fixtureFiles = (await readdir(fixtureDirectory, { recursive: true }))
  .filter((file) => file.endsWith(".ts"));
const fixture = (
  await Promise.all(
    fixtureFiles.map((file) => readFile(resolve(fixtureDirectory, file), "utf8")),
  )
).join("\n");

const blockers = [];

if (previewFiles.length > 0) {
  blockers.push(`${previewFiles.length} preview-only media files remain`);
}

if (/demo\s*:\s*true/.test(fixture)) {
  blockers.push("demo products remain in the content fixture");
}

if (/preview-only|unconfirmed/.test(fixture)) {
  blockers.push("unapproved rights or unconfirmed content remain");
}

if (blockers.length > 0) {
  console.error("Public production blocked:");
  for (const blocker of blockers) console.error(`- ${blocker}`);
  process.exit(1);
}

console.log("Release guard: no preview content blockers detected.");
