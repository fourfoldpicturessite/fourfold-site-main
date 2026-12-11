import { cn } from "@/lib/utils";

/**
 * The Fourfold feather, the petal from the logo, painted in currentColor. Size it with a width;
 * its shape keeps the mark's own proportions.
 */
export default function Feather({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none inline-block aspect-[1024/682] bg-current [mask-image:url(/images/brand/feather.png)] [mask-size:contain] [mask-position:center] [mask-repeat:no-repeat]",
        className,
      )}
    />
  );
}
