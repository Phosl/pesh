import { notFound, permanentRedirect } from "next/navigation";

import { isLocale } from "@/i18n";

interface LegacyMediaKitPageProps {
  params: Promise<{ locale: string }>;
}

export default async function LegacyMediaKitPage({ params }: LegacyMediaKitPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  permanentRedirect(`/${locale}/downloads`);
}
