// The line and its ends (T7 r1, the fight unit, 2026-12-14; brought to the T4 r4 rules by unit client, 2026-12-20;
// shape.tsx `End`, `LineTurn`). The mechanic page's sections 2.1 to 2.6:
//
// - `Line`, under Scuff's plate, in two rows. Its top row: a chip for each card in the line (its kind's symbol and its points), the line's points, the bar of
//   four kinds (each kind's symbol and count, the lead ringed), Grip beside it (LN600), the closing-in hit, what Dead Hang
//   holds and the sand. Over it, the counter (2.6, LN615): "Land 2 more grinds to clear the debt", and what a debt
//   asks whose Bailiff is not on the stage (asks.tsx). It is the zone a trick flies to (`data-zone="line"`) and the control a landing's
//   drag starts on (`data-control="line"`): dragged onto a foe, it lands there, and while it is held every foe it can land
//   on is ringed (LN503).
// - `LandMark`, under a foe's health: the button that lands the line on it, with what it deals there and what that leaves the
//   foe at, the word Ultimate on it when it lands four of a kind (LN509); lit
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
import { Fragment, useContext, useId, useLayoutEffect, useRef } from "react";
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
import { TAKES_CLICKS, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { termPage, useTerms } from "../../../packages/shell/src/wiki/terms.ts";
import { drags } from "../../../packages/shell/src/ui/drag.ts";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { part } from "../content/keys.ts";
import { story } from "../bible/story.ts";
import { staleLine } from "../mechanics/line/stale.ts";
import { GOD_TRICK_NAME, KIND_WORD } from "../mechanics/line/words.ts";
import type { Lot, SpotArrival, SpotMark, SpotPay, Symbols, TimesPart } from "../mechanics/types.ts";
import { FoeSign } from "./stop-figure.tsx";
import { GOD_TRICK_OF } from "../mechanics/types.ts";
import { PicturePlus } from "./card-plus.tsx";
import type { KindPart } from "./sum.tsx";
import { SumParts, figure, partsSaid, said, whole, wholeFigure } from "./sum.tsx";
import { FRAMED_EDGE, KIND_INK } from "./skin.tsx";
import type { Aside, N, Takes, Worse } from "./num.tsx";
import { ARROW, Foretold, Num, ON_PAPER, UNSURE, WORSE_INK, WORSE_ON_PAPER, WOULD_GO, WOULD_INK, useLater, wayInk, wouldCome } from "./num.tsx";
import { PACE, comesDown, pageRate } from "./pace.ts";
import { markGlyph, payMark, thingGlyph } from "./place-marks.ts";
import { cornerSizes, marginOf } from "./margins.ts";
import type { EndNumbers, Numbers } from "./would.ts";
import type { End, FightLayout, GlyphName, Kind, LineTurn, LineView, Took } from "./shape.tsx";
import { ART, CONTROL, DROP, FIG, KINDS, TERM, VALUE, ZONE, foeOfFigure, kindGlyph } from "./shape.tsx";

/** The uid the line's drag carries: no card of a run has it (core numbers cards from 1). */
export const LINE_UID = 0;

/** A string of the bible's, by its path; `fallback` where the bible has none. */
export const bibleWord = (path: string, fallback: string): string => story.strings?.find((x) => x.path === path)?.text ?? fallback;

/** The word a landing of four of a kind wears on the screen (LN509; bible `feat/four-of-a-kind`). */
export const ULTIMATE = bibleWord("feat/four-of-a-kind", "Ultimate");
/** The Last Park's second control (LN622; bible `fight/redeem`). */
export const SKATE_WITH_HER = bibleWord("fight/redeem", "Skate with her");
/** The turn's two ends, as their buttons say them: the line landed on a foe, or her riding on through their turn (bible `fight/end-on-a-foe`, `fight/end-turn`). */
export const LAND = bibleWord("fight/end-on-a-foe", "Land");
/**
 * A press on LAND lands though an explanation is open, which closes with it (ui/Tip.tsx `tapWhilePinned`): the button says
 * what it does, and nobody presses it to be rid of the words. Regression (played by thumb, 2026-12-24): it only closed them.
 */
export const LANDS_THROUGH = { "data-tip-through": "" } as const;
export const RIDE_ON = bibleWord("fight/end-turn", "Ride on");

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
        if (by.current.type !== "mouse" || liftedAt > by.current.lift || e.currentTarget.parentElement?.closest(LABEL_OF) != null || e.currentTarget.closest(`[${TAKES_CLICKS}]`) !== null) return;
        e.stopPropagation();
        openWiki(page);
      },
    },
  };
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

/** What the line is drawn as while it is dragged: a taped cut-out of it, its points and its bar. */
export function lineFace(line: LineView): CardFace {
  const bar = KINDS.filter((k) => line.bar[k] > 0).map((k) => `${line.bar[k]} ${line.bar[k] === 1 ? KIND_NAME[k].one : KIND_NAME[k].many}`);
  return { uid: LINE_UID, title: "Line", text: `${sumWords(line)}${bar.length === 0 ? "" : `: ${bar.join(", ")}`}`, kind: "line", rarity: "starter", art: null, glyph: "line", cost: null, upgraded: false };
}

/**
 * A small number with its glyph, with the tooltip that says it, anchoring its term where it has one (`useTermTip`; the
 * line `lead` opens with, given the term's short). `valueOf` names the field the facts' truth gives.
 */
