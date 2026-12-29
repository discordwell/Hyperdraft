// The words of her line and of the ends of a turn (shape.tsx `End`, `LineTurn`): what each kind is for, the sum in words,
// what LAND (land.tsx) and RIDE ON (tail.tsx) say under the pointer, and their claims (`data-says`), the engine's own step
// on a copy (turn.tsx). The line itself is drawn in kerb-line.tsx. Every number is the engine's.
//
// Each thing that has a meaning anchors its term (shape.tsx `TERM`, wiki/terms.ts): a hover opens its words, a mouse's
// click its wiki page, and a finger's popout carries the way to it (`useTermTip`).

import type { CSSProperties, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { CardFace, FigureId } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { TipProps, TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { TAKES_CLICKS, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { termPage, useTerms } from "../../../packages/shell/src/wiki/terms.ts";
import { drags } from "../../../packages/shell/src/ui/drag.ts";
import { story } from "../bible/story.ts";
import { KIND_WORD } from "../mechanics/line/words.ts";
import { Price, Splash, splashIn } from "./cost.tsx";
import { figure, whole } from "./sum.tsx";
import type { N } from "./num.tsx";
import { UNSURE } from "./num.tsx";
import { markGlyph } from "./place-marks.ts";
import type { End, GlyphName, Kind, LineTurn, LineView, Took } from "./shape.tsx";
import { DROP, FIG, KINDS, VALUE, foeOfFigure } from "./shape.tsx";
import { COSTS } from "./skin/palette.ts";
import { unit } from "./unit.ts";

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
 * A press on LAND or RIDE ON does what the button says though an explanation is open, which closes with it (ui/Tip.tsx
 * `tapWhilePinned`): nobody presses one of them to be rid of the words. Regression (played by thumb, 2026-12-24): it only
 * closed them, and a turn was thought ridden that was not; three taps rode once.
 */
export const ENDS_THROUGH = { "data-tip-through": "" } as const;
export const RIDE_ON = bibleWord("fight/end-turn", "Ride on");

/** Each kind's name, one and many, as the line's words say it (line/words.ts `KIND_WORD`), and as a title. */
export const KIND_NAME: Readonly<Record<Kind, { readonly one: string; readonly many: string; readonly title: string }>> = Object.fromEntries(
  KINDS.map((k) => [k, { ...KIND_WORD[k], title: KIND_WORD[k].one.charAt(0).toUpperCase() + KIND_WORD[k].one.slice(1) }]),
) as Record<Kind, { readonly one: string; readonly many: string; readonly title: string }>;

/**
 * What each kind is for, in a line, as a small tutorial says it (LN606; synthesis 2.2's hover words, kept as written).
 * Spin is damage (LN604), grind is Block (LN607), Hands give Grip (LN609), flip keeps the bar (LN610).
 */
const KIND_FOR: Readonly<Record<Kind, string>> = {
  spin: "Spin is the best for dealing large damage. Four is a 720.",
  grind: "Grind is Block.",
  hands: "Each hand trick gives one Grip. Grip lets you take a hit without wiping out.",
  flip: "Every flip goes in place of another symbol when the line decays.",
};

/**
 * What four of a kind on the bar do, beside the star that stands for it (2.5): what they are and what it does, and no
 * name of it before that. A fresh player (2026-12-24) read "Four Under" and "Ultimate" before anything had said what they are.
 */
export const GOD_TRICK_WORDS: Readonly<Record<Kind, string>> = {
  spin: "Four spins on the bar make the multiplier leap. Landed, that's a 720.",
  grind: "Four grinds on the bar, more than of any other kind: ride on, and your Block stays up.",
  hands: "Four hand tricks on the bar, more than of any other kind: ride on, and the closing-in hit hangs over you until you come down.",
  flip: "Four flips on the bar, more than of any other kind: ride on, and nothing comes off it.",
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
 * stands in a control's label, or the press lifted the line into a drag or went off it and came back. With no such term (no terms given, a part drawn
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
      // Regression (2026-12-24): a line no landing takes lifts nothing, and one pulled at and put back opened the wiki over the fight.
      onPointerLeave: (e: ReactPointerEvent<HTMLElement>) => {
        by.current = { type: "", lift: lifts };
        tip.onPointerLeave(e);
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

/** A number after a card, as the strip writes it. */
export const written = (n: N | undefined, sign = ""): string | undefined => (n === undefined ? undefined : n === UNSURE ? UNSURE : `${sign}${figure(n)}`);

/** What the line says of it. */
export const ultimateWords = (stars: LineView["stars"]): string => stars.map((k) => ` The star is for the four ${KIND_NAME[k].many}: landed, that is an ${ULTIMATE}.`).join("");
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
/** The line's sum in words, as the bar writes it, and what it lands for where every foe would take the same, or nobody can be landed on: "9 ×2.33 +4 = 25". */
export function sumWords(v: Pick<LineView, "times" | "points" | "lands" | "comes">): string {
  const s = sumOf(v);
  const written = !showsTricks(s) ? figure(s.plain) : `${figure(s.points)}${s.times === 1 ? "" : ` ×${figure(s.times)}`}${s.plain > 0 ? ` +${figure(s.plain)}` : ""}`;
  const deals = v.lands.length === 0 && v.comes !== null ? [v.comes.deals] : [...new Set(v.lands.map((l) => l.landing.deals))];
  return deals.length !== 1 || String(deals[0]) === written ? written : `${written} = ${whole(deals[0]!)}`;
}
/** What a card in hand is stamped with, by what playing it, or keeping it, would do now (fight.tsx `stampOf`). */
export type Stamp = { readonly glyph: GlyphName; readonly says: string | null; /** What it means, under the pointer and a held finger. */ readonly line: string; /** She can't play it this turn, whatever she pays. */ readonly barred?: true; /** The health it costs her that is on the stamp, and whether that is all she has. */ readonly takes?: number; readonly fatal?: true; /** The coin Bail Money pays for her if she plays it, that is on the stamp. */ readonly coin?: number; /** It scores nothing now, and the stamp has something else to say first. */ readonly nothing?: true; /** Its kind counts for nothing where she stands: its picture is out. */ readonly out?: true; /** What its picture is drawn in, where that says something. */ readonly ink?: string; /** What else is so of it, with a picture of its own. */ readonly also?: Pick<Stamp, "glyph" | "says" | "ink">; /** It is so from her next turn on, if a landing lets in who stands next (shut-out.tsx); `will`: such a landing is pointed at. */ readonly next?: "may" | "will" };

/** What is not so yet has loose edges, what is has whole ones, and what the landing pointed at makes so has them in their red. */
export const notYet = (next: "may" | "will" | undefined): CSSProperties => ({ background: "var(--ink)", color: "var(--paper)", border: next === "may" ? "2px dashed var(--paper)" : `2px solid ${next === "will" ? COSTS.theirs : "var(--hot)"}` });

/** What a stamp says on a card whose trick would score nothing now. */
export const NOTHING = "0";
/** On a card's place in the hand: its picture goes out (stickers.ts) for the turn she cannot play it in, and where its kind counts for nothing. */
export const darkened = (s: Stamp | null): Readonly<Record<string, string>> => (s?.barred === true ? { "data-roped": "" } : s?.out === true ? { "data-kind-out": "" } : {});
export const scoresNothing = (s: Stamp | null): boolean => s?.says === NOTHING || s?.nothing === true;
export type Box = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
/** Where a part of a card lies in what holds the card (`host`), before anything turns or scales it. */
export function boxIn(host: Element, part: HTMLElement): Box {
  let [x, y] = [0, 0];
  for (let k: HTMLElement | null = part; k !== null && k !== host; k = k.offsetParent as HTMLElement | null) (x += k.offsetLeft), (y += k.offsetTop);
  return { left: x, top: y, right: x + part.offsetWidth, bottom: y + part.offsetHeight };
}
/** How much lower their left end lies, as they lean, px. */
const LEANS = 3;
/** How large a stamp is, px: its picture, on a wide card and on a narrow one; and what it has her hit for, a splash as all that takes health of her is. */
const STAMP = { sign: { wide: 18, brief: 14 }, hit: { wide: 36, brief: 26 } } as const;
/**
 * Over a card in hand: what it has her hit for, or that it scores nothing now, or that it hurts to play, or it is what is
 * eaten if she keeps it. `brief`: on a narrow card a word stands alone and every number has its picture, and one that scores
 * nothing has that alone, whose sign says why: the 0 stands where its points do (signs.tsx `scoringNothing`), and never over
 * what it costs. Regression (2026-12-24, a first-time player): on a narrow card "+20" of a piece that comes down on her stood without
 * its splash and looked like a gain, and the "×2" of a card that goes twice without its board like that of a piece in the pool.
 */
export function HandStamp(props: { readonly stamp: Stamp; readonly left: number; readonly top: number; readonly brief?: boolean }) {
  const { stamp, brief = false, top } = props, { also } = stamp, size = brief ? "brief" : "wide", h = STAMP.hit[size], box = useRef<HTMLSpanElement>(null), two = also !== undefined;
  // Two of them reach down to what the card costs where its picture is low: they stand higher by as much, a little over the card's edge.
  useLayoutEffect(() => {
    const el = box.current, host = el?.offsetParent, card = el?.parentElement, wheel = card?.querySelector<HTMLElement>(".card-cost"), picture = card?.querySelector(".card-window");
    if (el == null) return;
    if (!two || host == null || wheel == null) return void (el.style.top = `${top}px`);
    const stands = (): void => void (el.style.top = `${top - Math.max(0, top + el.offsetHeight + LEANS - boxIn(host, wheel).top)}px`);
    stands();
    // A slim card lays its name on two lines once it has measured it, and its price is higher then.
    if (picture == null || typeof ResizeObserver === "undefined") return;
    const sees = new ResizeObserver(stands);
    sees.observe(picture);
    return () => sees.disconnect();
  });
  return (
    <span ref={box} data-stale="" {...(stamp.next === undefined ? {} : { "data-next-turn": stamp.next })} aria-hidden="true" className="display" style={{ ...unit(1), position: "absolute", left: props.left, top, display: "grid", justifyItems: "start", fontSize: "var(--fs-md)", lineHeight: 1, transform: "rotate(-8deg)", pointerEvents: "none", zIndex: 2 }}>
      {/* What the card brings to the multiplier leaves room for either (brings.tsx). */}
      {stamp.glyph === "hit" ? <Splash {...splashIn(h, stamp.says ?? "")} attrs={{ "data-stamp": "" }}>{stamp.says}</Splash>
        : stamp.glyph === "health" ? <Price comes={{ n: Number((stamp.says ?? "").replace(/^\u2212/, "")), fatal: stamp.fatal === true }} h={h} attrs={{ "data-stamp": "" }} />
        : <Board {...stamp} size={size} />}
      {also !== undefined && <Board {...also} size={size} under />}
    </span>
  );
}
/** A picture and what it says, on a little board. */
function Board(props: Pick<Stamp, "glyph" | "says" | "ink" | "next"> & { readonly size: "wide" | "brief"; /** Close under the splash: off the price, where three lines of words leave the picture low. */ readonly under?: boolean }) {
  const { glyph, says, size } = props, brief = size === "brief", sign = <Glyph name={glyph} size={STAMP.sign[size]} />;
  return (
    <span data-stamp="" style={{ display: "flex", alignItems: "center", gap: 2, padding: "1px 6px 1px 4px", ...(props.under === true ? { marginTop: -4 } : {}), ...notYet(props.next) }}>
      {props.next !== undefined && <Glyph name="turns" size={brief ? 12 : 16} />}
      {!(brief && says !== null && !/\d/.test(says)) && (props.ink === undefined ? sign : <span style={{ display: "contents", color: props.ink }}>{sign}</span>)}
      {brief && says === NOTHING ? null : says}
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

/** The health the foe it is landed on gets back up with after it, or null where he stands or stays down. */
export const upAt = (e: Pick<End, "foe" | "took">): number | null => e.took.find((x) => x.uid === e.foe)?.up ?? null;


/** Whether he is out of the fight with it: gone, or down and not up again. */
export const outOf = (t: Took): boolean => t.goes === true || (t.falls && (t.up === undefined || t.twice === true));

/** What he is hit for, whatever their turn gives him back. */
export const hitOf = (t: Took): number => t.hit ?? t.hp + (t.healed ?? 0);

/** What a landing leaves the foe it is landed on at, as it hits (what their turn mends comes after); none of one who is out of the fight with it. */
export const leavesAt = (e: Pick<End, "foe" | "took">, hp: number): number => {
  const t = e.took.find((x) => x.uid === e.foe);
  return t === undefined ? hp : t.falls || t.goes === true ? 0 : Math.max(0, hp - hitOf(t));
};

/**
 * Why she cannot ride, as the sign that hangs over the sticker while it is off: the whistle, or the landing that has to
 * come first; none while something else on the page waits for her and is lit. A disabled control that moves the turn on
 * says why on the screen, not only in its tooltip (L100).
 */
export function offSign(line: (Pick<LineView, "marks"> & Partial<Pick<LineView, "crowd" | "tolls">>) | null, choosing = false): GlyphName | null {
  if (choosing || asksFirst(line)) return null;
  return line?.marks.whistled === true ? "whistled" : "land";
}

/** Whether somebody waits for her answer before anything else is done (the last fight's crowd, and the Receiver on Hard). */
export const asksFirst = (line: Partial<Pick<LineView, "crowd" | "tolls">> | null): boolean => (line?.crowd?.asks ?? line?.tolls?.asks ?? null) !== null;
