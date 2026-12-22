// The harbour wall: Block that is still there to hit with.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { hit, sweep, block, draw, oil, status, grit, next, when, atLeast, guard, scale, card, habit } from "./kit.ts";

export const guardCards: CardDef[] = [
  card("shellback", "Shellback", "common", 1, up => [hit(scale(guard, 5 + 4 * up))], "pocket"),
  card("jetty", "Breakwater", "common", 2, up => [block(11 + 4 * up), hit(scale(guard, 0))]),
  card("reef", "Reef Knot", "common", 1, up => [block(7 + 3 * up), when(atLeast(guard, 12), oil(1))], "exhaust"),
  card("raft", "Life Raft", "common", 1, up => [block(8), next(block(7 + 5 * up))]),
  card("silk", "Spun Silk", "common", 0, up => [block(3 + 2 * up), when(atLeast(guard, 9), draw(2))], "exhaust"),
  card("glass", "Sea Glass", "uncommon", 1, up => [block(scale(guard, 5 + 4 * up))], "exhaust"),
  card("breakers", "Breakers", "uncommon", 1, up => [sweep(scale(guard, 4 + 4 * up)), when(atLeast(guard, 14), status("shaken", 1, "allEnemies"))]),
  card("tiller", "Hard to Port", "uncommon", 1, up => [block(6 + 3 * up), when(atLeast(guard, 12), grit(3))]),
  habit("wall", "Sea Wall", "rare", 2, up => ({
    on: "turnEnd", when: null, effect: [sweep(scale(guard, 0, 1 + up))],
  }), block(8)),
  card("mirror", "Mirror Bay", "rare", 2, up => [hit(scale(guard, 3 + 2 * up), 3)], "pocket"),
];