function Count(props: { /** The colour of what a card looked at would make it (`wayInk`). */ readonly ink: string; readonly glyph: GlyphName; readonly n: number | string; /** What a card looked at would make it, as the page writes it. */ readonly would?: string | undefined; readonly valueOf?: string; readonly title: string; readonly line: string; readonly term?: string | null; readonly lead?: (short: string | null) => string; readonly style?: CSSProperties | undefined; readonly children?: ReactNode; readonly attrs?: Readonly<Record<string, string>> }) {
  const { tip, attrs } = useTermTip(props.term ?? null, (t) => ({ title: props.title, line: props.lead === undefined ? props.line : `${props.lead(t?.short ?? null)} ${props.line}`.trim() }));
  const now = typeof props.n === "number" ? figure(props.n) : props.n;
  return (
    <span {...tip} {...attrs} {...props.attrs} role="img" aria-label={`${props.title}: ${props.n}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: "var(--fs-lg)", lineHeight: 1, flex: "none", ...props.style }}>
      <Glyph name={props.glyph} size={24} />
      <Num now={now} would={props.would} by={OVER} takes={COUNTS} ink={props.ink} attrs={{ "data-value-of": typeof props.n === "number" && !wholeFigure(props.n) ? undefined : props.valueOf }} />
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
/** Where a number of the strip steps aside to as a card is looked at: over its place. */
const OVER: Aside = { to: "over", size: 0.62 };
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
const DEED_GLYPH: Readonly<Record<SpotArrival["does"], GlyphName>> = { lift: "shorthanded", rope: "roped", collect: "collect", frame: "framed", fee: "fee", hush: "hush", heckle: "heckled", grab: "grabbed", throw: "deck" };
/** Those that say how much, and those that each of several does. */
const COUNTED_DEEDS: ReadonlySet<SpotArrival["does"]> = new Set(["lift", "collect", "fee"]);
const EACH_DEEDS: ReadonlySet<SpotArrival["does"]> = new Set(["lift", "fee"]);

export type NextLine = Pick<LineView, "next" | "nextThen" | "nextHits" | "nextSwing" | "nextSays" | "nextNoHit" | "nextDoes" | "nextComes">;
const lotNames = (lot: Lot): string => lot.map((x) => (x.n === 1 ? x.name : `${x.name} ×${x.n}`)).join(", ");
/** What she has to meet first: what they do as they step in, where they do something. */
const meetsFirst = (l: NextLine): number => (l.nextSwing > 0 ? l.nextSwing : l.nextDoes !== null ? 0 : (l.nextHits ?? 0));
/** The number beside what they do as they step in, for all of them together: 6 coin each is 12 for two. None where the deed has no number. */
const doesMuch = ({ next, nextDoes: d }: NextLine): number => (d === null || !COUNTED_DEEDS.has(d.does) ? 0 : d.n * (EACH_DEEDS.has(d.does) && d.paid !== true ? heads([next]) : 1));

/** How large who steps in is drawn, those who come after them, what they do, and what is between two of those, in px. */
const NEXT = { desk: { first: 34, then: 26, glyph: 22, gap: 8, sides: 16, digit: 10 }, phone: { first: 20, then: 16, glyph: 15, gap: 4, sides: 10, digit: 7 } } as const;
/** How wide who is next in is with `k` of the lots after the first drawn, the others counted. */
export function nextWide(l: NextLine, k: number, phone: boolean): number {
  const n = NEXT[phone ? "phone" : "desk"];
  const wide = (lot: Lot, size: number): number => lot.reduce((w, x) => w + n.gap / 2 + size + (x.n === 1 ? 0 : 2 + String(x.n).length * n.digit), n.gap / 2);
  const marked = (x: number): number => n.gap + n.glyph + (x === 0 ? 0 : 2 + (String(x).length + 1) * n.digit);
  const first = n.sides + n.glyph + wide(l.next, n.first) + (meetsFirst(l) > 0 ? marked(meetsFirst(l)) : 0) + (l.nextDoes === null ? 0 : marked(l.nextDoes.mark === undefined ? doesMuch(l) : 1));
  const rest = heads(l.nextThen.slice(k));
  return first + l.nextThen.slice(0, k).reduce((w, lot) => w + n.gap + 2 + wide(lot, n.then), 0) + (rest === 0 ? 0 : n.gap + (String(rest).length + 1) * n.digit);
}
/** How many of the lots after the first are drawn in `room` px, the others counted. */
export function lotsIn(l: NextLine, room: number, phone: boolean): number {
  for (let k = l.nextThen.length; k > 0; k--) if (nextWide(l, k, phone) <= room) return k;
  return 0;
}

/** Who is next in along a desk's top: how far down it reaches, the least and the most it takes on a narrow page and on a wide one; how high a foe's signs stand over their foot and what his debt asks over those, and how far they reach to a side where they are four; in px. */
const NEXT_IN = { off: 14, down: 53, room: [226, 283], row: 27, asks: 24, half: 104 } as const;
/** How much lower a foe's row of signs may stand than 6 over his crown to clear who is next in (4 of it are his crown's), and the air it leaves under them where that is enough. */
const LOWERS = 10, AIR = 4;
/**
 * Where a foe's row of signs has its foot: a row that is in the way of who is next in by no more than `LOWERS` stands that
 * much lower (2026-12-23, The Brooms and the Oathless at 1024 by 768: 3 px of a row sent who is next in onto the place's
 * sentence).
 */
export function clearOfNext(y: number, asks: boolean): number {
  const clear = NEXT_IN.down + NEXT_IN.row + (asks ? NEXT_IN.asks : 0);
  return y < clear + AIR && y >= clear - LOWERS ? Math.max(clear, Math.min(clear + AIR, y + LOWERS)) : y;
}
const nextRoom = (wide: number): number => {
  const [few, most] = NEXT_IN.room;
  return Math.round(Math.max(few, Math.min(most, few + ((wide - 1024) * (most - few)) / 704)));
};
/** What it keeps of a desk's top, before the signs at the page's corner, with the air at both its ends. */
export const nextKept = (wide: number): number => nextRoom(wide) + 2 * NEXT_IN.off;
/**
 * Where who is next in stands along a desk's top: how far off the page's right edge, and what it may take from there.
 * Before the signs at the page's corner; left of a foe whose signs stand as high there (2026-12-23: it lay over a Bailiff's, and over what his
 * debt asks). `from`: where the place's sentence ends while it stands.
 */
export function nextAt(wide: number, foes: FightLayout["foes"], next: NextLine | null, from: number = marginOf(wide, false)): { readonly right: number; readonly room: number } {
  const has = nextRoom(wide);
  let end = cornerSizes(wide, false).x - NEXT_IN.off;
  if (next === null || next.next.length === 0) return { right: wide - end, room: Math.min(has, end - from) };
  const least = nextWide(next, 0, false), high = foes.filter((f) => f.intent.y - NEXT_IN.row - (f.asks === true ? NEXT_IN.asks : 0) < NEXT_IN.down).map((f) => f.intent.x);
  for (const x of high.sort((a, b) => b - a)) {
    if (x + NEXT_IN.half + least <= end) return { right: wide - end, room: Math.min(has, end - Math.max(from, x + NEXT_IN.half)) };
    end = x - NEXT_IN.half;
  }
  return { right: wide - end, room: Math.min(has, end - from) };
}

/**
 * Who steps in once the room is cleared, at the stage's edge from the fight's first turn: a landing carries nothing on to
 * them, so she knows it before she spends a huge one on what stands now. Each kind of them by his picture with how many,
 * and what they do as they come; then, smaller and each lot behind its own line, who comes after those: how long the road
 * is. Their names are under the pointer. `room`: what it may take of the page's top beside the place's sign.
 */
export function NextIn(props: { readonly line: NextLine; readonly style: CSSProperties; readonly room: number; readonly phone?: boolean }) {
  const { next, nextThen, nextHits, nextSwing, nextSays, nextNoHit, nextDoes, nextComes } = props.line;
  const phone = props.phone === true, look = NEXT[phone ? "phone" : "desk"];
  const all = next.length > 1 || (next[0]?.n ?? 0) > 1 ? " between them" : "";
  const comes = nextSays !== null ? `. ${nextSays}` : nextSwing > 0 ? `. They hit you for ${nextSwing}${all} as they come.` : nextDoes !== null || nextComes !== null ? "." : ", and they do nothing the turn they come.";
  const now = nextDoes === null ? comes : `${comes} ${nextDoes.asks}`;
  const { tip, attrs } = useTermTip(null, () => ({ title: `Next in: ${lotNames(next)}`, line: `${nextComes ?? "Clear the room and they step in."} Nothing of a landing carries on to them${now}${nextHits === null || nextHits === 0 ? "" : ` ${nextSwing > 0 ? "The turn after" : "Then"} they hit for ${nextHits}${all}.`}${nextThen.length === 0 ? "" : ` After them: ${nextThen.map(lotNames).join("; then ")}.`}` }));
  if (next.length === 0) return null;
  const first = meetsFirst(props.line), much = doesMuch(props.line);
  const drawn = lotsIn(props.line, props.room, phone), rest = heads(nextThen.slice(drawn));
  const beside: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 2 };
  const lot = (l: Lot, size: number): ReactNode =>
    l.map((x) => (
      <span key={x.name} data-next-who={`${x.foe}:${x.n}`} style={beside}>
        <FoeSign foe={x.foe} size={size} />
        {x.n > 1 && x.n}
      </span>
    ));
  return (
    <span {...tip} {...attrs} data-next-in="" className="display" style={{ position: "absolute", display: "inline-flex", alignItems: "center", gap: look.gap, padding: `${phone ? 2 : 4}px ${look.sides / 2}px`, background: "var(--ink)", color: "var(--paper)", fontSize: phone ? PHONE.text : "var(--fs-md)", lineHeight: 1, whiteSpace: "nowrap", zIndex: "var(--z-live)", ...props.style }}>
      <span style={{ ...beside, gap: look.gap / 2 }}>
        <Glyph name="arrive" size={look.glyph} />
        {lot(next, look.first)}
      </span>
      {first > 0 && (
        <span data-next-hits={first} style={beside}>
          <Glyph name={nextNoHit ? "health" : "hit"} size={look.glyph} />
          {nextNoHit ? `−${first}` : first}
        </span>
      )}
      {nextDoes !== null && (
        // Dim while the line as it stands gives him nothing to do.
        <span data-next-does={nextDoes.does} data-n={much} style={{ ...beside, opacity: nextDoes.n === 0 ? 0.45 : 1 }}>
          <Glyph name={nextDoes.mark !== undefined ? markGlyph(nextDoes.mark) : nextDoes.kind === undefined ? DEED_GLYPH[nextDoes.does] : `no-${nextDoes.kind}`} size={look.glyph} />
          {nextDoes.mark?.n ?? (much > 0 && much)}
        </span>
      )}
      {nextThen.slice(0, drawn).map((l, i) => (
        <span key={i} data-next-then="" style={{ ...beside, gap: look.gap / 2, paddingLeft: look.gap, borderLeft: "2px solid var(--game-iron-edge)", opacity: 0.85 }}>
          {lot(l, look.then)}
        </span>
      ))}
      {rest > 0 && <span data-next-rest={rest}>+{rest}</span>}
    </span>
  );
}

/** A count's glyph with the space after it, and a figure's width in the size the counts are written at. */
const GLYPH_W = 23;
const FIGURE_W = 10;
/** The room "×" takes before the multiplier, and "+" before the plain cards' points. */
const SIGN_W = 11;
/** Between two of the row's items. */
const GAP = 8;

const wide = (n: number): number => figure(n).length * FIGURE_W;

type Sum = ReturnType<typeof sumOf>;
/**
 * The width a line's sum has: its points, multiplier and plain points, with room for a digit more in two of them and
 * never under `SUM_W`, so what a card looked at would add (would.ts) comes without moving what stands beside it.
 */
const sumW = (sum: Sum): number => {
  const at = (w: number, px: number): number => (w * px) / COUNT_PX, px = timesLook(sum.times, TIMES_PX.least, TIMES_PX.most).px;
  const parts = [...(showsTricks(sum) ? [at(wide(sum.points), px)] : []), ...(sum.times === 1 ? [] : [at(SIGN_W + wide(sum.times), px)]), ...(sum.plain > 0 ? [6 + at(SIGN_W + wide(sum.plain), TIMES_PX.least)] : [])];
  return Math.max(SUM_W, parts.reduce((n, w) => n + w + GAP, 27 - GAP));
};
const SUM_W = 156;
/** The size the counts are written at, which the widths of a figure and a sign are for. */
const COUNT_PX = 20;

/**
 * The room the row takes beside its chips: its padding, and the points with their multiplier and the plain
 * cards' once dealt. Every number has a longest form (sum.tsx `figure`), so it has a most.
 */
export function countsW(v: Pick<LineView, "times" | "points">, dealt: boolean): number {
  return 24 + (dealt ? sumW(sumOf(v)) : 32) + GAP;
}
/** The room of what stands past the sum: Grip while it matters, what Dead Hang holds, and the sand. */
export const marksW = (v: Pick<LineView, "held" | "marks" | "grip">, grips: boolean): number =>
  [...(grips ? [GLYPH_W + wide(v.grip)] : []), ...(v.held > 0 ? [GLYPH_W + wide(v.held)] : []), ...(v.marks.sand > 0 ? [GLYPH_W + SIGN_W + wide(v.marks.sand)] : [])].reduce((n, w) => n + w + GAP, 0);
/** A card of the line on the iron: between two of them, and as wide as it is drawn, at the most and at the least, where it still says all it gives (`stuckLay`). */
export type ChipRow = { readonly gap: number; readonly most: number; readonly least: number };
const DESK_CHIPS: ChipRow = { gap: 4, most: 54, least: 30 };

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
/** The same as it is written on a sticker: what the multiplier takes in its gold, what goes on after it in bone. */
const addsOn = (s: { readonly line: number; readonly after: number }): readonly { readonly text: string; readonly ink: string }[] => [
  ...(s.line > 0 || s.after === 0 ? [{ text: `+${figure(s.line)}`, ink: "var(--game-spin)" }] : []),
  ...(s.after > 0 ? [{ text: `+${figure(s.after)}`, ink: "var(--game-bone)" }] : []),
];
const Adds = (props: { readonly adds: ReturnType<typeof addsOn> }) => props.adds.map(({ text, ink }) => <span key={ink} style={{ color: ink, whiteSpace: "nowrap" }}>{text}</span>);

/** One card of the line as its chip draws it: its uid, name, points, whether it is plain, the kind its card is filed under, what it put on the bar (`put`) and what of that lies there no more (`off`), what it does from the line (`says`), and who has it in a frame (`framed`). */
export type LineChip = { readonly uid: number; readonly name: string; readonly points: number; readonly plain: boolean; /** A plain card: how many of its points the multiplier works on, where it does on any. */ readonly into?: number; readonly kind: Kind | null; readonly put: LineView["cards"][number]["put"]; readonly off?: Symbols; /** Its picture. */ readonly art?: string | null; /** It is a fixed card. */ readonly fixed?: true; readonly says?: string; readonly framed?: string; /** How much of itself it counts for, where that is less than the whole. */ readonly stale?: number; /** Riding on, which is pointed at, takes it off the line. */ readonly goes?: true; /** A foe has just taken it off the line. */ readonly wiped?: true; /** What the line as it stands costs her of it for good, were it landed. */ readonly loses?: { readonly mark: SpotMark; readonly says: string } };

/**
 * The cards drawn as chips in `room` px, oldest first, and the newest the row has no room for, drawn as one chip with
 * what they add: each chip as wide as the row holds them, from `most` down to `least`, so no chip is cut.
 */
export function chipsIn(room: number, cards: readonly LineChip[], { gap, most, least }: ChipRow = DESK_CHIPS): { readonly shown: { readonly cards: readonly LineChip[]; readonly w: number }; readonly more: readonly LineChip[] } {
  const n = cards.length;
  const fits = (k: number) => Math.floor((room - gap * Math.max(0, k - 1)) / Math.max(1, k));
  if (n === 0 || fits(n) >= least) return { shown: { cards, w: Math.min(most, Math.max(least, fits(n))) }, more: [] };
  // The more chip keeps the room its own number draws in (`moreChipW`): T7 r5 p1 (looker-screen 7) found it kept a card
  // chip's 24 px while it drew "+75" in 38, and ran under the line's points count at every size.
  let k = Math.max(0, Math.floor((room + gap) / (least + gap)) - 1);
  while (k > 0 && k * (least + gap) + moreChipW(cards.slice(k)) > room) k--;
  return { shown: { cards: cards.slice(0, k), w: least }, more: cards.slice(k) };
}

/** A card of the line is this wide at the least, its sign and its number beside each other, until more than so many lie there. */
const CHIP_READS = { w: 34, cards: 8 } as const;
/**
 * The row along the iron from `from` on: its width, and its cards as they fit (`chipsIn`). The sum stands still at `to`,
 * the end of her part of the iron, and what else is counted comes after it. Where her cards need more to be read
 * beside it, it goes on over the foes' part, up to `most`.
 */
export function rowIn(at: { readonly from: number; readonly to: number; readonly most: number }, sums: number, marks: number, cards: readonly LineChip[]): { readonly w: number } & ReturnType<typeof chipsIn> {
  const w = Math.min(at.most - at.from, Math.max(at.to - at.from, sums + Math.min(cards.length, CHIP_READS.cards) * (CHIP_READS.w + DESK_CHIPS.gap)) + marks);
  return { w, ...chipsIn(Math.max(DESK_CHIPS.least, w - sums - marks), cards) };
}

/** What all these cards add together. */
const allOf = (cards: readonly LineChip[]): ReturnType<typeof splitOf> => cards.map(splitOf).reduce((a, b) => ({ line: a.line + b.line, after: a.after + b.after }), { line: 0, after: 0 });
/** The more chip's width: "+N" of the cards it stands for, in the display face at the chip's size, with its padding. */
export function moreChipW(cards: readonly LineChip[]): number {
  const text = addsOn(allOf(cards)).map((x) => x.text).join("");
  return Math.max(MORE_LEAST, Math.ceil(text.length * MORE_CHAR) + MORE_PAD);
}
/** The more chip's least width, its padding either side together, and a digit's width at its size (the display face's widest, Arial's 0.56 em at 18 px). */
const MORE_LEAST = 30;
const MORE_PAD = 10;
const MORE_CHAR = 10.5;

const CHIP = { display: "inline-flex", alignItems: "center", justifyContent: "center", height: 40, flex: "none", transition: "width var(--short) var(--ride-ease)", background: "var(--chip)", color: "var(--on-chip)", borderRadius: 4, fontSize: "var(--fs-md)", lineHeight: 1 } as const satisfies CSSProperties;

/** The newest cards the row has no room for, as one dashed chip: their points together, their names behind the hover. `bare`: what stands round it says them. */
export function MoreChip(props: { readonly cards: readonly LineChip[]; readonly h?: number; readonly bare?: boolean }) {
  const all = allOf(props.cards), adds = addsWords({ points: all.line + all.after, plain: true, into: all.line });
  const tip = useTip({ title: `${props.cards.length} more cards`, line: `${props.cards.map((t) => t.name).join(", ")}. Together: ${adds}.` });
  return (
    <span {...(props.bare === true ? {} : tip)} data-more={props.cards.length} role="img" aria-label={`${props.cards.length} more cards, ${adds}`} className="display" style={{ ...CHIP, height: props.h ?? CHIP.height, width: moreChipW(props.cards), minWidth: 0, boxSizing: "border-box", padding: "0 4px", border: "var(--stroke-hair) dashed var(--chip-frame)" }}>
      <Adds adds={addsOn(all)} />
    </span>
  );
}

/**
 * The line's sum as it is written, "4 ×1.58 +10": the multiplier raises the tricks' points alone, so the plain cards'
 * stand after it, and are never written into them, multiplied or not.
 */
export const sumOf = (v: Pick<LineView, "times" | "points">): { readonly points: number; readonly times: number; readonly plain: number } => ({ points: v.points.tricks, times: v.times.n, plain: v.points.plain });
/** Whether the points the multiplier works on are written: not in a line of plain cards alone. */
export const showsTricks = (s: Pick<ReturnType<typeof sumOf>, "points" | "times" | "plain">): boolean => s.points > 0 || s.times !== 1 || s.plain === 0;
/**
 * Whether there is nothing the points are the sum of: then no number stands there. Regression (2026-12-23): a yellow 0
 * stood alone in the middle of the wall, and after a landing the sum that was, for as long as the page took to draw.
 */
export const noSum = (v: Pick<LineView, "cards" | "points">): boolean => v.cards.length === 0 && v.points.tricks === 0;
/** The line's sum in words, as the bar writes it, and what it lands for where every foe would take the same: "9 ×2.33 +4 = 25". */
export function sumWords(v: Pick<LineView, "times" | "points" | "lands">): string {
  const s = sumOf(v);
  const written = !showsTricks(s) ? figure(s.plain) : `${figure(s.points)}${s.times === 1 ? "" : ` ×${figure(s.times)}`}${s.plain > 0 ? ` +${figure(s.plain)}` : ""}`;
  const deals = [...new Set(v.lands.map((l) => l.landing.deals))];
  return deals.length !== 1 || String(deals[0]) === written ? written : `${written} = ${whole(deals[0]!)}`;
}
/** What the plain cards add, after the multiplier: bone, where what is multiplied is gold with it. */
function Plain(props: { readonly ink: string; readonly n: number; readonly would?: string | undefined }) {
  const tip = useTip({ title: `+${whole(props.n)}`, line: "Damage from your plain cards. The multiplier doesn't touch it." }, { focusable: false });
  return (
    <span {...tip} className="display" style={{ fontSize: TIMES_PX.least, marginLeft: 6, color: "var(--game-bone)", lineHeight: 1, whiteSpace: "nowrap" }}>
      <Num now={`+${figure(props.n)}`} would={props.would} by={overIt(TIMES_PX.least)} takes={RUNS_UP} ink={props.ink} holds attrs={{ "data-value-of": wholeFigure(props.n) ? VALUE.linePlain : undefined }} />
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
const TIMES_PX = { least: 26, most: 42 } as const;
/** What it was steps aside over it, at one size and to one height, however large it stands: clear of its head, and under what the multiplier is made of. */
const overIt = (px: number): Aside => ({ to: "over", size: (OVER.size * COUNT_PX) / px, gap: 24 - 0.64 * px });

/** The tricks' points, in the size and the gold of the multiplier that takes them: the two are read as one. */
function Tricks(props: { readonly line: LineView; readonly then: N | undefined }) {
  const { points: n, times, plain } = sumOf(props.line), look = timesLook(times, TIMES_PX.least, TIMES_PX.most), none = noSum(props.line);
  const { tip, attrs } = useTermTip(TERM.line, () => ({ title: "The line", line: `What your tricks add up to: ${n}${times === 1 ? "" : `, times ${figure(times)}`}.${plain > 0 ? ` Your plain cards put ${plain} damage on top.` : ""} Nothing hits until you land it.` }));
  return (
    <span {...tip} {...attrs} role="img" aria-label={`The line: ${n}`} className="display" style={{ fontSize: look.px, textShadow: look.light, lineHeight: 1, whiteSpace: "nowrap", color: "var(--game-spin)", ...(none ? { pointerEvents: "none" } : {}) }}>
      <Num unseen={none} now={figure(n)} would={written(props.then)} by={overIt(look.px)} takes={RUNS_UP} ink={wayInk(n, props.then)} holds attrs={{ "data-value-of": wholeFigure(n) ? VALUE.line : undefined }} />
    </span>
  );
}

/** What the multiplier would be made of, where all of it can be known. */
const knownParts = (parts: Numbers["line"]["parts"]): readonly TimesPart[] | undefined => (parts === UNSURE || parts.some((p) => p === undefined || (p as unknown) === UNSURE || (Object.values(p) as readonly unknown[]).includes(UNSURE) || Object.values(p.of ?? {}).includes(UNSURE as never)) ? undefined : parts);

/** The multiplier beside the line's points, "×3.5", and over the iron above it what it is made of, in symbols; in words behind the hover. */
function Times(props: { readonly ink: string; readonly line: LineView; readonly then: N | undefined; /** What it would be made of with the card looked at. */ readonly parts?: readonly TimesPart[] | undefined }) {
  const said = figure(props.line.times.n);
  const parts = props.line.times.parts;
  const look = timesLook(props.line.times.n, TIMES_PX.least, TIMES_PX.most);
  const tip = useTip({ title: `×${said}`, line: `${partsSaid(parts)}. Your tricks' points are multiplied by it when you land.${props.line.points.plain > 0 ? ` The ${props.line.points.plain} damage of your plain cards isn't.` : ""}` }, { focusable: false });
  return (
    <span {...tip} data-line-times={said} role="img" aria-label={`times ${said}: ${partsSaid(parts)}`} className="display" style={{ position: "relative", fontSize: look.px, textShadow: look.light, lineHeight: 1, whiteSpace: "nowrap", color: "var(--game-spin)" }}>
      <Num now={`×${said}`} would={written(props.then, "×")} by={overIt(look.px)} {...(typeof props.then === "number" ? { size: timesLook(props.then, TIMES_PX.least, TIMES_PX.most).px } : {})} takes={TIMES} ink={props.ink} holds />
      <SumParts parts={props.parts ?? parts} was={props.parts === undefined ? undefined : parts} of={(k, signs) => <KindOf line={props.line} part={k}>{signs}</KindOf>} glyph={PARTS.glyph} style={{ position: "absolute", bottom: PARTS.up - (LINE_ROW_H - look.px) / 2, right: -8, fontSize: "var(--fs-md)", color: "var(--paper)", textShadow: "0 1px 2px var(--ink)" }} />
    </span>
  );
}

