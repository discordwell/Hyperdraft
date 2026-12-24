// The Adder on her row (2026-12-24; mechanics/course/foes/adder.ts): a piece of it over each block, each with its health on
// it and what the turn as laid leaves, and its neck from the end of the row up to its head on the stage. A piece lies on a
// bare block; over a wall, a laid card or the marks of its block it lifts, so that both are seen, and its number has the
// strip over the row to itself (frame/room.ts `BACK`). One that falls slides off to the front and leaves the
// block bare. A piece is pressed for nothing: pointed at, it says what the head says (fight.tsx).

import { useRef, type CSSProperties } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { at as place } from "../../../packages/shell/src/ui/place.ts";
import { piecesOf } from "../mechanics/course/foes/adder.ts";
import type { FoeSign } from "../mechanics/types.ts";
import { enamel } from "./enamel.ts";
import { BACK } from "./frame/room.ts";
import { isPhone } from "./phone/fight.tsx";
import type { CourseView, Laid, Model } from "./shape.tsx";
import { LID, neckTo, pieceOver, thickAt } from "./skin/adder.ts";
import { figure, tallOf } from "./skin/cast.ts";
import type { Drawn } from "./skin/foe-things.ts";
import { INK } from "./skin.tsx";
import type { FightLayout, Placed } from "./table.tsx";
import { READ, blockAt, cellAt, foesDid, pageObs } from "./table.tsx";

type FoeSeen = CourseView["foes"][number];
type Lies = FoeSeen & { readonly pieces: readonly number[] };
export const liesOn = (f: FoeSeen | undefined): f is Lies => f?.pieces !== undefined;

/** A piece: the block it is over, its health now, and what the turn as laid leaves of it, while that is still to come. */
export type Piece = { readonly at: number; readonly n: number; readonly after?: number };

type Struck = FoeSign & { readonly on: { readonly block: number }; readonly n: number };
const strikes = (signs: readonly FoeSign[], uid: number): readonly Struck[] => signs.filter((s): s is Struck => s.foe === uid && s.kind === "piece" && "block" in s.on && s.n !== undefined);
const struck = (pieces: readonly number[], s: Struck): readonly number[] => pieces.map((n, i) => (i === s.on.block ? s.n : n));
const sum = (ns: readonly number[]): number => ns.reduce((a, b) => a + b, 0);

/** Its pieces as the page stands. */
export function piecesOn(m: Pick<Model, "obs" | "shown" | "view">, f: Lies): readonly Piece[] {
  const turn = pageObs(m)?.turn ?? null, will = strikes(turn?.after.signs ?? [], f.uid), did = strikes(foesDid(m), f.uid);
  const now = (hp: number, from: readonly number[]) => piecesOf({ pieces: from }, hp);
  if ((m.view?.fired ?? 0) === 0 && did.length === 0) {
    const then = turn?.after.foes.find((x) => x.uid === f.uid);
    const left = then === undefined ? null : now(then.down ? 0 : Math.max(0, then.hp - (then.bite ?? 0)), will.reduce(struck, f.pieces));
    return f.pieces.map((n, at) => ({ at, n, ...(left === null ? {} : { after: left[at]! }) }));
  }
  const hp = m.view?.inner.encounter?.enemies.find((e) => (e.uid as unknown as number) === f.uid)?.hp ?? 0;
  let left = did.reduce(struck, f.pieces);
  // Its health falls a moment before the piece that lost it is told: what is gone already is the next one's.
  for (const next of will.slice(did.length)) if (sum(left) > hp) left = struck(left, next);
  return now(hp, left).map((n, at) => ({ at, n }));
}

/** A cell of its picture: as large as a cell of Wren's. */
const cellOf = (l: FightLayout): number => l.figures[0]!.height / figure("hero").h;
const strip = (l: FightLayout): number => BACK[isPhone(l) ? "phone" : "desk"];
const boxAt = (d: Drawn, x: number, y: number, u: number): Rect => ({ x: x - d.x * u, y: y - (d.h - d.y) * u, w: d.w * u, h: d.h * u });
const Picture = (props: { readonly d: Drawn; readonly r: Rect; readonly name: string; readonly style?: CSSProperties }) => (
  <span data-adder={props.name} aria-hidden="true" style={{ ...place(props.r), display: "block", lineHeight: 0, pointerEvents: "none", ...props.style }} dangerouslySetInnerHTML={{ __html: props.d.svg }} />
);

