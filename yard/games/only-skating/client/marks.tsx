// What is stuck on her or on one of them (docs/yard/only-skating/frame.md): each a deed (cost.tsx), its sign and how many of
// it in bone on ink. Hers lie on the stone under her health, what her line holds over her with them (Grip, what hangs, sand);
// a foe's stand over his bar and take nothing from it. Words and page of each are the kit's.

import type { CSSProperties } from "react";
import type { FigureId, StatusChip } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { useGlyphTitle } from "../../../packages/shell/src/ui/Glyph.tsx";
import { chipRoom } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { termNamed, termPage, useTerms } from "../../../packages/shell/src/wiki/terms.ts";
import { Deed, DeedSign, WOULD_LINE } from "./cost.tsx";
import { DanceRow, danceWide } from "./her-line.tsx";
import { useNamed } from "./named.tsx";
import type { N } from "./num.tsx";
import { UNSURE } from "./num.tsx";
import { GOD_TRICK_NAME } from "../mechanics/line/words.ts";
import type { LineView } from "../mechanics/types.ts";
import { GOD_TRICK_OF } from "../mechanics/types.ts";
import { VALUE } from "./shape.tsx";
import { u } from "./unit.ts";
import type { Numbers } from "./would.ts";

/** One of them: the kit's, and with the card she looks at played, what it `then` is. */
export type MarkOn = StatusChip & { readonly then?: N | undefined; /** What it counts is taken off something. */ readonly minus?: true; /** Its number, by the page's name for it. */ readonly of?: string; /** The moves on Her Highness's line, which stand there in place of its sign (her-line.tsx). */ readonly dance?: readonly string[] };

/** How high one is, and how much smaller they are at least where many are stuck on one foe. */
export const MARK_H = { desk: 34, phone: 28 } as const, MARK_LEAST = 0.72;
/** Between two of them. */
const GAP = 6;
const count = (c: MarkOn, n: N): string => (n === UNSURE ? "?" : `${c.minus === true ? "\u2212" : c.shown === "adds" ? "+" : ""}${n}`);
const counts = (c: MarkOn): boolean => c.shown !== "none";
/** How much higher than another mark her line is, and how high its figures are of that. */
const DANCES = { desk: 1.36, phone: 1.1, of: 0.86 } as const;
/** How wide they all are, in px of the page as drawn, `h` high each. */
export const marksWide = (marks: readonly MarkOn[], h: number): number => marks.reduce((n, c) => n + (c.dance === undefined ? h * 1.13 : h * 0.3 + danceWide(c.dance, h * DANCES.desk * DANCES.of)) + (counts(c) ? h * (0.15 + 0.3 * count(c, c.then ?? c.n).length) : 0) + GAP, -GAP);

function Mark(props: { readonly figure: FigureId; readonly mark: MarkOn; readonly h: number; readonly k: number; readonly phone: boolean }) {
  const { mark: c, h, phone } = props, name = useGlyphTitle(c.glyph), title = c.title ?? name, labels = useNamed();
  const terms = useTerms(), term = c.page !== undefined ? null : (termNamed(terms, title) ?? terms?.terms.find((t) => t.glyph === c.glyph) ?? null);
  const page = c.page ?? (term === null ? null : termPage(term.id)), tip = useTip({ title, line: c.tip }, page === null ? {} : { page });
  const tall = c.dance === undefined ? h : h * DANCES[phone ? "phone" : "desk"];
  const has = counts(c), would = c.then !== undefined && c.then !== c.n;
  return (
    <span {...tip} {...(term === null ? {} : { "data-term-of": term.id })} data-status-of={props.figure} data-status={c.glyph} {...(c.shown === undefined ? {} : { "data-status-count": c.shown })} role="img" aria-label={`${title}${has ? ` ${count(c, c.n)}` : ""}. ${c.tip}`} style={{ display: "inline-flex", alignItems: "center", flex: "none", ...(phone ? chipRoom(h * props.k, false) : {}) }}>
      <Deed h={tall}>
        {c.dance === undefined ? <DeedSign name={c.glyph} /> : <DanceRow moves={c.dance} h={tall * DANCES.of} />}
        {has && (would ? <span data-would={String(c.then)} style={WOULD_LINE}>{count(c, c.then!)}</span> : <span {...(c.of === undefined ? {} : { "data-value-of": c.of })}>{count(c, c.n)}</span>)}
        {labels && <span className="small" data-label-of={c.glyph} style={{ fontSize: phone ? PHONE.rules : u(16) }}>{name}</span>}
      </Deed>
    </span>
  );
}

/** Theirs or hers, in one row. `k`: a px of the page as drawn. */
export function MarkRow(props: { readonly figure: FigureId; readonly marks: readonly MarkOn[]; readonly phone: boolean; readonly k: number; /** Of their full size. */ readonly of?: number; readonly style?: CSSProperties }) {
  if (props.marks.length === 0) return null;
  const h = MARK_H[props.phone ? "phone" : "desk"] * (props.of ?? 1);
  return <span data-status-row={props.figure} style={{ display: "flex", gap: u(props.phone ? 0 : GAP), alignItems: "center", ...props.style }}>{props.marks.map((c) => <Mark key={c.glyph} figure={props.figure} mark={c} h={h} k={props.k} phone={props.phone} />)}</span>;
}

/**
 * What her line holds over her: Grip where she has any, a card in her hand speaks of it (`says`), the one she looks at
 * changes it, or a ride would throw her off for want of it; what Dead Hang has hanging; and sand. `then`: with that card played.
 */
export function lineMarks(v: Pick<LineView, "grip" | "held" | "marks" | "ride">, then: Numbers["line"] | null, says: boolean): readonly MarkOn[] {
  const some = (n: number, would: N | undefined): boolean => n > 0 || (would !== undefined && would !== 0);
  return [
    ...(says || v.ride.wipeOut || some(v.grip, then?.grip) ? [{ glyph: "grip", n: v.grip, then: then?.grip, of: VALUE.grip, tip: "Each Grip covers one turn of theirs that takes your health while you ride, so you don't wipe out. Hand tricks give it." }] : []),
    ...(some(v.held, then?.held) ? [{ glyph: "held", title: "Hanging", n: v.held, then: then?.held, of: VALUE.held, tip: `${GOD_TRICK_NAME[GOD_TRICK_OF.hands]} has ${v.held} hanging over you. It all lands on you when you come down, unless your landing ends the fight, and as soon as it is more than your health.` }] : []),
    ...(some(v.marks.sand, then?.sand) ? [{ glyph: "sand", title: "Sand", n: v.marks.sand, then: then?.sand, minus: true as const, of: VALUE.sand, tip: `Your next landing deals ${v.marks.sand} less.` }] : []),
  ];
}
