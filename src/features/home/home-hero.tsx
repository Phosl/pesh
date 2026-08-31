import Image from "next/image";
import Link from "next/link";

import { HeroReveal } from "@/components/hero/hero-reveal";
import type { Locale, LocalizedWork } from "@/domain/content";
import { getDictionary } from "@/i18n";
import { focalPointToObjectPosition } from "@/lib/media";

import { HeroScene } from "./hero-scene";
import styles from "./home.module.scss";

export function HomeHero({ locale, work }: { locale: Locale; work: LocalizedWork }) {
  const dictionary = getDictionary(locale);
  const image = work.gallery[0];

  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <HeroScene />
      <div className={styles.heroGrid}>
        <div className={styles.heroCopy}>
          <span className="eyebrow">{dictionary.home.eyebrow}</span>
          <h1 id="home-title" className={styles.heroHeading}>
            <span className={styles.wordmark} data-wordmark>PESH</span>
            <span className={styles.heroTitle}>{dictionary.home.title}</span>
          </h1>
          <p>{dictionary.home.intro}</p>
          <div className={styles.heroActions}>
            <Link className="button button--filled" href={`/${locale}/commissions`}>
              {dictionary.home.commissionCta}
            </Link>
            <Link className="button" href={`/${locale}/shop`}>
              {dictionary.home.availableWorksCta}
            </Link>
          </div>
        </div>

        <HeroReveal className={styles.heroArtwork}>
          <Link href={`/${locale}/works/${work.slug}`} aria-label={`${dictionary.common.viewProject}: ${work.title}`}>
            {image ? (
              <Image
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                sizes="(min-width: 48rem) 62vw, 100vw"
                loading="eager"
                style={{ objectPosition: focalPointToObjectPosition(image.focalPoint) }}
              />
            ) : null}
            <span className={styles.artworkCaption}>
              <strong>{work.title}</strong>
              <span>
                {work.location} · {work.year ?? dictionary.common.notConfirmed} · {dictionary.common.imageCredit}: {image?.credit}
              </span>
            </span>
          </Link>
        </HeroReveal>
      </div>
    </section>
  );
}
