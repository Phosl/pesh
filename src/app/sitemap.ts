import type { MetadataRoute } from "next";

import { areMediaKitAssetsPublicationReady } from "@/domain/publication";
import { publicLocales } from "@/i18n";
import { contentRepository } from "@/server/content";
import { listAllMediaKitAssets } from "@/server/content/media-kit";
import { isInquiryDeliveryLive } from "@/features/inquiry/status";
import { areProductsIndexable, isWorkIndexable } from "@/lib/seo";
import { absoluteUrl, isPublicSite, localeAlternates } from "@/lib/site";

export async function buildSitemap(
  publicMode: boolean,
): Promise<MetadataRoute.Sitemap> {
  if (!publicMode) return [];

  const products = await contentRepository.listProducts("en");
  const staticRoutes = ["", "/works", "/studio"];
  if (areProductsIndexable(products)) staticRoutes.push("/shop");
  if (isInquiryDeliveryLive()) staticRoutes.push("/commissions");
  const allMediaKitAssets = await listAllMediaKitAssets(contentRepository);
  if (areMediaKitAssetsPublicationReady(allMediaKitAssets)) {
    staticRoutes.push("/downloads");
  }
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of publicLocales) {
    for (const route of staticRoutes) {
      entries.push({
        url: absoluteUrl(`/${locale}${route}`),
        alternates: { languages: localeAlternates(route) },
      });
    }

    const works = await contentRepository.listWorks(locale);
    for (const work of works.filter(isWorkIndexable)) {
      const primaryImage = work.gallery[0];
      entries.push({
        url: absoluteUrl(`/${locale}/works/${work.slug}`),
        alternates: {
          languages: localeAlternates(`/works/${work.slug}`),
        },
        images: primaryImage ? [absoluteUrl(primaryImage.src)] : undefined,
      });
    }
  }

  return entries;
}

export default function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemap(isPublicSite);
}
