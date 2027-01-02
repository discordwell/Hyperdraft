// What a foe is about to do, over his head (docs/yard/only-skating/frame.md, "What a turn costs her"; the owner's sheet, 2026-12-24): the
// splash carries what his blows come to for her if she lands, one number however many there are, and beside it stands what
// riding makes of that where it is another; what else he does stands there too, a sign and its number each, two at most.
// The rest, and how the number is made, is under the pointer on each. No sign goes for being pointed at.

import type { CSSProperties } from "react";
import { createContext, useContext } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { FigureId, Intent, IntentChip } from "../../../packages/shell/src/game.ts";
import { arrivedStyle, useAlong } from "../../../packages/shell/src/ui/presence.ts";
import { useGlyphTitle } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TipOpts, TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UNREAD_GLYPH, UNREAD_TIP } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { BlowSplash, Deed, DeedSign, PALE, Plaster, Splash, WOULD_LINE, deedWide, figureOf, seenStar, u } from "./cost.tsx";
import type { Over, Seen } from "./costs.ts";
import { HITS, IF_SHE_RIDES } from "./foe-signs.ts";
import type { Hangs } from "./his-deed.tsx";
import { HangsOn, InOne, hangsWide } from "./his-deed.tsx";
import { Named, useNamed } from "./named.tsx";
import { fightId, useFirstFights } from "./first-fights.ts";
import type { SkateObs } from "./shape.tsx";

/** What one of them will do, and what the blow of one of the gods' hangs on. */
export type OverHead = Intent & { readonly hangs?: Hangs };

/** A hit more for every trick she played: it is in the splash's number, and its sign stands beside that. */
const PENANCE = "penance";
/** He doesn't hit her. */
const SPARES = "spares";
/** What stands beside the deeds of one whose turn a ride takes, in words. */
const STOPS = "It loses its turn if you ride.";
/** So many of his other deeds stand beside his blow. */
const MOST = 2;

/** Whether all that stands over him is one thing to touch, whose words are on it. */
const Whole = createContext(false);
/** One sign's own words under the pointer, or none where they are said with the rest. */
const useOwn = (of: TipWords, options?: TipOpts): object => {
  const tip = useTip(of, options);
  return useContext(Whole) ? {} : tip;
};

/** A name's letters, of the sign it stands under. */
const NAMES_OF = 0.38;

const said = (c: IntentChip): string => `${c.times > 1 ? `${c.times}×` : ""}${c.plus === true ? "+" : ""}${String(c.n ?? "").replace("-", "−")}`;
/** What riding, or one who falls, makes of `n`: so many times that, so much more or less; the number itself where landing leaves nothing of it. */
function rideSays(n: Seen["n"], by: Seen["n"]): string {
  if (typeof by !== "number") return "?";
  if (typeof n !== "number" || n === 0) return String(by);
  return by % n === 0 ? `×${by / n}` : by > n ? `+${by - n}` : `−${n - by}`;
}
const chipAttrs = (c: IntentChip) => ({ "data-chip-glyph": c.glyph, "data-chip-n": c.n ?? undefined, "data-chip-times": c.times });

/** How much is seen of what he does only once this turn is over: read at once, and no part of this one. */
const LATER = 0.6;
/** Whether a sign's name stands under it: with Names on, and for what he does next turn (`later`) in a player's first fights too. Regression (a stranger's run on a phone, 2027-01-01): a grey arrow and a 4 stood over somebody who had only just come, and nothing under it. */
function useNamedIf(later: boolean): boolean {
  const names = useNamed(), first = useFirstFights(fightId(useStore().obs() as SkateObs | null));
  return names || (later && first);
}
/** One thing he does besides, in its own words. `lit`: her Block has him do it as things stand (costs.ts `Over.sign`). */
function Does(props: { readonly chip: IntentChip; readonly h: number; readonly lit: boolean }) {
  const c = props.chip, title = useGlyphTitle(c.glyph);
  const tip = useOwn({ title, line: c.tip }, c.page === undefined ? {} : { page: c.page });
  const says = said(c), named = useNamedIf(c.later === true);
  return (
    <Named name={named ? title : null} px={props.h * NAMES_OF}>
    <Deed h={props.h} {...(props.lit ? { rim: "var(--hot)" } : {})} attrs={{ ...tip, ...chipAttrs(c), ...(props.lit ? { "data-lit": "" } : {}), role: "img", "aria-label": `${title}${says === "" ? "" : ` ${says}`}. ${c.tip}` }} style={{ opacity: c.later === true ? LATER : undefined }}>
      {c.glyph === "health" ? <Plaster h={props.h * 0.72} /> : <DeedSign name={c.glyph} />}
      {c.would === true ? <span style={WOULD_LINE}>{says}</span> : says}
      {IF_SHE_RIDES.has(c.glyph) && <DeedSign name="ride" />}
    </Deed>
    </Named>
  );
}

