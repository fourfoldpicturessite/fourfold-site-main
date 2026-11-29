import { cn } from "@/lib/utils";

/**
 * A short word set letter by letter in a masked line. Switching `active` rolls the current word
 * out and the next one in, a letter at a time (MENU → CLOSE); hovering the nearest `group` rolls
 * the showing word's letters up and back in a ripple. Purely visual: give the control its own
 * accessible name.
 */
export default function RollingLabel({
  words,
  active = 0,
}: {
  words: readonly string[];
  active?: number;
}) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-grid overflow-hidden py-[0.12em] align-top"
    >
      {words.map((word, wordIndex) => (
        <span key={word} className="col-start-1 row-start-1 whitespace-nowrap">
          {Array.from(word).map((character, index) => (
            <span
              key={index}
              className={cn(
                "inline-block transition-[translate] duration-[650ms] ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none",
                wordIndex === active
                  ? "translate-y-0 group-hover:animate-[intro-letter-roll_850ms_both] group-focus-visible:animate-[intro-letter-roll_850ms_both]"
                  : wordIndex < active
                    ? "-translate-y-[130%]"
                    : "translate-y-[130%]",
              )}
              style={{
                transitionDelay: `${index * 35}ms`,
                animationDelay: `${index * 28}ms`,
              }}
            >
              {character === " " ? " " : character}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
