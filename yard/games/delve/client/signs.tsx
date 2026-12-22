// What the foes will do to something of Wren's, drawn on that thing from the start of her turn (the foes' round,
// 2026-12-22; the design's shared rule 1): a stone's outline on an empty block, the lamp on a block and the spear over
// the card laid there, a line under the longest unbroken stretch with its number, a hand on a card, a light or a block.
// One set of marks for every foe: the kind picks the mark and its number is the number that will happen. The marks come
// from the turn played on a copy with the row as laid (`FoeSign`), so they move as the cards move, and nothing here works
// one out. A thing wears one mark at most, its worst; its hover (a phone's hold) says each of them in words.

import type { CSSProperties, ReactNode } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at as place } from "../../../packages/shell/src/ui/place.ts";
import type { Listed } from "./phone/hand.tsx";
import type { DelveObs, GlyphName, Model } from "./shape.tsx";
import { INK } from "./skin.tsx";
import type { CourseBox } from "./table.tsx";
import { blockAt, cellAt, foeNameIn, pageObs, rosterOf } from "./table.tsx";

/** One thing a foe will do to something of hers, as the turn played on a copy did it. */
export type FoeSign = {
  /** Who does it, by uid. */
  readonly foe: number;
  readonly kind: "frost" | "stone" | "breaks" | "lamp" | "spear" | "bite" | "pick" | "stops" | "cap" | "sticks" | "throws" | "pushes" | "takes" | "eats" | "stretch" | "calls" | "raises" | "comes" | "shakes" | "turns";
  readonly on: { readonly block: number; readonly to?: number } | { readonly card: number } | { readonly light: number } | { readonly foe: number };
  /** The number that will happen. */
  readonly n?: number;
};

export type SignKind = FoeSign["kind"];

/** Made-up signs for a look at the marks before the foes make them: a page in development reads them off the window. Goes when the foes' own arrive. */
const made = (): ((o: DelveObs) => readonly FoeSign[]) | undefined => (import.meta.env.DEV ? (globalThis as { __delveSigns?: (o: DelveObs) => readonly FoeSign[] }).__delveSigns : undefined);

/** The signs of the turn the page shows, with the row as laid on it (a card held over a place counts as laid there). */
export function signsOf(m: Pick<Model, "obs" | "shown">): readonly FoeSign[] {
  const o = pageObs(m);
  return o === null || o.turn === null ? [] : (made()?.(o) ?? []);
}

/** Who a sign's foe is, by its uid: its name as the page writes it, and its key. */
export function whoIn(m: Pick<Model, "obs" | "shown">): (uid: number) => Who {
  const foes = rosterOf(m);
  return (uid) => {
    const e = foes.find((x) => (x.uid as unknown as number) === uid);
    return e === undefined ? { name: "foe", enemy: "" } : { name: foeNameIn(m, e), enemy: e.enemy };
  };
}

/**
 * How each kind is drawn. `ground`: on the block itself, under what lies there. `tag`: a glyph and its number on the
 * thing. `range`: along the blocks from `block` to `to`. `rank`: which mark a thing with two wears, the highest. `good`:
 * it is to her gain, so its tag is in her own green, never the foes' rose.
 */
type SignLook = { readonly as: "ground" | "tag" | "range"; readonly glyph: GlyphName; readonly rank: number; readonly good?: true };
export const SIGN: { readonly [K in SignKind]: SignLook } = {
  takes: { as: "tag", glyph: "claim", rank: 90 },
  eats: { as: "tag", glyph: "claim", rank: 90 },
  breaks: { as: "tag", glyph: "boulder", rank: 80 },
  stops: { as: "tag", glyph: "stopped", rank: 70 },
  sticks: { as: "tag", glyph: "stuck", rank: 68 },
  throws: { as: "tag", glyph: "thrown", rank: 66 },
  pick: { as: "tag", glyph: "foe-pick", rank: 60 },
  bite: { as: "tag", glyph: "jaws", rank: 59 },
  spear: { as: "tag", glyph: "spear", rank: 58 },
  cap: { as: "tag", glyph: "coil", rank: 50 },
  pushes: { as: "tag", glyph: "pushed", rank: 40 },
  calls: { as: "tag", glyph: "horn", rank: 40 },
  raises: { as: "tag", glyph: "got-up", rank: 40 },
  turns: { as: "tag", glyph: "turned", rank: 30 },
  comes: { as: "tag", glyph: "crawler", rank: 20 },
  shakes: { as: "tag", glyph: "loosed", rank: 10, good: true },
  stone: { as: "ground", glyph: "boulder", rank: 45 },
  frost: { as: "ground", glyph: "frozen", rank: 44 },
  lamp: { as: "ground", glyph: "lit", rank: 5 },
  stretch: { as: "range", glyph: "bolt", rank: 55 },
};

