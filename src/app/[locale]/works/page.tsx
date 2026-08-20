import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageIntro } from "@/components/page-intro";
import { StructuredData } from "@/components/structured-data";
import type { WorkMedium } from "@/domain/content";
import { WorkFilters } from "@/features/works/work-filters";
import { WorkGrid } from "@/features/works/work-grid";
import { getDictionary, isLocale } from "@/i18n";
import { buildPageMetadata, getSeoCopy } from "@/lib/seo";
import { buildWorksStructuredData } from "@/lib/structured-data";
import { contentRepository } from "@/server/content";
import pageStyles from "@/styles/pages.module.scss";

interface WorksPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ medium?: string }>;
}

const media = ["mural", "ceramic", "print", "studio"] as const;

function isMedium(value: string | undefined): value is WorkMedium {
  return media.some((medium) => medium === value);
}

export async function generateMetadata({ params }: Pick<WorksPageProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = getSeoCopy(locale).works;
  return buildPageMetadata({
    locale,
    pathname: "/works",
    title: copy.title,
    description: copy.description,
  });
}

export default async function WorksPage({ params, searchParams }: WorksPageProps) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const copy = getSeoCopy(locale).works;
  const active = isMedium(query.medium) ? query.medium : "all";
  const [works, allWorks] = await Promise.all([
    contentRepository.listWorks(locale, { medium: active }),
    contentRepository.listWorks(locale),
  ]);

  return (
    <>
      <StructuredData
        data={buildWorksStructuredData(
          allWorks,
          locale,
          copy.title,
          copy.description,
        )}
      />
      <div className={pageStyles.page}>
        <PageIntro eyebrow={dictionary.works.eyebrow} title={dictionary.works.title} intro={dictionary.works.intro} />
        <WorkFilters locale={locale} active={active} />
        {works.length > 0 ? (
          <WorkGrid locale={locale} works={works} />
        ) : (
          <p className={pageStyles.empty}>{dictionary.works.empty}</p>
        )}
      </div>
    </>
  );
}
