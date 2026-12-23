// Which thing a press with a card in the air belongs to: the one it is on, whatever is drawn over it there, or the
// nearest one beside it. Regression (a player, 2026-12-23): in three fights a press on the Night Guard's middle put the
// card back, for his pole's hover lay over him.

import type { Game } from "../../../packages/core/src/index.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { figureBox } from "./fight.tsx";
import { DROP, HERO } from "./shape.tsx";
import type { FightLayout } from "./table.tsx";

/** Him, as what the pointer is on: a card that goes to a thing can't go to him. */
export const HIM = -2;

/** How far beside a thing a press is still on it: 60 px of a window 1728 wide, and on a small one a finger's width. */
const BESIDE = { share: 60 / 1728, least: 24 };

type Point = { readonly x: number; readonly y: number };
type Standing = { readonly uid: number; readonly loose: boolean; readonly boxes: readonly Rect[] };

/** The room as a press reads it: whoever stands in it, how far beside one a press is still on it, and where the room ends over his hand. */
export type Room = { readonly standing: readonly Standing[]; readonly beside: number; readonly stage: Rect; readonly foot: number };

/** `foot`: the top of the hand's own strip. A loose thing comes after the rest, so where two meet the press is on one a card can go to. */
export function roomOf(l: FightLayout & { readonly phone?: { readonly columns: readonly { readonly id: string; readonly r: Rect }[] } }, foot: number, enemyOf: (uid: number) => string, g: Game): Room {
  const things = l.things.flatMap((t) => {
    const s = l.stands.get(t.figure);
    const more = [l.lines.get(t.uid), l.phone?.columns.find((c) => c.id === t.figure)?.r].filter((r) => r !== undefined);
    return s === undefined ? [] : [{ uid: t.uid, loose: t.stand === "loose", boxes: [figureBox(s, enemyOf(t.uid), g), ...more] }];
  });
  return {
    standing: [{ uid: HIM, loose: false, boxes: [figureBox(l.stands.get(HERO)!, "")] }, ...things.filter((t) => !t.loose), ...things.filter((t) => t.loose)],
    beside: Math.max(BESIDE.least, l.size.w * BESIDE.share),
    stage: l.stage,
    foot,
  };
}

const off = (r: Rect, p: Point): number => Math.hypot(Math.max(r.x - p.x, 0, p.x - r.x - r.w), Math.max(r.y - p.y, 0, p.y - r.y - r.h));

/** The thing a press at `p` is on or nearest to, him too, or null on empty floor further off and in the hand's strip. */
const standsAt = (room: Room, p: Point): Standing | null => {
  if (!(p.y < room.foot)) return null;
  let best: { readonly t: Standing; readonly d: number } | null = null;
  for (const t of room.standing) {
    const d = Math.min(...t.boxes.map((r) => off(r, p)));
    if (d <= room.beside && (best === null || d <= best.d)) best = { t, d };
  }
  return best?.t ?? null;
};

/** The same, by uid. */
export const thingAt = (room: Room, p: Point): number | null => standsAt(room, p)?.uid ?? null;

/** Where a card that goes to a thing lands, let go at `p`: on that thing, else on the stage. */
export function landsAt(room: Room, p: Point): string | null {
  const t = standsAt(room, p);
  if (t?.loose === true) return DROP.thing(t.uid);
  return p.y < room.foot && off(room.stage, p) === 0 ? DROP.stage : null;
}
