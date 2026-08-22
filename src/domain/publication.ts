import type {
  AssetApprovalStatus,
  EditorialStatus,
  FactStatus,
  PriceStatus,
  ProductAvailability,
  RightsStatus,
} from "@/domain/content";

interface MediaKitPublicationCandidate {
  readonly approvalStatus: AssetApprovalStatus;
  readonly byteSize: number;
  readonly fileName: string;
  readonly href: string;
  readonly mimeType: "application/pdf" | "application/zip";
  readonly revision: string;
  readonly sha256: string;
  readonly sourceMediaIds: readonly string[];
}

interface PublicationMediaCandidate {
  readonly rightsStatus: RightsStatus;
}

interface WorkPublicationCandidate {
  readonly editorialStatus: EditorialStatus;
  readonly factsStatus: FactStatus;
  readonly gallery: readonly PublicationMediaCandidate[];
}

interface ProductPublicationCandidate {
  readonly availability: ProductAvailability;
  readonly demo: boolean;
  readonly media: PublicationMediaCandidate;
  readonly priceCents: number;
  readonly priceStatus: PriceStatus;
}

export function canExposeDraftMediaKitAssets(
  vercelEnvironment: string | undefined,
  siteVisibility: string | undefined,
): boolean {
  return vercelEnvironment !== "production" || siteVisibility !== "public";
}

export function isWorkPublicationReady(
  work: WorkPublicationCandidate,
): boolean {
  return (
    work.editorialStatus === "published" &&
    work.factsStatus === "verified" &&
    work.gallery.length > 0 &&
    work.gallery.every((image) => image.rightsStatus === "approved")
  );
}

export function isProductPublicationReady(
  product: ProductPublicationCandidate,
): boolean {
  return (
    !product.demo &&
    product.priceStatus === "approved" &&
    product.availability !== "preview" &&
    product.media.rightsStatus === "approved" &&
    product.priceCents > 0
  );
}

export function isMediaKitAssetPublicationReady(
  asset: MediaKitPublicationCandidate,
): boolean {
  const expectedExtension =
    asset.mimeType === "application/pdf" ? ".pdf" : ".zip";
  const hasVersionedFileName = /-v\d+(?:-\d{4}-\d{2})?\.(?:pdf|zip)$/u.test(
    asset.fileName,
  );

  return (
    asset.approvalStatus === "approved" &&
    asset.byteSize > 0 &&
    /^[a-f0-9]{64}$/u.test(asset.sha256) &&
    /^\d+\.\d+$/u.test(asset.revision) &&
    hasVersionedFileName &&
    asset.fileName.endsWith(expectedExtension) &&
    asset.href === `/downloads/pesh/${asset.fileName}` &&
    asset.sourceMediaIds.length > 0
  );
}

export function areMediaKitAssetsPublicationReady(
  assets: readonly MediaKitPublicationCandidate[],
): boolean {
  return assets.length > 0 && assets.every(isMediaKitAssetPublicationReady);
}
