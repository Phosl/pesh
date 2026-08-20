"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { defaultLocale, getDictionary, isLocale } from "@/i18n";

import styles from "./status.module.scss";

export default function NotFound() {
  const pathname = usePathname();
  const candidate = pathname.split("/").filter(Boolean)[0];
  const locale = candidate && isLocale(candidate) ? candidate : defaultLocale;
  const dictionary = getDictionary(locale);

  return (
    <section className={styles.status}>
      <span className="eyebrow">404</span>
      <h1>{dictionary.common.notFoundTitle}</h1>
      <p>{dictionary.common.notFoundBody}</p>
      <Link className="button button--filled" href={`/${locale}/works`}>
        {dictionary.common.viewAllWorks}
      </Link>
    </section>
  );
}
