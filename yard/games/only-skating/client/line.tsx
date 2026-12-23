// The line and its ends (T7 r1, the fight unit, 2026-12-14; brought to the T4 r4 rules by unit client, 2026-12-20;
// shape.tsx `End`, `LineTurn`). The mechanic page's sections 2.1 to 2.6:
//
// - `Line`, under Scuff's plate, in two rows. Its top row: the spot (its shape, the kinds it favours, the Ultimate bonus,
//   struck once eaten), a chip for each card in the line (its kind's symbol and its points), the line's points, the bar of
//   four kinds (each kind's symbol and count, the lead ringed), Grip beside it (LN600), the closing-in hit, what Dead Hang
//   holds and the sand. Under it, the counter (2.6, LN615): "Land 2 more grinds to clear the debt", with the missing
//   symbols drawn as outlines on the bar. It is the zone a trick flies to (`data-zone="line"`) and the control a landing's
//   drag starts on (`data-control="line"`): dragged onto a foe, it lands there, and while it is held every foe it can land
//   on is ringed (LN503).
// - `LandMark`, under a foe's health: the button that lands the line on it, with what it deals there and what that leaves the
//   foe at, the word Ultimate on it when it lands four of a kind (LN509), the gods' crack when its feats let a debt go; lit
//   once nothing is left to play. Its tooltip says
//   the line's own words for it (promise 3); its claims (`data-says`) are the engine's own step on a copy (turn.tsx).
// - `SkateMark`, beside Velvet's landing at the Last Park while it is listed: Skate with her (LN622; bible `fight/redeem`).
// - `Sticker`, the kicktail at the band's right: "Ride on" and what that takes off her, with a glyph for each thing it
//   costs past health (a Grip spent, a wipe-out, a hit Dead Hang holds), and the line's whole price of the ride behind its
//   hover (LN502: "Ride on: you take 14 and spend 1 Grip. Decay takes a spin."). Off, with why, while she cannot ride.
//
// Words at rest: the counter's and the sticker's two. Every number is the engine's, every other sentence behind a hover.
//
// T7 r5 (the fight unit, 2026-12-20; LN496, LN606): each thing of the line that has a meaning anchors its term (shape.tsx
// `TERM`, wiki/terms.ts): each kind on the bar, whose popout says first what the kind is for, as a small tutorial would
// (the term's own short, else `KIND_FOR`), Grip, the closing-in hit, what Dead Hang holds, the line's points and the
// counter, by the feat it counts toward. A hover opens its words, a mouse's click opens its wiki page, and a finger's
// popout carries the way to it (`useTermTip`). The counter's words mark the rule words they hold (the shell's `Words`).

import type { CSSProperties, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { useId, useLayoutEffect, useRef } from "react";
import { andList, capitalize } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, FigureId, PlateModel, Point, Rect } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { ATTR, saysAttrs } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { designRect, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { arrivedStyle, useAlong } from "../../../packages/shell/src/ui/presence.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { TipProps, TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { termPage, useTerms } from "../../../packages/shell/src/wiki/terms.ts";
import { drags } from "../../../packages/shell/src/ui/drag.ts";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { part } from "../content/keys.ts";
import { story } from "../bible/story.ts";
import { staleLine } from "../mechanics/line/stale.ts";
import { GOD_TRICK_NAME, KIND_WORD } from "../mechanics/line/words.ts";
import type { Lot, SpotArrival } from "../mechanics/types.ts";
import { GOD_TRICK_OF } from "../mechanics/types.ts";
import { SumParts, figure, partsSaid, said, whole, wholeFigure } from "./sum.tsx";
import { FRAMED_EDGE, KIND_INK } from "./skin.tsx";
import type { Aside, N, Takes, Worse } from "./num.tsx";
import { ARROW, Num, ON_PAPER, UNSURE, WORSE_INK, WORSE_ON_PAPER, WOULD_GO, WOULD_INK, useLater, wayInk, wouldCome } from "./num.tsx";
import { CURVE, PACE, comesDown, pageRate } from "./pace.ts";
import type { EndNumbers, Numbers } from "./would.ts";
import type { End, FightLayout, GlyphName, Kind, LineTurn, LineView, SpotShape, Took } from "./shape.tsx";
import { ART, CONTROL, DROP, FIG, KINDS, TERM, VALUE, ZONE, foeOfFigure, kindGlyph, spotGlyph } from "./shape.tsx";

/** The uid the line's drag carries: no card of a run has it (core numbers cards from 1). */
export const LINE_UID = 0;

/** A string of the bible's, by its path; `fallback` where the bible has none. */
export const bibleWord = (path: string, fallback: string): string => story.strings?.find((x) => x.path === path)?.text ?? fallback;

/** The word a landing of four of a kind wears on the screen (LN509; bible `feat/four-of-a-kind`). */
export const ULTIMATE = bibleWord("feat/four-of-a-kind", "Ultimate");
/** The Last Park's second control (LN622; bible `fight/redeem`). */
export const SKATE_WITH_HER = bibleWord("fight/redeem", "Skate with her");
/** What the gods say when a feat they have seen lets nothing go (LN569; the bible's `gods/seen`). */
export const SEEN_LINE = bibleWord("gods/seen", "we've seen that.");
/** The turn's two ends, as their buttons say them: the line landed on a foe, or her riding on through their turn (bible `fight/end-on-a-foe`, `fight/end-turn`). */
export const LAND = bibleWord("fight/end-on-a-foe", "Land");
export const RIDE_ON = bibleWord("fight/end-turn", "Ride on");

export const SPOT_WORDS: Readonly<Record<SpotShape, string>> = { stairs: "stairs", gap: "a gap", rail: "a rail", ledges: "ledges", bowl: "a bowl", ramp: "a ramp", floor: "a floor" };

/** Each kind's name, one and many, as the line's words say it (line/words.ts `KIND_WORD`), and as a title. */
export const KIND_NAME: Readonly<Record<Kind, { readonly one: string; readonly many: string; readonly title: string }>> = Object.fromEntries(
  KINDS.map((k) => [k, { ...KIND_WORD[k], title: KIND_WORD[k].one.charAt(0).toUpperCase() + KIND_WORD[k].one.slice(1) }]),
) as Record<Kind, { readonly one: string; readonly many: string; readonly title: string }>;

/**
 * What each kind is for, in a line, as a small tutorial says it (LN606; synthesis 2.2's hover words, kept as written).
 * Spin is damage (LN604), grind is Block (LN607), Hands give Grip (LN609), flip keeps the bar (LN610).
 */
export const KIND_FOR: Readonly<Record<Kind, string>> = {
  spin: "Spin is the best for dealing large damage. Four is a 720.",
  grind: "Grind is Block.",
  hands: "Each hand trick gives one Grip. Grip lets you take a hit without wiping out.",
  flip: "Every flip saves one symbol when the line decays.",
};

/** The god trick each kind has at four, as a person says it (2.5). */
export const GOD_TRICK_WORDS: Readonly<Record<Kind, string>> = {
  spin: "Land four spins and it's a 720.",
  grind: "Ride with four grinds leading and Last Rail keeps your Block up.",
  hands: "Ride with four hand tricks leading and Dead Hang hangs the closing-in hit over you until you come down.",
  flip: "Ride with four flips leading and Four Under keeps everything on the bar.",
};

// ---- a thing that anchors its term (LN496) --------------------------------------------------------------------------------

/** The last time a drag lifted something off the page, read so a press that became a drag opens no page. */
let liftedAt = -1;
let lifts = 0;
drags.subscribe(() => {
  if (drags.get() !== null) liftedAt = ++lifts;
});

/** A real control's label a term may stand in: its click is its own (the shell's ui/Words.tsx). */
const LABEL_OF = "button, a[href], input, select, textarea, summary, label";

/**
 * A thing on the page that has a meaning, as its term's anchor (shape.tsx `TERM`; LN496): its tooltip with the term's
 * page as its way on (`more`, a finger's popout), and a mouse's click opening that page in the game's wiki, but where it
 * stands in a control's label or the press lifted the line into a drag. With no such term (no terms given, a part drawn
 * alone in a test) it is its tooltip alone. `words` is given the term's name and popout line, to open with.
 */
export function useTermTip(term: string | null, words: (t: { readonly name: string; readonly short: string } | null) => TipWords): { readonly tip: TipProps; readonly attrs: Readonly<Record<string, unknown>> } {
  const terms = useTerms();
  const t = term === null ? null : (terms?.byId.get(term) ?? null);
  const page = t === null ? null : termPage(t.id);
  const w = words(t === null ? null : { name: t.name, short: t.short });
  const tip = useTip(page === null ? w : { ...w, more: { label: "More", go: () => openWiki(page) } });
  const by = useRef({ type: "", lift: -1 });
  if (page === null) return { tip, attrs: {} };
  return {
    tip,
    attrs: {
      "data-term-of": t!.id,
      // The term it is, as the shell reads one (ui/Tip.tsx `termOf`): its own explanation leaves its name plain. T7 r5 p1
      // (looker-screen 5): Spin, Grind, Hands, Flip and Grip marked their own name in their own sentence, and going in by
      // it opened the same explanation again, a depth of three spent on a copy.
      "data-term": t!.id,
      onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
        by.current = { type: e.pointerType, lift: lifts };
        tip.onPointerDown(e);
      },
      onClick: (e: ReactMouseEvent<HTMLElement>) => {
        if (by.current.type !== "mouse" || liftedAt > by.current.lift || e.currentTarget.parentElement?.closest(LABEL_OF) != null) return;
        e.stopPropagation();
        openWiki(page);
      },
    },
  };
}

/**
 * The feat a line's counter counts toward, by its term (LN611; 2.6): the 8x4 at the Last Park, the Emperor's Own Groove
 * in Act 3, the 4x4 in Act 2; in Act 1 an Ultimate where the counter's missing symbols finish four of one kind, else a
 * Hat Trick of three kinds.
 */
export function featTerm(line: Pick<LineView, "bar" | "missing">, act: number, park: boolean): string {
  if (park || act >= 4) return TERM.eightByFour;
  if (act === 3) return TERM.groove;
  if (act === 2) return TERM.fourByFour;
  return KINDS.some((k) => line.missing[k] > 0 && line.bar[k] + line.missing[k] >= 4) ? TERM.ultimate : TERM.hatTrick;
}

/** The spot's thing among the landings, which is no foe (core numbers those from 1). */
export const THING = 0;
/** The landing ends open now, by the foe each lands on, and the one on the spot's thing (`THING`). */
export function landings(turn: LineTurn | null): ReadonlyMap<number, End> {
  return new Map((turn?.ends ?? []).flatMap((e) => (e.kind === "thing" ? [[THING, e] as const] : e.kind === "land" && e.foe !== null ? [[e.foe, e] as const] : [])));
}

/** The skate end open now (the Last Park), or null. */
export const skateEnd = (turn: LineTurn | null): End | null => turn?.ends.find((e) => e.kind === "skate") ?? null;

/** The landing the line takes when it is dropped on `target` (a foe's `data-drop`, or the spot's thing's): the end there, or none. */
export function landingAt(ends: ReadonlyMap<number, End>, target: string | null): End | undefined {
  if (target === DROP.thing) return ends.get(THING);
  const foe = target === null ? null : foeOfFigure(target as FigureId);
  return foe === null ? undefined : ends.get(foe);
}

/** The line's points: its tricks' and its plain cards'. */
export const pointsOf = (v: Pick<LineView, "points">): number => v.points.tricks + v.points.plain;

/** What the line is drawn as while it is dragged: a taped cut-out of it, its points and its bar. */
export function lineFace(line: LineView): CardFace {
  const bar = KINDS.filter((k) => line.bar[k] > 0).map((k) => `${line.bar[k]} ${line.bar[k] === 1 ? KIND_NAME[k].one : KIND_NAME[k].many}`);
  return { uid: LINE_UID, title: "Line", text: `${sumWords(line)}${bar.length === 0 ? "" : `: ${bar.join(", ")}`}`, kind: "line", rarity: "starter", art: null, glyph: "line", cost: null, upgraded: false };
}

/**
 * A small number with its glyph, with the tooltip that says it, anchoring its term where it has one (`useTermTip`; the
 * line `lead` opens with, given the term's short). `valueOf` names the field the facts' truth gives.
 */
