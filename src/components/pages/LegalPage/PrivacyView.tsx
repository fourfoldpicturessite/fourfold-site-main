"use client";

import { useSiteSettings } from "@/components/layout/SiteSettingsProvider";
import { SITE_NAME } from "@/lib/constants";
import type { SiteSettings } from "@/lib/site-settings";
import LegalLayout, { EmailLink, type LegalSection } from "./LegalLayout";

const LAST_UPDATED = "12 October 2026";

/** The policy's sections, with the studio's email and place from the CMS. */
function sections(settings: SiteSettings): LegalSection[] {
  const email = <EmailLink email={settings.email} />;
  return [
    {
      title: "Who we are",
      body: (
        <p>
          {SITE_NAME} is a wedding film and photography studio based in{" "}
          {settings.basedIn}. This policy explains what happens to the details
          you share with us through this website. For any question about it,
          write to {email}.
        </p>
      ),
    },
    {
      title: "What we collect",
      body: (
        <>
          <p>
            When you send an inquiry we receive what you choose to tell us: your
            names, email, phone or WhatsApp number, where you live, your role in
            the wedding, dates, venue, the coverage you are interested in, how
            you found us, your Instagram handle and your message.
          </p>
          <p>
            When you browse, we see anonymous, aggregated statistics such as
            which pages are visited and how quickly they load. These do not
            identify you.
          </p>
        </>
      ),
    },
    {
      title: "How we use it",
      body: (
        <p>
          Only to reply to your inquiry, plan your wedding coverage if you book
          with us, and keep this website working well. We never sell your
          details, never add you to a mailing list without asking, and never use
          them for advertising.
        </p>
      ),
    },
    {
      title: "Cookies & storage",
      body: (
        <>
          <p>
            We do not use advertising or tracking cookies. Our site statistics
            are collected without cookies. Your browser stores a small note that
            you have seen our cookie notice, so it does not appear again.
          </p>
          <p>
            You can clear this at any time from your browser settings; the site
            will simply show the notice again.
          </p>
        </>
      ),
    },
    {
      title: "Who helps us",
      body: (
        <p>
          A few trusted services handle data on our behalf: Vercel hosts this
          website and provides its privacy-friendly statistics, and Resend
          delivers inquiry emails to our inbox. They process your details only
          to provide these services to us. Some of them operate outside India,
          with safeguards in place for those transfers.
        </p>
      ),
    },
    {
      title: "How long we keep it",
      body: (
        <p>
          Inquiries that do not lead to a booking are deleted within two years.
          If you book with us, we keep what is needed for your contract,
          delivery of your photographs and films, and our legal and tax records.
        </p>
      ),
    },
    {
      title: "Your rights",
      body: (
        <p>
          You can ask to see the details we hold about you, correct them, or
          have them deleted, and you can withdraw your consent at any time.
          These rights apply under India&rsquo;s Digital Personal Data
          Protection Act and, for couples in the UK and Europe, the GDPR. Email{" "}
          {email} and we will respond within 30 days.
        </p>
      ),
    },
    {
      title: "Changes",
      body: (
        <p>
          If we update this policy, the new version will appear on this page
          with a fresh date at the top.
        </p>
      ),
    },
  ];
}

/** The privacy policy, set like the rest of the site: numbered sections, display serif body. */
export default function PrivacyView() {
  const settings = useSiteSettings();
  return (
    <LegalLayout
      title="Privacy"
      italic="policy"
      lead="Your story is personal. Here is, plainly, how we look after the details you share with us."
      lastUpdated={LAST_UPDATED}
      sections={sections(settings)}
    />
  );
}
