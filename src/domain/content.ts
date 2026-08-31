export type Locale = "en" | "it" | "he";

export type LocalizedText = Readonly<Record<Locale, string>>;

export type WorkMedium = "mural" | "ceramic" | "print" | "studio";

export type EditorialStatus = "draft" | "published";

export type FactStatus = "verified" | "partially-verified" | "unconfirmed";

export type RightsStatus = "approved" | "preview-only" | "unknown";

export type AssetApprovalStatus = "draft" | "approved";

export type MediaKitAssetKind =
  | "brandbook"
  | "brochure"
  | "logo-pack"
  | "video"
  | "instagram-kit";

export type MediaKitAssetMimeType =
  | "application/pdf"
  | "application/zip"
  | "video/mp4";

export interface MediaKitVideoPreview {
  readonly posterHref: string;
  readonly posterByteSize: number;
  readonly posterSha256: string;
  readonly posterMimeType: "image/jpeg";
  readonly width: number;
  readonly height: number;
  readonly durationSeconds: number;
}

export interface MediaKitSourceRecord {
  readonly id: string;
  readonly label: string;
  readonly credit: string;
  readonly rightsStatus: RightsStatus;
}

export interface BrandAssetRecord {
  readonly id: string;
  readonly src: string;
  readonly sourceUrl: string;
  readonly width: number;
  readonly height: number;
  readonly approvalStatus: AssetApprovalStatus;
}

export interface MediaKitAssetRecord {
  readonly id: string;
  readonly kind: MediaKitAssetKind;
  readonly title: LocalizedText;
  readonly description: LocalizedText;
  readonly language: Locale | "multi";
  readonly fileName: string;
  readonly href: string;
  readonly mimeType: MediaKitAssetMimeType;
  readonly byteSize: number;
  readonly sha256: string;
  readonly revision: string;
  readonly updatedAt: string;
  readonly approvalStatus: AssetApprovalStatus;
  readonly videoPreview?: MediaKitVideoPreview;
  /** IDs resolved from the public media, brand or private source fixture registries. */
  readonly sourceMediaIds: readonly (
    | MediaAsset["id"]
    | BrandAssetRecord["id"]
  )[];
  readonly sortOrder: number;
}

export type SourceKind = "artist" | "institution" | "editorial" | "social";

export interface FocalPoint {
  readonly x: number;
  readonly y: number;
}

export interface SourceRecord {
  readonly id: string;
  readonly label: string;
  readonly publisher: string;
  readonly url: string;
  readonly kind: SourceKind;
  readonly accessedAt: string;
}

export interface MediaAsset {
  readonly id: string;
  readonly src: string;
  readonly width: number;
  readonly height: number;
  readonly alt: LocalizedText;
  readonly caption: LocalizedText;
  readonly credit: string;
  readonly sourceUrl: string;
  readonly focalPoint: FocalPoint;
  readonly rightsStatus: RightsStatus;
}

export interface CreditRecord {
  readonly role: LocalizedText;
  readonly name: string;
}

export type WorkPalette =
  | readonly [string, string]
  | readonly [string, string, string];

export interface WorkRecord {
  readonly id: string;
  readonly slug: string;
  readonly medium: WorkMedium;
  readonly title: LocalizedText;
  readonly summary: LocalizedText;
  readonly description: LocalizedText;
  readonly location: LocalizedText;
  readonly year: number | null;
  readonly technique: LocalizedText;
  readonly palette: WorkPalette;
  readonly gallery: readonly MediaAsset[];
  readonly credits: readonly CreditRecord[];
  readonly sources: readonly SourceRecord[];
  readonly editorialStatus: EditorialStatus;
  readonly factsStatus: FactStatus;
  readonly featured: boolean;
  readonly sortOrder: number;
}

export type ProductAvailability =
  | "preview"
  | "available"
  | "made-to-order"
  | "sold-out";

export type PriceStatus = "preview" | "approved";

export interface ProductRecord {
  readonly id: string;
  readonly slug: string;
  readonly workId: WorkRecord["id"];
  readonly name: LocalizedText;
  readonly description: LocalizedText;
  readonly priceCents: number;
  readonly currency: "EUR";
  readonly priceStatus: PriceStatus;
  readonly edition: LocalizedText;
  readonly availability: ProductAvailability;
  readonly demo: boolean;
  readonly media: MediaAsset;
  readonly sortOrder: number;
}

export interface SiteProfile {
  readonly name: string;
  readonly artistName: string;
  readonly base: LocalizedText;
  readonly biography: LocalizedText;
  readonly practice: LocalizedText;
  readonly instagramUrl: string;
  readonly sources: readonly SourceRecord[];
}

export type CvEntryKind = "education" | "project" | "exhibition" | "press";

export interface CvEntry {
  readonly id: string;
  readonly year: number | null;
  readonly kind: CvEntryKind;
  readonly title: LocalizedText;
  readonly organization: string;
  readonly location: LocalizedText;
  readonly source: SourceRecord;
  readonly factsStatus: FactStatus;
  readonly sortOrder: number;
}

export interface LocalizedMediaAsset
  extends Omit<MediaAsset, "alt" | "caption"> {
  readonly alt: string;
  readonly caption: string;
}

export interface LocalizedCreditRecord {
  readonly role: string;
  readonly name: string;
}

export interface LocalizedWork
  extends Omit<
    WorkRecord,
    | "title"
    | "summary"
    | "description"
    | "location"
    | "technique"
    | "gallery"
    | "credits"
  > {
  readonly title: string;
  readonly summary: string;
  readonly description: string;
  readonly location: string;
  readonly technique: string;
  readonly gallery: readonly LocalizedMediaAsset[];
  readonly credits: readonly LocalizedCreditRecord[];
}

export interface LocalizedProduct
  extends Omit<ProductRecord, "name" | "description" | "edition" | "media"> {
  readonly name: string;
  readonly description: string;
  readonly edition: string;
  readonly media: LocalizedMediaAsset;
}

export interface LocalizedSiteProfile
  extends Omit<SiteProfile, "base" | "biography" | "practice"> {
  readonly base: string;
  readonly biography: string;
  readonly practice: string;
}

export interface LocalizedCvEntry
  extends Omit<CvEntry, "title" | "location"> {
  readonly title: string;
  readonly location: string;
}

export interface LocalizedMediaKitAsset
  extends Omit<MediaKitAssetRecord, "title" | "description"> {
  readonly title: string;
  readonly description: string;
}

export interface WorkQuery {
  readonly medium?: WorkMedium | "all";
  readonly featured?: boolean;
}

export interface AdjacentWorks {
  readonly previous: LocalizedWork | null;
  readonly next: LocalizedWork | null;
}

export interface ContentRepository {
  getProfile(locale: Locale): Promise<LocalizedSiteProfile>;
  listWorks(
    locale: Locale,
    query?: WorkQuery,
  ): Promise<readonly LocalizedWork[]>;
  getWorkBySlug(locale: Locale, slug: string): Promise<LocalizedWork | null>;
  getAdjacentWorks(locale: Locale, slug: string): Promise<AdjacentWorks>;
  listProducts(locale: Locale): Promise<readonly LocalizedProduct[]>;
  listCv(locale: Locale): Promise<readonly LocalizedCvEntry[]>;
  listMediaKitAssets(locale: Locale): Promise<readonly LocalizedMediaKitAsset[]>;
}
