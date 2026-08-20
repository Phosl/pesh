"use client";

import { useEffect, useRef, useState } from "react";

import {
  resolveHeroMotionMode,
  type HeroMotionMode,
} from "./hero-motion";
import styles from "./hero-grid-canvas.module.scss";

type HeroMotionPreference = HeroMotionMode | "auto";
type RenderState = "poster" | "ready" | "fallback";
type AnimatedHeroMode = Exclude<HeroMotionMode, "still">;

interface NetworkInformation extends EventTarget {
  readonly saveData?: boolean;
}

interface NavigatorWithDeviceHints extends Navigator {
  readonly connection?: NetworkInformation;
  readonly deviceMemory?: number;
}

interface SceneState {
  mode: AnimatedHeroMode | null;
  status: Exclude<RenderState, "poster">;
}

export interface HeroGridCanvasProps {
  className?: string;
  /** Caps automatic motion for editorial or QA needs; it never elevates device capability. */
  mode?: HeroMotionPreference;
}

let webglSupport: boolean | undefined;

function supportsWebGL(): boolean {
  if (webglSupport !== undefined) {
    return webglSupport;
  }

  try {
    const probe = document.createElement("canvas");
    const attributes: WebGLContextAttributes = {
      failIfMajorPerformanceCaveat: true,
      powerPreference: "low-power",
    };
    const context =
      probe.getContext("webgl2", attributes) ??
      probe.getContext("webgl", attributes);

    webglSupport = context !== null;
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglSupport = false;
  }

  return webglSupport;
}

function useAutomaticMotionMode(): HeroMotionMode {
  const [mode, setMode] = useState<HeroMotionMode>("still");

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointer = window.matchMedia("(pointer: coarse)");
    const narrowViewport = window.matchMedia("(max-width: 767px)");
    const deviceNavigator = navigator as NavigatorWithDeviceHints;
    const connection = deviceNavigator.connection;

    const updateMode = () => {
      setMode(
        resolveHeroMotionMode({
          reducedMotion: reducedMotion.matches,
          saveData: connection?.saveData === true,
          webglAvailable: supportsWebGL(),
          coarsePointer: coarsePointer.matches,
          narrowViewport: narrowViewport.matches,
          deviceMemory: deviceNavigator.deviceMemory,
          hardwareConcurrency: deviceNavigator.hardwareConcurrency,
        }),
      );
    };

    const initialFrame = window.requestAnimationFrame(updateMode);
    reducedMotion.addEventListener("change", updateMode);
    coarsePointer.addEventListener("change", updateMode);
    narrowViewport.addEventListener("change", updateMode);
    connection?.addEventListener("change", updateMode);

    return () => {
      window.cancelAnimationFrame(initialFrame);
      reducedMotion.removeEventListener("change", updateMode);
      coarsePointer.removeEventListener("change", updateMode);
      narrowViewport.removeEventListener("change", updateMode);
      connection?.removeEventListener("change", updateMode);
    };
  }, []);

  return mode;
}

function applyMotionPreference(
  automaticMode: HeroMotionMode,
  preferredMode: HeroMotionPreference,
): HeroMotionMode {
  if (preferredMode === "auto" || automaticMode === "still") {
    return automaticMode;
  }

  if (preferredMode === "still" || automaticMode === "light") {
    return preferredMode === "still" ? "still" : "light";
  }

  return preferredMode;
}

export default function HeroGridCanvas({
  className,
  mode: preferredMode = "auto",
}: HeroGridCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const automaticMode = useAutomaticMotionMode();
  const activeMode = applyMotionPreference(automaticMode, preferredMode);
  const [sceneState, setSceneState] = useState<SceneState>({
    mode: null,
    status: "fallback",
  });

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    let active = true;
    let disposeScene: (() => void) | undefined;

    if (activeMode === "still" || !host || !canvas) {
      return;
    }

    void import("./hero-grid-scene")
      .then(({ createHeroGridScene }) => {
        if (!active) {
          return;
        }

        disposeScene = createHeroGridScene({
          canvas,
          host,
          mode: activeMode,
          onFailure: () => {
            if (active) {
              setSceneState({ mode: activeMode, status: "fallback" });
            }
          },
          onReady: () => {
            if (active) {
              setSceneState({ mode: activeMode, status: "ready" });
            }
          },
        });
      })
      .catch(() => {
        if (active) {
          setSceneState({ mode: activeMode, status: "fallback" });
        }
      });

    return () => {
      active = false;
      disposeScene?.();
    };
  }, [activeMode]);

  const renderState: RenderState =
    activeMode === "still" || sceneState.mode !== activeMode ? "poster" : sceneState.status;
  const classes = [styles.root, renderState === "ready" ? styles.ready : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={classes}
      data-hero-motion={activeMode}
      data-hero-render={renderState}
    >
      <div className={styles.poster} />
      <canvas ref={canvasRef} aria-hidden="true" className={styles.canvas} tabIndex={-1} />
    </div>
  );
}
