"use client";

import { animated, useReducedMotion, useSpring } from "@react-spring/web";
import Link from "next/link";

import type { Locale, WorkMedium } from "@/domain/content";
import { getDictionary } from "@/i18n";

import styles from "./works.module.scss";

type Filter = WorkMedium | "all";

function FilterLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  const reduceMotion = useReducedMotion();
  const indicator = useSpring({
    opacity: active ? 1 : 0,
    transform: active ? "scaleX(1)" : "scaleX(0)",
    immediate: reduceMotion ?? false,
    config: { tension: 280, friction: 26 },
  });

  return (
    <Link href={href} aria-current={active ? "page" : undefined}>
      {label}
      <animated.span aria-hidden="true" style={indicator} />
    </Link>
  );
}

export function WorkFilters({ locale, active }: { locale: Locale; active: Filter }) {
  const dictionary = getDictionary(locale);
  const filters: readonly Filter[] = ["all", "mural", "ceramic", "print", "studio"];

  return (
    <nav className={styles.filters} aria-label={dictionary.works.title}>
      {filters.map((filter) => (
        <FilterLink
          key={filter}
          href={filter === "all" ? `/${locale}/works` : `/${locale}/works?medium=${filter}`}
          label={dictionary.works.filters[filter]}
          active={filter === active}
        />
      ))}
    </nav>
  );
}
