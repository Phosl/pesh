import type {
  ContentRepository,
  LocalizedMediaKitAsset,
} from "@/domain/content";
import { contentLocales } from "@/i18n";

export async function listAllMediaKitAssets(
  repository: ContentRepository,
): Promise<readonly LocalizedMediaKitAsset[]> {
  const localizedAssets = await Promise.all(
    contentLocales.map((locale) => repository.listMediaKitAssets(locale)),
  );

  return [
    ...new Map(
      localizedAssets.flat().map((asset) => [asset.id, asset] as const),
    ).values(),
  ];
}
