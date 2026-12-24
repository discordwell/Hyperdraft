// The Giant's two hammers as the page has them (the rule: mechanics/line/spots-bosses.ts `HAMMERS`): where the head of each
// is while he waits. His body (skin/giant.ts) holds them there with their numbers on, and the page's own words stand clear
// of them, whatever is pointed at (fight.tsx, phone/fight.tsx).

import type { Rect } from "../../../packages/shell/src/game.ts";
import type { FightLayout } from "./shape.tsx";
import { DRAWN_SHARE, FEET_DROP } from "./shape.tsx";

/** The middle of a head, from between his feet: to its side, and up; how far it is from there to its edges, across and up and down; and how much higher it goes as she points at the end it is for. All in shares of his height. */
export const HEAD = { x: 0.55, y: 0.885, wide: 0.19, high: 0.14, up: 0.06 } as const;

/** Whoever has nothing over his head: what he will do stands on what he holds. */
export const bareHead = (enemy: string): boolean => enemy === "giant";

/** Where on the page the two of them are, the left one first, with the room they go up into; none for anybody else. */
export function hammersOf(f: FightLayout["foes"][number], enemy: string): readonly Rect[] {
  if (!bareHead(enemy)) return [];
  const drawn = f.height * DRAWN_SHARE, ground = f.feet.y - FEET_DROP * drawn;
  return [-1, 1].map((side) => ({ x: f.feet.x + (side * HEAD.x - HEAD.wide) * drawn, y: ground - (HEAD.y + HEAD.high + HEAD.up) * drawn, w: 2 * HEAD.wide * drawn, h: (2 * HEAD.high + HEAD.up) * drawn }));
}
