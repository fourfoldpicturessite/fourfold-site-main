"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import {
  PAGE_BACKGROUNDS,
  PAGE_BACKGROUND_STORAGE_KEY,
  PALETTES,
  PALETTE_STORAGE_KEY,
  applyPageBackground,
  applyPalette,
} from "@/lib/palettes";
import { cn } from "@/lib/utils";

type Option = { id: string; name: string };

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function useChoice<T extends Option>(
  options: readonly T[],
  storageKey: string,
  apply: (option: T) => void,
) {
  const activeId = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(storageKey) ?? options[0].id,
    () => options[0].id,
  );
  const active = options.find((option) => option.id === activeId) ?? options[0];
  useEffect(() => {
    apply(active);
  }, [active, apply]);
  const choose = (id: string) => {
    localStorage.setItem(storageKey, id);
    listeners.forEach((listener) => listener());
  };
  return [active, choose] as const;
}

const LABEL =
  "font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.22em] text-menu-text/55 uppercase md:text-[0.6875rem]";

/** One labelled row of swatches; on phones it folds behind a small toggle so the menu stays calm. */
function SwatchRow<T extends Option>({
  title,
  options,
  active,
  onChoose,
  swatch,
  tabIndex,
}: {
  title: string;
  options: readonly T[];
  active: T;
  onChoose: (id: string) => void;
  swatch: (option: T) => React.CSSProperties;
  tabIndex: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const swatchesId = useId();
  return (
    <div className="flex flex-col items-start gap-3 md:items-end">
      <button
        type="button"
        tabIndex={tabIndex}
        aria-expanded={expanded}
        aria-controls={swatchesId}
        onClick={() => setExpanded((current) => !current)}
        className={cn(LABEL, "flex cursor-pointer items-center gap-2 md:hidden")}
      >
        <span
          aria-hidden="true"
          className="size-3.5 rounded-full border border-menu-text/30"
          style={swatch(active)}
        />
        {title} · {active.name}
        <span
          aria-hidden="true"
          className={cn("transition-transform duration-300", expanded && "rotate-180")}
        >
          &#9662;
        </span>
      </button>
      <p className={cn(LABEL, "hidden md:block")}>
        {title} · {active.name}
      </p>
      <div
        id={swatchesId}
        role="radiogroup"
        aria-label={title}
        className={cn(
          "max-w-[17rem] flex-wrap gap-2 md:flex md:max-w-[20rem] md:justify-end",
          expanded ? "flex" : "hidden",
        )}
      >
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={option.id === active.id}
            aria-label={option.name}
            title={option.name}
            tabIndex={tabIndex}
            onClick={() => onChoose(option.id)}
            className={cn(
              "size-6 cursor-pointer rounded-full border border-menu-text/30 transition-transform hover:scale-110",
              option.id === active.id &&
                "ring-1 ring-menu-text ring-offset-2 ring-offset-menu-bg",
            )}
            style={swatch(option)}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Swatches for trying colours live: the menu's own palette, and the background of every page
 * (the footer follows it). Choices are remembered on this browser.
 */
export default function PalettePicker({ tabIndex }: { tabIndex: number }) {
  const [menu, chooseMenu] = useChoice(PALETTES, PALETTE_STORAGE_KEY, applyPalette);
  const [page, choosePage] = useChoice(
    PAGE_BACKGROUNDS,
    PAGE_BACKGROUND_STORAGE_KEY,
    applyPageBackground,
  );

  return (
    <div className="flex flex-col items-start gap-6 md:items-end md:gap-7">
      <SwatchRow
        title="Menu colour"
        options={PALETTES}
        active={menu}
        onChoose={chooseMenu}
        swatch={(palette) => ({
          background: `linear-gradient(135deg, ${palette.bg} 50%, ${palette.accent} 50%)`,
        })}
        tabIndex={tabIndex}
      />
      <SwatchRow
        title="Page colour"
        options={PAGE_BACKGROUNDS}
        active={page}
        onChoose={choosePage}
        swatch={(background) => ({ background: background.bg })}
        tabIndex={tabIndex}
      />
    </div>
  );
}