function Count(props: { /** The colour of what a card looked at would make it (`wayInk`). */ readonly ink: string; readonly glyph: GlyphName; readonly n: number | string; /** How it comes to a new number: down onto its place, as each count of the row does. */ readonly takes?: Takes; /** What a card looked at would make it, as the page writes it, and where the old one goes. */ readonly would?: string | undefined; readonly by?: Aside; readonly valueOf?: string; readonly title: string; readonly line: string; readonly term?: string | null; readonly lead?: (short: string | null) => string; readonly style?: CSSProperties | undefined; readonly children?: ReactNode; readonly attrs?: Readonly<Record<string, string>> }) {
  const { tip, attrs } = useTermTip(props.term ?? null, (t) => ({ title: props.title, line: props.lead === undefined ? props.line : `${props.lead(t?.short ?? null)} ${props.line}`.trim() }));
  const now = typeof props.n === "number" ? figure(props.n) : props.n;
  const by = props.by ?? OVER;
  const gives = by.to === "left" && props.would !== undefined && props.would !== now;
  return (
    <span {...tip} {...attrs} {...props.attrs} role="img" aria-label={`${props.title}: ${props.n}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: "var(--fs-lg)", lineHeight: 1, flex: "none", ...props.style }}>
      {/* The sign makes room for what the number was. */}
      <Glyph name={props.glyph} size={20} style={gives ? { opacity: 0 } : {}} />
      <Num now={now} would={props.would} by={by} takes={props.takes ?? COUNTS} ink={props.ink} holds={by.to === "left"} attrs={{ "data-value-of": typeof props.n === "number" && !wholeFigure(props.n) ? undefined : props.valueOf }} />
      {props.children}
    </span>
  );
}

export const COUNTS: Takes = { slam: 1.15 };
/** The points run up as a card is there; what they are multiplied by comes down after it. */
export const RUNS_UP: Takes = { roll: PACE.flip };
/** How long after a card is there the multiplier and its kind are with it, ms at Normal. */
const THEN_THE_KIND = 60;
export const TIMES: Takes = { after: THEN_THE_KIND, slam: 1.35, fresh: 1.35 };
/** Where a number of the strip steps aside to as a card is looked at: the points to where their sign stands, any other over its place. */
const OVER: Aside = { to: "over", size: 0.62 };
const BESIDE: Aside = { to: "left", size: 0.62, gap: 3 };
/** A number after a card, as the strip writes it. */
export const written = (n: N | undefined, sign = ""): string | undefined => (n === undefined ? undefined : n === UNSURE ? UNSURE : `${sign}${figure(n)}`);

const ON_SHIELD = { would: "var(--on-chip)", worse: WORSE_ON_PAPER } as const;
/** Her plate's shield with the card she looks at played, where that changes it: what it is steps aside, over it. */
export function blockThen(now: number, then: N | undefined): Pick<PlateModel, "blockThen"> {
  if (then === undefined || then === now) return {};
  return { blockThen: <Num now={now === 0 ? "" : String(now)} would={written(then)} by={{ to: "over", size: 0.8, gap: 6, ink: "var(--paper)" }} ink={wayInk(now, then, "less", ON_SHIELD)} attrs={now === 0 ? {} : { "data-value-of": valueField.block(FIG.hero) }} /> };
}

/** How many they are, all these lots together. */
const heads = (lots: readonly Lot[]): number => lots.flat().reduce((n, x) => n + x.n, 0);

/** What one who steps in does, by the sign his own kind wears for it (foe-signs.ts `MECH_GLYPH`). */
const DEED_GLYPH: Readonly<Record<SpotArrival["does"], GlyphName>> = { lift: "shorthanded", rope: "roped", collect: "collect", frame: "framed", fee: "fee", hush: "hush", heckle: "heckled", grab: "grabbed" };
/** Those that say how much, and those that each of several does. */
const COUNTED_DEEDS: ReadonlySet<SpotArrival["does"]> = new Set(["lift", "collect", "fee"]);
const EACH_DEEDS: ReadonlySet<SpotArrival["does"]> = new Set(["lift", "fee"]);

type NextLine = Pick<LineView, "next" | "nextThen" | "nextHits" | "nextSwing" | "nextSays" | "nextNoHit" | "nextDoes">;
const lotNames = (lot: Lot): string => lot.map((x) => (x.n === 1 ? x.name : `${x.name} ×${x.n}`)).join(", ");
/** What she has to meet first: what they do as they step in, where they do something. */
const meetsFirst = (l: NextLine): number => (l.nextSwing > 0 ? l.nextSwing : l.nextDoes !== null ? 0 : (l.nextHits ?? 0));
const thenWords = (l: NextLine): string => `Then ${l.nextThen.length === 1 ? lotNames(l.nextThen[0]!) : `${l.nextThen.length} more lots`}`;

/**
 * Whether who steps in stands on a desk by name, or as on a phone by how many. `room`: what the page's top leaves right of
 * the place's sign; `low`: a foe so tall stands under it that its second row lay over what he is about to do. Regression
 * (2026-12-23, a stranger at 1024 by 768): in 24 of 31 fights it lay over the end of the sign, and hid what the trick pays.
 */
export function nextShort(l: NextLine, room: number, low: boolean): boolean {
  const NEXT = { sides: 16, letter: 6.1, then: 7.1, mark: 30, digit: 8.5 } as const;
  const hits = meetsFirst(l);
  const row = NEXT.sides + `Next in: ${lotNames(l.next)}`.length * NEXT.letter + (hits > 0 ? NEXT.mark + `${l.nextNoHit ? "−" : ""}${hits}`.length * NEXT.digit : 0) + (l.nextDoes === null ? 0 : NEXT.mark + `${l.nextDoes.n}`.length * NEXT.digit);
  const under = l.nextThen.length === 0 ? 0 : NEXT.sides + thenWords(l).length * NEXT.then;
  return Math.max(row, under) > room || (low && under > 0);
}

/**
 * Who steps in once the room is cleared, at the stage's edge from the fight's first turn: a landing carries nothing on to
 * them, so she knows it before she spends a huge one on what stands now. Under it, who comes after those: how long the
 * road is. `short`, on a phone and where the names have no room (`nextShort`): how many, "3+3", and who they are a tap away; three names lay across what each foe is about to do.
 */
export function NextIn(props: { readonly line: NextLine; readonly style: CSSProperties; readonly short?: boolean }) {
  const { next, nextThen, nextHits, nextSwing, nextSays, nextNoHit, nextDoes } = props.line;
  const who = lotNames(next);
  const all = next.length > 1 || (next[0]?.n ?? 0) > 1 ? " between them" : "";
  const comes = nextSays !== null ? `. ${nextSays}` : nextSwing > 0 ? `. They hit you for ${nextSwing}${all} as they come.` : nextDoes !== null ? "." : ", and they do nothing the turn they come.";
  const now = nextDoes === null ? comes : `${comes} ${nextDoes.asks}`;
  const { tip, attrs } = useTermTip(null, () => ({ title: `Next in: ${who}`, line: `Clear the room and they step in. Nothing of a landing carries on to them${now}${nextHits === null || nextHits === 0 ? "" : ` ${nextSwing > 0 ? "The turn after" : "Then"} they hit for ${nextHits}${all}.`}${nextThen.length === 0 ? "" : ` After them: ${nextThen.map(lotNames).join("; then ")}.`}` }));
  if (next.length === 0) return null;
  const first = meetsFirst(props.line);
  const size = props.short === true ? 16 : 22;
  const much = nextDoes === null || !COUNTED_DEEDS.has(nextDoes.does) ? 0 : nextDoes.n * (EACH_DEEDS.has(nextDoes.does) ? next.reduce((n, x) => n + x.n, 0) : 1);
  return (
    <span {...tip} {...attrs} data-next-in="" className="display" style={{ position: "absolute", padding: "4px 8px", background: "var(--ink)", color: "var(--paper)", fontSize: "var(--fs-sm)", lineHeight: 1.1, whiteSpace: "nowrap", zIndex: "var(--z-live)", ...props.style }}>
      Next in: {props.short === true ? `${heads([next])}${nextThen.length === 0 ? "" : `+${heads(nextThen)}`}` : who}
      {first > 0 && (
        <span data-next-hits={first} style={{ marginLeft: 8, whiteSpace: "nowrap" }}>
          <Glyph name={nextNoHit ? "health" : "hit"} size={size} /> {nextNoHit && props.short !== true ? `−${first}` : first}
        </span>
      )}
      {nextDoes !== null && (
        // Dim while the line as it stands gives him nothing to do.
        <span data-next-does={nextDoes.does} data-n={much} style={{ marginLeft: 8, whiteSpace: "nowrap", opacity: nextDoes.n === 0 ? 0.45 : 1 }}>
          <Glyph name={nextDoes.kind === undefined ? DEED_GLYPH[nextDoes.does] : `no-${nextDoes.kind}`} size={size} />
          {much > 0 && ` ${much}`}
        </span>
      )}
      {props.short !== true && nextThen.length > 0 && (
        <span data-next-then={nextThen.length} style={{ display: "block", marginTop: 3, fontSize: 16, textAlign: "right", opacity: 0.8 }}>
          {thenWords(props.line)}
        </span>
      )}
    </span>
  );
}

/** A count's glyph with the space after it, and a figure's width in the size the counts are written at. */
const GLYPH_W = 23;
const FIGURE_W = 12;
/** The room "×" takes before the multiplier, and "+" before the plain cards' points. */
const SIGN_W = 13;
/** Between two of the row's items, and between two kinds. */
const GAP = 8;
const KIND_GAP = 6;

const wide = (n: number): number => figure(n).length * FIGURE_W;

type Sum = ReturnType<typeof sumOf>;
/**
 * The width a line's sum has: its points, multiplier and plain points, with room for a digit more in two of them and
 * never under `SUM_W`, so what a card looked at would add (would.ts) comes without moving what stands beside it.
 */
const sumW = (sum: Sum): number => {
  const parts = [GLYPH_W + figure(sum.points).length * 18, ...(sum.times === 1 ? [] : [((SIGN_W + wide(sum.times)) * timesLook(sum.times, TIMES_PX.least, TIMES_PX.most).px) / TIMES_PX.least]), ...(sum.plain > 0 ? [SIGN_W + wide(sum.plain)] : [])];
  return Math.max(SUM_W, parts.reduce((n, w) => n + w + GAP, 27 - GAP));
};
const SUM_W = 156;
/** Before the points: what they were steps aside to where their sign stands, and three digits are wider than that. */
const sumPad = (sum: Sum): number => Math.max(0, (figure(sum.points).length - 2) * 9);

/**
 * The room the counts a line draws now take beside its chips: the row's padding, the spot, the points with their
 * multiplier and the plain cards' once dealt, the four kinds, Grip, the closing-in hit, and what Dead Hang holds and the
 * sand where they stand. Every number has a longest form (sum.tsx `figure`), so it has a most.
 */
export function countsW(v: Pick<LineView, "bar" | "held" | "marks" | "missing" | "spot" | "times" | "points"> & Partial<Pick<LineView, "grip" | "closing">>, dealt: boolean): number {
  const sum = sumOf(v);
  const outlines = KINDS.reduce((n, k) => n + Math.min(3, v.missing[k]), 0);
  const items = [
    28 + 14 * ((v.spot.counts ? Math.min(4, v.spot.kinds.length) : 0) + (v.spot.ultimate ? 1 : 0)),
    dealt ? sumPad(sum) + sumW(sum) : 32,
    KINDS.reduce((n, k) => n + GLYPH_W + wide(v.bar[k]), 0) + 16 * outlines + 3 * KIND_GAP,
    GLYPH_W + wide(v.grip ?? 0),
    GLYPH_W + wide(v.closing?.next ?? 0),
    ...(v.held > 0 ? [GLYPH_W + wide(v.held)] : []),
    ...(v.marks.sand > 0 ? [GLYPH_W + SIGN_W + wide(v.marks.sand)] : []),
  ];
  return 24 + items.reduce((n, w) => n + w, 0) + GAP * items.length;
}
const CHIP_GAP = 4;
const CHIP_MOST = 54;
const CHIP_LEAST = 24;

/** One card of the line as its chip draws it: its uid, name, points, whether it is plain, the kind its card is filed under, what it does from the line (`says`), and who has it in a frame (`framed`). */
export type LineChip = { readonly uid: number; readonly name: string; readonly points: number; readonly plain: boolean; readonly kind: Kind | null; /** Its picture. */ readonly art?: string | null; readonly says?: string; readonly framed?: string; /** How much of itself it counts for, where that is less than the whole. */ readonly stale?: number };

/**
 * The cards drawn as chips in `room` px, oldest first, and the newest the row has no room for, drawn as one chip with
 * their count: each chip as wide as the row holds them, from CHIP_MOST down to CHIP_LEAST, so no chip is cut.
 */
export function chipsIn(room: number, cards: readonly LineChip[]): { readonly shown: { readonly cards: readonly LineChip[]; readonly w: number }; readonly more: readonly LineChip[] } {
  const n = cards.length;
  const fits = (k: number) => Math.floor((room - CHIP_GAP * Math.max(0, k - 1)) / Math.max(1, k));
  if (n === 0 || fits(n) >= CHIP_LEAST) return { shown: { cards, w: Math.min(CHIP_MOST, Math.max(CHIP_LEAST, fits(n))) }, more: [] };
  // The more chip keeps the room its own number draws in (`moreChipW`): T7 r5 p1 (looker-screen 7) found it kept a card
  // chip's 24 px while it drew "+75" in 38, and ran under the line's points count at every size.
  let k = Math.max(0, Math.floor((room + CHIP_GAP) / (CHIP_LEAST + CHIP_GAP)) - 1);
  while (k > 0 && k * (CHIP_LEAST + CHIP_GAP) + moreChipW(cards.slice(k)) > room) k--;
  return { shown: { cards: cards.slice(0, k), w: CHIP_LEAST }, more: cards.slice(k) };
}

/** The more chip's width: "+N" of the cards it stands for, in the display face at the chip's size, with its padding. */
export function moreChipW(cards: readonly LineChip[]): number {
  const text = `+${figure(cards.reduce((n, t) => n + t.points, 0))}`;
  return Math.max(MORE_LEAST, Math.ceil(text.length * MORE_CHAR) + MORE_PAD);
}
/** The more chip's least width, its padding either side together, and a digit's width at its size (the display face's widest, Arial's 0.56 em at 18 px). */
const MORE_LEAST = 30;
const MORE_PAD = 10;
const MORE_CHAR = 10.5;

const CHIP = { display: "inline-flex", alignItems: "center", justifyContent: "center", height: 40, flex: "none", transition: "width var(--short) var(--ride-ease)", background: "var(--chip)", color: "var(--on-chip)", borderRadius: 4, fontSize: "var(--fs-md)", lineHeight: 1 } as const satisfies CSSProperties;

/** The newest cards the row has no room for, as one dashed chip: their points together, their names behind the hover. */
function MoreChip(props: { readonly cards: readonly LineChip[] }) {
  const adds = props.cards.reduce((n, t) => n + t.points, 0);
  const tip = useTip({ title: `${props.cards.length} more cards`, line: `${props.cards.map((t) => t.name).join(", ")}. Together they add ${whole(adds)}.` });
  return (
    <span {...tip} role="img" aria-label={`${props.cards.length} more cards, +${adds}`} className="display" style={{ ...CHIP, width: moreChipW(props.cards), minWidth: 0, boxSizing: "border-box", padding: "0 4px", border: "var(--stroke-hair) dashed var(--chip-frame)" }}>
      +{figure(adds)}
    </span>
  );
}

/**
 * The line's sum as it is written, "4 ×1.58 +10": the multiplier raises the tricks' points alone, so the plain cards'
 * stand after it. With no multiplier it is one number.
 */
export function sumOf(v: Pick<LineView, "times" | "points">): { readonly points: number; readonly times: number; readonly plain: number } {
  const times = v.times.n;
  return times === 1 ? { points: pointsOf(v), times, plain: 0 } : { points: v.points.tricks, times, plain: v.points.plain };
}
/** The line's sum in words, as the bar writes it, and what it lands for where every foe would take the same: "9 ×2.33 +4 = 25". */
export function sumWords(v: Pick<LineView, "times" | "points" | "lands">): string {
  const s = sumOf(v);
  const written = `${figure(s.points)}${s.times === 1 ? "" : ` ×${figure(s.times)}`}${s.plain > 0 ? ` +${figure(s.plain)}` : ""}`;
  const deals = [...new Set(v.lands.map((l) => l.landing.deals))];
  return deals.length !== 1 || String(deals[0]) === written ? written : `${written} = ${whole(deals[0]!)}`;
}
/** The plain cards' points, after the multiplier. */
function Plain(props: { readonly ink: string; readonly n: number; readonly would?: string | undefined }) {
  const tip = useTip({ title: `+${whole(props.n)}`, line: "What your plain cards add, after the multiplier." }, { focusable: false });
  return (
    <span {...tip} className="display" style={{ fontSize: "var(--fs-lg)", lineHeight: 1, whiteSpace: "nowrap" }}>
      <Num now={`+${figure(props.n)}`} would={props.would} by={OVER} takes={RUNS_UP} ink={props.ink} holds attrs={{ "data-value-of": wholeFigure(props.n) ? VALUE.linePlain : undefined }} />
    </span>
  );
}

/**
 * How large the multiplier is written, in px, and how much it shines: as large as what stands beside it (`least`) at ×1,
 * `most` from ×8 on, and in between by how often it has doubled, so that ×1.25 and ×11 are told apart from across the
 * room.
 */
export function timesLook(n: number, least: number, most: number): { readonly px: number; readonly light: string } {
  const k = Math.min(1, Math.log2(Math.max(1, n)) / 3), glow = (px: number, share: number): string => `0 0 ${(px * k).toFixed(1)}px color-mix(in srgb, var(--game-spin) ${Math.round(share * k)}%, transparent)`;
  return { px: Math.round(least + (most - least) * k), light: `0 1px 3px var(--game-night), ${glow(8, 90)}, ${glow(22, 80)}` };
}
/** The desk's multiplier, in the row's own px: the least is the size of the plain cards' points after it, the most fills the iron. */
const TIMES_PX = { least: 20, most: 42 } as const;

/** The multiplier beside the line's points, "×3.5", and over the iron above it what it is made of, in symbols; in words behind the hover. */
function Times(props: { readonly ink: string; readonly line: LineView; readonly then: N | undefined }) {
  const said = figure(props.line.times.n);
  const parts = props.line.times.parts;
  const look = timesLook(props.line.times.n, TIMES_PX.least, TIMES_PX.most), more = look.px - TIMES_PX.least;
  const tip = useTip({ title: `×${said}`, line: `${partsSaid(parts)}. Your tricks' points are multiplied by it when you land.${props.line.points.plain > 0 ? ` The ${props.line.points.plain} from plain cards add after.` : ""}` }, { focusable: false });
  return (
    <span {...tip} data-line-times={said} role="img" aria-label={`times ${said}: ${partsSaid(parts)}`} className="display" style={{ position: "relative", fontSize: look.px, textShadow: look.light, lineHeight: 1, whiteSpace: "nowrap", color: "var(--game-spin)" }}>
      {/* What it is steps aside at one size and to one height, however large it stands. */}
      <Num now={`×${said}`} would={written(props.then, "×")} by={{ to: "over", size: (OVER.size * TIMES_PX.least) / look.px, gap: -0.4 * more }} {...(typeof props.then === "number" ? { size: timesLook(props.then, TIMES_PX.least, TIMES_PX.most).px } : {})} takes={TIMES} ink={props.ink} holds />
      <SumParts parts={parts} glyph={15} style={{ position: "absolute", bottom: LINE_ROW_H - 8 + more / 2, right: -8, fontSize: "var(--fs-sm)", color: "var(--paper)", textShadow: "0 1px 2px var(--ink)" }} />
    </span>
  );
}

/** What a card in hand is stamped with, by what playing it, or keeping it, would do now (fight.tsx `stampOf`). */
export type Stamp = { readonly glyph: GlyphName; readonly says: string | null; /** What it means, under the pointer. */ readonly line?: string };

/**
 * Over a card in hand: it scores nothing now, or it hurts to play, or it is what is eaten if she keeps it. `brief`: its
 * number alone, beside the cost, where a covered card on a phone shows no name and has what it does down its whole height.
 */
export function HandStamp(props: { readonly stamp: Stamp; readonly left: number; readonly top: number; readonly brief?: boolean }) {
  return (
    <span data-stale="" aria-hidden="true" className="display" style={{ position: "absolute", left: props.left, top: props.top, display: "flex", alignItems: "center", gap: 2, padding: "1px 6px 1px 4px", background: "var(--ink)", color: "var(--paper)", border: "2px solid var(--hot)", fontSize: "var(--fs-md)", lineHeight: 1, transform: "rotate(-8deg)", pointerEvents: "none", zIndex: 2 }}>
      {(props.brief !== true || props.stamp.says === null) && <Glyph name={props.stamp.glyph} size={18} />}
      {props.stamp.says}
    </span>
  );
}

/** The card that would go on the line next, and its kind: `open` while it is in her hand or on its way, so its place stands empty at the line's end. */
export type Gets = { readonly uid: number; readonly kind: Kind | null; readonly open: boolean };

const NO_CHIP: LineChip = { uid: -1, name: "", points: 0, plain: true, kind: null };

/** The empty place of the card that goes on next, edged in its kind: where it flies to. While she only looks at the card it is known and not seen. */
export function Place(props: { readonly gets: Gets; readonly w: number; readonly h?: number }) {
  const { uid, kind, open } = props.gets;
  const place = { "data-card-uid": uid, "data-card-zone": ZONE.line } as const;
  if (!open) return <span aria-hidden="true" style={{ position: "relative", width: 0, height: props.h ?? CHIP.height }}><span {...place} style={{ position: "absolute", left: 0, top: 0, width: props.w, height: "100%" }} /></span>;
  return <span {...place} aria-hidden="true" data-place={kind ?? "plain"} style={{ ...CHIP, width: props.w, height: props.h ?? CHIP.height, boxSizing: "border-box", background: "transparent", border: `2px solid ${kind === null ? "var(--paper)" : KIND_INK[kind]}`, animation: "skate-would var(--short) ease-out" }} />;
}

/** A line gives a little under each card that comes onto it. */
export function useKnock(cards: number): { readonly current: HTMLDivElement | null } {
  const row = useRef<HTMLDivElement>(null);
  const had = useRef(cards);
  useLayoutEffect(() => {
    const more = cards > had.current;
    had.current = cards;
    const k = pageRate();
    if (more && k > 0) row.current?.animate([{ translate: "0 3px" }, { translate: "0 0" }], { duration: PACE.knock * k });
  }, [cards]);
  return row;
}
/** A stale trick is worn: the ink rubbed thin, more so the staler it is, with its edge broken. */
const wornLook = (share: number): CSSProperties => ({ opacity: 0.35 + 0.5 * share, borderStyle: "dashed", backgroundImage: "repeating-linear-gradient(115deg, transparent 0 5px, var(--ink) 5px 6px)" });

/** A card in the line, stuck on the iron: its picture, askew, with its kind's symbol and its points at the foot of it. */
export function Stuck(props: { readonly card: LineChip; readonly w: number; readonly h: number }) {
  const { card: t, w, h } = props, adds = `+${figure(t.points)}`, glyph = w >= 40 ? 15 : 13;
  return (
    <>
      {t.art != null && <span style={{ position: "absolute", inset: 0 }}><Art artKey={t.art} w={w} h={h} fit="cover" /></span>}
      <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: Math.round(h * 0.46), display: "flex", alignItems: "center", justifyContent: "center", gap: 1, background: "color-mix(in srgb, var(--ink) 78%, transparent)", color: "var(--paper)", fontSize: Math.round(h * 0.42), textShadow: "none" }}>
        <Glyph name={t.plain ? "plain" : kindGlyph(t.kind)} size={glyph} />
        {w >= glyph + 6 + adds.length * STUCK_FIGURE && <span>{adds}</span>}
      </span>
    </>
  );
}
/** How a card stuck on the iron lies: its edge, and which way it leans. */
export const stuckLook = (t: LineChip, w: number, h: number): CSSProperties => ({ position: "relative", display: "block", flex: "none", boxSizing: "border-box", width: w, height: h, overflow: "hidden", borderRadius: 3, background: "var(--chip)", lineHeight: 1, transition: "width var(--short) var(--ride-ease)", border: t.framed === undefined ? "2px solid var(--game-bone)" : FRAMED_EDGE, rotate: `${((t.uid * 7) % 5) - 2}deg`, ...(t.stale === undefined ? {} : wornLook(t.stale)) });
/** A figure's width at a stuck card's foot: one too narrow for its number shows its kind alone. */
const STUCK_FIGURE = 7.5;

