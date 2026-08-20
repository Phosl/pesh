import Link from "next/link";
import type { CSSProperties } from "react";

import type { Locale, LocalizedWork } from "@/domain/content";
import { MediaImage } from "@/components/media-image";
import { getDictionary } from "@/i18n";

import styles from "./works.module.scss";

interface WorkCardProps {
  locale: Locale;
  work: LocalizedWork;
  index?: number;
}

export function WorkCard({ locale, work, index = 0 }: WorkCardProps) {
  const dictionary = getDictionary(locale);
  const image = work.gallery[0];
  const paletteStyle = {
    "--project-a": work.palette[0],
    "--project-b": work.palette[1],
  } as CSSProperties;

  return (
    <article className={styles.card} style={paletteStyle}>
      <Link className={styles.cardLink} href={`/${locale}/works/${work.slug}`}>
        <figure className={styles.cardMedia}>
          {image ? (
            <MediaImage asset={image} eager={index === 0} sizes="(min-width: 48rem) 48vw, 100vw" />
          ) : null}
          <span className={styles.index} aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          {image ? (
            <figcaption className={styles.cardCredit}>
              {dictionary.common.imageCredit}: {image.credit}
            </figcaption>
          ) : null}
        </figure>
        <div className={styles.cardText}>
          <div>
            <span className={styles.medium}>{dictionary.works.filters[work.medium]}</span>
            <h2>{work.title}</h2>
          </div>
          <p>
            {work.location} {work.year ? `— ${work.year}` : ""}
          </p>
          <span className={styles.view}>{dictionary.common.viewProject} ↗</span>
        </div>
      </Link>
    </article>
  );
}
