import type {
  EditorialStatus,
  FactStatus,
  PriceStatus,
  ProductAvailability,
  RightsStatus,
} from "@/domain/content";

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
