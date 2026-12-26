"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  ViewTransition,
} from "react";
import { ROUTES, type Gallery, type GalleryImage } from "@/lib/constants";
import { coverTransitionName, settleCoverMorph } from "@/lib/coverMorph";
import { useLenis } from "@/lib/lenis";
import { useIdleAutoScroll } from "@/lib/useIdleAutoScroll";
import { previousPathname } from "@/lib/visit-history";
import {
  SERIF_ITALIC_IN_CAPS,
  withItalics,
  withoutStars,
} from "@/lib/withItalics";
import { SIDE_LABEL } from "@/lib/sideLabel";
import { cn } from "@/lib/utils";
import { locate, occasionOf } from "@/lib/places";
import { placeOf } from "../PortfolioPage/places";
import GalleryLightbox from "./GalleryLightbox";
import NextWedding from "./NextWedding";

const SMALL_CAPS =
  "font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.22em] uppercase md:text-[0.6875rem]";

const imageNumber = (index: number) => String(index + 1).padStart(2, "0");
const isWide = ({ width, height }: GalleryImage) => width > height;

type Placed = { image: GalleryImage; index: number };
/**
 * One beat of the story. wide: a landscape across the page. hero: one portrait, the full height of
 * the screen. pair: two side by side, the second set lower. asym: one large and one small, like a
 * magazine spread. trio: three across, the middle one set lower. No photograph is left alone on an
 * empty page: the screen always holds a full beat.
 */
type Row = {
  kind: "wide" | "hero" | "pair" | "asym" | "trio";
  photos: Placed[];
  flip: boolean;
};

/** The rhythm portraits follow, repeated; landscapes always take a beat of their own. */
const RHYTHM = [
  "hero",
  "pair",
  "asym",
  "trio",
  "pair",
  "asym",
  "trio",
] as const;
const NEEDS = { hero: 1, pair: 2, asym: 2, trio: 3 } as const;

/** How many portraits follow in a row from `from`, before a landscape or the end. */
function portraitsAhead(images: readonly GalleryImage[], from: number) {
  let count = 0;
  while (images[from + count] && !isWide(images[from + count])) count += 1;
  return count;
}

function compose(images: readonly GalleryImage[]): Row[] {
  const rows: Row[] = [];
  let i = 0;
  let beat = 0;
  while (i < images.length) {
    if (isWide(images[i])) {
      rows.push({
        kind: "wide",
        photos: [{ image: images[i], index: i }],
        flip: false,
      });
      i += 1;
      continue;
    }
    let kind: Row["kind"] = RHYTHM[beat % RHYTHM.length];
    // Not enough portraits before the next landscape: fall back to the beat that fits.
    const ahead = portraitsAhead(images, i);
    if (NEEDS[kind] > ahead) kind = ahead >= 2 ? "pair" : "hero";
    const count = NEEDS[kind];
    rows.push({
      kind,
      photos: images
        .slice(i, i + count)
        .map((image, k) => ({ image, index: i + k })),
      flip: beat % 2 === 1,
    });
    i += count;
    beat += 1;
  }
  return rows;
}

/** Never wider than the room beside the photograph, which narrows on small laptops and tablets. */
const NAME_SIZE =
  "block text-[length:var(--name-phone)] md:text-[length:min(var(--name-desk),var(--name-fit))]";

/** How wide the display face sets each letter, upright or italic, in hundredths of its size. */
const LETTER_WIDTHS = new Map(
  "A62 B68 C71 D75 E71 F63 G74 H77 I36 J44 K67 L62 M103 N75 O81 P62 Q80 R65 S60 T71 U69 V72 W111 X69 Y59 Z65 a51 b54 c51 d54 e52 f32 g48 h56 i32 j31 k46 l28 m86 n57 o54 p55 q53 r42 s44 t35 u54 v46 w71 x48 y45 z50"
    .split(" ")
    .map((entry) => [entry[0], Number(entry.slice(1)) / 100]),
);
const widthOf = (name: string) =>
  Array.from(name).reduce(
    (sum, letter) => sum + (LETTER_WIDTHS.get(letter) ?? 0.6),
    0,
  );

