import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SectionReveal } from "@/components/motion/section-reveal";
import { StructuredData } from "@/components/structured-data";
import { HomeHero } from "@/features/home/home-hero";
import homeStyles from "@/features/home/home.module.scss";
import { ProductCard } from "@/features/shop/product-card";
import shopStyles from "@/features/shop/shop.module.scss";
import { WorkGrid } from "@/features/works/work-grid";
import { getDictionary, isLocale } from "@/i18n";
import { localeAlternates, localeUrl } from "@/lib/site";
import { contentRepository } from "@/server/content";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);

  return {
    title: "PESH",
    description: dictionary.home.intro,
    alternates: { canonical: `/${locale}`, languages: localeAlternates() },
  };
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const [profile, featuredWorks, products] = await Promise.all([
    contentRepository.getProfile(locale),
    contentRepository.listWorks(locale, { featured: true }),
    contentRepository.listProducts(locale),
  ]);
  const heroWork = featuredWorks.find((work) => work.medium === "mural") ?? featuredWorks[0];
  if (!heroWork) notFound();

  const disciplines = ["mural", "ceramic", "print"] as const;

  return (
    <>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: profile.artistName,
          alternateName: profile.name,
          url: localeUrl(locale),
          sameAs: [profile.instagramUrl],
          description: profile.biography,
        }}
      />
      <HomeHero locale={locale} work={heroWork} />

      <section className={`${homeStyles.homeSection} page-shell`} aria-labelledby="selected-works">
        <div className={homeStyles.sectionHeading}>
          <h2 id="selected-works" className="section-title">{dictionary.home.selectedWorks}</h2>
          <Link className="button" href={`/${locale}/works`}>{dictionary.common.viewAllWorks}</Link>
        </div>
        <WorkGrid locale={locale} works={featuredWorks.slice(0, 4)} />
      </section>

      <SectionReveal>
        <section className={`${homeStyles.homeSection} page-shell`} aria-label={dictionary.works.filters.all}>
          <div className={homeStyles.disciplines}>
            {disciplines.map((medium, index) => (
              <Link key={medium} className={homeStyles.discipline} href={`/${locale}/works?medium=${medium}`}>
                <span>0{index + 1}</span>
                <strong>{dictionary.works.filters[medium]}</strong>
                <i aria-hidden="true">↗</i>
              </Link>
            ))}
          </div>
        </section>
      </SectionReveal>

      <SectionReveal>
        <section className={homeStyles.practice} aria-labelledby="practice-title">
          <span className="eyebrow">{dictionary.nav.studio}</span>
          <h2 id="practice-title" className="section-title">{dictionary.home.practiceTitle}</h2>
          <p>{profile.practice}</p>
          <Link className="button button--light" href={`/${locale}/studio`}>
            {dictionary.nav.studio} ↗
          </Link>
        </section>
      </SectionReveal>

      <section className={`${homeStyles.homeSection} page-shell`} aria-labelledby="available-works">
        <div className={homeStyles.sectionHeading}>
          <h2 id="available-works" className="section-title">{dictionary.home.availableWorksCta}</h2>
          <Link className="button" href={`/${locale}/shop`}>{dictionary.nav.shop}</Link>
        </div>
        <div className={shopStyles.grid}>
          {products.slice(0, 2).map((product) => (
            <ProductCard key={product.id} locale={locale} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}
