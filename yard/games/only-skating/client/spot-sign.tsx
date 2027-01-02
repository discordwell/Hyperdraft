// The sign of a place on the page (docs/yard/only-skating/signs.md): the thing the place has with the number that counts,
// what its rule does, a mark each, what it pays, and the kinds that count for more here. It lies in the top left corner, on
// the page's margin, in every fight. The rule itself is said in it, large, until the first press of the fight, and
// again while the sign is pointed at or held with a finger; under it then come the rule to the letter and what each picture
// on the sign means. What the numbers are is the rules' own (mechanics/line/spots*.ts `sign`).

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { cornerKey } from "../../../packages/shell/src/app/corner.ts";
import { LIES_OVER } from "../../../packages/shell/src/app/held.ts";
import type { DesignBox, Rect } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { tips, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { isWikiKey } from "../../../packages/shell/src/wiki/glance.ts";
import { wiki } from "../../../packages/shell/src/wiki/store.ts";
import { game } from "../content/index.ts";
import { favourLine } from "../mechanics/line/favours.ts";
import { rowOf } from "../mechanics/line/spots.ts";
import type { PriceTag, SpotFigure, SpotMark, SpotPay, SpotTag, SpotTrickView } from "../mechanics/types.ts";
import { farOf, onPlay } from "./spot-play.ts";
import { Or } from "./asks.tsx";
import { fellBetween } from "../../../packages/shell/src/ui/kept-press.ts";
import { CardPicture, type SmallCard } from "./card-plus.tsx";
import { Plaster, Price, Strip } from "./cost.tsx";
import { COSTS } from "./skin/palette.ts";
import type { Seen } from "./costs.ts";
import { KIND_NAME, spotEaten, spotLine } from "./line.tsx";
import { nextFrom } from "./next-in.tsx";
import { chalkedRects } from "./chalked.ts";
import { markFoot, markSize, markWide } from "./mark-size.ts";
import { cornerSizes } from "./margins.ts";
import { UNSURE, WORSE_INK } from "./num.tsx";
import { isPileKey } from "./pile.tsx";
import { markGlyph, payMark, signRows, thingGlyph } from "./place-marks.ts";
import type { FightLayout, Kind, LineView, Paid } from "./shape.tsx";
import { kindGlyph } from "./shape.tsx";
import { u, unit, unitOf } from "./unit.ts";
import type { Maybe, Numbers } from "./would.ts";
import { litTag } from "./would.ts";

// ---- its sizes --------------------------------------------------------------------------------------------------------------

/**
 * The sign as it was drawn, on a desk and on a phone, in px of that page (unit.ts; the owner's sheet, 2026-12-24): where it
 * hangs and how high it is, its thing and the number that counts on its end of ink, its marks, its price and what it pays on
 * the paper; the tags its prices hang there on, where those go by the kind she lands most of; and the same end and the
 * sentence's letters while the rule is said whole in it.
 */
const DESK = { x: 28, y: 22, h: 50, thing: 34, n: 34, near: 9, end: [11, 13], mark: 30, markN: 30, gap: 9, pad: 12, price: 40, pay: 26, payN: 26, tag: { h: 37, kind: 25, n: 27, price: 32, gap: 5, pad: [17, 9] }, said: { h: 98, thing: 48, n: 44, end: [18, 20], words: 35, pad: [20, 24] } } as const;
const TOUCH = { x: 10, y: 7, h: 36, thing: 23, n: 23, near: 6, end: [7, 8], mark: 19, markN: 19, gap: 6, pad: 7, price: 28, pay: 17, payN: 18, tag: { h: 28, kind: 16, n: 18, price: 24, gap: 3, pad: [11, 5] }, said: { h: 56, thing: 28, n: 26, end: [10, 10], words: 20, pad: [11, 14] } } as const;
type Size = { readonly [K in keyof typeof DESK]: K extends "said" ? (typeof DESK | typeof TOUCH)["said"] : K extends "end" ? readonly [number, number] : K extends "tag" ? (typeof DESK | typeof TOUCH)["tag"] : number };
const sizeOf = (box: Pick<DesignBox, "form">): Size => (box.form === "phone" ? TOUCH : DESK);
/** On a phone the press reaches past the sign, up to the page's edge and under it, to a finger's 44. */
const REACH = { up: 7, down: 4 } as const;

const LEAD = 1.08;
/** How wide a letter of the sentence is, of its size: the most, and in a line of them with the space after it. */
const LETTER = { most: 0.46, line: 0.42 } as const;
/** The least its letters are drawn at, in the same px, before it takes a line more. */
const WORDS_LEAST = { desk: 24, phone: 15 } as const;
/** How far her hair reaches over the height a page gives her, and how far to the side of her feet the sentence keeps off, its margin more: her face, which she holds out before her, ends at .36. As shares of that height. */
const HEAD = { over: 0.05, side: 0.32 } as const;
/** How far a foe's row reaches over its foot, and to a side where a deed stands beside his blow, in the same px. */
const FOE_ROW = { desk: { h: 74, half: 86 }, phone: { h: 46, half: 52 } } as const;

type Rule = Pick<SpotTrickView, "key" | "says"> & { readonly sign: Pick<SpotFigure, "n" | "priced"> };
/** Its rule as it is said whole: the place's own sentence, and then its price tag's, where one hangs here. */
export const wholeRule = ({ says, sign }: Pick<Rule, "says" | "sign">): string => [says, sign.priced?.rule ?? ""].filter((x) => x !== "").join(" ");
/** How the whole rule is said on a page: its letters in the drawn page's px, its lines, how high the sign is with it, where that ends across and down the page in design px, and where it stands in a box of its own. */
export type Said = { readonly px: number; readonly lines: readonly string[]; readonly tall: number; readonly end: number; readonly foot: number; readonly beside: number | null; /** How far across the page there is room, in design px. */ readonly to: number };

/** How wide the end of ink is with the thing and its number in it, in the drawn page's px, while the rule is said. */
const endWide = (n: string | undefined, z: Size["said"], near: number): number => z.end[0] + z.end[1] + z.thing + (n === undefined ? 0 : near + n.length * z.n * 0.42);

/**
 * The rule as large as it was drawn and in two lines, wherever nobody's row of signs hangs in its way: there it is smaller,
 * and in three lines before it is too small to be the first thing read (the Last Park, where Velvet stands close to her). On a
 * phone she may stand as high as it reaches, and it lay over her face (2026-12-23, The First Boots at 844 by 390): there it
 * lies in a box of its own, right of her head.
 */
export function saidOn(trick: Rule, box: DesignBox, l: Pick<FightLayout, "hero" | "foes" | "stage" | "u">): Said {
  const phone = box.form === "phone", z = sizeOf(box), k = unitOf(box), row = FOE_ROW[phone ? "phone" : "desk"], w = z.said;
  const foot = (z.y + w.h) * k, { hero } = l;
  const beside = phone && hero.feet.y - hero.height * (1 + HEAD.over) < foot - 4 ? (hero.feet.x + hero.height * HEAD.side) / k + 8 : null;
  const from = beside === null ? z.x + endWide(trick.sign.n, w, z.near) : beside;
  const chalked = chalkedRects(trick.key, l, box.form).filter((r) => r.y < foot && r.x > from * k).map((r) => (r.x - PHONE.gap) / k);
  const to = Math.min((phone ? cornerSizes(box.size.w, true).x : nextFrom(box)) / k, ...chalked, ...l.foes.filter((f) => f.intent.y / k - row.h < z.y + w.h).map((f) => f.intent.x / k - row.half));
  const fits = (lines: readonly string[]): number => Math.min(w.words, (w.h - 6) / (lines.length * LEAD), (to - from - w.pad[0] - w.pad[1]) / (Math.max(...lines.map((x) => x.length)) * LETTER.line));
  const said = wholeRule(trick), two = linesOf(said, 2), three = linesOf(said, 3), lines = fits(two) >= WORDS_LEAST[phone ? "phone" : "desk"] || fits(two) >= fits(three) ? two : three, px = Math.floor(fits(lines) * 2) / 2;
  return { px, lines, tall: w.h, end: (from + w.pad[0] + w.pad[1] + Math.max(...lines.map((x) => x.length)) * px * LETTER.line) * k, foot, beside, to: to * k };
}
/**
 * How far down the page the sign itself reaches: nowhere where the place has nothing to say. Regression (2026-12-24, somebody's
 * whole evening): a place with no trick has its bonus on the sign all the same, and the Styles in play lay over it.
 */
export const signFoot = (line: LineView, box: DesignBox): number => markFoot(line, box, line.mark === null && bare(signHas(line)) ? 0 : placeFoot(line, box), false);
/** The same of the place's sign alone, and with none there where it would begin. */
export const placeFoot = (line: LineView, box: DesignBox): number => ((z) => (bare(signHas(line)) ? z.y - markSize(box).gap : z.y + z.h) * unitOf(box))(sizeOf(box));
/** Where it begins across the page, in px of the page as drawn. */
export const signX = (box: Pick<DesignBox, "form">): number => sizeOf(box).x;
/**
 * Where the Styles in play stand at a place whose own things hang where they do anywhere else (hung.tsx `hangsHere`): along
 * the page's top, close by the signs at its corner, a row `h` high; a full one reaches back to the place's sign. Regression
 * (2026-12-24): on a phone two of them stood on the ×2 of a piece in the pool.
 */
export function besideSign(line: LineView, price: Seen | null, box: DesignBox, h: number): Rect {
  const { y, h: high } = sizeOf(box), k = unitOf(box), x = Math.ceil(signEnd(line, price, box) * SHORT * k), to = Math.floor(cornerSizes(box.size.w, box.form === "phone").x) - 2 * PHONE.gap;
  return { x, y: Math.round((y + high / 2) * k - h / 2), w: Math.max(0, to - x), h };
}
/**
 * The same, short of the first of what they will do that hangs so high. Regression (a stranger's run, 2027-01-01): Quick Feet lay
 * over the number the Collector hits for all through his fight, and to point there told of the card.
 */
export function endsBefore(row: Rect, signs: readonly { readonly x: number; readonly foot: number; readonly wide: number; readonly high: number }[]): Rect {
  const to = Math.min(row.x + row.w, ...signs.filter((s) => s.foot - s.high < row.y + row.h && s.foot > row.y).map((s) => Math.floor(s.x - s.wide / 2) - 2 * PHONE.gap));
  return { ...row, w: Math.max(0, to - row.x) };
}
/** How much wider than it is reckoned the sign may come out. */
const SHORT = 1.15;
/** What of the place stands on its sign. */
function signHas(line: LineView) {
  const { spot } = line, trick = spot.trick, gone = trick !== null && trick.state !== "open" && !(trick.state === "done" && rowOf(trick.key)?.again === true);
  /**
   * Its trick is over for this fight, and how. Regression (2026-12-23, a stranger's first runs): the sign was the same with
   * "exactly one trick" done and with it lost, and nothing said which.
   */
  const over = trick === null || !gone || trick.still ? null : trick.state === "done" ? ("done" as const) : ("lost" as const);
  /** What of the place still counts: all of it, what outlives its trick, or nothing. */
  const says = trick === null || (gone && !trick.still) ? null : trick;
  /** Paid for each of what the sign counts: what all she has now would pay. Regression (played, 2026-12-28): "2" stars and "20" coin beside them, for a landing that paid 40. */
  const times = Math.max(1, Number(says?.sign.n) || 1);
  return { gone, over, says, priced: trick?.sign.priced, kinds: spot.counts || spotEaten(spot) ? spot.kinds.slice(0, 4) : [], pays: says === null || gone ? [] : says.pays.map((p) => (p.pays === "coin" && p.each !== undefined ? { ...p, n: p.n * times } : p)), /** What it would have paid, struck out. */ lost: trick?.state === "gone" ? trick.pays : [] };
}
/** The place has nothing to say, and hangs no sign. */
const bare = ({ says, over, kinds, priced }: ReturnType<typeof signHas>): boolean => says === null && over === null && kinds.length === 0 && priced === undefined;
/** How wide a figure of the sign is, of its size. */
const FIGURE = 0.44;
/** How wide a tag is, in the drawn page's px. */
const tagWide = (t: SpotTag, z: Size["tag"]): number => z.pad[0] + z.pad[1] + t.kinds.length * (z.kind + z.gap) + (t.mark.does === "costs" ? z.price * 1.55 : z.kind + z.gap + (t.mark.n ?? "").length * FIGURE * z.n);
/** The same of the room's price tag. */
const priceWide = (z: Size["tag"]): number => z.pad[0] + z.pad[1] + z.kind + 2 * z.gap + 2 + z.price * 1.55;
/** How wide the plate is on which so many kinds that count for more hang beside a rule's sign, and how far from its edge they are, in the drawn page's px. */
/** How wide the + is after each of them, of its sign's size: a kind counts for more here. Regression (a stranger's run, 2027-01-01): two signs in a box beside the sentence, and it took forty minutes to find out what for. */
const MORE = 0.44;
const favoursWide = (kinds: number, z: Size): number => 2 * favoursPad(z) + kinds * z.mark * (1 + MORE) + (kinds - 1) * z.gap;
const favoursPad = (z: Size): number => z.pad * 0.75;
/**
 * How far to the right the sign reaches, in px of the page as drawn: its thing with the number that counts, its price, a
 * mark each, what it pays and the kinds that count for more. Regression (2026-12-24): on a phone who is next in hung over
 * the coin a landing costs at Load-Bearing.
 */
export const signEnd = (line: LineView, price: Seen | null, box: Pick<DesignBox, "form">): number => placeEnd(line, price, box) + (box.form === "phone" ? markWide(line, box) : 0);
/** Without the sign of a god's mark, which lies beside it on a phone. */
export function placeEnd(line: LineView, price: Seen | null, box: Pick<DesignBox, "form">): number {
  const z = sizeOf(box), has = signHas(line), { says, over, kinds, pays, lost, priced } = has, sign = says?.sign, marks = (sign?.marks ?? []).filter(onSign);
  if (bare(has)) return z.x;
  const wide = (n: string | undefined, px: number): number => (n === undefined ? 0 : n.length * FIGURE * px);
  const costs = price !== null || marks.some((m) => m.does === "costs") ? [z.price * 1.65] : [], hung = (sign?.tags ?? []).reduce((n, t) => n + z.near + tagWide(t, z.tag), priced === undefined ? 0 : z.near + priceWide(z.tag));
  const does = [...costs, ...marks.filter((m) => m.does !== "costs").map((m) => z.mark + (m.n === undefined ? 0 : z.gap / 2 + wide(m.n, z.markN)))];
  const paid = [...pays, ...lost].map(payMark).filter((x) => x.glyphs.length > 0).map((x) => x.glyphs.length * (z.pay + z.gap / 2) + wide(`${x.n}`, z.payN));
  const more = kinds.map(() => z.mark), apart = more.length > 0 && !(says === null && over === null);
  const groups = [does, paid, ...(apart ? [] : [more])].filter((x) => x.length > 0), all = groups.flat();
  const paper = all.length === 0 ? 0 : 2 * z.pad + all.reduce((a, b) => a + b, 0) + (all.length - 1) * z.gap + (groups.length - 1) * (1.5 + z.gap);
  const thing = says === null && over === null ? 0 : z.end[0] + z.end[1] + z.thing + (sign?.n === undefined ? 0 : z.near + wide(sign.n, z.n)) + (sign?.kind === undefined ? 0 : z.near + z.n * 0.86) + (sign?.card === undefined ? 0 : z.near + z.thing * 0.8);
  return z.x + thing + hung + paper + (apart ? z.gap + favoursWide(more.length, z) : 0);
}

/** How far across the page the sentence reaches as a fight opens, in design px, with the plate of what the place favours beside it where there is room (`plate`): the kinds change what is in her hand before her first card. Regression (somebody new to it, 2026-12-25): that hung there only once she had played one. */
export function openEnd(line: LineView, box: DesignBox, l: Parameters<typeof saidOn>[2]): { readonly end: number; readonly plate: boolean } {
  const { says, kinds } = signHas(line), z = sizeOf(box);
  if (says === null) return { end: 0, plate: false };
  const { end, to } = saidOn(says, box, l), more = (z.gap + favoursWide(kinds.length, z)) * unitOf(box), plate = kinds.length > 0 && end + more <= to;
  return { end: plate ? end + more : end, plate };
}

/** A sentence in so many lines of about one length: the break that leaves the longest line shortest. */
export function linesOf(says: string, lines: number): readonly string[] {
  const words = says.split(" ");
  if (lines < 2 || words.length < 2) return [says];
  let best: readonly string[] = [says];
  const longest = (x: readonly string[]): number => Math.max(...x.map((l) => l.length));
  for (let i = 1; i < words.length; i++) {
    const now = [words.slice(0, i).join(" "), ...linesOf(words.slice(i).join(" "), lines - 1)];
    if (longest(now) < longest(best)) best = now;
  }
  return best;
}

// ---- the pictures -------------------------------------------------------------------------------------------------------------

type Would = NonNullable<Numbers["spot"]>["sign"] | null;
/** A number on the sign; with a card looked at, the one it would be, in its place. */
function Fig(props: { readonly now: string | undefined; readonly then: string | null | undefined; readonly px: number; readonly attrs?: Readonly<Record<string, string>> }) {
  const { now, then } = props;
  const changes = then !== undefined && then !== (now ?? null);
  const said = changes ? then : (now ?? null);
  if (said === null) return null;
  return (
    <span key={`${said}${changes}`} {...props.attrs} {...(changes ? { "data-would": said } : {})} style={{ fontSize: u(props.px), lineHeight: 1, whiteSpace: "nowrap", ...(changes ? NOT_YET : {}) }}>
      {said === UNSURE ? "?" : said}
    </span>
  );
}
/** Under a number that is not so yet, in the ink it is written in. */
const NOT_YET: CSSProperties = { background: `linear-gradient(currentColor, currentColor) 0 100%/100% ${u(3)} no-repeat` };
const square = (px: number): CSSProperties => ({ width: u(px), height: u(px), flex: "none" });

/** The thing of the place and the number that counts. */
function Thing(props: { readonly thing: string; readonly figure: SpotFigure; readonly thingPx: number; readonly px: number; readonly then?: Would; readonly card?: SmallCard | null; /** It stands on the page already, in the sign. */ readonly again?: boolean }) {
  const { figure: f, thingPx, px } = props;
  return (
    <>
      <Glyph name={thingGlyph(props.thing)} style={square(thingPx)} />
      <Fig now={f.n} then={props.then == null ? undefined : props.then.n} px={px} {...(props.again === true ? {} : { attrs: { "data-sign-n": "" } })} />
      {f.kind !== undefined && <Glyph name={kindGlyph(f.kind)} style={square(px * 0.86)} />}
      {props.card != null && (
        <span data-sign-card="" style={{ position: "relative", display: "inline-block", flex: "none", width: u(thingPx * 0.8), height: u(thingPx), overflow: "hidden", borderRadius: u(3), border: `${u(2)} solid var(--game-bone)`, boxSizing: "border-box" }}>
          <CardPicture of={props.card} w={Math.round(thingPx * 0.8)} h={Math.round(thingPx)} />
        </span>
      )}
    </>
  );
}

const inRow = (gap: number): CSSProperties => ({ display: "inline-flex", alignItems: "center", gap: u(gap) });
/** What the rule does, a mark each with its number; what it costs her stands first, as a price (`Costs`). What a net goes over next is not so yet, and is pale: `nets`, the kind it would be with the card looked at. */
function Marks(props: { readonly marks: readonly SpotMark[]; readonly size: Size; readonly then?: Would; readonly nets?: Maybe<Kind | null> | undefined }) {
  const z = props.size, now = props.marks.find((m) => m.does === "nets")?.kind ?? null, nets = props.nets === undefined || props.nets === UNSURE ? now : props.nets;
  return [...props.marks.filter((m) => m.does !== "costs" && m.does !== "nets").map((m) => (
    <span key={m.does} data-mark={m.does} style={inRow(z.gap / 2)}>
      <Glyph name={markGlyph(m)} style={square(z.mark)} />
      <Fig now={m.n} then={props.then == null ? undefined : (props.then.marks[m.does] ?? undefined)} px={z.markN} />
    </span>
  )), ...(nets === null ? [] : [<span key="nets" data-mark="nets" data-nets={nets} style={{ ...inRow(0), opacity: 0.6, ...(nets === now ? {} : NOT_YET) }}><Glyph name={`net-${nets}`} style={square(z.mark)} /></span>])];
}
/** So much of a mark's number as a price is. */
export const costOf = (marks: readonly SpotMark[]): number | null => {
  const n = marks.find((m) => m.does === "costs")?.n?.replace(/^\u2212/, "");
  return n === undefined || !/^\d+$/.test(n) ? null : Number(n);
};
/** What of a rule the sign has on it in a fight; the rest is under the pointer. */
export const onSign = (m: SpotMark): boolean => m.wordsOnly !== true;
/** The price of a landing here (costs.ts `Costs.place`), or, before there is one, what the sign says it is. */
function Costs(props: { readonly marks: readonly SpotMark[]; readonly size: Size; readonly price: Seen | null }) {
  const { marks, price, size } = props;
  if (price === null && !marks.some((m) => m.does === "costs")) return null;
  const n = price?.n ?? costOf(marks) ?? UNSURE;
  return (
    <span data-mark="costs" style={{ display: "inline-flex", margin: `0 ${u(-2)}` }}>
      <Price comes={{ n, fatal: false }} h={size.price} star={3} pale={price?.pale === true} would={price?.would === true} />
    </span>
  );
}

/** A price tag's outline, `h` px high: two corners off at the end it hangs by. */
const tagCut = (h: number): string => `polygon(0 30%, ${u(h * 0.27)} 2%, 99% 0, 100% 96%, ${u(h * 0.26)} 100%, 0 68%)`;
/**
 * The prices beside the place's thing, a tag each: the kinds it goes by and what each one costs. The one her line would pay
 * is lit, and where the card looked at has her pay another, that one; the rest are pale. `lit`: where that hangs, null for
 * none; `was`: where it does now. On the map (`lit` absent) nobody pays yet, and all three stand there to be read.
 */
function Tags(props: { readonly tags: readonly SpotTag[]; readonly size: Size; readonly lit?: number | null; readonly was?: number | null }) {
  return props.tags.map((t, i) => <Tag key={t.kinds.join()} tag={t} z={props.size.tag} lies={TAG_LIES[i % TAG_LIES.length]!} lit={props.lit === undefined || props.lit === i} would={props.lit === i && props.was !== i} />);
}
/** How each hangs, in degrees. */
const TAG_LIES = [-1.2, 0.9, -0.6] as const;
function Tag(props: { readonly tag: SpotTag; readonly z: Size["tag"]; readonly lies: number; readonly lit: boolean; readonly would: boolean }) {
  const { tag: t, z, lit, would } = props;
  return (
    <TagPaper title={t.kinds.map((k) => KIND_NAME[k].title).join(", ")} says={t.says} z={z} lies={props.lies} lit={lit} attrs={{ "data-tag": t.kinds.join(" "), ...(lit ? { "data-tag-lit": "" } : {}), ...(would ? { "data-would": t.mark.n ?? "" } : {}) }}>
      {t.kinds.map((k) => <Glyph key={k} name={kindGlyph(k)} style={square(z.kind)} />)}
      {t.mark.does === "costs" ? <Price comes={{ n: Number((t.mark.n ?? "").replace(/^\u2212/, "")), fatal: false }} h={z.price} star={3} would={would} /> : (
        <>
          <Glyph name={markGlyph(t.mark)} style={square(z.kind)} />
          <span style={would ? NOT_YET : undefined}>{t.mark.n}</span>
        </>
      )}
    </TagPaper>
  );
}
/** The paper of a tag, with the hole it hangs by, and its words under the pointer; pale where it costs nothing now. */
function TagPaper(props: { readonly title: string; readonly says: string; readonly z: Size["tag"]; readonly lies: number; readonly lit: boolean; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const { z } = props, tip = useTip({ title: props.title, line: props.says }, { focusable: false, acts: false });
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={props.says} style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: u(z.gap), flex: "none", height: u(z.h), padding: `0 ${u(z.pad[1])} 0 ${u(z.pad[0])}`, rotate: `${props.lies}deg`, fontSize: u(z.n), color: COSTS.ink, opacity: props.lit ? 1 : 0.58, transition: "opacity var(--would-ms, 0ms)" }}>
      <span aria-hidden="true" style={{ position: "absolute", inset: 0, background: COSTS.sheet, clipPath: tagCut(z.h) }} />
      <span aria-hidden="true" style={{ position: "absolute", left: u(z.h * 0.13), top: "50%", width: u(z.h * 0.17), height: u(z.h * 0.17), marginTop: u(z.h * -0.085), borderRadius: "50%", background: COSTS.ink }} />
      <span data-on-paper="" style={{ position: "relative", ...inRow(z.gap) }}>{props.children}</span>
    </span>
  );
}