/** Worst first: by kind, and of two of a kind the larger number. */
export const worstFirst = (a: FoeSign, b: FoeSign): number => SIGN[b.kind].rank - SIGN[a.kind].rank || (b.n ?? 0) - (a.n ?? 0);

/** The signs by what they stand on. */
export type SignsOn = {
  readonly block: ReadonlyMap<number, readonly FoeSign[]>;
  readonly card: ReadonlyMap<number, readonly FoeSign[]>;
  readonly light: ReadonlyMap<number, readonly FoeSign[]>;
  readonly foe: ReadonlyMap<number, readonly FoeSign[]>;
  /** Those that run along several blocks. */
  readonly range: readonly FoeSign[];
};

export function signsOn(signs: readonly FoeSign[]): SignsOn {
  const maps = { block: new Map<number, FoeSign[]>(), card: new Map<number, FoeSign[]>(), light: new Map<number, FoeSign[]>(), foe: new Map<number, FoeSign[]>() };
  const range: FoeSign[] = [];
  const put = (m: Map<number, FoeSign[]>, k: number, s: FoeSign) => m.set(k, [...(m.get(k) ?? []), s].sort(worstFirst));
  for (const s of signs) {
    if (SIGN[s.kind].as === "range") range.push(s);
    else if ("block" in s.on) put(maps.block, s.on.block, s);
    else if ("card" in s.on) put(maps.card, s.on.card, s);
    else if ("light" in s.on) put(maps.light, s.on.light, s);
    else put(maps.foe, s.on.foe, s);
  }
  return { ...maps, range };
}

/** The blocks a sign runs over, first to last. */
export const spanOf = (s: FoeSign): readonly [number, number] | null => ("block" in s.on ? [s.on.block, s.on.to ?? s.on.block] : null);

/** The mark a thing wears: its worst that is drawn as a tag. */
export const tagOf = (on: readonly FoeSign[] | undefined): FoeSign | null => on?.find((s) => SIGN[s.kind].as === "tag") ?? null;

// ---- the words ----

/** Who does it: the foe's name on this page, and its key in the pack (`delve_watch`), where two foes use one mark in different words. */
export type Who = { readonly name: string; readonly enemy: string };

/** A foe in a sentence: "the Lake Eel", but "The Mason" and "Lake Eel 2" as they are. */
const the = (w: Who): string => (/^the /i.test(w.name) || /\d$/.test(w.name) ? w.name.replace(/^The /, "the ") : `the ${w.name}`);
const The = (w: Who): string => the(w).replace(/^./, (c) => c.toUpperCase());

/** What a sign is on: a bare block, or a card or a thing. */
export type SignOn = "block" | "thing";

/**
 * Every sign's words, for its hover and a phone's hold: a title (its number is written after it) and a line or two in the
 * words the cards use. One table for every foe; a kind two foes use says it by the foe.
 */
