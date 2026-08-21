import type { Metadata } from "next";

import type {
  Locale,
  LocalizedProduct,
  LocalizedWork,
  WorkMedium,
} from "@/domain/content";
import {
  isProductPublicationReady,
  isWorkPublicationReady,
} from "@/domain/publication";
import { publicLocales } from "@/i18n";
import {
  absoluteUrl,
  ARTIST_NAME,
  isPublicSite,
  localeAlternates,
  localeUrl,
  SITE_NAME,
} from "@/lib/site";

interface PageSeoCopy {
  readonly title: string;
  readonly description: string;
}

interface SeoCopy {
  readonly home: PageSeoCopy;
  readonly works: PageSeoCopy;
  readonly shop: PageSeoCopy;
  readonly studio: PageSeoCopy;
  readonly commissions: PageSeoCopy;
  readonly medium: Readonly<Record<WorkMedium, string>>;
}

const seoCopy = {
  en: {
    home: {
      title: "PESH — Murals, Ceramics & Prints by Lior Bentov",
      description:
        "Explore murals, ceramics, prints and studio works by PESH, the multidisciplinary artist Lior Bentov, working between architecture, color and public space.",
    },
    works: {
      title: "Murals, Ceramics, Prints & Studio Works — PESH",
      description:
        "Browse selected murals, ceramics, prints and studio works by PESH, with project locations, techniques, image credits and documented sources.",
    },
    shop: {
      title: "Ceramics & Art Editions — PESH",
      description:
        "Preview ceramics and art editions by PESH. Availability and prices remain demonstrative until each work is approved by the studio.",
    },
    studio: {
      title: "Lior Bentov (PESH) — Artist & Studio",
      description:
        "About Lior Bentov, known as PESH: a multidisciplinary artist based in Tel Aviv working across murals, public space, ceramics and studio practice.",
    },
    commissions: {
      title: "Commission a Mural or Site-Specific Work — PESH",
      description:
        "Prepare a brief for a mural or site-specific work by PESH, including the space, location, dimensions, budget and timing.",
    },
    medium: {
      mural: "Mural",
      ceramic: "Ceramic work",
      print: "Print",
      studio: "Studio work",
    },
  },
  it: {
    home: {
      title: "PESH — Murales, Ceramiche e Stampe di Lior Bentov",
      description:
        "Scopri murales, ceramiche, stampe e lavori di studio di PESH, l’artista multidisciplinare Lior Bentov, tra architettura, colore e spazio pubblico.",
    },
    works: {
      title: "Murales, Ceramiche, Stampe e Opere di Studio — PESH",
      description:
        "Esplora opere selezionate di PESH con luoghi, tecniche, crediti fotografici e fonti documentate per murales, ceramiche, stampe e studio.",
    },
    shop: {
      title: "Ceramiche ed Edizioni d’Arte — PESH",
      description:
        "Anteprima di ceramiche ed edizioni d’arte di PESH. Disponibilità e prezzi restano dimostrativi fino all’approvazione dello studio.",
    },
    studio: {
      title: "Lior Bentov (PESH) — Artista e Studio",
      description:
        "Lior Bentov, conosciuto come PESH, è un artista multidisciplinare con base a Tel Aviv attivo tra murales, spazio pubblico, ceramica e studio.",
    },
    commissions: {
      title: "Commissiona un Murale o un’Opera Site-Specific — PESH",
      description:
        "Prepara un brief per un murale o un’opera site-specific di PESH indicando spazio, luogo, dimensioni, budget e tempistiche.",
    },
    medium: {
      mural: "Murale",
      ceramic: "Opera in ceramica",
      print: "Stampa",
      studio: "Opera di studio",
    },
  },
  he: {
    home: {
      title: "PESH — ציורי קיר, קרמיקה והדפסים מאת ליאור בנטוב",
      description:
        "ציורי קיר, קרמיקה, הדפסים ועבודות סטודיו מאת PESH, האמן הרב־תחומי ליאור בנטוב, במפגש שבין אדריכלות, צבע ומרחב ציבורי.",
    },
    works: {
      title: "ציורי קיר, קרמיקה, הדפסים ועבודות סטודיו — PESH",
      description:
        "מבחר עבודות של PESH עם מיקום, טכניקה, קרדיט צילום ומקורות מתועדים לציורי קיר, קרמיקה, הדפסים ועבודות סטודיו.",
    },
    shop: {
      title: "קרמיקה ומהדורות אמנות — PESH",
      description:
        "תצוגה מקדימה של קרמיקה ומהדורות אמנות מאת PESH. המחירים והזמינות להמחשה בלבד עד לאישור הסטודיו.",
    },
    studio: {
      title: "ליאור בנטוב (PESH) — אמן וסטודיו",
      description:
        "על ליאור בנטוב, המוכר כ-PESH: אמן רב־תחומי מתל אביב הפועל בציורי קיר, במרחב הציבורי, בקרמיקה ובסטודיו.",
    },
    commissions: {
      title: "הזמנת ציור קיר או יצירה מותאמת למקום — PESH",
      description:
        "הכנת בריף לציור קיר או ליצירה מותאמת למקום מאת PESH, כולל סוג החלל, מיקום, מידות, תקציב ולוחות זמנים.",
    },
    medium: {
      mural: "ציור קיר",
      ceramic: "עבודת קרמיקה",
      print: "הדפס",
      studio: "עבודת סטודיו",
    },
  },
} as const satisfies Readonly<Record<Locale, SeoCopy>>;