/** What a card in hand is stamped with, by what playing it, or keeping it, would do now (fight.tsx `stampOf`). */
export type Stamp = { readonly glyph: GlyphName; readonly says: string | null; /** What it means, under the pointer and a held finger. */ readonly line: string; /** She can't play it this turn, whatever she pays. */ readonly barred?: true };

/** What a stamp says on a card whose trick would score nothing now. */
export const NOTHING = "0";
/**
 * Over a card in hand: it scores nothing now, or it hurts to play, or it is what is eaten if she keeps it. `brief`: on a
 * narrow card its number alone, but for one that takes something from her, which says what, and one that scores nothing,
 * whose sign says why: the 0 stands where its points do (signs.tsx `scoringNothing`), and never over what it costs.
 */
export function HandStamp(props: { readonly stamp: Stamp; readonly left: number; readonly top: number; readonly brief?: boolean }) {
  return (
    <span data-stale="" aria-hidden="true" className="display" style={{ position: "absolute", left: props.left, top: props.top, display: "flex", alignItems: "center", gap: 2, padding: "1px 6px 1px 4px", background: "var(--ink)", color: "var(--paper)", border: "2px solid var(--hot)", fontSize: "var(--fs-md)", lineHeight: 1, transform: "rotate(-8deg)", pointerEvents: "none", zIndex: 2 }}>
      {(props.brief !== true || props.stamp.says === null || props.stamp.says === NOTHING || props.stamp.says.startsWith("\u2212")) && <Glyph name={props.stamp.glyph} size={props.brief === true ? 14 : 18} />}
      {props.brief === true && props.stamp.says === NOTHING ? null : props.stamp.says}
    </span>
  );
}

/** The card that would go on the line next, and its kind: `open` while it is in her hand or on its way, so its place stands empty at the line's end. */
export type Gets = { readonly uid: number; readonly kind: Kind | null; readonly open: boolean };

/** The empty place of a card that is on its way, among those that lie there. */
export const NO_CHIP: LineChip = { uid: -1, name: "", points: 0, plain: true, kind: null, put: {} };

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

const SAME_CARD: CSSProperties = { opacity: 1, zIndex: 1, outline: "3px solid var(--hot)", outlineOffset: 1, boxShadow: "0 0 14px 2px var(--hot)" };

/** A figure's width in the page's letters, as a share of their size. */
const FIGURE = 0.47;
/** What a sticker keeps free of its width: its edge at both sides, and a hair. */
const STUCK_EDGE = 6;
/** More signs than this are each drawn once, with how many. */
const EACH_SIGN = 3;

/**
 * What a sticker of the line says in `w` by `h` px: all its card gives, whatever the width, so that the stickers add up to
 * the sum beside them. Its number stands at the foot, as large as it fits there, its two parts one over the other where
 * they don't fit side by side; the signs of what it put on the bar stand before the number, or over it where the foot is
 * full. Regression (the owner's Mac, 2026-12-23): of six cards up the last showed its grind and not its +11.
 */
export function stuckLay(t: Pick<LineChip, "points" | "plain" | "into" | "put">, w: number, h: number) {
  const room = w - STUCK_EDGE, most = Math.max(14, Math.round(h * 0.42));
  const adds = addsOn(splitOf(t)), all = KINDS.map((k) => ({ k, n: t.put[k] ?? 0 })).filter((x) => x.n > 0);
  const signs = all.reduce((n, x) => n + x.n, 0) > EACH_SIGN ? all : all.flatMap(({ k, n }) => Array.from({ length: n }, () => ({ k, n: 1 })));
  const sized = (texts: readonly string[]): number => Math.min(most, Math.floor(room / (Math.max(...texts.map((x) => x.length)) * FIGURE)));
  const one = sized([adds.map((x) => x.text).join("")]), apart = adds.length > 1 && one < 13, px = apart ? Math.min(Math.floor((h - 4) / 2), sized(adds.map((x) => x.text))) : one;
  const wide = (sign: number): number => signs.reduce((n, x) => n + sign + (x.n > 1 ? (1 + String(x.n).length) * sign * 0.5 : 0) + 1, 0);
  const beside = !apart && wide(15) + adds.reduce((n, x) => n + x.text.length, 0) * FIGURE * px <= room;
  if (beside || signs.length === 0) return { adds, apart, px, signs, sign: 15, beside };
  // One over the other in the height there is inside its edge, the signs in what the number leaves them.
  const high = h - 4, foot = Math.min(px, Math.round(high * 0.54));
  let sign = Math.min(15, high - foot - 1);
  while (sign > 8 && wide(sign) > room) sign--;
  return { adds, apart, px: foot, signs, sign, beside };
}

