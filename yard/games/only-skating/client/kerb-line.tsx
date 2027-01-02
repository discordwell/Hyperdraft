// Her line on her stone (docs/yard/only-skating/frame.md, "Her line"; the owner's sheet, 2026-12-24, section 5): a waxed
// stretch of the kerb, on which each card she plays is stuck from the left, its picture with the signs and the points it
// gives, and at its end, always in the one place, what it all comes to, with the sum of it written small over that. With
// nothing in it there is only the wax. It is the zone a trick flies to (`data-zone="line"`) and what a landing's drag starts
// on (`data-control="line"`): dragged onto a foe, it lands there.
//
// Everything here is told of the line as it lies, and of the line as the card she looks at would make it: that card lies on
// it already, pale, each of the others gives what it would give then, and the number is the one there would be, underlined.
//
// Where a foe's part of the stone begins too near to her for it, it lies on the free end of the iron over her health (`lip`).
// Sizes are in the px of the page it was drawn on (unit.ts).

import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode, RefObject } from "react";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ActionKey, FigureId, Point, Rect } from "../../../packages/shell/src/game.ts";
import { andList, capitalize } from "../../../packages/core/src/index.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { DragBack, DragState } from "../../../packages/shell/src/ui/drag.ts";
import { drags, heldAt, middleOf, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { homeward } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { tips, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTextFactor, useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { termPage, useTerms } from "../../../packages/shell/src/wiki/terms.ts";
import { staleLine } from "../mechanics/line/stale.ts";
import { ofNoCard } from "../mechanics/line/say.ts";
import { numberWord } from "../mechanics/line/words.ts";
import type { Bar, Symbols } from "../mechanics/types.ts";
import { WheelInLine } from "./brakes.tsx";
import { PicturePlus } from "./card-plus.tsx";
import { useThing } from "./cost.tsx";
import { lineInTheAir } from "./hand-moves.tsx";
import { KIND_NAME, LINE_UID, landingAt, landings, sumOf, ultimateWords, useTermTip } from "./line.tsx";
import type { N, Takes } from "./num.tsx";
import { Taking, UNSURE, WORSE_INK, WORSE_ON_PAPER } from "./num.tsx";
import { GOES_UP, ON_HEAD, hopped, onItsHead } from "./on-head.ts";
import { CURVE, PACE, pageRate } from "./pace.ts";
import type { Piece } from "./brought.ts";
import { broughtBy, growsBy } from "./brought.ts";
import { PieceMark, TimesPlate, groundWide, pieceBox, piecePx, pieceSays, timesPx, wideOf } from "./piece.tsx";
import { cardMiddle } from "./middles.ts";
import type { FightLayout, GlyphName, Kind, LineTurn, LineView } from "./shape.tsx";
import { ART, CONTROL, KINDS, TERM, VALUE, ZONE, foeOfFigure, kindGlyph } from "./shape.tsx";
import { FRAMED_EDGE } from "./skin.tsx";
import { ROUND } from "./slip.tsx";
import { ClosingHit, figure, partsSaid, whole, wholeFigure } from "./sum.tsx";
import type { Extra, Tally } from "./tally.ts";
import { game } from "../content/index.ts";
import { PARTS } from "../content/parts.ts";
import { handAt } from "../mechanics/line/hand.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { tallyOf } from "./tally.ts";
import type { Takes as Taken } from "./takes.tsx";
import { NOT_YET, TakesSlot, takenAs } from "./takes.tsx";
import { u } from "./unit.ts";
import type { Numbers } from "./would.ts";
import { starsIn } from "./would.ts";

// ---- a card of it -----------------------------------------------------------------------------------------------------------

/**
 * One card of the line as it is drawn: its uid, name, points, whether it is plain, what it put on the bar (`put`) and what
 * of that lies there no more (`off`), what it does from the line (`says`), and whom it sticks to (`framed`).
 */
export type LineChip = {
  readonly uid: number;
  readonly name: string;
  readonly points: number;
  readonly plain: boolean;
  /** A plain card: how many of its points the multiplier works on, where it does on any. */
  readonly into?: number;
  readonly put: LineView["cards"][number]["put"];
  readonly off?: Symbols;
  /** What it brought to the multiplier (brought.ts); absent where that is nothing. */
  readonly brings?: Piece;
  /** Those of them that go by what she points at. */
  readonly going?: Symbols;
  /** Its picture. */
  readonly art?: string | null;
  /** It is a fixed card. */
  readonly fixed?: true;
  readonly says?: string;
  readonly framed?: string;
  /** How much of itself it counts for, where that is less than the whole. */
  readonly stale?: number;
  /** What she points at takes it off the line. */
  readonly goes?: true;
  /** It comes onto it with the card she looks at. */
  readonly comes?: true;
  /** That card is held over what takes it: it lies there whole. */
  readonly lies?: true;
  /** What it would give there nobody can know yet. */
  readonly unsure?: true;
  /** A foe has just taken it off the line. */
  readonly wiped?: true;
  /** It says what happens as she rides. */
  readonly rides?: true;
  /** The card she looks at does something with it: it counts for more by that card, or its Ride happens. */
  readonly lit?: true;
  /** The points it has now, where what she points at takes some of them. */
  readonly had?: number;
  /** It adds the next closing-in hit to the multiplier: that hit, and how many times over. */
  readonly closes?: { readonly n: number; readonly by: number };
  /** What it waits for before it does what it says of a landing or a ride, and how much of that there is. */
  readonly asks?: { readonly of: "third" | "grip"; readonly has: number; readonly asks: number };
  /** What the line as it stands costs her of it, were it landed. */
  readonly loses?: { readonly glyph: GlyphName; readonly says: string };
  /** The Fine Print keeps the place on it with a finger: how many times what it is worth he hits for. */
  readonly finger?: number;
  /** The free card the Limpet turns it into as this turn ends. */
  readonly turns?: string;
};

/** The card that would go on the line next: `open` while it is in her hand or on its way, so its place stands empty at the line's end. */
export type Gets = { readonly uid: number; readonly open: boolean };

/** What of a card's points the multiplier works on, and what goes on after it. */
export const splitOf = (t: Pick<LineChip, "points" | "plain" | "into">): { readonly line: number; readonly after: number } => {
  const line = t.plain ? (t.into ?? 0) : t.points;
  return { line, after: t.points - line };
};
/** What a card of the line adds, in words: "+4 to the line", "+6 damage". */
export const addsWords = (t: Pick<LineChip, "points" | "plain" | "into">): string => {
  const { line, after } = splitOf(t);
  return [...(line > 0 || after === 0 ? [`+${line} to the line`] : []), ...(after > 0 ? [`+${after} damage`] : [])].join(" and ");
};
/** So many of each of these kinds, in words: "a hand trick and a flip". */
const kindsSaid = (put: Symbols, one: "a" | "the"): string => andList(KINDS.flatMap((k) => { const n = put[k] ?? 0; return n === 0 ? [] : [n === 1 ? `${one} ${KIND_NAME[k].one}` : `${one === "the" ? "the " : ""}${numberWord(n)} ${KIND_NAME[k].many}`]; }));

/**
 * A card of the line in words. Regressions (2026-12-24, two people on the main line): Nose Grab said "A hand trick trick",
 * and a card of two kinds named one of them; a sign gone grey after a ride said nothing of why.
 */
function chipWords(t: LineChip): TipWords {
  const put = kindsSaid(t.put, "a"), off = t.off ?? {}, lost = KINDS.reduce((n, k) => n + (off[k] ?? 0), 0);
  const line = [
    ...(t.stale === undefined ? [] : [staleLine(t.stale)]),
    `${put === "" ? (t.plain ? "A plain card" : "A trick") : capitalize(put)}: ${addsWords(t)}. ${splitOf(t).after > 0 ? "The multiplier doesn't touch the damage." : "It is multiplied when you land."}`,
    ...(t.brings === undefined ? [] : [`${pieceSays(t.brings.adds)} on the multiplier: ${t.brings.why}.`]),
    ...(lost === 0 ? [] : [`${capitalize(kindsSaid(off, "the"))} came off your line as you rode on: ${lost === 1 ? "it counts" : "they count"} for the multiplier no more.`]),
    ...(t.says === undefined ? [] : [t.says]),
    ...(t.asks === undefined ? [] : [asksWords(t.asks)]),
    ...(t.framed === undefined ? [] : [`Stuck to ${t.framed}: it counts only if you land there.`]),
    ...(t.loses === undefined ? [] : [t.loses.says]),
    ...(t.finger === undefined ? [] : [`The Fine Print has its finger on it: it hits you for ${numberWord(t.finger)} times what this trick is worth.`]),
    ...(t.turns === undefined ? [] : [t.turns === t.name ? "As this turn ends the Limpet makes it free." : `As this turn ends the Limpet turns it into a free ${t.turns}.`]),
  ];
  return { title: t.name, line: line.join(" ") };
}

/** How far it is from what it waits for. */
function asksWords({ of, has, asks }: NonNullable<LineChip["asks"]>): string {
  if (of === "grip") return `It takes ${asks} Grip, and you have ${has === 0 ? "none" : has}.`;
  return asks - has === 1 ? "The next trick is the one." : `${capitalize(numberWord(asks - has))} more tricks to go.`;
}

/** A card of the line as it was drawn first, in px of its own: every other size of it is that one, larger. */
export const CARD = { w: 54, h: 40 } as const;
/** What a card keeps free of its width: its edge at both sides, and a hair. */
const EDGE = 6;
/** What is inside the edge of a card of which `room` px are seen: where the next lies over it, it has one edge. */
const inside = (room: number): number => room - (room < CARD.w ? 2 : 4);
/** More signs than this are each drawn once, with how many. */
const EACH_SIGN = 3;

/** How wide a sign is with how many of it there are. */
const signWide = (n: number, sign: number): number => sign * (1 + (n > 1 ? wideOf(`×${n}`) * TIMES_OF : 0));
/** How large that number is written, of the sign's size. */
const TIMES_OF = 0.9;

/** What it adds as it is written: what the multiplier takes in its gold, what goes on after it in bone. */
const addsOn = (t: LineChip): readonly { readonly text: string; readonly ink: string }[] => {
  if (t.unsure === true) return [{ text: "?", ink: "var(--game-bone)" }];
  const { line, after } = splitOf(t);
  return [...(line > 0 || after === 0 ? [{ text: `+${figure(line)}`, ink: "var(--game-spin)" }] : []), ...(after > 0 ? [{ text: `+${figure(after)}`, ink: "var(--game-bone)" }] : [])];
};

/**
 * What a card of the line says in the `w` px of it that are seen: all it gives, whatever the width, so that the cards add
 * up to the sum beside them. Its number stands in a dark band at the foot, as large as it fits there, its two parts one
 * over the other where they don't fit side by side; the signs of what it put on the bar stand before the number, a little
 * smaller if that brings them in, or on the picture where the foot is full. `band`: how high that is, and the picture has
 * the rest. `text`: at so many times the normal TEXT all of it is larger, on a card as large as it was.
 * `plus`: the + of a fixed card where its signs lie on the picture: after them, or over them on one too narrow for that; what the card waits for is counted in the other corner.
 * Regressions: of six cards up the last showed its grind and not its +11 (the owner's Mac, 2026-12-23); the +4 of a hand
 * trick and a flip touched the card's edge, and a fixed one's signs lay on its + (2026-12-24).
 */
function stuckLay(t: LineChip, w: number, text = 1) {
  const h = CARD.h - 4, room = inside(w) - 2, most = Math.round(h * 0.42 * text), large = Math.round(15 * text), least = Math.round(11 * text);
  const adds = addsOn(t), all = KINDS.map((k) => ({ k, n: t.put[k] ?? 0 })).filter((x) => x.n > 0);
  const signs = all.reduce((n, x) => n + x.n, 0) > EACH_SIGN ? all : all.flatMap(({ k, n }) => Array.from({ length: n }, () => ({ k, n: 1 })));
  const sized = (texts: readonly string[]): number => Math.min(most, Math.floor(room / Math.max(...texts.map(wideOf))));
  const one = sized([adds.map((x) => x.text).join("")]), apart = adds.length > 1 && one < 13, px = apart ? Math.min(Math.floor(h / 2), sized(adds.map((x) => x.text))) : one;
  const wide = (sign: number): number => signs.reduce((n, x) => n + signWide(x.n, sign) + 1, 0), number = adds.reduce((n, x) => n + wideOf(x.text), 0) * px;
  let sign = large;
  while (!apart && sign > least && wide(sign) + number > room) sign--;
  if (signs.length === 0 || (!apart && wide(sign) + number <= room)) return { adds, apart, px, signs, sign, beside: true, band: apart ? h : px + 1 };
  // One over the other in the height there is inside its edge, the signs in what the number leaves them, small enough for her to be seen beside them.
  // What it waits for is counted over the signs, and is as small as it may be there: under it no sign is seen, nor which of them a ride takes.
  const waits = !apart && counted(t) !== undefined;
  const foot = Math.min(px, waits ? 13 : Math.round(h * 0.54));
  const fixed = t.fixed === true, after = fixed && t.loses === undefined && wide(8) + PLUS.after <= inside(w);
  sign = Math.min(Math.round(13 * text), h - foot - 1 - (waits ? ASKS.least + 1 : fixed && !after ? PLUS.least : 0));
  while (sign > 8 && wide(sign) > (after ? inside(w) - PLUS.after : room)) sign--;
  const size = after ? PLUS.after : Math.max(PLUS.least, Math.min(PLUS.after, h - foot - 1 - sign)), plus = { size, left: after || plusRight(t) ? inside(w) - size : 0 };
  return { adds, apart, px: foot, signs, sign, beside: false, band: apart ? h : foot + 1, ...(fixed ? { plus } : {}) };
}
/** How large that + is after the signs, and at the least over them. */
const PLUS = { after: 11, least: 8 } as const;
/** How large it is written what it waits for (`Asks`), and at the least. */
const ASKS = { most: 14, least: 11 } as const;
/** What is counted on it of what it waits for (`Asks`), where nothing else stands in that corner. */
const counted = (t: LineChip): LineChip["asks"] => (t.loses === undefined && t.had === undefined ? t.asks : undefined);
/** The + of a fixed card lies at the right of what is seen of it, on every card of the line, but where something else of it stands there: what it loses, or its closing hit. */
const plusRight = (t: LineChip): boolean => counted(t) !== undefined || (t.loses === undefined && t.closes === undefined);

/** A stale trick is worn: the ink rubbed thin, more so the staler it is. */
const wornLook = (share: number): CSSProperties => ({ opacity: 0.35 + 0.5 * share, backgroundImage: "repeating-linear-gradient(115deg, transparent 0 5px, var(--ink) 5px 6px)" });
/** One a foe takes off it: knocked off the stone to his side, and gone. */
const WIPED: CSSProperties = { opacity: 0, translate: "26px 18px", rotate: "38deg", transition: "translate var(--short) ease-in, rotate var(--short) ease-in, opacity var(--short) ease-in" };
const ROW: CSSProperties = { position: "absolute", left: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 1 };
const faceOf = (t: LineChip): CSSProperties => ({ position: "absolute", inset: 0, boxSizing: "border-box", overflow: "hidden", borderRadius: 3, border: t.framed === undefined ? "2px solid var(--game-bone)" : FRAMED_EDGE, background: "var(--ink)", color: "var(--paper)", lineHeight: 1, ...(t.stale === undefined ? {} : wornLook(t.stale)), ...(t.comes === true && t.lies !== true ? NOT_YET : {}), ...(t.goes === true ? { opacity: 0.4, filter: "grayscale(1)" } : {}), ...(t.wiped === true ? WIPED : {}) });

/** Signs of a kind that stand together; `held`: those in her hand, pale, which lie on no bar and are counted as she lands. */
type Sign = { readonly k: Kind; readonly n: number; readonly held?: true };
/** The signs of what is on the bar, each of them lit until a ride has taken it off, and struck through while she points at the one that would (`going`). */
const signsOf = (signs: readonly Sign[], sign: number, off: Symbols, going: Symbols = {}): readonly ReactNode[] =>
  signs.map(({ k, n, held }, i) => {
    const upTo = signs.slice(0, i + 1).reduce((m, x) => m + (x.k === k ? x.n : 0), 0), gone = (off[k] ?? 0) >= upTo, goes = gone && (off[k] ?? 0) - (going[k] ?? 0) < upTo;
    return (
      <span key={i} data-puts={`${k}:${n}`} {...(goes ? { "data-goes-off": "" } : gone ? { "data-off": "" } : {})} style={{ position: "relative", display: "inline-flex", alignItems: "center", fontSize: sign * TIMES_OF, ...(gone && !goes ? { opacity: 0.45, filter: "saturate(0)" } : held === true ? { opacity: 0.5 } : {}) }} {...(held === true ? { "data-in-hand": "" } : {})}>
        <Glyph name={kindGlyph(k)} size={sign} />
        {n > 1 && `×${n}`}
        {goes && <span aria-hidden="true" style={{ position: "absolute", left: -1, right: -1, top: "50%", height: 2, marginTop: -1, background: WORSE_INK, rotate: "-24deg", boxShadow: "0 0 0 1px var(--ink)" }} />}
      </span>
    );
  });

/** How much nearer its picture is seen on a card so small than as large as it just fills it: at twice the size of a thumb, who does what is all there is to tell. */
const NEARER = 1.3;
/**
 * Its picture in the `w` by `h` px that neither its number nor the next card lies over, about the picture's middle.
 * Regression (2026-12-24): it lay under all of the card, and the number's band covered the lower half of it: an Ollie Flip
 * was plain blue, with her under the band.
 */
function Seen(props: { readonly art: string; readonly w: number; readonly h: number }) {
  const { art, w, h } = props, tall = Math.max(w / 2, h) * NEARER, wide = 2 * tall, [across, down] = cardMiddle(art, w / wide);
  return (
    <span style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden" }}>
      <span style={{ position: "absolute", left: across * (w - wide), top: down * (h - tall), width: wide, height: tall }}><Art artKey={art} w={wide} h={tall} fit="cover" /></span>
    </span>
  );
}

/** How much there is of what a card waits for, in the `room` px of it that are seen: in the multiplier's gold once there is enough, and struck through while she points at a landing that leaves it out (`stays`). */
function Asks(props: NonNullable<LineChip["asks"]> & { readonly room: number; readonly stays: boolean; readonly least: boolean }) {
  const there = props.has >= props.asks, says = `${Math.min(props.has, props.asks)}/${props.asks}`, wide = (px: number): number => 6 + (px - 2) + wideOf(says) * px;
  let px: number = props.least ? ASKS.least : ASKS.most;
  while (px > ASKS.least && wide(px) > props.room) px--;
  return (
    <span data-asks={says} {...(there ? { "data-there": "" } : {})} {...(props.stays ? { "data-stays": "" } : {})} style={{ position: "absolute", top: 0, left: 0, display: "inline-flex", alignItems: "center", gap: 1, padding: "0 3px 1px 2px", borderBottomRightRadius: 3, background: "var(--ink)", color: there ? "var(--game-spin)" : "var(--game-bone)", fontSize: px, whiteSpace: "nowrap", ...(props.stays ? { textDecoration: "line-through", textDecorationThickness: 2 } : {}) }}>
      {wide(px) <= props.room && <Glyph name={props.of === "grip" ? "grip" : "trick"} size={px - 2} />}
      {says}
    </span>
  );
}

/** A card in the line: its picture, and on the `room` px of it that are seen what it gives (`stuckLay`). `stays`: she points at a landing. */
export function Stuck(props: { readonly card: LineChip; readonly room?: number; readonly stays?: boolean }) {
  const { card: t, room = CARD.w } = props, { adds, apart, px, signs, sign, beside, band, plus } = stuckLay(t, room, useTextFactor());
  const put = signsOf(signs, sign, t.off ?? {}, t.going), seen = inside(room), high = CARD.h - 4, waits = counted(t);
  return (
    <span className="display" style={faceOf(t)}>
      {t.art != null && <Seen art={t.art} w={seen} h={band === high ? high : high - band} />}
      {t.fixed === true && <PicturePlus h={CARD.h} {...(plus !== undefined ? { style: { right: "auto", left: plus.left, width: plus.size, height: plus.size } } : !plusRight(t) ? { style: { right: "auto", left: 0 } } : waits !== undefined ? { style: { right: "auto", left: seen - PLUS.after, width: PLUS.after, height: PLUS.after } } : room === CARD.w ? {} : { style: { right: CARD.w - seen } })} />}
      {!beside && put.length > 0 && <span style={{ ...ROW, justifyContent: "flex-start", width: seen, bottom: px + 1, filter: "drop-shadow(0 0 1px var(--ink)) drop-shadow(0 0 1px var(--ink)) drop-shadow(0 0 2px var(--ink))" }}>{put}</span>}
      <span aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: band, background: "color-mix(in srgb, var(--ink) 78%, transparent)" }} />
      <span data-adds={adds.map((x) => x.text).join("")} style={{ ...ROW, width: seen, bottom: 0, minHeight: px + 1, flexDirection: apart ? "column" : "row", fontSize: px }}>
        {beside && put}
        {adds.map(({ text, ink }) => <span key={ink} style={{ color: ink, whiteSpace: "nowrap" }}>{text}</span>)}
      </span>
      {t.had !== undefined && t.loses === undefined && <span data-had={t.had} style={{ position: "absolute", top: 1, left: 1, padding: "0 3px", borderRadius: 2, background: "var(--ink)", color: "var(--game-bone)", fontSize: 15, textDecoration: "line-through", textDecorationColor: "var(--hot)", textDecorationThickness: 2 }}>+{figure(t.had)}</span>}
      {waits !== undefined && <Asks {...waits} room={seen - (t.fixed === true ? PLUS.after : 0)} stays={props.stays === true && waits.has < waits.asks} least={!beside && !apart} />}
      {t.closes !== undefined && t.loses === undefined && <span style={{ position: "absolute", top: 1, right: CARD.w - room + 1 }}><ClosingHit n={t.closes.n} by={t.closes.by} h={17} /></span>}
      {t.finger !== undefined && t.loses === undefined && <span data-finger={t.finger} style={{ position: "absolute", top: 0, right: CARD.w - room, display: "inline-flex", alignItems: "center", padding: "1px 2px", borderBottomLeftRadius: 3, background: "var(--ink)", color: "var(--game-gods)" }}><Glyph name="mark-hands" size={13} />×{t.finger}</span>}
      {t.loses !== undefined && (
        <span data-loses={t.loses.glyph} style={{ position: "absolute", top: 0, right: 0, display: "inline-flex", alignItems: "center", gap: 1, padding: "1px 3px", borderBottomLeftRadius: 3, background: "var(--paper)", color: WORSE_ON_PAPER, fontSize: asText(13) }}>
          <Glyph name={t.loses.glyph} size={13} />
        </span>
      )}
      {t.turns !== undefined && t.loses === undefined && (
        <span data-turns={t.turns} style={{ position: "absolute", top: t.closes === undefined ? 0 : 19, right: CARD.w - room, display: "inline-flex", padding: "1px 2px", borderBottomLeftRadius: 3, background: "var(--paper)", color: "var(--ink)" }}>
          <Glyph name="stamped" size={13} />
        </span>
      )}
    </span>
  );
}