const WORDS: { readonly [K in SignKind]: (w: Who, s: FoeSign, on: SignOn) => { readonly title: string; readonly line: string } } = {
  frost: (w) => ({ title: "Will freeze", line: `A card here strikes ${the(w)}, so nothing can be laid on this block next turn.` }),
  stone: (w) =>
    w.enemy.endsWith("maren")
      ? { title: "A step", line: `${The(w)} sets a stone step here. Lay a Pick on it to break it.` }
      : { title: "A stone", line: `${The(w)} drops a stone here if you leave this block empty.` },
  breaks: (_, s) => (s.n === 0 ? { title: "Lost to the stone", line: "This card breaks the stone and does nothing else. A card that digs breaks it and still fires." } : { title: "Breaks the stone", line: "The stone under this card breaks." }),
  lamp: (w, s) => ({ title: "In the lamplight", line: `A card laid here draws ${the(w)}'s spear.${"block" in s.on && s.on.to !== undefined && s.on.to !== s.on.block ? ` Next turn the light is on block ${s.on.to + 1}.` : ""}` }),
  spear: (w) => ({ title: "Spear", line: `${The(w)} strikes you once this card has fired. It passes your walls.` }),
  bite: (w) => ({ title: "Bite", line: `${The(w)} bites you just before this block fires, unless it has fallen by then.` }),
  pick: (w) => ({ title: "His pick", line: `It strikes you when the Work comes to this block. What raises your cards raises it. If ${the(w)} falls first, it does nothing.` }),
  stops: (w) =>
    w.enemy.endsWith("bearer")
      ? { title: "Stopped", line: `${The(w)}'s shield covers this block, so this card hurts nobody.` }
      : w.enemy.endsWith("shell")
        ? { title: "Stopped", line: `Only the first card to strike ${the(w)} gets in. This one does it no harm.` }
        : { title: "Stopped", line: `This card does ${the(w)} no harm.` },
  cap: (w) => ({ title: "Goes no further than", line: `This card takes ${the(w)} to the end of a coil. The rest of its hit is lost.` }),
  sticks: (w) => ({ title: "Sticks", line: `The first card to strike ${the(w)} sticks in it and does nothing.` }),
  throws: (w) => ({ title: "Thrown down", line: `${The(w)} throws this to your discard pile.` }),
  pushes: (w, s) => ("block" in s.on && s.on.to === undefined ? { title: "Pushed off", line: `${The(w)} pushes this off the end of your course, to your discard pile.` } : { title: "Pushed", line: `${The(w)} pushes this one block to the right.` }),
  takes: (w, s, on) =>
    "light" in s.on
      ? { title: "Will be taken", line: `${The(w)} puts this light in his sack at the end of his turn.` }
      : on === "block"
        ? { title: "Will be taken", line: `${The(w)} takes this block. A Hall Miner carries it: fell him and it is yours again.` }
        : { title: "Will be taken", line: `It does the most harm this Work, so ${the(w)} takes it and its block. A Hall Miner carries them: fell him and they are yours again.` },
  eats: (w) => ({ title: "Will be eaten", line: `${The(w)} eats this light and does nothing else. Fell it and the light is yours again.` }),
  stretch: (w) => ({ title: "Shock", line: `${The(w)}'s shock runs your longest row of filled blocks. An empty block cuts it short.` }),
  calls: () => ({ title: "Will call a King's Miner", line: "This Work makes no noise. Dig, or lay a card that makes some, and he strikes you instead." }),
  raises: () => ({ title: "Will be got up", line: "It gets up as good as new, in place of his blow. Each foe gets up once." }),
  comes: (w) => ({ title: "Comes here next", line: `${The(w)} crawls over this block next turn. Only a card under it reaches it, or one that hits every foe.` }),
  shakes: (w) => ({ title: "Shakes a light loose", line: `This card hurts ${the(w)} enough that a light falls from his sack. It stands beside your course, lit.` }),
  turns: (w) => ({ title: "The shield turns", line: `The other half did more harm, so ${the(w)} covers that half next turn.` }),
};

/** A thing's signs in words, worst first, as its hover and a phone's hold list them. */
export const signsListed = (signs: readonly FoeSign[] | undefined, whoOf: (uid: number) => Who, on: SignOn): readonly Listed[] =>
  (signs ?? []).map((s) => ({ glyph: SIGN[s.kind].glyph, ...WORDS[s.kind](whoOf(s.foe), s, on), ...(s.n === undefined || s.kind === "breaks" ? {} : { n: s.n }) }));

// ---- the drawings ----

