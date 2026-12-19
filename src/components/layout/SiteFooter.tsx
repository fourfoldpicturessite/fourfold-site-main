"use client";

import Link from "next/link";
import { usePagePath } from "@/lib/usePagePath";
import { useEffect, useRef } from "react";
import RollingLabel from "@/components/common/RollingLabel";
import RollingWord from "@/components/common/RollingWord";
import Reveal from "@/components/common/Reveal";
import {
  LEGAL_LINKS,
  ROUTES,
  SITE_NAME,
  WEBSITE_CREDIT,
} from "@/lib/constants";
import { useLenis } from "@/lib/lenis";
import { cn } from "@/lib/utils";
import { useSiteSettings } from "./SiteSettingsProvider";
import FooterWordmark from "./FooterWordmark";

const LABEL =
  "font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.22em] text-footer-text/50 uppercase md:text-[0.6875rem]";

/**
 * Every page but a gallery ends on one quiet screen, on the same paper as the page: a closing
 * line set like a film's last title card, the way in, then the studio's name filling the foot with
 * photographs showing through its letters, and a single line of essentials.
 */
export default function SiteFooter() {
  const pathname = usePagePath();
  const settings = useSiteSettings();
  const bottomRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  // While the foot of the page is on screen, the fixed corner labels step aside for the big name.
  useEffect(() => {
    const bottom = bottomRef.current;
    if (!bottom) return;
    const root = document.documentElement;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) root.dataset.footer = "";
      else delete root.dataset.footer;
    });
    observer.observe(bottom);
    return () => {
      observer.disconnect();
      delete root.dataset.footer;
    };
  }, [pathname]);

  if (/^\/portfolio\/[^/]+/.test(pathname)) return null;

  const backToTop = () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.8 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onInquiry = pathname === ROUTES.CONTACT;

  return (
    <footer
      key={pathname}
      data-site-footer
      className="relative z-[51] flex min-h-svh flex-col bg-footer-bg text-footer-text"
    >
      {/* The closing title card. */}
      <section className="flex flex-1 flex-col items-center justify-center px-5 pt-[12svh] pb-[8svh] text-center">
        <Reveal>
          <p className={LABEL}>{onInquiry ? SITE_NAME : "Inquire"}</p>
        </Reveal>
        <Reveal delay={120}>
          <h2 className="mt-6 font-display text-[13vw] leading-[0.95] tracking-[-0.015em] md:mt-8 md:text-[min(6.5vw,12svh)]">
            Your story, <span className="italic">next.</span>
          </h2>
        </Reveal>
        <Reveal
          delay={260}
          className="mt-9 flex flex-col items-center gap-4 md:mt-12"
        >
          {onInquiry ? null : (
            <Link
              href={ROUTES.CONTACT}
              aria-label="Inquire"
              className="group inline-flex items-baseline gap-4 border-b border-footer-text/40 pb-2 font-brand-sub text-sm font-medium tracking-[0.22em] uppercase transition-colors hover:border-footer-text md:text-base"
            >
              <RollingLabel words={["Inquire"]} />
              <span
                aria-hidden="true"
                className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5"
              >
                &rarr;
              </span>
            </Link>
          )}
          <a
            href={`mailto:${settings.email}`}
            className="font-display text-lg text-footer-text/65 italic transition-colors hover:text-footer-text md:text-xl"
          >
            {settings.email}
          </a>
          {settings.bookingLine ? (
            <p className={LABEL}>{settings.bookingLine}</p>
          ) : null}
        </Reveal>
      </section>

      <div ref={bottomRef} className="pb-3 md:pb-5">
        <FooterWordmark />

        {/* Desktop: one line of essentials. */}
        <div
          className={cn(
            LABEL,
            "mt-5 hidden flex-wrap items-center gap-x-8 gap-y-3 px-5 md:flex",
          )}
        >
          {settings.socialLinks.map(({ name, href }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors duration-300 hover:text-footer-text"
            >
              {name}
            </a>
          ))}
          {LEGAL_LINKS.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className="transition-colors duration-300 hover:text-footer-text"
            >
              {label}
            </Link>
          ))}
          <span>
            &copy; {new Date().getFullYear()} {SITE_NAME}
          </span>
          <span className="ml-auto">
            <a
              href={WEBSITE_CREDIT.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Website by ${WEBSITE_CREDIT.name}`}
              className="group inline-flex items-baseline gap-2"
            >
              <span aria-hidden="true">Website by</span>
              <span className="relative inline-block pb-1 text-footer-text">
                <span className="block overflow-hidden py-[0.15em]">
                  <RollingWord text={WEBSITE_CREDIT.name} />
                </span>
                <span className="absolute inset-x-0 bottom-0 h-px bg-current group-hover:animate-[underline-sweep_900ms_cubic-bezier(0.65,0,0.35,1)] group-focus-visible:animate-[underline-sweep_900ms_cubic-bezier(0.65,0,0.35,1)]" />
              </span>
            </a>
          </span>
          <button
            type="button"
            onClick={backToTop}
            aria-label="Back to top"
            className="group cursor-pointer tracking-[inherit] uppercase transition-colors duration-300 hover:text-footer-text"
          >
            <RollingLabel words={["Back to top \u2191"]} />
          </button>
        </div>

        {/* Phones: a centred closing credit: the way back up, links, a short rule, then copyright with credit. */}
        <div
          className={cn(
            LABEL,
            "mt-7 flex flex-col items-center px-3 text-center md:hidden",
          )}
        >
          <button
            type="button"
            onClick={backToTop}
            aria-label="Back to top"
            className="group cursor-pointer py-3 tracking-[inherit] uppercase transition-colors duration-300 hover:text-footer-text"
          >
            <RollingLabel words={["Back to top \u2191"]} />
          </button>
          {/* Each link carries padding, so the small capitals are easy to tap one at a time. */}
          <p className="flex items-center gap-1">
            {settings.socialLinks.map(({ name, href }, index) => (
              <span key={name} className="flex items-center gap-1">
                {index > 0 ? <span aria-hidden="true">&middot;</span> : null}
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-2.5 transition-colors duration-300 hover:text-footer-text"
                >
                  {name}
                </a>
              </span>
            ))}
          </p>
          <p className="flex items-center gap-1">
            {LEGAL_LINKS.map(({ label, href }, index) => (
              <span key={href} className="flex items-center gap-1">
                {index > 0 ? <span aria-hidden="true">&middot;</span> : null}
                <Link
                  href={href}
                  className="px-2 py-2.5 transition-colors duration-300 hover:text-footer-text"
                >
                  {label}
                </Link>
              </span>
            ))}
          </p>
          <span
            aria-hidden="true"
            className="mt-3.5 mb-6 block h-px w-10 bg-footer-text/20"
          />
          <p>
            &copy; {new Date().getFullYear()} {SITE_NAME}
          </p>
          <p className="mt-2.5">
            <a
              href={WEBSITE_CREDIT.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Website by ${WEBSITE_CREDIT.name}`}
              className="group inline-flex items-baseline gap-2"
            >
              <span aria-hidden="true">Website by</span>
              <span className="relative inline-block pb-1 text-footer-text">
                <span className="block overflow-hidden py-[0.15em]">
                  <RollingWord text={WEBSITE_CREDIT.name} />
                </span>
                <span className="absolute inset-x-0 bottom-0 h-px bg-current group-hover:animate-[underline-sweep_900ms_cubic-bezier(0.65,0,0.35,1)] group-focus-visible:animate-[underline-sweep_900ms_cubic-bezier(0.65,0,0.35,1)]" />
              </span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