/** What lies on the bar and no card of the line put there (a landing left it, a blessing brought it): it counts as they do, so it is seen where they are. */
function looseOn(bar: Bar, cards: readonly Pick<LineChip, "put" | "off" | "goes">[]): Symbols {
  return Object.fromEntries(KINDS.flatMap((k) => {
    const n = bar[k] - cards.reduce((m, c) => m + (c.goes === true ? 0 : (c.put[k] ?? 0) - (c.off?.[k] ?? 0)), 0);
    return n <= 0 ? [] : [[k, n]];
  }));
}
/** Those, and pale after them what of her hand a landing counts as well (Hand-Me-Downs). */
const besides = (lies: Symbols, hand: Symbols): readonly Sign[] => [...KINDS.flatMap((k) => ((lies[k] ?? 0) === 0 ? [] : [{ k, n: lies[k]! }])), ...KINDS.flatMap((k) => ((hand[k] ?? 0) === 0 ? [] : [{ k, n: hand[k]!, held: true as const }]))];
/** Between the signs of what lies there loose: from row to row, and beside each other. */
const LOOSE_GAP = { row: 1, beside: 2 } as const;
/**
 * The signs of that, each with how many, as large as all of them stand inside the `room` px of their card that are seen.
 * Regression (a machine that plays act 1 at 1280x720, 2026-12-24): of six cards up the next one lay over the numbers, "×" and
 * no more, and the third kind stuck out at the card's foot.
 */
