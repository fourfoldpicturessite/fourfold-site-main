"use client";

import Link from "next/link";
import { usePagePath } from "@/lib/usePagePath";
import { useEffect, useId, useRef, useState } from "react";
import Container from "@/components/common/Container";
import Logo from "@/components/common/Logo";
import RollingLabel from "@/components/common/RollingLabel";
import Menu, { PANEL_CLOSE_MS } from "@/components/layout/Menu";
import { ROUTES, SITE_NAME, SITE_SHORT_NAME } from "@/lib/constants";
import { pauseScroll, resumeScroll } from "@/lib/lenis";
import { cn } from "@/lib/utils";
import { useSiteSettings } from "./SiteSettingsProvider";

/**
 * The brand words set letter by letter, so the opening can bring them in one at a time
 * (`--i` counts on across both words). Inert unless an opening style animates them.
 */
function IntroLetters({ text, offset = 0 }: { text: string; offset?: number }) {
  return Array.from(text).map((letter, index) => (
    <span
      key={index}
      data-intro-letter
      // Room for glyphs that reach past their box (the hook of Abril's "f"), so the animation
      // doesn't clip them; the negative margin keeps the spacing unchanged.
      className="-m-[0.4em] inline-block p-[0.4em]"
      style={{ "--i": offset + index } as React.CSSProperties}
    >
      {letter}
    </span>
  ));
}

/**
 * Corner labels in the brand's sans (Futura, as in "PICTURES"): small, widely tracked capitals
 * whose letters roll on hover.
 */
// The ::after reaches past the small capitals so the label is an easy thumb-sized target (~44px).
const CORNER_LABEL =
  "group relative pointer-events-auto cursor-pointer after:absolute after:-inset-x-3 after:-inset-y-4 after:content-[''] font-brand-sub text-xs leading-none font-medium tracking-[0.22em] uppercase md:text-[0.9375rem]";

/**
 * Four corners: Fourfold top-left, MENU top-right, INQUIRE bottom-left, PICTURES bottom-right.
 * Hovering INQUIRE slides the studio's email out beside it, one click from writing. Pages whose
 * bottom-left edge is already in use (a couple's gallery, the portfolio's own menu) move INQUIRE
 * to the bottom-right corner; the inquiry page drops it.
 */