/** One card in the line on a desk, its name behind the hover. */
function CardChip(props: { readonly card: LineChip; readonly w: number }) {
  const t = props.card;
  const what = t.plain ? "A plain card: its points add after the multiplier." : `A ${t.kind === null ? "trick" : `${KIND_NAME[t.kind].one} trick`}: its points are multiplied when you land.`;
  const tip = useTip({ title: t.name, line: `${t.stale === undefined ? "" : `${staleLine(t.stale)} `}${what} It adds ${t.points} to the line.${t.says === undefined ? "" : ` ${t.says}`}${t.framed === undefined ? "" : ` ${t.framed} has it in a frame: it counts only if you land there.`}` });
  return (
    <span {...tip} role="img" aria-label={`${t.name}: adds ${t.points} to the line`} className="display" style={stuckLook(t, props.w, CHIP.height)} {...(t.stale === undefined ? {} : { "data-worn": String(t.stale) })}>
      <Stuck card={t} w={props.w} h={CHIP.height} />
    </span>
  );
}

/**
 * The spot in a sentence: what it favours while its bonus stands. One with a trick of its own, or none at all, helps no
 * kind: what the trick is hangs over the stage (spot-board.tsx).
 */
export function spotLine(s: LineView["spot"]): string {
  if (s.trick !== null) return `Where this fight is skated. ${s.trick.rule}`;
  if (s.bare) return "Where this fight is skated. It helps no kind of trick.";
  if (!s.bonus) return "Where this fight is skated. Its bonus is eaten for this fight.";
  const ultimate = s.ultimate ? " The second trick of a kind you play in a turn puts one more of that kind on the bar." : "";
  return `Where this fight is skated. It favours ${s.kinds.map((k) => KIND_NAME[k].many).join(" and ")}. ${s.kinds.map((k) => KIND_FOR[k]).join(" ")}${ultimate}`;
}
/** Whether the spot's bonus has been eaten: one with a trick of its own, or bare floor, has none to eat. */
export const spotEaten = (s: LineView["spot"]): boolean => !s.bonus && s.trick === null && !s.bare;

/** The spot: its shape's symbol and the kinds that count here, the Ultimate bonus where it stands, struck out once eaten. */
function Spot(props: { readonly line: LineView }) {
  const s = props.line.spot;
  const where = SPOT_WORDS[s.shape];
  const eaten = spotEaten(s);
  // The spot's term (LN496, LN606): its popout says what the kinds it favours are for, and a click opens its page. Regression
  // (T7 r5, the verifier's finding 3): titled "This fight's spot: Stairs", which no term names, a click opened nothing.
  const { tip, attrs } = useTermTip(TERM.spot, () => ({ title: `This fight's spot: ${where}`, line: spotLine(s) }));
  // Bare floor helps nothing, so it has no sign to put beside the signs of the kinds: its own read as one of theirs.
  if (s.bare === true) return null;
  return (
    <span {...tip} {...attrs} data-spot={s.shape} role="img" aria-label={`This fight's spot: ${where}${eaten ? ", eaten" : ""}`} style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 1, flex: "none", opacity: eaten ? 0.45 : 1 }}>
      <Glyph name={spotGlyph(s.shape)} size={24} />
      {s.counts && s.kinds.slice(0, 4).map((k) => <Glyph key={k} name={kindGlyph(k)} size={13} />)}
      {s.ultimate && <Glyph name="ultimate" size={13} />}
      {eaten && <span aria-hidden="true" style={{ position: "absolute", left: -2, right: -2, top: "50%", borderTop: "var(--stroke-base) solid currentColor", transform: "rotate(-30deg)" }} />}
    </span>
  );
}

/** 2026-12-19, LN509 (the owner's number, as shape.tsx `ultimatesOn` and mechanics/feats.ts read it): four of a kind is an Ultimate. */
export const ULTIMATE_AT = 4;

/**
 * How far a kind has built toward its Ultimate (packet section 6: "each of the four kinds always, once, with four pips"):
 * four pips in a row under its count, one filled for each symbol on the bar up to four, drawn by eye with no word. They
 * take no room in the row (a long line's chips keep theirs: T7 r2, looker-screen 4).
 */
function Pips(props: { readonly n: number; readonly at: number; /** How many a card looked at would make of them: one more is lit, one fewer is crossed. */ readonly then: N }) {
  const then = props.then === UNSURE ? props.n : props.then;
  return (
    <span data-pips={Math.min(props.n, props.at)} aria-hidden="true" style={{ position: "absolute", left: "50%", bottom: -8, transform: "translateX(-50%)", display: "flex", gap: 2, pointerEvents: "none" }}>
      {Array.from({ length: props.at }, (_, i) => (
        <span key={i} style={{ width: 4, height: 4, borderRadius: "50%", boxSizing: "border-box", border: "1px solid currentColor", transition: "background var(--short) var(--fall-ease)", background: i < Math.min(props.n, then) ? "currentColor" : "transparent", ...(i >= props.n && i < then ? { ...wouldCome(), background: "currentColor", outline: "1px solid" } : i < props.n && i >= then ? { opacity: 0.45 } : {}) }} />
      ))}
    </span>
  );
}