/** A sign beside his blow that is about the blow: what it does besides, and what riding makes of it. */
type Beside = { readonly glyph: string; /** What it is called under it, where that is not its picture's name. */ readonly name?: string; /** It takes of hers: a minus before it, as before what a card takes. */ readonly less?: boolean; readonly says: string; readonly tip: string; /** Nothing of it is lost by this end, or it isn't so yet. */ readonly pale?: boolean; readonly would?: boolean; /** He does it once this turn is over. */ readonly later?: boolean };
function With(props: Beside & { readonly h: number }) {
  const title = useGlyphTitle(props.glyph), tip = useOwn({ title, line: props.tip }), named = useNamedIf(props.later === true);
  return (
    <Named name={named ? (props.name ?? title) : null} px={props.h * NAMES_OF}>
    <Deed h={props.h} attrs={{ ...tip, "data-blow-does": props.glyph, "data-blow-does-n": props.says, role: "img", "aria-label": `${title}. ${props.tip}` }} style={{ opacity: props.pale === true ? PALE : props.later === true ? LATER : undefined }}>
      {props.less === true && "\u2212"}
      <DeedSign name={props.glyph} />
      {props.says !== "" && <span style={props.would === true ? WOULD_LINE : undefined}>{props.says}</span>}
    </Deed>
    </Named>
  );
}

/** The blow itself, struck out where she takes none of it. `chip`: his own words for it, where he said it beforehand. */
function Blow(props: { readonly blow: Seen; readonly uid: number; readonly chip: IntentChip | undefined; readonly h: number; readonly unread: boolean }) {
  const { blow, chip, unread } = props, hidden = unread || blow.n === null, none = blow.n === 0;
  const title = useGlyphTitle(none ? SPARES : "hit");
  const line = chip?.tip ?? (none ? "It doesn't hit you this turn." : "It hits you.");
  const tip = useOwn(hidden ? UNREAD_TIP : { title, line });
  return <BlowSplash {...seenStar(blow, props.uid)} n={hidden ? null : blow.n} h={props.h} attrs={{ ...tip, ...(unread ? { "data-intent-unread": "true", "data-chip-glyph": UNREAD_GLYPH } : chip === undefined ? {} : chipAttrs(chip)), role: "img", "aria-label": hidden ? `${UNREAD_TIP.title}. ${UNREAD_TIP.line}` : `${title}${none ? "" : ` ${blow.n}`}. ${line}` }} />;
}

/** What he does without the card held for him, before what he would do with it: "45 →". */
const WAS_OF = 0.62;
const wasSays = (was: Over["was"]): string => (typeof was === "number" ? `${was} →` : "? →");
const Was = (props: { readonly was: Over["was"]; readonly h: number }) => <Deed h={props.h * WAS_OF} attrs={{ "data-blow-was": props.was }}>{wasSays(props.was)}</Deed>;

/** The number of turns beside a struck-out splash: how high it is of that, and how far off. */
const TURNS_OFF = { of: 0.62, gap: 4 } as const;
/** He doesn't hit her this turn: his splash struck out, and for how many turns where that is more than one. */
function Spares(props: { readonly chip: IntentChip; readonly uid: number; readonly h: number }) {
  const { chip: c, h } = props, title = useGlyphTitle(c.glyph), tip = useOwn({ title, line: c.tip });
  return (
    <span {...tip} {...chipAttrs(c)} role="img" aria-label={`${title}. ${c.tip}`} style={{ display: "inline-flex", alignItems: "center", gap: u(TURNS_OFF.gap) }}>
      <Splash w={(h * 78) / 68} h={h} f={h * 0.6} star={props.uid} struck />
      {turnsOff(c) > 1 && <Deed h={h * TURNS_OFF.of}>{c.n}</Deed>}
    </span>
  );
}

