import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from "@/lib/site";
import "@fontsource-variable/instrument-sans";
import "@/styles/globals.scss";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  robots: { index: false, follow: false },
};

export default function EntryLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