/** One kind on the bar: its symbol and count, ringed while it leads, the symbols the counter is missing drawn as outlines. */
function KindCount(props: { readonly line: LineView; readonly kind: Kind; readonly then: Numbers["line"] | null }) {
  const v = props.line;
  const k = props.kind;
  const n = v.bar[k];
  const lead = v.lead === k;
  const missing = v.missing[k];
  const name = KIND_NAME[k];
  const said = n === 0 ? `No ${name.many} on the bar.` : `${n} ${n === 1 ? name.one : name.many} on the bar${lead ? `, leading the line: ${GOD_TRICK_WORDS[k]}` : n >= 4 ? `: land them for an ${ULTIMATE}.` : "."}`;
  const line = `${said}${missing > 0 ? ` ${missing} more to clear the next debt.` : ""}`;
  // LN606: what the kind is for comes first, the term's own words where the game gives them, as a small tutorial says it.
  return (
    <Count glyph={kindGlyph(k)} n={n} ink={wayInk(n, props.then?.bar[k])} would={written(props.then?.bar[k])} valueOf={VALUE.bar(k)} title={name.title} line={line} term={TERM.kind[k]} lead={(short) => short ?? KIND_FOR[k]} attrs={{ "data-bar-kind": k, ...(lead ? { "data-lead": "true" } : {}) }} style={{ position: "relative", ...(lead ? { outline: "var(--stroke-base) solid var(--hot)", outlineOffset: 1, borderRadius: 4 } : {}), ...(n === 0 && missing === 0 ? { opacity: 0.5 } : {}) }}>
      <Pips n={n} at={ULTIMATE_AT} then={props.then === null ? n : props.then.bar[k]} />
      {Array.from({ length: Math.min(3, missing) }, (_, i) => {
        // One the card would bring is there already, whole.
        const had = props.then !== null && props.then.missing[k] !== UNSURE && i >= props.then.missing[k];
        return (
          <span key={i} data-missing={k} {...(had ? { "data-would-have": "" } : {})} aria-hidden="true" style={{ display: "inline-flex", border: "var(--stroke-hair) dashed currentColor", borderRadius: 3, ...(had ? { ...wouldCome(), borderStyle: "solid", outline: "1px solid" } : { opacity: 0.55 }) }}>
            <Glyph name={kindGlyph(k)} size={11} />
          </span>
        );
      })}
    </Count>
  );
}

/**
 * Closing in's words: every turn she ends without landing, whether she rides on or played nothing, they hit her for this
 * much more. T7 r6 (first-timer 10): the tip said "If you ride on", and ending a turn with an empty line closed in too, as the
 * rules list says ("Every turn you end without landing").
 */
export const closingWords = ({ next, anyway }: Pick<LineView["closing"], "next" | "anyway">): string =>
  anyway ? `They've had enough of you. Every turn, landed or not, they close in and hit you for ${next} more. It doubles each time.` : `Every turn you end without landing, they close in and hit you for ${next} more. It doubles each time, and a landing sets it back.`;

/**
 * The line's own look: dark iron with bone letters and its worn edge, as every plate of the interface is (packet sections
 * 1 and 6: "the interface is dark iron and slate"). T7 r6 (looker-screen 5): it was a bone band, the brightest thing on
 * the fight, and the kinds' pale inks were faint on it.
 */
export const LINE_LOOK: CSSProperties = { background: "var(--game-iron)", color: "var(--paper)", border: "var(--stroke-base) solid var(--game-iron-edge)" };

/** The row's height and the counter's under it. */
export const LINE_ROW_H = 40;
/** How much larger it stands on an iron `h` high. */
export const lineScale = (h: number): number => Math.max(1, Math.min(1.2, (h - 6) / LINE_ROW_H));

/**
 * What the counter's "more" are, where its words name no kind: each missing kind's own symbol where only those would do,
 * the sign of any other kind where she may choose, or nothing where neither says it truly.
 */
export function missingKinds(v: Pick<LineView, "bar" | "missing">): readonly GlyphName[] {
  const wanted = KINDS.filter((k) => v.missing[k] > 0);
  if (!wanted.every((k) => v.missing[k] === 1 && v.bar[k] === 0)) return [];
  const free = KINDS.filter((k) => v.bar[k] === 0).length;
  return wanted.map((k) => (free > wanted.length ? "otherkind" : kindGlyph(k)));
}

/**
 * The counter under the bar (2.6, LN615): the line's own words, their rule words marked, the kinds it is short of drawn
 * after "more" where the words name none, anchoring the term of the feat it counts toward (`feat`, `featTerm`). It is said
 * over the iron, one row over what the multiplier is made of.
 */
function Counter(props: { /** Where its words start, from the line's own start. */ readonly from: number; readonly words: string; readonly what: readonly GlyphName[]; readonly feat: string | null; /** Fewer of them once the card looked at is played, or none. */ readonly nearer: boolean }) {
  const { tip, attrs } = useTermTip(props.feat, (t) => ({ title: t?.name ?? "The next debt", line: t?.short ?? props.words }));
  const [head, tail] = props.words.split(/(?<= more)(?= to clear)/);
  return (
    <span {...tip} {...attrs} data-words="line" data-counter="" style={{ position: "absolute", left: props.from, bottom: "calc(100% + 24px)", fontSize: "var(--fs-md)", lineHeight: 1.1, whiteSpace: "nowrap", color: "var(--paper)", textShadow: "0 1px 2px var(--ink)", transition: "opacity var(--would-ms, 0ms)", ...(props.nearer ? { opacity: 0.45 } : {}) }}>
      {tail === undefined || props.what.length === 0 ? (
        <Words text={props.words} />
      ) : (
        <>
          <Words text={head!} />
          {props.what.map((g, i) => (
            <Glyph key={i} name={g} size={15} style={{ margin: "0 1px", verticalAlign: "-2px" }} />
          ))}
          <Words text={tail} />
        </>
      )}
    </span>
  );
}

/**
 * The line under her feet. A press on it and a drag onto a foe lands it there (the foe's `data-drop`); a drop anywhere
 * else springs back. With nothing open to land it on, it is not lifted. `held` says it is being dragged, so the page rings
 * every foe it can land on (LN503). `feat`: the term of the feat the counter counts toward (`featTerm`), or none.
 */
export function Line(props: { readonly line: LineView; /** How far along the page what the next debt asks is said, over the iron. */ readonly asksAt: number; readonly cards: readonly LineChip[]; readonly turn: LineTurn | null; readonly rect: Rect; readonly dealt: boolean; readonly land: (key: ActionKey) => void; readonly blocked: () => boolean; readonly feat?: string | null; /** What it would be with the card looked at, and the place that card would take. */ readonly then?: Numbers["line"] | null; readonly gets?: Gets | null }) {
  const v = props.line;
  const then = props.then ?? null;
  const ends = landings(props.turn);
  const open = v.cards.length > 0;
  const named = open ? `Your line: ${sumWords(v)}` : "Your line";
  const sum = sumOf(v);
  const tip = useTip({
    title: named,
    line: open ? (ends.size > 0 ? "Drag it onto the one you want to hit to land it there, or ride on." : "Ride on to end your turn.") : "Every card you play goes in here. Nothing hits until you land it.",
  });
  const lift = (e: ReactPointerEvent<HTMLDivElement>) => {
    tip.onPointerDown(e);
    if (ends.size === 0) return;
    startDrag({
      uid: LINE_UID,
      from: ZONE.line,
      event: e.nativeEvent,
      card: designRect(e.currentTarget),
      blocked: props.blocked,
      onDrop: (_uid, target) => {
        const end = landingAt(ends, target);
        if (end === undefined) return "none";
        props.land(end.key);
        return "taken";
      },
    });
  };
  // A first trick over plain cards: its points and their multiplier come before what stands there, which is added after them
  // and is not made smaller by them.
  const tricks = then !== null && sum.points > 0 && v.points.tricks === 0 && typeof then.points === "number" && typeof then.plain === "number" && then.plain > 0;
  const gets = props.gets ?? null;
  const next = gets?.open === true && !props.cards.some((c) => c.uid === gets.uid) ? [NO_CHIP] : [];
  const r = props.rect, k = lineScale(r.h);
  const { shown, more } = chipsIn(Math.max(CHIP_LEAST, r.w / k - countsW(v, props.dealt)), [...props.cards, ...next]);
  const chips = shown.cards.filter((t) => t !== NO_CHIP);
  const piled = more.filter((t) => t !== NO_CHIP);
  // The bar and the multiplier are with the card a moment after its points are.
  const late = useLater(v, `${v.times.n}|${KINDS.map((k) => `${v.bar[k]}/${v.missing[k]}`).join()}`, THEN_THE_KIND);
  const row = useKnock(v.cards.length);
  return (
    <div data-goes="" style={{ ...at(r), zIndex: "var(--z-live)" }}>
      <div style={{ position: "absolute", left: 0, top: (r.h - LINE_ROW_H * k) / 2, transform: `scale(${k})`, transformOrigin: "0 0" }}>
      <div
        {...tip}
        ref={row}
        onPointerDown={lift}
        data-zone={ZONE.line}
        data-control={CONTROL.line}
        data-tip-clear="others"
        role="group"
        aria-label={named}
        style={{ position: "absolute", left: 0, top: 0, width: r.w / k, height: LINE_ROW_H, display: "flex", alignItems: "center", gap: 8, padding: "0 10px", boxSizing: "border-box", whiteSpace: "nowrap", color: "var(--paper)", textShadow: "0 1px 3px var(--game-night)", cursor: ends.size > 0 ? "grab" : "default", touchAction: "none", userSelect: "none", willChange: "transform" }}
      >
        <Spot line={v} />
        <span data-line-tricks="" style={{ flex: "1 1 auto", minWidth: 0, display: "flex", alignItems: "center", gap: CHIP_GAP }}>
          {chips.map((t, i) => (
            <CardChip key={`${t.uid}:${chips.slice(0, i).filter((x) => x.uid === t.uid).length}`} card={t} w={shown.w} />
          ))}
          {piled.length > 0 && <MoreChip cards={piled} />}
          {gets !== null && !props.cards.some((c) => c.uid === gets.uid) && <Place key="next" gets={gets} w={shown.w} />}
        </span>
        {props.dealt ? (
          <span style={{ display: "inline-flex", alignItems: "center", gap: GAP, flex: "none", minWidth: sumW(sum), paddingLeft: sumPad(sum), boxSizing: "content-box" }}>
            {tricks && <Comes n={then!.points} not={0} sign="" />}
            {tricks && <Comes n={then!.times} not={1} sign="×" />}
            <Count glyph="line" n={sum.points} takes={RUNS_UP} would={tricks ? (then!.plain === sum.points ? undefined : written(then!.plain, "+")) : written(then?.points)} by={BESIDE} ink={wayInk(sum.points, tricks ? undefined : then?.points)} valueOf={VALUE.line} title="The line" term={TERM.line} line={`What your cards add up to: ${v.points.tricks} from tricks, which the multiplier beside them raises, and ${v.points.plain} from plain cards, added after. Nothing hits until you land it.`} style={{ fontSize: 31 }} />
            {sum.times !== 1 ? <Times line={v} ink={wayInk(sum.times, then?.times)} then={then?.times} /> : !tricks && <Comes n={then?.times} not={1} sign="×" />}
            {sum.plain > 0 ? <Plain n={sum.plain} ink={wayInk(sum.plain, then?.plain)} would={written(then?.plain, "+")} /> : !tricks && <Comes n={then?.plain} not={0} sign="+" />}
          </span>
        ) : (
          <span style={{ minWidth: "2em" }} />
        )}
        <span data-line-bar="" style={{ display: "inline-flex", alignItems: "center", gap: 6, flex: "none" }}>
          {KINDS.map((k) => (
            <KindCount key={k} line={late} kind={k} then={then} />
          ))}
        </span>
        <Count glyph="grip" n={v.grip} ink={wayInk(v.grip, then?.grip)} would={written(then?.grip)} valueOf={VALUE.grip} title="Grip" term={TERM.grip} line="Each Grip covers one turn of theirs that takes your health while you ride, so you don't wipe out. Hand tricks give it." />
        <Count glyph="closing" n={v.closing.next} ink={wayInk(v.closing.next, then?.closing, "more")} would={written(then?.closing)} valueOf={VALUE.closing} title="Closing in" term={TERM.closing} line={closingWords(v.closing)} />
        {v.held > 0 && <Count glyph="held" n={v.held} ink={wayInk(v.held, then?.held, "more")} would={written(then?.held)} valueOf={VALUE.held} title="Hanging" term={TERM.godTrick.hands} line={`Dead Hang has ${v.held} hanging over you. It all lands on you when you come down, unless your landing ends the fight, and as soon as it is more than your health.`} />}
        {v.marks.sand > 0 && <Count glyph="sand" n={`−${v.marks.sand}`} ink={wayInk(v.marks.sand, then?.sand, "more")} would={written(then?.sand, "−")} valueOf={VALUE.sand} title="Sand" line={`Your next landing deals ${v.marks.sand} less.`} />}
      </div>
      </div>
      {v.counter !== null && <Counter from={props.asksAt - r.x} words={v.counter} what={missingKinds(v)} feat={props.feat ?? null} nearer={then !== null && KINDS.some((k) => then.missing[k] !== UNSURE && then.missing[k] < v.missing[k])} />}
    </div>
  );
}