/** In how many turns he does something, one who does nothing in this one. */
const turnsOff = (spares: IntentChip | undefined): number => spares?.n ?? 1;
/** What of his turn is drawn: his blow, the signs that are about it, that he does nothing, and what else he does. */
function drawnOf(i: Intent, over: Over | undefined, stops: boolean) {
  const hits = i.chips.filter((c) => HITS.has(c.glyph)), hit = hits[0], spares = i.chips.find((c) => c.glyph === SPARES), penance = i.chips.find((c) => c.glyph === PENANCE);
  // He means to hit her and no end of the turn has him do it, or a card waits for her to choose: his own number, and nothing of it hers to lose.
  const means: Over | undefined = hit === undefined || spares !== undefined ? undefined : { n: hits.reduce((n, c) => n + (c.n ?? 0) * c.times, 0), pale: true, would: false };
  // The card looked at can make one strike who would not have.
  const blow = over !== undefined && (spares === undefined || (over.would && over.n !== 0 && !over.pale)) ? over : means, ride = blow?.ride;
  // Whose turn is the next doesn't hit her yet: what he will hit her for stands beside that, so that she knows it before she rides.
  const next: Beside[] = i.unread || blow !== undefined || spares === undefined || turnsOff(spares) > 1 || hit?.later !== true ? [] : [{ glyph: "grows", says: String(hits.reduce((n, c) => n + (c.n ?? 0) * c.times, 0)), tip: hit.tip, later: true }];
  const about: Beside[] = blow === undefined || i.unread ? next : [
    // It takes as much coin as gets through her Block, and with nothing through none.
    ...(hit?.glyph === "hit_coin" ? [{ glyph: "gold", name: "Takes coin", less: true, says: "", tip: hit.tip, pale: blow === over && blow.pale }] : []),
    ...(penance === undefined ? [] : [{ glyph: "trick", says: "", tip: penance.tip }]),
    // Nothing in her line, and the Crusher has nothing to double yet.
    ...(hit?.glyph === "cue" && hit.later === true && ride === undefined ? [{ glyph: "ride", says: "×2", tip: hit.tip, pale: true }] : []),
  ];
  const does = i.chips.filter((c) => !HITS.has(c.glyph) && c.glyph !== SPARES && c.glyph !== PENANCE).slice(0, Math.max(0, MOST - about.length));
  // What riding makes of it is half of what the turn costs her: it takes no other sign's place.
  const falls = blow?.falls;
  const rides: Beside[] = falls !== undefined ? [{ glyph: "falls", says: rideSays(blow!.n, falls.n), tip: hit?.tip ?? "It hits you less once one of them goes down.", pale: falls.pale, would: falls.would }] : ride !== undefined ? [{ glyph: "ride", says: rideSays(blow!.n, ride.n), tip: hit?.tip ?? "Riding changes how hard it hits you.", pale: ride.pale, would: ride.would }] : blow?.ifRides === true && blow.n !== 0 ? [{ glyph: "ride", says: "", tip: hit?.tip ?? "", pale: blow.pale }] : stops ? [{ glyph: "ride", says: "×0", tip: STOPS }] : [];
  // Whose turn comes later has it in the words of that number alone.
  const waits = spares !== undefined && turnsOff(spares) > 1 && hit?.later === true ? { ...spares, tip: `${spares.tip} ${hit.tip}` } : spares;
  return { hit, spares: waits, blow, about: [...rides, ...about], does };
}
/** All of it in words, where it is one thing to touch. */
export const overSays = (i: Intent | null, stops: boolean): string => (i === null ? "" : i.unread ? UNREAD_TIP.line : [...i.chips.map((c) => c.tip), ...(stops ? [STOPS] : [])].join(" "));
const between = (h: number): number => (h > 50 ? 8 : 5);
/**
 * How wide all of it stands, in the px it is drawn in. Regression (2026-12-24, three Troopers on a phone, five against her at a
 * desk): a small deed was reckoned narrower than it is and the turns somebody waits not at all, so a blow lay on the last sign
 * of the one before him.
 */
export function overWide(i: OverHead | null, over: Over | undefined, stops: boolean, h: number, deed: number): number {
  if (i === null) return 0;
  const { spares, blow, about, does } = drawnOf(i, over, stops), n = blow?.n === 0 ? 1 : figureOf(blow?.n ?? null).length;
  const signs = [...about.map((b) => deedWide(deed, 1, b.says.length + (b.less === true ? 1 : 0))), ...does.map((c) => deedWide(deed, IF_SHE_RIDES.has(c.glyph) ? 2 : 1, said(c).length))];
  const off = turnsOff(spares) > 1 ? TURNS_OFF.gap + deedWide(h * TURNS_OFF.of, 0, String(turnsOff(spares)).length) : 0;
  const was = blow?.was === undefined ? 0 : deedWide(h * WAS_OF, 0, wasSays(blow.was).length) + between(h);
  return was + (i.unread || blow !== undefined || spares !== undefined ? (h * (n > 2 ? 100 : n > 1 ? 86 : 78)) / 68 : -between(h)) + off + signs.reduce((w, x) => w + between(h) + x, 0) + hangsWide(i.hangs, deed, between(h));
}

