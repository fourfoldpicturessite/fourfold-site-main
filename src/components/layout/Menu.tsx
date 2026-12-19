"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LEGAL_LINKS, MENU_LINKS, ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import PalettePicker from "./PalettePicker";
import { useSiteSettings } from "./SiteSettingsProvider";

/**
 * Four vertical folds swing open one after another, hinged on alternating edges like a concertina,
 * then the words arrive. Closing, the page you were on lingers a moment and the folds swing shut in
 * reverse. The folds are see-through mid-swing over a softly blurred page, and their opacity moves
 * in step with the swing, so nothing jumps as the last fold lands.
 */
const FOLD_MS = 1000;
const FOLD_STAGGER_MS = 85;
const FOLDS = 4;
/** A long, soft landing on open; an even in-out on close. */
const OPEN_EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const CLOSE_EASE = "cubic-bezier(0.7, 0, 0.3, 1)";
/** On close, the page you were on lingers this long before the folds start swinging shut. */
const LINGER_MS = 240;
/** Everything has finished closing by now; the header keeps its menu colours until then. */
export const PANEL_CLOSE_MS =
  LINGER_MS + (FOLDS - 1) * FOLD_STAGGER_MS + FOLD_MS;
/** Folds are see-through mid-swing (frosted over the blurred page) and settle solid, so no seams show. */
const FOLD_OPACITY_CLOSED = 0.3;
const FOLD_OPACITY_OPEN = 1;
/** The page behind blurs as the menu opens and clears as it closes. */
const BLUR_MS = 600;
const WORDS_DELAY_MS = 420;
const WORDS_STAGGER_MS = 55;

const DETAIL = "font-display text-lg leading-snug md:text-xl";
const LABEL =
  "font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.22em] text-menu-text/55 uppercase md:text-[0.6875rem]";

/** Every page in the menu, in reading order, ending on the way in, each with a short line. */
const PAGES = [
  { ...MENU_LINKS[0], note: "weddings, one at a time" },
  { label: "Index", href: ROUTES.PORTFOLIO, note: "Every couple, by name" },
  { ...MENU_LINKS[1], note: "The people behind the lens" },
  { ...MENU_LINKS[2], note: "In our couples\u2019 words" },
  { label: "FAQ", href: ROUTES.FAQ, note: "Before you write" },
  { label: "Inquire", href: ROUTES.CONTACT, note: "Begin with hello" },
] as const;

/**
 * One of the four folds: a quarter of the screen in the menu's ink, hinged on alternating edges.
 * Closed, it stands edge-on (90°, unseen) and nearly clear; open, it lies flat and solid. Deep perspective keeps the swing from
 * looking stretched, and the folds overlap by a pixel so no seam shows.
 */
function Fold({ index, open }: { index: number; open: boolean }) {
  const hingeLeft = index % 2 === 0;

  return (
    <div className="relative h-full w-[calc(100%+1px)] [perspective:2600px]">
      <div
        className={cn(
          "absolute inset-0 bg-menu-bg transition-[transform,opacity] will-change-transform [backface-visibility:hidden] motion-reduce:transition-none",
          hingeLeft ? "origin-left" : "origin-right",
        )}
        style={{
          transform: open
            ? "rotateY(0deg)"
            : `rotateY(${hingeLeft ? -90 : 90}deg)`,
          // Fades in step with the swing (same timing), so the glass thickens as the fold lands.
          opacity: open ? FOLD_OPACITY_OPEN : FOLD_OPACITY_CLOSED,
          transitionDuration: `${FOLD_MS}ms`,
          transitionTimingFunction: open ? OPEN_EASE : CLOSE_EASE,
          transitionDelay: `${
            open
              ? index * FOLD_STAGGER_MS
              : LINGER_MS + (FOLDS - 1 - index) * FOLD_STAGGER_MS
          }ms`,
        }}
      />
    </div>
  );
}

/** The studio's local time, e.g. "6:42 PM", ticking while the page is open. */
function StudioClock({ timeZone }: { timeZone: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone,
    });
    const tick = () => setTime(format.format(new Date()));
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 15000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [timeZone]);

  return <span className="tabular-nums">{time ?? "\u00a0"}</span>;
}

