import Image from "next/image";

import type { LocalizedMediaAsset } from "@/domain/content";
import { focalPointToObjectPosition } from "@/lib/media";

interface MediaImageProps {
  asset: LocalizedMediaAsset;
  eager?: boolean;
  sizes: string;
}

export function MediaImage({ asset, eager = false, sizes }: MediaImageProps) {
  return (
    <Image
      src={asset.src}
      alt={asset.alt}
      width={asset.width}
      height={asset.height}
      loading={eager ? "eager" : "lazy"}
      sizes={sizes}
      style={{ objectPosition: focalPointToObjectPosition(asset.focalPoint) }}
    />
  );
}
