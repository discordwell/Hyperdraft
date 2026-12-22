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
import type { CourseView, DelveObs, GlyphName, Model } from "./shape.tsx";
import { INK } from "./skin.tsx";
import type { FoeSign } from "../mechanics/types.ts";
import type { CourseBox } from "./table.tsx";
import { blockAt, cellAt, foeNameIn, foeNamed, pageObs, rosterOf } from "./table.tsx";

/**
 * What a foe is doing to the course already, before a card is laid (`CourseView.foes`): the lamp's light on a block, a
 * Crawler over one, a pick laid in one, a Hound's head over one, a shield over a run of them.
 */
type Now = "lit" | "hangs" | "laid-pick" | "waits" | "covers";
/** The kinds the page draws: what a foe is doing now, and what it will do. */
export type SignKind = FoeSign["kind"] | Now;
/** One mark on something of hers: a foe's own sign, or what it is doing already. */
export type Sign = Omit<FoeSign, "kind"> & { readonly kind: SignKind };

/** What each foe with a place on the course is doing there, by its key. */
const NOW: { readonly [ask: string]: Now | undefined } = { watch: "lit", crawler: "hangs", household: "laid-pick", hound: "waits", bearer: "covers" };

/** What the foes are doing to the course now, off their state as the page has it. */
export const signsNow = (foes: CourseView["foes"]): readonly Sign[] =>
  foes.flatMap((f): readonly Sign[] => {
    const kind = f.ask === undefined ? undefined : NOW[f.ask];
    if (kind === undefined) return [];
    if (kind === "covers") return f.from === undefined || f.to === undefined ? [] : [{ foe: f.uid, kind, on: { block: f.from, to: f.to } }];
    return f.at === undefined ? [] : [{ foe: f.uid, kind, on: { block: f.at }, ...(f.n === undefined ? {} : { n: f.n }) }];
  });

const sameThing = (a: Sign["on"], b: Sign["on"]): boolean => JSON.stringify(a) === JSON.stringify(b);
/** What a foe is doing that its own sign says with its number: the pick laid in a block, once the Work will fire it. */
const SAID_BY: { readonly [K in Now]?: FoeSign["kind"] } = { "laid-pick": "pick", waits: "bite" };

/** Each mark once: a foe that stops three hits of one card stops that card, and a number said again is the last one said. */
export function each(signs: readonly Sign[]): readonly Sign[] {
  const out: Sign[] = [];
  for (const s of signs) {
    const i = out.findIndex((x) => x.foe === s.foe && x.kind === s.kind && sameThing(x.on, s.on));
    if (i < 0) out.push(s);
    else out[i] = s;
  }
  return out.filter((s) => !out.some((x) => x.foe === s.foe && x.kind === SAID_BY[s.kind as Now] && sameThing(x.on, s.on)));
}

/** Made-up signs for a look at the marks before the foes make them: a page in development reads them off the window. Goes when the foes' own arrive. */
const made = (): ((o: DelveObs) => readonly Sign[]) | undefined => (import.meta.env.DEV ? (globalThis as { __delveSigns?: (o: DelveObs) => readonly Sign[] }).__delveSigns : undefined);

/** The marks of the turn the page shows, with the row as laid on it (a card held over a place counts as laid there). */
export function signsOf(m: Pick<Model, "obs" | "shown">): readonly Sign[] {
  const o = pageObs(m);
  if (o === null || o.turn === null) return [];
  return each(made()?.(o) ?? [...signsNow(o.turn.course.foes), ...o.turn.after.signs]);
}