/**
 * The menu as the studio's name: four folds of ink swing open across the screen, then the pages
 * arrive in the italic serif, under the stacked Fourfold Pictures logo in the top-left corner.
 */
export default function Menu({
  id,
  open,
  pathname,
  onClose,
}: {
  id: string;
  open: boolean;
  pathname: string;
  onClose: () => void;
}) {
  const settings = useSiteSettings();
  const tabIndex = open ? 0 : -1;
  const currentIndex = Math.max(
    0,
    PAGES.findIndex((page) => page.href === pathname),
  );
  // The page last hovered (or the one you're on) is the one that lingers as the menu closes.
  const [lingering, setLingering] = useState(currentIndex);

  const wordStyle = (order: number, lingers = false) => ({
    transitionDelay: open
      ? `${WORDS_DELAY_MS + order * WORDS_STAGGER_MS}ms`
      : lingers
        ? `${LINGER_MS}ms`
        : "0ms",
    transitionDuration: !open && lingers ? "700ms" : undefined,
  });

  /** Clicking anywhere that isn't a link or control closes the menu. */
  const onBackdropClick = (event: React.MouseEvent) => {
    if (!(event.target as HTMLElement).closest("a, button")) onClose();
  };
  const wordClass = cn(
    "transition-[opacity,translate,filter] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
    open
      ? "translate-y-0 opacity-100 blur-none duration-[1100ms]"
      : "translate-y-6 opacity-0 blur-sm duration-300",
  );

  return (
    <div
      id={id}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "fixed inset-0 z-[55] text-menu-text",
        open
          ? "visible"
          : "pointer-events-none invisible transition-[visibility]",
      )}
      style={{ transitionDelay: open ? "0ms" : `${PANEL_CLOSE_MS}ms` }}
      onClick={onBackdropClick}
    >
      {/* Frosted glass: the page behind softens as the menu opens. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-menu-bg/10 backdrop-blur-xl transition-opacity ease-[cubic-bezier(0.33,1,0.68,1)] motion-reduce:transition-none"
        style={{
          opacity: open ? 1 : 0,
          transitionDuration: `${BLUR_MS}ms`,
          transitionDelay: open ? "0ms" : `${PANEL_CLOSE_MS - BLUR_MS}ms`,
        }}
      />

      {/* The four folds. */}
      <div className="absolute inset-0 grid grid-cols-4">
        {Array.from({ length: FOLDS }, (_, index) => (
          <Fold key={index} index={index} open={open} />
        ))}
      </div>

      {/*
       * The Fourfold feather, the brand's own mark, set huge and faint behind the words and
       * bleeding off the right edge. It drifts into place as the folds settle, then sways slowly.
       */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-55%] bottom-[12%] aspect-[1024/682] w-[170vw] transition-[opacity,translate,rotate] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none md:top-[-10%] md:right-[-38%] md:bottom-auto md:w-[100vw]"
        style={{
          opacity: open ? 1 : 0,
          translate: open ? "0 0" : "4% 6%",
          rotate: open ? "0deg" : "6deg",
          transitionDuration: open ? "1800ms" : "500ms",
          transitionDelay: open ? "380ms" : "0ms",
        }}
      >
        <div className="size-full animate-[feather-sway_14s_ease-in-out_infinite_alternate] bg-menu-text [mask-image:url(/images/brand/feather.png)] [mask-size:contain] [mask-position:center] [mask-repeat:no-repeat] opacity-[0.1] motion-reduce:animate-none" />
      </div>

      {/* Menu colours on larger screens: top-right, level with the first page name. */}
      <div
        className={cn(wordClass, "absolute top-36 right-[6vw] z-10 hidden md:block")}
        style={wordStyle(PAGES.length + 1)}
      >
        <PalettePicker tabIndex={tabIndex} />
      </div>

      {/* On short phones the details keep a clear gap below the pages and scroll into view, rather than crowding them. */}
      <div className="relative flex h-full flex-col justify-between gap-12 overflow-y-auto overscroll-contain px-4 pt-28 pb-5 md:gap-0 md:overflow-visible md:px-[6vw] md:pt-36 md:pb-8">
        <nav aria-label="Main">
          <ul className="group/menu flex flex-col gap-1 md:gap-0">
            {PAGES.map((link, index) => {
              const current = index === currentIndex && link.href === pathname;
              return (
                <li
                  key={link.href}
                  className={wordClass}
                  style={wordStyle(index, index === lingering)}
                >
                  <Link
                    href={link.href}
                    tabIndex={tabIndex}
                    onClick={onClose}
                    onPointerEnter={() => setLingering(index)}
                    onFocus={() => setLingering(index)}
                    aria-current={current ? "page" : undefined}
                    className="group inline-flex items-baseline gap-4 transition-[opacity] duration-500 group-has-[a:hover]/menu:opacity-35 hover:opacity-100! md:gap-7"
                  >
                    {/* Sits on the word's own baseline. */}
                    <span className="w-6 shrink-0 self-baseline font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.18em] text-menu-text/55 not-italic tabular-nums md:w-8 md:text-xs">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {/* Generous line height and side room, so italic swashes and descenders are never clipped. */}
                    <span className="relative inline-block px-[0.06em] pb-[0.08em] font-display text-[11vw] leading-[1.12] tracking-[-0.01em] italic transition-[translate] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[0.18em] group-focus-visible:translate-x-[0.18em] md:text-[min(5.6vw,8svh)]">
                      {link.label}
                      {/* A hairline that draws in under the word, left to right. */}
                      <span
                        aria-hidden="true"
                        className="absolute right-[0.06em] bottom-[0.14em] left-[0.06em] h-px origin-left scale-x-0 bg-current transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
                      />
                    </span>
                    {/* Beside the word: where you are, or, on hover, what the page holds. */}
                    <span className="relative hidden self-center md:block">
                      {current ? (
                        <span className="block font-brand-sub text-[0.625rem] tracking-[0.2em] text-menu-text/60 uppercase not-italic transition-opacity duration-300 group-hover:opacity-0">
                          You are here
                        </span>
                      ) : null}
                      <span className="absolute top-0 left-0 block -translate-x-2 font-brand-sub text-[0.625rem] tracking-[0.2em] whitespace-nowrap text-menu-text/70 uppercase not-italic opacity-0 transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
                        {index === 0
                          ? `${settings.coupleCount} ${link.note}`
                          : link.note}
                      </span>
                    </span>
                    {current ? (
                      <span className="self-center font-brand-sub text-[0.5625rem] tracking-[0.2em] text-menu-text/60 uppercase not-italic md:hidden">
                        You are here
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Studio details: three labelled columns with room to breathe, legal links on a quiet line below. */}
        <div
          className={cn(wordClass, "pb-2 md:pr-[42vw] md:pb-1")}
          style={wordStyle(PAGES.length + 1)}
        >
          <div className="grid grid-cols-2 gap-x-10 gap-y-8 md:flex md:flex-wrap md:gap-x-[4.5vw]">
            <div className="col-span-2 md:col-span-1">
              <p className={LABEL}>Write to us</p>
              <a
                href={`mailto:${settings.email}`}
                tabIndex={tabIndex}
                className={cn(DETAIL, "mt-3 block italic hover:opacity-70")}
              >
                {settings.email}
              </a>
              {settings.bookingLine ? (
                <p className={cn(LABEL, "mt-3 text-menu-accent")}>
                  {settings.bookingLine}
                </p>
              ) : null}
            </div>
            <div>
              <p className={LABEL}>Follow</p>
              <ul className="mt-3 space-y-1">
                {settings.socialLinks.map((social) => (
                  <li key={social.name}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      tabIndex={tabIndex}
                      className={cn(DETAIL, "hover:opacity-70")}
                    >
                      {social.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className={LABEL}>Studio</p>
              <p className={cn(DETAIL, "mt-3")}>{settings.basedIn}</p>
              <p className={cn(DETAIL, "mt-1 text-menu-text/60")}>
                <StudioClock timeZone={settings.timeZone} />
              </p>
            </div>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2 md:mt-10">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  tabIndex={tabIndex}
                  onClick={onClose}
                  className={cn(
                    LABEL,
                    "text-menu-text/40 hover:text-menu-text",
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          {/* Menu colours, for choosing a palette (phones; larger screens show it top-right). */}
          <div className="mt-8 md:hidden">
            <PalettePicker tabIndex={tabIndex} />
          </div>
        </div>
      </div>
    </div>
  );
}