/** How far up from the top of its cell the middle of each piece is, in cells: on a bare block, and over what is there. */
function levels(l: FightLayout, n: number): readonly { readonly low: number; readonly high: number }[] {
  const c = l.course, u = cellOf(l);
  return Array.from({ length: n }, (_, i) => {
    const r = thickAt(i, n), low = (c.block - c.cell) / u + r - .5;
    return { low, high: Math.max(low, (c.marks + strip(l) - 2) / u - r - LID) };
  });
}
/** A piece's ends hang so far under its middle. */
const HANGS = 1.4;

const FALLS_CSS = "@keyframes delve-piece-falls{from{transform:none;opacity:1}35%{opacity:1}}";
/** Off its block and down to the front. */
const FALLS: CSSProperties = { opacity: 0, transform: "translate(-6%, 150%) rotate(-9deg)", animation: "delve-piece-falls calc(var(--t-slow) * 1.6) cubic-bezier(.5,0,.9,.6)", zIndex: 4 };

/**
 * The pieces over the row. `full`: the blocks something lies on, stands on or is marked over, where a piece lifts.
 * `front`: what is before the blocks, the numbers and the pieces that fall; else the pieces that lie there, behind all of it.
 */
export function AdderRow(props: { readonly pieces: readonly Piece[]; readonly was: readonly number[]; readonly full: ReadonlySet<number>; readonly l: FightLayout; readonly front: boolean; /** It stands past the light, as its figure does. */ readonly dark: boolean }) {
  const { pieces, l, full, front } = props, n = pieces.length, u = cellOf(l), level = levels(l, n), phone = isPhone(l);
  const up = pieces.map(({ at }) => (full.has(at) ? level[at]!.high : level[at]!.low));
  const there = (at: number): boolean => (pieces[at]?.n ?? 0) > 0;
  /** Where two pieces meet; its own height at a gap, and down on the ground where the neck goes on. */
  const meets = (at: number, by: number): number => (by === n ? level[at]!.low : there(by) ? (up[at]! + up[by]!) / 2 : up[at]!) - HANGS;
  return (
    <>
      {front && <style>{FALLS_CSS}</style>}
      {pieces.map((p) => {
        const cell = cellAt(l.course, p.at), falls = p.n === 0 && props.was[p.at]! > 0, goes = p.after === 0;
        if (p.n === 0 && !falls) return null;
        const d = pieceOver(p.at, n, l.course.block / u, up[p.at]!, [meets(p.at, p.at - 1), meets(p.at, p.at + 1)], props.dark);
        if (!front || falls) return front === falls ? <Picture key={p.at} name={`piece-${p.at}`} d={d} r={boxAt(d, cell.x, cell.y, u)} style={falls ? FALLS : goes ? { opacity: .55 } : {}} /> : null;
        const mid = Math.min(cell.y - (up[p.at]! + LID / 2) * u, full.has(p.at) ? l.course.y - strip(l) / 2 : Infinity);
        const said = p.after === undefined || p.after === p.n ? `${p.n} health` : goes ? `${p.n} health, and it falls this turn` : `${p.n} health, ${p.after} after this turn`;
        return (
          <span key={p.at} data-piece={p.at} data-piece-n={p.n} data-piece-after={p.after} role="img" aria-label={`The piece over block ${p.at + 1}: ${said}`} className="display" style={{ position: "absolute", left: cell.x + cell.w / 2, top: mid, transform: "translate(-50%, -50%)", display: "inline-flex", alignItems: "center", gap: phone ? 2 : 4, padding: phone ? "0 3px" : "0 6px", height: phone ? 17 : 23, boxSizing: "border-box", whiteSpace: "nowrap", fontSize: phone ? 15.5 : READ + 2, lineHeight: 1, ...enamel("iron"), pointerEvents: "none", zIndex: 3 }}>
            <span style={goes ? { textDecoration: "line-through", textDecorationThickness: phone ? 2 : 3, textDecorationColor: INK.rose } : p.after !== undefined && p.after !== p.n ? { opacity: .7 } : {}}>{p.n}</span>
            {p.after !== undefined && p.after !== p.n && !goes && <><span aria-hidden="true">→</span><span>{p.after}</span></>}
          </span>
        );
      })}
    </>
  );
}

