import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getDictionary, getLocaleDirection, isLocale, locales } from "@/i18n";
import { localeAlternates, SITE_DESCRIPTION, SITE_NAME, siteUrl } from "@/lib/site";
import "@fontsource-variable/instrument-sans";
import "@/styles/globals.scss";

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Pick<LocaleLayoutProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};

  const dictionary = getDictionary(locale);
  const isPublic = process.env.NEXT_PUBLIC_SITE_VISIBILITY === "public";

  return {
    metadataBase: siteUrl,
    title: {
      default: SITE_NAME,
      template: `%s — ${SITE_NAME}`,
    },
    description: SITE_DESCRIPTION,
    alternates: {
      canonical: `/${locale}`,
      languages: localeAlternates(),
    },
    openGraph: {
      type: "website",
      title: SITE_NAME,
      description: dictionary.home.intro,
      siteName: SITE_NAME,
      locale,
    },
    robots: {
      index: isPublic,
      follow: isPublic,
      noarchive: !isPublic,
    },
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html lang={locale} dir={getLocaleDirection(locale)} data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main-content">
          {getDictionary(locale).common.skipToContent}
        </a>
        <SiteHeader locale={locale} />
        <main id="main-content">{children}</main>
        <SiteFooter locale={locale} />
      </body>
    </html>
  );
}
