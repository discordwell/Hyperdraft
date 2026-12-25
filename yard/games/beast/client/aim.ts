// Which thing a press with a card in the air belongs to: the one whose sign or plate it is on, the one it is on, whatever
// is drawn over it there, or the nearest one beside it. Regressions (2026-12-23): in three fights a player's press on the
// Site Security's middle put the card back, for his pole's hover lay over him; and a press on the sign over a small thing
// went to the tall one beside it, whose body was nearer than the small one's head.

import type { Game } from "../../../packages/core/src/index.ts";
import type { FigureId, Rect, StageScene } from "../../../packages/shell/src/game.ts";
import { figureDrawn } from "./art.tsx";
import { HEAD } from "./corners.ts";
import { hasBody } from "./skin/body/man.ts";
import { figureBox, ringAround } from "./fight.tsx";
import { BAR_H } from "./phone/rect.tsx";
import { DROP, HERO } from "./shape.tsx";
import type { FightLayout } from "./table.tsx";
import { INTENT_REACH, INTENT_ROOM } from "./table.tsx";

/** Him, as what the pointer is on: a card that goes to a thing can't go to him. */
export const HIM = -2;

/** How far beside a thing a press is still on it: 60 px of a window 1728 wide, and on a small one a finger's width. */
const BESIDE = { share: 60 / 1728, least: 24 };

type Point = { readonly x: number; readonly y: number };
/** `says`: a loose thing's sign over its head and its plate at its feet, which are the thing itself. */
type Standing = { readonly uid: number; readonly loose: boolean; readonly says: readonly Rect[]; readonly boxes: readonly Rect[] };

/** The room as a press reads it: whoever stands in it, how far beside one a press is still on it, and where the room ends over his hand. */
export type Room = { readonly standing: readonly Standing[]; readonly beside: number; readonly stage: Rect; readonly foot: number };

/**
 * Each figure's own box on the page: what its ring goes round, and where a hover, a press or an arrow's point is on it. All
 * that is drawn of a loose thing as it stands now (`scene`, the 3D stage's; skin/cast-drawn.ts), and never narrower than a
 * standing figure. By its size at rest in the cage, on a flat stage (no `scene`), where nobody has measured it, and his own:
 * nothing is aimed at him, and his arm lies over the cage.
 */
export function bodies(l: Pick<FightLayout, "stage" | "stands" | "things">, scene: Pick<StageScene, "figures"> | null, enemyOf: (uid: number) => string, g: Game): ReadonlyMap<FigureId, Rect> {
  const box = (id: FigureId, enemy: string, loose: boolean): readonly [FigureId, Rect][] => {
    const s = l.stands.get(id), f = loose ? scene?.figures.find((x) => x.id === id) : undefined, round = f === undefined ? null : figureDrawn(f.art);
    if (s === undefined) return [];
    if (id === HERO && hasBody()) return [[id, { x: s.feet.x + HIS.left * s.height, y: s.feet.y - HIS.high * s.height, w: HIS.wide * s.height, h: HIS.high * s.height }]];
    if (f === undefined || round === null) return [[id, figureBox(s, enemy, g)]];
    const [left, right, up] = round, more = Math.max(0, STANDS - left - right) / 2;
    return [[id, { x: l.stage.x + f.feet.x - (left + more) * f.height, y: l.stage.y + f.feet.y - up * f.height, w: (left + right + 2 * more) * f.height, h: up * f.height }]];
  };
  return new Map([...box(HERO, "", false), ...l.things.flatMap((t) => box(t.figure, enemyOf(t.uid), t.stand === "loose"))]);
}
/** Where his body out of the file is on the page, from where he stands, in his heights: from one paw to the other, and to the tips of his horns (skin/theatre.tsx `IN_A_FIGHT`). */
const HIS = { left: -0.465, wide: 0.805, high: 1.05 } as const;
/** How wide a standing figure is at the least, in its own heights. */
const STANDS = 0.6;

