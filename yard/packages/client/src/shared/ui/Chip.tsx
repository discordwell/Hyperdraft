// A status chip: "GRIT 2" with its glyph. Statuses at 0 are not drawn (SPEC §4.2).

import type { ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { StatusId, Statuses } from "@yard/core";
import { STATUSES } from "@yard/core";
import { useFontsIn } from "./fonts.ts";
import { Glyph } from "./Glyph.tsx";

/** How a chip spells its status: the word, or (`compact`) the glyph alone, the word kept for pointing and screen readers. */
export type ChipSpelling = "word" | "compact";

export function Chip(props: { readonly status: StatusId; readonly n: number; readonly ghost?: boolean; readonly spelling?: ChipSpelling }) {
  const word = props.status.toUpperCase();
  const compact = props.spelling === "compact";
  return (
    <span
      className="chip small display"
      data-status={props.ghost === true ? undefined : props.status}
      data-ghost-status={props.ghost === true ? props.status : undefined}
      data-preview={props.ghost === true ? "true" : undefined}
      data-spelling={compact ? "compact" : undefined}
      title={compact ? `${word} ${props.n}` : undefined}
      aria-label={compact ? `${word} ${props.n}` : undefined}
      style={{ display: "inline-flex", alignItems: "center", gap: 2, border: `var(--stroke-hair) ${props.ghost === true ? "dotted" : "solid"} currentColor`, padding: compact ? "0 3px 0 2px" : "0 4px", outline: "none", whiteSpace: "nowrap" }}
    >
      <Glyph glyph={{ set: "status", name: props.status }} size={14} />
      {compact ? props.n : `${word} ${props.n}`}
    </span>
  );
}

/**
 * The statuses now; with `ghost`, a play preview's statuses after the card (SPEC §6.4), each change drawn as a
 * dotted chip with its new count beside the chip it changes. With `fit`, the row stays one line in its box: when the
 * words do not fit, every chip shows its glyph and count, and the word on pointing (`lead` goes first, such as an
 * enemy's Block). Regression (2026-12-03, VERIFY-client-b defect 1): at 1024 and 1280 an enemy's chips wrapped onto
 * lines its plate cut off.
 */
export function Chips(props: { readonly statuses: Statuses; readonly ghost?: Partial<Statuses> | null; readonly fit?: boolean; readonly lead?: (spelling: ChipSpelling) => ReactNode; readonly leadKey?: string }) {
  const ghost = props.ghost ?? {};
  const row = useRef<HTMLSpanElement>(null);
  const fonts = useFontsIn();
  const key = `${props.leadKey ?? ""}|${STATUSES.map((s) => `${props.statuses[s]}:${ghost[s] ?? ""}`).join(",")}|${fonts}`;
  const [fit, setFit] = useState<{ readonly key: string; readonly spelling: ChipSpelling }>({ key: "", spelling: "word" });
  const spelling = fit.key === key ? fit.spelling : "word";
  useLayoutEffect(() => {
    const el = row.current;
    if (props.fit !== true || el === null) return;
    const over = el.scrollWidth > el.clientWidth + 1;
    if (fit.key !== key) setFit({ key, spelling: over ? "compact" : "word" });
    else if (over && spelling === "word") setFit({ key, spelling: "compact" });
  });
  return (
    <span ref={row} className="row" data-chips={props.fit === true ? spelling : undefined} style={{ gap: props.fit === true ? 3 : 4, ...(props.fit === true ? { alignItems: "center", flexWrap: spelling === "word" ? "nowrap" : "wrap", minWidth: 0, width: "100%", overflow: spelling === "word" ? "hidden" : "visible" } : {}) }}>
      {props.lead?.(spelling)}
      {STATUSES.flatMap((s) => {
        const now = props.statuses[s];
        const then = ghost[s];
        return [
          ...(now > 0 ? [<Chip key={s} status={s} n={now} spelling={spelling} />] : []),
          ...(then !== undefined && then !== now ? [<Chip key={`${s}-ghost`} status={s} n={then} ghost spelling={spelling} />] : []),
        ];
      })}
    </span>
  );
}