/** A card in the line, stuck on the iron: its picture, askew, and on it what it gives (`stuckLay`), its points as the sum beside it takes them. */
export function Stuck(props: { readonly card: LineChip; readonly w: number; readonly h: number }) {
  const { card: t, w, h } = props, { adds, apart, px, signs, sign, beside } = stuckLay(t, w, h);
  const put = signs.map(({ k, n }, i) => {
    const off = (t.off?.[k] ?? 0) >= signs.slice(0, i + 1).reduce((m, x) => m + (x.k === k ? x.n : 0), 0);
    return (
      <span key={i} data-puts={`${k}:${n}`} {...(off ? { "data-off": "" } : {})} style={{ display: "inline-flex", alignItems: "center", fontSize: sign * 0.9, ...(off ? { opacity: 0.45, filter: "saturate(0)" } : {}) }}>
        <Glyph name={kindGlyph(k)} size={sign} />
        {n > 1 && `×${n}`}
      </span>
    );
  });
  const row: CSSProperties = { position: "absolute", left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 1, color: "var(--paper)", textShadow: "none" };
  return (
    <>
      {t.art != null && <span style={{ position: "absolute", inset: 0 }}><Art artKey={t.art} w={w} h={h} fit="cover" /></span>}
      {t.fixed === true && <PicturePlus h={h} {...(t.loses === undefined ? {} : { style: { right: "auto", left: 0 } })} />}
      {!beside && put.length > 0 && <span style={{ ...row, bottom: px + 1, filter: "drop-shadow(0 0 1px var(--ink)) drop-shadow(0 0 2px var(--ink))" }}>{put}</span>}
      <span data-adds={adds.map((x) => x.text).join("")} style={{ ...row, bottom: 0, minHeight: px + 1, flexDirection: apart ? "column" : "row", background: "color-mix(in srgb, var(--ink) 78%, transparent)", fontSize: px }}>
        {beside && put}
        <Adds adds={adds} />
      </span>
      {t.loses !== undefined && (
        <span data-loses={t.loses.mark.does} style={{ position: "absolute", top: 0, right: 0, display: "inline-flex", alignItems: "center", gap: 1, padding: "1px 3px", borderBottomLeftRadius: 3, background: "var(--paper)", color: WORSE_ON_PAPER, fontSize: 13 }}>
          <Glyph name={markGlyph(t.loses.mark)} size={13} />
          {t.loses.mark.n}
        </span>
      )}
    </>
  );
}
/** One a foe takes off it: knocked off the iron to his side, and gone. */
const WIPED: CSSProperties = { opacity: 0, translate: "26px 18px", rotate: "38deg", transition: "translate var(--short) ease-in, rotate var(--short) ease-in, opacity var(--short) ease-in" };
/** How a card stuck on the iron lies: its edge, and which way it leans. `same`: the very card lies in her hand again, and she looks at it there: this is where it was used. */
export const stuckLook = (t: LineChip, w: number, h: number, same: boolean): CSSProperties => ({ position: "relative", display: "block", flex: "none", boxSizing: "border-box", width: w, height: h, overflow: "hidden", borderRadius: 3, background: "var(--chip)", lineHeight: 1, transition: "width var(--short) var(--ride-ease)", border: t.framed === undefined ? "2px solid var(--game-bone)" : FRAMED_EDGE, rotate: `${((t.uid * 7) % 5) - 2}deg`, ...(t.stale === undefined ? {} : wornLook(t.stale)), ...(same ? SAME_CARD : {}), ...(t.goes === true ? { opacity: 0.4, filter: "grayscale(1)" } : {}), ...(t.wiped === true ? WIPED : {}) });
/** One card in the line on a desk, its name behind the hover. */
function CardChip(props: { readonly card: LineChip; readonly w: number; readonly same: boolean }) {
  const t = props.card;
  const what = t.plain ? "A plain card" : `A ${t.kind === null ? "trick" : `${KIND_NAME[t.kind].one} trick`}`;
  const goes = splitOf(t).after > 0 ? "The multiplier doesn't touch the damage." : "It is multiplied when you land.";
  const tip = useTip({ title: t.name, line: `${t.stale === undefined ? "" : `${staleLine(t.stale)} `}${what}: ${addsWords(t)}. ${goes}${t.says === undefined ? "" : ` ${t.says}`}${t.framed === undefined ? "" : ` ${t.framed} has it in a frame: it counts only if you land there.`}${t.loses === undefined ? "" : ` ${t.loses.says}`}` });
  return (
    <span {...tip} role="img" aria-label={`${t.name}: ${addsWords(t)}`} className="display" style={stuckLook(t, props.w, CHIP.height, props.same)} {...(t.stale === undefined ? {} : { "data-worn": String(t.stale) })} {...(props.same ? { "data-same": "" } : {})}>
      <Stuck card={t} w={props.w} h={CHIP.height} />
    </span>
  );
}

/**
 * The spot in a sentence: what it favours while its bonus stands. One with a trick of its own, or none at all, helps no
 * kind: what the trick is stands on its sign (spot-sign.tsx).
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

/** 2026-12-19, LN509 (the owner's number, as shape.tsx `ultimatesOn` and mechanics/feats.ts read it): four of a kind is an Ultimate. */
export const ULTIMATE_AT = 4;

/** What a kind on the bar is, under the pointer: what the kind is for (LN606), and how many of it lie there, leading or enough for its Ultimate. */
export function kindSaid(v: Pick<LineView, "bar" | "lead">, k: Kind): string {
  const n = v.bar[k], name = KIND_NAME[k];
  return n === 0 ? `No ${name.many} on the bar.` : `${n} ${n === 1 ? name.one : name.many} on the bar${v.lead === k ? `, leading the line: ${GOD_TRICK_WORDS[k]}` : n >= ULTIMATE_AT ? `: land them for an ${ULTIMATE}.` : "."}`;
}
/** One kind over the multiplier, by its signs and what they add to it (sum.tsx `SumParts`), ringed while it leads. */
function KindOf(props: { readonly line: LineView; readonly part: KindPart; readonly children: ReactNode }) {
  const { kind: k } = props.part, v = props.line, lead = v.lead === k;
  const { tip, attrs } = useTermTip(TERM.kind[k], (t) => ({ title: KIND_NAME[k].title, line: `${t?.short ?? KIND_FOR[k]} ${kindSaid(v, k)}` }));
  return (
    <span {...tip} {...attrs} data-bar-kind={k} {...(lead ? { "data-lead": "true" } : {})} role="img" aria-label={`${KIND_NAME[k].title}: ${v.bar[k]}`} style={lead ? { outline: "2px solid var(--hot)", outlineOffset: 2, borderRadius: 4 } : {}}>
      {props.children}
    </span>
  );
}

/**
 * The line's own look: dark iron with bone letters and its worn edge, as every plate of the interface is (packet sections
 * 1 and 6: "the interface is dark iron and slate"). T7 r6 (looker-screen 5): it was a bone band, the brightest thing on
 * the fight, and the kinds' pale inks were faint on it.
 */
export const LINE_LOOK: CSSProperties = { background: "var(--game-iron)", color: "var(--paper)", border: "var(--stroke) solid var(--game-iron-edge)" };

/** The row's height and the counter's under it. */
export const LINE_ROW_H = 40;
/** How much larger it stands on an iron `h` high. */
export const lineScale = (h: number): number => Math.max(1, Math.min(1.2, (h - 6) / LINE_ROW_H));
/** What the multiplier is made of, over it: how large its signs are, and how far over the foot of the row they stand however large the multiplier is, in the row's own px. */
const PARTS = { glyph: 19, up: LINE_ROW_H + 2 + (LINE_ROW_H - COUNT_PX) / 2 } as const;
/**
 * How far over the iron `h` high the price of a debt stands whose Bailiff isn't there to wear it: over what the multiplier
 * is made of, which reaches to the left as far as it needs. Regression (2026-12-23, by hand with two debts owed): the two
 * lay on each other in one row, and neither could be read.
 */
const asksUp = (h: number): number => Math.ceil(lineScale(h) * (PARTS.up + PARTS.glyph + 6 - LINE_ROW_H / 2) - h / 2);

/** Whether a card in her hand speaks of Grip: then what she holds of it matters, none too. */
export const speaksOfGrip = (hand: readonly { readonly text?: string | undefined }[]): boolean => hand.some((c) => /\bGrip\b/.test(c.text ?? ""));

/**
 * The line under her feet. A press on it and a drag onto a foe lands it there (the foe's `data-drop`); a drop anywhere
 * else springs back. With nothing open to land it on, it is not lifted. `held` says it is being dragged, so the page rings
 * every foe it can land on (LN503).
 */