/** The room's price tag (mechanics/line/priced.ts): the kind that costs nothing here, or so much health; pale once she has paid for every other kind this turn. */
const PriceOf = (props: { readonly tag: PriceTag; readonly size: Size }) => (
  <TagPaper title={PRICE_TAG} says={`${props.tag.rule} ${props.tag.says}`} z={props.size.tag} lies={TAG_LIES[0]} lit={props.tag.due} attrs={{ "data-price-tag": props.tag.own }}>
    <Glyph name={kindGlyph(props.tag.own)} style={square(props.size.tag.kind)} />
    <Or h={props.size.tag.kind} />
    <Price comes={{ n: props.tag.costs, fatal: false }} h={props.size.tag.price} star={3} />
  </TagPaper>
);
const PRICE_TAG = "Price tag";

/** What it pays. */
function Pays(props: { readonly pays: readonly SpotPay[]; readonly either: boolean; readonly size: Size; /** What it paid is on its way (spot-board.tsx `Flight`), from where this stood. */ readonly off?: boolean; /** It can't be had any more. */ readonly struck?: boolean }) {
  const pays = props.pays.filter((p) => payMark(p).glyphs.length > 0), z = props.size;
  if (pays.length === 0) return null;
  return (
    <span data-sign-pays={props.struck === true ? "struck" : ""} style={{ ...inRow(z.gap), position: "relative", fontSize: u(z.payN), flex: "none", opacity: props.off === true ? 0 : undefined }}>
      {pays.map((p, i) => (
        <span key={i} data-spot-pays={p.pays} style={{ ...inRow(z.gap / 2), ...(props.struck === true ? FAINT : {}) }}>
          {props.either && i > 0 && <Or h={z.pay} />}
          {payMark(p).glyphs.map((g) => <Glyph key={g} name={g} style={square(z.pay)} />)}
          {payMark(p).n}
        </span>
      ))}
      {props.struck === true && <StruckOut lies={-7} />}
    </span>
  );
}
const FAINT: CSSProperties = { opacity: 0.45 };
/** How long a stroke through something takes to be drawn, ms. */
const STRIKES_MS = 240;
/** A line through what counts no more, drawn from its left as it comes. `lies`: how steep, in degrees. `there`: it was drawn before. */
const StruckOut = (props: { readonly lies?: number | undefined; readonly there?: boolean }) => <span aria-hidden="true" data-struck-out="" style={{ position: "absolute", left: -3, right: -3, top: "50%", height: u(3), marginTop: u(-1.5), background: "currentColor", transform: `rotate(${props.lies ?? -24}deg)`, transformOrigin: "50% 50%", ...(props.there === true ? {} : { animation: `struck-out ${STRIKES_MS}ms ease-out both` }) }} />;
const STRUCK_FRAMES = "@keyframes struck-out{from{clip-path:inset(-2px 100% -2px 0)}to{clip-path:inset(-2px 0 -2px 0)}}";
/** A tick on what is done. */
const Ticked = (props: { readonly px: number }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" style={{ position: "absolute", right: "-22%", bottom: "-14%", width: u(props.px * 0.74), height: u(props.px * 0.74), overflow: "visible" }}>
    <path d="M3 13.5L9.5 20.5L21.5 4.5" fill="none" stroke="var(--ink)" strokeWidth={9} />
    <path d="M3 13.5L9.5 20.5L21.5 4.5" fill="none" stroke="var(--hot)" strokeWidth={4.6} />
  </svg>
);
const Stroke = (props: { readonly size: Size }) => <span aria-hidden="true" style={{ width: 1.5, height: u(props.size.h * 0.55), background: "currentColor", opacity: 0.28, flex: "none" }} />;

