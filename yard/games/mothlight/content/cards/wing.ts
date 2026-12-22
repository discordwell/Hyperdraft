// The wings: many plays in one turn, the first card of a turn, and the foe finished first.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { hit, sweep, block, draw, oil, status, grit, when, atLeast, left, opener, kill, glow, trail, card, habit } from "./kit.ts";

export const wingCards: CardDef[] = [
  card("flash", "Flashbulb", "common", 0, up => [hit(5 + up * 3)], "exhaust"),
  card("foam", "Sea Foam", "common", 1, up => [block(trail(4, 3 + up))]),
  card("skim", "Skim", "common", 1, up => [hit(7 + up * 3), draw(1)]),
  card("sweep", "Searchlight", "common", 2, up => [sweep(13 + up * 5)]),
  card("arc", "Arc Lamp", "uncommon", 1, up => [sweep(trail(4, 4 + 2 * up))]),
  card("echo", "Echo Chamber", "rare", 1, up => [hit(trail(2, 2 + up), 3)]),
  card("diver", "Kingfisher", "common", 1, up => [hit(12 + 4 * up), when(kill, oil(1), draw(2))]),
  card("shard", "Bottle Shard", "common", 0, up => [hit(4 + 2 * up), when(opener, status("exposed", 1))], "exhaust"),
  card("launch", "Cast Off", "common", 1, up => [block(7 + 3 * up), when(opener, oil(1))]),
  card("swoop", "Low Flight", "common", 1, up => [hit(6 + 2 * up), when(left(0), hit(6 + 2 * up, 2))]),
  card("twins", "Twin Stars", "uncommon", 1, up => [hit(6 + 2 * up), sweep(6 + 2 * up)]),
  card("hail", "Hailstorm", "uncommon", 2, up => [hit(7 + 2 * up, 3), when(kill, sweep(25 + up * 10))], "pocket"),
  card("stream", "Slipstream", "uncommon", 1, up => [hit(9 + 3 * up), when(atLeast({ count: "playedThisTurn" }, 3), draw(2), oil(1))], "exhaust"),
  card("full", "Full Sail", "uncommon", 1, up => [hit(6 + up, 2), when(atLeast({ count: "energy" }, 3), grit(3 + up))]),
  card("swarm", "Moth Swarm", "rare", 2, up => [hit(4 + up, glow(2, 1))], "pocket"),
  habit("chorus", "Dawn Chorus", "rare", 1, up => ({
    on: "cardDrawn", when: null, effect: [sweep(2 + up)],
  }), draw(2)),
];