export function Line(props: { readonly line: LineView; /** How far along the page it is said, over the iron, what the debts ask whose Bailiffs are not on the stage to wear it (asks.tsx). */ readonly asksAt: number; readonly asks?: ReactNode; /** How far along the page its sum ends, while its cards leave it the room: where the foes' part of the stone begins. */ readonly to: number; /** A card in her hand speaks of Grip. */ readonly gripSaid: boolean; readonly cards: readonly LineChip[]; readonly turn: LineTurn | null; readonly rect: Rect; readonly dealt: boolean; readonly land: (key: ActionKey) => void; readonly blocked: () => boolean; /** What it would be with the card looked at, and the place that card would take. */ readonly then?: Numbers["line"] | null; readonly gets?: Gets | null; /** The card of her hand she looks at, by its uid: where it lies in the line already, it lights there. */ readonly same?: number | null }) {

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
  const gets = props.gets ?? null;
  const next = gets?.open === true && !props.cards.some((c) => c.uid === gets.uid) ? [NO_CHIP] : [];
  const r = props.rect, k = lineScale(r.h);
  const grips = v.grip > 0 || props.gripSaid || (then !== null && then.grip !== v.grip);
  const { w, shown, more } = rowIn({ from: 0, to: (props.to - r.x) / k, most: r.w / k }, countsW(v, props.dealt), marksW(v, grips), [...props.cards, ...next]);
  const chips = shown.cards.filter((t) => t !== NO_CHIP);
  const piled = more.filter((t) => t !== NO_CHIP);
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
        style={{ position: "absolute", left: 0, top: 0, width: w, height: LINE_ROW_H, display: "flex", alignItems: "center", gap: 8, padding: "0 10px", boxSizing: "border-box", whiteSpace: "nowrap", color: "var(--paper)", textShadow: "0 1px 3px var(--game-night)", cursor: ends.size > 0 ? "grab" : "default", touchAction: "none", userSelect: "none", willChange: "transform" }}
      >
        <span data-line-tricks="" style={{ flex: "1 1 auto", minWidth: 0, display: "flex", alignItems: "center", gap: DESK_CHIPS.gap }}>
          {chips.map((t, i) => (
            <CardChip key={`${t.uid}:${chips.slice(0, i).filter((x) => x.uid === t.uid).length}`} card={t} w={shown.w} same={t.uid === props.same} />
          ))}
          {piled.length > 0 && <MoreChip cards={piled} />}
          {gets !== null && !props.cards.some((c) => c.uid === gets.uid) && <Place key="next" gets={gets} w={shown.w} />}
        </span>
        {props.dealt ? (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, flex: "none", minWidth: sumW(sum), boxSizing: "content-box" }}>
            {showsTricks(sum) ? <Tricks line={v} then={then?.points} /> : <Comes n={then?.points} not={0} sign="" />}
            {sum.times !== 1 ? <Times line={v} ink={wayInk(sum.times, then?.times)} then={then?.times} parts={then === null ? undefined : knownParts(then.parts)} /> : <Comes n={then?.times} not={1} sign="×" />}
            {sum.plain > 0 ? <Plain n={sum.plain} ink={wayInk(sum.plain, then?.plain)} would={written(then?.plain, "+")} /> : <Comes n={then?.plain} not={0} sign="+" />}
          </span>
        ) : (
          <span style={{ minWidth: "2em" }} />
        )}
        {grips && <Count glyph="grip" n={v.grip} ink={wayInk(v.grip, then?.grip)} would={written(then?.grip)} valueOf={VALUE.grip} title="Grip" term={TERM.grip} line="Each Grip covers one turn of theirs that takes your health while you ride, so you don't wipe out. Hand tricks give it." />}
        {v.held > 0 && <Count glyph="held" n={v.held} ink={wayInk(v.held, then?.held, "more")} would={written(then?.held)} valueOf={VALUE.held} title="Hanging" term={TERM.godTrick.hands} line={`Dead Hang has ${v.held} hanging over you. It all lands on you when you come down, unless your landing ends the fight, and as soon as it is more than your health.`} />}
        {v.marks.sand > 0 && <Count glyph="sand" n={`−${v.marks.sand}`} ink={wayInk(v.marks.sand, then?.sand, "more")} would={written(then?.sand, "−")} valueOf={VALUE.sand} title="Sand" line={`Your next landing deals ${v.marks.sand} less.`} />}
      </div>
      </div>
      <span data-counter="" style={{ position: "absolute", left: props.asksAt - r.x, bottom: `calc(100% + ${asksUp(r.h)}px)`, display: "flex", alignItems: "center", gap: 14, fontSize: "var(--fs-md)", lineHeight: 1.1, whiteSpace: "nowrap", color: "var(--paper)", textShadow: "0 1px 2px var(--ink)" }}>{props.asks}</span>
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
export function afterLine(end: Pick<End, "after">, hp: number | null = null): string {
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
  if (a === null) return own === 0 ? { sign: "health", says: "−?" } : { sign: "health", says: `−${own} − ?` };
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
 * after the whole (`partsOf`), each with the picture of where it comes from: her board coming down, their sword. Regression (2026-12-23, a fresh player): a landing said what it did
 * to them alone, and one that stopped at Velvet's 1 let the four beside her kill the player unsaid.
 */
export function LandHarm(props: { readonly end: Pick<End, "goesOn" | "wins" | "after" | "own" | "cards">; readonly hp: number | null; readonly phone: boolean; readonly wide: number; readonly then?: EndNumbers | null | undefined }) {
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
  // The two are written smaller than the whole, as large as the row has room for: while a card changes it, it says that change.
  const parts = then === undefined || harmOf(then, props.hp, thenOwn).says === now.says ? partsOf(e, props.hp) : null;
  const em = parts === null ? 0 : parts.reduce((n, x) => n + 1 + (1 + String(x.n).length) * EM.digit, -EM.digit);
  const small = parts === null ? 0 : Math.min(phone ? 11 : 14, Math.floor((wide - glyph - 4 - now.says.length * EM.digit * size - TWO_GAP) / em));
  const two = small >= TWO_LEAST ? parts : null;
  const besides = small * em + TWO_GAP;
  const says = 1.3 + (asks === 0 ? 0 : 1.4 + String(asks).length * EM.digit);
  const fits = Math.min(1, (props.wide - (phone ? 10 : 18)) / (says * size));
  return (
    <span className="display" data-land-takes={e.wins && e.after?.takes === 0 ? "none" : (e.after?.takes ?? (e.own === undefined ? "unknown" : `${e.own}+`))} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: phone ? 2 : 4, boxSizing: "border-box", alignSelf: "stretch", margin: phone ? "0 3px" : "0 5px", padding: phone ? "0 2px" : "2px 4px", borderRadius: phone ? 5 : 6, fontSize: size, lineHeight: 1, ...look }}>
      {wins ? (
        <span style={{ display: "inline-flex", alignItems: "center", gap: "inherit", ...(fits < 1 ? { transform: `scale(${fits})` } : {}), ...(e.wins ? {} : wouldCome()) }}>
          {/* Nobody is left to do anything back. */}
          <Glyph name="over" size={Math.round(size * 1.15)} {...(e.wins ? { style: ON_LIT } : {})} />
          {asks > 0 && <Glyph name="health" size={glyph} style={{ marginLeft: 2, ...(e.wins ? ON_LIT : {}) }} />}
          {asks > 0 && `−${asks}`}
        </span>
      ) : (
        <span style={{ display: "inline-flex", alignItems: "center", gap: "inherit", ...harmMoves(now, then === undefined ? null : harmOf(then, props.hp, thenOwn), glyph, size, wide, two === null ? 0 : besides) }}>
          <Harm after={e.after} own={e.own} thenOwn={thenOwn} hp={props.hp} glyph={glyph} then={then} />
          {two !== null && (
            <span data-land-two={two.map((x) => x.n).join("+")} style={{ display: "inline-flex", alignItems: "center", marginLeft: TWO_GAP - 4, fontSize: small }}>
              {two.map((x, i) => (
                <Fragment key={x.glyph}>
                  {i > 0 && (x.glyph === "hit" ? "+" : <span style={{ width: `${EM.digit}em` }} />)}
                  <Glyph name={x.glyph} size={small} />
                  {x.n}
                </Fragment>
              ))}
            </span>
          )}
        </span>
      )}
    </span>
  );
}

/** Between a landing's harm and what it is made of, and the smallest that is written, in px. */
const TWO_GAP = 6, TWO_LEAST = 10;
type Part = { readonly glyph: GlyphName; readonly n: number };
/**
 * What an end's harm is made of, where that is more than one thing: the price of the landing itself, and their hits; at the
 * Last Park, in the price's place, how many cards hit her of those she lands and of those in her hand. Not where it ends her.
 */
function partsOf(e: Pick<End, "after" | "cards">, hp: number | null): readonly Part[] | null {
  const hitBy: readonly Part[] = e.cards === undefined ? [] : ([{ glyph: "landed", n: e.cards.landed }, { glyph: "inhand", n: e.cards.hand }] as const).filter((x) => x.n > 0);
  const a = e.after;
  // A move of theirs nobody has seen: what the landing itself takes is known all the same (`End.own`).
  if (a === null) return hitBy.length === 0 ? null : hitBy;
  if (a.bail !== undefined || (hp !== null && a.takes >= hp)) return null;
  const hits: readonly Part[] = a.price === undefined ? [] : [{ glyph: "hit", n: a.takes - a.price }];
  return hitBy.length > 0 ? [...hitBy, ...hits] : a.price === undefined ? null : [{ glyph: "land", n: a.price }, ...hits];
}

/** An end's harm as it can be known: null where a move of theirs, or a card nobody has seen, decides it. */
export const sureAfter = (a: EndNumbers["after"]): End["after"] => (a === UNSURE || a === null || (Object.values(a) as readonly unknown[]).includes(UNSURE) ? null : a);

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

/** What a landing leaves each of the others it runs on to at, by uid: the rest of a hit after a kill, and whatever else reaches them. */
export const runsOnTo = (e: End | undefined, hpOf: (uid: number) => number): ReadonlyMap<number, number> => new Map((e?.took ?? []).flatMap((t) => (t.uid === e!.foe || t.hp <= 0 ? [] : [[t.uid, leavesAt({ took: e!.took, foe: t.uid }, hpOf(t.uid))] as const])));

/** Whether the foe an end is on is out of the fight with it though he hasn't fallen (`Took.goes`): what he has left says nothing then. */
export const goesWith = (e: Pick<End, "foe" | "took">): boolean => e.took.some((t) => t.uid === e.foe && t.goes === true);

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
/** The smallest a landing's numbers are written, in px. */
const LEAST = 11;
/** The room whoever else goes with a landing takes on its sign ("+2" and the sign for falling), in px. */
const alsoW = (phone: boolean): number => (phone ? 24 : 38);
/** What a landing's button has beside its numbers, in px: its edge and the air inside it. */
const signPad = (phone: boolean): number => (phone ? 10 : 18);

/**
 * The sizes a landing button writes its numbers at, so that they stay inside it however many figures they have (`wide`:
 * the button's own width). What it deals, the foe's health now and what is left of it are always there: the health on his
 * plate is too far from the sign to be read with it. What gives way to them, in this order: the heart before his health,
 * how large what it deals is, the word "Land" (`word`), how large his health is. Those who go with him (`also`) stand beside
 * his health, and beside what it deals where that leaves his health small (`alsoUp`). One who falls, gets up and falls
 * again has the first "→ 0" left out where it would make the rest small (`brief`). `over`: the sign lies over his health on
 * the stone, and has no heart.
 */
export function landSizes(wide: number, deals: number, from: number, to: number, up: number | null, phone: boolean, also = 0, twice = false, over = false): { readonly deals: number; readonly word: boolean; readonly leaves: number; readonly heart: boolean; readonly alsoUp: boolean; readonly brief: boolean } {
  const figures = (n: number): number => String(n).length * EM.digit;
  const room = wide - signPad(phone);
  const beside = (phone ? 12 : 16) * EM.land + (phone ? 4 : 7);
  // Of three rows, what it deals is a little smaller: at 26 the row under it ran into what it costs her.
  const big = phone ? 15 : isFlat(wide, phone) ? 26 : 22, most = phone ? 11 : 16, withWord = phone ? LEAST : 17;
  const glyph = phone ? 13 : 19, gets = up === null ? 0 : phone ? 13 : 20;
  const whole = figures(from) + EM.arrow + figures(to) + (up === null ? 0 : figures(up) + (twice ? EM.arrow + EM.digit : 0));
  const short = up !== null && twice ? whole - EM.arrow - EM.digit : whole;
  const em = [...dealt(deals, phone)].reduce((n, c) => n + (/[a-z]/i.test(c) ? EM.letter : EM.digit), 0);
  /** As large as `of` em can be written in what is left of the row, at most `at`. */
  const fit = (left: number, of: number, at: number): number => Math.min(at, Math.floor(left / of));
  if (isFlat(wide, phone)) {
    const left = room - FLAT_GAP - gets;
    for (const way of [{ heart: true, word: true, least: most, deals: 20 }, { heart: false, word: true, least: 13, deals: withWord }, { heart: false, word: false, least: LEAST, deals: withWord }])
      for (let leaves = most; leaves >= way.least; leaves--) {
        const size = fit(left - (way.heart ? glyph : 0) - (way.word ? beside : 0) - whole * leaves, em, big);
        if (size >= way.deals) return { deals: size, word: way.word, leaves, heart: way.heart, alsoUp: false, brief: false };
      }
    const size = fit(left, em + short, most);
    return { deals: size, word: false, leaves: size, heart: false, alsoUp: false, brief: short < whole };
  }
  const goes = also === 0 ? 0 : alsoW(phone);
  const his = (others: number): number => fit(room - gets - others, short, most);
  const its = (others: number): number => fit(room - others, em, big);
  const heart = !over && fit(room - gets - goes - glyph, whole, most) >= most;
  const alsoUp = goes > 0 && his(goes) < (phone ? LEAST : 13) && Math.min(its(goes), his(0)) > Math.min(its(0), his(goes));
  const second = room - gets - (heart ? glyph : 0) - (alsoUp ? 0 : goes);
  const brief = short < whole && fit(second, whole, most) < LEAST;
  const first = alsoUp ? goes : 0;
  const word = its(first + beside) >= withWord;
  return { deals: its(first + (word ? beside : 0)), word, leaves: fit(second, brief ? short : whole, most), heart, alsoUp, brief };
}