/** A kind that counts for more here; what it gives is under the pointer. */
function Favours(props: { readonly line: LineView; readonly kind: Kind; readonly size: Size; readonly struck: boolean }) {
  const { kind: k, size: z, line } = props;
  const tip = useTip({ title: KIND_NAME[k].title, line: props.struck ? "It counted for more here. That has been eaten for this fight." : favourLine(game, line.spot, k) }, { focusable: false, acts: false });
  return (
    <span {...tip} data-favours={k} role="img" aria-label={`${KIND_NAME[k].title} here`} style={{ position: "relative", ...inRow(z.gap / 3), opacity: props.struck ? 0.45 : 1 }}>
      <Glyph name={kindGlyph(k)} style={square(z.mark)} />
      <span aria-hidden="true" style={{ width: u(z.mark * MORE), marginLeft: u(-z.gap / 3), fontSize: u(z.mark * 0.86), lineHeight: 1, textAlign: "center" }}>+</span>
      {props.struck && <StruckOut there />}
    </span>
  );
}

/** The sign of a place before anybody is in its fight: on the map. */
export function PlaceFace(props: { readonly thing: string; readonly figure: SpotFigure; readonly pays: readonly SpotPay[]; readonly either: boolean; readonly phone: boolean }) {
  const z = props.phone ? TOUCH : DESK, { marks } = props.figure, pays = props.pays.some((p) => payMark(p).glyphs.length > 0);
  return (
    <span data-place-face={props.thing} style={{ ...unit(0.86), display: "inline-flex" }}>
      <Strip h={z.h} f={z.n} endPad={`0 ${u(z.end[1])} 0 ${u(z.end[0])}`} pad={`0 ${u(z.pad)}`} end={<span style={inRow(z.near)}><Thing thing={props.thing} figure={props.figure} thingPx={z.thing} px={z.n} /><Tags tags={props.figure.tags ?? []} size={z} />{props.figure.priced !== undefined && <PriceOf tag={props.figure.priced} size={z} />}</span>}>
        {marks.length > 0 || pays ? (
          <>
            <Costs marks={marks} size={z} price={null} />
            <Marks marks={marks} size={z} />
            {marks.length > 0 && pays && <Stroke size={z} />}
            <Pays pays={props.pays} either={props.either} size={z} />
          </>
        ) : undefined}
      </Strip>
    </span>
  );
}

