import type { MetadataRoute } from "next";

import { locales } from "@/i18n";
import { contentRepository } from "@/server/content";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/works", "/shop", "/studio", "/commissions"];
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const route of staticRoutes) {
      entries.push({
        url: absoluteUrl(`/${locale}${route}`),
        changeFrequency: route === "/works" ? "monthly" : "yearly",
        priority: route === "" ? 1 : 0.7,
      });
    }

    const works = await contentRepository.listWorks(locale);
    for (const work of works) {
      entries.push({
        url: absoluteUrl(`/${locale}/works/${work.slug}`),
        changeFrequency: "yearly",
        priority: 0.6,
      });
    }
  }

  return entries;
}