/** Where the row ends, and how high its neck begins there. */
function rowEnd(l: FightLayout, n: number): { readonly x: number; readonly y: number } {
  const last = cellAt(l.course, n - 1), low = levels(l, n)[n - 1]!.low - HANGS, x = last.x + last.w;
  return { x: isPhone(l) ? Math.min(x, l.phone.courseView.x + l.phone.courseView.w) : x, y: last.y - low * cellOf(l) };
}
/** Where the neck goes into the figure: at the left of its picture. */
const footOf = (f: Placed, art: string, u: number): number => f.feet.x - (figure(art).w / 2 - FOOT_IN) * ((f.height / tallOf(art)) || u);
const FOOT_IN = 14;

type NeckAt = { readonly n: number; readonly l: FightLayout; readonly f: Placed; readonly art: string; readonly dark: boolean };
/** Felled, it gives as its head comes down, lies there with it, and goes from the stage as it does (the shell's director.ts `LIES_ON`: 700 ms still, and 400 to fade). */
const NECK_CSS = "@keyframes delve-neck-falls{0%{transform:none;opacity:1}8%{transform:translateY(5px)}14%,64%{transform:translateY(3px);opacity:1}100%{transform:translateY(3px);opacity:0}}";
const GIVES: CSSProperties = { opacity: 0, animation: "delve-neck-falls calc(var(--t-slow) * 3.44) linear" };

/** Its neck, from the end of the row up to its figure `f` on the stage; `gives`: that figure has been felled. */
function AdderNeck({ n, l, f, art, dark, gives }: NeckAt & { readonly gives: boolean }) {
  const u = cellOf(l), from = rowEnd(l, n), to = footOf(f, art, u);
  const d = neckTo(Math.max(8, (to - from.x) / u), (from.y - f.feet.y) / u, dark);
  return <>{gives && <style>{NECK_CSS}</style>}<Picture name="neck" d={d} r={boxAt(d, from.x, from.y, u)} style={gives ? GIVES : {}} /></>;
}

/** The neck of the one that lies along her blocks: as it stands (`now`), and after that, while the page still has its pieces, as it stood last. */
export function NeckOf(props: { readonly uid: number; readonly now: NeckAt | null }) {
  const last = useRef<{ readonly uid: number; readonly at: NeckAt } | null>(null);
  if (props.now !== null) last.current = { uid: props.uid, at: props.now };
  const stood = last.current;
  return stood === null || stood.uid !== props.uid ? null : <AdderNeck {...stood.at} gives={props.now === null} />;
}

/** The blocks with nothing on them that has words of its own: there a piece is pointed at where it lies. */
export const bareBlocks = (course: CourseView, laid: readonly Laid[], widths: Readonly<Record<number, number>>): ReadonlySet<number> =>
  new Set(course.blocks.filter((b) => b.stands === null && !(b.face && course.seam.ore > 0) && !laid.some((x) => x.at <= b.at && b.at < x.at + (widths[x.uid] ?? 1))).map((b) => b.at));

/**
 * Where a pointer on its body gets the head's words: the strip over the row, each piece that is left, and its neck. Over
 * a `bare` block it reaches down to the block's top, where the piece lies; none is while a card is held, which the blocks take.
 */
export function adderAreas(l: FightLayout, pieces: readonly Piece[], f: Placed, bare: ReadonlySet<number>): readonly Rect[] {
  const c = l.course, h = strip(l), end = rowEnd(l, pieces.length), to = Math.max(end.x + 1, Math.min(f.plate.x, f.feet.x));
  return [
    ...pieces.filter((p) => p.n > 0).map((p): Rect => ({ x: cellAt(c, p.at).x, y: c.y - h, w: c.block + c.gap, h: h + (bare.has(p.at) ? blockAt(c, p.at).y - c.y : 0) })),
    { x: end.x + c.gap, y: f.feet.y - h, w: to - end.x - c.gap, h: end.y - f.feet.y + h },
  ];
}