/** Each picture of a sign with what it means, under the rule. */
export function signMeans(figure: SpotFigure, pays: readonly SpotPay[], either: boolean): { readonly key: string; readonly node: ReactNode; readonly wide: number } | undefined {
  const rows = signRows(figure, pays);
  if (rows.length === 0) return undefined;
  return {
    key: JSON.stringify(rows),
    wide: 420,
    node: (
      <span data-sign-means="" style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", marginTop: 6 }}>
        {rows.map((r, i) => (
          <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            {either && r.pays && rows[i - 1]?.pays === true && <Or h={14} />}
            {r.glyphs.map((g) => (g === "health" ? <Plaster key={g} h={20} /> : <Glyph key={g} name={g} size={18} />))}
            {r.whole ?? `${r.n} ${r.says}`.trim()}
          </span>
        ))}
      </span>
    ),
  };
}

// ---- the sign, and what it says ------------------------------------------------------------------------------------------------

/** Worn by whatever brings the sentence back while it is pointed at: the sign, and the ring on the place's thing. */
export const SAYS_PLACE = "data-says-place";
/** What on the sign has words of its own, which lie by it: the sentence would come back over that very thing. */
const OWN_WORDS = "[data-tag], [data-price-tag], [data-favours]";
const placeAsked = (): boolean => ((el) => el?.closest(`[${SAYS_PLACE}]`) != null && el.closest(OWN_WORDS) === null)(tips.get()?.el);
/** Whether the sentence is back, for whatever hangs under it: what does goes down with its foot (`saidOn`). */
export const usePlaceAsked = (): boolean => useSyncExternalStore(tips.subscribe, placeAsked, placeAsked);

