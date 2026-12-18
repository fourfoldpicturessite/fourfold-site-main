import Link from "next/link";
import { ROUTES, SITE_NAME, SITE_SHORT_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

const DISCIPLINE = "Pictures";

export default function Logo({
  className,
  compact = false,
}: {
  className?: string;
  /** A touch smaller on phones (the home wall's header); the same from tablets up. */
  compact?: boolean;
}) {
  return (
    <Link
      href={ROUTES.HOME}
      aria-label={SITE_NAME}
      className={cn("inline-flex w-max flex-col items-center", className)}
    >
      <span className="relative inline-block">
        {/* A small feather resting just above the "ld", as in the official logo; painted in currentColor so it tracks the chrome. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-[-8%] bottom-[70%] aspect-[1024/682] w-[36%] bg-current [mask-image:url(/images/brand/feather.png)] [mask-size:contain] [mask-position:center] [mask-repeat:no-repeat]"
        />
        <span
          className={cn(
            "font-brand leading-none font-normal tracking-[0.01em] whitespace-nowrap md:text-4xl",
            compact ? "text-[1.3rem]" : "text-2xl",
          )}
        >
          {SITE_SHORT_NAME}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="-mt-0.5 -mr-[0.35em] font-brand-sub text-[0.5rem] leading-none font-medium tracking-[0.35em] uppercase md:mt-0 md:-mr-[0.4em] md:text-[0.5625rem] md:tracking-[0.4em]"
      >
        {DISCIPLINE}
      </span>
    </Link>
  );
}
