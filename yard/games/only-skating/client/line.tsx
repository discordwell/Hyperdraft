// The line and its ends (T7 r1, the fight unit, 2026-12-14; brought to the T4 r4 rules by unit client, 2026-12-20;
// shape.tsx `End`, `LineTurn`). The mechanic page's sections 2.1 to 2.6:
//
// - `Line`, under Scuff's plate, in two rows. Its top row: a chip for each card in the line (its kind's symbol and its points), the line's points, the bar of
//   four kinds (each kind's symbol and count, the lead ringed), Grip beside it (LN600), the closing-in hit, what Dead Hang
//   holds and the sand. Over it, the counter (2.6, LN615): "Land 2 more grinds to clear the debt", and what a debt
//   asks whose Bailiff is not on the stage (asks.tsx). It is the zone a trick flies to (`data-zone="line"`) and the control a landing's
//   drag starts on (`data-control="line"`): dragged onto a foe, it lands there, and while it is held every foe it can land
//   on is ringed (LN503).
// - The words of an end of the turn, and its claims (`data-says`), the engine's own step on a copy (turn.tsx): what LAND
//   (land.tsx) and RIDE ON (tail.tsx) say under the pointer.
//
// Words at rest: the counter's. Every number is the engine's, every other sentence behind a hover.
//
// T7 r5 (the fight unit, 2026-12-20; LN496, LN606): each thing of the line that has a meaning anchors its term (shape.tsx
// `TERM`, wiki/terms.ts): each kind on the bar, whose popout says first what the kind is for, as a small tutorial would
// (the term's own short, else `KIND_FOR`), Grip, the closing-in hit, what Dead Hang holds, the line's points and the
// counter, by the feat it counts toward. A hover opens its words, a mouse's click opens its wiki page, and a finger's
// popout carries the way to it (`useTermTip`). The counter's words mark the rule words they hold (the shell's `Words`).

import type { CSSProperties, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { ActionKey, CardFace, FigureId, PlateModel, Rect } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { designRect, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { TipProps, TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { TAKES_CLICKS, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { termPage, useTerms } from "../../../packages/shell/src/wiki/terms.ts";
import { drags } from "../../../packages/shell/src/ui/drag.ts";
import { story } from "../bible/story.ts";
import { staleLine } from "../mechanics/line/stale.ts";
import { KIND_WORD } from "../mechanics/line/words.ts";
import type { Lot, SpotArrival, SpotMark, Symbols, TimesPart } from "../mechanics/types.ts";
import { FoeSign } from "./stop-figure.tsx";
import { GOD_TRICK_OF } from "../mechanics/types.ts";
import { PicturePlus } from "./card-plus.tsx";
import type { KindPart } from "./sum.tsx";
import { SumParts, figure, partsSaid, whole, wholeFigure } from "./sum.tsx";
import { FRAMED_EDGE, KIND_INK } from "./skin.tsx";
import type { Aside, N, Takes } from "./num.tsx";
import { Num, UNSURE, WORSE_ON_PAPER, wayInk, wouldCome } from "./num.tsx";
import { PACE, pageRate } from "./pace.ts";
import { markGlyph } from "./place-marks.ts";
import { cornerSizes, marginOf } from "./margins.ts";
import type { Numbers } from "./would.ts";
import type { End, FightLayout, GlyphName, Kind, LineTurn, LineView, Took } from "./shape.tsx";
import { CONTROL, DROP, FIG, KINDS, TERM, VALUE, ZONE, foeOfFigure, kindGlyph, ultimatesOn } from "./shape.tsx";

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

/** What one who steps in does, by the sign his own kind wears for it (foe-signs.ts `MECH_GLYPH`). A rope with no kind yet is on none of the four. */
const DEED_GLYPH: Readonly<Record<SpotArrival["does"], GlyphName>> = { lift: "shorthanded", rope: "no-trick", collect: "collect", frame: "framed", fee: "fee", hush: "hush", heckle: "heckled", grab: "grabbed", throw: "deck" };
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
const NEXT_IN = { off: 14, down: 53, room: [226, 283], row: 72, asks: 24, half: 104 } as const;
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
/** Where that begins, and what is said at the page's left ends (spot-sign.tsx). */
export const nextFrom = (wide: number): number => cornerSizes(wide, false).x - nextKept(wide);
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

/** What the line says of it. */
export const ultimateWords = (bar: LineView["bar"]): string => ultimatesOn(bar, ULTIMATE_AT).map((k) => ` Four ${KIND_NAME[k].many}: landed, that is an ${ULTIMATE}.`).join("");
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

/**
 * The line's own look: dark iron with bone letters and its worn edge, as every plate of the interface is (packet sections
 * 1 and 6: "the interface is dark iron and slate"). T7 r6 (looker-screen 5): it was a bone band, the brightest thing on
 * the fight, and the kinds' pale inks were faint on it.
 */
export const LINE_LOOK: CSSProperties = { background: "var(--game-iron)", color: "var(--paper)", border: "var(--stroke) solid var(--game-iron-edge)" };

/** Whether a card in her hand speaks of Grip: then what she holds of it matters, none too. */
export const speaksOfGrip = (hand: readonly { readonly text?: string | undefined }[]): boolean => hand.some((c) => /\bGrip\b/.test(c.text ?? ""));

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




/** The health the foe it is landed on gets back up with after it, or null where he stands or stays down. */
export const upAt = (e: Pick<End, "foe" | "took">): number | null => e.took.find((x) => x.uid === e.foe)?.up ?? null;


/** What a landing leaves the foe it is landed on at, as it hits (what their turn mends comes after). */
export const leavesAt = (e: Pick<End, "foe" | "took">, hp: number): number => {
  const t = e.took.find((x) => x.uid === e.foe);
  return t === undefined ? hp : t.falls ? 0 : Math.max(0, hp - t.hp - (t.healed ?? 0));
};









/** Whether an end of the turn takes all the health she has: what does that never stands in the colour of what she wants, however little else is left to do. */
const endsHer = (a: End["after"], hp: number | null): boolean => a !== null && hp !== null && hp > 0 && (a.takes >= hp || a.bail !== undefined);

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