/** What else lies over a fight than a drawer or the wiki. */
const OVER_THE_FIGHT = `[data-region="crowd"], [data-region="lesson"], [role="dialog"]`;
/** A press that is none of the fight's: on what lies over it, or on a sign or a pile that only opens such. */
const besideIt = (at: Element | null): boolean => LIES_OVER.contains(at) || at?.closest?.(`${OVER_THE_FIGHT}, [data-opens-over]`) != null;
/** Escape puts something away, the rest do nothing by themselves. */
const NO_PLAY: ReadonlySet<string> = new Set(["Escape", "Shift", "Control", "Alt", "Meta", "CapsLock"]);
/** A key that opens something over the fight: the deck's and the map's, a pile's, the wiki's. */
const opens = (key: string): boolean => cornerKey(key) !== null || isPileKey(key) || isWikiKey(key);

/**
 * Whether the sentence stands: from the start of a fight in which nothing has been done yet to the first press in it, which
 * is heard and not caught. The map, the deck, the menu or the wiki opened and shut, by a sign or a key, is no such press
 * (the owner's rule: said large at the start, folded after the first press of play). No clock takes it away, and nothing
 * but the pointer brings it back.
 */
export function useFirstPress(fresh: boolean): boolean {
  const store = useStore(), [stands, setStands] = useState(fresh);
  useEffect(() => {
    if (!stands) return;
    const lies = (): boolean => store.getSnapshot().shell.drawer !== null || wiki.isOpen() || document.querySelector(OVER_THE_FIGHT) !== null;
    const pressed = (e: PointerEvent): void => {
      if (!fellBetween(e.target) && !besideIt(e.target as Element | null)) setStands(false);
    };
    const key = (e: KeyboardEvent): void => {
      if (!NO_PLAY.has(e.key) && !opens(e.key) && !lies() && !(e.key === " " && besideIt(e.target as Element | null))) setStands(false);
    };
    window.addEventListener("pointerdown", pressed, true);
    window.addEventListener("keydown", key, true);
    return () => {
      window.removeEventListener("pointerdown", pressed, true);
      window.removeEventListener("keydown", key, true);
    };
  }, [stands, store]);
  return stands && fresh;
}

