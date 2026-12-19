"use client";

import { track } from "@vercel/analytics";
import { useEffect } from "react";
import { ROUTES, WEBSITE_CREDIT } from "@/lib/constants";

/** What a link is, by where it goes; null for links that aren't a way of getting in touch. */
function contactMethod(link: HTMLAnchorElement): string | null {
  const href = link.getAttribute("href") ?? "";
  if (href === WEBSITE_CREDIT.href) return null; // the site credit, not the studio
  if (href.startsWith("mailto:")) return "Email";
  if (href.startsWith("tel:")) return "Phone";
  if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) return "WhatsApp";
  if (/^https?:\/\/(www\.)?instagram\.com\//.test(href)) return "Instagram";
  if (href === ROUTES.CONTACT || href.startsWith(`${ROUTES.CONTACT}#`))
    return "Inquire page";
  return null;
}

/**
 * Counts every click on an email, phone, WhatsApp, Instagram or INQUIRE link, wherever it sits, as
 * a "Contact click" in Vercel Analytics with the page it came from. No cookies, nothing personal.
 */
export default function ContactTracking() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      const method = contactMethod(link);
      if (!method) return;
      // Clicks on INQUIRE from the Inquire page itself are just scrolling, not a new lead.
      if (method === "Inquire page" && location.pathname === ROUTES.CONTACT)
        return;
      track("Contact click", { method, page: location.pathname });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () =>
      document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
