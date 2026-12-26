// A card is a sticker, wherever it stands (docs/yard/only-skating/frame.md 3): cut out round its picture, a bone edge
// round it in its rarity's ink, the picture first, then its cost and name on black, then its rule on cream. The cut says
// the kind: a dome is a spin, a slanted rail a grind, knuckles a hand trick, a corner bitten round as a quarter pipe is a
// flip; a card of two kinds is cut by both, one at each side, and a card of none is square. Every cut is high where her head
// is, in the middle (`HEAD`), and takes what it takes from the sides.
//
// The face is the shell's (ui/card/Card.tsx), which fits its words and its picture to its size; the page's sheet only
// lays its parts in this order and cuts it out, so every card is a sticker at once: in the hand, on a shelf, in the deck,
// in an explanation. When the shell takes a card's outline from the game (`CardSlots.cut`), this sheet goes there.
//
// The outline is measured in shares of the card's width (`cqw`, the card being the container), so one rule cuts every size.

import type { CSSProperties } from "react";
import type { Kind } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { ART_STEPS } from "../../../packages/shell/src/ui/card/Card.tsx";
import { STICKER } from "./skin/inks.ts";
import { WENT_THERE } from "./pointed.ts";

/** A point of an outline's top: `x` along it from 0 to 1, `y` down from it in shares of the sticker's width. */
type Point = readonly [x: number, y: number];

const steps = (n: number, of: (t: number) => Point): readonly Point[] => Array.from({ length: n + 1 }, (_, i) => of(i / n));
/** A point of a cubic curve through four. */
const curve = (a: Point, b: Point, c: Point, d: Point) => (t: number): Point => {
  const u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t] as const;
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};

/**
 * Where a card's picture has its middle, and her head with it (middles.ts), along the top of the card: no cut comes down
 * there by more than a hair. In the hand of ten the middle of what is in sight is further left, and no cut takes the head there
 * either. Regression (2026-12-24, a stranger with the names covered): the flip's bite sat in the middle and took her head
 * off, or all of her; so did the edge between the two cuts of a card of two kinds.
 */
export const HEAD = { from: 0.4, to: 0.6, hair: 0.065 } as const;
/** One knuckle from `from` to `to`, whose ends lie `DEEP` down. */
const DEEP = 0.095;
const knuckle = (from: number, to: number): readonly Point[] => steps(7, curve([from, DEEP], [from, -0.35 * DEEP], [to, -0.35 * DEEP], [to, DEEP]));
const quarterDome: readonly Point[] = steps(9, curve([0, 0.206], [0.08, 0.069], [0.247, 0], [0.5, 0]));
const quarterPipe: readonly Point[] = steps(9, curve([0, 0.21], [0.186, 0.21], [0.3, 0.126], [0.3, 0]));
/** The left side of a cut by each kind, from the corner up to the middle: a card of two kinds has the first at its left and the second, turned round, at its right. */
const SIDE: Readonly<Record<Kind, readonly Point[]>> = {
  spin: quarterDome,
  grind: [[0, 0.19], [0.42, 0]],
  hands: [...knuckle(0, 0.165), ...knuckle(0.165, 0.33).slice(1), ...steps(4, curve([0.33, DEEP], [0.33, 0.2 * DEEP], [0.36, 0], [0.42, 0])).slice(1)],
  flip: quarterPipe,
};
const turned = (side: readonly Point[]): readonly Point[] => side.map(([x, y]): Point => [1 - x, y]).reverse();
/** The whole top of a card of one kind, each unlike the others at a glance: a dome, a rail down to the right, three knuckles, a round bite at the left. */
const TOP: Readonly<Record<Kind, readonly Point[]>> = {
  spin: [...quarterDome, ...turned(quarterDome).slice(1)],
  grind: [[0, 0], [0.4, 0], [1, 0.19]],
  hands: [...knuckle(0, 0.3), ...knuckle(0.3, 0.65).slice(1), ...knuckle(0.65, 1).slice(1)],
  flip: [...quarterPipe, [1, 0]],
};
const ROUND = 0.06;
const corner = (turn: (t: number) => Point): readonly Point[] => steps(4, turn);
const PLAIN: readonly Point[] = [...corner((t) => [ROUND * (1 - Math.cos((t * Math.PI) / 2)), ROUND * (1 - Math.sin((t * Math.PI) / 2))]), ...corner((t) => [1 - ROUND * (1 - Math.sin((t * Math.PI) / 2)), ROUND * (1 - Math.cos((t * Math.PI) / 2))])];