function looseLay(signs: readonly Sign[], room: number) {
  const w = room - EDGE;
  const rowsAt = (sign: number): number => {
    let rows = 1, x = 0;
    for (const { n } of signs) {
      const wide = signWide(n, sign);
      if (wide > w) return Infinity;
      if (x > 0 && x + LOOSE_GAP.beside + wide > w) (rows += 1), (x = 0);
      x += (x > 0 ? LOOSE_GAP.beside : 0) + wide;
    }
    return rows;
  };
  const fits = (sign: number): boolean => rowsAt(sign) * (sign + LOOSE_GAP.row) - LOOSE_GAP.row <= CARD.h - 4;
  let sign = signs.length > 2 ? 13 : 17;
  while (sign > LOOSE_LEAST && !fits(sign)) sign--;
  return { sign, fits: fits(sign) };
}
/** No sign there is smaller, in the card's own px. */
const LOOSE_LEAST = 11;
/** The least of that card that is seen, for all of it to be read. */
const looseNeeds = (signs: readonly Sign[]): number => {
  let room = GROUND.stone.least as number;
  while (room < CARD.w && !looseLay(signs, room).fits) room++;
  return room;
};
/** Those, as a card with no picture. */
function Loose(props: { readonly signs: readonly Sign[]; readonly room: number }) {
  const { signs } = props, { sign } = looseLay(signs, props.room), under = props.room === CARD.w ? 0 : EDGE;
  return (
    <span className="display" style={{ ...faceOf({ uid: -1, name: "", points: 0, plain: false, put: {} }), display: "flex", width: props.room + under, paddingRight: under, flexWrap: "wrap", alignContent: "center", alignItems: "center", justifyContent: "center", gap: `${LOOSE_GAP.row}px ${LOOSE_GAP.beside}px` }}>{signsOf(signs, sign, {})}</span>
  );
}

