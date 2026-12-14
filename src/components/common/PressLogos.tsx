"use client";

import { useSiteSettings } from "@/components/layout/SiteSettingsProvider";
import { cn } from "@/lib/utils";

/**
 * The publications that have featured Fourfold, as their own wordmarks, edited in the CMS under
 * "Press logos". Each is a black-on-transparent image, shown as a plain image (never a CSS mask,
 * which browsers block from another site unless that site allows it), softened by the list's
 * opacity; `scale` balances them by eye so no single logo shouts.
 */
export default function PressLogos({ className }: { className?: string }) {
  const { pressLogos } = useSiteSettings();
  return (
    <ul
      className={cn(
        // Two to a row on phones, four on desktop; a short last row sits centred.
        "flex flex-wrap items-center justify-center gap-y-9 opacity-80 md:gap-y-12",
        className,
      )}
    >
      {pressLogos.map(({ name, src, ratio, scale }) => (
        <li
          key={name}
          className="flex basis-1/2 items-center justify-center px-3 md:basis-1/4 md:px-[2vw]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- small wordmarks, already sized */}
          <img
            src={src}
            alt={name}
            loading="lazy"
            className="block h-[calc(var(--logo-h)*var(--s))] w-auto max-w-full object-contain [--logo-h:1.5rem] md:[--logo-h:2.125rem]"
            style={
              { "--s": scale, aspectRatio: `${ratio}` } as React.CSSProperties
            }
          />
        </li>
      ))}
    </ul>
  );
}
