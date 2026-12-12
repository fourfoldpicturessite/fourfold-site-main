"use client";

import Link from "next/link";
import { useSiteSettings } from "@/components/layout/SiteSettingsProvider";
import { ROUTES, SITE_NAME } from "@/lib/constants";
import type { SiteSettings } from "@/lib/site-settings";
import LegalLayout, { EmailLink, type LegalSection } from "./LegalLayout";

const LAST_UPDATED = "12 December 2026";

const LINK = "underline underline-offset-2 transition-colors hover:text-ink";

/** The terms' sections, with the studio's email and place from the CMS. */
function sections(settings: SiteSettings): LegalSection[] {
  const email = <EmailLink email={settings.email} />;
  return [
    {
      title: "About these terms",
      body: (
        <p>
          These terms cover your use of this website and the photographs, films
          and words on it. {SITE_NAME} is a wedding film and photography studio
          based in {settings.basedIn}. By using the site you accept these terms;
          if you do not, please do not use it.
        </p>
      ),
    },
    {
      title: "Our work",
      body: (
        <>
          <p>
            Every photograph, film, text and design on this site belongs to{" "}
            {SITE_NAME}, or to the people credited alongside it, and is
            protected by copyright.
          </p>
          <p>
            You are welcome to look, and to share a link to any page. Please do
            not download, copy, edit, repost, print, sell or use our work in any
            other way, including to train AI models, without our written
            permission. To ask, write to {email}.
          </p>
        </>
      ),
    },
    {
      title: "The couples we show",
      body: (
        <p>
          The weddings on this site are shared with the permission of the
          couples in them. If you appear in a photograph or film here and would
          like it taken down, email {email} and we will remove it promptly.
        </p>
      ),
    },
    {
      title: "Names & credits",
      body: (
        <p>
          The names and logos of magazines, designers, venues and other
          collaborators belong to their owners. We show them only to record
          where our work has appeared and who we worked with; it does not mean
          they endorse this website.
        </p>
      ),
    },
    {
      title: "Inquiries & bookings",
      body: (
        <>
          <p>
            Sending an{" "}
            <Link href={ROUTES.CONTACT} className={LINK}>
              inquiry
            </Link>{" "}
            does not reserve a date. Your date is confirmed only once we have
            both signed a written agreement and the retainer it sets out has
            been received.
          </p>
          <p>
            That agreement sets out the coverage, fees, payments, cancellation
            and delivery for your wedding, and it takes precedence over anything
            on this website.
          </p>
        </>
      ),
    },
    {
      title: "Availability",
      body: (
        <p>
          Lines such as the years we are booking, and anything we say about
          coverage, are a general guide and may change. Dates are always subject
          to confirmation when you inquire.
        </p>
      ),
    },
    {
      title: "Other websites",
      body: (
        <p>
          This site links to other websites, such as Instagram and the
          publications that have featured our work. We are not responsible for
          their content or how they handle your details.
        </p>
      ),
    },
    {
      title: "Using this website",
      body: (
        <p>
          We take care to keep this website accurate and working, but it is
          provided as it is, and we may change or pause it at any time. As far
          as the law allows, we are not liable for any loss that comes from
          using it. Nothing in these terms limits a right you have by law.
        </p>
      ),
    },
    {
      title: "Your privacy",
      body: (
        <p>
          How we look after the details you share with us is explained in our{" "}
          <Link href={ROUTES.PRIVACY} className={LINK}>
            privacy policy
          </Link>
          .
        </p>
      ),
    },
    {
      title: "Law & changes",
      body: (
        <>
          <p>
            These terms are governed by the laws of India, and the courts of
            India will deal with any dispute about them.
          </p>
          <p>
            If we update these terms, the new version will appear on this page
            with a fresh date at the top. Questions are always welcome at{" "}
            {email}.
          </p>
        </>
      ),
    },
  ];
}

/** The terms and conditions, set like the privacy policy. */
export default function TermsView() {
  const settings = useSiteSettings();
  return (
    <LegalLayout
      title="Terms &"
      italic="conditions"
      lead="The simple rules for using this website and the work you see on it."
      lastUpdated={LAST_UPDATED}
      sections={sections(settings)}
    />
  );
}
