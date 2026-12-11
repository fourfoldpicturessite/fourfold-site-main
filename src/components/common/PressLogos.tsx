"use client";

import { useSiteSettings } from "@/components/layout/SiteSettingsProvider";
import { cn } from "@/lib/utils";

/**
 * The publications that have featured Fourfold, as their own wordmarks, edited in the CMS under
 * "Press logos". Each is a black-on-transparent image drawn through a mask, so it takes the page's
 * ink colour; `scale` balances them by eye so no single logo shouts.
 */
export default function PressLogos({ className }: { className?: string }) {
  const { pressLogos } = useSiteSettings();
  return (
    <ul
      className={cn(
        "grid grid-cols-2 items-center justify-items-center gap-x-6 gap-y-9 md:grid-cols-4 md:gap-x-[4vw] md:gap-y-12",
        className,
      )}
    >
      {pressLogos.map(({ name, src, ratio, scale }) => (
        <li key={name} className="flex items-center justify-center">
          <span
            role="img"
            aria-label={name}
            className="block h-[calc(var(--logo-h)*var(--s))] bg-current [--logo-h:1.5rem] md:[--logo-h:2.125rem]"
            style={
              {
                "--s": scale,
                aspectRatio: `${ratio}`,
                maskImage: `url(${src})`,
                WebkitMaskImage: `url(${src})`,
                maskSize: "contain",
                WebkitMaskSize: "contain",
                maskRepeat: "no-repeat",
                WebkitMaskRepeat: "no-repeat",
                maskPosition: "center",
                WebkitMaskPosition: "center",
              } as React.CSSProperties
            }
          />
        </li>
      ))}
    </ul>
  );
}
