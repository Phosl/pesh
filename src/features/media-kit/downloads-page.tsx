import type { Metadata } from "next";
import Link from "next/link";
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

function fileType(asset: LocalizedMediaKitAsset): "PDF" | "ZIP" | "MP4" {
  if (asset.mimeType === "application/pdf") return "PDF";
  if (asset.mimeType === "application/zip") return "ZIP";
  return "MP4";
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
  const videoAsset = assets.find((asset) => asset.kind === "video");
  const videoApproved = videoAsset
    ? areMediaKitAssetsPublicationReady([videoAsset])
    : false;
  const videoAvailable = videoAsset
    ? videoApproved || allowDraftDownloads
    : false;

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

      <nav className={styles.toolkitIndex} aria-label="Toolkit sections">
        <a href="#logo-pack">
          <span>01</span>
          <strong>Logo</strong>
          <small>Vector and raster files</small>
        </a>
        <Link href={`/${locale}`} aria-label="Open PESH website">
          <span>02</span>
          <strong>Website</strong>
          <small>Open the live portfolio ↗</small>
        </Link>
        <a href="#video">
          <span>03</span>
          <strong>Video</strong>
          <small>Watch the campaign reel</small>
        </a>
        <a href="#instagram-kit">
          <span>04</span>
          <strong>Instagram kit</strong>
          <small>September review package</small>
        </a>
      </nav>

      {videoAsset ? (
        <SectionReveal>
          <section className={styles.videoSection} id="video" aria-labelledby="video-title">
            <figure className={styles.videoFrame}>
              {videoAvailable && videoAsset.videoPreview ? (
                <video
                  aria-label={`${videoAsset.title}. ${videoAsset.description}`}
                  controls
                  height={videoAsset.videoPreview.height}
                  playsInline
                  poster={videoAsset.videoPreview.posterHref}
                  preload="none"
                  width={videoAsset.videoPreview.width}
                >
                  <source src={videoAsset.href} type={videoAsset.mimeType} />
                  <a href={videoAsset.href}>
                    {dictionary.mediaKit.download} {videoAsset.title}
                  </a>
                </video>
              ) : (
                <span className={styles.unavailable} aria-disabled="true">
                  {dictionary.mediaKit.unavailable}
                </span>
              )}
              <figcaption className="sr-only">{videoAsset.description}</figcaption>
            </figure>

            <div className={styles.videoCopy}>
              <div className={styles.cardHeader}>
                <span className={styles.kind}>{dictionary.mediaKit.kinds.video}</span>
                {!videoApproved ? (
                  <span className={styles.badge}>{dictionary.mediaKit.draftBadge}</span>
                ) : null}
              </div>
              <div className={styles.cardBody}>
                <h2 id="video-title">{videoAsset.title}</h2>
                <p>{videoAsset.description}</p>
              </div>
              <dl className={styles.details} aria-label={dictionary.mediaKit.fileDetails}>
                <div>
                  <dt>{dictionary.mediaKit.version}</dt>
                  <dd><bdi>{videoAsset.revision}</bdi></dd>
                </div>
                <div>
                  <dt>{dictionary.mediaKit.updated}</dt>
                  <dd><bdi>{formatDate(videoAsset.updatedAt, locale)}</bdi></dd>
                </div>
                <div>
                  <dt>MP4</dt>
                  <dd><bdi>{formatByteSize(videoAsset.byteSize, locale)}</bdi></dd>
                </div>
              </dl>
              {videoAvailable ? (
                <a
                  className="button"
                  href={videoAsset.href}
                  download={videoAsset.fileName}
                  aria-label={`${dictionary.mediaKit.download} ${videoAsset.title} (MP4, ${formatByteSize(videoAsset.byteSize, locale)})`}
                >
                  {dictionary.mediaKit.download} <span aria-hidden="true">↓</span>
                </a>
              ) : null}
            </div>
          </section>
        </SectionReveal>
      ) : null}

      <SectionReveal className={styles.section}>
        <ul className={styles.grid}>
          {assets.filter((asset) => asset.kind !== "video").map((asset) => {
            const approved = areMediaKitAssetsPublicationReady([asset]);
            const downloadable = approved || allowDraftDownloads;
            const type = fileType(asset);
            const size = formatByteSize(asset.byteSize, locale);
            const downloadLabel = `${dictionary.mediaKit.download} ${asset.title} (${type}${size === "—" ? "" : `, ${size}`})`;

            return (
              <li id={asset.kind} key={asset.id}>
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