/** A part of the sum that only comes with the card: the multiplier over a line of plain cards, or the first plain card's points. */
function Comes(props: { readonly n: N | undefined; readonly not: number; readonly sign: string }) {
  if (props.n === undefined || props.n === props.not) return null;
  return (
    <span className="display" aria-hidden="true" data-would={written(props.n, props.sign)} style={{ fontSize: "var(--fs-lg)", lineHeight: 1, ...wouldCome() }}>
      {props.n === UNSURE ? <Glyph name="unknown" size={18} /> : written(props.n, props.sign)}
    </span>
  );
}

/** A claim's attributes on an element that draws nothing: what the page says the end will do. */
export function Claim(props: { readonly says: Says }) {
  return <span hidden {...saysAttrs(props.says)} />;
}

/**
 * The claims of one end of the turn: the health it takes off each foe left standing, and the health and coin the step
 * then takes off her. A foe it fells leaves the fight, so no number of his is there to read after it, or gets back up
 * with a health of its own; the tooltip says which.
 */
export function claimsOf(end: End): readonly Says[] {
  const on = [end.key as string];
  return [
    ...end.took.filter((t) => t.hp > 0 && !t.falls).map((t): Says => ({ what: "hits", of: valueField.hp(FIG.foe(t.uid)), n: t.hp, on })),
    ...(end.after === null || end.after.takes === 0 ? [] : [{ what: "costs", of: valueField.hp(FIG.hero), n: end.after.takes, on } satisfies Says]),
    ...(end.after === null || end.after.coin === 0 ? [] : [{ what: "costs", of: VALUE.gold, n: end.after.coin, on } satisfies Says]),
  ];
}

/**
 * What an end's step did to each foe, in words: the health it takes, and a mend on their turn said as its own (a foe
 * mended whole is said too: its health is back where it was).
 */
export function tookWords(took: readonly Took[], name: (uid: number) => string): string {
  return took
    .map((t) => {
      const who = name(t.uid);
      const healed = t.healed ?? 0;
      if (t.up !== undefined) return t.twice === true ? `${who} falls, gets back up with ${t.up} and falls again` : `${who} takes ${t.hp + healed}, falls and gets back up with ${t.up}`;
      if (t.falls || t.goes === true) return `${who} takes ${t.hp} and ${t.falls ? "falls" : "is gone"}`;
      if (healed === 0) return `${who} takes ${t.hp}`;
      return t.hp === 0 ? `their turn heals ${who} back up by ${healed}` : `${who} takes ${t.hp + healed}, and their turn heals ${healed} of it`;
    })
    .join(", then ");
}

/** What their turn does after an end, in a sentence, from the step: the health and coin it takes, the Grip, a wipe-out. */
export function afterLine(end: End, hp: number | null = null): string {
  const a = end.after;
  if (a === null) return "Their next moves are hidden, so you can't know what riding on meets.";
  // Regression (2026-12-23, a fresh player): the sticker said "−0" of a ride that would have killed her, for what is left after Bail Money has paid.
  if (a.bail !== undefined) return `That takes all your health. Bail Money pays all your coin, ${a.coin}, and you stand up at ${a.bail}.`;
  // An end that takes all her health ends the run, and says so (T7 r2, first-timer 8).
  if (hp !== null && a.takes >= hp && hp > 0) return `That takes ${a.takes} of your health, all you have left: you go down, and the run is over.`;
  const takes = a.takes === 0 ? "You take nothing" : `You take ${a.takes}`;
  // "Lose", not "spend": a Bailiff's hook takes a Grip too, where she spends none (T7 r6, first-timer 14).
  const grip = a.grip > 0 ? `, and lose ${a.grip === 1 ? "a Grip" : `${a.grip} Grip`}` : "";
  const wipe = a.wipeOut ? ", and wipe out" : "";
  const coin = a.coin > 0 ? `, and lose ${a.coin} coin` : "";
  return `${takes}${grip}${wipe}${coin}.`;
}

/** The kinds a landing lands four or more of, as its sentence opens ("Four spins, four hand tricks and four flips"). */
const ultimateWords = (ks: readonly Kind[]): string => capitalize(andList(ks.map((k) => `four ${KIND_NAME[k].many}`)));

/**
 * What their turn does to her after an end, in one row on the button that ends it: the health it takes, "15 → 0" where that
 * is all she has, what Bail Money stands her up at for all her coin, 0 beside a shield where her Block holds all of it; a
 * question mark where a move of theirs is hidden, after what is sure whatever he does (`own`).
 */
function harmOf(a: End["after"], hp: number | null, own = 0): { readonly sign: GlyphName; readonly says: string; readonly pays?: true } {
  if (a === null) return own === 0 ? { sign: "unknown", says: "" } : { sign: "health", says: `−${own} − ?` };
  if (a.bail !== undefined) return { sign: "health", says: `0 → ${a.bail}`, pays: true };
  if (hp !== null && hp > 0 && a.takes >= hp) return { sign: "health", says: `${hp} → 0` };
  if (a.takes === 0) return { sign: a.blocked > 0 ? "guard" : "health", says: "0" };
  return { sign: "health", says: `−${a.takes}` };
}
type HarmSaid = ReturnType<typeof harmOf>;
/** A row with `Harm` in it moves to the right for what it took until now, so that both stand in its middle, `wide` px at most with what stands after them (`beside`). */
function harmMoves(now: HarmSaid, then: HarmSaid | null, glyph: number, font: number, wide = Number.POSITIVE_INFINITY, beside = 0): CSSProperties {
  const moves = then !== null && (now.sign !== then.sign || now.says !== then.says);
  const was = moves ? (now.says.length + ARROW) * EM.digit * 0.85 * font + 4 + (now.sign === then.sign ? 0 : glyph) : 0;
  const is = glyph + 4 + (moves ? then : now).says.length * EM.digit * font;
  const k = Math.min(1, wide / (was + is + beside));
  if (!moves) return k === 1 ? {} : { transform: `scale(${k})` };
  return { transform: `translateX(${(k * was) / 2}px) scale(${k})` };
}
/** `then`: what it does with the card looked at, where the end is still hers to take. */
function Harm(props: { readonly after: End["after"]; readonly own?: number | undefined; readonly thenOwn?: number | undefined; readonly hp: number | null; readonly glyph: number; readonly ink?: CSSProperties; readonly then?: End["after"] | undefined }) {
  const { hp, glyph } = props;
  const now = harmOf(props.after, hp, props.own);
  const then = props.then === undefined ? now : harmOf(props.then, hp, props.thenOwn);
  const anew = then.sign !== now.sign;
  // More of her health than before is no gain, and is not written in the light of one.
  const ink = props.then != null && props.after !== null && props.then.takes > props.after.takes ? WORSE_INK : undefined;
  // What it was goes to the left of its sign.
  const by: Aside = { to: "left", size: 0.85, gap: glyph + 4 };
  return (
    <>
      <Glyph key={then.sign} name={then.sign} size={glyph} {...(anew ? { style: wouldCome(ink) } : props.ink === undefined ? {} : { style: props.ink })} />
      <Num now={now.says} would={then.says} by={by} anew={anew} {...(ink === undefined ? {} : { ink })} sign={anew && <Glyph name={now.sign} size={glyph} style={{ marginRight: 2, verticalAlign: "-0.1em", ...props.ink }} />} />
      {then.pays === true && <Glyph name="gold" size={glyph + 2} />}
    </>
  );
}

/**
 * At the foot of a landing's button, in RIDE ON's own iron: what those it leaves standing do to her this turn (`Harm`), or
 * that it leaves none. Where the place or a gift takes a price for the landing and they hit her too, the two stand
 * after the whole (`twoOf`). Regression (2026-12-23, a fresh player): a landing said what it did
 * to them alone, and one that stopped at Velvet's 1 let the four beside her kill the player unsaid.
 */
export function LandHarm(props: { readonly end: Pick<End, "goesOn" | "wins" | "after" | "own">; readonly hp: number | null; readonly phone: boolean; readonly wide: number; readonly then?: EndNumbers | null | undefined }) {
  const { end: e, phone } = props;
  const glyph = phone ? 11 : 14;
  const then = props.then == null ? undefined : sureAfter(props.then.after);
  const wins = props.then == null || props.then.wins === UNSURE ? e.wins : props.then.wins;
  const thenOwn = props.then == null || props.then.own === UNSURE ? undefined : props.then.own;
  const now = harmOf(e.after, props.hp, e.own);
  const look: CSSProperties = wins && e.wins ? {} : { background: "var(--game-iron)", color: "var(--paper)" };
  // What it takes off her though nobody is left to do it (Blood In). Regression (2026-12-23, a fresh player): the seal
  // said that all of them were down, and the landing took the last of her health.
  const asks = (then ?? e.after)?.takes ?? 0;
  const size = phone ? 11 : 16;
  const wide = props.wide - (phone ? 14 : 22);
  // The two are written as large as the whole, and only where the row holds all three: while a card changes it, it says that change.
  const parts = then === undefined || harmOf(then, props.hp, thenOwn).says === now.says ? twoOf(e.after, props.hp) : null;
  const besides = parts === null ? 0 : (parts.join("").length * EM.digit + 1) * size + glyph;
  const two = glyph + 4 + now.says.length * EM.digit * size + besides <= wide ? parts : null;
  const says = ALL_DOWN.length * EM.letter + (asks === 0 ? 0 : 1.4 + String(asks).length * EM.digit);
  const fits = Math.min(1, (props.wide - (phone ? 10 : 18)) / (says * size));
  return (
    <span className="display" data-land-takes={e.wins && e.after?.takes === 0 ? "none" : (e.after?.takes ?? (e.own === undefined ? "unknown" : `${e.own}+`))} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: phone ? 2 : 4, boxSizing: "border-box", alignSelf: "stretch", margin: phone ? "0 3px" : "0 5px", padding: phone ? "0 2px" : "2px 4px", borderRadius: phone ? 5 : 6, fontSize: size, lineHeight: 1, ...look }}>
      {wins ? (
        <span style={{ display: "inline-flex", alignItems: "center", gap: "inherit", ...(fits < 1 ? { transform: `scale(${fits})` } : {}), ...(e.wins ? {} : wouldCome()) }}>
          {ALL_DOWN}
          {asks > 0 && <Glyph name="health" size={glyph} style={{ marginLeft: 2, ...(e.wins ? ON_LIT : {}) }} />}
          {asks > 0 && `−${asks}`}
        </span>
      ) : (
        <span style={{ display: "inline-flex", alignItems: "center", gap: "inherit", ...harmMoves(now, then === undefined ? null : harmOf(then, props.hp, thenOwn), glyph, size, wide, two === null ? 0 : besides) }}>
          <Harm after={e.after} own={e.own} thenOwn={thenOwn} hp={props.hp} glyph={glyph} then={then} />
          {two !== null && (
            <span data-land-two={two.join("+")} style={{ display: "inline-flex", alignItems: "center", marginLeft: 3, opacity: 0.8 }}>
              {two[0]}+<Glyph name="hit" size={glyph} />
              {two[1]}
            </span>
          )}
        </span>
      )}
    </span>
  );
}

/** What an end's harm is made of, where that is two things she reads in two places: the price of the landing itself, and their hits. Not where it ends her. */
const twoOf = (a: End["after"], hp: number | null): readonly [price: number, hits: number] | null => (a?.price === undefined || a.bail !== undefined || (hp !== null && a.takes >= hp) ? null : [a.price, a.takes - a.price]);

/** An end's harm as it can be known: null where a move of theirs, or a card nobody has seen, decides it. */
export const sureAfter = (a: EndNumbers["after"]): End["after"] => (a === UNSURE || a === null || (Object.values(a) as readonly unknown[]).includes(UNSURE) ? null : a);

/** The debt's crack on a phone's landing, in px. */
export const LETS_GO_PHONE = 16;

/** The heart is the lit button's own colour: on it, it is drawn dark. */
const ON_LIT: CSSProperties = { filter: "brightness(0)" };
const PULSE = "@keyframes skate-land-ready { 0%, 100% { box-shadow: 0 0 0 0 var(--hot); } 50% { box-shadow: 0 0 14px 5px var(--hot); } }";

/** The health the foe it is landed on gets back up with after it, or null where he stands or stays down. */
export const upAt = (e: Pick<End, "foe" | "took">): number | null => e.took.find((x) => x.uid === e.foe)?.up ?? null;

/** The others an end puts down for good, by what a landing carries on, her Bailiffs' hands or anything else of its step. */
export const alsoFall = (e: Pick<End, "foe" | "took">): readonly number[] => e.took.filter((t) => t.uid !== e.foe && (t.goes === true || (t.falls && (t.up === undefined || t.twice === true)))).map((t) => t.uid);

/** What a landing leaves the foe it is landed on at, as it hits (what their turn mends comes after). */
export const leavesAt = (e: Pick<End, "foe" | "took">, hp: number): number => {
  const t = e.took.find((x) => x.uid === e.foe);
  return t === undefined ? hp : t.falls ? 0 : Math.max(0, hp - t.hp - (t.healed ?? 0));
};

/** Whether the foe an end is on is out of the fight with it though he hasn't fallen (`Took.goes`): what he has left says nothing then. */
export const goesWith = (e: Pick<End, "foe" | "took">): boolean => e.took.some((t) => t.uid === e.foe && t.goes === true);

/** A landing that ends the fight: nobody is left to do anything back. */
export const ALL_DOWN = "All down";

/**
 * A foe's landing sign stands on the stone right under the health it changes, as wide as his part of it, and hangs a little
 * over its foot, so that he stands on his boots in the street: `down` is where it starts, of the stone's height. Two rows
 * where his part is `flat` px wide, what it deals beside what that leaves him; a narrower one has three, and starts higher.
 */
const LAND_SIGN = { flat: 180, two: { h: 57, down: 0.535 }, three: { h: 68, down: 0.46 } } as const;
export const isFlat = (wide: number, phone: boolean): boolean => !phone && wide >= LAND_SIGN.flat;
/** Between the two things in a flat sign's first row. */
const FLAT_GAP = 12;

