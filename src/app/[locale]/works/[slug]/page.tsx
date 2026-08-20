import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";

import { SectionReveal } from "@/components/motion/section-reveal";
import { StructuredData } from "@/components/structured-data";
import { getDictionary, isLocale, locales } from "@/i18n";
import { absoluteUrl, localeAlternates } from "@/lib/site";
import { contentRepository } from "@/server/content";
import styles from "@/features/work-detail/work-detail.module.scss";

interface WorkPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateStaticParams() {
  const works = await contentRepository.listWorks("en");
  return locales.flatMap((locale) => works.map((work) => ({ locale, slug: work.slug })));
}

export async function generateMetadata({ params }: WorkPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const work = await contentRepository.getWorkBySlug(locale, slug);
  if (!work) notFound();

  return {
    title: work.title,
    description: work.summary,
    alternates: {
      canonical: `/${locale}/works/${slug}`,
      languages: localeAlternates(`/works/${slug}`),
    },
    openGraph: {
      title: work.title,
      description: work.summary,
      images: work.gallery[0]
        ? [{ url: work.gallery[0].src, width: work.gallery[0].width, height: work.gallery[0].height, alt: work.gallery[0].alt }]
        : [],
    },
  };
}

export default async function WorkPage({ params }: WorkPageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const [work, adjacent] = await Promise.all([
    contentRepository.getWorkBySlug(locale, slug),
    contentRepository.getAdjacentWorks(locale, slug),
  ]);
  if (!work) notFound();

  const dictionary = getDictionary(locale);
  const backArrow = locale === "he" ? "→" : "←";
  const nextArrow = locale === "he" ? "←" : "→";
  const primaryImage = work.gallery[0];
  const projectStyle = {
    "--project-a": work.palette[0],
    "--project-b": work.palette[1],
    "--project-c": work.palette[2] ?? work.palette[0],
  } as CSSProperties;

  return (
    <article className={styles.article} style={projectStyle}>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "VisualArtwork",
          name: work.title,
          description: work.description,
          artform: dictionary.works.filters[work.medium],
          dateCreated: work.year ?? undefined,
          locationCreated: work.location,
          image: primaryImage ? absoluteUrl(primaryImage.src) : undefined,
          creator: { "@type": "Person", name: "Lior Bentov / PESH" },
        }}
      />

      <header className={`${styles.header} page-shell`}>
        <div className={styles.headerTop}>
          <Link href={`/${locale}/works`}>{backArrow} {dictionary.common.back}</Link>
          {work.factsStatus !== "verified" ? (
            <span className={styles.status}>{dictionary.common.notConfirmed}</span>
          ) : null}
        </div>
        <h1 className={styles.title}>{work.title}</h1>
        <div className={styles.headerBottom}>
          <p>{work.summary}</p>
          <div className={styles.palette} role="img" aria-label={dictionary.common.projectPalette}>
            {work.palette.map((color) => (
              <i key={color} style={{ "--swatch": color } as CSSProperties} aria-hidden="true" />
            ))}
          </div>
        </div>
      </header>

      {primaryImage ? (
        <figure className={styles.leadMedia}>
          <Image
            src={primaryImage.src}
            alt={primaryImage.alt}
            width={primaryImage.width}
            height={primaryImage.height}
            loading="eager"
            sizes="100vw"
            style={{ objectPosition: `${primaryImage.focalPoint.x}% ${primaryImage.focalPoint.y}%` }}
          />
          <figcaption className={styles.mediaNote}>
            <span>{primaryImage.caption}</span>
            <span>{dictionary.common.imageCredit}: {primaryImage.credit} · {dictionary.common.previewOnly}</span>
          </figcaption>
        </figure>
      ) : null}

      <SectionReveal className={`${styles.content} page-shell`}>
        <p className={styles.description}>{work.description}</p>
        <dl className={styles.facts}>
          <div><dt>{dictionary.common.year}</dt><dd>{work.year ?? dictionary.common.notConfirmed}</dd></div>
          <div><dt>{dictionary.common.location}</dt><dd>{work.location}</dd></div>
          <div><dt>{dictionary.common.technique}</dt><dd>{work.technique}</dd></div>
        </dl>
      </SectionReveal>

      {work.gallery.length > 1 ? (
        <section className={styles.gallery} aria-label={dictionary.common.gallery}>
          {work.gallery.slice(1).map((image) => (
            <SectionReveal key={image.id}>
              <figure className={styles.galleryFigure}>
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  sizes="100vw"
                  style={{ objectPosition: `${image.focalPoint.x}% ${image.focalPoint.y}%` }}
                />
                <figcaption className={styles.mediaNote}>
                  <span>{image.caption}</span>
                  <span>{dictionary.common.imageCredit}: {image.credit}</span>
                </figcaption>
              </figure>
            </SectionReveal>
          ))}
        </section>
      ) : null}

      <div className={`${styles.creditsAndSources} page-shell`}>
        <dl className={styles.credits}>
          {work.credits.map((credit) => (
            <div key={`${credit.role}-${credit.name}`}><dt>{credit.role}</dt><dd>{credit.name}</dd></div>
          ))}
        </dl>
        <section className={styles.sources}>
          <h2>{dictionary.common.sources}</h2>
          <ul>
            {work.sources.map((source) => (
              <li key={source.id}>
                <a href={source.url} target="_blank" rel="noreferrer">{source.publisher}: {source.label} ↗</a>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="page-shell">
        <Link className="button button--filled" href={`/${locale}/commissions?work=${work.slug}`}>
          {dictionary.home.commissionCta}
        </Link>
        <nav className={styles.projectNav} aria-label={dictionary.common.projectNavigation}>
          {adjacent.previous ? (
            <Link href={`/${locale}/works/${adjacent.previous.slug}`}>
              <span>{backArrow} {dictionary.common.previousProject}</span><strong>{adjacent.previous.title}</strong>
            </Link>
          ) : <span />}
          {adjacent.next ? (
            <Link href={`/${locale}/works/${adjacent.next.slug}`}>
              <span>{dictionary.common.nextProject} {nextArrow}</span><strong>{adjacent.next.title}</strong>
            </Link>
          ) : null}
        </nav>
      </div>
    </article>
  );
}
