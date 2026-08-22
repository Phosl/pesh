import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SectionReveal } from "@/components/motion/section-reveal";
import { PageIntro } from "@/components/page-intro";
import type { Locale, LocalizedMediaKitAsset } from "@/domain/content";
import {
  areMediaKitAssetsPublicationReady,
  canExposeDraftMediaKitAssets,
} from "@/domain/publication";
import { getDictionary, isLocale } from "@/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { contentRepository } from "@/server/content";
import { listAllMediaKitAssets } from "@/server/content/media-kit";
import pageStyles from "@/styles/pages.module.scss";

import styles from "./media-kit.module.scss";

export interface DownloadsPageProps {
  params: Promise<{ locale: string }>;
}

function formatByteSize(byteSize: number, locale: Locale): string {
  if (byteSize <= 0) return "—";
  const megabytes = byteSize / 1_048_576;
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(megabytes)} MB`;
}

function formatDate(value: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function fileType(asset: LocalizedMediaKitAsset): "PDF" | "ZIP" {
  return asset.mimeType === "application/pdf" ? "PDF" : "ZIP";
}

export async function generateDownloadsMetadata({
  params,
}: DownloadsPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};

  const dictionary = getDictionary(locale);
  const assets = await listAllMediaKitAssets(contentRepository);

  return buildPageMetadata({
    locale,
    pathname: "/downloads",
    title: `${dictionary.mediaKit.title} — PESH`,
    description: dictionary.mediaKit.intro,
    indexable: areMediaKitAssetsPublicationReady(assets),
  });
}

export async function DownloadsPage({ params }: DownloadsPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const assets = await contentRepository.listMediaKitAssets(locale);
  const isReady = areMediaKitAssetsPublicationReady(assets);
  const allowDraftDownloads = canExposeDraftMediaKitAssets(
    process.env.VERCEL_ENV,
    process.env.NEXT_PUBLIC_SITE_VISIBILITY,
  );

  return (
    <div className={pageStyles.page}>
      <PageIntro
        eyebrow={dictionary.mediaKit.eyebrow}
        title={dictionary.mediaKit.title}
        intro={dictionary.mediaKit.intro}
      />

      {!isReady ? (
        <p className={styles.notice} role="note">
          {dictionary.mediaKit.draftNotice}
        </p>
      ) : null}

      <SectionReveal className={styles.section}>
        <ul className={styles.grid}>
          {assets.map((asset) => {
            const approved = areMediaKitAssetsPublicationReady([asset]);
            const downloadable = approved || allowDraftDownloads;
            const type = fileType(asset);
            const size = formatByteSize(asset.byteSize, locale);
            const downloadLabel = `${dictionary.mediaKit.download} ${asset.title} (${type}${size === "—" ? "" : `, ${size}`})`;

            return (
              <li key={asset.id}>
                <article className={styles.card}>
                  <div className={styles.cardHeader}>
                    <span className={styles.kind}>
                      {dictionary.mediaKit.kinds[asset.kind]}
                    </span>
                    {!approved ? (
                      <span className={styles.badge}>{dictionary.mediaKit.draftBadge}</span>
                    ) : null}
                  </div>

                  <div className={styles.cardBody}>
                    <h2>{asset.title}</h2>
                    <p>{asset.description}</p>
                  </div>

                  <dl className={styles.details} aria-label={dictionary.mediaKit.fileDetails}>
                    <div>
                      <dt>{dictionary.mediaKit.version}</dt>
                      <dd><bdi>{asset.revision}</bdi></dd>
                    </div>
                    <div>
                      <dt>{dictionary.mediaKit.updated}</dt>
                      <dd><bdi>{formatDate(asset.updatedAt, locale)}</bdi></dd>
                    </div>
                    <div>
                      <dt>{type}</dt>
                      <dd><bdi>{size}</bdi></dd>
                    </div>
                  </dl>

                  {downloadable ? (
                    <a
                      className="button"
                      href={asset.href}
                      download={asset.fileName}
                      aria-label={downloadLabel}
                      hrefLang={asset.language === "multi" ? undefined : asset.language}
                    >
                      {dictionary.mediaKit.download} <span aria-hidden="true">↓</span>
                    </a>
                  ) : (
                    <span className={styles.unavailable} aria-disabled="true">
                      {dictionary.mediaKit.unavailable}
                    </span>
                  )}
                </article>
              </li>
            );
          })}
        </ul>
      </SectionReveal>
    </div>
  );
}