/** The kinds a sticker is cut by, each once, in the page's one order; at most the first two, so each half can be read. */
export const cutKinds = (symbols: readonly Kind[]): readonly Kind[] => KINDS.filter((k) => symbols.includes(k)).slice(0, 2);
/** A cut's name on the page (`data-cut`): its kinds, "plain" for none. */
export const cutName = (symbols: readonly Kind[]): string => cutKinds(symbols).join("-") || "plain";

const topOf = (kinds: readonly Kind[]): readonly Point[] =>
  kinds.length === 0 ? PLAIN : kinds.length === 1 ? TOP[kinds[0]!] : [...SIDE[kinds[0]!], ...turned(SIDE[kinds[1]!])];

const num = (n: number): string => String(Math.round(n * 100) / 100);
/** The outline as a `clip-path`; `unit` is what a hundredth of the sticker's width is written in. */
export function cutPath(kinds: readonly Kind[], unit = "cqw"): string {
  const r = ROUND * 100;
  const top = topOf(kinds).map(([x, y]) => `${num(x * 100)}% ${num(Math.max(0, y) * 100)}${unit}`);
  const foot = [...steps(4, (t) => [Math.cos((t * Math.PI) / 2), Math.sin((t * Math.PI) / 2)]).map(([c, s]) => `calc(100% - ${num(r * (1 - c))}${unit}) calc(100% - ${num(r * (1 - s))}${unit})`), ...steps(4, (t) => [Math.sin((t * Math.PI) / 2), Math.cos((t * Math.PI) / 2)]).map(([s, c]) => `${num(r * (1 - s))}${unit} calc(100% - ${num(r * (1 - c))}${unit})`)];
  return `polygon(${[...top, ...foot].join(", ")})`;
}

/** The outline of a sticker `w` by `h` px as a line to draw. */
export function cutLine(kinds: readonly Kind[], w: number, h: number): string {
  const r = ROUND * w, top = topOf(kinds).map(([x, y]) => `${num(x * w)} ${num(Math.max(0, y) * w)}`);
  return `M${top.join(" L")} L${num(w)} ${num(h - r)} Q${num(w)} ${num(h)} ${num(w - r)} ${num(h)} L${num(r)} ${num(h)} Q0 ${num(h)} 0 ${num(h - r)} Z`;
}

/** How far down a cut's edge lies `x` along it (0 to 1), in shares of the sticker's width. */
export function cutAt(kinds: readonly Kind[], x: number): number {
  const top = topOf(kinds), i = top.findIndex((p) => p[0] >= x);
  if (i <= 0) return Math.max(0, top.at(i)![1]);
  const [a, b] = [top[i - 1]!, top[i]!];
  return Math.max(0, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1));
}

/** How far down a cut's right corner lies, in shares of the sticker's width: what stands in that corner stands under it. */
export const cutCorner = (kinds: readonly Kind[]): number => Math.max(0, topOf(kinds).at(-1)![1]);

/** The cut's top alone, for the picture inside a fixed card's second edge. */
const topPath = (kinds: readonly Kind[]): string => `polygon(${[...topOf(kinds).map(([x, y]) => `${num(x * 100)}% ${num(Math.max(0, y) * 100)}cqw`), "100% 100%", "0 100%"].join(", ")})`;

/** Every cut there is: none, one kind, two. */
export const CUTS: readonly (readonly Kind[])[] = [[], ...KINDS.map((k) => [k]), ...KINDS.flatMap((a, i) => KINDS.slice(i + 1).map((b) => [a, b]))];