// ---- where they lie ----------------------------------------------------------------------------------------------------------

/** Each ground it lies on: how large a card is there and the least of it that is seen, in its own px, for its number to be read; how large the total, what of its length that keeps, the wax's height and how far its top is under the cards' feet, how large the figures of the sum over the total are, and how large the multiplier is there of its size on the stone; `air`: while it is dragged. */
const GROUND = {
  stone: { k: 1.6, least: 17, total: 60, keeps: 124, wax: { h: 13, down: 6, before: 10, after: 14 }, sum: 29, gold: 1 },
  lip: { k: 1.12, least: 20, total: 46, keeps: 94, wax: { h: 13, down: -7, before: 10, after: 14 }, sum: 21, gold: 0.72 },
  phone: { k: 0.95, least: 23, total: 38, keeps: 62, wax: { h: 8, down: 2, before: 6, after: 8 }, sum: 18, gold: 0.62 },
  air: { k: 1, least: 20, total: 44, keeps: 0, wax: { h: 0, down: 0, before: 0, after: 0 }, sum: 0, gold: 0 },
  airPhone: { k: 0.68, least: 24, total: 29, keeps: 0, wax: { h: 0, down: 0, before: 0, after: 0 }, sum: 0, gold: 0 },
} as const;
type Ground = keyof typeof GROUND;
/** Between two cards, and between the wheel of No Brakes and the first of them, that one in a card's own px. */
const GAP = 4, WHEEL_GAP = 4;

/** How far one card of `n` lies from the next in `long` px of a ground, less what the total `takes` of it, and what of each is seen, in its own px: beside each other, or laid over each other where they would not fit. */
function lieIn(n: number, long: number, on: Ground, takes = 0): { readonly step: number; readonly seen: number } {
  const { k } = GROUND[on], keeps = Math.max(GROUND[on].keeps, takes), w = CARD.w * k, step = n < 2 ? w + GAP : Math.min(w + GAP, (long - keeps - w) / (n - 1));
  return { step, seen: Math.min(CARD.w, step / k) };
}

/**
 * Where there are more of them than that holds, the first of them as one pile, so that what is seen adds up all the same;
 * what goes with what she looks at is not in it.
 */
function piled(cards: readonly LineChip[], long: number, on: Ground, takes = 0): { readonly pile: readonly LineChip[]; readonly rest: readonly LineChip[] } {
  const { k, least, keeps } = GROUND[on], holds = 1 + Math.max(1, Math.floor((long - Math.max(keeps, takes) - CARD.w * k) / (least * k)));
  const n = cards.length <= holds ? 0 : cards.length - holds + 1;
  return { pile: cards.slice(0, n), rest: cards.slice(n) };
}

/**
 * How a line lies in `long` px of a ground: what is loose on the bar first, seen as far as it takes to read it, then its cards.
 * `waits`: one more has its place at the end already. `at`: where its `i`th card lies, and `end` the place for the next.
 */
export function lineLies(loose: readonly Sign[], cards: readonly LineChip[], long: number, on: Ground, takes = 0, waits = false) {
  const held = loose.length > 0, needs = held ? looseNeeds(loose) : 0, aside = needs * GROUND[on].k;
  const { pile, rest } = piled(cards, long - aside, on, takes), n = (pile.length > 0 ? 1 : 0) + rest.length;
  const of = (m: number) => {
    const even = lieIn(held ? m + 1 : m, long, on, takes), alike = !held || even.seen >= needs, { step, seen } = alike ? even : lieIn(m, long - aside, on, takes);
    return { seen, loose: alike ? even.seen : needs, at: (i: number): number => (held ? (alike ? step : aside) : 0) + i * step };
  };
  const lay = of(waits ? n + 1 : n);
  return { pile, rest, n, seen: lay.seen, loose: { held, room: lay.loose }, at: lay.at, end: (waits ? lay : of(n + 1)).at(n) };
}
const added = (all: readonly Symbols[]): Symbols => Object.fromEntries(KINDS.flatMap((k) => { const n = all.reduce((m, x) => m + (x[k] ?? 0), 0); return n === 0 ? [] : [[k, n]]; }));
/** That pile as one card, its first on top. */
export function pileOf(cards: readonly LineChip[]): LineChip {
  const stay = cards.filter((c) => c.goes !== true), sums = stay.map(splitOf), line = sums.reduce((n, x) => n + x.line, 0), after = sums.reduce((n, x) => n + x.after, 0);
  return { uid: -1, name: `${stay.length} cards`, points: line + after, plain: true, into: line, put: added(stay.map((c) => c.put)), off: added(stay.map((c) => c.off ?? {})), art: cards[0]?.art ?? null };
}
const pileWords = (cards: readonly LineChip[]): TipWords => ({ title: `${cards.length} cards`, line: `${cards.map((c) => `${c.name} ${addsWords(c)}`).join(", ")}.` });

// ---- what it comes to -------------------------------------------------------------------------------------------------------

export const RUNS_UP: Takes = { roll: PACE.flip };
/** The multiplier is the new one so long after the points have begun to run up, ms at Normal: a card's piece goes into it meanwhile (`useGoesIn`). */
const TIMES: Takes = { after: 60 };

type Sum = { readonly points: N; readonly times: N; readonly plain: N; readonly total: N; readonly more: Numbers["line"]["more"] };
/** A sum with one number in it is that number: an Ollie on its own is 6, with nothing to work out. */
const oneNumber = (s: Sum): boolean => s.times === 1 && (s.points === 0 || s.plain === 0) && s.more !== UNSURE && s.more.length === 0;
const said = (n: N, sign = ""): string => `${sign}${n === UNSURE ? "?" : figure(n)}`;
/** The total grows with what it says, of its size on that ground: from a hundred on, and again from a thousand; past so many signs it keeps to the room it has. */
const GREAT = [[1000, 1.25], [100, 1.12]] as const, LONG = { signs: 5, k: 0.95 } as const;
const totalPx = (n: N, signs: number, ground: Ground): number => GROUND[ground].total * (n === UNSURE ? 1 : signs >= LONG.signs ? LONG.k : (GREAT.find(([from]) => n >= from)?.[1] ?? 1));

/** A size of figures as the player has it (TEXT in Settings). */
type Sized = (px: number) => number;
/** The total as it is written: its figures, how large they are, and how wide all of it is, in px of the page as drawn, with the star of the kinds that make it an Ultimate (`LineView.stars`). */
function totalOf(n: N, stars: readonly Kind[], ground: Ground, as: Sized) {
  const total = said(n), px = as(totalPx(n, total.length, ground));
  return { total, px, wide: total.length * 0.4 * px + (stars.length === 0 ? 0 : STAR.of * px + STAR.gap) };
}
/** The total she has, before the smaller one there would be: how large, of its figures, and the gap after it. */
const HAD = { of: 0.56, gap: 7 } as const;
/** It, where what she points at leaves her less; null where it doesn't, or nobody can know. */
const hadOf = (now: N, then: N): string | null => (now !== UNSURE && then !== UNSURE && then < now ? figure(now) : null);
/** The star before the total: how large, of its figures, and the gap after it. */
const STAR = { of: 0.46, gap: 7 } as const;

/** How large the multiplier is written on this ground, in px of the page as drawn. */
const platePx = (times: N, ground: Ground): number => timesPx(times === UNSURE ? 1 : times) * GROUND[ground].gold;
/**
 * How wide what stands over the total is, in px of the page as drawn: the sum. Its letters stand a little closer than a card's.
 * By thumb, 2026-12-27: a phone's line had ×1.25 alone over 12, and nobody could tell which of its cards that had multiplied.
 */
function sumWide(s: Sum, empty: boolean, ground: Ground, as: Sized): number {
  const g = GROUND[ground];
  if (g.gold === 0 || oneNumber(s) || (empty && s.times === 1)) return 0;
  const one = (x: string): number => 0.9 * wideOf(x) * as(g.sum), times = s.times === 1 ? [] : [0.92 * groundWide(said(s.times, "×")) * as(platePx(s.times, ground))];
  const more = s.more === UNSURE ? [] : s.more.flatMap((x) => (x === UNSURE ? [] : [one(`${x.sign}${figure(x.n)}`)]));
  const parts = [...(empty ? [] : [one(said(s.points))]), ...times, ...(s.plain === 0 ? [] : [one(said(s.plain, "+"))]), ...more];
  return parts.reduce((w, x) => w + x, Math.max(0, parts.length - 1) * SUM_GAP * as(g.sum));
}
/** What is between two parts of the sum, of its figures' size. */
const SUM_GAP = 0.24;

/**
 * The line's sum in words: what the tricks come to, times what, and what comes after. Regression (played by hand, 2026-12-28):
 * one trick of 11 stood there, and "22 from your tricks", since 11 lay on the line before it.
 */