/** Who a sign's foe is, by its uid: its name as the page writes it, and its key. */
export function whoIn(m: Pick<Model, "obs" | "shown">): (uid: number) => Who {
  const foes = rosterOf(m);
  const came = pageObs(m)?.turn?.after.came ?? [];
  return (uid) => {
    const e = foes.find((x) => (x.uid as unknown as number) === uid);
    if (e !== undefined) return { name: foeNameIn(m, e), enemy: e.enemy };
    // One that comes in during the Work as laid.
    const enemy = came.find((x) => x.uid === uid)?.enemy ?? "";
    return { name: foeNamed(enemy) ?? "foe", enemy };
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
  turns: { as: "range", glyph: "turned", rank: 30 },
  comes: { as: "ground", glyph: "crawler", rank: 20 },
  shakes: { as: "tag", glyph: "loosed", rank: 10, good: true },
  stone: { as: "ground", glyph: "boulder", rank: 45 },
  frost: { as: "ground", glyph: "frozen", rank: 44 },
  "laid-pick": { as: "tag", glyph: "foe-pick", rank: 25 },
  waits: { as: "tag", glyph: "jaws", rank: 24 },
  hangs: { as: "ground", glyph: "crawler", rank: 22 },
  lamp: { as: "ground", glyph: "lit", rank: 4 },
  lit: { as: "ground", glyph: "lit", rank: 5 },
  covers: { as: "range", glyph: "stopped", rank: 60 },
  stretch: { as: "range", glyph: "bolt", rank: 55 },
};

/** Worst first: by kind, and of two of a kind the larger number. */
export const worstFirst = (a: Sign, b: Sign): number => SIGN[b.kind].rank - SIGN[a.kind].rank || (b.n ?? 0) - (a.n ?? 0);

/** The signs by what they stand on. */
export type SignsOn = {
  readonly block: ReadonlyMap<number, readonly Sign[]>;
  readonly card: ReadonlyMap<number, readonly Sign[]>;
  readonly light: ReadonlyMap<number, readonly Sign[]>;
  readonly foe: ReadonlyMap<number, readonly Sign[]>;
  /** Those that run along several blocks. */
  readonly range: readonly Sign[];
};

export function signsOn(signs: readonly Sign[]): SignsOn {
  const maps = { block: new Map<number, Sign[]>(), card: new Map<number, Sign[]>(), light: new Map<number, Sign[]>(), foe: new Map<number, Sign[]>() };
  const range: Sign[] = [];
  const put = (m: Map<number, Sign[]>, k: number, s: Sign) => m.set(k, [...(m.get(k) ?? []), s].sort(worstFirst));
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
export const spanOf = (s: Sign): readonly [number, number] | null => ("block" in s.on ? [s.on.block, s.on.to ?? s.on.block] : null);

/** The mark a thing wears: its worst that is drawn as a tag. */
export const tagOf = (on: readonly Sign[] | undefined): Sign | null => on?.find((s) => SIGN[s.kind].as === "tag") ?? null;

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
const WORDS: { readonly [K in SignKind]: (w: Who, s: Sign, on: SignOn) => { readonly title: string; readonly line: string } } = {
  frost: (w) => ({ title: "Will freeze", line: `A card here strikes ${the(w)}, so nothing can be laid on this block next turn.` }),
  stone: (w) =>
    w.enemy.endsWith("maren")
      ? { title: "A step", line: `${The(w)} sets a stone step here. Lay a Pick on it to break it.` }
      : { title: "A stone", line: `${The(w)} drops a stone here if you leave this block empty.` },
  breaks: (_, s) => (s.n === 0 ? { title: "Lost to the stone", line: "This card breaks the stone and does nothing else. A card that digs breaks it and still fires." } : { title: "Breaks the stone", line: "The stone under this card breaks." }),
  lit: (w) => ({ title: "In the lamplight", line: `A card laid here draws ${the(w)}'s spear once it has fired.` }),
  lamp: (w) => ({ title: "Lit next turn", line: `${The(w)} moves his lamp to this block.` }),
  hangs: (w) => ({ title: `${w.name} hangs here`, line: "Only a card under it reaches it, or one that hits every foe." }),
  "laid-pick": (w) => ({ title: "His pick", line: `Nothing can be laid here while it lies here. It won't strike this turn.` }),
  waits: (w) => ({ title: `${w.name} waits here`, line: "It won't bite this turn." }),
  covers: (w) => ({ title: "Under the shield", line: `A card here hurts nobody while ${the(w)} covers this half. Digging, Guard, walls and lights work as ever.` }),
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
export const signsListed = (signs: readonly Sign[] | undefined, whoOf: (uid: number) => Who, on: SignOn): readonly Listed[] =>
  (signs ?? []).map((s) => ({ glyph: SIGN[s.kind].glyph, ...WORDS[s.kind](whoOf(s.foe), s, on), ...(numberOf(s) === null || s.kind === "stops" ? {} : { n: numberOf(s) }) }));

// ---- the drawings ----

/** The sizes of a tag: a finger's form is smaller, never under a phone's number. */
const TAG = { desk: { h: 38, glyph: 30, px: 28, pad: 7 }, phone: { h: 21, glyph: 17, px: 17, pad: 3 } } as const;

/** The number a mark shows: the sign's own, 0 on a card whose hits are stopped, and none on a stone that breaks. */
const numberOf = (s: Sign): number | null => (s.kind === "stops" ? 0 : s.kind === "breaks" ? null : (s.n ?? null));

/** One mark: its glyph and its number, dark on the foes' rose (her green where it is to her gain). It takes no press: the thing under it says its words. */
export function SignTag(props: { readonly sign: Sign; readonly phone: boolean; readonly k?: number; readonly style?: CSSProperties }) {
  const { sign } = props;
  const s = SIGN[sign.kind];
  const n = numberOf(sign);
  const t = TAG[props.phone ? "phone" : "desk"];
  const k = props.k ?? 1;
  return (
    <span data-sign={sign.kind} data-sign-n={n ?? undefined} aria-hidden="true" className="display" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3 * k, boxSizing: "border-box", height: t.h * k, minWidth: t.h * k, padding: `0 ${t.pad * k}px`, fontSize: t.px * k, lineHeight: 1, whiteSpace: "nowrap", background: s.good === true ? INK.moss : INK.rose, color: INK.coal, border: `${props.phone ? 1.5 : 2}px solid ${INK.coal}`, borderRadius: props.phone ? 5 : 7, pointerEvents: "none", ...(sign.kind === "waits" || sign.kind === "laid-pick" ? { opacity: 0.65 } : {}), ...props.style }}>
      <Glyph name={s.glyph} size={t.glyph * k} />
      {n !== null && <span>{n}</span>}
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

/**
 * A Crawler over a block, in a box 132 by 84 over a cell 116 wide: its body above the cell's top and its legs down both
 * its sides, so it is seen round a card laid there and covers none of it. `next`: where it hangs after its move, its body's outline alone.
 */
const LEGS = "M46 20L26 6L13 40M44 25L18 22L5 62M86 20L106 6L119 40M88 25L114 22L127 62";
const CRAWLER_BODY = "M36 16L46 5H86L96 16L88 29H44Z";
const Crawler = (props: { readonly cell: Rect; readonly next: boolean; readonly phone: boolean }) => {
  const k = props.cell.w / 116;
  const r: Rect = { x: props.cell.x - 8 * k, y: props.cell.y - 24 * k, w: 132 * k, h: 84 * k };
  const body = props.next
    ? `<path d="${CRAWLER_BODY}" stroke="${INK.coal}" stroke-width="5"/><path d="${CRAWLER_BODY}" stroke="${INK.rose}" stroke-width="2.5" stroke-dasharray="7 5"/><path d="M58 15H63V21H58ZM70 15H75V21H70Z" fill="${INK.rose}"/>`
    : `<path d="${LEGS}" stroke="${INK.coal}" stroke-width="9"/><path d="${CRAWLER_BODY}" stroke="${INK.coal}" stroke-width="5"/><path d="${LEGS}" stroke="${INK.rose}" stroke-width="4.5"/><path d="${CRAWLER_BODY}" fill="${INK.rose}"/><path d="M58 15H63V21H58ZM70 15H75V21H70Z" fill="${INK.coal}"/>`;
  return <Svg name={props.next ? "comes" : "hangs"} r={r} style={{ zIndex: 3, ...(props.next ? { opacity: 0.7 } : {}) }} html={svg(132, 84, `<g stroke-linejoin="round" stroke-linecap="round" fill="none">${body}</g>`)} />;
};

/** The box a mark along several blocks takes: from its first cell to its last. */
function spanBox(sign: Sign, course: CourseBox): Rect | null {
  const span = spanOf(sign);
  if (span === null) return null;
  const a = cellAt(course, span[0]);
  const b = cellAt(course, span[1]);
  return { x: a.x, y: a.y, w: b.x + b.w - a.x, h: a.h };
}

/** What is on the blocks themselves, under the cards: the lamp's light and where it goes next, and stones about to land. */
export function SignGround(props: { readonly on: SignsOn; readonly course: CourseBox; readonly full: ReadonlySet<number>; readonly phone: boolean }): ReactNode {
  const out: ReactNode[] = [];
  for (const s of props.on.range) {
    // The shade under a shield lies behind the cards, so their numbers stay as clear as ever.
    const r = s.kind === "covers" ? spanBox(s, props.course) : null;
    if (r !== null) out.push(<span key={`shade-${s.foe}`} data-sign-ground="covers" aria-hidden="true" style={{ ...place(r), background: `linear-gradient(${INK.granite}, ${INK.coal})`, opacity: 0.45, pointerEvents: "none" }} />);
  }
  for (const [at, signs] of props.on.block)
    for (const s of signs) {
      if (s.kind === "lit" || s.kind === "lamp") out.push(<Lamplight key={`${s.kind}-${s.foe}`} cell={cellAt(props.course, at)} next={s.kind === "lamp"} phone={props.phone} />);
      // A block that something lies on wears that thing's own mark (the push that makes the room), and its hover says the stone.
      if (s.kind === "stone" && !props.full.has(at)) out.push(<FallingStone key={`stone-${at}`} face={blockAt(props.course, at)} />);
    }
  return out;
}

/** A phone's hand stands close under the course: a line's number there lies over the blank top of a hand card, not under it. A course that slides (`slides`) is cut at its foot, so its number stands higher. */
const OVER_HAND = "calc(var(--z-live) + 1)";

/** A shield over the blocks it covers: its rim round them, over the cards' edges. `next`: the half it turns to, dashed, with the turn's arrow. */
function Shield(props: { readonly sign: Sign; readonly course: CourseBox; readonly phone: boolean; readonly slides: boolean }) {
  const r = spanBox(props.sign, props.course);
  if (r === null) return null;
  const next = props.sign.kind === "turns";
  const [over, rim, round] = props.phone ? [3, 3, 9] : [9, 6, 22];
  return (
    <span data-sign-range={props.sign.kind} aria-hidden="true" style={{ position: "absolute", left: r.x - over, top: r.y - over, width: r.w + 2 * over, height: r.h + 2 * over, boxSizing: "border-box", border: next ? `${rim * 0.6}px dashed ${INK.rose}` : `${rim}px solid ${INK.iron}`, borderRadius: `${round}px ${round}px ${round * 2}px ${round * 2}px`, ...(next ? {} : { boxShadow: `0 0 0 2px ${INK.coal}, inset 0 0 0 2px ${INK.coal}` }), zIndex: next && props.phone ? OVER_HAND : 3, pointerEvents: "none" }}>
      {next && <SignTag sign={props.sign} phone={props.phone} k={props.phone ? 0.9 : 0.74} style={{ position: "absolute", left: "50%", bottom: 0, transform: `translate(-50%, ${props.slides ? 10 : 60}%)` }} />}
    </span>
  );
}

/** What lies along several blocks: the longest unbroken stretch, a heavy line at its foot with its number. */
function Stretch(props: { readonly sign: Sign; readonly course: CourseBox; readonly phone: boolean; readonly slides: boolean }) {
  const r = spanBox(props.sign, props.course);
  if (r === null) return null;
  const foot = r.y + r.h + (props.phone ? -1 : 4);
  const line = props.phone ? 3 : 6;
  const up = props.phone ? 6 : 12;
  const edge = `${line}px solid ${INK.rose}`;
  return (
    <span data-sign-range="stretch" aria-hidden="true" style={{ position: "absolute", left: r.x, top: foot - up, width: r.w, height: up + line, boxSizing: "border-box", borderBottom: edge, borderLeft: edge, borderRight: edge, borderRadius: "0 0 6px 6px", filter: `drop-shadow(0 0 0 ${INK.coal}) drop-shadow(0 1px 0 ${INK.coal})`, zIndex: props.phone ? OVER_HAND : 3, pointerEvents: "none" }}>
      <SignTag sign={props.sign} phone={props.phone} k={props.phone ? 0.95 : 0.74} style={{ position: "absolute", left: "50%", bottom: -line, transform: `translate(-50%, ${props.slides ? 25 : props.phone ? 62 : 50}%)` }} />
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
export function SignMarks(props: { readonly on: SignsOn; readonly course: CourseBox; readonly bearers: readonly Bearer[]; readonly phone: boolean; readonly slides?: boolean }): ReactNode {
  const { on, course, phone } = props;
  const slides = props.slides === true;
  const k = phone ? 1 : Math.min(1, course.cell / 152);
  const under = new Map<number, Bearer>();
  for (const b of props.bearers) for (let i = 0; i < b.width; i++) under.set(b.at + i, b);
  // A thing's marks are its own and those of the blocks it lies on: the worst of them is drawn.
  const worn = (b: Bearer): readonly Sign[] => [...(on.card.get(b.uid) ?? []), ...Array.from({ length: b.width }, (_, i) => on.block.get(b.at + i) ?? []).flat()].sort(worstFirst);
  const tags: { readonly key: string; readonly sign: Sign; readonly r: Rect; readonly uid?: number }[] = [];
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
      {[...on.block].flatMap(([at, signs]) => signs.filter((s) => s.kind === "hangs" || s.kind === "comes").map((s) => <Crawler key={`${s.kind}-${s.foe}`} cell={cellAt(course, at)} next={s.kind === "comes"} phone={phone} />))}
      {on.range.map((s) => (s.kind === "stretch" ? <Stretch key={`stretch-${s.foe}`} sign={s} course={course} phone={phone} slides={slides} /> : <Shield key={`${s.kind}-${s.foe}`} sign={s} course={course} phone={phone} slides={slides} />))}
      {tags.map((t) => (
        <span key={t.key} style={{ ...place(t.r), display: "grid", placeItems: "center", zIndex: 4, pointerEvents: "none" }}>
          <SignTag sign={t.sign} phone={phone} k={k} />
        </span>
      ))}
    </>
  );
}
