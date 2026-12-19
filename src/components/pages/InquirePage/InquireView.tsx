"use client";

import { track } from "@vercel/analytics";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import Feather from "@/components/common/Feather";
import Reveal from "@/components/common/Reveal";
import RollingWord from "@/components/common/RollingWord";
import { sendInquiry } from "@/lib/inquiry-actions";
import { ROUTES } from "@/lib/constants";
import { phoneHref, whatsappHref } from "@/lib/site-settings";
import { useSiteSettings } from "@/components/layout/SiteSettingsProvider";
import type { FaqPhoto } from "@/lib/faq";
import { captionOf, drawInquirePhotos } from "@/lib/inquire";
import type { InquireContent } from "@/lib/page-content";
import {
  INQUIRY_OPTIONS,
  validateInquiry,
  type InquiryErrors,
  type InquiryState,
} from "@/lib/inquiry";
import { pauseScroll, resumeScroll, useLenis } from "@/lib/lenis";
import { useReveal } from "@/lib/useReveal";
import { cn } from "@/lib/utils";
import InquireDates from "./InquireDates";
import InquireFaq from "./InquireFaq";
import { Field, FieldError, LEGEND, Pills, TextArea } from "./InquireFields";
import InquirePhone from "./InquirePhone";

/** Each chapter's title: the first word upright, the rest in italics. */
const CHAPTERS = [
  ["About", "you"],
  ["Your", "celebration"],
  ["Your", "story"],
] as const;

/** Photographs drawn per visit: three for the opening, four for the panel, one for the thanks. */
const OPENING = [0, 1, 2];
const PANEL = [3, 4, 5, 6];
const THANKS = 7;

const LABEL =
  "font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.24em] uppercase md:text-[0.6875rem]";
const DETAIL_VALUE =
  "font-display text-xl leading-snug italic bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] hover:bg-[length:100%_1px] focus-visible:bg-[length:100%_1px] md:text-2xl";
const DEVELOP =
  "transition-[filter,opacity] duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
const DEVELOPED = "opacity-100 [filter:blur(0px)_brightness(1)_saturate(1)]";
const UNDEVELOPED =
  "opacity-60 [filter:blur(16px)_brightness(1.7)_saturate(0.1)]";

const INITIAL: InquiryState = { status: "idle" };

/**
 * A photograph shown whole at its own proportions, developing in from a pale blur once it is in
 * view and loaded. Until the visit's draw arrives it holds its place as a quiet tone.
 */