/** The least room on a phone that a landing's sign on a foe who had `most` health to begin with says all of it in, with its word on it. */
export const signLeast = (most: number): number => Math.max(62, signPad(true) + Math.ceil((2 * String(most).length * EM.digit + EM.arrow) * LEAST));

/** Where a foe's landing button stands on a desk: in his part of the stone (`plate`), under his health. */
export function landRect(plate: Rect): Rect {
  const { h, down } = isFlat(plate.w, false) ? LAND_SIGN.two : LAND_SIGN.three;
  return { x: plate.x, y: plate.y + Math.round(plate.h * down), w: plate.w, h };
}

/**
 * A landing sign's rows, the button's and the one that only stands there while a card is looked at: what it deals, what that
 * leaves the foe, who goes `also` (`alsoUp`: in the first row), and what it costs her (`harm`, and what the Receiver `collects`).
 */
function LandRows(props: { readonly wide: number; readonly phone: boolean; readonly alsoUp: boolean; readonly deals: ReactNode; readonly leaves: ReactNode; readonly also: ReactNode; readonly harm: ReactNode; readonly collects?: ReactNode }) {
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
        <span style={row}>
          {deals}
          {props.alsoUp && also}
        </span>
        <span style={row}>
          {leaves}
          {!props.alsoUp && also}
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
 * that leaves the foe at; the word Ultimate on its top edge for each Ultimate it lands (LN509). `ready`: there is nothing left to play, so it is lit; `ringed` while the line is dragged (LN503).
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
  const said = useContext(Foretold);
  const was = useRef<{ readonly n: number | null; readonly fell: boolean } | null>(null);
  const deals = props.end.deals;
  useLayoutEffect(() => {
    const [had, now] = [was.current, { n: deals, fell: fells(props.end) }];
    was.current = now;
    if (had !== null && had.n === now.n && had.fell === now.fell) return;
    comesDown(box.current?.closest("button") ?? null, now.fell && had?.fell !== true ? LANDS.kills : LANDS.slam, had === null && !said ? LANDS.after + LANDS.each * nth : 0);
  }, [deals, props.end]);
  return <LandFace {...all} {...(props.end === end ? {} : { end: props.end, foeHp: props.foeHp, then: undefined })} fell={props.end === end ? fell : fells(props.end)} mark={box} />;
}

/**
 * How much lower a landing's button reaches on a desk for the row that says what the Receiver takes, in px, where that has
 * no room beside what it costs her. On a phone it stands only where it has that room, and is under the finger elsewhere:
 * a row of its own pushed the sign up over the line's counts on the iron, and neither was read (2026-12-23).
 */
const COLLECTS_H = 21;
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