/** `foot`: the top of the hand's own strip. A loose thing comes after the rest, so where two meet the press is on one a card can go to. */
export function roomOf(l: FightLayout & { readonly phone?: { readonly intents: ReadonlyMap<number, Rect>; readonly columns: readonly { readonly id: string; readonly r: Rect }[] } }, foot: number, body: ReadonlyMap<FigureId, Rect>): Room {
  const things = l.things.flatMap((t) => {
    const s = l.stands.get(t.figure);
    if (s === undefined) return [];
    const there = (...of: readonly (Rect | undefined)[]) => of.filter((r) => r !== undefined);
    const plate = l.lines.get(t.uid), box = body.get(t.figure), column = l.phone?.columns.find((c) => c.id === t.figure)?.r;
    if (t.stand !== "loose") return [{ uid: t.uid, loose: false, says: [], boxes: there(box, plate, column) }];
    const sign = l.phone === undefined ? { x: s.intent.x - INTENT_REACH, y: s.intent.y - INTENT_ROOM, w: 2 * INTENT_REACH, h: INTENT_ROOM } : l.phone.intents.get(t.uid);
    return [{ uid: t.uid, loose: true, says: there(sign, plate), boxes: there(box, column) }];
  });
  // Under the bar, whose controls take no card, and at a desk down to the hand.
  const top = l.stage.y + (l.phone === undefined ? HEAD : BAR_H);
  return {
    standing: [{ uid: HIM, loose: false, says: [], boxes: [body.get(HERO)!] }, ...things.filter((t) => !t.loose), ...things.filter((t) => t.loose)],
    beside: Math.max(BESIDE.least, l.size.w * BESIDE.share),
    stage: { ...l.stage, y: top, h: (l.phone === undefined ? foot : l.stage.y + l.stage.h) - top },
    foot,
  };
}

const off = (r: Rect, p: Point): number => Math.hypot(Math.max(r.x - p.x, 0, p.x - r.x - r.w), Math.max(r.y - p.y, 0, p.y - r.y - r.h));

/** The one of `of` that comes last of those nearest to a press, `d` its distance. */
const nearest = (of: readonly Standing[], d: (t: Standing) => number): Standing | null =>
  of.reduce<{ readonly t: Standing | null; readonly d: number }>((best, t) => (d(t) <= best.d ? { t, d: d(t) } : best), { t: null, d: Number.MAX_VALUE }).t;

/**
 * The thing whose sign or plate a press at `p` is on, else the thing it is on, else the nearest beside it (as asked, 2026-12-23), him too; null on empty floor further off and in the hand's strip.
 * `goes`: what the card in the air can go to, which for one card is who is in the cage too (Trick or Treat).
 */
const standsAt = (room: Room, p: Point, goes: readonly number[]): Standing | null => {
  if (!(p.y < room.foot)) return null;
  const on = (r: Rect): boolean => off(r, p) === 0;
  const from = (rs: readonly Rect[]): number => Math.min(...rs.map((r) => off(r, p)));
  const signed = nearest(room.standing.filter((t) => t.says.some(on)), (t) => Math.min(...t.says.filter(on).map((r) => Math.abs(r.x + r.w / 2 - p.x))));
  // Where two are drawn over one another it is on the loose one whose middle it is nearer to, for how wide each is.
  const here = room.standing.filter((t) => t.boxes.some(on)), loose = here.filter((t) => t.loose || goes.includes(t.uid));
  const across = (t: Standing): number => Math.min(...t.boxes.filter(on).map((r) => Math.abs(r.x + r.w / 2 - p.x) / r.w));
  return signed ?? nearest(loose.length > 0 ? loose : here, across) ?? nearest(room.standing.filter((t) => from([...t.boxes, ...t.says]) <= room.beside), (t) => from([...t.boxes, ...t.says]));
};

/** The same, by uid. */
export const thingAt = (room: Room, p: Point, goes: readonly number[] = []): number | null => standsAt(room, p, goes)?.uid ?? null;

/**
 * The top of the plate a card in the air at `p` is over and does something to there, which the card stays clear of (as asked,
 * 2026-12-23). `all`: what it does something to, played on the room. Null where it is over none of it.
 */
export function plateUnder(l: Pick<FightLayout, "lines" | "cage" | "plate">, room: Room, p: Point, all: { readonly cage: boolean; readonly things: readonly number[] } | null): number | null {
  const near = all === null ? null : thingAt(room, p);
  if (near !== null && all!.things.includes(near)) return l.lines.get(near)?.y ?? null;
  return all?.cage === true && off(ringAround(l.cage, l.plate), p) === 0 ? l.plate.y : null;
}

/** Where a card that goes to a thing lands, let go at `p`: on that thing, else on the stage. */
export function landsAt(room: Room, p: Point, goes: readonly number[] = []): string | null {
  const t = standsAt(room, p, goes);
  if (t !== null && (t.loose || goes.includes(t.uid))) return DROP.thing(t.uid);
  return p.y < room.foot && off(room.stage, p) === 0 ? DROP.stage : null;
}
