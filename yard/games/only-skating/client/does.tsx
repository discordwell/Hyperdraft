// What a foe is about to do, over his head (docs/yard/only-skating/frame.md, "What a turn costs her"; the owner's sheet, 2026-12-24): the
// splash carries what his blows come to for her this turn, one number however many there are; what else he does stands
// beside it, a sign and its number each, two at most. The rest, and how the number is made, is under the pointer on him.

import type { CSSProperties } from "react";
import { createContext, useContext } from "react";
import type { FigureId, Intent, IntentChip } from "../../../packages/shell/src/game.ts";
import { arrivedStyle, useAlong } from "../../../packages/shell/src/ui/presence.ts";
import { useGlyphTitle } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TipOpts, TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UNREAD_GLYPH, UNREAD_TIP } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { BlowSplash, Deed, DeedSign, Plaster, Splash, figureOf, seenStar, u } from "./cost.tsx";
import type { Seen } from "./costs.ts";

/** The signs of a blow (foe-signs.ts `hitGlyphOf`), each with what that blow does besides: it takes coin, comes twice if she rides, or once for every trick she played. */
const BLOWS: Readonly<Record<string, { readonly glyph: string; readonly says: string } | null>> = { hit: null, hit_coin: { glyph: "gold", says: "" }, cue: { glyph: "ride", says: "×2" }, penance: { glyph: "trick", says: "" } };
/** The deeds told by two signs side by side: he takes a trick only if she rides, and he bids a card that is fixed (as the place's own sign has it). */
const PAIRS: Readonly<Record<string, readonly [string, string]>> = { seized: ["seized", "ride"], fixed_card: ["deck", "upgrade"] };
/** He doesn't hit her. */
const SPARES = "spares";
/** So many of his other deeds stand beside his blow. */
const MOST = 2;

/** Whether all that stands over him is one thing to touch, whose words are on it. */
const Whole = createContext(false);
/** One sign's own words under the pointer, or none where they are said with the rest. */
const useOwn = (of: TipWords, options?: TipOpts): object => {
  const tip = useTip(of, options);
  return useContext(Whole) ? {} : tip;
};

const said = (c: IntentChip): string => `${c.times > 1 ? `${c.times}×` : ""}${c.plus === true ? "+" : ""}${String(c.n ?? "").replace("-", "−")}`;
const chipAttrs = (c: IntentChip) => ({ "data-chip-glyph": c.glyph, "data-chip-n": c.n ?? undefined, "data-chip-times": c.times });

/** One thing he does besides, in its own words. */
function Does(props: { readonly chip: IntentChip; readonly h: number }) {
  const c = props.chip, title = useGlyphTitle(c.glyph);
  const tip = useOwn({ title, line: c.tip }, c.page === undefined ? {} : { page: c.page });
  const says = said(c), [sign, after] = PAIRS[c.glyph] ?? [c.glyph];
  return (
    <Deed h={props.h} attrs={{ ...tip, ...chipAttrs(c), role: "img", "aria-label": `${title}${says === "" ? "" : ` ${says}`}. ${c.tip}` }} style={{ opacity: c.later === true ? 0.6 : undefined }}>
      {c.glyph === "health" ? <Plaster h={props.h * 0.72} /> : <DeedSign name={sign} />}
      {says}
      {after !== undefined && <DeedSign name={after} />}
    </Deed>
  );
}

/** What his blow does besides its number: explained with the blow. */
function With(props: { readonly glyph: string; readonly says: string; readonly tip: string; readonly h: number }) {
  const title = useGlyphTitle(props.glyph), tip = useOwn({ title, line: props.tip });
  return (
    <Deed h={props.h} attrs={{ ...tip, "data-blow-does": props.glyph, role: "img", "aria-label": `${title}. ${props.tip}` }}>
      <DeedSign name={props.glyph} />
      {props.says}
    </Deed>
  );
}

/** The blow itself. `chip`: his own words for it, where he said it beforehand. */
function Blow(props: { readonly blow: Seen; readonly uid: number; readonly chip: IntentChip | undefined; readonly h: number; readonly unread: boolean }) {
  const { blow, chip, unread } = props, hidden = unread || blow.n === null;
  const title = useGlyphTitle("hit");
  const line = chip?.tip ?? "It hits you.";
  const tip = useOwn(hidden ? UNREAD_TIP : { title, line });
  return <BlowSplash {...seenStar(blow, props.uid)} n={hidden ? null : blow.n} h={props.h} attrs={{ ...tip, ...(unread ? { "data-intent-unread": "true", "data-chip-glyph": UNREAD_GLYPH } : chip === undefined ? {} : chipAttrs(chip)), role: "img", "aria-label": hidden ? `${UNREAD_TIP.title}. ${UNREAD_TIP.line}` : `${title} ${blow.n}. ${line}` }} />;
}