function DevelopPhoto({
  photo,
  sizes,
  delay = 0,
  priority,
  caption,
  className,
}: {
  photo: FaqPhoto | undefined;
  sizes: string;
  delay?: number;
  priority?: boolean;
  caption?: boolean;
  className?: string;
}) {
  const [ref, inView] = useReveal<HTMLElement>(0.15);
  const [loaded, setLoaded] = useState<string | null>(null);
  const developed = Boolean(photo && inView && loaded === photo.src);
  return (
    <figure ref={ref} className={className}>
      <div
        className="relative w-full overflow-hidden bg-ink/[0.06]"
        style={{ aspectRatio: `1800 / ${photo?.height ?? 2523}` }}
      >
        {photo ? (
          <Image
            src={photo.src}
            alt={captionOf(photo)}
            fill
            quality={90}
            priority={priority}
            sizes={sizes}
            onLoad={() => setLoaded(photo.src)}
            style={{ transitionDelay: `${delay}ms` }}
            className={cn(
              "object-cover",
              DEVELOP,
              developed ? DEVELOPED : UNDEVELOPED,
            )}
          />
        ) : null}
      </div>
      {caption ? (
        <figcaption className={cn(LABEL, "mt-3 min-h-[1em] text-ink/45")}>
          {photo ? captionOf(photo) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

/**
 * The opening: "Begin with hello." beside three couples' photographs set loosely like prints on
 * a table, with the Fourfold feather drifting large and faint behind the words.
 */
function Opening({
  photos,
  content,
}: {
  photos: readonly (FaqPhoto | undefined)[];
  content: InquireContent;
}) {
  return (
    <header className="relative overflow-hidden px-4 pt-32 pb-16 md:grid md:min-h-svh md:grid-cols-12 md:items-center md:gap-x-[2vw] md:px-[5vw] md:pt-[16svh] md:pr-24 md:pb-[10svh]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[6%] left-[-30%] w-[120vw] text-ink opacity-[0.05] md:top-[8%] md:left-[-14%] md:w-[62vw]"
      >
        <Feather className="block w-full animate-[feather-sway_14s_ease-in-out_infinite_alternate] motion-reduce:animate-none" />
      </div>

      <div className="relative md:col-span-6">
        <p className={cn(LABEL, "text-ink/50")}>Inquire</p>
        <h1 className="mt-7 font-display text-[16vw] leading-[0.95] tracking-[-0.015em] md:mt-10 md:text-[min(8vw,16svh)]">
          {[content.headingTop, content.headingItalic].map((line, index) => (
            <span key={line} className="block overflow-hidden pb-[0.1em]">
              <span
                data-inquire-line
                className={cn("block", index === 1 && "italic md:pl-[6vw]")}
                style={{ "--i": index } as React.CSSProperties}
              >
                {line}
              </span>
            </span>
          ))}
        </h1>
        <Reveal delay={300}>
          <p className="mt-8 max-w-md font-display text-xl leading-snug text-ink/70 md:mt-10 md:text-2xl">
            {content.intro}
          </p>
        </Reveal>
        <Reveal delay={420}>
          <a
            href="#inquiry"
            className={cn(
              LABEL,
              "group mt-10 inline-flex items-center gap-3 border-b border-ink/40 pb-1.5 text-ink transition-colors hover:border-ink md:mt-12 md:text-xs",
            )}
          >
            Start your inquiry
            <span
              aria-hidden="true"
              className="transition-transform duration-500 group-hover:translate-y-1"
            >
              &darr;
            </span>
          </a>
        </Reveal>
      </div>

      {/* Three prints: one tall on the right, one lower on the left, one small tucked above. */}
      <div className="relative mt-14 md:col-span-6 md:mt-0">
        <div className="relative ml-auto w-[68%] md:w-[60%]">
          <DevelopPhoto
            photo={photos[0]}
            priority
            caption
            sizes="(min-width: 768px) 28vw, 68vw"
          />
        </div>
        <div className="absolute bottom-[14%] left-0 w-[42%] md:bottom-[18%] md:w-[38%]">
          <DevelopPhoto
            photo={photos[1]}
            delay={260}
            sizes="(min-width: 768px) 18vw, 42vw"
          />
        </div>
        <div className="absolute top-[-6%] left-[10%] w-[26%] md:top-[-4%] md:left-[14%] md:w-[22%]">
          <DevelopPhoto
            photo={photos[2]}
            delay={520}
            sizes="(min-width: 768px) 11vw, 26vw"
          />
        </div>
      </div>
    </header>
  );
}

/** A short letter from Gaurav and Priyanka, signed with the feather, and every way to reach them. */
function Note({ content }: { content: InquireContent }) {
  const settings = useSiteSettings();
  const instagram = settings.socialLinks.find(
    ({ name }) => name.toLowerCase() === "instagram",
  );
  const [signRef, signed] = useReveal<HTMLParagraphElement>(0.6);

  const details = [
    {
      label: "Email",
      value: settings.email,
      href: `mailto:${settings.email}`,
    },
    {
      label: "Phone",
      value: settings.phone,
      href: phoneHref(settings.phone),
    },
    {
      label: "WhatsApp",
      value: "Message us",
      href: whatsappHref(settings),
      external: true,
    },
    ...(instagram
      ? [
          {
            label: "Instagram",
            value: "Follow along",
            href: instagram.href,
            external: true,
          },
        ]
      : []),
  ];

  return (
    <section
      aria-label="A note from us"
      className="bg-[#101010] px-4 py-20 text-paper md:px-[5vw] md:py-[16svh] md:pr-24"
    >
      <div className="md:grid md:grid-cols-12 md:items-center md:gap-x-[2vw]">
        <Reveal className="md:col-span-4">
          <div className="relative aspect-[4/5] overflow-hidden">
            <Image
              src={content.foundersPhoto}
              alt="Gaurav and Priyanka Shukla"
              fill
              quality={90}
              sizes="(min-width: 768px) 30vw, 100vw"
              className="object-cover"
            />
          </div>
          <p className={cn(LABEL, "mt-3 text-paper/45")}>{content.signature}</p>
        </Reveal>

        <div className="mt-14 md:col-span-7 md:col-start-6 md:mt-0">
          <Reveal>
            <p className={cn(LABEL, "text-paper/50")}>A note from us</p>
          </Reveal>
          <Reveal delay={120}>
            <h2 className="mt-7 font-display text-[10vw] leading-[1.05] tracking-[-0.01em] md:mt-9 md:text-[min(4.2vw,8svh)]">
              {content.noteHeadingTop}
              <br />
              <span className="italic">{content.noteHeadingItalic}</span>
            </h2>
          </Reveal>
          <Reveal delay={240}>
            <p className="mt-8 max-w-xl font-display text-lg leading-relaxed text-paper/70 md:mt-10 md:text-xl md:leading-relaxed">
              {content.noteBody}
            </p>
          </Reveal>
          {/* The signature writes itself in as it arrives, the feather lifting from the last stroke. */}
          <p
            ref={signRef}
            className="mt-10 flex items-end gap-3 font-display text-3xl italic md:mt-12 md:text-4xl"
          >
            <span
              className={cn(
                "transition-[clip-path] duration-[1800ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
                signed
                  ? "[clip-path:inset(0_0_0_0)]"
                  : "[clip-path:inset(0_100%_0_0)]",
              )}
            >
              {content.signature}
            </span>
            <Feather
              className={cn(
                "mb-[0.55em] w-[1.3em] transition-[opacity,translate,rotate] delay-[1400ms] duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                signed
                  ? "translate-0 rotate-0 opacity-100"
                  : "-translate-x-3 translate-y-2 -rotate-12 opacity-0",
              )}
            />
          </p>

          <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-paper/15 pt-10 md:mt-16 md:gap-x-[3vw]">
            {details.map(({ label, value, href, external }, index) => (
              <Reveal key={label} delay={index * 100}>
                <dt className={cn(LABEL, "text-paper/40")}>{label}</dt>
                <dd className="mt-3">
                  <a
                    href={href}
                    {...(external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className={cn(
                      DETAIL_VALUE,
                      label === "Email" && "break-all",
                    )}
                  >
                    {value}
                  </a>
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/**
 * Desktop: a full-height photograph held beside the form, shown whole. It develops into the next
 * couple as each chapter arrives, and three small feathers fill in as the chapters pass.
 */
function Panel({
  photos,
  active,
}: {
  photos: readonly (FaqPhoto | undefined)[];
  active: number;
}) {
  const shown = photos[active];
  return (
    <div className="relative hidden md:block">
      <div className="sticky top-0 h-svh overflow-hidden bg-[#101010]">
        {photos.map((photo, index) =>
          photo ? (
            <figure
              key={photo.src}
              aria-hidden={index !== active}
              className={cn(
                "absolute inset-0 transition-[opacity,filter,scale] duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                index === active
                  ? "scale-100 opacity-100 [filter:blur(0px)_brightness(1)]"
                  : "scale-[1.04] opacity-0 [filter:blur(14px)_brightness(1.4)]",
              )}
            >
              <Image
                src={photo.src}
                alt={captionOf(photo)}
                fill
                quality={90}
                sizes="50vw"
                className="object-contain"
              />
            </figure>
          ) : null,
        )}
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/45 to-transparent" />
        <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-6 text-white">
          <div className="flex items-end gap-2" aria-hidden="true">
            {CHAPTERS.map((_, index) => (
              <Feather
                key={index}
                className={cn(
                  "w-6 transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  index <= active ? "opacity-100" : "translate-y-1 opacity-25",
                )}
              />
            ))}
          </div>
          <p className={cn(LABEL, "text-right")}>
            {shown ? captionOf(shown) : null}
          </p>
        </div>
      </div>
    </div>
  );
}

/** Phones: each chapter opens on its photograph, full width and whole. */
function InlinePhoto({ photo }: { photo: FaqPhoto | undefined }) {
  return (
    <div className="-mx-4 mt-8 md:hidden">
      <DevelopPhoto photo={photo} sizes="100vw" />
      {photo ? (
        <p className={cn(LABEL, "mt-3 px-4 text-ink/45")}>{captionOf(photo)}</p>
      ) : null}
    </div>
  );
}

/** A form chapter: a small feather and its number, the title set large, then its fields. */
function Chapter({
  index,
  photo,
  children,
}: {
  index: number;
  photo: FaqPhoto | undefined;
  children: React.ReactNode;
}) {
  const [ref, visible] = useReveal<HTMLDivElement>(0.08);
  const [first, rest] = CHAPTERS[index];
  return (
    <section
      data-inquire-marker={index}
      aria-labelledby={`chapter-${index}`}
      className={cn(
        "relative has-[[data-open]]:z-10",
        index > 0 && "mt-20 md:mt-[14svh]",
      )}
    >
      <InlinePhoto photo={photo} />
      <div
        ref={ref}
        className={cn(
          "pt-10 transition-[opacity,translate] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] md:pt-0",
          visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0",
        )}
      >
        <p className={cn(LEGEND, "flex items-center gap-3")}>
          <Feather className="w-5 text-ink/60" />0{index + 1} / 03
        </p>
        <h2
          id={`chapter-${index}`}
          className="mt-5 font-display text-[12vw] leading-[1.02] tracking-[-0.01em] md:mt-6 md:text-[min(4.4vw,8.5svh)]"
        >
          {first} <span className="italic">{rest}</span>
        </h2>
        <div className="mt-6 border-t border-ink/15 md:mt-8">{children}</div>
      </div>
    </section>
  );
}

function ThankYou({
  photo,
  onClose,
  thanksMessage,
  signature,
}: {
  photo: FaqPhoto | undefined;
  onClose: () => void;
  thanksMessage: string;
  signature: string;
}) {
  useEffect(() => {
    pauseScroll();
    return () => resumeScroll();
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Inquiry sent"
      className="fixed inset-0 z-[45] grid animate-[inquire-thanks-in_1200ms_cubic-bezier(0.76,0,0.24,1)_both] bg-canvas text-ink md:grid-cols-[min(calc(100svh*1800/2523),50vw)_minmax(0,1fr)]"
    >
      <div className="relative hidden bg-[#101010] md:block">
        {photo ? (
          <Image
            src={photo.src}
            alt={captionOf(photo)}
            fill
            quality={90}
            sizes="50vw"
            className="object-contain"
          />
        ) : null}
      </div>
      <div className="relative flex flex-col justify-center overflow-hidden px-4 pr-10 md:px-[5vw] md:pr-24">
        <Feather className="pointer-events-none absolute top-[10%] right-[-20%] w-[70vw] animate-[feather-sway_14s_ease-in-out_infinite_alternate] text-ink opacity-[0.05] motion-reduce:animate-none md:right-[-10%] md:w-[38vw]" />
        <p className={cn(LABEL, "relative text-ink/50")}>Inquiry received</p>
        <h2 className="relative mt-7 font-display text-[16vw] leading-[0.95] md:text-[min(7vw,12svh)]">
          Thank <em className="italic">you.</em>
        </h2>
        <p className="relative mt-8 max-w-md font-display text-xl leading-snug text-ink/70 md:text-2xl">
          {thanksMessage}
        </p>
        <p className="relative mt-8 flex items-end gap-2.5 font-display text-2xl italic md:text-3xl">
          {signature}
          <Feather className="mb-[0.5em] w-[1.2em]" />
        </p>
        <div className="relative mt-12 flex flex-wrap items-center gap-x-10 gap-y-5">
          <Link
            href={ROUTES.HOME}
            className={cn(
              LABEL,
              "group inline-flex items-center gap-3 border-b border-ink/40 pb-1.5 transition-colors hover:border-ink md:text-xs",
            )}
          >
            See the portfolio
            <span
              aria-hidden="true"
              className="transition-transform duration-500 group-hover:translate-x-1"
            >
              &rarr;
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className={cn(
              LABEL,
              "cursor-pointer text-ink/50 transition-colors hover:text-ink md:text-xs",
            )}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Inquire: an opening set beside three couples' prints; a note from Gaurav and Priyanka with every
 * way to reach them; then the form in three chapters beside a photograph that changes as they
 * pass, the feather marking each one; and the questions couples ask before they write.
 */
export default function InquireView({ content }: { content: InquireContent }) {
  const [state, formAction, pending] = useActionState(sendInquiry, INITIAL);
  const [thanksClosed, setThanksClosed] = useState<InquiryState | null>(null);
  const showThanks = state.status === "sent" && thanksClosed !== state;
  const [errors, setErrors] = useState<InquiryErrors>({});
  const hasErrors = Object.keys(errors).length > 0;
  const lenis = useLenis();

  // One "Inquiry sent" in Vercel Analytics per inquiry that reached the studio's inbox.
  useEffect(() => {
    if (state.status === "sent") track("Inquiry sent");
  }, [state]);

  // A fresh draw of couples for each visit, made in the browser so first paint matches the server.
  const [photos, setPhotos] = useState<readonly FaqPhoto[]>([]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the random draw must wait for the browser
    setPhotos(drawInquirePhotos(THANKS + 1, content.photos));
  }, [content.photos]);
  const pick = (indices: number[]) => indices.map((index) => photos[index]);

  // The panel follows whichever chapter (then the questions) crosses the middle of the screen.
  const [active, setActive] = useState(0);
  useEffect(() => {
    const markers = [
      ...document.querySelectorAll<HTMLElement>("[data-inquire-marker]"),
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number(
            (entry.target as HTMLElement).dataset.inquireMarker,
          );
          if (index >= 0) setActive(index);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    markers.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  // Checked here first so a slip never reaches the server, which would clear everything typed.
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const form = event.currentTarget;
    const found = validateInquiry(new FormData(form));
    setErrors(found);
    const first = Object.keys(found)[0];
    if (!first) return;
    event.preventDefault();
    const field = form.elements.namedItem(first);
    if (!(field instanceof HTMLInputElement)) return;
    field.focus({ preventScroll: true });
    if (lenis) lenis.scrollTo(field, { offset: -window.innerHeight / 3 });
    else field.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  const clearError = (event: React.FormEvent<HTMLFormElement>) => {
    const { name } = event.target as HTMLInputElement;
    if (!(name in errors)) return;
    setErrors((current) => {
      const next = { ...current };
      delete next[name as keyof InquiryErrors];
      return next;
    });
  };

  const panel = pick(PANEL);

  return (
    <article className="bg-canvas text-ink">
      <Opening photos={pick(OPENING)} content={content} />
      <Note content={content} />

      <div
        id="inquiry"
        className="scroll-mt-0 md:grid md:grid-cols-[min(calc(100svh*1800/2523),50vw)_minmax(0,1fr)]"
      >
        <Panel photos={panel} active={active} />

        {/* Right padding keeps everything clear of the fixed MENU and CONTACT labels. */}
        <div className="px-4 pt-10 pb-24 md:px-[5vw] md:pt-[18svh] md:pr-24 md:pb-32">
          <form
            action={formAction}
            noValidate
            onSubmit={onSubmit}
            onChange={clearError}
          >
            {/* Hidden from people; bots that fill it are quietly ignored. */}
            <input
              type="text"
              name="company"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] size-px opacity-0"
            />

            <Chapter index={0} photo={panel[0]}>
              <div className="mt-6 grid gap-x-6 gap-y-6 lg:grid-cols-2">
                <Field
                  name="name"
                  label="Your names"
                  required
                  autoComplete="name"
                  className="lg:col-span-2"
                  error={errors.name}
                />
                <Field
                  name="email"
                  label="Email"
                  type="email"
                  required
                  autoComplete="email"
                  error={errors.email}
                />
                <InquirePhone error={errors.phone} />
                <Field
                  name="location"
                  label="Where do you live?"
                  autoComplete="address-level2"
                  className="lg:col-span-2"
                />
              </div>
              <div className="mt-10">
                <Pills
                  name="role"
                  legend="You are the"
                  options={INQUIRY_OPTIONS.role}
                />
              </div>
            </Chapter>

            <Chapter index={1} photo={panel[1]}>
              <div className="mt-8 space-y-10">
                <Pills
                  name="eventType"
                  legend="Celebration"
                  options={INQUIRY_OPTIONS.eventType}
                />
                <InquireDates />
                <Field name="venue" label="Venue & city" />
                <Pills
                  name="coverage"
                  legend="Coverage"
                  options={INQUIRY_OPTIONS.coverage}
                />
              </div>
            </Chapter>

            <Chapter index={2} photo={panel[2]}>
              <div className="mt-8 space-y-10">
                <TextArea name="message" label="Tell us about you two" />
                <Pills
                  name="heardFrom"
                  legend="How did you find us?"
                  options={INQUIRY_OPTIONS.heardFrom}
                />
                <Field name="instagram" label="Your Instagram (optional)" />
                <div>
                  <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink/60">
                    <input
                      type="checkbox"
                      name="consent"
                      aria-required
                      aria-invalid={Boolean(errors.consent)}
                      aria-describedby="consent-error"
                      className="mt-1 size-4 shrink-0 cursor-pointer accent-ink aria-invalid:outline-1 aria-invalid:outline-offset-2 aria-invalid:outline-red-800"
                    />
                    <span>
                      I agree to my details being stored so the studio can reply
                      to this inquiry, as described in the{" "}
                      <Link
                        href={ROUTES.PRIVACY}
                        className="underline underline-offset-2"
                      >
                        privacy policy
                      </Link>
                      .
                    </span>
                  </label>
                  <div className="pl-7">
                    <FieldError id="consent-error" error={errors.consent} />
                  </div>
                </div>
              </div>

              {/* Send: the feather lifts away on hover, and keeps drifting while it sends. */}
              <button
                type="submit"
                disabled={pending}
                className="group mt-14 flex w-full cursor-pointer items-center justify-between border-y border-ink py-6 font-display text-[2.6rem] leading-none tracking-[-0.01em] disabled:cursor-wait md:mt-16 md:py-8 md:text-[min(4.4vw,8svh)]"
              >
                <span className="sr-only">
                  {pending ? "Sending" : "Send inquiry"}
                </span>
                <span className="block overflow-hidden py-[0.12em] italic">
                  <RollingWord text={pending ? "Sending…" : "Send inquiry"} />
                </span>
                <Feather
                  className={cn(
                    "w-[1.1em] transition-[translate,rotate] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2 group-hover:-translate-y-2 group-hover:-rotate-12",
                    pending &&
                      "animate-[feather-sway_1.6s_ease-in-out_infinite_alternate]",
                  )}
                />
              </button>
              <p
                aria-live="polite"
                className="mt-4 min-h-6 text-sm text-red-800"
              >
                {hasErrors
                  ? "A few details need another look above."
                  : state.status === "error"
                    ? state.message
                    : ""}
              </p>
            </Chapter>
          </form>

          <div data-inquire-marker={3}>
            <InlinePhoto photo={panel[3]} />
            <InquireFaq questions={content.questions} />
          </div>
        </div>
      </div>

      {showThanks && (
        <ThankYou
          photo={photos[THANKS]}
          onClose={() => setThanksClosed(state)}
          thanksMessage={content.thanksMessage}
          signature={content.signature}
        />
      )}
    </article>
  );
}
