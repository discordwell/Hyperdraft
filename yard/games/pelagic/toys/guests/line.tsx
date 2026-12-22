// What a creature's guests give it, summed, in one short line under its numbers: a mark and a number for each kind, in the
// colour of the guest that gives it. The same marks stand under the guests' own cards when a creature is looked at
// (panel.tsx), which is where one learns whose each is.

import type { ReactNode } from "react";
import { marks } from "../../skin/marks.ts";
import type { Given } from "./rule.ts";

export type Mark = Given["what"] | "stung";
/** Each guest's own colour, light enough for the ink the line is written on; what a creature has of itself is plain. */
export const TINT: Readonly<Record<Mark, string>> = { gulp: "#d9c8f7", wake: "#d2f878", sting: "#ffa27a", ward: "#ffb3d1", fry: "#e8f7b8", strikes: "#f6f8e2", stung: "#ffa27a" };

const line = (d: string, w = 3): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d: string): string => `<path d="${d}" fill="currentColor" fill-rule="evenodd"/>`;
const MARKS: Readonly<Record<Mark, string>> = {
  gulp: marks.eat,
  wake: marks.guard,
  sting: fill("M12 1L15 9L23 6L18 13L23 20L15 17L12 23L9 17L1 20L6 13L1 6L9 9Z"),
  stung: fill("M12 1L15 9L23 6L18 13L23 20L15 17L12 23L9 17L1 20L6 13L1 6L9 9Z"),
  // An anemone, open over what it covers.
  ward: line("M12 13C12 8 11 5 12 2M9 13C8 9 5 8 4 4M15 13C16 9 19 8 20 4M6 15C4 13 2 13 1 11M18 15C20 13 22 13 23 11", 2.8) + fill("M4 15Q12 10 20 15Q21 23 12 23Q3 23 4 15Z"),
  fry: fill("M2 12Q9 3 17 10L23 5V19L17 14Q9 21 2 12ZM7 10A1.6 1.6 0 1 0 7 13.2A1.6 1.6 0 1 0 7 10Z"),
  strikes: marks.strike,
};

/** What is written beside a mark: how much of it, or nothing where there is only having it or not. */
const said = ({ what, n }: { readonly what: Mark; readonly n: number }): string => (what === "fry" ? `+${n}` : what === "strikes" ? `×${n}` : (what === "wake" || what === "ward") && n < 2 ? "" : `${n}`);

export function Chips(props: { readonly given: readonly { readonly what: Mark; readonly n: number }[]; readonly size: number; readonly faint?: boolean }): ReactNode {
  const { size } = props;
  return props.given.map((g) => (
    <span key={g.what} data-gives={`${g.what}${g.n}`} style={{ display: "inline-flex", alignItems: "center", gap: Math.max(1, size * 0.08), color: TINT[g.what] }}>
      <svg aria-hidden="true" width={Math.round(size * 1.06)} height={Math.round(size * 1.06)} viewBox="0 0 24 24" style={{ flex: "none", display: "block" }} dangerouslySetInnerHTML={{ __html: MARKS[g.what] }} />
      {said(g) !== "" && <span>{said(g)}</span>}
    </span>
  ));
}

/** The line itself, for under a plate or a card. */
export function Line(props: { readonly given: readonly { readonly what: Mark; readonly n: number }[]; readonly size: number; readonly style?: React.CSSProperties }) {
  if (props.given.length === 0) return null;
  const { size } = props;
  return (
    <span data-line="" className="display" style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.42), height: Math.round(size * 1.4), padding: `0 ${Math.round(size * 0.45)}px`, boxSizing: "border-box", borderRadius: size, background: "var(--ink)", fontSize: size, fontWeight: 800, lineHeight: 1, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums", ...props.style }}>
      <Chips given={props.given} size={size} />
    </span>
  );
}
