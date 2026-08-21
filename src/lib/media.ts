import type { FocalPoint } from "@/domain/content";

export function focalPointToObjectPosition(point: FocalPoint): string {
  return `${point.x * 100}% ${point.y * 100}%`;
}