/** How tall a sticker is by its cost, as a share of a trick's that costs 1: the dearer, the taller. */
const TALL: readonly number[] = [0.945, 1, 1.083, 1.167];
export const tallBy = (cost: number | null): number => TALL[Math.max(0, Math.min(TALL.length - 1, cost ?? 1))]!;
/** The same in a row that holds `h`, on a page: the dearest fills it, and the others are a little less short of it, for their words. */
export const tallIn = (h: number, cost: number | null): number => Math.round((h * (1 + tallBy(cost))) / (1 + TALL.at(-1)!));

/** On the place of a card of her hand that cannot be played now, whatever the reason: the rules say which (core `HandCardView.playable`). */
export const cannot = (playable: boolean): Readonly<Record<string, string>> => (playable ? {} : { "data-cannot": "" });

/** How far askew a card lies, in degrees: up to 1.2 either way, always the same for the same card. */
export const askew = (uid: number): number => ((((uid * 2654435761) >>> 0) % 25) - 12) / 10;

/**
 * One line for the names of a row (the owner, 2026-12-23: "Names jump in the hand"): what a card has on itself, or on
 * what stands round it. Its words, or its signs (hand-slim.tsx), have this much room over its foot whatever they say, its
 * strip lies on that, and its picture has the rest. A card with no words is all picture, with its strip at its foot (the
 * owner's sheet, 2026-12-24). In her hand that room is the most they have, and a card takes of it what its own words need (`ownWords`).
 */
export const oneLine = (line: OneLine, style: CSSProperties = {}) => ({ "data-one-line": "", style: { ...style, "--words": `${line.words}px`, "--strip": `${line.strip}px` } as CSSProperties });
/**
 * The same for a card of her hand (the owner's sheet, 2026-12-24): what its words leave of their room is its picture's, and
 * one that says nothing is all picture, with its name at its foot. `--own` says how much of it they take (hand-face.tsx).
 */
export const ownWords = (line: OneLine, style: CSSProperties = {}) => ({ ...oneLine(line, style), "data-own-words": "" });
/** How much of a card, in px, is for its words, and how high the strip with its name is over them. */
export type OneLine = { readonly words: number; readonly strip: number };
/** High enough for a name of two lines at the size of one. */
const STRIP = 33;
/** The line of cards `w` wide, whose words are to be read at `px`: room for the longest rule there is, at that or a size under it. */
export const lineFor = (w: number, px: number, /** The letters of the longest rule of the row, where that is known. */ letters = LONGEST): OneLine => ({ strip: STRIP, words: Math.round((0.8 * Math.min(LONGEST, letters) * px * px) / w + 1.2 * px) });
/** The longest rule there is, in letters, its signs among them. */
const LONGEST = 75;
/** The most of a card its words and the strip over them take for the sake of larger ones: its picture is what tells it from the others. */
const WORDS_MOST = 0.7;
/** That line on cards `h` high, with TEXT in Settings at so many times the normal: larger words take more across and down. */
export const roomier = (line: OneLine, h: number, text: number): OneLine => ({ ...line, words: Math.max(line.words, Math.round(Math.min(line.words * text * text, h * WORDS_MOST - line.strip))) });

const CARD = ".card:has(> div > .card-bar)";
const FACE = `${CARD} > div:has(> .card-bar)`;
/** One drawn by its spine: what it gives stands on it as signs. */
const SPINE = `${CARD}:has(> [data-card-marks])`;
/** One of a row whose names lie on one line. */
const LINED = `:is([data-one-line] > ${CARD}, ${CARD}[data-one-line]):not(:has(> [data-card-marks]))`;
/** One too low for a picture over its words: the shell says so on them. */
const BARE_TOP = `${CARD}:not([data-one-line]):not([data-one-line] > *):not(:has(> [data-card-marks])):has(> div > .card-text[data-fit-art="${ART_STEPS.length - 1}"] > div:not(:empty))`;
/** Of those, one of her hand, which gives its picture what its own words leave. */
const OWN = `[data-own-words] > ${CARD}`;

