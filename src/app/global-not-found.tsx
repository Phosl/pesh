import type { Metadata } from "next";
import Link from "next/link";

import "@fontsource-variable/instrument-sans";
import "@/styles/globals.scss";
import styles from "@/app/[locale]/status.module.scss";

export const metadata: Metadata = {
  title: "Page not found — PESH",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <main>
          <section className={styles.status}>
            <span className="eyebrow">404</span>
            <h1>Page not found</h1>
            <p>This page may have moved or may not be part of the current preview.</p>
            <Link className="button button--filled" href="/en/works">
              View all works
            </Link>
          </section>
        </main>
      </body>
    </html>
  );
}