/** The sizes of a tag: a finger's form is smaller, never under a phone's number. */
const TAG = { desk: { h: 38, glyph: 30, px: 28, pad: 7 }, phone: { h: 21, glyph: 17, px: 17, pad: 3 } } as const;

/** One mark: its glyph and its number, dark on the foes' rose (her green where it is to her gain). It takes no press: the thing under it says its words. */
export function SignTag(props: { readonly sign: FoeSign; readonly phone: boolean; readonly k?: number; readonly style?: CSSProperties }) {
  const { sign } = props;
  const s = SIGN[sign.kind];
  const t = TAG[props.phone ? "phone" : "desk"];
  const k = props.k ?? 1;
  return (
    <span data-sign={sign.kind} data-sign-n={sign.n} aria-hidden="true" className="display" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3 * k, boxSizing: "border-box", height: t.h * k, minWidth: t.h * k, padding: `0 ${t.pad * k}px`, fontSize: t.px * k, lineHeight: 1, whiteSpace: "nowrap", background: s.good === true ? INK.moss : INK.rose, color: INK.coal, border: `${props.phone ? 1.5 : 2}px solid ${INK.coal}`, borderRadius: props.phone ? 5 : 7, pointerEvents: "none", ...props.style }}>
      <Glyph name={s.glyph} size={t.glyph * k} />
      {sign.n !== undefined && <span>{sign.n}</span>}
    </span>
  );
}

const svg = (w: number, h: number, body: string): string => `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="display:block;overflow:visible">${body}</svg>`;
const Svg = (props: { readonly html: string; readonly r: Rect; readonly name: string; readonly style?: CSSProperties }) => <span data-sign-ground={props.name} aria-hidden="true" style={{ ...place(props.r), pointerEvents: "none", ...props.style }} dangerouslySetInnerHTML={{ __html: props.html }} />;

/** Lamplight on a block: a beam down on it, and its edge aglow so it shows round a card laid there. `next` is where it stands after the foes' turn, faint. */
function Lamplight(props: { readonly cell: Rect; readonly next: boolean; readonly phone: boolean }) {
  const { cell, next } = props;
  const up = props.phone ? 8 : 22;
  const glow = props.phone ? 7 : 16;
  return (
    <span data-sign-ground={next ? "lamp-next" : "lamp"} aria-hidden="true" style={{ ...place(cell), pointerEvents: "none", borderRadius: 6, ...(next ? { outline: `2px dashed ${INK.flame}`, outlineOffset: -1, opacity: 0.6 } : { boxShadow: `0 0 0 ${props.phone ? 2 : 4}px ${INK.flame}, 0 0 ${glow}px ${glow / 2}px ${INK.amber}` }) }}>
      <span style={{ position: "absolute", left: 0, right: 0, top: -up, bottom: 0, background: `linear-gradient(${INK.moon}, ${INK.flame})`, opacity: next ? 0.22 : 0.62, clipPath: "polygon(34% 0, 66% 0, 100% 100%, 0 100%)" }} />
    </span>
  );
}

/** A boulder's outline, in a box 100 by 100. */
const BOULDER = "M8 96L4 58L18 26L46 8L76 14L95 44L97 96Z";

/** Where a stone will land: a boulder's outline over the block, dashed, with nothing in it yet. */
const FallingStone = (props: { readonly face: Rect }) => (
  <Svg name="stone" r={props.face} html={svg(100, 100, `<path d="${BOULDER}" fill="${INK.coal}" fill-opacity="0.34" stroke="${INK.coal}" stroke-width="6.5" stroke-linejoin="round"/><path d="${BOULDER}" fill="none" stroke="${INK.rose}" stroke-width="4" stroke-dasharray="11 7" stroke-linejoin="round"/>`)} />
);

/**
 * Rime creeping in from a cell's edges, a ragged frame round what lies there: shards of uneven depth, `deep` at most, half
 * of that along the top, where a card's name is, so it covers no word and no number.
 */