export const STICKERS = `
.card { --cut: ${cutPath([])}; --cut-top: ${topPath([])}; }
${CUTS.slice(1).map((k) => `.card:has([data-cut="${k.join("-")}"]) { --cut: ${cutPath(k)}; --cut-top: ${topPath(k)}; }`).join("\n")}
/* Its cut is its picture's: where a low card has no room for one its name stands at the top, and there the cut went through it (2026-12-25, a phone's scry of five: ROAST BEEF, LEDGE HOG+). */
${BARE_TOP} { --cut: ${cutPath([])}; --cut-top: ${topPath([])}; }
${CARD} { --card: var(--game-tape); --on-card: var(--game-tape-ink); --card-frame: var(--game-tape-line); --edge: var(--game-bone); container-type: inline-size; isolation: isolate; rotate: var(--askew, 0deg); }
${CARD}[data-rarity="uncommon"] { --edge: var(--rarity-uncommon); }
${CARD}[data-rarity="rare"] { --edge: var(--rarity-rare); }
${CARD}[data-selected="true"] { outline: none; --edge: var(--focus); }
/* The edge is the cut in its ink, and the face the same cut a little smaller on it. A shadow lies under its square part. */
${CARD}::before { content: ""; position: absolute; inset: 0; background: var(--edge); clip-path: var(--cut); }
/* Held, its edge is wider outwards: the face keeps its size, and the words that were fitted to it. */
${CARD}[data-selected="true"]:not([data-upgraded])::before { inset: -1.4cqw; }
${CARD} > svg:first-child { inset: 24cqw auto auto 1cqw !important; width: 98cqw !important; height: calc(100% - 24cqw) !important; border-radius: 6cqw; box-shadow: 0 2cqw 4cqw var(--shadow); z-index: -1; }
${CARD} > svg:first-child > path, ${CARD} > [data-rarity-mark] { display: none; }
${FACE} { inset: 2cqw !important; gap: 0 !important; background: var(--card); clip-path: var(--cut); }
/* One that is fixed has a second edge inside the first. */
${CARD}[data-upgraded]::after { content: ""; position: absolute; inset: 1.7cqw; background: var(--game-ink); clip-path: var(--cut); }
${CARD}[data-upgraded] > div:has(> .card-bar) { inset: 2.7cqw !important; background: var(--edge); padding: 1.7cqw; z-index: 1; }
${CARD}[data-upgraded] :is(.card-window, [data-spine-picture]) { clip-path: var(--cut-top); }
${CARD}[data-upgraded] .card-text { background: var(--card); border-radius: 0 0 4cqw 4cqw; }
/* The picture, then the cost and the name, then the rule. */
${CARD} .card-window { order: 0; border: none; border-radius: 0 !important; margin-bottom: 0 !important; background: var(--game-ink); }
${CARD} .card-window img { width: 100% !important; height: 100% !important; object-fit: cover; }
${CARD} .card-bar { order: 1; position: relative; padding: 0.8cqw 3cqw !important; gap: 3.4cqw !important; border-radius: 0 !important; background: var(--game-ink); color: var(--game-bone); }
/* What it adds stands at the strip's end, larger, and the name keeps clear of it, in the bone of every letter on the dark (the owner's sheet, 2026-12-24). */
${CARD} [data-card-name] { color: var(--game-bone); }
/* 2026-12-24, the owner: "Little + next to the card title!" Thicker than the letters before it, so that it is seen at the size a card has in the hand; an outline takes no room, and the name fits as it did. */
.card [data-plus] { color: inherit; -webkit-text-stroke: 0.07em currentColor; }
${CARD}:has(> [data-card-points]) .card-bar { padding-right: calc(4.5cqw + var(--points, 0px)) !important; }
${CARD} > [data-card-points] { right: 5cqw; z-index: 2; }
${CARD}[data-upgraded] > [data-card-points] { right: 7cqw; }
/* One with no words is its picture down to its name. */
${CARD}:not(:has(> [data-card-marks])) .card-window:has(~ .card-text > div:empty) { flex: 1 1 0 !important; height: auto !important; }
/* Its strip is the card's foot, and holds the number whole: one that hangs over it stands cut on the card's edge. */
${CARD}:not(:has(> [data-card-marks])) .card-bar:has(~ .card-text > div:empty) { min-height: calc(var(--points-high, 0px) + 1.5cqw); }
${CARD} .card-text:has(> div:empty) { flex: none !important; padding: 0 0 2cqw !important; }
/* The names of a row on one line, at one height over the cards' feet: one that is fixed has its face further in. */
${LINED} { --in: 0cqw; --pad: 0cqw; }
${LINED}[data-upgraded] { --in: 2.4cqw; --pad: 1.7cqw; }
${LINED} .card-window { flex: 1 1 0 !important; height: auto !important; min-height: 0; }
${LINED} .card-bar { flex: none !important; box-sizing: border-box; height: var(--own-strip, var(--strip)); min-height: 0 !important; padding-block: 0 !important; }
${LINED} .card-bar [data-card-name] { line-height: 1 !important; padding-block: 0.2em !important; }
${LINED} > div > :is(.card-text, [data-card-marks]) { flex: none !important; box-sizing: border-box; height: calc(var(--own, var(--words)) - var(--in)); }
/* One with no words is its picture down to its name there too, and that at the card's foot. */
${LINED} > div > .card-text:has(> div:empty) { height: auto !important; }
/* In her hand the words take what they need of that room, and the picture has the rest of it. */
${OWN} > div > .card-text { height: auto !important; max-height: calc(var(--words) - var(--in)); }
/* No more than the most there is now: what they had while the card was another height is still said as they are fitted again, and they hung out at its foot (2026-12-25). */
${OWN} > div > .card-text:not(:has(> div:empty)) { min-height: calc(min(var(--own, 0px), var(--words)) - var(--in)) !important; }
${LINED} > [data-card-points] { font-size: min(calc(var(--strip) * 0.76), 20cqw) !important; }
/* Where a card is as narrow as a phone's beside the map (map-offers.tsx), its name has the strip to itself, and the number stands on that over the cost. */
[data-name-alone] > ${CARD} .card-bar { padding-right: 3cqw !important; }
[data-name-alone] > ${CARD} > [data-card-points] { left: 13cqw; right: auto; translate: 0 calc(-50% - var(--strip) / 2); padding: 1px 4px 0; background: var(--game-ink); border-radius: 4px 4px 0 0; }
${CARD} .card-text { order: 2; padding: 1.5cqw 4.5cqw 2cqw !important; margin: 0 !important; }
/* One that is fixed has its face further in, and its words the same room as the plain one's: read side by side in a list, they break alike and are as large. */
${LINED}[data-upgraded] .card-text:not(:has(> div:empty)) { padding: 0.3cqw 2.1cqw 0.8cqw !important; }
/* In her hand a sign in the first line stands a hair over that: with no room for it the words were taken for too large by two px (2026-12-25). */
[data-own-words] > ${LINED}[data-upgraded] .card-text:not(:has(> div:empty)) { padding-block: 0.5cqw 0.6cqw !important; }
${CARD} .card-text > div { text-wrap: balance; font-size: calc(1em * var(--words-grow, 1)); }
/* A term is as large as the words round it, on a card and on a strip of tape. */
[data-words="rules"] .kw { font-variant-caps: normal; letter-spacing: normal; }
/* Where a word opens its own words it has their line under it instead (the shell's Words.tsx \`.kw-in\`), and a finger's room there is no part of either. */
${CARD} .card-text .kw:not(.kw-in) { border-bottom: 1.5px dotted var(--card-frame); }
/* The cost is a wheel. */
${CARD} .card-cost { border: none; color: var(--game-ink); background: ${STICKER.wheel}; }
${CARD} .card-cost[data-playable="false"] { filter: none; color: var(--game-ink); background: ${STICKER.wheelOff}; }
/* One of her hand she cannot play now goes dark as a whole, looked at or not (the owner's sheet, 2026-12-24: these two numbers). Its place says so (\`cannot\`): one with no cost has no wheel to say it. Regression (2026-12-24): Pebble was the brightest card of a spent hand. */
[data-cannot] ${CARD}:is([data-card-zone="hand"], [data-card-zone="peek"]) { filter: saturate(0.45) brightness(0.6); }
/* One she can't play this turn whatever she pays has its picture out besides, and so has one of a kind that counts for nothing here. */
:is([data-roped], [data-kind-out]) ${CARD} .card-window { filter: grayscale(1) brightness(0.75); }
[data-roped] ${CARD} .card-text > div { opacity: 0.55; }
${CARD} .card-also { z-index: 2; background: var(--game-ink); color: var(--game-bone); }
${CARD} .card-bar::after { content: ""; position: absolute; left: 100%; top: 0; bottom: 0; width: 100cqw; background: inherit; }
/* One with no room for its rule, in a fan or on a phone, has its picture all the same, and on the cream what it gives, as signs. */
${SPINE} .card-window { visibility: visible !important; height: 46% !important; }
${SPINE} > :is([data-spine-picture], [data-card-signs], [data-card-points]) { display: none; }
/* What it takes is in its words, where it has them. */
${CARD} > [data-card-takes] { display: none; z-index: 2; }
${SPINE} > [data-card-takes] { display: flex; }
[data-close] > [data-takes] { gap: 0 !important; padding: 1px !important; }
${SPINE} > [data-card-marks] { left: 3cqw !important; top: calc(46% + 28px) !important; bottom: 2cqw !important; z-index: 2; flex-flow: row wrap !important; place-content: center !important; gap: 1px 7px !important; color: var(--on-card); }
/* One whose name is in sight is seen whole, and what it gives stands across it. A phone's is lower, and so is its picture. */
[data-named] > ${SPINE} > [data-card-marks] { width: auto !important; right: 3cqw !important; }
[data-form="phone"] ${SPINE} .card-window { height: 34% !important; }
[data-form="phone"] ${SPINE} > [data-card-marks] { top: calc(34% + 26px) !important; bottom: 1cqw !important; gap: 0 8px !important; }
/* A kind's sign on cream is its ink, darker, and so is the number of a trick, the first there is: a plain card's isn't. */
${CARD}[data-slim]:not([data-card-kind="plain"]) [data-adds] { color: ${STICKER.ink.spin}; }
${SPINE}:has(> [data-card-points="line"]) > [data-card-marks] > :first-child .display { color: ${STICKER.ink.spin}; }
${KINDS.map((k) => `${CARD} :is([data-card-marks], [data-card-signs]) [data-glyph="${k}"] path { fill: ${STICKER.ink[k]}; }`).join("\n")}
${CARD} [data-card-marks] [data-glyph="times"] g { color: ${STICKER.ink.spin}; }
${CARD} [data-card-marks] [data-glyph="health"] path { fill: var(--game-verdigris-deep); }
${KINDS.map((k, i) => `${CARD} [data-card-marks] [data-glyph="otherkind"] path:nth-of-type(${i + 1}) { stroke: ${STICKER.ink[k]}; }`).join("\n")}
/* No card is read at under 16 px (lead, 2026-12-23): one whose words had to go lower grows under the pointer. */
@media (hover: hover) {
  ${WENT_THERE} [data-hand]:not([data-dragged]) [data-hand-card]:has([data-small-words]):not([data-up]):hover { z-index: 4; }
  ${WENT_THERE} [data-hand]:not([data-dragged]) [data-hand-card]:has([data-small-words]):not([data-up]):hover > button { scale: 1.2; transform-origin: 50% 100%; transition: scale var(--grab) ease-out, translate var(--grab) ease-out; }
}
/* Held, or looked at in a fan, it straightens. */
[data-fan]:is(:hover, :focus-visible) .card, .card[data-selected="true"], [data-peek] .card { rotate: 0deg; }
`;
