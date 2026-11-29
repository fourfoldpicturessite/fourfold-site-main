"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import RollingLabel from "@/components/common/RollingLabel";
import RollingWord from "@/components/common/RollingWord";
import Reveal from "@/components/common/Reveal";
import {
  BOOKING_NOTE,
  CONTACT_DETAILS,
  LEGAL_LINKS,
  ROUTES,
  SITE_NAME,
  SOCIAL_LINKS,
  WEBSITE_CREDIT,
} from "@/lib/constants";
import { useLenis } from "@/lib/lenis";
import { cn } from "@/lib/utils";
import FooterWordmark from "./FooterWordmark";

const LABEL =
  "font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.22em] text-footer-text/50 uppercase md:text-[0.6875rem]";

/**
 * Every page but a gallery ends on one quiet screen, on the same paper as the page: a closing
 * line set like a film's last title card, the way in, then the studio's name filling the foot with
 * photographs showing through its letters, and a single line of essentials.
 */
export default function SiteFooter() {
  const pathname = usePathname();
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
            href={`mailto:${CONTACT_DETAILS.email}`}
            className="font-display text-lg text-footer-text/65 italic transition-colors hover:text-footer-text md:text-xl"
          >
            {CONTACT_DETAILS.email}
          </a>
          {BOOKING_NOTE ? <p className={LABEL}>{BOOKING_NOTE}</p> : null}
        </Reveal>
      </section>

      <div ref={bottomRef} className="pb-3 md:pb-5">
        <FooterWordmark />

        {/* One line of essentials. */}
        <div
          className={cn(
            LABEL,
            "mt-4 flex flex-col gap-4 px-3 md:mt-5 md:flex-row md:flex-wrap md:items-center md:gap-x-8 md:px-5",
          )}
        >
          <div className="flex flex-wrap gap-x-6 gap-y-3 md:contents">
            {SOCIAL_LINKS.map(({ name, href }) => (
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
          </div>
          <div className="flex items-baseline justify-between gap-x-8 md:ml-auto md:contents">
            <a
              href={WEBSITE_CREDIT.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Website by ${WEBSITE_CREDIT.name}`}
              className="group inline-flex items-baseline gap-2 md:ml-auto"
            >
              <span aria-hidden="true">Website by</span>
              <span className="relative inline-block pb-1 text-footer-text">
                <span className="block overflow-hidden py-[0.15em]">
                  <RollingWord text={WEBSITE_CREDIT.name} />
                </span>
                <span className="absolute inset-x-0 bottom-0 h-px bg-current group-hover:animate-[underline-sweep_900ms_cubic-bezier(0.65,0,0.35,1)] group-focus-visible:animate-[underline-sweep_900ms_cubic-bezier(0.65,0,0.35,1)]" />
              </span>
            </a>
            <button
              type="button"
              onClick={backToTop}
              aria-label="Back to top"
              className="group cursor-pointer tracking-[inherit] uppercase transition-colors duration-300 hover:text-footer-text"
            >
              <RollingLabel words={["Back to top ↑"]} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