/** The widths of what a landing button says, in em of the plain face the narrow one falls back to. */
const EM = { digit: 0.57, letter: 0.7, arrow: 1.6, land: 2.8 } as const;
/** What a landing deals, as its button writes it: on a phone's there is no room for "million". */
export const dealt = (deals: number, phone: boolean): string => (phone ? figure(deals) : said(deals));
/** What a landing on Velvet at 1 does. */
const LETS_OUT = "Lets it out";
/** The smallest a landing's numbers are written, in px: under it the word beside them goes, and the health it starts from is left to the foe's plate. */
const LEAST = 11;

/**
 * The sizes a landing button writes its numbers at, so that they stay inside it however many figures they have (`wide`:
 * the button's own width). `word`: there is room for "Land" beside what it deals. `before`: there is room for the foe's
 * health now, and not only what is left of it; on a desk that is said at its full size or not at all, as it stands right over it.
 */
export function landSizes(wide: number, deals: number, from: number, to: number, up: number | null, phone: boolean, also = 0, twice = false): { readonly deals: number; readonly word: boolean; readonly leaves: number; readonly before: boolean } {
  const figures = (n: number): number => String(n).length * EM.digit;
  const room = wide - (phone ? 10 : 18);
  const flat = isFlat(wide, phone);
  const beside = (phone ? 12 : 16) * EM.land + (phone ? 4 : 7);
  const most = phone ? 11 : 16;
  const marks = (phone ? 13 : 19) + (up === null ? 0 : phone ? 13 : 20) + (also === 0 || flat ? 0 : phone ? 22 : 36);
  const after = EM.arrow + figures(to) + (up === null ? 0 : figures(up) + (twice ? EM.arrow + EM.digit : 0));
  const em = [...dealt(deals, phone)].reduce((n, c) => n + (/[a-z]/i.test(c) ? EM.letter : EM.digit), 0);
  const kept = flat ? FLAT_GAP + marks + after * LEAST : 0;
  const written = (taken: number): number => Math.min(phone ? 15 : 26, Math.floor((room - kept - taken) / em));
  const word = written(beside) >= (phone ? LEAST : 17);
  const size = written(word ? beside : 0);
  const rest = flat ? room - FLAT_GAP - size * em - (word ? beside : 0) : room;
  const fits = (wants: number): number => Math.min(most, Math.floor((rest - marks) / wants));
  const both = fits(figures(from) + after);
  const before = both >= (phone ? LEAST : most);
  return { deals: size, word, leaves: before ? both : Math.max(LEAST, fits(after)), before };
}

/** The size of `LETS_OUT`, beside what the landing deals where the sign is flat, else in a row with whoever else goes. */
function letsOut(wide: number, deals: number, size: { readonly deals: number; readonly word: boolean }, also: boolean, phone: boolean): number {
  const beside = isFlat(wide, phone) ? dealt(deals, phone).length * EM.digit * size.deals + (size.word ? 16 * EM.land + 7 : 0) + FLAT_GAP : also ? (phone ? 22 : 36) : 0;
  return Math.max(LEAST, Math.min(phone ? 11 : 16, Math.floor((wide - (phone ? 10 : 18) - beside) / (LETS_OUT.length * 0.5))));
}

/** Where a foe's landing button stands on a desk: in his part of the stone (`plate`), under his health. */
export function landRect(plate: Rect): Rect {
  const { h, down } = isFlat(plate.w, false) ? LAND_SIGN.two : LAND_SIGN.three;
  return { x: plate.x, y: plate.y + Math.round(plate.h * down), w: plate.w, h };
}

/**
 * A landing sign's rows, the button's and the one that only stands there while a card is looked at: what it deals, what that
 * leaves the foe, who goes `also`, and what it costs her (`harm`, and what the Receiver `collects`).
 */
function LandRows(props: { readonly wide: number; readonly phone: boolean; readonly deals: ReactNode; readonly leaves: ReactNode; readonly also: ReactNode; readonly harm: ReactNode; readonly collects?: ReactNode }) {
  const { deals, leaves, also, harm, collects } = props;
  const row: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", gap: props.phone ? 2 : 4 };
  const chips = (
    <>
      <span style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>{harm}</span>
      {collects}
    </>
  );
  if (!isFlat(props.wide, props.phone))
    return (
      <>
        {deals}
        <span style={row}>
          {leaves}
          {also}
        </span>
        {collects && collectsBeside(props.wide, props.phone) ? <span style={{ ...row, gap: 0, alignSelf: "stretch" }}>{chips}</span> : harm}
        {!collectsBeside(props.wide, props.phone) && collects}
      </>
    );
  return (
    <>
      <span style={{ ...row, gap: FLAT_GAP }}>
        {deals}
        {leaves}
      </span>
      <span style={{ ...row, gap: 0, alignSelf: "stretch" }}>
        {chips}
        {also}
      </span>
    </>
  );
}

/**
 * A foe's landing (`rect`, over its plate): the button that lands the line on it, with what the line deals there and what
 * that leaves the foe at; the word Ultimate on its top edge for each Ultimate it lands (LN509), the gods' crack when its
 * feats let a debt go. `ready`: there is nothing left to play, so it is lit; `ringed` while the line is dragged (LN503).
 * `then`: what it would come to with the card looked at, or null where that card leaves no such landing.
 */
/**
 * What a landing takes its new number after, once a card is on the line: the line's own have come by then, and the foes'
 * follow each other, the nearest first. `KILLS`: one that now fells its foe comes down from higher, and its edge is thicker.
 */
const LANDS = { after: 120, each: 40, slam: 1.15, kills: 1.35 } as const;
const fells = (e: End): boolean => goesWith(e) || e.took.some((t) => t.uid === e.foe && t.falls);

export function LandMark(all: LandProps) {
  const { end, nth = 0 } = all;
  const fell = fells(end);
  // It takes its new number whole, with every word of it, and not before its turn.
  const props = useLater(all, `${end.deals}|${end.took.map((t) => `${t.uid}:${t.hp}:${t.falls}`).join()}|${end.key}`, LANDS.after + LANDS.each * nth);
  const box = useRef<HTMLSpanElement>(null);
  const was = useRef<{ readonly n: number | null; readonly fell: boolean } | null>(null);
  const deals = props.end.deals;
  useLayoutEffect(() => {
    const [had, now] = [was.current, { n: deals, fell: fells(props.end) }];
    was.current = now;
    if (had !== null && had.n === now.n && had.fell === now.fell) return;
    comesDown(box.current?.closest("button") ?? null, now.fell && had?.fell !== true ? LANDS.kills : LANDS.slam, had === null ? LANDS.after + LANDS.each * nth : 0);
  }, [deals, props.end]);
  return <LandFace {...all} {...(props.end === end ? {} : { end: props.end, foeHp: props.foeHp, then: undefined })} fell={props.end === end ? fell : fells(props.end)} mark={box} />;
}

/** How much higher a landing's button is, up over the iron on a phone and down on a desk, for the row that says what the Receiver takes, in px, where that has no room beside what it costs her. */
const COLLECTS_H = { desk: 21, phone: 15 } as const;
const collectsBeside = (wide: number, phone: boolean): boolean => wide >= (phone ? 108 : 150);
/** Under what a landing costs her: the Block it leaves her that the Receiver takes, and what its next turn hits for then, in the signs that stand over its head. */
function LandCollects(props: { readonly of: NonNullable<End["collects"]>; readonly phone: boolean; readonly style?: CSSProperties }) {
  const { of, phone } = props;
  const glyph = phone ? 11 : 15;
  return (
    <span className="display" data-land-collects={of.n} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: phone ? 2 : 4, boxSizing: "border-box", alignSelf: "stretch", margin: phone ? "0 3px" : "0 5px", padding: phone ? "0 2px" : "1px 4px", borderRadius: phone ? 5 : 6, fontSize: phone ? 11 : 15, lineHeight: 1, background: "var(--game-iron)", color: "var(--paper)", ...props.style }}>
      <Glyph name="collect" size={glyph} />
      {figure(of.n)}
      {of.blow !== null && <Glyph name="grows" size={glyph} style={{ marginLeft: phone ? 2 : 6 }} />}
      {of.blow !== null && `${of.blow.times === 1 ? "" : `${of.blow.times}×`}${of.blow.n}`}
    </span>
  );
}

