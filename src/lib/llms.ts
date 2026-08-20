import type { LocalizedSiteProfile, LocalizedWork } from "@/domain/content";
import { isWorkPublicationReady } from "@/domain/publication";
import { absoluteUrl, localeUrl, SITE_NAME } from "@/lib/site";

export function buildLlmsText(
  profile: LocalizedSiteProfile,
  works: readonly LocalizedWork[],
): string {
  const publicationReadyWorks = works.filter(isWorkPublicationReady);

  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${profile.biography}`,
    "",
    `Canonical site: ${absoluteUrl("/")}`,
    `Artist: ${profile.artistName}, also known as ${profile.name}`,
    `Based in: ${profile.base}`,
    `Official Instagram: ${profile.instagramUrl}`,
    "",
    "## Canonical pages",
    "",
    `- [English home](${localeUrl("en")})`,
    `- [Italian home](${localeUrl("it")})`,
    `- [Hebrew home](${localeUrl("he")})`,
    `- [Works archive](${localeUrl("en", "/works")})`,
    `- [Artist and studio](${localeUrl("en", "/studio")})`,
    "",
    "## Publication-ready selected works",
    "",
  ];

  if (publicationReadyWorks.length === 0) {
    lines.push("No work records are cleared for this machine-readable index yet.");
  } else {
    for (const work of publicationReadyWorks) {
      lines.push(
        `- [${work.title}](${localeUrl("en", `/works/${work.slug}`)}): ${work.medium}; ${work.location}; ${work.year ?? "year not published"}; ${work.technique}.`,
      );
      for (const source of work.sources) {
        lines.push(`  - Source: [${source.publisher} — ${source.label}](${source.url})`);
      }
    }
  }

  lines.push(
    "",
    "## Identity sources",
    "",
    ...profile.sources.map(
      (source) => `- [${source.publisher} — ${source.label}](${source.url})`,
    ),
    "",
    "## Editorial policy",
    "",
    "This optional file is generated from the same typed content repository as the website. It does not override robots.txt. Draft, demo, uncertain and image-rights-restricted work records are excluded.",
    "",
  );

  return lines.join("\n");
}
