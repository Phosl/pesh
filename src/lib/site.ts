import type { Locale } from "@/domain/content";

export const SITE_NAME = "PESH";
export const ARTIST_NAME = "Lior Bentov";
export const SITE_DESCRIPTION =
  "Murals, ceramics and editions by PESH — a multidisciplinary artist working across public space and the studio.";
export const isPublicSite =
  process.env.NEXT_PUBLIC_SITE_VISIBILITY === "public";

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || undefined;
const deploymentUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : undefined;

export const siteUrl = new URL(
  configuredSiteUrl ?? deploymentUrl ?? "http://localhost:3000",
);

export function absoluteUrl(pathname: string): string {
  return new URL(pathname, siteUrl).toString();
}

export function localeAlternates(pathname = "") {
  const cleanPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const suffix = cleanPath === "/" ? "" : cleanPath;

  return {
    en: absoluteUrl(`/en${suffix}`),
    it: absoluteUrl(`/it${suffix}`),
    he: absoluteUrl(`/he${suffix}`),
    "x-default": absoluteUrl(`/en${suffix}`),
  };
}

export function localeUrl(locale: Locale, pathname = ""): string {
  const cleanPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return absoluteUrl(`/${locale}${cleanPath === "/" ? "" : cleanPath}`);
}
