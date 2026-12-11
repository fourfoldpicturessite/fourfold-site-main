import Link from "next/link";
import Feather from "@/components/common/Feather";
import { ROUTES } from "@/lib/constants";
import type { SiteSettings } from "@/lib/site-settings";
import { withItalics } from "@/lib/withItalics";

const SMALL_CAPS =
  "font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.22em] uppercase md:text-[0.6875rem]";

/**
 * The page for an address that doesn't exist: in the site's own voice, a feather, a line in the
 * names' serif, and two quiet ways back to the work.
 */
export default function NotFoundView({
  content,
}: {
  content: SiteSettings["notFound"];
}) {
  return (
    <section className="flex min-h-svh flex-col items-center justify-center bg-canvas px-6 py-32 text-center text-ink">
      <Feather className="w-14 text-ink/25 md:w-16" />
      <p className={`${SMALL_CAPS} mt-8 text-ink/45`}>( 404 )</p>
      <h1 className="mt-6 font-display text-[clamp(2.75rem,8vw,6.5rem)] leading-[0.98] tracking-[-0.01em]">
        {content.headingTop}
        <br />
        {withItalics(content.headingItalic, "italic")}
      </h1>
      <p className="mt-8 max-w-[28rem] font-display text-lg leading-snug text-ink/65 md:mt-10 md:text-xl">
        {content.body}
      </p>
      <div className="mt-12 flex flex-wrap items-baseline justify-center gap-x-10 gap-y-5 md:mt-14">
        <Link
          href={ROUTES.HOME}
          className={`${SMALL_CAPS} group inline-flex items-baseline gap-2 border-b border-ink/40 pb-1.5 text-ink transition-colors hover:border-ink`}
        >
          See the stories
          <span
            aria-hidden="true"
            className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
          >
            &rarr;
          </span>
        </Link>
        <Link
          href={ROUTES.PORTFOLIO}
          className={`${SMALL_CAPS} border-b border-transparent pb-1.5 text-ink/55 transition-colors hover:border-ink/40 hover:text-ink`}
        >
          Every couple, by name
        </Link>
      </div>
    </section>
  );
}