export function sumSaid(v: Pick<LineView, "cards" | "times" | "points">, t: Tally): string {
  const { points, times, plain } = sumOf(v), none = ofNoCard(v);
  const tricks = [...(points > none || none === 0 ? [`${figure(points - none)} from your tricks`] : []), ...(none > 0 ? [`${figure(none)} that came without a card`] : [])].join(" and ");
  const from = [...(points > 0 || plain === 0 ? [`${tricks}${times === 1 ? "" : `, times ${figure(times)}`}`] : []), ...(plain > 0 ? [`${figure(plain)} from your plain cards`] : [])].join(", and ");
  return `${from}${t.more.map((x) => `, ${x.words}`).join("")}. Nothing hits until you land it.`;
}

/** Something with words of its own on the line; on a phone the whole of the line has them (`off`). */
function Told(props: { readonly words: TipWords; readonly off: boolean; readonly children: ReactNode; readonly style?: CSSProperties; readonly attrs?: object }) {
  const tip = useTip(props.words, { focusable: false, page: "t:bar" });
  return <span {...(props.off ? {} : tip)} {...props.attrs} style={props.style}>{props.children}</span>;
}

/** What it comes to is a thing of the game's, with a page of its own in the wiki. */
function TotalTold(props: { readonly words: TipWords; readonly children: ReactNode }) {
  const { tip, attrs } = useTermTip(TERM.line, () => props.words);
  return <span {...tip} {...attrs}>{props.children}</span>;
}

/** A piece on its way into the multiplier. */
type GoesIn = { readonly adds: number; readonly four: readonly Kind[] };
/** The multiplier takes a piece as it grows: the piece goes into it from where it stood while she looked at the card, and the harder it is hit the more that brings. With motion off it is there. */
function useGoesIn(v: Pick<LineView, "times" | "stars">, plate: RefObject<HTMLSpanElement | null>): { readonly piece: GoesIn | null; readonly gone: () => void } {
  const had = useRef({ n: v.times.n, stars: v.stars }), [piece, setPiece] = useState<GoesIn | null>(null);
  useLayoutEffect(() => {
    const was = had.current, adds = growsBy(was.n, v.times.n), k = pageRate();
    had.current = { n: v.times.n, stars: v.stars };
    if (adds <= 0 || k === 0) return setPiece(null);
    setPiece({ adds, four: v.stars.filter((x) => !was.stars.includes(x)) });
    plate.current?.animate([{ scale: 1 }, { scale: 1.15 + Math.min(0.75, adds * 0.26), offset: 0.02 }, { scale: 1 }], { duration: PACE.flip * k, delay: PACE.short * 0.7 * k, easing: CURVE.fall });
  }, [v.times.n]);
  return { piece, gone: () => setPiece(null) };
}
/** It swells up and off the total under it, which runs up to its new number just then (film, 2027-01-02: it stood on that for ten pictures). */
const SWELLS_UP: CSSProperties = { transformOrigin: "50% 100%" };
const PIECE_FRAMES = `@keyframes skate-piece-comes { from { transform: translateY(-0.5em) scale(1.3); opacity: 0.2 } }
@keyframes skate-piece-goes { to { transform: translateY(100%) scale(0.6); opacity: 0.35 } }`;

/** On a multiplier that is as high as it goes: a lid that says so. Regression (played by thumb, 2026-12-28): the part that holds it down stood on it as a small round picture, and nothing said what that was. */
const Lid = (props: { readonly px: number | string }) => (
  <span aria-hidden="true" data-stops="" style={{ position: "absolute", left: 0, right: 0, top: 0, fontSize: typeof props.px === "number" ? u(props.px) : props.px, height: "0.13em", borderRadius: "0.12em 0.12em 0 0", background: WORSE_INK }}>
    <span className="display" style={{ position: "absolute", left: "50%", bottom: 0, translate: "-50% 0", padding: `0 ${u(4)}`, borderRadius: "3px 3px 0 0", background: WORSE_INK, color: "var(--game-ink)", textShadow: "none", fontSize: `max(${u(12)}, 0.34em)`, lineHeight: 1.05, letterSpacing: "0.04em" }}>MAX</span>
  </span>
);

/** What it comes to, at its end: the sum over it with the multiplier in its gold, and before it the star of an Ultimate. A card looked at has its piece at the multiplier's edge. */
function Comes(props: { readonly line: LineView; readonly tally: Tally; readonly then: Numbers["line"] | null; readonly ground: Ground; readonly empty: boolean; readonly stars: readonly Kind[]; readonly plate: RefObject<HTMLSpanElement | null> }) {
  const { line: v, tally, then, ground, empty, stars, plate } = props, g = GROUND[ground], phone = ground === "phone", would = then !== null, as = useTextPx();
  const is: Sum = { ...sumOf(v), ...tally }, s: Sum = then ?? is, changes = would && s.total !== is.total;
  // A number that is hers now runs up to the next one, and one she only looks at is there and gone again.
  const key = would ? "would" : "now", at = (n: N, field: string): Readonly<Record<string, string>> => (!would && n !== UNSURE && wholeFigure(n) ? { "data-value-of": field } : {});
  const goes = useGoesIn(v, plate), brings: GoesIn | null = would && s.times !== UNSURE && is.times !== UNSURE ? { adds: growsBy(is.times, s.times), four: stars.filter((k) => !v.stars.includes(k)) } : goes.piece;
  const off = !would || brings === null || brings.adds >= 0 || KINDS.some((k) => then.bar[k] === UNSURE) ? [] : KINDS.flatMap((k) => Array.from({ length: Math.max(0, v.bar[k] - (then.bar[k] as number)) }, () => k));
  const had = would ? hadOf(is.total, s.total) : null, stop = then === null ? stopOf(v.times.parts) : then.parts === UNSURE ? undefined : stopOf(then.parts);
  const { total, px } = totalOf(s.total, stars, ground, as), alone = oneNumber(s), more = s.more === UNSURE ? [] : s.more.filter((x): x is Extra => x !== UNSURE);
  return (
    <span className="display" style={{ position: "absolute", right: 0, bottom: 0, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: u(ground === "stone" ? 7 : 4), whiteSpace: "nowrap", color: "var(--game-bone)", textShadow: `0 ${u(2)} ${u(2)} rgba(9,11,16,.9)`, letterSpacing: 0 }}>
      {g.gold > 0 && !alone && !(empty && s.times === 1) && (
        <span data-line-sum="" data-tip-clear="others" style={{ display: "flex", alignItems: "center", gap: `${SUM_GAP}em`, fontSize: u(as(g.sum)), lineHeight: 0.86 }}>
          {!empty && <span style={{ color: "var(--game-spin)" }}><Taking key={`points:${key}`} now={said(s.points)} takes={RUNS_UP} attrs={at(s.points, VALUE.line)} /></span>}
          {s.times !== 1 && (
            <Told off={phone} words={{ title: `×${figure(v.times.n)}`, line: `${partsSaid(v.times.parts)}.${stopWords(v)} Your tricks' points are multiplied by it when you land.` }} attrs={{ role: "img", "aria-label": `times ${figure(v.times.n)}: ${partsSaid(v.times.parts)}` }} style={{ position: "relative", display: "inline-flex" }}>
              <TimesPlate plate={plate} px={as(platePx(s.times, ground))} style={SWELLS_UP} says={<Taking key={`times:${key}`} now={said(s.times, "×")} takes={TIMES} attrs={{ "data-line-times": said(s.times) }} />} />
              {stop !== undefined && <Lid px={as(platePx(s.times, ground))} />}
              {brings !== null && brings.adds !== 0 && (
                <PieceMark key={would ? `would:${brings.adds}` : "goes"} adds={brings.adds} four={brings.four} off={off} px={as(piecePx(brings.adds) * g.gold)} attrs={{ "aria-hidden": true, [would ? "data-docks" : "data-goes-in"]: brings.adds, ...(would ? { "data-tip-clear": "" } : { onAnimationEnd: goes.gone }) }} style={{ position: "absolute", right: u(-4 * g.gold), bottom: "calc(100% + 0.08em)", pointerEvents: "none", animation: would ? "skate-piece-comes var(--short) var(--ride-ease)" : "skate-piece-goes var(--short) var(--fall-ease) forwards" }} />
              )}
            </Told>
          )}
          <style>{PIECE_FRAMES}</style>
          {s.plain !== 0 && <Taking key={`plain:${key}`} now={said(s.plain, "+")} takes={RUNS_UP} attrs={at(s.plain, VALUE.linePlain)} />}
          {more.map((x, i) => <span key={i} data-line-more={x.words} style={x.sign === "×" ? { color: "var(--game-spin)" } : {}}>{x.sign}{figure(x.n)}</span>)}
        </span>
      )}
      {!empty && (
        <span data-line-total={total} {...(would ? { "data-would": total } : {})} style={{ display: "flex", alignItems: "center", fontSize: u(px), lineHeight: 0.86, marginBottom: "-0.07em" }}>
          {had !== null && <span data-total-had={had} style={{ fontSize: `${HAD.of}em`, marginRight: u(HAD.gap), opacity: 0.8, textDecoration: "line-through", textDecorationColor: WORSE_INK, textDecorationThickness: u(3) }}>{had}</span>}
          {stars.length > 0 && <span data-ultimate-sign={stars.join(" ")} style={{ display: "inline-flex", fontSize: `${STAR.of}em`, marginRight: u(STAR.gap) }}><Glyph name="ultimate" style={{ width: "1em", height: "1em" }} /></span>}
          <span style={changes ? BECOMES : {}}>
            <Taking key={key} now={total} takes={RUNS_UP} attrs={alone && s.points === s.total ? at(s.points, VALUE.line) : alone && s.plain === s.total ? at(s.plain, VALUE.linePlain) : {}} />
          </span>
        </span>
      )}
    </span>
  );
}
/** Under a number that is not so yet. */
export const BECOMES: CSSProperties = { background: `linear-gradient(currentColor, currentColor) 0 100% / 100% ${u(3)} no-repeat`, paddingBottom: u(3), marginBottom: u(-3) };