export function rimePath(w: number, h: number, deep: number): string {
  // Each shard's depth and its place along the edge, uneven and the same every time.
  const shard = (i: number): number => [0.95, 0.4, 0.7, 0.3, 1, 0.55, 0.35, 0.8][i % 8]!;
  const pts: string[] = [];
  let i = 0;
  const edge = (len: number, k: number, at: (along: number, d: number) => readonly [number, number]) => {
    const n = Math.max(3, Math.round(len / (deep * 1.15)));
    for (let j = 0; j < n; j++, i++) {
      pts.push(at((j / n) * len, deep * k * 0.18).join(" "));
      pts.push(at(((j + 0.35 + 0.3 * shard(i + 3)) / n) * len, deep * k * shard(i)).join(" "));
    }
  };
  edge(w, 0.5, (x, d) => [x, d]);
  edge(h, 1, (y, d) => [w - d, y]);
  edge(w, 1, (x, d) => [w - x, h - d]);
  edge(h, 1, (y, d) => [d, h - y]);
  return `M0 0H${w}V${h}H0ZM${pts.join("L")}Z`;
}

const Rime = (props: { readonly cell: Rect; readonly phone: boolean }) => {
  const { cell } = props;
  const out = props.phone ? 2 : 6;
  const w = cell.w + 2 * out;
  const h = cell.h + 2 * out;
  const d = rimePath(w, h, props.phone ? 9 : 20);
  // Its own shade under it, so the ice is read on a pale card.
  return <Svg name="frost" r={{ x: cell.x - out, y: cell.y - out, w, h }} style={{ zIndex: 3 }} html={svg(w, h, `<path d="${d}" fill="${INK.azure}" fill-rule="evenodd" transform="translate(0 ${props.phone ? 1 : 2})"/><path d="${d}" fill="${INK.ice}" fill-rule="evenodd"/><rect x="1" y="1" width="${w - 2}" height="${h - 2}" fill="none" stroke="${INK.rime}" stroke-width="${props.phone ? 1.5 : 3}"/>`)} />;
};

/** What is on the blocks themselves, under the cards: the lamp's light and where it goes next, and stones about to land. */
export function SignGround(props: { readonly on: SignsOn; readonly course: CourseBox; readonly len: number; readonly full: ReadonlySet<number>; readonly phone: boolean }): ReactNode {
  const out: ReactNode[] = [];
  for (const [at, signs] of props.on.block)
    for (const s of signs) {
      if (s.kind === "lamp") {
        const to = "block" in s.on ? s.on.to : undefined;
        if (to !== undefined && to !== at && to >= 0 && to < props.len) out.push(<Lamplight key={`next-${s.foe}`} cell={cellAt(props.course, to)} next phone={props.phone} />);
        out.push(<Lamplight key={`lamp-${s.foe}`} cell={cellAt(props.course, at)} next={false} phone={props.phone} />);
      }
      // A block that something lies on wears that thing's own mark (the push that makes the room), and its hover says the stone.
      if (s.kind === "stone" && !props.full.has(at)) out.push(<FallingStone key={`stone-${at}`} face={blockAt(props.course, at)} />);
    }
  return out;
}

/** What lies along several blocks: the longest unbroken stretch, a heavy line at its foot with its number. */
function Stretch(props: { readonly sign: FoeSign; readonly course: CourseBox; readonly phone: boolean }) {
  const span = spanOf(props.sign);
  if (span === null) return null;
  const a = cellAt(props.course, span[0]);
  const b = cellAt(props.course, span[1]);
  const w = b.x + b.w - a.x;
  const foot = a.y + a.h + (props.phone ? -1 : 4);
  const line = props.phone ? 3 : 6;
  const up = props.phone ? 6 : 12;
  const edge = `${line}px solid ${INK.rose}`;
  return (
    <span data-sign-range="stretch" aria-hidden="true" style={{ position: "absolute", left: a.x, top: foot - up, width: w, height: up + line, boxSizing: "border-box", borderBottom: edge, borderLeft: edge, borderRight: edge, borderRadius: "0 0 6px 6px", filter: `drop-shadow(0 0 0 ${INK.coal}) drop-shadow(0 1px 0 ${INK.coal})`, zIndex: 3, pointerEvents: "none" }}>
      <SignTag sign={props.sign} phone={props.phone} k={props.phone ? 0.95 : 0.74} style={{ position: "absolute", left: "50%", bottom: -line, transform: `translate(-50%, ${props.phone ? 62 : 50}%)` }} />
    </span>
  );
}

