"use client";

import dynamic from "next/dynamic";

const HeroGridCanvas = dynamic(() => import("@/components/hero/hero-grid-canvas"), {
  ssr: false,
});

export function HeroScene() {
  return <HeroGridCanvas mode="auto" />;
}