/** A line gives a little under each card that comes onto it, and more the more that brings to the multiplier. */
function useKnock(cards: number, times: number): RefObject<HTMLDivElement | null> {
  const row = useRef<HTMLDivElement>(null);
  const had = useRef({ cards, times });
  useLayoutEffect(() => {
    const more = cards > had.current.cards, by = times - had.current.times;
    had.current = { cards, times };
    const k = pageRate();
    if (more && k > 0) row.current?.animate([{ translate: `0 ${3 + Math.max(0, Math.min(5, by * 2 - 1))}px` }, { translate: "0 0" }], { duration: PACE.knock * k });
  }, [cards]);
  return row;
}

/** What each trick of the line brought to the multiplier, over it, and before the first what that stood at: for as long as she asks what the multiplier is. All of one size, as large as the narrowest place holds, so that they read as one row. */
function Brought(props: { readonly from: number; readonly cards: readonly (Piece | undefined)[]; readonly at: (i: number) => number; readonly wide: (i: number) => number; readonly high: number; readonly most: number }) {
  // A long line's cards leave so little of themselves that the numbers alone have to do.
  const holds = (bare: boolean): number => Math.min(props.most, ...props.cards.flatMap((c, i) => (c === undefined ? [] : [(props.wide(i) - 1) / pieceBox(c.adds, [], bare).w])));
  const bare = holds(false) < props.most * 0.7, px = holds(bare), says = `×${figure(props.from)}`, first = Math.max(px, 15);
  const stands = (x: number): CSSProperties => ({ position: "absolute", left: 0, bottom: u(props.high + 4), transform: `translateX(${u(x)})`, zIndex: 60, pointerEvents: "none" });
  return (
    <span aria-hidden="true" data-brought="">
      <style>{COIN_WAITS}</style>
      <TimesPlate says={says} px={first} attrs={{ "data-brought-from": props.from }} style={stands(-groundWide(says) * first - 4)} />
      {props.cards.map((c, i) => c !== undefined && <PieceMark key={i} adds={c.adds} bare={bare} px={px} attrs={{ "data-brought-by": c.adds, "data-tip-clear": "" }} style={stands(props.at(i) + (props.wide(i) - pieceBox(c.adds, [], bare).w * px) / 2)} />)}
    </span>
  );
}
/** Her coin lies on the iron just there, and has nothing to do with it. */
const COIN_WAITS = `:root:has([data-brought]) [data-region="kerb"] [data-region="run-bar"] { opacity: 0 }`;
/** The pieces of several cards as one. */
const together = (cards: readonly LineChip[]): Piece | undefined => {
  const adds = Number(cards.reduce((n, c) => n + (c.brings?.adds ?? 0), 0).toFixed(2));
  return adds === 0 ? undefined : { adds, why: andList(cards.flatMap((c) => (c.brings === undefined ? [] : [`${pieceSays(c.brings.adds)} by ${c.name}`]))) };
};

/** Why a line that looks like her longest isn't; nothing where it is, or doesn't look it. */
const stayedWords = (n: number): string => (n === 0 ? "" : ` It isn't your longest line: the ${n === 1 ? "trick" : `${numberWord(n)} tricks`} that stayed from your last landing ${n === 1 ? "doesn't" : "don't"} count.`);
/** What stops the multiplier, once it does. */
const stopOf = (parts: LineView["times"]["parts"]) => parts.find((p) => p.what === "most");
/** That it goes no higher, by which part of hers, and what lifts that. Regression (played by thumb, 2026-12-28): it stood at ×6 through three more tricks, and only the last words behind MORE said that there is a most. */
const stopWords = (v: Pick<LineView, "times">): string => ((p) => (p === undefined ? "" : ` The multiplier goes no higher than ×${figure(p.n)}${p.from?.[0] === undefined ? "" : ` with ${p.from[0].name}: each ride on this line lifts that by ${lineTuning(game).parts.timesRide}`}.`))(stopOf(v.times.parts));
/** What the line comes to, in two sentences: what is said of its total. */
export const totalWords = (v: LineView, tally: Tally): TipWords => ({ title: `Your line: ${whole(tally.total)}`, line: `${sumSaid(v, tally)}${stopWords(v)}${stayedWords(v.stayed)}${ultimateWords(v.stars)}` });
/** The line in words, for whoever hears the page, and for a finger that has read the total's and asks for more: what it comes to, what is in it and what can be done with it. `coin`: what landing it gives her for being her longest. */
export function lineWords(v: LineView, cards: readonly LineChip[], tally: Tally, lands: boolean, each: boolean, coin = 0): TipWords {
  if (v.cards.length === 0) return { title: "Your line", line: `${v.points.tricks > 0 ? `${figure(v.points.tricks)} ${v.points.tricks === 1 ? "point is" : "points are"} on it already${v.points.from === undefined ? "" : `, left by ${andList(v.points.from)}`}. ` : ""}Every card you play goes in here. Nothing hits until you land it.` };
  const how = `${lands ? "Drag it onto the one you want to hit to land it there, or ride on." : "Ride on to end your turn."}${ultimateWords(v.stars)}`;
  const named = !each ? "" : ` In it: ${cards.filter((c) => c.comes !== true).map((c) => `${c.name} ${addsWords(c)}${c.stale === undefined ? "" : " (stale)"}${KINDS.some((k) => (c.off?.[k] ?? 0) > 0) ? ` (${kindsSaid(c.off!, "the")} came off your line as you rode on)` : ""}${c.framed === undefined ? "" : ` (${c.framed} has it in a frame: it counts only if you land there)`}`).join(", ")}.`;
  const loses = cards.find((c) => c.loses !== undefined)?.loses?.says;
  return { title: `Your line: ${whole(tally.total)}`, line: `${sumSaid(v, tally)}${stopWords(v)}${coin === 0 ? "" : ` It is your longest line yet: landing it gives you ${coin} coin.`}${stayedWords(v.stayed)}${each && v.times.n !== 1 ? ` The ×${figure(v.times.n)} is ${partsSaid(v.times.parts)}.` : ""}${named}${!each || loses === undefined ? "" : ` ${loses}`}${!each || v.counter === null ? "" : ` ${v.counter}.`} ${how}` };
}

/** Dark under what lies on the stone. */
const LIES = "0 3px 2px rgba(9,11,16,.6)";

/**
 * Her line. A press on it and a drag onto a foe lands it there (the foe's `data-drop`); a drop anywhere else springs back.
 * With nothing open to land it on, it is not lifted. `cards`: as she looks at a card, with that card on it.
 */
