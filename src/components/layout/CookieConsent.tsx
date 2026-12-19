"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
 * Cookie & privacy notice: a slim white rounded box on one line, centred at the foot of the
 * screen (on phones it rests just above the bottom edge on the home page, and is lifted clear of the
 * INQUIRE corner on other pages). COOKIES in Futura capitals, the line in the serif,
 * and a small GOT IT whose letters roll. Steps aside for the footer; once accepted it never returns.
 */
export default function CookieConsent() {
  const visible = useSyncExternalStore(subscribe, shouldShow, () => false);
  // The home page keeps nothing in its bottom corners (INQUIRE sits at the top there), so on phones
  // the notice can rest low, just above the screen's edge, instead of floating over the photos.
  const low = usePathname() === ROUTES.HOME;

  return (
    <section
      role="dialog"
      aria-label="Cookie and privacy notice"
      aria-hidden={!visible}
      inert={!visible}
      data-visible={visible ? "" : undefined}
      data-cookie-line
      className={cn(
        "pointer-events-none fixed inset-x-3 z-[52] translate-y-4 rounded-2xl bg-paper px-4 py-3 text-ink opacity-0 shadow-[0_14px_40px_-18px_rgba(10,10,10,0.35)] transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] data-visible:pointer-events-auto data-visible:translate-y-0 data-visible:opacity-100 sm:inset-x-auto sm:left-1/2 sm:w-max sm:max-w-[calc(100vw-2rem)] sm:-translate-x-1/2 sm:px-6 sm:py-3.5 md:bottom-4",
        low
          ? "bottom-[calc(0.75rem+env(safe-area-inset-bottom))]"
          : "bottom-[calc(5.25rem+env(safe-area-inset-bottom))]",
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