type LandProps = { readonly end: End; readonly then?: EndNumbers | null | undefined; readonly rect: Rect; readonly foeHp: number; readonly name: (uid: number) => string; readonly hp?: number | null; readonly ringed?: boolean; readonly ready?: boolean; readonly phone?: boolean; /** Whether there is room over it for what else it does, under what its foe is about to do. */ readonly tags?: boolean; /** How far over it they stand, where it has no room for them right on its top edge (a phone's, on the stone: over the iron). */ readonly tagsOver?: number; /** It lies over its foe's health (a crowd's on a phone), so it says that itself. */ readonly over?: boolean; /** A card held can be played on this foe: a press on him, wherever on him, plays it and never ends the turn, so the sign stands back. */ readonly aimed?: boolean; /** Its place among them, the nearest foe first. */ readonly nth?: number };
function LandFace(props: LandProps & { readonly fell: boolean; readonly mark: { readonly current: HTMLSpanElement | null } }) {
  const e = props.end;
  const deals = e.deals ?? 0;
  const took = tookWords(e.took, props.name);
  const collects = props.phone === true && !collectsBeside(props.rect.w, true) ? undefined : e.collects;
  const more = collects === undefined || collectsBeside(props.rect.w, props.phone === true) ? 0 : COLLECTS_H;
  const ult = e.ultimates.length === 0 ? "" : ` ${ultimateWords(e.ultimates)}: ${e.ultimates.length === 1 ? `an ${ULTIMATE}` : `${e.ultimates.length} ${ULTIMATE}s`}.`;
  const tip = useTip({ title: `Land on ${props.name(e.foe ?? 0)}: ${whole(deals)} damage`, line: `${e.words}${ult}${took === "" ? "" : ` ${took}.`}${e.goesOn === true ? "" : ` ${afterLine(e, props.hp ?? null)}`}` });
  // Its foe first: a mark never stands at an empty spot (ui/presence.ts). It goes along with it, as its plate and its intent do.
  const arrived = useAlong(FIG.foe(e.foe ?? 0));
  const phone = props.phone === true, over = props.over === true;
  // One that does nothing at all to anybody has no light and no word of praise. Regression (2026-12-23, seen on film: four
  // spins on a line of no points): every sign said ULTIMATE and LAND 0 in the colour of what is worth doing.
  const idle = deals === 0 && e.took.length === 0 && e.letsGo === 0 && e.trick === undefined && !e.wins && !e.brings;
  const fatal = endsHer(e.after, props.hp ?? null), aimed = props.aimed === true, ready = props.ready === true && !fatal && !aimed && !idle;
  const lit = ready || props.ringed === true;
  const also = alsoFall(e);
  const twice = e.took.some((x) => x.uid === e.foe && x.twice === true);
  const then = props.then ?? null;
  /** What it leaves him at, the health he gets up with and who goes with him, as they are or as the card makes them. */
  const row = { leaves: then?.leaves ?? leavesAt(e, props.foeHp), up: then === null ? upAt(e) : then.up, also: then?.also ?? also.length };
  const known = (n: N | null): number | null => (n === UNSURE ? 0 : n);
  const size = landSizes(props.rect.w, deals, props.foeHp, known(row.leaves) ?? 0, known(row.up), phone, Math.max(also.length, known(row.also) ?? 0), then === null ? twice : then.down === true && row.up !== null, over);
  const thenDeals = then === null || then.deals === null ? undefined : then.deals === UNSURE ? UNSURE : dealt(then.deals, phone);
  const steps = (thenDeals !== undefined && thenDeals !== dealt(deals, phone)) || props.then === null;
  const thenSize = then === null || typeof then.deals !== "number" ? size.deals : Math.min(size.deals, landSizes(props.rect.w, then.deals, props.foeHp, 0, null, phone).deals);
  const wasBy: Aside = { to: "left", size: 0.68, gap: phone ? 3 : 6 };
  // With no word to give way, both are drawn small enough for the button, in its middle.
  const both = ((): CSSProperties => {
    if (!steps || size.word || typeof thenDeals !== "string") return {};
    const [was, is] = [dealt(deals, phone).length * EM.digit * size.deals, thenDeals.length * EM.digit * thenSize];
    const left = was * wasBy.size + ARROW * wasBy.size * size.deals + (wasBy.gap ?? 0);
    const k = Math.min(1, (props.rect.w - signPad(phone) - (size.alsoUp ? alsoW(phone) : 0)) / (left + is));
    return { transform: `translateX(${(k * (was - is + left)) / 2}px) scale(${k})` };
  })();
  /** What a landing the card takes away would have done. */
  const gone: CSSProperties = props.then === null ? { opacity: 0.35 } : {};
  const told = (now: number | null, n: N | null, worse: Worse = "more"): CSSProperties => (now === n ? {} : wouldCome(wayInk(now ?? 0, n ?? 0, worse, ON_PAPER)));
  const goes = then === null ? goesWith(e) : then.goes === true;
  const sign = (n: N | null): ReactNode => (n === UNSURE ? <Glyph name="unknown" size={phone ? 11 : 15} /> : n);
  return (
    <ActionButton
      actionKey={e.key}
      tip={tip}
      // No tooltip lies over it, the line's own above all: it is what she reads the line for (shell `placeTip`).
      attrs={{ "data-tip-clear": "", ...LANDS_THROUGH, "data-land": FIG.foe(e.foe ?? 0), [ATTR.goesWith]: FIG.foe(e.foe ?? 0), ...(e.ultimates.length > 0 ? { "data-ultimate": e.ultimates.join(" ") } : {}), ...(ready ? { "data-ready": "true" } : {}), ...(idle ? { "data-idle": "true" } : {}), ...(props.ringed === true ? { "data-ringed": "true" } : {}) }}
      style={{ ...at({ ...props.rect, h: props.rect.h + more }), boxSizing: "border-box", minWidth: 0, minHeight: 0, padding: 0, borderRadius: 10, background: lit ? "var(--hot)" : idle ? "color-mix(in srgb, var(--paper) 55%, var(--game-iron))" : "var(--paper)", color: lit ? "var(--on-hot)" : "var(--on-paper)", border: `${phone ? "2px" : "var(--stroke-heavy)"} solid ${lit ? "var(--ink)" : aimed || idle ? "var(--game-iron)" : fatal ? WORSE_INK : "var(--hot)"}`, display: "flex", flexDirection: "column", gap: phone ? 1 : isFlat(props.rect.w, phone) ? 2 : 0, alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", zIndex: "var(--z-live)", pointerEvents: aimed ? "none" : "auto", ...(props.fell && !aimed ? { outline: `${phone ? 2 : 3}px solid ${lit ? "var(--ink)" : "var(--hot)"}`, outlineOffset: phone ? 0 : -1 } : {}), ...(ready ? { animation: "skate-land-ready 1.5s ease-in-out infinite" } : {}), ...(props.ringed === true ? { outline: "3px solid var(--hot)", outlineOffset: 4 } : {}), ...arrivedStyle(arrived), ...(aimed ? { opacity: 0.5 } : {}) }}
    >
      {ready && <style>{PULSE}</style>}
      <span ref={props.mark} hidden />
      <LandRows
        wide={props.rect.w}
        phone={phone}
        alsoUp={size.alsoUp}
        deals={
          <span className="display" style={{ display: "inline-flex", alignItems: "baseline", gap: phone ? 4 : 7, fontSize: phone ? 12 : "var(--fs-md)", lineHeight: 1, ...both }}>
            {size.word && <span style={steps ? { opacity: 0 } : {}}>{LAND}</span>}
            {/* What it deals now goes where the word stood. */}
            <Num now={dealt(deals, phone)} would={props.then === null ? "" : thenDeals} by={wasBy} ink={wayInk(deals, then?.deals ?? undefined, "less", ON_PAPER)} size={thenSize} attrs={{ "data-value-of": e.foe === null || dealt(deals, phone) !== String(deals) ? undefined : VALUE.lands(e.foe) }} style={{ fontSize: size.deals, lineHeight: 1 }} />
          </span>
        }
        leaves={
          /* On Velvet at 1 no health moves: what the landing does is let the Receiver out of her. */
          <span className="display" data-leaves={leavesAt(e, props.foeHp)} style={{ ...gone, display: "inline-flex", alignItems: "center", gap: phone ? 2 : 4, fontSize: size.leaves, lineHeight: 1, whiteSpace: "nowrap" }}>
            {e.brings ? (
              <Glyph name={thingGlyph("receiver")} size={phone ? 16 : 26} />
            ) : (
              <>
                {size.heart && <Glyph name="health" size={phone ? 11 : 15} {...(lit ? { style: ON_LIT } : {})} />}
                {props.foeHp} {!size.brief && <>→ <span key={`${row.leaves}${goes}`} {...(goes ? { "data-goes": "" } : {})} style={told(leavesAt(e, props.foeHp), row.leaves)}>{goes ? <Glyph name="falls" size={phone ? 11 : 15} {...(lit ? { style: ON_LIT } : {})} /> : sign(row.leaves)}</span></>}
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
        harm={<LandHarm end={e} hp={props.hp ?? null} phone={phone} wide={harmWide(props.rect.w, phone, also.length > 0 || row.also !== 0, collects !== undefined)} then={then} />}
        collects={collects !== undefined && <LandCollects of={collects} phone={phone} style={gone} />}
      />
      {/* One that does nothing says nothing of itself, and on a phone they go where there is no room for them. */}
      {!idle && props.tags !== false && (
        <span style={phone ? { position: "absolute", left: 0, right: 0, bottom: `calc(100% + ${props.tagsOver ?? 0}px)` } : { position: "absolute", left: 0, right: 0, top: `calc(100% + ${UNDER_OFF}px)`, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <EdgeMarks end={e} then={then} phone={phone} inRow={!phone} beside={props.tagsOver === undefined ? undefined : 0} />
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
export function LandComes(props: { readonly then: EndNumbers | null; readonly rect: Rect; readonly foeHp: number; readonly hp: number | null; readonly phone?: boolean; readonly over?: boolean }) {
  const { then, rect, foeHp } = props;
  const phone = props.phone === true;
  if (then === null) return null;
  const n = (x: N, most: number): number => (x === UNSURE ? most : x);
  const deals = n(then.deals ?? 0, 0);
  const also = n(then.also, 0);
  const size = landSizes(rect.w, deals, foeHp, n(then.leaves, foeHp), then.up === null ? null : n(then.up, foeHp), phone, also, then.down === true && then.up !== null, props.over === true);
  const sign = (x: N): ReactNode => (x === UNSURE ? <Glyph name="unknown" size={phone ? 11 : 15} /> : x);
  const end = { goesOn: then.goesOn === true, wins: then.wins === true, after: sureAfter(then.after), ...(then.own === UNSURE || then.own === 0 ? {} : { own: then.own }) };
  return (
    <span aria-hidden="true" data-would-land="" data-tip-clear="" className="display" style={{ ...at(rect), boxSizing: "border-box", borderRadius: 10, background: "var(--game-iron)", color: "var(--paper)", border: `2px dashed ${WOULD_INK}`, display: "flex", flexDirection: "column", gap: phone ? 1 : isFlat(rect.w, phone) ? 2 : 0, alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", lineHeight: 1, zIndex: "var(--z-live)", pointerEvents: "none", animation: wouldCome().animation }}>
      <LandRows
        wide={rect.w}
        phone={phone}
        alsoUp={size.alsoUp}
        deals={
          <span style={{ display: "inline-flex", alignItems: "baseline", gap: phone ? 4 : 7, fontSize: phone ? 12 : "var(--fs-md)" }}>
            {size.word && <span>{LAND}</span>}
            <span style={{ fontSize: size.deals, color: WOULD_INK }}>{then.deals === UNSURE ? sign(UNSURE) : dealt(deals, phone)}</span>
          </span>
        }
        leaves={
          <span style={{ display: "inline-flex", alignItems: "center", gap: phone ? 2 : 4, fontSize: size.leaves }}>
            {size.heart && <Glyph name="health" size={phone ? 11 : 15} />}
            {foeHp} {!size.brief && <>→ <span style={{ color: WOULD_INK }}>{then.goes === true ? <Glyph name="falls" size={phone ? 11 : 15} /> : sign(then.leaves)}</span></>}
            {then.up !== null && (
              <>
                <Glyph name="gets_up" size={phone ? 10 : 14} />
                {sign(then.up)}
                {then.down === true && " → 0"}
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

/** How far what stands on a button's top edge is off it, or on a desk's landing off its foot; and how high it is on a phone. */
const EDGE_OFF = 5, UNDER_OFF = 3, EDGE_H = 17;

/**
 * The row of what else an end does is as wide as its button and no wider: one that has no room there wraps away under it
 * and is left to the button's tooltip, the spot's trick last of them. With five foes standing, one's star lay under the
 * next one's trick (2026-12-23).
 */
const ON_EDGE = { display: "flex", flexWrap: "wrap", alignItems: "center", rowGap: 12, width: "max-content", maxWidth: "100%", overflow: "clip", overflowClipMargin: 4 } as const satisfies CSSProperties;
/**
 * What else an end of the turn does, a picture each, on the top edge of its button: the spot's trick, by the place's own
 * thing, with what it does and pays where that has a number of its own; the run's longest line, with how many tricks
 * (`mechanics/line/hand.ts`: the golden hand comes for it); and an Ultimate it lands, by its star. They are explained by the
 * button's own tooltip. `beside`: they end this far in from the button's right, where something stands over it. `inRow`:
 * they hang in a row, under a landing's sign on the stone. `then`: with the card looked at, which may spoil one, bring it or
 * change its number. A mark the whole fight is about (`SpotMark.most`) stands there large, by the thing alone.
 * Regression (2026-12-23, by finger at 844 by 390): "Down the stairs" lay over half of UNDO, whose word read "NDO"; and an
 * Ultimate stood in a phone's button as a row of its own, which pushed what the landing costs her out under the foe's plate.
 */
export function EdgeMarks(props: { readonly end: Pick<End, "trick" | "longest"> & Partial<Pick<End, "ultimates" | "after">>; readonly then?: EndNumbers | null; readonly phone?: boolean; readonly beside?: number | undefined; readonly inRow?: boolean; /** How far over the button they stand, past their own distance. */ readonly up?: number }) {
  const { then = null } = props, p = props.phone === true, px = p ? 13 : 19;
  // What the place takes of her health is on the button already where nothing else takes any with it.
  const e = isAll(props.end.trick, props.end.after?.takes) && (then === null || (then.after !== UNSURE && then.mark === `\u2212${then.after?.takes}`)) ? { ...props.end, trick: undefined } : props.end;
  const best = bestLine(e, then), was = e.longest ?? 0, will = longestThen(e, then), stars = e.ultimates?.length ?? 0;
  if (e.trick === undefined && best === 0 && stars === 0) return null;
  const most = e.trick?.mark?.most === true, tall = p ? (most ? 23 : EDGE_H) : most ? 40 : 25;
  const mark = then?.mark ?? null, becomes = mark === null || mark === e.trick?.mark?.n ? undefined : mark;
  const chip = (more: CSSProperties, goes = false, comes = false): CSSProperties => ({ position: "relative", display: "inline-flex", alignItems: "center", gap: p ? 2 : 4, boxSizing: "border-box", height: p ? EDGE_H : 25, padding: p ? "0 3px" : "0 6px", borderRadius: 4, border: "2px solid var(--ink)", whiteSpace: "nowrap", ...more, ...(goes ? { opacity: 0.45 } : {}), ...(comes ? { animation: wouldCome().animation } : {}) });
  return (
    <span className="display" data-edge="" style={{ ...ON_EDGE, justifyContent: props.beside === undefined ? "center" : "flex-end", height: tall, columnGap: p ? 2 : 4, fontSize: p ? PHONE.text : "var(--fs-sm)", lineHeight: 1, zIndex: 1, ...(props.inRow === true ? {} : { position: "absolute", bottom: `calc(100% + ${EDGE_OFF + (props.up ?? 0)}px)`, ...(props.beside === undefined ? { left: "50%", transform: "translateX(-50%)" } : { right: props.beside }) }) }}>
      {e.trick !== undefined && (
        <span data-does-trick={e.trick.thing} style={chip({ background: "var(--paper)", color: "var(--on-paper)", borderColor: "var(--hot)", ...(most ? { height: tall, fontSize: p ? 16 : 28, gap: p ? 3 : 6, padding: p ? "0 5px" : "0 10px", borderRadius: 6 } : {}) }, then?.trick === false)}>
          <Glyph name={thingGlyph(e.trick.thing)} size={most ? (p ? 17 : 31) : px + 2} />
          {e.trick.mark !== undefined && !most && <Glyph name={markGlyph(e.trick.mark)} size={px} />}
          {e.trick.mark?.n !== undefined && (becomes === undefined ? e.trick.mark.n : <span data-would={becomes} style={wouldCome(becomes === UNSURE ? ON_PAPER.would : wayInk(Number(e.trick.mark.n), Number(becomes), "more", ON_PAPER))}>{becomes === UNSURE ? <Glyph name="unknown" size={most ? (p ? 14 : 26) : px} /> : becomes}</span>)}
          {e.trick.pays?.map((x, i) => <Pay key={i} pay={x} size={px} />)}
        </span>
      )}
      {best > 0 && (
        <span data-best-line={best} style={chip({ background: "var(--game-brass)", color: "var(--ink)" }, will < was, will > was)}>
          <Glyph name="trick" size={px} />
          {best}
        </span>
      )}
      {stars > 0 && (
        <span data-stars={stars} style={chip({ background: "var(--game-spin)", color: "var(--ink)" })}>
          <Glyph name="ultimate" size={px} />
          {stars > 1 && `×${stars}`}
        </span>
      )}
    </span>
  );
}
/** Whether a trick only costs her health, and that is the whole of what the end takes. */
const isAll = (trick: End["trick"], takes: number | undefined): boolean => trick?.mark?.does === "costs" && trick.pays === undefined && trick.mark.most !== true && trick.mark.n === `\u2212${takes}`;
/** One pay as its pictures and its number. */
function Pay(props: { readonly pay: SpotPay; readonly size: number }) {
  const { glyphs, n } = payMark(props.pay);
  return (
    <>
      {glyphs.map((g) => (
        <Glyph key={g} name={g} size={props.size} />
      ))}
      {n}
    </>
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
      <Glyph name="skate" size={24} />
      <span className="display">{SKATE_WITH_HER}</span>
    </ActionButton>
  );
}

/** The sticker's width: the band's right column holds it beside UNDO (table.tsx `END_W`). */
export const STICKER_W = 150;

/**
 * What a ride comes to, under the pointer: a line for each thing that takes of her health, which add up to the number the
 * sticker says; what it takes besides; and what else it does, in the line's own words. Where a move of theirs is hidden it
 * says that, and where the ride takes all she has, what becomes of her.
 */
export function rideLines(end: Pick<End, "after" | "made" | "rides">, hp: number | null, anyway = false): readonly string[] {
  const a = end.after, more = end.rides?.more ?? "";
  if (a === null || a.bail !== undefined) return [afterLine(end, hp), ...(a === null || more === "" ? [] : [more])];
  const said = (end.made ?? []).map(({ why, n, name }): string => {
    switch (why) {
      case "hits": return `Hits take ${n}${a.blocked > 0 ? " past your Block" : ""}.`;
      case "closes": return `They close in for ${n}. It doubles each turn${anyway ? ", and Block doesn't stop it" : " you don't land"}.`;
      case "falls": return `You wipe out: ${n} more.`;
      case "hangs": return `What was hanging over you lands: ${n}.`;
      case "asks": return `${name ?? "The ride"} takes ${n}.`;
      case "mends": return `You get ${n} back.`;
    }
  });
  const fell = a.wipeOut && !(end.made ?? []).some((x) => x.why === "falls");
  const energy = end.rides?.energy ?? null;
  return [
    ...(said.length > 0 ? said : [a.blocked > 0 ? "Your Block holds all of it." : "You take nothing."]),
    ...(fell ? [energy === null ? "You wipe out, at no cost this time." : "You wipe out."] : []),
    ...(energy === null ? [] : [`You have ${energy} energy next turn.`]),
    ...(a.grip > 0 ? [`You lose ${a.grip === 1 ? "a Grip" : `${a.grip} Grip`}.`] : []),
    ...(a.coin > 0 ? [`You lose ${a.coin} coin.`] : []),
    ...(more === "" ? [] : [more]),
    ...(endsHer(a, hp) ? [afterLine(end, hp)] : []),
  ];
}

/** What riding on takes off them, as the sticker says it: each kind of foe it takes as much from, with how much off each, how many they are, and how many of those it puts down. */
export type RideHurts = readonly { readonly foe: string; readonly n: number; readonly of: number; readonly down: number }[];
export function rideHurts(e: Pick<End, "took">, foeOf: (uid: number) => string): RideHurts {
  const out: { foe: string; n: number; of: number; down: number }[] = [];
  for (const t of e.took) {
    const n = t.hp + (t.healed ?? 0), foe = foeOf(t.uid);
    if (n <= 0) continue;
    const down = t.goes === true || (t.falls && (t.up === undefined || t.twice === true)) ? 1 : 0;
    const same = out.find((x) => x.foe === foe && x.n === n);
    if (same === undefined) out.push({ foe, n, of: 1, down });
    else Object.assign(same, { of: same.of + 1, down: same.down + down });
  }
  return out;
}

/**
 * That in a landing's own paper, which is theirs as its iron is hers: his picture, what it takes off him and the sign for
 * one who falls. It stands in the sticker over what the ride takes off her, and on its top edge on a phone (`style`),
 * where the sticker has no room for a third row. `then`: with the card looked at.
 */
function RideHurtsRow(props: { readonly now: RideHurts; readonly then: EndNumbers["hurts"] | undefined; readonly wide: number; readonly most: number; readonly style?: CSSProperties | undefined }) {
  const { now, most } = props;
  const then = props.then === undefined ? now : props.then;
  const said = then !== UNSURE && then.length === 0 ? now : then;
  if (said !== UNSURE && said.length === 0) return null;
  const falls = (x: RideHurts[number]): string => (x.down === 0 || x.of === 1 ? "" : String(x.down));
  const many = (x: RideHurts[number]): string => `−${figure(x.n)}${x.of === 1 ? "" : ` ×${x.of}`}`;
  const em = said === UNSURE ? 1 : said.reduce((n, x) => n + 1.9 + (many(x) + falls(x)).length * EM.digit + (x.down === 0 ? 0 : 1.2), 0);
  const size = Math.min(most, Math.floor((props.wide - 8) / em));
  const look: CSSProperties = then === UNSURE || JSON.stringify(then) === JSON.stringify(now) ? {} : then.length === 0 ? WOULD_GO : wouldCome(ON_PAPER.would);
  return (
    <span className="display" data-ride-hurts="" style={{ display: "inline-flex", alignItems: "center", gap: "0.35em", whiteSpace: "nowrap", lineHeight: 1, padding: "1px 4px", borderRadius: 5, background: "var(--paper)", color: "var(--on-paper)", fontSize: size, ...props.style, ...look }}>
      {said === UNSURE ? (
        <Glyph name="unknown" size={size} />
      ) : (
        said.map((x, i) => (
          <span key={i} data-hurts={`${x.foe}:${x.n}:${x.of}:${x.down}`} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
            <FoeSign foe={x.foe} size={Math.round(size * 1.4)} />
            {many(x)}
            {falls(x)}
            {x.down > 0 && <Glyph name="falls" size={size} />}
          </span>
        ))
      )}
    </span>
  );
}

/** Whether an end of the turn takes all the health she has: what does that never stands in the colour of what she wants, however little else is left to do. */
const endsHer = (a: End["after"], hp: number | null): boolean => a !== null && hp !== null && hp > 0 && (a.takes >= hp || a.bail !== undefined);

/**
 * Why she cannot ride, as the sign that hangs over the sticker while it is off: the whistle, or the landing that has to
 * come first; none while something else on the page waits for her and is lit. A disabled control that moves the turn on
 * says why on the screen, not only in its tooltip (L100).
 */
export function offSign(line: (Pick<LineView, "marks"> & Partial<Pick<LineView, "crowd">>) | null, choosing = false): GlyphName | null {
  if (choosing || asksFirst(line)) return null;
  return line?.marks.whistled === true ? "whistled" : "land";
}

/** Whether somebody waits for her answer before anything else is done (the last fight's crowd). */
export const asksFirst = (line: Partial<Pick<LineView, "crowd">> | null): boolean => (line?.crowd?.asks ?? null) !== null;

/** How a turn with a line open ends while she cannot ride: the line landed on one of them. */
export const LAND_TO_END = `Drag your line onto one of them, or press ${LAND} by its health, to end your turn.`;

/** The god trick a ride takes, by the line's lead (2.5; line/words.ts `GOD_TRICK_NAME`), named on the sticker's tooltip: spin's, the 720, is a landing's. */
const RIDE_TRICK = (k: Kind): string | null => (k === "spin" ? null : GOD_TRICK_NAME[GOD_TRICK_OF[k]]);

/** Why she can't ride on: its picture over the button that is off, with the button's own words. */
function OffSign(props: { readonly id: string; readonly glyph: GlyphName; readonly says: string; readonly size: number; readonly style: CSSProperties }) {
  const tip = useTip({ title: "Not now", line: props.says }, { focusable: false });
  return (
    <span {...tip} id={props.id} data-off-sign={props.glyph} role="img" aria-label={props.says} style={props.style}>
      <Glyph name={props.glyph} size={props.size} />
    </span>
  );
}

/**
 * The kicktail sticker: the end of the turn that is not a landing, riding on. It carries `turn.sticker` (the newest
 * turn's: the control is what is legal now), says "Ride on" and, in one number and the sign a landing's is in, all the
 * health she loses by it, over it what it takes off them (`rideHurts`); what hers is made of, and what else the ride does, are behind its hover (`rideLines`, LN502),
 * and it claims what the step takes off her. Regression (2026-12-23, a stranger's report): "-13 and -4 with a different
 * sign for each. I read 13 and lost 17." `ready`: there is nothing left to play, so it is lit. While she cannot ride it is off, and why stands
 * over it (L100); `noteBeside` (a phone) stands why beside what stands over the sticker instead, that many px in from its
 * right edge, on at most two lines: on a phone UNDO stands right over the sticker, and the words over it took UNDO from a
 * finger (T7 r5, the verifier's finding 1: UNDO gave 48 by 14 under "Whistled: land the line").
 *
 * While a card waits for her to choose (`choosing`), that is what holds it.
 *
 * While the turn she ended plays out (`playing`) it says nothing of what comes after, whether that is her next turn or
 * the fight won: it is drawn quiet, without a number, and with no turn to come it is a picture of itself alone.
 */
export function Sticker(props: { readonly turn: LineTurn | null; /** Those who stand against her, for what the ride takes off them. */ readonly foes?: readonly { readonly uid: number; readonly name: string; readonly foe: string }[]; /** They have had enough of her, and close in though she lands (`LineView.closing`). */ readonly anyway?: boolean; /** What the ride would come to with the card looked at (`LandMark`). */ readonly then?: EndNumbers | null | undefined; readonly open: boolean; readonly lead?: Kind | null; readonly offSign?: GlyphName | null; readonly choosing?: boolean; /** Somebody waits for her answer (`asksFirst`). */ readonly asked?: boolean; readonly over?: boolean; readonly playing?: boolean; readonly ready?: boolean; readonly hp?: number | null; readonly noteBeside?: { readonly right: number; readonly gap: number; readonly room: number } }) {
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
  const foe = (uid: number) => props.foes?.find((x) => x.uid === uid);
  const hurts = end === null ? [] : rideHurts(end, (uid) => foe(uid)?.foe ?? "");
  const line = off ?? (end === null ? "Ends your turn." : [...(hurts.length === 0 || end.trick !== undefined ? [] : [`${capitalize(tookWords(end.took, (uid) => foe(uid)?.name ?? "one of them"))}.`]), ...rideLines(end, hp, props.anyway), ...(trick === null || end.words.includes(trick) ? [] : [`${trick} covers it.`])].join("\n"));
  const tip = useTip({ title: `${RIDE_ON}: ends your turn`, line, key: "E" });
  const takes = end?.after?.takes ?? null;
  const priced = quiet ? null : end;
  const then = priced === null ? undefined : props.then;
  const thenAfter = then == null ? undefined : sureAfter(then.after);
  const thenOwn = then == null || then.own === UNSURE ? undefined : then.own;
  // What it took until now steps aside to the left, where the bolts are.
  const moves = priced === null ? {} : harmMoves(harmOf(priced.after, hp, priced.own), thenAfter === undefined ? null : harmOf(thenAfter, hp, thenOwn), 15, 18, STICKER_W - 20);
  const lit = off === null && !quiet && !fatal && props.ready !== false;
  // With what it takes off them it has three rows, which the least height of it has no air for.
  const rows = priced !== null && props.noteBeside === undefined && (hurts.length > 0 || (then?.hurts ?? []).length > 0);
  const look: CSSProperties = { position: "relative", boxSizing: "border-box", width: STICKER_W, minWidth: STICKER_W, minHeight: 64, padding: `${rows ? 6 : 0}px 8px ${rows ? 6 : 0}px 24px`, display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5, fontSize: "var(--fs-lg)", whiteSpace: "nowrap", borderRadius: "34px 10px 10px 34px", ...(off !== null ? { background: "var(--ink)", color: "var(--hot)", border: "var(--stroke) dashed var(--hot)" } : lit ? { background: "var(--hot)", color: "var(--on-hot)", border: "var(--stroke) solid var(--ink)" } : { background: "var(--game-iron)", color: "var(--paper)", border: fatal && !quiet ? `2px solid ${WORSE_INK}` : "var(--stroke) solid var(--game-iron-edge)" }) };
  const body = (
    <>
      {/* The kicktail's two truck bolts. */}
      <span aria-hidden="true" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", display: "flex", flexDirection: "column", gap: 10, ...(moves.transform === undefined ? {} : { opacity: 0 }) }}>
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor" }} />
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor" }} />
      </span>
      <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 5, lineHeight: 1 }}>
        <Glyph name={off === null ? "ride" : "no-ride"} size={18} />
        {RIDE_ON}
      </span>
      {priced !== null && props.noteBeside === undefined && <RideHurtsRow now={hurts} then={then?.hurts} wide={STICKER_W - 36} most={16} style={{ marginLeft: -4 }} />}
      {priced !== null && (
        <span className="display" data-ride-takes={takes ?? "unknown"} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--fs-md)", lineHeight: 1, ...(fatal ? { color: WORSE_INK } : {}), ...moves }}>
          <Harm after={priced.after} own={priced.own} thenOwn={thenOwn} hp={hp} glyph={15} {...(lit ? { ink: ON_LIT } : {})} then={thenAfter} />
        </span>
      )}
      {priced?.trick !== undefined && <EdgeMarks end={{ trick: priced.trick, after: priced.after }} then={then ?? null} phone={props.noteBeside !== undefined} beside={props.noteBeside?.right} />}
      {priced !== null && props.noteBeside !== undefined && <RideHurtsRow now={hurts} then={then?.hurts} wide={props.noteBeside.room} most={PHONE.text} style={{ position: "absolute", right: props.noteBeside.right, bottom: `calc(100% + ${EDGE_OFF + (priced.trick === undefined ? 0 : EDGE_H + 2)}px)` }} />}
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
    <ActionButton actionKey={key} tip={tip} reason={off ?? undefined} moveOn="end-turn" control={CONTROL.endTurn} attrs={off === null || props.offSign === null ? undefined : { "aria-describedby": whyId }} style={look}>
      {body}
    </ActionButton>
  );
  if (off === null) return button;
  return (
    <span style={{ position: "relative", display: "inline-flex" }}>
      {button}
      {props.offSign !== null && (
        <OffSign id={whyId} glyph={props.offSign ?? "land"} says={off} size={props.noteBeside === undefined ? 26 : 16} style={{ position: "absolute", ...(props.noteBeside === undefined ? { right: 0, bottom: "calc(100% + 8px)", padding: "2px 8px" } : { right: props.noteBeside.right, bottom: `calc(100% + ${props.noteBeside.gap}px)`, padding: "1px 5px" }), display: "inline-flex", background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke) solid var(--ink)", borderRadius: 6 }} />
      )}
    </span>
  );
}
