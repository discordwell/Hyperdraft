// The tide: what comes back next turn, what waits on top of the draw pile, and foes made to wait.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { hit, sweep, block, draw, oil, status, grit, next, onTop, pause, card } from "./kit.ts";

export const tideCards: CardDef[] = [
  card("fog", "Fog Horn", "common", 1, up => [status("shaken", 1 + up), hit(7)]),
  card("bell", "Bell Buoy", "rare", 0, up => [draw(3 + up), oil(1)], "exhaust"),
  card("soundings", "Soundings", "common", 1, up => [draw(3 + up), onTop]),
  card("mooring", "Mooring Line", "common", 1, up => [block(10 + 3 * up), onTop, next(draw(1))]),
  card("flare", "Signal Flare", "common", 1, up => [hit(8 + 4 * up), next(draw(2))]),
  card("shoals", "Shallows", "common", 1, up => [block(6 + 3 * up), draw(1)], "pocket"),
  card("ripples", "Ripples", "common", 1, up => [sweep(6 + 2 * up), next(sweep(8 + 2 * up))]),
  card("hush", "Hush", "uncommon", 1, up => [pause("chosen"), draw(1 + up)], "pocket", "exhaust"),
  card("highwater", "Flood Tide", "uncommon", 1, up => [block(8 + 3 * up), next(oil(2), draw(2))], "exhaust"),
  card("comet", "Comet Tail", "uncommon", 2, up => [status("exposed", 1, "allEnemies"), next(sweep(8 + 2 * up, 3))]),
  card("tonight", "Moonrise", "uncommon", 0, up => [next(grit(3 + up), draw(2))], "exhaust"),
  card("still", "Dead Calm", "rare", 2, up => [pause("allEnemies"), next(oil(2 + up), draw(3))], "exhaust"),
];
