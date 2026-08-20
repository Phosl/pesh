import Link from "next/link";

import { MediaImage } from "@/components/media-image";
import type { Locale, LocalizedProduct } from "@/domain/content";
import { getDictionary } from "@/i18n";

import styles from "./shop.module.scss";

function formatPrice(priceCents: number, currency: string, locale: Locale): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(priceCents / 100);
}

export function ProductCard({ locale, product, eager = false }: { locale: Locale; product: LocalizedProduct; eager?: boolean }) {
  const dictionary = getDictionary(locale);
  const image = product.media;

  return (
    <article className={styles.card}>
      <figure className={styles.media}>
        <MediaImage asset={image} eager={eager} sizes="(min-width: 48rem) 48vw, 100vw" />
        <span className="preview-pill">Demo · {dictionary.common.previewOnly}</span>
        <figcaption className={styles.credit}>
          {dictionary.common.imageCredit}: {image.credit}
        </figcaption>
      </figure>
      <div className={styles.copy}>
        <div>
          <h2>{product.name}</h2>
          <p>{product.description}</p>
        </div>
        <dl>
          <div>
            <dt>{dictionary.shop.edition}</dt>
            <dd>{product.edition}</dd>
          </div>
          <div>
            <dt>EUR</dt>
            <dd>{formatPrice(product.priceCents, product.currency, locale)}</dd>
          </div>
        </dl>
        <Link className="button" href={`/${locale}/commissions?product=${product.id}`}>
          {dictionary.shop.requestWork}
        </Link>
      </div>
    </article>
  );
}
