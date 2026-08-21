import type { BrandAssetRecord } from "@/domain/content";

export const brandAssets = [
  {
    id: "brand-source-pesh-cargo-wordmark-902x563",
    src: "brand/pesh-logo-pack-v1-2026-08/reference/pesh-cargo-source-902x563.png",
    sourceUrl: "https://freight.cargo.site/w/902/i/F2854150973250691022337476066459/pesh-logo-01.png",
    width: 902,
    height: 563,
    approvalStatus: "draft",
  },
] as const satisfies readonly BrandAssetRecord[];
