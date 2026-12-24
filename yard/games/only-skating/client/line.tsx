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
/** Four of a kind in the line (LN509): landed, whoever on, that is an Ultimate. Its sign stands before the total, and the words are the line's own. */
export function UltimateSign(props: { readonly bar: LineView["bar"]; readonly px: number }) {
  const kinds = ultimatesOn(props.bar, ULTIMATE_AT);
  return kinds.length === 0 ? null : <span data-ultimate-sign={kinds.join(" ")} style={{ display: "inline-flex", flex: "none", color: "var(--game-spin)" }}><Glyph name="ultimate" size={props.px} /></span>;
}
/** What the line says of it. */
export const ultimateWords = (bar: LineView["bar"]): string => ultimatesOn(bar, ULTIMATE_AT).map((k) => ` Four ${KIND_NAME[k].many}: landed, that is an ${ULTIMATE}.`).join("");
const ULTIMATE_PX = 26;
/** The size the counts are written at, which the widths of a figure and a sign are for. */
const COUNT_PX = 20;

/**
 * The room the row takes beside its chips: its padding, and the points with their multiplier and the plain
 * cards' once dealt. Every number has a longest form (sum.tsx `figure`), so it has a most.
 */
export function countsW(v: Pick<LineView, "times" | "points" | "bar">, dealt: boolean): number {
  return 24 + (dealt ? sumW(sumOf(v)) + (ultimatesOn(v.bar, ULTIMATE_AT).length > 0 ? ULTIMATE_PX + GAP : 0) : 32) + GAP;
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
    line: open ? (ends.size > 0 ? "Drag it onto the one you want to hit to land it there, or ride on." : "Ride on to end your turn.") + ultimateWords(v.bar) : "Every card you play goes in here. Nothing hits until you land it.",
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
        {props.dealt && <UltimateSign bar={v.bar} px={ULTIMATE_PX} />}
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
