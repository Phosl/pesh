import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { PageIntro } from "@/components/page-intro";
import { SectionReveal } from "@/components/motion/section-reveal";
import { getDictionary, isLocale } from "@/i18n";
import { localeAlternates } from "@/lib/site";
import { contentRepository } from "@/server/content";
import pageStyles from "@/styles/pages.module.scss";
import styles from "@/features/studio/studio.module.scss";

interface StudioPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: StudioPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return {
    title: dictionary.studio.eyebrow,
    description: dictionary.studio.title,
    alternates: { canonical: `/${locale}/studio`, languages: localeAlternates("/studio") },
  };
}

export default async function StudioPage({ params }: StudioPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const [profile, cv, studioWorks] = await Promise.all([
    contentRepository.getProfile(locale),
    contentRepository.listCv(locale),
    contentRepository.listWorks(locale, { medium: "studio" }),
  ]);
  const studioImage = studioWorks[0]?.gallery[0];

  return (
    <>
      <div className={pageStyles.page}>
        <PageIntro eyebrow={dictionary.studio.eyebrow} title={dictionary.studio.title} intro={profile.biography} />
      </div>
      {studioImage ? (
        <figure className={styles.portrait}>
          <Image
            src={studioImage.src}
            alt={studioImage.alt}
            width={studioImage.width}
            height={studioImage.height}
            loading="eager"
            sizes="100vw"
            style={{ objectPosition: `${studioImage.focalPoint.x}% ${studioImage.focalPoint.y}%` }}
          />
          <figcaption className={styles.caption}>
            <span>{studioImage.caption}</span>
            <span>{dictionary.common.imageCredit}: {studioImage.credit} · {dictionary.common.previewOnly}</span>
          </figcaption>
        </figure>
      ) : null}

      <div className={pageStyles.page}>
        <SectionReveal className={styles.profile}>
          <h2>{dictionary.studio.practice}</h2>
          <p>{profile.practice}</p>
        </SectionReveal>

        <section className={styles.bio}>
          <a className="button" href={profile.instagramUrl} target="_blank" rel="noreferrer">
            {dictionary.studio.instagram} ↗
          </a>
          <p>{profile.base}</p>
        </section>

        <section className={styles.cv} aria-labelledby="selected-cv">
          <h2 id="selected-cv" className="section-title">{dictionary.studio.selectedCv}</h2>
          <ol>
            {cv.map((entry) => (
              <li key={entry.id}>
                <span className={styles.year}>{entry.year ?? dictionary.common.notConfirmed}</span>
                <span className={styles.kind}>{entry.kind}</span>
                <strong>{entry.title} — {entry.organization}, {entry.location}</strong>
                <a href={entry.source.url} target="_blank" rel="noreferrer">{dictionary.common.source} ↗</a>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
