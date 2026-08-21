import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getDictionary, getLocaleDirection, isLocale, locales } from "@/i18n";
import { buildPageMetadata, getSeoCopy } from "@/lib/seo";
import { SITE_NAME, siteUrl } from "@/lib/site";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/noto-sans-hebrew";
import "@/styles/globals.scss";

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#090908",
  colorScheme: "dark",
};

export async function generateMetadata({ params }: Pick<LocaleLayoutProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};

  const copy = getSeoCopy(locale).home;
  const baseMetadata = buildPageMetadata({
    locale,
    title: copy.title,
    description: copy.description,
  });

  return {
    ...baseMetadata,
    metadataBase: siteUrl,
    title: {
      default: copy.title,
      template: `%s — ${SITE_NAME}`,
    },
    applicationName: SITE_NAME,
    referrer: "strict-origin-when-cross-origin",
    formatDetection: { telephone: false, email: false, address: false },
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