/** How long the box of the sentence takes to close to the sign, ms. */
const FOLD_MS = 160;

/**
 * The number on the sign as the place stands now: while a turn plays it goes by the place's own thing on the stage.
 * Regression (2026-12-24, seen on film at the Deep Pool): all through a ride it said ×1, with the wall and the lamp at ×2.
 */
function useFigure(trick: SpotTrickView | null, plays: boolean): SpotFigure | null {
  const row = trick === null ? null : rowOf(trick.key), signAt = row?.signAt, read = (): number | null => (plays && signAt !== undefined ? farOf(row!.thing) : null);
  const far = useSyncExternalStore(onPlay, read, read);
  return trick === null || far === null || signAt === undefined ? (trick?.sign ?? null) : { ...trick.sign, n: signAt(far) };
}

/** Its sentence comes down over what is held under it (`InPlay`), and that lies on neither the sentence nor its number. */
const OVER_HELD = "calc(var(--z-live) + 1)";
/**
 * The sign, with the rule in it as long as nothing has been done. `lit`: the line as it stands would do it. `then`: how
 * it would stand with the card looked at. `fresh`: nothing has been done in this fight. `card`: the picture of a card of hers.
 */
export function PlaceSign(props: { readonly line: LineView; readonly place: string; readonly lit: boolean; readonly then?: Numbers["spot"] | undefined; /** What landing costs her here (costs.ts `Costs.place`). */ readonly price: Seen | null; readonly paid: Paid | null; /** It can't be done any more, as the turn played has it, or not after the end she points at. */ readonly struck: boolean; readonly box: DesignBox; readonly l: Pick<FightLayout, "hero" | "foes" | "stage" | "u">; readonly fresh: boolean; /** A turn plays out. */ readonly plays: boolean; readonly card: (uid: number) => SmallCard | null }) {
  const { line, paid, box } = props, spot = line.spot, trick = spot.trick;
  const p = box.form === "phone", z = sizeOf(box), w = z.said;
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const row = trick === null ? null : rowOf(trick.key), has = signHas(line), { gone, over, says, kinds, pays, lost, priced } = has;
  const goes = paid !== null && paid.to === null && row?.again !== true;
  const then = props.then ?? null;
  const first = useFirstPress(props.fresh && trick !== null);
  const asked = usePlaceAsked();
  const whole = useRef<HTMLSpanElement>(null);
  const shows = useFigure(trick, props.plays);
  const means = says === null ? undefined : signMeans(says.sign, pays, row?.either === true);
  const tip = useTip(
    says === null ? { title: props.place, line: over === null ? spotLine(spot) : `${trick!.says} ${over === "done" ? "You did it." : "It can't be done any more."}` } : { title: props.place, line: `${says.rule}${says.note === null ? "" : ` Now: ${says.note}.`}`, extra: means },
    // While the sentence stands a tap only folds it.
    { anchor: () => whole.current, acts: first },
  );
  if (bare(has)) return null;
  const spoilt = says !== null && !gone && (then?.state === "gone" || props.struck);
  const lit = says !== null && !gone && !spoilt && (then === null ? props.lit || says.sign.awake === true : then.does === true || then.state === "done" || says.sign.awake === true);
  const bad = then === null || then.sign === null ? says?.sign.bad === true : then.sign.bad === true;
  const ink = bad ? WORSE_INK : lit || goes ? "var(--hot)" : undefined;
  const open = (first || asked) && says !== null, text = says === null ? null : saidOn(says, box, props.l), beside = text?.beside ?? null;
  /** The sentence stands over what the sign says after its thing, or ends before it does: that waits until it has folded. */
  const short = open && (beside !== null || text!.end < signEnd(line, props.price, box) * unitOf(box));
  const card = says?.sign.card === undefined ? null : props.card(says.sign.card), thing = says === null ? null : { thing: row!.thing, figure: shows ?? says.sign, then: then?.sign ?? null, card };
  const marks = (says?.sign.marks ?? []).filter(onSign), costs = props.price !== null || marks.some((m) => m.does === "costs"), paying = [...pays, ...lost].some((x) => payMark(x).glyphs.length > 0), apart = kinds.length > 0 && (thing !== null || over !== null), paper = !short && (costs || marks.length > 0 || paying || (kinds.length > 0 && !apart));
  const favours = kinds.map((k) => <Favours key={k} line={line} kind={k} size={z} struck={spotEaten(spot)} />);
  const tags = says?.sign.tags ?? [], hangs = says === null ? null : litTag(says.sign);
  const end = `0 ${u(z.end[1])} 0 ${u(z.end[0])}`;
  return (
    <div data-region="place-sign" {...{ [SAYS_PLACE]: "" }} {...(trick === null ? {} : { "data-spot-trick": trick.key, "data-trick-state": trick.state })} {...(props.lit && !gone ? { "data-lit": "true" } : {})} {...(then !== null && lit !== props.lit ? { "data-would-light": String(lit) } : {})} style={{ position: "absolute", left: u(z.x), top: u(z.y), zIndex: open ? OVER_HELD : "var(--z-live)", pointerEvents: "none", opacity: says?.sign.rests === true && !spoilt ? 0.5 : 1, transition: "opacity var(--would-ms, 0ms)" }}>
      <div {...tip} role="note" aria-label={says === null ? `${props.place}. ${priced?.rule ?? spotLine(spot)}` : `${props.place}. ${wholeRule(says)}`} style={{ position: "relative", display: "inline-flex", pointerEvents: "auto", ...(p ? { margin: `${u(-REACH.up)} 0 0 ${u(-z.x)}`, padding: `${u(REACH.up)} 0 ${u(REACH.down)} ${u(z.x)}` } : {}) }}>
        {!still && (over === "lost" || lost.length > 0 || spoilt) && <style>{STRUCK_FRAMES}</style>}
        <span data-sign="" style={{ position: "relative", display: "inline-flex" }}>
          <Strip h={z.h} f={z.n} endPad={end} pad={`0 ${u(z.pad)}`} end={thing === null && over === null && paper ? undefined : (
            <>
              {thing !== null && (
                <span data-sign-thing={row!.thing} {...(spoilt ? { "data-sign-over": "lost" } : {})} style={{ position: "relative", ...inRow(z.near), color: ink }}>
                  <span style={{ ...inRow(z.near), ...(spoilt ? FAINT : {}), transition: "opacity var(--would-ms, 0ms)" }}><Thing {...thing} thingPx={z.thing} px={z.n} /></span>
                  {spoilt && <StruckOut lies={thing.figure.n === undefined ? undefined : -14} />}
                </span>
              )}
              {tags.length > 0 && !short && <Tags tags={tags} size={z} lit={then === null || then.sign === null || then.sign.tag === UNSURE ? hangs : then.sign.tag} was={hangs} />}
              {over !== null && (
                <span data-sign-over={over} style={{ position: "relative", display: "inline-flex" }}>
                  <Glyph name={thingGlyph(row!.thing)} style={{ ...square(z.thing), ...FAINT }} />
                  {over === "lost" ? <StruckOut there /> : <Ticked px={z.thing} />}
                </span>
              )}
              {priced !== undefined && !short && <PriceOf tag={priced} size={z} />}
            </>
          )}>
            {paper ? (
              <>
                <Costs marks={marks} size={z} price={props.price} />
                <Marks marks={marks} size={z} then={then?.sign ?? null} nets={then?.nets} />
                {(costs || marks.length > 0) && paying && <Stroke size={z} />}
                <Pays pays={gone ? lost : pays} either={row?.either === true} size={z} off={goes} struck={gone || spoilt} />
                {!apart && favours}
              </>
            ) : undefined}
          </Strip>
          {/*
           * What the place favours is no part of its rule, and hangs on a plate of its own. Regression (2026-12-24, a first-time player at The
           * Collection): in one row with the rule's sign its spin and grind were read as the kinds whose pieces are down, for most of the fight.
           */}
          {apart && !short && <Strip h={z.h} f={z.n} pad={`0 ${u(favoursPad(z))}`} style={{ marginLeft: u(z.gap) }}>{favours}</Strip>}
          {/* While the rule is said the sign is as large as that, with the thing at its left end, and then it closes round the thing. */}
          {text !== null && thing !== null && (
            <span ref={whole} aria-hidden={!open} {...(open ? { "data-tip-clear": "" } : {})} style={{ position: "absolute", left: beside === null ? 0 : u(beside - z.x), top: 0, zIndex: 1, display: "inline-flex", alignItems: "flex-start", pointerEvents: open ? "auto" : "none", rotate: open ? "-0.35deg" : undefined, clipPath: open ? "inset(-24px)" : beside === null ? `inset(0 calc(100% - ${u(z.end[0] + z.end[1] + z.thing)}) ${u(w.h - z.h)} 0)` : "inset(0 100% 0 0)", visibility: open ? "visible" : "hidden", transition: still ? undefined : `clip-path ${FOLD_MS}ms ease-in, visibility 0s linear ${open ? 0 : FOLD_MS}ms` }}>
              <Strip h={w.h} f={w.n} torn endPad={`0 ${u(w.end[1])} 0 ${u(w.end[0])}`} pad={`${u(4)} ${u(w.pad[1])} ${u(4)} ${u(w.pad[0])}`} {...(beside === null ? { end: <span aria-hidden="true" style={{ ...inRow(z.near), color: ink }}><Thing {...thing} thingPx={w.thing} px={w.n} again /></span> } : {})}>
                <span data-sentence={open ? "stands" : "folded"} style={{ fontSize: u(text.px), lineHeight: LEAD, letterSpacing: "0.015em" }}>
                  {text.lines.map((x, i) => (
                    <span key={i} data-words="line" style={{ display: "block", whiteSpace: "nowrap" }}>
                      {x}
                    </span>
                  ))}
                </span>
              </Strip>
              {openEnd(line, box, props.l).plate && <Strip h={z.h} f={z.n} pad={`0 ${u(favoursPad(z))}`} style={{ marginLeft: u(z.gap) }}>{favours}</Strip>}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
