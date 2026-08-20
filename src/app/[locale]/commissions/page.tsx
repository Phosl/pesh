import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageIntro } from "@/components/page-intro";
import { InquiryForm } from "@/features/inquiry/InquiryForm";
import { getDictionary, isLocale } from "@/i18n";
import { localeAlternates } from "@/lib/site";
import pageStyles from "@/styles/pages.module.scss";

interface CommissionsPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ product?: string; work?: string }>;
}

export async function generateMetadata({ params }: CommissionsPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return {
    title: dictionary.commissions.title,
    description: dictionary.commissions.intro,
    alternates: {
      canonical: `/${locale}/commissions`,
      languages: localeAlternates("/commissions"),
    },
  };
}

export default async function CommissionsPage({ params, searchParams }: CommissionsPageProps) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);

  return (
    <div className={pageStyles.page}>
      <PageIntro
        eyebrow={dictionary.commissions.eyebrow}
        title={dictionary.commissions.title}
        intro={dictionary.commissions.intro}
      />
      <div className={pageStyles.commissionLayout}>
        <aside className={pageStyles.aside}>
          <strong>pesh:v1 · localStorage</strong>
          <p>{dictionary.commissions.draftNotice}</p>
        </aside>
        <Suspense fallback={<p aria-live="polite">…</p>}>
          <InquiryForm
            locale={locale}
            initialProductId={query.product}
            initialWorkSlug={query.work}
          />
        </Suspense>
      </div>
    </div>
  );
}