export default function Navbar() {
  const pathname = usePagePath();
  const settings = useSiteSettings();
  const menuId = useId();
  // Tied to the page it was opened on, so any navigation closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  // Home and the couples index centre the feather logo at the top; the other pages keep it
  // top-left with MENU top-right, and a couple's gallery centres it itself.
  const wallHome = pathname === ROUTES.HOME;
  // On the home page the centred logo would sit on the footer's closing line, so it fades out
  // while the footer reaches the top of the screen, and back in on the way up.
  const [overFooter, setOverFooter] = useState(false);
  useEffect(() => {
    if (!wallHome) return;
    const footer = document.querySelector("[data-site-footer]");
    if (!footer) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOverFooter(entry.isIntersecting),
      // Only the band at the very top of the screen, where the logo sits.
      { rootMargin: "0px 0px -88% 0px" },
    );
    observer.observe(footer);
    return () => {
      observer.disconnect();
      setOverFooter(false);
    };
  }, [wallHome]);
  const centredLogo = wallHome || pathname === ROUTES.PORTFOLIO;
  const isGallery = /^\/portfolio\/[^/]+/.test(pathname);
  // A couple's page keeps its bottom-left for the photo count, so INQUIRE sits bottom-right there;
  // Home and the index put it at the top right, across from MENU.
  const contactCorner: "right" | "bottom" | "top" | null =
    pathname === ROUTES.CONTACT
      ? null
      : centredLogo
        ? "top"
        : isGallery
          ? "right"
          : "bottom";
  const close = () => setOpenOn(null);
  const chromeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!open) return;
    // Solid menu-coloured chrome over the panel, held until the panel has fully closed.
    const root = document.documentElement;
    window.clearTimeout(chromeTimer.current);
    root.dataset.menu = "";
    pauseScroll();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenOn(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      resumeScroll();
      chromeTimer.current = window.setTimeout(() => {
        delete root.dataset.menu;
      }, PANEL_CLOSE_MS);
    };
  }, [open]);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[60] text-paper mix-blend-difference in-data-[menu]:text-menu-text in-data-[menu]:mix-blend-normal">
        <Container
          className={cn(
            "flex max-w-none items-start justify-between",
            // With the menu open, the same spacing as every other page so the logo and CLOSE line up.
            wallHome
              ? // MENU and INQUIRE line up with the wall's outer edges.
                "px-3 py-3 in-data-[menu]:py-6 md:px-4 md:py-6 xl:px-6 in-data-[menu]:xl:px-5"
              : "px-3 py-6 md:px-5",
          )}
        >
          {/* The stacked logo with its feather: top centre on Home and the index, top-left elsewhere;
              with the menu open it sits top-left so the menu looks the same everywhere. */}
          <div
            className={cn(
              centredLogo &&
                "absolute left-1/2 -translate-x-1/2 in-data-[menu]:static in-data-[menu]:translate-x-0",
            )}
          >
            <div data-intro-logo className="inline-block">
              <div
                className={cn(
                  "transition-opacity duration-500 ease-out in-data-[menu]:opacity-100",
                  wallHome && overFooter && "pointer-events-none opacity-0",
                )}
              >
                <Logo className="pointer-events-auto" compact={wallHome} />
              </div>
            </div>
          </div>
          <div
            data-intro-from="right"
            className={cn(
              "flex items-center gap-7 pt-1 md:gap-10 md:pt-2",
              // Home: MENU top-left and INQUIRE top-right, either side of the centred logo;
              // with the menu open, CLOSE returns to the right like every other page.
              centredLogo &&
                "w-full justify-between in-data-[menu]:ml-auto in-data-[menu]:w-auto",
            )}
          >
            {contactCorner === "top" ? (
              <Link
                href={ROUTES.CONTACT}
                aria-label="Inquire"
                className={cn(CORNER_LABEL, "in-data-[menu]:hidden")}
              >
                <RollingLabel words={["Inquire"]} />
              </Link>
            ) : null}
            <button
              type="button"
              aria-expanded={open}
              aria-controls={menuId}
              aria-label={open ? "Close menu" : "Menu"}
              onClick={() => setOpenOn(open ? null : pathname)}
              className={cn(
                CORNER_LABEL,
                centredLogo && "-order-1 in-data-[menu]:order-none",
              )}
            >
              <RollingLabel words={["Menu", "Close"]} active={open ? 1 : 0} />
            </button>
          </div>
        </Container>
      </header>
      <Menu id={menuId} open={open} pathname={pathname} onClose={close} />
      {/* Above the page footer like the top bar, so PICTURES fades with Fourfold instead of sliding under it. */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] text-paper mix-blend-difference in-data-[menu]:invisible">
        <Container
          className={cn(
            "flex max-w-none items-end justify-between",
            "px-3 pt-6 pb-6 md:px-5 md:pb-8",
          )}
        >
          {contactCorner === "bottom" ? (
            <div
              data-intro-from="left"
              data-corner-inquire
              className={cn(
                "group/inquire pointer-events-auto flex items-baseline gap-5",
              )}
            >
              <Link
                href={ROUTES.CONTACT}
                aria-label="Inquire"
                className={CORNER_LABEL}
              >
                <RollingLabel words={["Inquire"]} />
              </Link>
              <a
                href={`mailto:${settings.email}`}
                className="hidden -translate-x-3 font-brand-sub text-[0.8125rem] leading-none tracking-[0.06em] opacity-0 transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-focus-within/inquire:translate-x-0 group-focus-within/inquire:opacity-100 group-hover/inquire:translate-x-0 group-hover/inquire:opacity-100 md:inline-block"
              >
                &rarr;&ensp;{settings.email}
              </a>
            </div>
          ) : (
            <span />
          )}
          {contactCorner === "right" ? (
            <Link
              href={ROUTES.CONTACT}
              aria-label="Inquire"
              data-intro-from="right"
              className={CORNER_LABEL}
            >
              <RollingLabel words={["Inquire"]} />
            </Link>
          ) : null}
        </Container>
      </footer>
    </>
  );
}