const openGraphLocales = {
  en: "en_US",
  it: "it_IT",
  he: "he_IL",
} as const satisfies Readonly<Record<Locale, string>>;

export interface SeoImage {
  readonly url: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
}

interface BuildPageMetadataOptions {
  readonly locale: Locale;
  readonly pathname?: string;
  readonly title: string;
  readonly description: string;
  readonly image?: SeoImage;
  readonly indexable?: boolean;
  readonly type?: "article" | "profile" | "website";
}

export const defaultSocialImage = {
  url: absoluteUrl("/social-card"),
  width: 1200,
  height: 630,
  alt: "PESH — murals, ceramics and prints by Lior Bentov",
} as const satisfies SeoImage;

const defaultSocialAlt = {
  en: "PESH — murals, ceramics and prints by Lior Bentov",
  it: "PESH — murales, ceramiche e stampe di Lior Bentov",
  he: "PESH — ציורי קיר, קרמיקה והדפסים מאת ליאור בנטוב",
} as const satisfies Readonly<Record<Locale, string>>;

export function getSeoCopy(locale: Locale): SeoCopy {
  return seoCopy[locale];
}

export function getWorkSeoTitle(
  locale: Locale,
  work: Pick<LocalizedWork, "medium" | "title">,
): string {
  const medium = seoCopy[locale].medium[work.medium];

  if (locale === "he") return `${work.title} — ${medium} מאת PESH`;
  if (locale === "it") return `${work.title} — ${medium} di PESH`;
  return `${work.title} — ${medium} by PESH`;
}

export const isWorkIndexable = isWorkPublicationReady;

export const isProductIndexable = isProductPublicationReady;

export function areProductsIndexable(
  products: readonly LocalizedProduct[],
): boolean {
  return products.length > 0 && products.every(isProductIndexable);
}

export function getApprovedWorkImage(
  work: Pick<LocalizedWork, "gallery">,
): SeoImage | undefined {
  const image = work.gallery.find((candidate) => candidate.rightsStatus === "approved");

  return image
    ? {
        url: absoluteUrl(image.src),
        width: image.width,
        height: image.height,
        alt: image.alt,
      }
    : undefined;
}

export function buildRobotsMetadata(
  indexable = true,
  publicMode = isPublicSite,
): Metadata["robots"] {
  if (!publicMode) {
    return {
      index: false,
      follow: false,
      noarchive: true,
      nocache: true,
      googleBot: {
        index: false,
        follow: false,
        noimageindex: true,
      },
    };
  }

  if (!indexable) {
    return {
      index: false,
      follow: true,
      noarchive: true,
      googleBot: {
        index: false,
        follow: true,
        noimageindex: true,
      },
    };
  }

  return {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  };
}

export function buildPageMetadata({
  locale,
  pathname = "",
  title,
  description,
  image,
  indexable = true,
  type = "website",
}: BuildPageMetadataOptions): Metadata {
  const canonical = localeUrl(locale, pathname);
  const resolvedImage = image ?? {
    ...defaultSocialImage,
    alt: defaultSocialAlt[locale],
  };
  const alternateLocale = publicLocales
    .filter((candidate) => candidate !== locale)
    .map((candidate) => openGraphLocales[candidate]);

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical,
      languages: localeAlternates(pathname),
    },
    openGraph: {
      type,
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      locale: openGraphLocales[locale],
      alternateLocale,
      images: [resolvedImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: resolvedImage.url, alt: resolvedImage.alt }],
    },
    robots: buildRobotsMetadata(indexable),
    authors: [{ name: ARTIST_NAME, url: localeUrl(locale, "/studio") }],
    creator: ARTIST_NAME,
    publisher: SITE_NAME,
    category: "Art",
  };
}
