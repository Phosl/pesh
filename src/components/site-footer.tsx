import Link from "next/link";

import type { Locale } from "@/domain/content";
import { getDictionary } from "@/i18n";

import styles from "./site-footer.module.scss";

export function SiteFooter({ locale }: { locale: Locale }) {
  const dictionary = getDictionary(locale);

  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <p>{dictionary.footer.statement}</p>
        <Link className="button button--light" href={`/${locale}/commissions`}>
          {dictionary.nav.commissions}
        </Link>
      </div>
      <div className={styles.bottom}>
        <span>PESH © {new Date().getFullYear()}</span>
        <span>{dictionary.footer.preview}</span>
        <Link href={`/${locale}/media-kit`}>{dictionary.mediaKit.eyebrow}</Link>
        <a href="https://www.instagram.com/pesh_studio/" rel="noreferrer" target="_blank">
          Instagram ↗
        </a>
      </div>
    </footer>
  );
}