export function Line(props: { readonly line: LineView; readonly lies: FightLayout["line"]; readonly phone?: boolean; /** On a phone, the card of her hand that is up. */ readonly up?: Rect | null; readonly cards: readonly LineChip[]; /** The turn's first trick, where the long hand has it (mark-hangs.tsx): it lies before the others, on no bar and in no sum. */ readonly his?: LineChip | null; readonly turn: LineTurn | null; readonly dealt: boolean; readonly land: (key: ActionKey) => void; readonly blocked: () => boolean; /** The landing under way, by which her wheel stands and goes on (brakes.tsx). */ readonly counted: Parameters<typeof WheelInLine>[0]["counted"]; /** What it would be with what she looks at. */ readonly then?: Numbers["line"] | null; readonly gets?: Gets | null; /** The card of her hand she looks at, by its uid: where it lies in the line already, it comes up there. */ readonly same?: number | null; /** The foe she points at. */ readonly on?: number | null; /** A px of the page as drawn. */ readonly k: number; /** The card held goes on it: how its place at the end is marked (takes.tsx). */ readonly takes?: Taken | null }) {
  const { line: v, lies, cards, turn, k, phone = false } = props, then = props.dealt ? (props.then ?? null) : null, gets = props.gets ?? null;
  const ground: Ground = phone ? "phone" : lies.on, g = GROUND[ground], as = useTextPx();
  // The wheel that never stopped lies before its first card, as high as one, and keeps its place however close they lie.
  const wheel = CARD.h * g.k, his = props.his ?? null, round = v.wheel === null ? 0 : wheel + WHEEL_GAP * g.k, from = round + (his === null ? 0 : (CARD.w + 2 * WHEEL_GAP) * g.k), long = lies.w / k - from;
  const ends = landings(turn), tally = tallyOf(v, props.on ?? null), bar = then?.bar ?? v.bar, stars = then === null ? v.stars : starsIn(then);
  const loose = looseOn(KINDS.some((x) => bar[x] === UNSURE) ? v.bar : (bar as Bar), cards);
  // What is in her hand as she looks at a card is what would be left there; where that can't be known, what is there now.
  const hand: Symbols = ((x) => (x === null ? {} : KINDS.some((k) => x[k] === UNSURE) ? (v.inHand ?? {}) : (x as Bar)))(then === null ? v.inHand : then.inHand), lying = besides(loose, hand), held = lying.some((x) => x.held === true);
  // A card on its way there has its place at the end, where nothing of it is seen yet.
  const waits = gets !== null && gets.open && !cards.some((c) => c.uid === gets.uid), bare = then === null && v.cards.length === 0;
  // The cards end before the total and before the sum that stands over it: on a phone that is on the iron, over them too.
  // Regression (played by thumb, 2026-12-28): ×13.25 took all the room of a line of six, and what was left of it lay on her Block.
  const comesTo = totalOf(then?.total ?? tally.total, stars, ground, as), had = then === null ? null : hadOf(tally.total, then.total);
  const totals = comesTo.wide + (had === null ? 0 : had.length * 0.4 * HAD.of * comesTo.px + HAD.gap), sums = Math.max(totals, sumWide(then ?? { ...sumOf(v), ...tally }, bare, ground, as));
  // What lies on it goes up with the total: under a card that is up at the row's left end the first tricks were not to be seen (a stranger on a phone, 2027-01-01).
  const rises = bare || cards.length === 0 ? 0 : onItsHead(props.up ?? null, { x: lies.x, w: (from + Math.min(cards.length * (CARD.w * g.k + GAP), long - Math.max(totals, sums))) * k, foot: lies.y + lies.h });
  // Up there it lies beside the sum, and not beside the total under that.
  const takes = (phone && rises === 0 ? totals : sums) + 12;
  const hop = onItsHead(props.up ?? null, { x: lies.x + lies.w - sums * k, w: sums * k, foot: lies.y + lies.h });
  const lay = lineLies(lying, cards, long, ground, takes, waits), { pile, rest, n } = lay, piles = pile.length > 0 ? 1 : 0;
  const terms = useTerms(), best = turn?.ends.find((e) => e.longest !== undefined)?.longest, words = lineWords(v, cards, tally, ends.size > 0, phone, best === undefined ? 0 : (handAt(lineTuning(game), best)?.coin ?? 0)), paged = terms?.byId.has(TERM.line) === true;
  // A finger that holds it reads what the desk's total says, and the rest of it behind MORE. Regression (2026-12-24): all of
  // it at once was a slip 288 high on a page 390 high, over the first foe, his LAND and two cards.
  const all = (): void => void (row.current !== null && tips.show(tips.id(), words, row.current, true, undefined, { by: "touch", ...(paged ? { page: termPage(TERM.line) } : {}) }));
  const tip = useTip(phone && v.cards.length > 0 ? { ...totalWords(v, tally), more: { label: "More", go: all } } : { ...words, ...(paged ? { more: { label: "More", go: () => openWiki(termPage(TERM.line)) } } : {}) }, paged ? { page: termPage(TERM.line) } : {});
  const air = inAir(v, cards, null, phone, k, as);
  const lift = (e: ReactPointerEvent<HTMLDivElement>) => {
    tip.onPointerDown(e);
    if (ends.size === 0) return;
    startDrag({
      uid: LINE_UID,
      from: ZONE.line,
      event: e.nativeEvent,
      card: takenAs(e.nativeEvent, air),
      blocked: props.blocked,
      takes: (target) => landingAt(ends, target) !== undefined,
      onDrop: (_uid, target) => {
        const end = landingAt(ends, target);
        if (end === undefined) return "none";
        props.land(end.key);
        return "taken";
      },
    });
  };
  const lifted = useSyncExternalStore(drags.subscribe, lineInTheAir, lineInTheAir);
  const row = useKnock(v.cards.length, v.times.n), plate = useRef<HTMLSpanElement>(null), wax = useThing("wax"), below = Math.max(0, g.wax.down + g.wax.h);
  /** The place so many px from the left. */
  const place = (x: number): CSSProperties => ({ position: "absolute", left: 0, bottom: u(below), width: u(CARD.w * g.k), height: u(CARD.h * g.k), transform: `translateX(${u(from + x)})`, transition: "transform var(--short) var(--ride-ease)" });
  const drawn: CSSProperties = { position: "absolute", left: 0, top: 0, width: CARD.w, height: CARD.h, transform: `scale(${g.k * k})`, transformOrigin: "0 0", borderRadius: 3, boxShadow: LIES };
  /** The place the next one flies to: past the last, or where it lies already as she looks at it. */
  const there = cards.some((c) => c.uid === gets?.uid && c.comes === true), end = there ? lay.at(n - 1) : lay.end;
  const asks = (): boolean => ((el) => el !== undefined && (el === row.current || el.contains(plate.current)) && plate.current !== null)(tips.get()?.el);
  const asked = useSyncExternalStore(tips.subscribe, asks, asks);
  const last = n - 1, empty = then === null ? v.cards.length === 0 && tally.total === 0 : then.cards !== UNSURE && then.cards.length === 0 && then.total === 0;
  return (
    <>
      {/* It is the kerb's: it stays while a landing takes the line off it. */}
      <span aria-hidden="true" data-wax="" style={{ position: "absolute", left: lies.x - g.wax.before * k, width: u(from + long + g.wax.after), top: lies.y + lies.h + g.wax.down * k, height: u(g.wax.h), background: `${wax} 0 50% / 100% 100% no-repeat`, pointerEvents: "none" }} />
      <div
        {...tip}
        ref={row}
        onPointerDown={lift}
        data-goes=""
        data-zone={ZONE.line}
        data-control={CONTROL.line}
        data-lies={ground}
        data-line-cards={v.cards.length}
        data-tip-clear="others"
        role="group"
        aria-label={words.title}
        style={{ ...at({ x: lies.x, y: lies.y, w: lies.w, h: lies.h + below * k }), zIndex: "var(--z-live)", cursor: ends.size > 0 ? "grab" : "default", touchAction: "none", userSelect: "none", willChange: "transform" }}
      >
        <span data-line-tricks="" style={{ position: "absolute", inset: 0, translate: hopped(rises), ...(lifted ? LIFTED : LIES_THERE) }}>
          {lay.loose.held && (
            <Told off={phone} words={{ title: "In your line, on no card", line: [...(Object.keys(loose).length === 0 ? [] : [`${capitalize(kindsSaid(loose, "a"))} with no card in your line. ${Object.values(loose).reduce((a, b) => a + (b ?? 0), 0) === 1 ? "It counts" : "They count"} for the multiplier.`]), ...(held ? [`${PARTS.hand_me_downs.name}: ${kindsSaid(hand, "a")} in your hand, counted as you land.`] : [])].join(" ") }} attrs={{ "data-loose": "" }} style={place(0)}>
              <span style={drawn}><Loose signs={lying} room={n === 0 ? CARD.w : lay.loose.room} /></span>
            </Told>
          )}
          {his !== null && <CardOn card={his} words={{ title: his.name, line: HIS_WORDS }} phone={phone} up={false} style={{ ...place(round - from), opacity: his.lit === true ? 1 : 0.62, zIndex: 0 }} drawn={drawn} room={CARD.w} stays={false} />}
          {piles === 1 && <CardOn card={pileOf(pile)} words={pileWords(pile)} phone={phone} up={pile.some((c) => c.uid === props.same)} style={{ ...place(lay.at(0)), zIndex: 1 }} drawn={drawn} room={lay.seen} stays={props.on != null} />}
          {rest.map((c, i) => (
            <CardOn key={`${c.uid}:${cards.slice(0, pile.length + i).filter((x) => x.uid === c.uid).length}`} card={c.comes === true && props.takes?.over === true ? { ...c, lies: true } : c} words={chipWords(c)} phone={phone} up={c.uid === props.same && c.comes !== true} style={{ ...place(lay.at(piles + i)), zIndex: i + 2 }} drawn={drawn} room={piles + i === last ? CARD.w : lay.seen} stays={props.on != null} />
          ))}
          {/* What the multiplier is made of, while she asks: at the multiplier, or by a finger or the keys on the line. */}
          {asked && then === null && v.cards.length > 0 && v.times.n !== 1 && (
            <Brought from={broughtBy(v.times).from} cards={[...(piles === 1 ? [together(pile)] : []), ...rest.map((c) => c.brings)]} at={(i) => from + lay.at(i)} wide={(i) => (i === last ? CARD.w : lay.seen) * g.k} high={CARD.h * g.k + below} most={phone ? 15 : 24} />
          )}
          {/* Where it goes home to, let go where nothing takes it. */}
          <span aria-hidden="true" data-card-uid={LINE_UID} data-card-zone={ZONE.line} style={{ position: "absolute", left: 0, bottom: u(below), width: air.w, height: air.h, pointerEvents: "none" }} />
          {/* Where the next one flies to. */}
          {gets !== null && <span aria-hidden="true" data-card-uid={gets.uid} data-card-zone={ZONE.line} style={{ ...place(end), transition: "none", pointerEvents: "none" }} />}
          {gets !== null && props.takes != null && <TakesSlot place={ZONE.line} takes={props.takes} phone={phone} style={{ ...place(end), transition: "none", zIndex: n + 2 }} />}
        </span>
        {props.dealt && (
          <span {...{ [ON_HEAD]: hop }} style={{ position: "absolute", right: 0, bottom: u(below), width: 0, height: 0, translate: hopped(hop), ...(lifted ? LIFTED : LIES_THERE), zIndex: 40 }}>
            {phone ? <Comes line={v} tally={tally} then={then} ground={ground} empty={empty} stars={stars} plate={plate} /> : (
              <TotalTold words={totalWords(v, tally)}>
                <Comes line={v} tally={tally} then={then} ground={ground} empty={empty} stars={stars} plate={plate} />
              </TotalTold>
            )}
          </span>
        )}
      </div>
      {/* The kerb's too: it stays while a landing takes the line off it, for it stands still before the sum. Over the box her cards lie in, which reaches to the left end: pointed at or tapped, it says its own words and not the line's. */}
      {v.wheel !== null && <WheelInLine wheel={v.wheel} size={wheel} counted={props.counted} style={{ position: "absolute", left: lies.x, top: lies.y + lies.h - wheel * k, zIndex: "var(--z-live)" }} />}
    </>
  );
}

