import { cvEntries, mediaKitAssets, products, siteProfile, works } from "@/content/mock";
import type {
  AdjacentWorks,
  ContentRepository,
  CvEntry,
  Locale,
  LocalizedCvEntry,
  LocalizedMediaAsset,
  LocalizedMediaKitAsset,
  LocalizedProduct,
  LocalizedSiteProfile,
  LocalizedWork,
  MediaAsset,
  MediaKitAssetRecord,
  ProductRecord,
  SiteProfile,
  WorkQuery,
  WorkRecord,
} from "@/domain/content";
import { localizeText } from "@/i18n";

function localizeMedia(asset: MediaAsset, locale: Locale): LocalizedMediaAsset {
  const { alt, caption, ...shared } = asset;

  return {
    ...shared,
    alt: localizeText(alt, locale),
    caption: localizeText(caption, locale),
  };
}

function localizeWork(work: WorkRecord, locale: Locale): LocalizedWork {
  const {
    title,
    summary,
    description,
    location,
    technique,
    gallery,
    credits,
    ...shared
  } = work;

  return {
    ...shared,
    title: localizeText(title, locale),
    summary: localizeText(summary, locale),
    description: localizeText(description, locale),
    location: localizeText(location, locale),
    technique: localizeText(technique, locale),
    gallery: gallery.map((asset) => localizeMedia(asset, locale)),
    credits: credits.map((credit) => ({
      role: localizeText(credit.role, locale),
      name: credit.name,
    })),
  };
}

function localizeProduct(
  product: ProductRecord,
  locale: Locale,
): LocalizedProduct {
  const { name, description, edition, media, ...shared } = product;

  return {
    ...shared,
    name: localizeText(name, locale),
    description: localizeText(description, locale),
    edition: localizeText(edition, locale),
    media: localizeMedia(media, locale),
  };
}

function localizeProfile(
  profile: SiteProfile,
  locale: Locale,
): LocalizedSiteProfile {
  const { base, biography, practice, ...shared } = profile;

  return {
    ...shared,
    base: localizeText(base, locale),
    biography: localizeText(biography, locale),
    practice: localizeText(practice, locale),
  };
}

function localizeCvEntry(entry: CvEntry, locale: Locale): LocalizedCvEntry {
  const { title, location, ...shared } = entry;

  return {
    ...shared,
    title: localizeText(title, locale),
    location: localizeText(location, locale),
  };
}

function localizeMediaKitAsset(
  asset: MediaKitAssetRecord,
  locale: Locale,
): LocalizedMediaKitAsset {
  const { title, description, ...shared } = asset;

  return {
    ...shared,
    title: localizeText(title, locale),
    description: localizeText(description, locale),
  };
}

function byEditorialOrder<T extends { readonly id: string; readonly sortOrder: number }>(
  first: T,
  second: T,
): number {
  return first.sortOrder - second.sortOrder || first.id.localeCompare(second.id);
}

export class MockContentRepository implements ContentRepository {
  async getProfile(locale: Locale): Promise<LocalizedSiteProfile> {
    return localizeProfile(siteProfile, locale);
  }

  async listWorks(
    locale: Locale,
    query: WorkQuery = {},
  ): Promise<readonly LocalizedWork[]> {
    return works
      .filter((work) => work.editorialStatus === "published")
      .filter(
        (work) =>
          !query.medium || query.medium === "all" || work.medium === query.medium,
      )
      .filter(
        (work) => query.featured === undefined || work.featured === query.featured,
      )
      .toSorted(byEditorialOrder)
      .map((work) => localizeWork(work, locale));
  }

  async getWorkBySlug(
    locale: Locale,
    slug: string,
  ): Promise<LocalizedWork | null> {
    const work = works.find(
      (candidate) =>
        candidate.slug === slug && candidate.editorialStatus === "published",
    );

    return work ? localizeWork(work, locale) : null;
  }

  async getAdjacentWorks(locale: Locale, slug: string): Promise<AdjacentWorks> {
    const publishedWorks = works
      .filter((work) => work.editorialStatus === "published")
      .toSorted(byEditorialOrder);
    const index = publishedWorks.findIndex((work) => work.slug === slug);

    if (index === -1) return { previous: null, next: null };

    const previous = publishedWorks[index - 1];
    const next = publishedWorks[index + 1];

    return {
      previous: previous ? localizeWork(previous, locale) : null,
      next: next ? localizeWork(next, locale) : null,
    };
  }

  async listProducts(locale: Locale): Promise<readonly LocalizedProduct[]> {
    const publishedWorkIds = new Set(
      works
        .filter((work) => work.editorialStatus === "published")
        .map((work) => work.id),
    );

    return products
      .filter((product) => publishedWorkIds.has(product.workId))
      .toSorted(byEditorialOrder)
      .map((product) => localizeProduct(product, locale));
  }

  async listCv(locale: Locale): Promise<readonly LocalizedCvEntry[]> {
    return cvEntries
      .toSorted(byEditorialOrder)
      .map((entry) => localizeCvEntry(entry, locale));
  }

  async listMediaKitAssets(
    locale: Locale,
  ): Promise<readonly LocalizedMediaKitAsset[]> {
    return mediaKitAssets
      .filter((asset) => asset.language === "multi" || asset.language === locale)
      .toSorted(byEditorialOrder)
      .map((asset) => localizeMediaKitAsset(asset, locale));
  }
}
