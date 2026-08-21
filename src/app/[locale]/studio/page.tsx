import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageIntro } from "@/components/page-intro";
import { SectionReveal } from "@/components/motion/section-reveal";
import { StructuredData } from "@/components/structured-data";
import { getDictionary, isLocale } from "@/i18n";
import { focalPointToObjectPosition } from "@/lib/media";
import { buildPageMetadata, getSeoCopy } from "@/lib/seo";
import { buildStudioStructuredData } from "@/lib/structured-data";
import { contentRepository } from "@/server/content";
import pageStyles from "@/styles/pages.module.scss";
import styles from "@/features/studio/studio.module.scss";

interface StudioPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: StudioPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = getSeoCopy(locale).studio;
  return buildPageMetadata({
    locale,
    pathname: "/studio",
    title: copy.title,
    description: copy.description,
    type: "profile",
  });
}

export default async function StudioPage({ params }: StudioPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const copy = getSeoCopy(locale).studio;
  const [profile, cv, studioWorks] = await Promise.all([
    contentRepository.getProfile(locale),
    contentRepository.listCv(locale),
    contentRepository.listWorks(locale, { medium: "studio" }),
  ]);
  const studioImage = studioWorks[0]?.gallery[0];

  return (
    <>
      <StructuredData
        data={buildStudioStructuredData(
          profile,
          locale,
          copy.title,
          copy.description,
        )}
      />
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
            style={{ objectPosition: focalPointToObjectPosition(studioImage.focalPoint) }}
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
          <div className={styles.actions}>
            <Link className="button" href={`/${locale}/downloads`}>
              {dictionary.studio.mediaKitCta}
            </Link>
            <a className="button" href={profile.instagramUrl} target="_blank" rel="noreferrer">
              {dictionary.studio.instagram} ↗
            </a>
          </div>
          <p>{profile.base}</p>
        </section>

        <section className={styles.sources} aria-labelledby="profile-sources">
          <h2 id="profile-sources" className="section-title">{dictionary.common.sources}</h2>
          <ul>
            {profile.sources.map((source) => (
              <li key={source.id}>
                <a href={source.url} target="_blank" rel="noreferrer">
                  <bdi>{source.publisher}: {source.label}</bdi> <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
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
