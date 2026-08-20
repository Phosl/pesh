"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";

import styles from "./hero-reveal.module.scss";

export interface HeroRevealProps {
  children: ReactNode;
  className?: string;
}

export function HeroReveal({ children, className }: HeroRevealProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        root,
        { clipPath: "inset(0 0 100% 0)", willChange: "clip-path" },
        {
          clipPath: "inset(0 0 0% 0)",
          duration: 1.15,
          ease: "power3.inOut",
          onComplete: () => {
            gsap.set(root, { clearProps: "clipPath,willChange" });
          },
        },
      );
    }, root);

    return () => context.revert();
  }, []);

  return (
    <div
      ref={rootRef}
      className={[styles.reveal, className].filter(Boolean).join(" ")}
      data-hero-reveal="clip"
    >
      {children}
    </div>
  );
}
