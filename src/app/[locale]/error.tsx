"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { defaultLocale, getDictionary, isLocale } from "@/i18n";

import styles from "./status.module.scss";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const pathname = usePathname();
  const candidate = pathname.split("/").filter(Boolean)[0];
  const locale = candidate && isLocale(candidate) ? candidate : defaultLocale;
  const dictionary = getDictionary(locale);

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className={styles.status}>
      <span className="eyebrow">{dictionary.common.errorLabel}</span>
      <h1>{dictionary.common.errorTitle}</h1>
      <p>{dictionary.common.errorBody}</p>
      <button className="button button--filled" type="button" onClick={reset}>
        {dictionary.common.tryAgain}
      </button>
    </section>
  );
}