/** What is said of the trick the long hand has. */
const HIS_WORDS = "He has it. Ride on, and it's back in your line, and counts twice. Land, and he keeps the card for this fight.";
/** What of it is seen on the stone while it is in the air, and when it has come back. */
const LIFTED: CSSProperties = { opacity: 0.25 }, LIES_THERE: CSSProperties = { transition: `opacity var(--short) var(--ride-ease), ${GOES_UP}` };
/** How long it is in the air at the most, in px of the page as drawn, and between its last card and its total. */
const HELD = { air: { long: 270, gap: 12 }, airPhone: { long: 170, gap: 7 } } as const;

/** What of it is in the air, and how large, in design px (`k`: a px of the page as drawn); its total is the one `foe` would take. */
function inAir(v: LineView, cards: readonly LineChip[], foe: number | null, phone: boolean, k: number, as: Sized) {
  const ground = phone ? "airPhone" : "air", card = GROUND[ground].k, z = HELD[ground];
  const sum = totalOf(tallyOf(v, foe).total, v.stars, ground, as), takes = sum.wide + z.gap;
  const { pile, rest } = piled(cards, z.long, ground, takes), all = [...(pile.length > 0 ? [pileOf(pile)] : []), ...rest], { step, seen } = lieIn(all.length, z.long, ground, takes);
  return { all, seen, step: step * k, card: card * k, sum, w: ((all.length - 1) * step + CARD.w * card + takes) * k, h: CARD.h * card * k };
}

/**
 * The line while it is dragged (the owner's letter, 2026-12-24, point 7: the tricks and the total, no capsule), small, about
 * the middle that says whom it is over. Over any of them it slides along the iron under their feet, and over one she can land
 * on it lies there in the middle of his part, so it is never on a body or a sign; its total is the one he would take, in the
 * multiplier's gold where that lands more than another would (`strong`, takes.tsx). Let go where nothing takes it, it goes
 * home from where it was seen last.
 */
export function LineHeld(props: { readonly line: LineView; readonly cards: () => readonly LineChip[]; readonly l: Pick<FightLayout, "foes" | "kerb" | "u">; readonly wide: number; readonly phone?: boolean; readonly strong: boolean }) {
  const s = useSyncExternalStore(drags.subscribe, heldLine, heldLine), back = useSyncExternalStore(drags.subscribe, lineGoesHome, lineGoesHome);
  const seen = useRef<Point>(null), as = useTextPx();
  if (s === null && back === null) return null;
  const { line: v, l } = props, k = l.u;
  const foe = s === null || s.over === null ? null : foeOfFigure(s.over as FigureId), his = l.foes.find((f) => f.uid === foe)?.plate;
  const air = inAir(v, props.cards(), foe, props.phone === true, k, as), { all, sum, w, h } = air;
  const tricks = (
    <>
      {all.map((c, i) => (
        <span key={i} style={{ position: "absolute", left: 0, top: 0, width: CARD.w, height: CARD.h, transformOrigin: "0 0", transform: `translateX(${i * air.step}px) scale(${air.card})`, borderRadius: 3, boxShadow: LIES }}>
          <Stuck card={c} room={i === all.length - 1 ? CARD.w : air.seen} />
        </span>
      ))}
      <span data-held-total={sum.total} style={{ position: "absolute", right: 0, top: 0, bottom: 0, display: "flex", alignItems: "center", fontSize: sum.px * k, lineHeight: 1, color: props.strong ? "var(--game-spin)" : "var(--game-bone)", textShadow: "0 2px 3px var(--ink), 0 0 6px var(--ink)" }}>
        {v.stars.length > 0 && <Glyph name="ultimate" style={{ width: "1em", height: "1em", fontSize: `${STAR.of}em`, marginRight: STAR.gap * k }} />}
        {sum.total}
      </span>
    </>
  );
  if (s === null) {
    const { home } = back!, from = { ...back!, x: seen.current?.x ?? back!.x, y: seen.current?.y ?? back!.y, w, h };
    return home === null ? null : <div key={back!.id} data-drag-back={LINE_UID} className="display" aria-hidden="true" style={{ position: "absolute", left: from.x, top: from.y, width: w, height: h, zIndex: "var(--z-flight)", pointerEvents: "none", ...homeward(from, home) }}>{tricks}</div>;
  }
  const mid = middleOf(heldAt(s)), theirs = Math.min(...l.foes.map((f) => Math.min(f.plate.x, f.feet.x - f.height / 2))), rides = his !== undefined || mid.x + w / 2 > theirs;
  const x = Math.max(4, Math.min(props.wide - w - 4, (his === undefined ? mid.x : his.x + his.w / 2) - w / 2)), y = rides ? l.kerb.y + (l.kerb.iron - h) / 2 : Math.max(6, mid.y - h / 2);
  const slides = "translate var(--short) var(--ride-ease)";
  seen.current = { x, y };
  return (
    <div data-drag-ghost={LINE_UID} data-drag-over={s.over ?? undefined} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, zIndex: "var(--z-flight)", pointerEvents: "none", willChange: "translate", translate: `${x}px 0`, transition: his === undefined ? "none" : slides }}>
      <span className="display" style={{ position: "absolute", left: 0, top: 0, width: w, height: h, translate: `0 ${y}px`, transition: rides ? slides : "none", ...(rides ? {} : { rotate: "-3deg" }) }}>{tricks}</span>
    </div>
  );
}
/** The drag of the line under way, if that is what is dragged; and its way home. */
const heldLine = (): DragState | null => { const d = drags.get(); return d?.from === ZONE.line ? d : null; };
const lineGoesHome = (): DragBack | null => { const b = drags.getBack(); return b?.from === ZONE.line ? b : null; };

/** One card on it, with its words. */
/** Round one that the card she looks at does something with: the multiplier's gold. On a phone that alone tells it: raised, one lay over her coin (by thumb, 2026-12-28). */
const LIT: CSSProperties = { boxShadow: "0 0 0 2px var(--game-spin), 0 0 9px 2px var(--game-spin)" };
function CardOn(props: { readonly card: LineChip; readonly words: TipWords; readonly phone: boolean; readonly up: boolean; readonly room: number; readonly stays: boolean; readonly style: CSSProperties; readonly drawn: CSSProperties }) {
  const { card: t, up } = props;
  return (
    <Told off={props.phone} words={props.words} attrs={{ role: "img", "aria-label": `${t.name}: ${addsWords(t)}`, "data-stuck": t.uid, ...(t.stale === undefined ? {} : { "data-worn": String(t.stale) }), ...(up ? { "data-same": "" } : {}), ...(t.comes === true ? { "data-comes": "" } : {}), ...(t.lit === true ? { "data-lit": "" } : {}) }} style={props.style}>
      <span style={{ ...props.drawn, transition: "translate var(--short) var(--ride-ease)", ...(up || (t.lit === true && !props.phone) ? { translate: `0 ${u(-8)}` } : {}), ...(t.lit === true ? LIT : {}) }}><Stuck card={t} room={props.room} stays={props.stays} /></span>
    </Told>
  );
}