type LandProps = { readonly end: End; readonly then?: EndNumbers | null | undefined; readonly rect: Rect; readonly foeHp: number; readonly name: (uid: number) => string; readonly hp?: number | null; readonly ringed?: boolean; readonly ready?: boolean; readonly phone?: boolean; /** How many words there is room for over it, under what its foe is about to do. */ readonly tags?: number; /** How far over it they stand, where it has no room for them right on its top edge (a phone's, on the stone: over the iron). */ readonly tagsOver?: number; /** A card held can be played on this foe: a press on him, wherever on him, plays it, and never ends the turn. */ readonly aimed?: boolean; /** Its place among them, the nearest foe first. */ readonly nth?: number };
function LandFace(props: LandProps & { readonly fell: boolean; readonly mark: { readonly current: HTMLSpanElement | null } }) {
  const e = props.end;
  const deals = e.deals ?? 0;
  const took = tookWords(e.took, props.name);
  const more = e.collects === undefined || collectsBeside(props.rect.w, props.phone === true) ? 0 : props.phone === true ? COLLECTS_H.phone : COLLECTS_H.desk;
  const ult = e.ultimates.length === 0 ? "" : ` ${ultimateWords(e.ultimates)}: ${e.ultimates.length === 1 ? `an ${ULTIMATE}` : `${e.ultimates.length} ${ULTIMATE}s`}.`;
  const tip = useTip({ title: `Land on ${props.name(e.foe ?? 0)}: ${whole(deals)} damage`, line: `${e.words}${ult}${took === "" ? "" : ` ${took}.`}${e.goesOn === true ? "" : ` ${afterLine(e, props.hp ?? null)}`}` });
  // Its foe first: a mark never stands at an empty spot (ui/presence.ts). It goes along with it, as its plate and its intent do.
  const arrived = useAlong(FIG.foe(e.foe ?? 0));
  const phone = props.phone === true;
  const fatal = endsHer(e.after, props.hp ?? null), ready = props.ready === true && !fatal;
  const lit = ready || props.ringed === true;
  const crack = phone ? LETS_GO_PHONE : 22;
  const also = alsoFall(e);
  const twice = e.took.some((x) => x.uid === e.foe && x.twice === true);
  const size = landSizes(props.rect.w, deals, props.foeHp, leavesAt(e, props.foeHp), upAt(e), phone, also.length, twice);
  const then = props.then ?? null;
  const thenDeals = then === null || then.deals === null ? undefined : then.deals === UNSURE ? UNSURE : dealt(then.deals, phone);
  const steps = (thenDeals !== undefined && thenDeals !== dealt(deals, phone)) || props.then === null;
  const thenSize = then === null || typeof then.deals !== "number" ? size.deals : Math.min(size.deals, landSizes(props.rect.w, then.deals, props.foeHp, 0, null, phone).deals);
  const wasBy: Aside = { to: "left", size: 0.68, gap: phone ? 3 : 6 };
  // With no word to give way, both are drawn small enough for the button, in its middle.
  const both = ((): CSSProperties => {
    if (!steps || size.word || typeof thenDeals !== "string") return {};
    const [was, is] = [dealt(deals, phone).length * EM.digit * size.deals, thenDeals.length * EM.digit * thenSize];
    const left = was * wasBy.size + ARROW * wasBy.size * size.deals + (wasBy.gap ?? 0);
    const k = Math.min(1, (props.rect.w - (phone ? 10 : 18)) / (left + is));
    return { transform: `translateX(${(k * (was - is + left)) / 2}px) scale(${k})` };
  })();
  /** What it leaves him at, the health he gets up with and who goes with him, as they are or as the card makes them. */
  const row = { leaves: then?.leaves ?? leavesAt(e, props.foeHp), up: then === null ? upAt(e) : then.up, also: then?.also ?? also.length };
  const known = (n: N | null): number | null => (n === UNSURE ? 0 : n);
  const fits = then === null ? size : landSizes(props.rect.w, deals, props.foeHp, known(row.leaves) ?? 0, known(row.up), phone, Math.max(also.length, known(row.also) ?? 0), then.down === true && row.up !== null);
  /** What a landing the card takes away would have done. */
  const gone: CSSProperties = props.then === null ? { opacity: 0.35 } : {};
  const told = (now: number | null, n: N | null, worse: Worse = "more"): CSSProperties => (now === n ? {} : wouldCome(wayInk(now ?? 0, n ?? 0, worse, ON_PAPER)));
  const goes = then === null ? goesWith(e) : then.goes === true;
  const sign = (n: N | null): ReactNode => (n === UNSURE ? <Glyph name="unknown" size={phone ? 11 : 15} /> : n);
  // The words on its top edge, the lowest first; where they have no room for all of them, what all landings share goes first.
  const words = [e.ultimates.length > 0 && "ultimate", e.trick !== undefined && "trick", bestLine(e, then) > 0 && "best"].filter((x) => x !== false);
  // What the Receiver takes has the height of one of them. A desk's hang under the sign in one row, as wide as his part.
  const ranked = [...words.filter((x) => x === "trick"), ...words.filter((x) => x === "best"), ...words.filter((x) => x === "ultimate")];
  const room = !phone ? wordsIn(props.rect.w, ranked.map((x) => (x === "ultimate" ? ULTIMATE : x === "trick" ? e.trick!.name : bestSays(bestLine(e, then))))) : props.tags === undefined ? words.length : Math.max(1, props.tags - (more > 0 ? 1 : 0));
  const tags = words.length <= room ? words : ranked.slice(0, room);
  const edge = { phone, inRow: !phone, beside: props.tagsOver === undefined ? undefined : 0 };
  return (
    <ActionButton
      actionKey={e.key}
      tip={tip}
      // No tooltip lies over it, the line's own above all: it is what she reads the line for (shell `placeTip`).
      attrs={{ "data-tip-clear": "", "data-land": FIG.foe(e.foe ?? 0), [ATTR.goesWith]: FIG.foe(e.foe ?? 0), ...(e.ultimates.length > 0 ? { "data-ultimate": e.ultimates.join(" ") } : {}), ...(ready ? { "data-ready": "true" } : {}), ...(props.ringed === true ? { "data-ringed": "true" } : {}) }}
      style={{ ...at({ ...props.rect, y: props.rect.y - (phone ? more : 0), h: props.rect.h + more }), boxSizing: "border-box", minWidth: 0, minHeight: 0, padding: 0, borderRadius: 10, background: lit ? "var(--hot)" : "var(--paper)", color: lit ? "var(--on-hot)" : "var(--on-paper)", border: `${phone ? "2px" : "var(--stroke-heavy)"} solid ${lit ? "var(--ink)" : fatal ? WORSE_INK : "var(--hot)"}`, display: "flex", flexDirection: "column", gap: phone ? 1 : isFlat(props.rect.w, phone) ? 2 : 0, alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", zIndex: "var(--z-live)", pointerEvents: props.aimed === true ? "none" : "auto", ...(props.fell ? { outline: `${phone ? 2 : 3}px solid ${lit ? "var(--ink)" : "var(--hot)"}`, outlineOffset: phone ? 0 : -1 } : {}), ...(ready ? { animation: "skate-land-ready 1.5s ease-in-out infinite" } : {}), ...(props.ringed === true ? { outline: "3px solid var(--hot)", outlineOffset: 4 } : {}), ...arrivedStyle(arrived) }}
    >
      {ready && <style>{PULSE}</style>}
      <span ref={props.mark} hidden />
      <LandRows
        wide={props.rect.w}
        phone={phone}
        deals={
          <span className="display" style={{ display: "inline-flex", alignItems: "baseline", gap: phone ? 4 : 7, fontSize: phone ? 12 : "var(--fs-md)", lineHeight: 1, ...both }}>
            {size.word && <span style={steps ? { opacity: 0 } : {}}>{LAND}</span>}
            {/* What it deals now goes where the word stood. */}
            <Num now={dealt(deals, phone)} would={props.then === null ? "" : thenDeals} by={wasBy} ink={wayInk(deals, then?.deals ?? undefined, "less", ON_PAPER)} size={thenSize} attrs={{ "data-value-of": e.foe === null || dealt(deals, phone) !== String(deals) ? undefined : VALUE.lands(e.foe) }} style={{ fontSize: size.deals, lineHeight: 1 }} />
          </span>
        }
        leaves={
          /* On Velvet at 1 no health moves: what the landing does is let the Receiver out of her. */
          <span className="display" data-leaves={leavesAt(e, props.foeHp)} style={{ ...gone, display: "inline-flex", alignItems: "center", gap: phone ? 2 : 4, fontSize: e.brings ? letsOut(props.rect.w, deals, size, also.length > 0, phone) : fits.leaves, lineHeight: 1, whiteSpace: "nowrap" }}>
            {e.brings ? (
              LETS_OUT
            ) : (
              <>
                <Glyph name="health" size={phone ? 11 : 15} {...(lit ? { style: ON_LIT } : {})} />
                {fits.before && props.foeHp} → <span key={`${row.leaves}${goes}`} {...(goes ? { "data-goes": "" } : {})} style={told(leavesAt(e, props.foeHp), row.leaves)}>{goes ? <Glyph name="falls" size={phone ? 11 : 15} {...(lit ? { style: ON_LIT } : {})} /> : sign(row.leaves)}</span>
                {row.up !== null && (
                  <span data-up={upAt(e) ?? undefined} style={{ display: "inline-flex", alignItems: "center", gap: phone ? 1 : 2, marginLeft: phone ? 2 : 4, ...told(upAt(e), row.up) }}>
                    <Glyph name="gets_up" size={phone ? 10 : 14} />
                    {sign(row.up)}
                    {(then === null ? twice : then.down === true) && " → 0"}
                  </span>
                )}
              </>
            )}
          </span>
        }
        also={
          (also.length > 0 || row.also !== 0) && (
            <span className="display" data-also-falls={also.length > 0 ? also.length : undefined} style={{ ...ALSO_LOOK(phone), ...gone, ...(row.also === 0 ? WOULD_GO : told(also.length, row.also, "less")) }}>
              +{row.also === 0 ? also.length : sign(row.also)}
              <Glyph name="falls" size={phone ? 10 : 14} />
            </span>
          )
        }
        harm={<LandHarm end={e} hp={props.hp ?? null} phone={phone} wide={harmWide(props.rect.w, phone, also.length > 0 || row.also !== 0, e.collects !== undefined)} then={then} />}
        collects={e.collects !== undefined && <LandCollects of={e.collects} phone={phone} style={gone} />}
      />
      {(e.letsGo > 0 || (then !== null && then.letsGo !== 0 && then.letsGo !== UNSURE)) && (
        <span aria-hidden="true" {...(e.letsGo > 0 ? { "data-lets-go": "" } : { "data-would-let-go": "" })} style={{ position: "absolute", right: -crack / 2, top: -crack / 2, display: "inline-flex", ...(e.letsGo > 0 ? {} : wouldCome()), color: "var(--game-uv)", ...(then?.letsGo === 0 ? { opacity: 0.35 } : {}) }}>
          <Glyph name="debt" size={crack} />
        </span>
      )}
      {tags.length > 0 && (
        <span style={phone ? { position: "absolute", left: 0, right: 0, bottom: `calc(100% + ${Math.max(0, (props.tagsOver ?? 0) - more)}px)` } : { position: "absolute", left: 0, right: 0, top: `calc(100% + ${UNDER_OFF}px)`, display: "flex", justifyContent: "center", alignItems: "center", gap: 4 }}>
          {tags.includes("ultimate") && <EdgeWord word={ULTIMATE} over={tags.indexOf("ultimate")} {...edge} />}
          {e.trick !== undefined && tags.includes("trick") && <EdgeWord word={e.trick.name} trick over={tags.indexOf("trick")} {...edge} goes={then?.trick === false} />}
          {tags.includes("best") && <BestLine end={e} then={then} over={tags.indexOf("best")} {...edge} />}
        </span>
      )}
      {e.goesOn === true && <GoesOn size={phone ? 18 : 30} />}
      {claimsOf(e).map((s, i) => (
        <Claim key={i} says={s} />
      ))}
    </ActionButton>
  );
}

/**
 * Under a foe's health while the line is empty and a card is looked at: the landing that will stand there once it is
 * played, in the same place and the same words, in the light of what is not yet. It is pressed by nothing.
 */
export function LandComes(props: { readonly then: EndNumbers | null; readonly rect: Rect; readonly foeHp: number; readonly hp: number | null; readonly phone?: boolean }) {
  const { then, rect, foeHp } = props;
  const phone = props.phone === true;
  if (then === null) return null;
  const n = (x: N, most: number): number => (x === UNSURE ? most : x);
  const deals = n(then.deals ?? 0, 0);
  const also = n(then.also, 0);
  const size = landSizes(rect.w, deals, foeHp, n(then.leaves, foeHp), then.up === null ? null : n(then.up, foeHp), phone, also, then.down === true && then.up !== null);
  const sign = (x: N): ReactNode => (x === UNSURE ? <Glyph name="unknown" size={phone ? 11 : 15} /> : x);
  const end = { goesOn: then.goesOn === true, wins: then.wins === true, after: sureAfter(then.after), ...(then.own === UNSURE || then.own === 0 ? {} : { own: then.own }) };
  return (
    <span aria-hidden="true" data-would-land="" data-tip-clear="" className="display" style={{ ...at(rect), boxSizing: "border-box", borderRadius: 10, background: "var(--game-iron)", color: "var(--paper)", border: `2px dashed ${WOULD_INK}`, display: "flex", flexDirection: "column", gap: phone ? 1 : isFlat(rect.w, phone) ? 2 : 0, alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", lineHeight: 1, zIndex: "var(--z-live)", pointerEvents: "none", animation: wouldCome().animation }}>
      <LandRows
        wide={rect.w}
        phone={phone}
        deals={
          <span style={{ display: "inline-flex", alignItems: "baseline", gap: phone ? 4 : 7, fontSize: phone ? 12 : "var(--fs-md)" }}>
            {size.word && <span>{LAND}</span>}
            <span style={{ fontSize: size.deals, color: WOULD_INK }}>{then.deals === UNSURE ? sign(UNSURE) : dealt(deals, phone)}</span>
          </span>
        }
        leaves={
          <span style={{ display: "inline-flex", alignItems: "center", gap: phone ? 2 : 4, fontSize: size.leaves }}>
            <Glyph name="health" size={phone ? 11 : 15} />
            {size.before && foeHp} → <span style={{ color: WOULD_INK }}>{then.goes === true ? <Glyph name="falls" size={phone ? 11 : 15} /> : sign(then.leaves)}</span>
            {then.up !== null && (
              <>
                <Glyph name="gets_up" size={phone ? 10 : 14} />
                {sign(then.up)}
              </>
            )}
          </span>
        }
        also={
          also > 0 && (
            <span style={{ ...ALSO_LOOK(phone), color: WOULD_INK }}>
              +{also}
              <Glyph name="falls" size={phone ? 10 : 14} />
            </span>
          )
        }
        harm={<LandHarm end={end} hp={props.hp} phone={phone} wide={harmWide(rect.w, phone, also > 0, false)} />}
      />
    </span>
  );
}

/** How the others who go with a landing are counted on its sign. */
const ALSO_LOOK = (phone: boolean): CSSProperties => ({ display: "inline-flex", alignItems: "center", gap: 1, fontSize: phone ? 11 : 16, lineHeight: 1, marginRight: phone ? 0 : 5 });
/** What a landing costs her stands in a flat sign's second row beside whoever else is in it, and is written as wide as they leave it. */
const harmWide = (wide: number, phone: boolean, also: boolean, collects: boolean): number => wide - (isFlat(wide, phone) && also ? 40 : 0) - (collects && collectsBeside(wide, phone) ? (phone ? 58 : 84) : 0);

/** That a landing would be the longest line of the run, which the golden hand comes for (`mechanics/line/hand.ts`), with the tricks in it: as it stands, or as the card looked at makes it. */
export function BestLine(props: { readonly end: Pick<End, "longest">; readonly then: EndNumbers | null; readonly over: number; readonly phone: boolean; readonly inRow?: boolean; readonly beside?: number | undefined }): ReactNode {
  const now = props.end.longest ?? 0;
  const then = longestThen(props.end, props.then);
  const n = bestLine(props.end, props.then);
  return n === 0 ? null : <EdgeWord word={bestSays(n)} best over={props.over} phone={props.phone} inRow={props.inRow === true} beside={props.beside} comes={then > now} goes={then < now} />;
}
const bestSays = (n: number): string => `Best line: ${n}`;
const longestThen = (e: Pick<End, "longest">, then: EndNumbers | null): number => (then === null || then.longest === UNSURE ? (e.longest ?? 0) : (then.longest ?? 0));
const bestLine = (e: Pick<End, "longest">, then: EndNumbers | null): number => Math.max(e.longest ?? 0, longestThen(e, then));

/** The part that leaves her turn going on after this landing, on the button's corner. */
function GoesOn(props: { readonly size: number }) {
  const { size } = props;
  return (
    <span aria-hidden="true" data-goes-on="" style={{ position: "absolute", left: -size / 3, top: -size / 3, display: "inline-flex", pointerEvents: "none" }}>
      <ThingHeld thing={{ picture: ART.part(part("double_set")), name: "", text: "" }} size={size} />
    </span>
  );
}

/** How far such a word stands off the button's own edge, whose border it would lie on, and from one to the next over it. */
const EDGE_OFF = 5, UNDER_OFF = 3;
const EDGE_STEP = { phone: 15, desk: 21 } as const;
/** How many of a desk's words hang side by side under a sign, a little wider than it at most: one always. */
const wordsIn = (wide: number, words: readonly string[]): number => {
  let used = 0;
  return Math.max(1, words.filter((w) => (used += w.length * 5.6 + 18) <= wide * 1.15).length);
};
/** How many words a landing's button on a phone has room for over it, in `room` px: one always. */
export const tagsIn = (room: number): number => Math.max(1, Math.floor((room - EDGE_OFF) / EDGE_STEP.phone));

/**
 * A word on the top edge of a button that ends the turn: the Ultimate a landing lands, the spot's trick (`trick`) by its
 * name, and the run's longest line (`best`), each over as many of the others as stand there (`over`). `beside`: it ends
 * this far in from the button's right, where something stands over it. `inRow`: it hangs in a row of them instead, under a
 * landing's sign on the stone.
 * Regression (2026-12-23, by finger at 844 by 390): "Down the stairs" lay over half of UNDO, whose word read "NDO"; and an
 * Ultimate stood in a phone's button as a row of its own, which pushed what the landing costs her out under the foe's plate.
 */
export function EdgeWord(props: { readonly word: string; readonly trick?: boolean; readonly best?: boolean; readonly over?: number; readonly phone?: boolean; readonly beside?: number | undefined; readonly inRow?: boolean; /** The card looked at would spoil it. */ readonly goes?: boolean; /** The card looked at would make it so. */ readonly comes?: boolean }) {
  const trick = props.trick === true;
  const phone = props.phone === true;
  const ink: CSSProperties = props.best === true ? { background: "var(--game-brass)", color: "var(--ink)", border: "2px solid var(--ink)" } : trick ? { background: "var(--paper)", color: "var(--on-paper)", border: "2px solid var(--hot)" } : { background: "var(--game-spin)", color: "var(--ink)" };
  return (
    <span className="display" data-words="line" {...(trick ? { "data-does-trick": "" } : {})} style={{ whiteSpace: "nowrap", borderRadius: 4, ...ink, ...(props.inRow === true ? {} : { position: "absolute", bottom: `calc(100% + ${EDGE_OFF + (props.over ?? 0) * (phone ? EDGE_STEP.phone : EDGE_STEP.desk)}px)`, ...(props.beside === undefined ? { left: "50%", transform: "translateX(-50%)" } : { right: props.beside }) }), padding: phone ? "0 4px" : "1px 6px", fontSize: phone ? PHONE.text : "var(--fs-sm)", lineHeight: phone ? 1.1 : undefined, zIndex: 1, ...(props.goes === true ? { textDecoration: "line-through", opacity: 0.6 } : {}), ...(props.comes === true ? { animation: wouldCome().animation } : {}) }}>
      {props.word}
    </span>
  );
}

/**
 * Skate with her (LN621, LN622): at the Last Park while it is listed (Velvet stands at 1, and the run has earned it); it
 * replaces the hit and ends the run. `topLeft` stands it there instead (a phone, where the foes' part has no room beside her ring).
 */
export function SkateMark(props: { readonly end: End; readonly at?: Point; readonly topLeft?: Point }) {
  const e = props.end;
  const tip = useTip({ title: SKATE_WITH_HER, line: "Instead of the last hit. It ends the fight." });
  // On the desk it stands in the band beside RIDE ON, flat as the kicktail (packet section 6; T7 r6, looker-screen 10:
  // it stood on the stage over the first Bailiff's head); `at` or `topLeft` stand it on the stage (a phone's band has no room).
  const where: CSSProperties = props.topLeft !== undefined ? { position: "absolute", left: props.topLeft.x, top: props.topLeft.y } : props.at !== undefined ? { position: "absolute", left: props.at.x + 34, top: props.at.y - 22 } : { position: "relative" };
  return (
    <ActionButton actionKey={e.key} tip={tip} control="skate" attrs={{ "data-skate": FIG.foe(e.foe ?? 0) }} style={{ ...where, minHeight: 44, padding: "0 12px", display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", textTransform: "none", background: "var(--game-iron)", color: "var(--paper)", border: "var(--stroke-heavy) solid var(--game-uv, var(--hot))", zIndex: "var(--z-live)" }}>
      <Glyph name="skate" size={20} />
      <span className="display">{SKATE_WITH_HER}</span>
    </ActionButton>
  );
}

/** The sticker's width: the band's right column holds it beside UNDO (table.tsx `END_W`). */
export const STICKER_W = 150;

/** What a ride costs past health, as the sticker's badges: a wipe-out, a Grip spent, a hit Dead Hang holds. */
export function rideBadges(end: Pick<End, "after"> | null): readonly GlyphName[] {
  if (end === null) return [];
  if (end.after === null) return [];
  return [...(end.after.wipeOut ? (["wipeout"] as const) : []), ...(end.after.grip > 0 ? (["grip"] as const) : []), ...(end.after.held > 0 ? (["held"] as const) : [])];
}

/** Whether an end of the turn takes all the health she has: what does that never stands in the colour of what she wants, however little else is left to do. */
const endsHer = (a: End["after"], hp: number | null): boolean => a !== null && hp !== null && hp > 0 && (a.takes >= hp || a.bail !== undefined);

/** What a wipe-out is of an end's price, and the price without it; one that takes all she has, or that Bail Money pays, is said whole. */
const whole_ = (a: End["after"], hp: number | null): boolean => a === null || a.bail !== undefined || (hp !== null && a.takes >= hp);
const wipeIn = (a: End["after"], hp: number | null): number => (whole_(a, hp) ? 0 : (a!.wipe ?? 0));
/**
 * What they close in with, beside its own sign as a wipe-out is: three soldiers showed 6 each, two of them fell down the
 * stairs, and RIDE ON said 8 with no word of the other 2 (2026-12-23). Said within the number where nobody hits her
 * besides, or she falls off as well.
 */
const closeIn_ = (a: End["after"], hp: number | null): number => (whole_(a, hp) || a!.wipeOut || a!.takes <= (a!.closes ?? 0) ? 0 : (a!.closes ?? 0));
const hitsOf = (a: End["after"], hp: number | null): End["after"] => (whole_(a, hp) ? a : { ...a!, takes: a!.takes - (a!.wipe ?? 0) - closeIn_(a, hp) });

const KEPT_BADGES: readonly GlyphName[] = ["closing", "wipeout", "grip", "held"];

/**
 * Why she cannot ride, in two or three words drawn over the sticker while it is off (Whistled, or the pack's own
 * refusal): a disabled control that moves the turn on says why on the screen, not only in its tooltip (L100).
 */
export function offWords(line: (Pick<LineView, "marks"> & Partial<Pick<LineView, "crowd">>) | null, choosing = false): string {
  if (choosing) return "Finish choosing first";
  if (asksFirst(line)) return "Answer them first";
  if (line?.marks.whistled === true) return "Whistled: land the line";
  return "Can't ride: land the line";
}

/** Whether somebody waits for her answer before anything else is done (the last fight's crowd). */
export const asksFirst = (line: Partial<Pick<LineView, "crowd">> | null): boolean => (line?.crowd?.asks ?? null) !== null;

/** How a turn with a line open ends while she cannot ride: the line landed on one of them. */
export const LAND_TO_END = `Drag your line onto one of them, or press ${LAND} by its health, to end your turn.`;

/** The god trick a ride takes, by the line's lead (2.5; line/words.ts `GOD_TRICK_NAME`), named on the sticker's tooltip: spin's, the 720, is a landing's. */
const RIDE_TRICK = (k: Kind): string | null => (k === "spin" ? null : GOD_TRICK_NAME[GOD_TRICK_OF[k]]);

/**
 * The kicktail sticker: the end of the turn that is not a landing, riding on. It carries `turn.sticker` (the newest
 * turn's: the control is what is legal now), says "Ride on" and what that takes off her health, with a glyph for each
 * thing it costs past health; the line's whole price of the ride is behind its hover (LN502), and it claims what the step
 * takes off her. `ready`: there is nothing left to play, so it is lit. While she cannot ride it is off, and why stands
 * over it (L100); `noteBeside` (a phone) stands why beside what stands over the sticker instead, that many px in from its
 * right edge, on at most two lines: on a phone UNDO stands right over the sticker, and the words over it took UNDO from a
 * finger (T7 r5, the verifier's finding 1: UNDO gave 48 by 14 under "Whistled: land the line").
 *
 * While a card waits for her to choose (`choosing`), that is what holds it.
 *
 * While the turn she ended plays out (`playing`) it says nothing of what comes after, whether that is her next turn or
 * the fight won: it is drawn quiet, without a number, and with no turn to come it is a picture of itself alone.
 */
export function Sticker(props: { readonly turn: LineTurn | null; /** What the ride would come to with the card looked at (`LandMark`). */ readonly then?: EndNumbers | null | undefined; readonly open: boolean; readonly lead?: Kind | null; readonly offWords?: string; readonly choosing?: boolean; /** Somebody waits for her answer (`asksFirst`). */ readonly asked?: boolean; readonly over?: boolean; readonly playing?: boolean; readonly ready?: boolean; readonly hp?: number | null; readonly noteBeside?: { readonly right: number; readonly gap: number; readonly room: number; readonly font: number } }) {
  const whyId = useId();
  const key = props.turn?.sticker ?? null;
  const end = key === null ? null : (props.turn?.ends.find((x) => x.key === key) ?? null);
  // While the fight's last landing replays, the newest state holds no fight.
  const over = props.over === true && key === null;
  const quiet = over || props.playing === true;
  const why = props.turn?.noRide ?? "You can't ride now.";
  const off = quiet ? null : key === null && props.choosing === true ? "Finish choosing first, then ride or land." : key === null && props.asked === true ? why : key === null && props.open ? (/\bland\b/i.test(why) ? why : `${why} ${LAND_TO_END}`) : null;
  const hp = props.hp ?? null;
  const trick = props.lead === undefined || props.lead === null ? null : RIDE_TRICK(props.lead);
  const fatal = end !== null && endsHer(end.after, hp);
  const goesDown = end !== null && fatal ? ` ${afterLine(end, hp)}` : "";
  const line = off ?? (end === null ? "Ends your turn." : `${end.words}${trick === null || end.words.includes(trick) ? "" : ` ${trick} covers it.`}${goesDown}`);
  const tip = useTip({ title: `${RIDE_ON}: ends your turn`, line, key: "E" });
  const takes = end?.after?.takes ?? null;
  const priced = quiet ? null : end;
  const then = priced === null ? undefined : props.then;
  const closes = closeIn_(priced?.after ?? null, hp);
  const badges = [...(closes > 0 ? (["closing"] as const) : []), ...rideBadges(priced)];
  const thenAfter = then == null ? undefined : sureAfter(then.after);
  const thenOwn = then == null || then.own === UNSURE ? undefined : then.own;
  const thenCloses = thenAfter === undefined ? closes : closeIn_(thenAfter, hp);
  const thenBadges = thenAfter === undefined ? badges : [...(thenCloses > 0 ? (["closing"] as const) : []), ...rideBadges({ after: thenAfter })];
  // What a wipe-out takes stands by its own sign, so that Block which holds part of a hit is seen to: 23 of theirs with 4
  // held is 19, and falling off is 4 more.
  const [fall, thenFall] = [wipeIn(priced?.after ?? null, hp), thenAfter === undefined ? undefined : wipeIn(thenAfter, hp)];
  const [hits, thenHits] = [hitsOf(priced?.after ?? null, hp), thenAfter === undefined ? undefined : hitsOf(thenAfter, hp)];
  const falls = Math.max(fall, thenFall ?? 0);
  // The signs after it, each with its number. Regression (2026-12-23, by finger at 844 by 390): only one of them was
  // counted, and with three the last number stood past the button, off the page's edge.
  const besideHarm = KEPT_BADGES.filter((g) => badges.includes(g) || thenBadges.includes(g)).reduce((sum, g) => {
    const n = g === "wipeout" ? falls : g === "closing" ? Math.max(closes, thenCloses) : 0;
    return sum + 21 + (n === 0 ? 0 : 1 + (1 + String(n).length) * 9);
  }, priced?.stops === undefined ? 0 : 21);
  // What it took until now steps aside to the left, where the bolts are.
  const moves = priced === null ? {} : harmMoves(harmOf(hits, hp, priced.own), thenHits === undefined ? null : harmOf(thenHits, hp, thenOwn), 15, 18, STICKER_W - 20, besideHarm);
  const lit = off === null && !quiet && !fatal && props.ready !== false;
  const look: CSSProperties = { position: "relative", boxSizing: "border-box", width: STICKER_W, minWidth: STICKER_W, minHeight: 64, padding: "0 8px 0 24px", display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5, fontSize: "var(--fs-lg)", whiteSpace: "nowrap", borderRadius: "34px 10px 10px 34px", ...(off !== null ? { background: "var(--ink)", color: "var(--hot)", border: "var(--stroke-base) dashed var(--hot)" } : lit ? { background: "var(--hot)", color: "var(--on-hot)", border: "var(--stroke-base) solid var(--ink)" } : { background: "var(--game-iron)", color: "var(--paper)", border: fatal && !quiet ? `2px solid ${WORSE_INK}` : "var(--stroke-base) solid var(--game-iron-edge)" }) };
  const body = (
    <>
      {/* The kicktail's two truck bolts. */}
      <span aria-hidden="true" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", display: "flex", flexDirection: "column", gap: 10, ...(moves.transform === undefined ? {} : { opacity: 0 }) }}>
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor" }} />
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor" }} />
      </span>
      <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 5, lineHeight: 1 }}>
        <Glyph name="ride" size={18} />
        {RIDE_ON}
      </span>
      {priced !== null && (
        <span className="display" data-ride-takes={takes ?? "unknown"} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--fs-md)", lineHeight: 1, ...(fatal ? { color: WORSE_INK } : {}), ...moves }}>
          <Harm after={hits} own={priced.own} thenOwn={thenOwn} hp={hp} glyph={15} {...(lit ? { ink: ON_LIT } : {})} then={thenHits} />
          {priced.stops !== undefined && <Glyph name="waits" size={17} />}
          {KEPT_BADGES.filter((g) => badges.includes(g) || thenBadges.includes(g)).map((g) => (
            <span key={g} {...(g === "wipeout" && falls > 0 ? { "data-falls-off": falls } : {})} style={{ display: "inline-flex", alignItems: "center", gap: 1, ...(badges.includes(g) ? (thenBadges.includes(g) ? {} : { opacity: 0.35 }) : wouldCome(g === "grip" || g === "wipeout" ? WORSE_INK : undefined)) }}>
              <Glyph name={g} size={17} />
              {g === "wipeout" && falls > 0 && `−${falls}`}
              {g === "closing" && `−${Math.max(closes, thenCloses)}`}
            </span>
          ))}
        </span>
      )}
      {priced?.trick !== undefined && <EdgeWord word={priced.trick.name} trick phone={props.noteBeside !== undefined} beside={props.noteBeside?.right} goes={then?.trick === false} />}
      {priced !== null && claimsOf(priced).map((s, i) => <Claim key={i} says={s} />)}
    </>
  );
  if (over)
    return (
      <span data-sticker-picture="" aria-hidden="true" style={look}>
        {body}
      </span>
    );
  const button = (
    <ActionButton actionKey={key} tip={tip} reason={off ?? undefined} moveOn="end-turn" control={CONTROL.endTurn} attrs={off === null ? undefined : { "aria-describedby": whyId }} style={look}>
      {body}
    </ActionButton>
  );
  if (off === null) return button;
  return (
    <span style={{ position: "relative", display: "inline-flex" }}>
      {button}
      <span id={whyId} style={{ position: "absolute", ...(props.noteBeside === undefined ? { right: 0, bottom: "calc(100% + 8px)", whiteSpace: "nowrap", padding: "2px 8px", fontSize: "var(--fs-md)" } : { right: props.noteBeside.right, bottom: `calc(100% + ${props.noteBeside.gap}px)`, width: "max-content", maxWidth: props.noteBeside.room, whiteSpace: "normal", padding: "2px 6px", fontSize: props.noteBeside.font, lineHeight: 1.15, textAlign: "right" }), background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke-base) solid var(--ink)", borderRadius: 6 }}>
        {props.offWords ?? "Can't ride: land the line"}
      </span>
    </span>
  );
}
