export const HERO_MOTION_MODES = ["full", "light", "still"] as const;

export type HeroMotionMode = (typeof HERO_MOTION_MODES)[number];

export interface HeroMotionSignals {
  reducedMotion: boolean;
  saveData: boolean;
  webglAvailable: boolean;
  coarsePointer: boolean;
  narrowViewport: boolean;
  deviceMemory?: number;
  hardwareConcurrency?: number;
}

/**
 * Chooses the least expensive presentation when a device gives us a clear
 * signal that continuous WebGL would be inappropriate.
 */
export function resolveHeroMotionMode({
  reducedMotion,
  saveData,
  webglAvailable,
  coarsePointer,
  narrowViewport,
  deviceMemory,
  hardwareConcurrency,
}: HeroMotionSignals): HeroMotionMode {
  if (
    reducedMotion ||
    saveData ||
    !webglAvailable ||
    (deviceMemory !== undefined && deviceMemory <= 2) ||
    (hardwareConcurrency !== undefined && hardwareConcurrency <= 2)
  ) {
    return "still";
  }

  if (
    coarsePointer ||
    narrowViewport ||
    (deviceMemory !== undefined && deviceMemory <= 4) ||
    (hardwareConcurrency !== undefined && hardwareConcurrency <= 4)
  ) {
    return "light";
  }

  return "full";
}
