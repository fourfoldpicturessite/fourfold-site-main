import Link from "next/link";
import { ROUTES, SITE_NAME, SITE_SHORT_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

const DISCIPLINE = "Pictures";

export default function Logo({ className }: { className?: string }) {
  return (
    <Link
      href={ROUTES.HOME}
      aria-label={SITE_NAME}
      className={cn("inline-flex w-max flex-col items-start", className)}
    >
      <span className="relative inline-block">
        {/* Feather flourish sweeping over the "ld", painted in currentColor so it tracks the chrome. */}
        <span
          aria-hidden="true"
          data-intro-from="right"
          className="pointer-events-none absolute right-[-13%] bottom-[56%] aspect-[1024/682] w-[46%] bg-current [mask-image:url(/images/brand/feather.png)] [mask-size:contain] [mask-position:center] [mask-repeat:no-repeat]"
        />
        <span className="font-brand text-2xl leading-none font-normal tracking-[0.01em] whitespace-nowrap md:text-4xl">
          {SITE_SHORT_NAME}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="-mt-0.5 font-brand-sub text-[0.5rem] leading-none font-medium tracking-[0.35em] uppercase md:text-[0.6875rem]"
      >
        {DISCIPLINE}
      </span>
    </Link>
  );
}