/** He doesn't hit her this turn: his splash struck out, and for how many turns where that is more than one. */
function Spares(props: { readonly chip: IntentChip; readonly uid: number; readonly h: number }) {
  const { chip: c, h } = props, title = useGlyphTitle(c.glyph), tip = useOwn({ title, line: c.tip });
  return (
    <span {...tip} {...chipAttrs(c)} role="img" aria-label={`${title}. ${c.tip}`} style={{ display: "inline-flex", alignItems: "center", gap: u(4) }}>
      <Splash w={(h * 78) / 68} h={h} f={h * 0.6} star={props.uid} struck />
      {(c.n ?? 1) > 1 && <Deed h={h * 0.62}>{c.n}</Deed>}
    </span>
  );
}

/** What of his turn is drawn: whether he strikes, what his blow does besides, that he does nothing, and what else he does. */
function drawnOf(i: Intent, blow: Seen | undefined) {
  const hit = i.chips.find((c) => c.glyph in BLOWS), spares = i.chips.find((c) => c.glyph === SPARES);
  // The card looked at can make one strike who would not have.
  const strikes = blow !== undefined && (spares === undefined || (blow.would && blow.n !== 0 && !blow.pale)), besides = (strikes && hit !== undefined ? BLOWS[hit.glyph] : null) ?? null;
  return { hit, spares, strikes, besides, does: i.chips.filter((c) => !(c.glyph in BLOWS) && c.glyph !== SPARES).slice(0, MOST - (besides === null ? 0 : 1)) };
}
const between = (h: number): number => (h > 50 ? 8 : 5);
/** How wide all of it stands, in the px it is drawn in. */
export function overWide(i: Intent | null, blow: Seen | undefined, h: number, deed: number): number {
  if (i === null) return 0;
  const { spares, strikes, besides, does } = drawnOf(i, blow), n = figureOf(blow?.n ?? null).length;
  const signs = [...(besides === null ? [] : [besides.says.length]), ...does.map((c) => said(c).length)], pairs = does.filter((c) => PAIRS[c.glyph] !== undefined).length;
  return (i.unread || strikes || spares !== undefined ? (h * (n > 2 ? 100 : n > 1 ? 86 : 78)) / 68 : -between(h)) + signs.reduce((w, x) => w + between(h) + deed * (0.72 + 0.5 + (x === 0 ? 0 : 0.12 + 0.32 * x)), 0) + pairs * deed * 0.86;
}

/** What stands over one of them: its middle, its foot, how wide and how high it is, and how far to the left it may reach. */
export type Row = { readonly uid: number; readonly x: number; readonly foot: number; readonly wide: number; readonly high: number; readonly from: number };
/** Where the middle of each stands, so that none lies over another's: over his head, or as little beside that as keeps them `gap` apart and before `to`. */
export function rowsApart(rows: readonly Row[], to: number, gap: number): ReadonlyMap<number, number> {
  const row = [...rows].sort((a, b) => a.x - b.x), at = row.map((r) => Math.max(r.x, r.from + r.wide / 2));
  const meet = (a: Row, b: Row): boolean => a.foot > b.foot - b.high && b.foot > a.foot - a.high;
  const off = (i: number, j: number): number => (row[i]!.wide + row[j]!.wide) / 2 + gap;
  for (let j = 1; j < row.length; j++) for (let i = 0; i < j; i++) if (meet(row[i]!, row[j]!)) at[j] = Math.max(at[j]!, at[i]! + off(i, j));
  for (let i = row.length - 1; i >= 0; i--) {
    at[i] = Math.min(at[i]!, Math.max(row[i]!.x, to - row[i]!.wide / 2));
    for (let j = i + 1; j < row.length; j++) if (meet(row[i]!, row[j]!)) at[i] = Math.min(at[i]!, at[j]! - off(i, j));
  }
  return new Map(row.map((r, i) => [r.uid, at[i]!]));
}

/** All of it over a foe, `h` px high its splash. Nothing for one who does nothing. `whole`: all of it is one thing to touch, and that thing's words. */
export function OverHim(props: { readonly figure: FigureId; readonly uid: number; readonly intent: Intent | null; readonly blow: Seen | undefined; readonly h: number; readonly deed: number; readonly whole?: object; readonly style?: CSSProperties }) {
  const { intent: i, uid, blow, h, deed, whole } = props;
  // Its figure first: what he will do never stands over an empty spot (the shell's ui/presence.ts).
  const arrived = useAlong(props.figure);
  if (i === null) return null;
  const { hit, spares, strikes, besides, does } = drawnOf(i, blow);
  if (!i.unread && !strikes && spares === undefined && does.length === 0) return null;
  return (
    <div role="group" data-intent-of={props.figure} aria-label={i.unread ? UNREAD_TIP.title : "Intent"} {...whole} style={{ display: "flex", alignItems: "center", gap: u(between(h)), ...props.style, ...arrivedStyle(arrived) }}>
      <Whole.Provider value={whole !== undefined}>
      {i.unread ? <Blow blow={{ n: null, pale: false, would: false }} uid={uid} chip={undefined} h={h} unread /> : strikes && blow !== undefined ? <Blow blow={blow} uid={uid} chip={hit} h={h} unread={false} /> : spares !== undefined && <Spares chip={spares} uid={uid} h={h} />}
      {besides !== null && <With {...besides} tip={hit!.tip} h={deed} />}
      {does.map((c, k) => (
        <Does key={k} chip={c} h={deed} />
      ))}
      </Whole.Provider>
    </div>
  );
}
