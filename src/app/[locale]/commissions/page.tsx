import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageIntro } from "@/components/page-intro";
import { InquiryForm } from "@/features/inquiry/InquiryForm";
import { isInquiryDeliveryLive } from "@/features/inquiry/status";
import { getDictionary, isLocale } from "@/i18n";
import { buildPageMetadata, getSeoCopy } from "@/lib/seo";
import pageStyles from "@/styles/pages.module.scss";

interface CommissionsPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ product?: string; work?: string }>;
}

export async function generateMetadata({ params }: CommissionsPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = getSeoCopy(locale).commissions;
  return buildPageMetadata({
    locale,
    pathname: "/commissions",
    title: copy.title,
    description: copy.description,
    indexable: isInquiryDeliveryLive(),
  });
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
