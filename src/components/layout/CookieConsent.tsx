"use client";

import Link from "next/link";
import { usePagePath } from "@/lib/usePagePath";
import RollingLabel from "@/components/common/RollingLabel";
import { useSyncExternalStore } from "react";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "ff-cookie-consent";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  // The notice waits for the intro to finish, which is announced on <html data-intro>.
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-intro"],
  });
  return () => {
    listeners.delete(listener);
    observer.disconnect();
  };
}

function shouldShow() {
  return (
    document.documentElement.dataset.intro === "done" &&
    localStorage.getItem(STORAGE_KEY) === null
  );
}

function accept() {
  localStorage.setItem(STORAGE_KEY, "accepted");
  listeners.forEach((listener) => listener());
}

/**
 * Cookie & privacy notice: a slim rounded box in the page colour (Linen) on one line, centred at the foot of the
 * screen (on phones, as low as each page's corners allow; see below). COOKIES in Futura capitals, the line in the serif,
 * and a small GOT IT whose letters roll. Steps aside for the footer; once accepted it never returns.
 */
export default function CookieConsent() {
  const visible = useSyncExternalStore(subscribe, shouldShow, () => false);
  // On phones the notice sits as low as each page allows: right at the foot where the bottom
  // corners are empty (home, where INQUIRE is at the top, and the inquiry page itself), just above
  // a couple's photo counter on their gallery, and just above the INQUIRE corner everywhere else.
  const pathname = usePagePath();
  const phoneBottom =
    pathname === ROUTES.HOME || pathname === ROUTES.CONTACT
      ? "bottom-[calc(0.75rem+env(safe-area-inset-bottom))]"
      : /^\/portfolio\/[^/]+/.test(pathname)
        ? "bottom-[calc(8.75rem+env(safe-area-inset-bottom))]"
        : "bottom-[calc(3.25rem+env(safe-area-inset-bottom))]";

  return (
    <section
      role="dialog"
      aria-label="Cookie and privacy notice"
      aria-hidden={!visible}
      inert={!visible}
      data-visible={visible ? "" : undefined}
      data-cookie-line
      className={cn(
        "pointer-events-none fixed inset-x-3 z-[52] translate-y-4 rounded-2xl bg-canvas px-4 py-3 text-ink opacity-0 shadow-[0_14px_40px_-18px_rgba(10,10,10,0.35)] ring-1 ring-ink/10 transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] data-visible:pointer-events-auto data-visible:translate-y-0 data-visible:opacity-100 sm:inset-x-auto sm:left-1/2 sm:w-max sm:max-w-[calc(100vw-2rem)] sm:-translate-x-1/2 sm:px-6 sm:py-3.5 md:bottom-4",
        phoneBottom,
      )}
    >
      <div className="flex items-center justify-between gap-5 sm:gap-7">
        <p className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.24em] text-ink/50 uppercase sm:text-[0.6875rem]">
            Cookies
          </span>
          <span className="font-display text-[0.9375rem] leading-snug text-ink/75 sm:text-base">
            Only the essentials, no tracking.{" "}
            <Link
              href={ROUTES.PRIVACY}
              tabIndex={visible ? 0 : -1}
              className="whitespace-nowrap italic underline decoration-ink/30 underline-offset-4 transition-[text-decoration-color] hover:decoration-ink"
            >
              Privacy policy
            </Link>
          </span>
        </p>
        <button
          type="button"
          onClick={accept}
          aria-label="Got it, close the cookie notice"
          className="group shrink-0 cursor-pointer border-b border-ink/40 pb-1 font-brand-sub text-[0.6875rem] leading-none font-medium tracking-[0.22em] whitespace-nowrap uppercase transition-colors hover:border-ink sm:text-xs"
        >
          <RollingLabel words={["Got it"]} />
        </button>
      </div>
    </section>
  );
}
