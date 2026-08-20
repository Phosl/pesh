import { describe, expect, it } from "vitest";

import { resolveHeroMotionMode, type HeroMotionSignals } from "@/components/hero/hero-motion";

const capableDesktop: HeroMotionSignals = {
  reducedMotion: false,
  saveData: false,
  webglAvailable: true,
  coarsePointer: false,
  narrowViewport: false,
  deviceMemory: 8,
  hardwareConcurrency: 8,
};

describe("resolveHeroMotionMode", () => {
  it("uses the still poster for accessibility, data, and WebGL constraints", () => {
    expect(resolveHeroMotionMode({ ...capableDesktop, reducedMotion: true })).toBe("still");
    expect(resolveHeroMotionMode({ ...capableDesktop, saveData: true })).toBe("still");
    expect(resolveHeroMotionMode({ ...capableDesktop, webglAvailable: false })).toBe("still");
  });

  it("uses the still poster for very limited hardware", () => {
    expect(resolveHeroMotionMode({ ...capableDesktop, deviceMemory: 2 })).toBe("still");
    expect(resolveHeroMotionMode({ ...capableDesktop, hardwareConcurrency: 2 })).toBe("still");
  });

  it("uses the lighter scene for mobile and modest hardware", () => {
    expect(resolveHeroMotionMode({ ...capableDesktop, coarsePointer: true })).toBe("light");
    expect(resolveHeroMotionMode({ ...capableDesktop, narrowViewport: true })).toBe("light");
    expect(resolveHeroMotionMode({ ...capableDesktop, deviceMemory: 4 })).toBe("light");
  });

  it("uses the full scene only on a capable desktop", () => {
    expect(resolveHeroMotionMode(capableDesktop)).toBe("full");
  });
});