/** A thing the course holds that may wear a mark: its uid, its first block, its width, and whether it stands there already. */
export type Bearer = { readonly uid: number; readonly at: number; readonly width: number; readonly stands: boolean };

/**
 * Where a thing's mark stands. On a laid card it takes the band of the card's own picture, between its name and its
 * numbers; on a thing that stands, its foot, below its chips; on a bare block its middle. On a phone a laid card's
 * foot, and over a thing that stands, whose chips fill it, the row above.
 */
export function tagBox(cell: Rect, on: "laid" | "stands" | "bare", phone: boolean): Rect {
  const h = phone ? TAG.phone.h : TAG.desk.h * Math.min(1, cell.h / 152);
  const mid = (y: number): Rect => ({ x: cell.x, y: Math.round(y), w: cell.w, h });
  if (phone) return on === "laid" ? mid(cell.y + cell.h - h - 1) : on === "stands" ? mid(cell.y - h + 2) : mid(cell.y + (cell.h - h) / 2);
  return on === "laid" ? mid(cell.y + cell.h * 0.26) : on === "stands" ? mid(cell.y + cell.h - h - 10) : mid(cell.y + cell.h - cell.w / 2 - h / 2);
}

/** The marks over the course: one a thing, one a bare block, the frost round the blocks it takes, and the line under a stretch. */
export function SignMarks(props: { readonly on: SignsOn; readonly course: CourseBox; readonly bearers: readonly Bearer[]; readonly phone: boolean }): ReactNode {
  const { on, course, phone } = props;
  const k = phone ? 1 : Math.min(1, course.cell / 152);
  const under = new Map<number, Bearer>();
  for (const b of props.bearers) for (let i = 0; i < b.width; i++) under.set(b.at + i, b);
  // A thing's marks are its own and those of the blocks it lies on: the worst of them is drawn.
  const worn = (b: Bearer): readonly FoeSign[] => [...(on.card.get(b.uid) ?? []), ...Array.from({ length: b.width }, (_, i) => on.block.get(b.at + i) ?? []).flat()].sort(worstFirst);
  const tags: { readonly key: string; readonly sign: FoeSign; readonly r: Rect; readonly uid?: number }[] = [];
  for (const b of props.bearers) {
    const sign = tagOf(worn(b));
    if (sign !== null) tags.push({ key: `on-${b.uid}`, sign, r: tagBox(cellAt(course, b.at, b.width), b.stands ? "stands" : "laid", phone), uid: b.uid });
  }
  for (const [at, signs] of on.block) {
    const sign = under.has(at) ? null : tagOf(signs);
    if (sign !== null) tags.push({ key: `block-${at}`, sign, r: tagBox(cellAt(course, at), "bare", phone) });
  }
  // A laid card's mark stands where its picture was: the picture goes out from under it.
  const signed = tags.filter((t) => t.uid !== undefined && !phone).map((t) => `[data-region="course"] [data-card-uid="${t.uid}"] .card-window > *`);
  return (
    <>
      {signed.length > 0 && <style>{`${signed.join(", ")} { visibility: hidden; }`}</style>}
      {[...on.block].filter(([, signs]) => signs.some((s) => s.kind === "frost")).map(([at]) => (
        <Rime key={`frost-${at}`} cell={cellAt(course, at)} phone={phone} />
      ))}
      {on.range.map((s, i) => (
        <Stretch key={`range-${s.foe}-${i}`} sign={s} course={course} phone={phone} />
      ))}
      {tags.map((t) => (
        <span key={t.key} style={{ ...place(t.r), display: "grid", placeItems: "center", zIndex: 4, pointerEvents: "none" }}>
          <SignTag sign={t.sign} phone={phone} k={k} />
        </span>
      ))}
    </>
  );
}