/** How high it is, in the same px: his splash, or the signs of one who has none. */
export function overHigh(i: Intent | null, over: Over | undefined, stops: boolean, h: number, deed: number): number {
  if (i === null) return 0;
  const { spares, blow, does } = drawnOf(i, over, stops);
  return i.unread || blow !== undefined || spares !== undefined ? h : does.length > 0 ? deed : 0;
}

/** What stands over one of them: its middle, its foot, how wide and how high it is, how far to the left it may reach, and how far to the right, where that is less than the page. */
export type Row = { readonly uid: number; readonly x: number; readonly foot: number; readonly wide: number; readonly high: number; readonly from: number; readonly to?: number };
/** Where the middle of each stands, so that none lies over another's: over his head, or as little beside that as keeps them `gap` apart and before `to`. */
export function rowsApart(rows: readonly Row[], to: number, gap: number): ReadonlyMap<number, number> {
  const row = [...rows].sort((a, b) => a.x - b.x), at = row.map((r) => Math.max(r.x, r.from + r.wide / 2));
  const meet = (a: Row, b: Row): boolean => a.foot > b.foot - b.high && b.foot > a.foot - a.high;
  const off = (i: number, j: number): number => (row[i]!.wide + row[j]!.wide) / 2 + gap;
  for (let j = 1; j < row.length; j++) for (let i = 0; i < j; i++) if (meet(row[i]!, row[j]!)) at[j] = Math.max(at[j]!, at[i]! + off(i, j));
  for (let i = row.length - 1; i >= 0; i--) {
    at[i] = Math.min(at[i]!, (row[i]!.to ?? to) - row[i]!.wide / 2);
    for (let j = i + 1; j < row.length; j++) if (meet(row[i]!, row[j]!)) at[i] = Math.min(at[i]!, at[j]! - off(i, j));
  }
  return new Map(row.map((r, i) => [r.uid, at[i]!]));
}

/** All of it over a foe, `h` px high its splash. Nothing for one who does nothing. `stops`: riding takes the turn of one who doesn't hit her. `whole`: all of it is one thing to touch, and that thing's words. */
export function OverHim(props: { readonly figure: FigureId; readonly uid: number; readonly intent: OverHead | null; readonly over: Over | undefined; readonly stops: boolean; readonly h: number; readonly deed: number; readonly whole?: object; readonly style?: CSSProperties }) {
  const { intent: i, uid, h, deed, whole } = props;
  // Its figure first: what he will do never stands over an empty spot (the shell's ui/presence.ts).
  const arrived = useAlong(props.figure);
  if (i === null) return null;
  const { hit, spares, blow, about, does } = drawnOf(i, props.over, props.stops), sign = props.over?.sign;
  if (!i.unread && blow === undefined && spares === undefined && does.length === 0 && i.hangs === undefined) return null;
  return (
    <div role="group" data-intent-of={props.figure} aria-label={i.unread ? UNREAD_TIP.title : "Intent"} {...whole} style={{ display: "flex", alignItems: "center", gap: u(between(h)), ...props.style, ...arrivedStyle(arrived) }}>
      <Whole.Provider value={whole !== undefined}>
      {i.unread ? <Blow blow={{ n: null, pale: false, would: false }} uid={uid} chip={undefined} h={h} unread /> : blow !== undefined ? <>{blow.was !== undefined && <Was was={blow.was} h={h} />}<Blow blow={blow} uid={uid} chip={hit} h={h} unread={false} /></> : spares !== undefined && <Spares chip={spares} uid={uid} h={h} />}
      {about.map((b) => <With key={b.glyph} {...b} h={deed} />)}
      {does.map((c, k) => (
        <Does key={k} chip={c} h={deed} lit={sign !== undefined && sign.is.does === c.glyph && !sign.pale && !sign.would} />
      ))}
      {i.hangs !== undefined && <InOne.Provider value={whole !== undefined}><HangsOn hangs={i.hangs} h={deed} /></InOne.Provider>}
      </Whole.Provider>
    </div>
  );
}
