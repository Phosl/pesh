import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageIntro } from "@/components/page-intro";
import type { WorkMedium } from "@/domain/content";
import { WorkFilters } from "@/features/works/work-filters";
import { WorkGrid } from "@/features/works/work-grid";
import { getDictionary, isLocale } from "@/i18n";
import { localeAlternates } from "@/lib/site";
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
  const dictionary = getDictionary(locale);
  return {
    title: dictionary.works.title,
    description: dictionary.works.intro,
    alternates: { canonical: `/${locale}/works`, languages: localeAlternates("/works") },
  };
}

export default async function WorksPage({ params, searchParams }: WorksPageProps) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const active = isMedium(query.medium) ? query.medium : "all";
  const works = await contentRepository.listWorks(locale, { medium: active });

  return (
    <div className={pageStyles.page}>
      <PageIntro eyebrow={dictionary.works.eyebrow} title={dictionary.works.title} intro={dictionary.works.intro} />
      <WorkFilters locale={locale} active={active} />
      {works.length > 0 ? (
        <WorkGrid locale={locale} works={works} />
      ) : (
        <p className={pageStyles.empty}>{dictionary.works.empty}</p>
      )}
    </div>
  );
}
