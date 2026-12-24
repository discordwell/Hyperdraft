// Which thing a press with a card in the air belongs to: the one whose sign or plate it is on, the one it is on, whatever
// is drawn over it there, or the nearest one beside it. Regressions (2026-12-23): in three fights a player's press on the
// Night Guard's middle put the card back, for his pole's hover lay over him; and a press on the sign over a small thing
// went to the tall one beside it, whose body was nearer than the small one's head.

import type { Game } from "../../../packages/core/src/index.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { figureBox, ringAround } from "./fight.tsx";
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

/** `foot`: the top of the hand's own strip. A loose thing comes after the rest, so where two meet the press is on one a card can go to. */
export function roomOf(l: FightLayout & { readonly phone?: { readonly intents: ReadonlyMap<number, Rect>; readonly columns: readonly { readonly id: string; readonly r: Rect }[] } }, foot: number, enemyOf: (uid: number) => string, g: Game): Room {
  const things = l.things.flatMap((t) => {
    const s = l.stands.get(t.figure);
    if (s === undefined) return [];
    const there = (...of: readonly (Rect | undefined)[]) => of.filter((r) => r !== undefined);
    const plate = l.lines.get(t.uid), box = figureBox(s, enemyOf(t.uid), g), column = l.phone?.columns.find((c) => c.id === t.figure)?.r;
    if (t.stand !== "loose") return [{ uid: t.uid, loose: false, says: [], boxes: there(box, plate, column) }];
    const sign = l.phone === undefined ? { x: s.intent.x - INTENT_REACH, y: s.intent.y - INTENT_ROOM, w: 2 * INTENT_REACH, h: INTENT_ROOM } : l.phone.intents.get(t.uid);
    return [{ uid: t.uid, loose: true, says: there(sign, plate), boxes: there(box, column) }];
  });
  return {
    standing: [{ uid: HIM, loose: false, says: [], boxes: [figureBox(l.stands.get(HERO)!, "")] }, ...things.filter((t) => !t.loose), ...things.filter((t) => t.loose)],
    beside: Math.max(BESIDE.least, l.size.w * BESIDE.share),
    stage: l.stage,
    foot,
  };
}

const off = (r: Rect, p: Point): number => Math.hypot(Math.max(r.x - p.x, 0, p.x - r.x - r.w), Math.max(r.y - p.y, 0, p.y - r.y - r.h));

/** The one of `of` that comes last of those nearest to a press, `d` its distance. */
const nearest = (of: readonly Standing[], d: (t: Standing) => number): Standing | null =>
  of.reduce<{ readonly t: Standing | null; readonly d: number }>((best, t) => (d(t) <= best.d ? { t, d: d(t) } : best), { t: null, d: Number.MAX_VALUE }).t;

/** The thing whose sign or plate a press at `p` is on, else the thing it is on, else the nearest beside it (as asked, 2026-12-23), him too; null on empty floor further off and in the hand's strip. */
const standsAt = (room: Room, p: Point): Standing | null => {
  if (!(p.y < room.foot)) return null;
  const on = (r: Rect): boolean => off(r, p) === 0;
  const from = (rs: readonly Rect[]): number => Math.min(...rs.map((r) => off(r, p)));
  const signed = nearest(room.standing.filter((t) => t.says.some(on)), (t) => Math.min(...t.says.filter(on).map((r) => Math.abs(r.x + r.w / 2 - p.x))));
  return signed ?? nearest(room.standing.filter((t) => t.boxes.some(on)), () => 0) ?? nearest(room.standing.filter((t) => from([...t.boxes, ...t.says]) <= room.beside), (t) => from([...t.boxes, ...t.says]));
};

/** The same, by uid. */
export const thingAt = (room: Room, p: Point): number | null => standsAt(room, p)?.uid ?? null;

/**
 * The top of the plate a card in the air at `p` is over and does something to there, which the card stays clear of (as asked,
 * 2026-12-23). `on`: the thing it is played on there; `all`: what one played on the room does something to. Null where it
 * is over nothing it goes to.
 */
export function plateUnder(l: Pick<FightLayout, "lines" | "cage" | "plate">, room: Room, p: Point, on: number | null, all: { readonly cage: boolean; readonly things: readonly number[] } | null): number | null {
  const near = on ?? (all === null ? null : thingAt(room, p));
  if (near !== null && (near === on || all?.things.includes(near) === true)) return l.lines.get(near)?.y ?? null;
  return all?.cage === true && off(ringAround(l.cage, l.plate), p) === 0 ? l.plate.y : null;
}

/** Where a card that goes to a thing lands, let go at `p`: on that thing, else on the stage. */
export function landsAt(room: Room, p: Point): string | null {
  const t = standsAt(room, p);
  if (t?.loose === true) return DROP.thing(t.uid);
  return p.y < room.foot && off(room.stage, p) === 0 ? DROP.stage : null;
}

/** The same for one that hangs clear of the finger that has it: the thing its own middle at `p` is on, else the one the finger is at, at `low`. */
export function landsOver(room: Room, p: Point, low: number | null): string | null {
  const [on, under] = [landsAt(room, p), low === null ? null : landsAt(room, { x: p.x, y: low })];
  return on === null || on === DROP.stage ? (under ?? on) : on;
}
