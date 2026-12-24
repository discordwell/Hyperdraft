// A card is a ticket with two parts, for it has two uses: PLAY above, dark under its painting, and COUPLE below, a stub
// of pale stock in the paint of the carriage it becomes. A line of holes parts them where it tears, with a half round
// punched out of both edges, and the land is seen through every hole. An upgraded one is held by four bolts at its
// corners. One that says a single thing (the Cinder) is a stub whose PLAY is burnt off.
//
// The shell keeps the card's element with its explanation, its presses and its flight (`CardSlots.whole`); all that
// stands on the face is drawn here. In the hand's row a ticket says no sentence: each half has its signs and their numbers
// (gives.ts), PLAY's on a plate over the painting. Raised out of the row, and in a reward, the shop, the shed and the deck,
// it has its whole words, at one size wherever they fit (`wordSizes`); the painting takes the room they leave.

import type { CSSProperties, ReactNode } from "react";
import { createContext, useContext, useLayoutEffect, useRef, useState } from "react";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { CardDrawn } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { CardAlso, RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { RarityCorner, rarityCornerRoom } from "../../../packages/shell/src/ui/card/rarity.tsx";
import { useFontsIn } from "../../../packages/shell/src/ui/fonts.ts";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { PLATE, SINKS } from "./cardwords.ts";
import type { PlaysIn } from "./ahead.tsx";
import type { Gives, Sign } from "./gives.ts";
import { deckGives, givesOf, only } from "./gives.ts";
import { Count } from "./kit.tsx";
import { Needs } from "./needs.tsx";
import { textW } from "./phone/rect.tsx";
import { Plus } from "./plus.tsx";
import { cardSides } from "./sides.ts";
import { hangs, subjectOf } from "./subjects.ts";
import { paintOf } from "./table.tsx";

/** Under this height a phone's narrow ticket writes its name beside its cost, in px; and under `row`, what it gives played and laid side by side. */
const LOW = { name: 100, row: 72 } as const;
/** How a ticket is cut, by its width: its corners' and notches' halves, the disc its cost stands in, the room at its words' sides, its name's largest size. */
type Cut = { readonly corner: number; readonly notch: number; readonly disc: number; readonly side: number; readonly name: number };
const CUTS: readonly (Cut & { readonly from: number })[] = [
  { from: 200, corner: 9.5, notch: 8.5, disc: 35, side: 11, name: 24 },
  { from: 150, corner: 8, notch: 7, disc: 30, side: 9, name: 20 },
  { from: 0, corner: 6.5, notch: 6, disc: 26, side: 7, name: 17 },
];
const PHONE_CUT: Cut = { corner: 6, notch: 5, disc: 23, side: 7, name: 16 };
const LOW_CUT: Cut = { ...PHONE_CUT, corner: 5, disc: 19, name: 13.5 };
export const cutOf = (w: number, phone: boolean): Cut => (phone ? PHONE_CUT : CUTS.find((c) => w >= c.from)!);

/** The holes along the line it tears at: how far apart, and half of one. */
const HOLES = { desk: { apart: 7.7, r: 1.85 }, phone: { apart: 5, r: 1.15 } } as const;
/** In the hand on a desk its foot stands behind the rack's lip: no word is written there. */
export const FOOT = 15;

/** The least size a card's words are read at, in design px: 16 on a window 1728 wide, 11 on a phone. Under it they stand only where nothing else holds them whole. */
export const WORDS_READ = { desk: 15.5, phone: 11 } as const;
type Sizes = { readonly read: readonly number[]; readonly under: readonly number[] };
/** The words' sizes in the order tried, on a face `w` by `h`: a large one, to be chosen, is read at arm's length. `drawn`: how large the window draws a px of a phone's page. `larger`: the player has asked for larger words (Settings, TEXT). */
export function wordSizes(w: number, h: number, phone: boolean, drawn = 1, larger = false): Sizes {
  if (!phone) return { read: h >= 320 ? [18, 17, 16] : h >= 290 ? [17.5, 16.5, 15.5] : [15.5], under: [14.5, 13.5, 12.5, 11.5, 11, 10.5, 10, 9.5, 9] };
  if (w >= 190) return { read: [14.5, 14, 13.5, 13], under: [12.5, 12, 11.5, 11, 10.5, 10, 9.5, 9] };
  const read = w >= 156 ? [13, 12.5, 12, 11.5, 11] : h >= 170 || larger ? [12, 11.5, 11] : [11.5, 11];
  // Regression (the look at the stops, 2026-12-23): on a window 667 wide, which draws the page smaller, 11 px were 10.3.
  const least = WORDS_READ.phone / Math.min(1, drawn);
  return { read: [...read.filter((px) => px > least), least], under: [11, 10.5, 10, 9.5, 9].filter((px) => px < least) };
}
/**
 * The share of a face its painting has before the words take the room, and the least of it: its cost and its name stand
 * on it. On a phone whose player has asked for larger words the painting gives them more. Regression (a stranger's look,
 * 2026-12-24): at Largest the shop's fittings took their room from the cards over them, whose words fell from 12 px to 11.
 */
export const PICTURE = 0.34;
export const PICTURE_LARGER = 0.2;
const pictureLeast = (cut: Cut): number => cut.disc + 5;
/** The room a name `lines` lines high at `px` leaves the words of a ticket `all` high (its foot not counted), its painting over them. */
export const wordsMost = (cut: Cut, all: number, name: { readonly name: number; readonly lines: number }): number => all - Math.max(pictureLeast(cut), name.lines * name.name * NAME_LINE + 12);

/** The size a ticket's words stand at, `high` tall at each: the largest that leaves the painting its share, else the largest with which they stand whole, else null. */
export function wordsAt(high: (px: number) => number, all: number, most: number, sizes: Sizes, picture = PICTURE): number | null {
  return sizes.read.find((px) => high(px) <= Math.min(all * (1 - picture), most)) ?? [sizes.read.at(-1)!, ...sizes.under].find((px) => high(px) <= most) ?? null;
}

const round = (r: number, x: number, y: number): string => `A${r} ${r} 0 0 0 ${x} ${y}`;

/**
 * The corners of a ticket folded over, how far each goes in (`px`) and how far down its point was: PLAY's, on its left, and
 * its carriage's; null for one that lies flat. A half whose words say more than its signs do has its corner folded, so that
 * its paper's back is seen (gives.ts `more`), and one with nothing more to say, or whose dashes say so, lies flat. The owner, 2026-12-23, of what stood there for it:
 * "never three dots".
 */
export type Folds = { readonly px: number; readonly play: number | null; readonly couple: number | null };
const FLAT: Folds = { px: 0, play: null, couple: null };
/** How far a corner folds in, px: seen at arm's length, and over none of the signs. */
export const FOLD = { desk: 16, phone: 10 } as const;
/** The way round a lower left corner, from the foot up: folded over, or bitten. */
const lowerLeft = (h: number, corner: number, px: number, folded: number | null): string => (folded === null ? `H${corner}${round(corner, 0, h - corner)}` : `H${px}V${folded}L0 ${folded - px}`);

/** A ticket's outline: a round bite at each corner, and `tear` down it a half round out of both edges. */
export function ticketPath(w: number, h: number, corner: number, notch: number, tear: number | null, folds: Folds = FLAT): string {
  const right = tear === null ? "" : `V${tear - notch}${round(notch, w, tear + notch)}`;
  const left = tear === null ? "" : `V${tear + notch}${folds.play === null ? round(notch, 0, tear - notch) : `${round(notch, notch, tear)}${lowerLeft(h, corner, folds.px, tear)}`}`;
  return `M${corner} 0H${w - corner}${round(corner, w, corner)}${right}V${h - corner}${round(corner, w - corner, h)}${lowerLeft(h, corner, folds.px, tear === null ? folds.play : folds.couple)}${left}V${corner}${round(corner, corner, 0)}Z`;
}

/** One lying on its side, as a phone's hand holds them: it tears from top to foot, `tear` along it. */
export function slipPath(w: number, h: number, corner: number, notch: number, tear: number | null, folds: Folds = FLAT): string {
  const [top, foot] = tear === null ? ["", ""] : [`H${tear - notch}${round(notch, tear + notch, 0)}`, `H${tear + notch}${round(notch, tear - notch, h)}`];
  const right = folds.couple === null ? `V${h - corner}${round(corner, w - corner, h)}` : `V${h - folds.px}L${w - folds.px} ${h}`;
  return `M${corner} 0${top}H${w - corner}${round(corner, w, corner)}${right}${foot}${lowerLeft(h, corner, folds.px, folds.play)}V${corner}${round(corner, corner, 0)}Z`;
}

/** The same, its head burnt off: a ragged edge, the same for every one. */
export function burntPath(w: number, h: number, corner: number, deep: number, folds: Folds = FLAT): string {
  const n = Math.round(w / (deep * 0.87));
  const at = (i: number): number => {
    const x = Math.sin((i + 3) * 91.7) * 9301.13;
    return x - Math.floor(x);
  };
  const edge = Array.from({ length: n + 1 }, (_, i) => `L${((w * i) / n).toFixed(1)} ${(deep * (0.15 + 0.85 * at(i))).toFixed(1)}`).join("");
  return `M${w} ${h - corner}${round(corner, w - corner, h)}${lowerLeft(h, corner, folds.px, folds.play)}${edge}Z`;
}

/** The paper turned over at each folded corner, its back up. `w`: where the carriage's corner is the lower right one, as on a slip. */
export function Folded(props: { readonly folds: Folds; readonly w?: number }) {
  const { px, play, couple } = props.folds;
  const flap = (y: number | null, x: number, to: 1 | -1) => y !== null && <path data-fold="" d={`M${x} ${y - px}L${x + to * px} ${y}V${y - px}Z`} style={{ strokeWidth: px * 0.16, strokeLinejoin: "round" }} />;
  return (
    <>
      {flap(play, 0, 1)}
      {flap(couple, props.w ?? 0, props.w === undefined ? 1 : -1)}
    </>
  );
}

/** The holes a ticket tears at, along a line `long` that stands `tear` across it: from side to side, or (`down`) from top to foot. None in its first `off` px, where a corner is folded away. */
export function holesPath(long: number, tear: number, notch: number, phone: boolean, down = false, off = 0): string {
  const { apart, r } = phone ? HOLES.phone : HOLES.desk;
  const n = Math.floor((long - 2 * notch - 6) / apart);
  const from = (long - (n - 1) * apart) / 2;
  const at = (along: number): string => (down ? `${tear - r} ${along.toFixed(2)}` : `${(along - r).toFixed(2)} ${tear}`);
  return Array.from({ length: n }, (_, i) => from + i * apart).filter((along) => along - r > off).map((along) => `M${at(along)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`).join("");
}

/** A bolt's head in a corner, its slot turned as the corner is. */
export function Bolt(props: { readonly x: number; readonly y: number; readonly r: number; readonly turn: number }) {
  const { r } = props;
  return (
    <g data-bolt="" transform={`translate(${props.x} ${props.y}) rotate(${props.turn})`}>
      <circle r={r} style={{ fill: "var(--game-ink-steel)", stroke: "var(--game-ink-plum-deep)", strokeWidth: r * 0.28 }} />
      <path d={`M${-r * 0.75} 0H${r * 0.75}`} style={{ stroke: "var(--game-ink-plum-deep)", strokeWidth: r * 0.3, strokeLinecap: "round" }} />
      <path d={`M${-r * 0.15} ${-r * 0.6}A${r * 0.62} ${r * 0.62} 0 0 1 ${r * 0.45} ${-r * 0.42}`} style={{ stroke: "var(--game-ink-white)", strokeWidth: r * 0.17, fill: "none", opacity: 0.8 }} />
    </g>
  );
}

/** The edge of the next ticket of a stack, behind the one drawn: a little up, and a little to the right. */
export function Behind(props: { readonly w: number; readonly h: number; readonly by: { readonly x: number; readonly y: number }; readonly phone: boolean }) {
  const { w, h, phone } = props;
  const out = ticketPath(w, h, cutOf(w, phone).corner, 0, null);
  return (
    <svg data-behind="" width={w} height={h} aria-hidden="true" style={{ position: "absolute", left: props.by.x, top: -props.by.y, overflow: "visible" }}>
      <path d={out} style={{ fill: "none", stroke: "var(--game-ink-plum-deep)", strokeWidth: phone ? 4.4 : 6.4, strokeLinejoin: "round" }} />
      <path d={out} style={{ fill: "var(--game-ink-plum)", stroke: "var(--card-frame)", strokeWidth: phone ? 1.6 : 2.6 }} />
    </svg>
  );
}

export const RIM: Readonly<Record<string, string>> = { uncommon: "var(--game-rarity-uncommon)", rare: "var(--game-rarity-rare)" };

/** The dashes round what is only foretold, as ahead.tsx draws them, round letters of `px`: the room inside them, and none taken above or below. */
const ringLine = (px: number): number => Math.max(1.25, px * 0.08);
const RING_PAD = 0.2;
export const ringOf = (px: number): CSSProperties => ({ border: `${ringLine(px)}px dashed currentColor`, borderRadius: px * 0.42, marginBlock: -ringLine(px) });
/** The room `signs` take side by side; an arrow is as wide as two figures. */
export const signsWide = (signs: readonly Sign[], px: number): number => signs.reduce((w, s) => w + (s.glyph === undefined ? 0 : px * 0.92) + (s.of === undefined ? 0 : px * 0.92) + textW(s.text?.replace("→", "··").length ?? 0, px, "digits") + (s.waits === true ? 2 * (ringLine(px) + px * RING_PAD) : 0), Math.max(0, signs.length - 1) * px * 0.36);
/** The room the first sign of a half needs, at `px`. */
export const firstWide = (half: Gives, px: number): number => signsWide(half.signs.slice(0, 1), px);
/** What stands whole in `room` of what a half gives, `before` it what else stands on its line: its signs, the first of them, or none. What is left out is told by its fold. */
export function standsIn(half: Gives, room: number, px: number, before: (half: Gives) => number = () => 0): Gives {
  return [only(half, 2), only(half, 1)].find((g) => signsWide(g.signs, px) + before(g) <= room) ?? only(half, 0);
}

/** Signs for the sentences, in a hand: a sign and its number each, and in dashes one that waits for something. A reader hears the sentences instead. */
export function Signs(props: { readonly signs: readonly Sign[]; readonly px: number }) {
  const { signs, px } = props;
  return (
    <span data-card-marks="" aria-hidden="true" className="display" style={{ display: "flex", alignItems: "center", columnGap: px * 0.36, minHeight: px, fontSize: px, lineHeight: 1 }}>
      {signs.map((s, i) => (
        <span key={i} data-waits={s.waits} style={{ display: "inline-flex", alignItems: "center", gap: px * 0.12, ...(s.waits === true ? { ...ringOf(px), padding: `0 ${px * RING_PAD}px` } : {}) }}>
          {s.glyph !== undefined && <Glyph name={s.glyph} size={px * 0.8} />}
          {s.text}
          {s.of !== undefined && <Glyph name={s.of} size={px * 0.8} />}
        </span>
      ))}
    </span>
  );
}

/** What stands round the signs a card has by being in the deck: at its ends, and over and under it. */
const DECK_PAD = { x: 5, y: 2 } as const;
/** The room `DeckSign` takes across. */
export const deckWide = (signs: readonly Sign[], px: number): number => 2 * DECK_PAD.x + px * 1.16 + signsWide(signs, px);
/** What a card does by being in the deck, in a hand: the deck's sign and what it gives, on a label of its own, apart from what she can do with the card. */
export function DeckSign(props: { readonly signs: readonly Sign[]; readonly px: number; readonly style?: CSSProperties }) {
  const { px } = props;
  return (
    <span data-deck-sign="" aria-hidden="true" className="display" style={{ display: "inline-flex", alignItems: "center", gap: px * 0.3, boxSizing: "border-box", padding: `${DECK_PAD.y}px ${DECK_PAD.x}px`, borderRadius: 4, background: "var(--game-ink-plum-deep)", color: "var(--game-ink-bone)", boxShadow: "0 0 0 1px var(--game-ink-bone-dim)", fontSize: px, lineHeight: 1, ...props.style }}>
      <Glyph name="deck" size={px * 0.86} />
      <Signs signs={props.signs} px={px} />
    </span>
  );
}

/** What coupling costs where the card's own cost is another ("Couple for 1"), on the half it buys: a small disc as the card's own, `px` across. */
export function LayPrice(props: { readonly n: string; readonly px: number; readonly price: ReturnType<typeof priceOf> | undefined; readonly style?: CSSProperties }) {
  const { px } = props;
  return (
    <span className="display" data-lay-price="" data-price={props.price} style={{ flex: "none", boxSizing: "border-box", width: px, height: px, borderRadius: "50%", display: "grid", placeItems: "center", fontSize: px * 0.72, lineHeight: 1, ...props.style }}>
      {props.n}
    </span>
  );
}

type Fit = { readonly words: number; /** Its words are cut even at the least size. */ readonly cut?: true; readonly name: number; readonly lines: number; readonly tear: number | null; /** How far down the painting goes. */ readonly foot: number; /** Where the name ends, across. */ readonly ends: number };
/** What a face was fitted to once, by all that decides it: a hand laid again, or a deck opened, measures nothing twice. */
const FITTED = new Map<string, Fit>();

/** A name's line, as a share of its size. */
const NAME_LINE = 0.95;
/** A name's sizes in the order tried: one line down to seven tenths of the largest, then two lines, set smaller so that they cover less of the painting. */
export function nameAt(holds: (px: number, lines: 1 | 2) => boolean, most: number, words: boolean): { readonly name: number; readonly lines: 1 | 2 } {
  const least = 9;
  for (let px = most; px >= most * (words ? 0.7 : 0.5); px -= 0.5) if (holds(px, 1)) return { name: px, lines: 1 };
  if (words) for (let px = most * 0.86; px >= least; px -= 0.5) if (holds(px, 2)) return { name: px, lines: 2 };
  for (let px = most * 0.5; px > least; px -= 0.5) if (holds(px, 1)) return { name: px, lines: 1 };
  return { name: least, lines: 2 };
}
/** The largest a face's name stands at, and the room it has beside its cost and its rarity's corner. Regression (a stranger's look, 2026-12-24): "Asleep at the Switch" ran under a rare's star. */
export const nameMost = (cut: Cut, w: number, h: number, phone: boolean): number => cut.name + (phone ? (w >= 190 ? 2 : 0) : h >= 320 ? 4 : h >= 290 ? 3 : 0);
export const nameWide = (cut: Cut, w: number, rarity: string): number => w - cut.side - cut.disc - 6 - (RIM[rarity] === undefined ? cut.side : rarity === "rare" ? Math.max(16, rarityCornerRoom(rarity, w)) : 16);

/** How many of the card stand under the one drawn, where a page has them in stacks (the deck). */
export const HowMany = createContext(1);
/** The hand before the turn is hers. Each ticket carries the mark itself, and so does the copy of it that flies (the shell copies the element). */
export const HandRests = createContext(false);
/** The cards of the hand she can couple now, by uid. */
export const CanCouple = createContext<ReadonlySet<number>>(new Set());
/** What each card of the hand would do played now, by uid, where its words turn on how things stand (ahead.tsx `playsIn`). */
export const PlaysNow = createContext<PlaysIn>(new Map());

/** How a painting that begins under its window's upper edge comes up out of the ticket's ground. */
const SKY = "linear-gradient(transparent, black 16px)";

/** How far a ticket's outline reaches out of it, px. */
const NEXT_EDGE = 4;

/** How large the signs of a desk's hand stand, px: `less` where a half would lose one of its two for `most`, and on a card the next one covers. */
const SIGNS = { most: 30, less: 27, covered: 25 } as const;

/** What a price in the hand tells: it can be paid now, it can't, or nothing is asked of her yet. */
export const priceOf = (no: boolean, rests: boolean): "can" | "no" | "rest" => (rests ? "rest" : no ? "no" : "can");

/** The two wheels a stub stands on, for it is the carriage: `w` wide, their centres `y` down, `r` each. */
export function Wheels(props: { readonly w: number; readonly y: number; readonly r: number }) {
  const { w, y, r } = props;
  return (
    <g data-wheels="">
      {[0.2, 0.8].map((x) => (
        <g key={x} transform={`translate(${(w * x).toFixed(1)} ${y})`}>
          <circle r={r} style={{ fill: "var(--game-ink-steel)", stroke: "var(--game-ink-plum-deep)", strokeWidth: r * 0.26 }} />
          <circle r={r * 0.6} style={{ fill: "var(--game-ink-slate)", stroke: "var(--game-ink-plum-deep)", strokeWidth: r * 0.16 }} />
          <circle r={r * 0.2} style={{ fill: "var(--game-ink-steel)" }} />
        </g>
      ))}
    </g>
  );
}

export function TicketFace(props: CardDrawn): ReactNode {
  const { face, w, h, narrow } = props;
  const slots = useStore().skin.card;
  const phone = useForm() === "phone";
  const fonts = useFontsIn();
  // Low, as a tab of a crowded hand on a phone, it is a head and one row.
  const low = narrow && phone && h < LOW.row;
  const cut = low ? LOW_CUT : cutOf(w, phone);
  // What the next ticket leaves in sight of a covered one: its outline reaches over its own edge.
  const seen = props.inSight < w ? props.inSight - NEXT_EDGE : w;
  // The owner, 2026-12-23, exact: "an icon with numbers is all you need". A card in the row has no sentence, however few
  // there are; pointed at or held, it comes up out of the row (zone "peek") with its whole words.
  const plate = props.zone === "hand" && !phone;
  const quiet = narrow || plate;
  const parts = cardSides(face.text);
  const one = parts === null || parts.length < 2;
  const deck = deckGives(face.text), deckPx = phone ? 12 : 17;
  const burnt = face.id === "cinder";
  const inHand = props.zone === "hand" && !phone;
  const foot = inHand ? FOOT : 0;
  const drawn = useDesignBox()?.scale ?? 1;
  const larger = useTextPx()(1) > 1 && phone;
  const sizes = wordSizes(w, h, phone, drawn, larger);
  // As low as that its cost stands beside its name, as on a whole one.
  const column = narrow && !(phone && h < LOW.name);
  const most = narrow && !phone ? Math.min(23, cut.name + 4) : nameMost(cut, w, h, phone);
  const inPlace = face.was?.inPlace === true;
  // A cost that is another, written in its place: the disc it had, small, and the one it has now.
  const dearer = inPlace && face.was!.cost !== face.cost;
  const room = column ? seen - (phone ? 6 : 9) : nameWide(cut, w, face.rarity) - (dearer ? cut.disc : 0);
  const title = `${face.title}${face.upgraded ? "+" : ""}`;
  const key = [title, face.text, face.was?.text ?? "", inPlace ? face.was!.cost : "", w, h, narrow ? props.inSight : "", foot, fonts, phone, sizes.read.at(-1), larger, quiet, plate].join("|");
  const [fit, setFit] = useState<{ readonly key: string; readonly fit: Fit } | null>(null);
  const now = fit?.key === key ? fit.fit : (FITTED.get(key) ?? { words: sizes.read.at(-1)!, name: most * 0.8, lines: 2, tear: null, foot: h / 2, ends: w });
  const name = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    /** Whoever draws the face can draw it larger, where its words stand under the size they are read at (`readAt`). */
    const asks = (f: Pick<Fit, "words" | "cut">): void => void (!quiet && (f.cut === true || f.words < props.readAt) && props.onCut?.());
    const had = FITTED.get(key);
    if (had !== undefined) {
      // Regression (a stranger's look by finger, 2026-12-24): what a held card becomes stood at 144 px the first time, and at
      // 96 with its words in 9 px letters every time after, for a face fitted before never asked.
      asks(had);
      if (fit?.key !== key) setFit({ key, fit: had });
      return;
    }
    const el = text.current;
    if (el === null) return;
    const all = h - foot;
    const written = name.current;
    const holds = (px: number, lines: 1 | 2): boolean => {
      written!.style.fontSize = `${px}px`;
      written!.style.setProperty("text-wrap", lines === 2 ? "balance" : "nowrap");
      return written!.scrollWidth <= room + 0.5 && (lines === 1 || written!.offsetHeight <= px * (NAME_LINE * lines + 0.2));
    };
    const named = written === null ? { name: most, lines: 1 } : nameAt(holds, most, /[ -]/.test(face.title));
    let set: Pick<Fit, "words" | "cut"> = { words: sizes.read.at(-1)! };
    if (!quiet) {
      const high = (px: number): number => ((el.style.fontSize = `${px}px`), el.scrollWidth <= w + 0.5 ? el.offsetHeight : Infinity);
      const size = wordsAt(high, all, wordsMost(cut, all, named), sizes, larger ? PICTURE_LARGER : PICTURE);
      set = size === null ? { words: sizes.under.at(-1)!, cut: true } : { words: size };
      el.style.fontSize = `${set.words}px`;
    }
    asks(set);
    const stub = el.querySelector<HTMLElement>('[data-side="1"]');
    const got: Fit = { ...set, ...named, tear: stub === null || el.offsetHeight === 0 ? null : Math.round(all - el.offsetHeight + stub.offsetTop), foot: all - el.offsetHeight, ends: written === null ? w : written.offsetLeft + written.offsetWidth };
    if (fonts && el.offsetHeight > 0) FITTED.set(key, got);
    if (fit === null || fit.key !== key || JSON.stringify(fit.fit) !== JSON.stringify(got)) setFit({ key, fit: got });
  });
  const { corner, notch, disc, side } = cut;
  const tear = one || low ? null : now.tear;
  const deep = phone ? 7 : 14;
  const line = phone ? 1.6 : 2.6;
  const paint = burnt ? "ash" : (paintOf(face.id ?? null) ?? "bone");
  const no = !props.playable;
  const rests = useContext(HandRests);
  // Only in the hand is anything paid: a price anywhere else only says what the card will cost.
  const paid = props.zone === "hand" || props.zone === "peek";
  const price = paid ? priceOf(no, rests) : undefined;
  const couples = useContext(CanCouple).has(face.uid);
  const fold = phone ? FOLD.phone : FOLD.desk;
  const lay = Math.round(disc * 0.66);
  /** How far in the price of a half stands. */
  const priceAt = (half: Gives): number => (!plate ? (phone ? 3 : 6) : half.more ? fold + 4 : 5);
  /** What a half's signs have at their left and their right: its price, its fold (a low one's carriage has it at the right), or the edge alone. */
  const beside = (half: Gives, i: number): readonly [number, number] => {
    const folded = half.more ? fold : 3;
    if (plate) return [half.price === undefined ? (half.more ? fold + 4 : 9) : priceAt(half) + lay + 5, 3];
    return low && i === 1 ? [3, folded] : [half.price === undefined ? folded : lay + 7, 3];
  };
  // What the lay of one held low over a place leaves her stands at the gauge meanwhile: it needs no price.
  const does = useContext(PlaysNow).get(face.uid);
  const read = givesOf(face.text, props.zone === "hand" ? does : undefined).map((half): Gives => (low ? { signs: half.signs, more: half.more } : half));
  const standAt = (px: number): readonly Gives[] => read.map((half, i) => standsIn(half, low && !one ? seen / 2 : seen, px, (g) => beside(g, i)[0] + beside(g, i)[1]));
  // Both halves of a ticket have one size: a little less where one of them would lose a sign for it.
  const losesOne = (px: number): boolean => standAt(px).some((half, i) => half.signs.length < read[i]!.signs.length);
  const signs = low ? 14 : phone ? 15 : narrow ? SIGNS.covered : losesOne(SIGNS.most) ? SIGNS.less : SIGNS.most;
  const halves = quiet ? standAt(signs) : null;
  const plateHigh = plate && !one ? signs + PLATE.over + PLATE.under : 0;
  /** Of one part, and nothing of it is a sign (the Ear Tag, the Boxcar): it has no band, and its painting goes down to the lip. */
  const bare = one && halves !== null && halves[0]!.signs.length === 0;
  // One that has sunk in the hand's rack is folded where it comes out of it.
  const under = h - (inHand && (no || rests) ? SINKS : 0);
  const folds: Folds = { px: fold, play: halves?.[0]?.more === true ? (tear ?? under) : null, couple: !one && halves?.[1]?.more === true ? under : null };
  const out = burnt ? burntPath(w, h, corner, deep, folds) : low ? slipPath(w, h, corner, notch, null, folds) : ticketPath(w, h, corner, notch, tear, folds);
  const holes = tear === null ? "" : holesPath(w, tear, notch, phone, false, folds.play === null ? 0 : fold);
  const cost = face.cost !== null && (
    <span className="card-cost display" {...(props.says === null ? {} : saysAttrs(props.says))} data-playable={no ? "false" : "true"} data-price={price} data-new={face.was !== undefined && face.was.cost !== face.cost ? "" : undefined} aria-label={`costs ${face.cost}${no ? ", cannot be played now" : ""}`} style={{ width: disc, height: disc, fontSize: disc * 0.62 }}>
      {face.cost}
    </span>
  );
  const costs = !dearer ? cost : (
    <span data-change="cost" style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
      <span className="card-was card-cost display" style={{ width: disc * 0.76, height: disc * 0.76, fontSize: disc * 0.46 }}>{face.was!.cost}</span>
      <span className="card-to" aria-label="now">{"\u25b8"}</span>
      {cost}
    </span>
  );
  // The painting hangs by where the name lies on it: over it at its foot on a covered ticket, else at its top.
  const subject = subjectOf(face.id);
  const nameHigh = now.lines * now.name * NAME_LINE;
  const headHigh = Math.max(disc, nameHigh) + 2 * (phone ? 3 : 5);
  const hung = subject === null || now.foot <= 0 ? null : hangs(subject, w, now.foot, column ? { from: 0, to: now.foot - nameHigh - 6 - plateHigh } : { from: Math.min(now.foot, (headHigh + nameHigh) / 2 - 2), to: now.foot }, column ? w : now.ends - 12);
  const bolt = phone ? 5 : Math.max(5.5, corner * 0.88);
  const many = useContext(HowMany);
  const rarity = slots?.rarity === undefined ? <RarityCorner rarity={face.rarity} w={w} radius={0} words={!phone && !narrow} /> : slots.rarity(face);
  return (
    <span data-ticket={one ? "one" : "two"} data-no={no ? "" : undefined} data-rest={rests && props.zone === "hand" ? "" : undefined} data-lit={props.selected ? "" : undefined} data-quiet={quiet ? "" : undefined} data-plate={plate ? "" : undefined} data-burnt={burnt ? "" : undefined} style={{ position: "absolute", inset: 0, display: "block", "--stock": `var(--game-stock-${paint})`, "--side": `${side}px` } as CSSProperties}>
      {/* Its outline and its light reach over its neighbour, whose pointer that is. */}
      <svg width={w} height={h} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
        <path data-glow="" d={out} style={{ fill: "none", stroke: "var(--game-ring)", strokeWidth: phone ? 7 : 11, strokeLinejoin: "round" }} />
        <path d={out} style={{ fill: "none", stroke: "var(--game-ink-plum-deep)", strokeWidth: phone ? 4.4 : 6.4, strokeLinejoin: "round" }} />
      </svg>
      <span style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", clipPath: `path(evenodd, "${out}${holes}")` }}>
        <span className="card-window" style={{ position: "relative", display: "block", flex: "1 1 0", minHeight: 0, overflow: "hidden", border: "none", borderRadius: 0 }}>
          {face.art !== null ? <Art artKey={face.art} w={Math.round(Math.max(w, h * 0.8))} h={Math.round(Math.max(w, h * 0.8) / 2)} fit="cover" style={{ position: "absolute", ...(hung === null ? { inset: 0, width: "100%", height: "100%" } : { left: hung.x, top: hung.y, width: hung.w, height: hung.h, maxWidth: "none", ...(hung.y > 0 ? { maskImage: SKY, WebkitMaskImage: SKY } : {}) }) }} /> : face.glyph !== null && <Glyph name={face.glyph} size={Math.min(w * 0.4, 64)} />}
          <span data-shade="" aria-hidden="true" />
          {rarity}
          <span data-head="" style={{ position: "absolute", inset: 0, ...(narrow ? { width: seen } : {}), display: "flex", ...(column ? { flexDirection: "column", justifyContent: "space-between", padding: `6px 3px ${5 + plateHigh}px` } : { alignItems: "center", height: `min(100%, ${Math.max(disc, now.lines * now.name * NAME_LINE) + 2 * (low ? 2 : phone ? 3 : 5)}px)`, gap: phone ? 4 : 6, paddingLeft: phone ? 5 : 7 }), ...(burnt ? { top: deep * 0.6 } : {}) }}>
            <span style={{ flex: "none", display: "inline-flex", ...(column ? { paddingLeft: 2 } : {}) }}>{costs}</span>
            {(!narrow || props.inSight >= 56) && (
              <span ref={name} data-card-name="true" className="display" style={{ minWidth: 0, maxWidth: room, fontSize: now.name, lineHeight: NAME_LINE, textWrap: now.lines > 1 ? "balance" : "nowrap", ...(column ? { alignSelf: "center", textAlign: "center" } : {}) }}>
                {face.title}
                {face.upgraded && <Plus least={phone ? 13 : 17} />}
              </span>
            )}
            {narrow && props.inSight < 56 && face.upgraded && <span className="display" style={{ alignSelf: "center" }}><Plus least={17} /></span>}
          </span>
        </span>
        {halves === null ? (
          <div ref={text} className="card-text" data-words="rules" data-fit-text={now.words} style={{ position: "relative", flex: "none", fontSize: now.words }}>
            {parts === null ? <div data-side="one">{face.text.trim() !== "" && <RulesText text={face.text} size={now.words} tips={props.tips} was={face.was?.text} inPlace={inPlace} />}</div> : <RulesText text={face.text} size={now.words} tips={props.tips} was={face.was?.text} inPlace={inPlace} />}
          </div>
        ) : (
          <div ref={text} className="card-text" style={{ position: "relative", flex: "none", ...(low ? { display: "flex" } : {}), "--covered": `${w - seen}px` } as CSSProperties}>
            {(bare ? [] : one ? [halves[0]!] : halves).map((half, i) => (
              <div key={i} data-side={parts === null ? "one" : i} style={{ position: plate && !one && i === 0 ? "absolute" : "relative", ...(low ? { flex: "1 1 0", minWidth: 0, padding: `2px ${beside(half, i)[1]}px 3px` } : {}), paddingLeft: beside(half, i)[0] }}>
                {half.price !== undefined && <LayPrice n={half.price} px={lay} price={paid || couples ? priceOf(!couples, rests) : undefined} style={{ position: "absolute", left: priceAt(half), top: 5 + (signs - lay) / 2 }} />}
                <Signs signs={half.signs} px={signs} />
              </div>
            ))}
          </div>
        )}
        {foot > 0 && <span data-foot="" style={{ flex: "none", height: foot, background: bare || parts?.length === 1 ? "var(--ground)" : "var(--stub)" }} />}
        <svg width={w} height={h} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <path data-rim="" d={out} style={{ fill: "none", stroke: RIM[face.rarity] ?? "var(--card-frame)", strokeWidth: line * 2 }} />
          <Folded folds={folds} {...(low ? { w } : {})} />
        </svg>
      </span>
      <svg width={w} height={h} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
        {tear !== null && <path data-tear={tear} d={holes} style={{ fill: "none", stroke: "none" }} />}
        {!one && !low && <Wheels w={seen} y={foot > 0 ? h - foot + 2 : h + 1} r={phone ? 5 : narrow ? 7.5 : 9} />}
        {face.upgraded && [[0, 0, 45], [w, 0, -45], [w, h, 45], [0, h, -45]].map(([x, y, turn], i) => <Bolt key={i} x={x! === 0 ? 1.5 : w - 1.5} y={y! === 0 ? 1.5 : h - 1.5} r={bolt} turn={turn!} />)}
      </svg>
      {many > 1 && <Count n={many} data-many="" style={{ position: "absolute", right: phone ? -4 : -6, top: now.foot - (phone ? 20 : 33) }} />}
      {!narrow && <Needs foot={now.foot} phone={phone} />}
      {face.also !== undefined && <CardAlso mark={face.also} left={phone ? 5 : 7} top={disc + (phone ? 6 : 10)} />}
      {quiet && deck.length > 0 && deckWide(deck, deckPx) <= seen - 4 && <DeckSign signs={deck} px={deckPx} style={{ position: "absolute", left: phone ? 4 : 7, top: disc + (phone ? 6 : 12) + (face.also === undefined ? 0 : 24) }} />}
      {face.pinned !== undefined && <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: seen, pointerEvents: "none" }}>{slots?.pinned?.(face.pinned, h)}</span>}
      {/* The sentences its signs stand for are read aloud whole. */}
      <span className="sr-only">{[...(narrow ? [title] : []), ...(quiet ? [face.text] : [])].join(" ")}</span>
    </span>
  );
}