/** The name sized to fill its half of the opening without running into the photograph. */
function nameSize(first: string, second: string) {
  // Phones put "& " before the second name; desktop sets the "&" on the photograph instead.
  const phone = Math.max(first.length, second.length + 2);
  const desk = Math.max(first.length, second.length);
  return {
    phone: `${Math.min(17, 92 / (phone * 0.5)).toFixed(2)}vw`,
    desk: `${Math.min(9.5, 27 / (desk * 0.5)).toFixed(2)}vw`,
    // The most the wider name's own column can hold on one line (cqi), with a sliver to spare.
    fit: `${(98 / Math.max(widthOf(first), widthOf(second))).toFixed(2)}cqi`,
  };
}

function Photo({
  placed,
  title,
  sizes,
  className,
  style,
}: {
  placed: Placed;
  title: string;
  sizes: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const { image, index } = placed;
  return (
    <figure
      data-story-photo={index}
      className={cn("relative overflow-hidden bg-ink/[0.04]", className)}
      // Sized by its own shape, so the whole frame always shows: never cropped.
      style={
        {
          aspectRatio: `${image.width} / ${image.height}`,
          "--r": image.width / image.height,
          ...style,
        } as React.CSSProperties
      }
    >
      <Image
        src={image.src}
        alt={`${title}, photograph ${index + 1}`}
        fill
        quality={90}
        sizes={sizes}
        onLoad={(event) => {
          event.currentTarget.dataset.loaded = "";
        }}
        className="object-cover"
      />
    </figure>
  );
}

function StoryRow({ row, title }: { row: Row; title: string }) {
  const [a, b] = row.photos;
  switch (row.kind) {
    case "wide":
      return (
        <Photo
          placed={a}
          title={title}
          sizes="(min-width: 768px) 88vw, 100vw"
          // Never taller than the screen, so the whole photograph is always seen at once.
          className="w-full md:mx-auto md:w-[min(88vw,calc(88svh*var(--r)))]"
        />
      );
    case "hero":
      return (
        <Photo
          placed={a}
          title={title}
          sizes="(min-width: 768px) 66vh, 100vw"
          className="w-full md:mx-auto md:w-[calc(92svh*var(--r))] md:max-w-[88vw]"
        />
      );
    case "pair":
      return (
        <div className="grid grid-cols-2 items-start gap-2 px-3 md:flex md:justify-center md:gap-[2.5vw] md:px-0">
          <Photo
            placed={a}
            title={title}
            sizes="(min-width: 768px) 34vw, 50vw"
            className="md:w-[min(34vw,calc(88svh*var(--r)))]"
          />
          <Photo
            placed={b}
            title={title}
            sizes="(min-width: 768px) 34vw, 50vw"
            className="mt-16 md:mt-[12vh] md:w-[min(34vw,calc(88svh*var(--r)))]"
          />
        </div>
      );
    case "asym":
      return (
        <div
          className={cn(
            "flex flex-col gap-3 md:items-end md:justify-center md:gap-[3vw]",
            row.flip ? "md:flex-row-reverse" : "md:flex-row",
          )}
        >
          <Photo
            placed={a}
            title={title}
            sizes="(min-width: 768px) 48vw, 100vw"
            className="w-full md:w-[min(48vw,calc(90svh*var(--r)))]"
          />
          <Photo
            placed={b}
            title={title}
            sizes="(min-width: 768px) 30vw, 60vw"
            className={cn(
              "w-[60%] md:mb-[8vh] md:w-[min(30vw,calc(88svh*var(--r)))]",
              row.flip ? "mr-3 ml-auto md:m-0" : "ml-3 md:m-0",
            )}
          />
        </div>
      );
    case "trio":
      return (
        <div className="grid grid-cols-2 items-start gap-2 px-3 md:flex md:justify-center md:gap-[2vw] md:px-0">
          <Photo
            placed={a}
            title={title}
            sizes="(min-width: 768px) 28vw, 100vw"
            className="col-span-2 md:w-[min(28vw,calc(88svh*var(--r)))]"
          />
          <Photo
            placed={b}
            title={title}
            sizes="(min-width: 768px) 28vw, 50vw"
            className="md:mt-[10vh] md:w-[min(28vw,calc(88svh*var(--r)))]"
          />
          <Photo
            placed={row.photos[2]}
            title={title}
            sizes="(min-width: 768px) 28vw, 50vw"
            className="mt-12 md:mt-0 md:w-[min(28vw,calc(88svh*var(--r)))]"
          />
        </div>
      );
  }
}

/**
 * A name that develops letter by letter out of a soft blur, as the Fourfold name does when the site
 * opens. Each name starts beside the photograph and works outward.
 */
function Letters({
  text,
  fromEnd = false,
}: {
  text: string;
  fromEnd?: boolean;
}) {
  const letters = Array.from(text);
  return (
    // One line always: a name is never split between its letters.
    <span className="block whitespace-nowrap">
      {letters.map((letter, index) => (
        <span
          key={index}
          data-name-letter
          // Room for the italic's slant and swashes, so the animation never clips them; the
          // negative margin keeps the spacing as it was.
          className="-m-[0.4em] inline-block p-[0.4em]"
          style={
            {
              "--i": fromEnd ? letters.length - 1 - index : index + 1,
            } as React.CSSProperties
          }
        >
          {letter}
        </span>
      ))}
    </span>
  );
}

export default function GalleryView({
  gallery,
  galleries,
}: {
  gallery: Gallery;
  galleries: readonly Gallery[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const openingRef = useRef<HTMLDivElement>(null);
  const storyRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const shownRef = useRef(0);
  const [lightboxAt, setLightboxAt] = useState<number | null>(null);
  // How each photograph is described to search engines and screen readers.
  const name = withoutStars(gallery.title);
  const where = [gallery.venue, locate(gallery.city)?.full ?? gallery.city]
    .filter(Boolean)
    .map((part) => withoutStars(String(part)))
    .join(", ");
  // " at The Biltmore, Miami, Florida, USA", or nothing when the place isn't filled in.
  const atPlace = where ? ` ${gallery.venue ? "at" : "in"} ${where}` : "";
  const photoLabel = atPlace
    ? `${name}'s ${occasionOf(gallery.subtitle)}${atPlace}`
    : name;
  const lenis = useLenis();
  // Left alone, the story drifts slowly down through the photographs and rests at the end.
  useIdleAutoScroll(gallery.images.length > 0, { loop: false });
  const [firstName, secondName = ""] = gallery.title.split(" & ");
  const size = nameSize(firstName, secondName);
  const nameStyle = {
    "--name-phone": size.phone,
    "--name-desk": size.desk,
    "--name-fit": size.fit,
  } as React.CSSProperties;
  const position = galleries.findIndex(({ slug }) => slug === gallery.slug);
  const nextGallery = galleries[(position + 1) % galleries.length];
  const rows = compose(gallery.images);
  const total = gallery.images.length;
  // A published wedding shows its magazine cover halfway through the story.
  const pressAfter = gallery.featured?.cover ? Math.floor(rows.length / 2) : -1;

  const closeLightbox = useCallback((index: number) => {
    setLightboxAt(null);
    const photo = storyRef.current?.querySelector(
      `[data-story-photo="${index}"]`,
    );
    if (!photo) return;
    const { top, height } = photo.getBoundingClientRect();
    window.scrollTo({
      top: window.scrollY + top + height / 2 - window.innerHeight / 2,
      behavior: "instant",
    });
  }, []);

  // Phones: tapping a photograph opens it full screen.
  const handleTap = (event: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia("(min-width: 48rem)").matches) return;
    const photo = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-story-photo]",
    );
    if (photo) setLightboxAt(Number(photo.dataset.storyPhoto));
  };

  // Arrived through a cover morph: let it land before the cover's own entrance rules return.
  useEffect(() => settleCoverMorph(), []);

  // Entrance: once the page is visible (after the intro on a fresh load), the opening unveils.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const root = document.documentElement;
    root.dataset.gallery = "";
    let frame = 0;
    const enter = () => {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          section.dataset.entered = "";
        });
      });
    };
    let introObserver: MutationObserver | undefined;
    if (root.dataset.intro) enter();
    else {
      introObserver = new MutationObserver(() => {
        if (!root.dataset.intro) return;
        introObserver?.disconnect();
        enter();
      });
      introObserver.observe(root, { attributeFilter: ["data-intro"] });
    }
    return () => {
      introObserver?.disconnect();
      cancelAnimationFrame(frame);
      delete root.dataset.gallery;
    };
  }, []);

  // Desktop: the arrow keys step through the story one photograph at a time, each one glided to
  // the middle of the screen. Above the first photograph, the next key starts the story.
  useEffect(() => {
    const story = storyRef.current;
    if (!story || lightboxAt !== null) return;
    const photos = Array.from(
      story.querySelectorAll<HTMLElement>("[data-story-photo]"),
    );
    if (!photos.length) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const step =
        event.key === "ArrowDown" || event.key === "ArrowRight"
          ? 1
          : event.key === "ArrowUp" || event.key === "ArrowLeft"
            ? -1
            : 0;
      if (!step || event.metaKey || event.ctrlKey || event.altKey) return;
      if (document.documentElement.dataset.menu !== undefined) return;
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("input, textarea, select, [contenteditable]")
      )
        return;
      const firstTop = photos[0].getBoundingClientRect().top;
      const beforeStory = firstTop > window.innerHeight * 0.6;
      let next = beforeStory && step > 0 ? 0 : shownRef.current + step;
      if (beforeStory && step < 0) return;
      // Back past the first photograph returns to the opening.
      if (next < 0) {
        event.preventDefault();
        if (lenis) lenis.scrollTo(0, { duration: 1.2 });
        else window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      next = Math.min(next, photos.length - 1);
      event.preventDefault();
      const { top, height } = photos[next].getBoundingClientRect();
      const y = window.scrollY + top + height / 2 - window.innerHeight / 2;
      if (lenis) lenis.scrollTo(y, { duration: 1.1 });
      else window.scrollTo({ top: y, behavior: "smooth" });
      shownRef.current = next;
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lenis, lightboxAt]);

  // Scrolling away from the opening parts the names and draws the photograph closer; the counter
  // follows whichever photograph is nearest the middle of the screen.
  useEffect(() => {
    const opening = openingRef.current;
    const story = storyRef.current;
    const counter = counterRef.current;
    if (!opening || !story || !counter) return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const photos = Array.from(
      story.querySelectorAll<HTMLElement>("[data-story-photo]"),
    );
    let centers: number[] = [];
    const measure = () => {
      centers = photos.map((photo) => {
        const { top, height } = photo.getBoundingClientRect();
        return top + window.scrollY + height / 2;
      });
    };

    let frame = 0;
    const render = () => {
      frame = 0;
      const progress = Math.min(
        Math.max(window.scrollY / window.innerHeight, 0),
        1,
      );
      if (!reducedMotion)
        opening.style.setProperty("--part", progress.toFixed(4));
      const middle = window.scrollY + window.innerHeight / 2;
      let nearest = 0;
      centers.forEach((center, index) => {
        if (Math.abs(center - middle) < Math.abs(centers[nearest] - middle))
          nearest = index;
      });
      if (nearest !== shownRef.current) {
        shownRef.current = nearest;
        counter.textContent = imageNumber(nearest);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    // Each photograph develops as it arrives: from a soft, pale blur into the print.
    const develop = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          (entry.target as HTMLElement).dataset.inview = "";
          develop.unobserve(entry.target);
        }),
      { rootMargin: "0px 0px -10% 0px" },
    );
    photos.forEach((photo) => develop.observe(photo));

    const resize = new ResizeObserver(() => {
      measure();
      schedule();
    });
    resize.observe(story);
    measure();
    render();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      develop.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
    };
  }, []);

  const place = placeOf(gallery);

  return (
    <section ref={sectionRef} className="relative bg-canvas text-ink">
      <h1 className="sr-only">
        {`${withoutStars(gallery.subtitle)} ${name}${atPlace}`}
      </h1>

      {/* BACK and the photograph number rest on the left edge, as MENU and INQUIRE do on the right. */}
      <div className="pointer-events-none fixed top-6 left-3 z-50 text-paper mix-blend-difference md:left-5">
        <div data-gallery-edge>
          <Link
            href={ROUTES.PORTFOLIO}
            onClick={(event) => {
              // Came here from the home page or the index within this visit: step back through
              // history, so that page returns at the exact spot. Otherwise open the index fresh.
              const previous = previousPathname();
              if (
                (previous === ROUTES.HOME || previous === ROUTES.PORTFOLIO) &&
                !event.metaKey &&
                !event.ctrlKey &&
                !event.shiftKey
              ) {
                event.preventDefault();
                window.history.back();
              }
            }}
            className={cn(
              SIDE_LABEL,
              "relative block rotate-180 transition-opacity duration-300 after:absolute after:-inset-x-3 after:-inset-y-2 after:content-[''] hover:opacity-60 focus-visible:opacity-60",
            )}
          >
            Back
          </Link>
        </div>
      </div>
      {total > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed bottom-16 left-3 z-50 text-paper mix-blend-difference md:bottom-12 md:left-5"
        >
          <div
            data-gallery-edge
            className="flex flex-col items-center gap-3 md:gap-4"
          >
            <span
              className={cn(
                SIDE_LABEL,
                "pointer-events-none rotate-180 tabular-nums",
              )}
            >
              <span ref={counterRef}>{imageNumber(0)}</span>
            </span>
            <span className="rotate-180 font-brand-sub text-[0.5625rem] font-medium tracking-[0.2em] tabular-nums [writing-mode:vertical-rl] md:text-[0.625rem]">
              of {String(total).padStart(2, "0")}
            </span>
          </div>
        </div>
      )}

      {/* The opening: the names either side of the cover, parting as the story begins. */}
      <div
        ref={openingRef}
        className="relative flex min-h-svh flex-col items-center px-4 pt-24 pb-10 md:grid md:h-svh md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-[2.5vw] md:px-[3vw] md:pt-16 md:pb-14"
        style={{ "--part": 0 } as React.CSSProperties}
      >
        <p
          aria-hidden="true"
          style={nameStyle}
          className="w-full text-center font-display leading-[0.92] md:[container-type:inline-size] md:translate-x-[calc(var(--part)*-6vw)] md:text-right md:opacity-[calc(1-var(--part)*0.7)]"
        >
          <span className={NAME_SIZE}>
            <Letters text={firstName} fromEnd />
          </span>
        </p>

        <div className="relative order-2 mt-6 w-full md:order-none md:mt-0 md:w-auto">
          <div
            className="relative mx-auto w-full overflow-hidden md:h-[74svh] md:w-auto md:scale-[calc(1+var(--part)*0.06)]"
            style={{
              aspectRatio: `1 / ${gallery.coverShape ?? gallery.coverRatio ?? 4 / 3}`,
            }}
          >
            {/* The home-page frame grows into this cover when a couple is opened from there. */}
            <ViewTransition
              name={coverTransitionName(gallery.slug)}
              share="morph"
              default="none"
            >
              <div data-gallery-cover className="absolute inset-0">
                <div className="absolute inset-0">
                  <Image
                    src={gallery.cover}
                    alt={gallery.title}
                    fill
                    loading="eager"
                    fetchPriority="high"
                    quality={90}
                    sizes="(min-width: 768px) 60vh, 100vw"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            </ViewTransition>
          </div>
          {/* Desktop: the "&" rests on the photograph's lower edge, so both names stand evenly either side. */}
          <span
            aria-hidden="true"
            data-gallery-fade
            style={{ "--i": 7 } as React.CSSProperties}
            className="absolute bottom-0 left-1/2 z-10 hidden size-[4.5rem] -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full bg-canvas font-display text-[2.25rem] leading-none text-ink italic md:flex lg:size-20 lg:text-[2.5rem]"
          >
            <span className="-translate-y-[0.06em]">&amp;</span>
          </span>
        </div>

        <p
          aria-hidden="true"
          style={nameStyle}
          className="w-full text-center font-display leading-[0.92] italic md:[container-type:inline-size] md:translate-x-[calc(var(--part)*6vw)] md:text-left md:opacity-[calc(1-var(--part)*0.7)]"
        >
          {secondName ? (
            <span className={NAME_SIZE}>
              <span
                data-name-letter
                style={{ "--i": 0 } as React.CSSProperties}
                className="-my-[0.4em] -ml-[0.4em] inline-block px-[0.4em] py-[0.4em] text-[0.55em] not-italic md:hidden"
              >
                &amp;
              </span>
              <Letters text={secondName} />
            </span>
          ) : null}
        </p>

        {/* Where, and where it was published: one quiet line under the opening. */}
        <p
          data-gallery-fade
          style={{ "--i": 3 } as React.CSSProperties}
          className="order-3 mt-6 flex flex-wrap items-baseline justify-center gap-x-3 gap-y-2 text-center md:absolute md:inset-x-0 md:bottom-6 md:mt-0"
        >
          <span className={cn(SMALL_CAPS, "text-ink/55")}>
            {withItalics(gallery.subtitle, SERIF_ITALIC_IN_CAPS)}
            {place ? (
              <> &middot; {withItalics(place, SERIF_ITALIC_IN_CAPS)}</>
            ) : null}
          </span>
          {gallery.featured ? (
            <span className="font-display text-sm leading-none text-ink/60 italic md:text-base">
              <span aria-hidden="true" className="mr-3 text-ink/25">
                &middot;
              </span>
              Published in {gallery.featured.publication}
            </span>
          ) : null}
        </p>
      </div>

      {/* The story: photographs in a magazine's rhythm, each developing as it arrives. */}
      <div
        ref={storyRef}
        onClick={handleTap}
        className="flex flex-col gap-14 pt-16 pb-28 md:gap-[13vh] md:pt-[16vh] md:pb-[20vh]"
      >
        {rows.map((row, index) => (
          <div key={row.photos[0].image.src} className="contents">
            <StoryRow row={row} title={photoLabel} />
            {index === pressAfter && gallery.featured?.cover ? (
              <figure className="mx-auto flex w-[62%] flex-col items-center md:w-[20vw]">
                <span
                  className="relative block w-full overflow-hidden shadow-[0_1.5rem_3rem_-1.5rem_rgb(0_0_0/0.35)]"
                  style={{
                    aspectRatio: `1 / ${gallery.featured.ratio ?? 4 / 3}`,
                  }}
                >
                  <Image
                    src={gallery.featured.cover}
                    alt={`${gallery.title} in ${gallery.featured.publication}`}
                    fill
                    quality={90}
                    sizes="(min-width: 768px) 20vw, 62vw"
                    className="object-cover object-top"
                  />
                </span>
                <figcaption className="mt-5 text-center">
                  <span className={cn(SMALL_CAPS, "block text-ink/45")}>
                    As published in
                  </span>
                  <span className="mt-2 block font-display text-xl text-ink/80 italic md:text-2xl">
                    {gallery.featured.publication}
                  </span>
                </figcaption>
              </figure>
            ) : null}
          </div>
        ))}
      </div>

      {nextGallery.slug !== gallery.slug && (
        <NextWedding gallery={nextGallery} />
      )}

      {total > 0 && (
        <div className="pointer-events-none fixed bottom-8 left-3 z-50 text-paper mix-blend-difference md:hidden">
          <div data-gallery-edge>
            <button
              type="button"
              onClick={() => setLightboxAt(shownRef.current)}
              aria-label="View all photographs"
              // A thumb-sized target around the small grid icon.
              className="pointer-events-auto relative grid size-5 cursor-pointer grid-cols-3 gap-[3px] transition-opacity duration-300 after:absolute after:-inset-3 after:content-[''] active:opacity-60"
            >
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className="bg-current" />
              ))}
            </button>
          </div>
        </div>
      )}
      <GalleryLightbox
        images={gallery.images}
        title={photoLabel}
        openAt={lightboxAt}
        onClose={closeLightbox}
      />
    </section>
  );
}
