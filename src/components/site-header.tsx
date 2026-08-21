"use client";

import { animated, useReducedMotion, useSpring } from "@react-spring/web";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import type { Locale } from "@/domain/content";
import { getDictionary, locales, localizePath } from "@/i18n";

import styles from "./site-header.module.scss";

interface SiteHeaderProps {
  locale: Locale;
}

function setPageInert(isInert: boolean) {
  document.querySelectorAll<HTMLElement>("main, footer").forEach((element) => {
    element.inert = isInert;
  });
}

interface LanguageLinksProps {
  currentLocale: Locale;
  label: string;
  onNavigate: () => void;
  pathname: string;
  suffix: string;
}

function LanguageLinks({ currentLocale, label, onNavigate, pathname, suffix }: LanguageLinksProps) {
  return (
    <nav className={styles.languages} aria-label={label}>
      {locales.map((item) => (
        <Link
          key={item}
          href={`${localizePath(pathname, item)}${suffix}`}
          hrefLang={item}
          lang={item}
          aria-current={item === currentLocale ? "page" : undefined}
          onClick={onNavigate}
        >
          {item.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}

function LanguageNavigation(props: Omit<LanguageLinksProps, "suffix">) {
  const searchParams = useSearchParams();
  const [hash, setHash] = useState("");

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [props.pathname]);

  const query = searchParams.toString();
  return <LanguageLinks {...props} suffix={`${query ? `?${query}` : ""}${hash}`} />;
}

export function SiteHeader({ locale }: SiteHeaderProps) {
  const dictionary = getDictionary(locale);
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuNavRef = useRef<HTMLElement>(null);
  const firstMenuLinkRef = useRef<HTMLAnchorElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const menuStyle = useSpring({
    opacity: isOpen ? 1 : 0,
    transform: isOpen ? "translateY(0%)" : "translateY(-2%)",
    immediate: reduceMotion ?? false,
    config: { tension: 260, friction: 28 },
  });

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const handleDesktop = () => {
      if (desktop.matches) {
        setIsOpen(false);
        setPageInert(false);
      }
    };

    desktop.addEventListener("change", handleDesktop);
    return () => {
      desktop.removeEventListener("change", handleDesktop);
      setPageInert(false);
    };
  }, []);

  const closeMenu = (restoreFocus = false) => {
    setIsOpen(false);
    setPageInert(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => menuButtonRef.current?.focus());
    }
  };

  const openMenu = () => {
    setIsOpen(true);
    setPageInert(true);
    window.requestAnimationFrame(() => firstMenuLinkRef.current?.focus());
  };

  const toggleMenu = () => {
    if (isOpen) closeMenu(true);
    else openMenu();
  };

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!isOpen) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
      return;
    }

    if (event.key !== "Tab") return;
    const menuLinks = Array.from(
      menuNavRef.current?.querySelectorAll<HTMLAnchorElement>("a[href]") ?? [],
    );
    const focusable = menuButtonRef.current
      ? [menuButtonRef.current, ...menuLinks]
      : menuLinks;
    const first = focusable[0];
    const last = focusable.at(-1);

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  const navigation = [
    [dictionary.nav.works, `/${locale}/works`],
    [dictionary.nav.shop, `/${locale}/shop`],
    [dictionary.nav.studio, `/${locale}/studio`],
    [dictionary.nav.commissions, `/${locale}/commissions`],
    [dictionary.nav.downloads, `/${locale}/downloads`],
  ] as const;
  const isCurrentHref = (href: string) =>
    pathname === href || (href.endsWith("/works") && pathname.startsWith(`${href}/`));

  return (
    <>
      <header
        className={styles.header}
        data-menu-open={isOpen}
        onKeyDown={handleMenuKeyDown}
      >
        <div className={styles.inner}>
          <Link
            className={styles.wordmark}
            href={`/${locale}`}
            aria-label={`${dictionary.nav.home} — PESH`}
            onClick={() => closeMenu()}
          >
            PESH
          </Link>

          <nav
            className={styles.desktopNav}
            aria-label={dictionary.common.primaryNavigation}
          >
            {navigation.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                aria-current={isCurrentHref(href) ? "page" : undefined}
                onClick={() => closeMenu()}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className={styles.actions}>
            <Suspense
              fallback={(
                <LanguageLinks
                  currentLocale={locale}
                  label={dictionary.common.languageNavigation}
                  pathname={pathname}
                  suffix=""
                  onNavigate={() => closeMenu()}
                />
              )}
            >
              <LanguageNavigation
                currentLocale={locale}
                label={dictionary.common.languageNavigation}
                pathname={pathname}
                onNavigate={() => closeMenu()}
              />
            </Suspense>
            <button
              ref={menuButtonRef}
              className={styles.menuButton}
              type="button"
              aria-controls="mobile-navigation"
              aria-expanded={isOpen}
              onClick={toggleMenu}
            >
              {isOpen ? dictionary.nav.close : dictionary.nav.menu}
            </button>
          </div>
        </div>
      </header>
      <animated.nav
        ref={menuNavRef}
        id="mobile-navigation"
        className={styles.mobileNav}
        style={menuStyle}
        data-open={isOpen}
        aria-hidden={!isOpen}
        aria-label={dictionary.common.mobileNavigation}
        onKeyDown={handleMenuKeyDown}
      >
        <div className={styles.mobileLinks}>
          {navigation.map(([label, href], index) => (
            <Link
              ref={index === 0 ? firstMenuLinkRef : undefined}
              key={href}
              href={href}
              aria-current={isCurrentHref(href) ? "page" : undefined}
              tabIndex={isOpen ? 0 : -1}
              onClick={() => closeMenu()}
            >
              <span aria-hidden="true">0{index + 1}</span>
              {label}
            </Link>
          ))}
        </div>
      </animated.nav>
    </>
  );
}
