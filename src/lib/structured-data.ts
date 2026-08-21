import type {
  Locale,
  LocalizedSiteProfile,
  LocalizedWork,
} from "@/domain/content";
import { isWorkPublicationReady } from "@/domain/publication";
import { publicLocales } from "@/i18n";
import { absoluteUrl, localeUrl, SITE_NAME } from "@/lib/site";

export type JsonLd = Readonly<Record<string, unknown>>;

export const ARTIST_ENTITY_ID = absoluteUrl("/#artist");
export const WEBSITE_ENTITY_ID = absoluteUrl("/#website");

const artistVocabulary = {
  en: {
    jobTitle: "Multidisciplinary artist",
    medium: {
      mural: "Mural",
      ceramic: "Ceramic work",
      print: "Print",
      studio: "Studio work",
    },
    knowsAbout: [
      "Murals",
      "Public art",
      "Site-specific art",
      "Ceramics",
      "Printmaking",
    ],
  },
  it: {
    jobTitle: "Artista multidisciplinare",
    medium: {
      mural: "Murale",
      ceramic: "Opera in ceramica",
      print: "Stampa",
      studio: "Opera di studio",
    },
    knowsAbout: [
      "Murales",
      "Arte pubblica",
      "Arte site-specific",
      "Ceramica",
      "Stampa d’arte",
    ],
  },
  he: {
    jobTitle: "אמן רב־תחומי",
    medium: {
      mural: "ציור קיר",
      ceramic: "עבודת קרמיקה",
      print: "הדפס",
      studio: "עבודת סטודיו",
    },
    knowsAbout: [
      "ציורי קיר",
      "אמנות ציבורית",
      "אמנות מותאמת למקום",
      "קרמיקה",
      "הדפס",
    ],
  },
} as const;

function personEntity(profile: LocalizedSiteProfile, locale: Locale): JsonLd {
  const vocabulary = artistVocabulary[locale];

  return {
    "@type": "Person",
    "@id": ARTIST_ENTITY_ID,
    name: profile.artistName,
    alternateName: profile.name,
    url: localeUrl("en", "/studio"),
    description: profile.biography,
    homeLocation: {
      "@type": "Place",
      name: profile.base,
    },
    jobTitle: vocabulary.jobTitle,
    knowsAbout: vocabulary.knowsAbout,
    sameAs: [
      profile.instagramUrl,
      ...profile.sources
        .filter((source) => source.kind === "artist")
        .map((source) => source.url),
    ],
    subjectOf: profile.sources
      .filter((source) => source.kind !== "artist")
      .map((source) => ({
        "@type": "CreativeWork",
        name: source.label,
        publisher: source.publisher,
        url: source.url,
      })),
  };
}

function websiteEntity(): JsonLd {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ENTITY_ID,
    url: localeUrl("en"),
    name: SITE_NAME,
    alternateName: "PESH Studio",
    inLanguage: publicLocales,
    creator: { "@id": ARTIST_ENTITY_ID },
  };
}

export function buildHomeStructuredData(
  profile: LocalizedSiteProfile,
  locale: Locale,
  title: string,
  description: string,
): JsonLd {
  const url = localeUrl(locale);

  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteEntity(),
      personEntity(profile, locale),
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        inLanguage: locale,
        isPartOf: { "@id": WEBSITE_ENTITY_ID },
        about: { "@id": ARTIST_ENTITY_ID },
      },
    ],
  };
}

export function buildStudioStructuredData(
  profile: LocalizedSiteProfile,
  locale: Locale,
  title: string,
  description: string,
): JsonLd {
  const url = localeUrl(locale, "/studio");

  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteEntity(),
      personEntity(profile, locale),
      {
        "@type": "ProfilePage",
        "@id": `${url}#profile-page`,
        url,
        name: title,
        description,
        inLanguage: locale,
        isPartOf: { "@id": WEBSITE_ENTITY_ID },
        mainEntity: { "@id": ARTIST_ENTITY_ID },
      },
    ],
  };
}

export function buildWorksStructuredData(
  works: readonly LocalizedWork[],
  locale: Locale,
  title: string,
  description: string,
): JsonLd {
  const url = localeUrl(locale, "/works");
  const publicationReadyWorks = works.filter(isWorkPublicationReady);

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    url,
    name: title,
    description,
    inLanguage: locale,
    isPartOf: { "@id": WEBSITE_ENTITY_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: publicationReadyWorks.length,
      itemListElement: publicationReadyWorks.map((work, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: work.title,
        url: localeUrl(locale, `/works/${work.slug}`),
      })),
    },
  };
}

export function buildWorkStructuredData(
  work: LocalizedWork,
  profile: LocalizedSiteProfile,
  locale: Locale,
  worksLabel: string,
): JsonLd | null {
  if (!isWorkPublicationReady(work)) return null;

  const url = localeUrl(locale, `/works/${work.slug}`);
  const artworkId = `${localeUrl("en", `/works/${work.slug}`)}#artwork`;
  const approvedImage = work.gallery.find(
    (image) => image.rightsStatus === "approved",
  );
  const imageId = approvedImage ? `${url}#primary-image` : undefined;

  const graph: JsonLd[] = [
    websiteEntity(),
    personEntity(profile, locale),
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: work.title,
      description: work.summary,
      inLanguage: locale,
      isPartOf: { "@id": WEBSITE_ENTITY_ID },
      about: { "@id": artworkId },
      primaryImageOfPage: imageId ? { "@id": imageId } : undefined,
      citation: work.sources.map((source) => source.url),
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    {
      "@type": "VisualArtwork",
      "@id": artworkId,
      url,
      name: work.title,
      description: work.description,
      inLanguage: locale,
      creator: { "@id": ARTIST_ENTITY_ID },
      artist: { "@id": ARTIST_ENTITY_ID },
      mainEntityOfPage: { "@id": `${url}#webpage` },
      dateCreated: work.year?.toString(),
      artform: artistVocabulary[locale].medium[work.medium],
      artMedium: work.technique,
      locationCreated: {
        "@type": "Place",
        name: work.location,
      },
      image: imageId ? { "@id": imageId } : undefined,
      sameAs: work.sources.map((source) => source.url),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: worksLabel,
          item: localeUrl(locale, "/works"),
        },
        {
          "@type": "ListItem",
          position: 2,
          name: work.title,
          item: url,
        },
      ],
    },
  ];

  if (approvedImage && imageId) {
    graph.push({
      "@type": "ImageObject",
      "@id": imageId,
      contentUrl: absoluteUrl(approvedImage.src),
      width: approvedImage.width,
      height: approvedImage.height,
      caption: approvedImage.caption,
      creditText: approvedImage.credit,
      representativeOfPage: true,
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
