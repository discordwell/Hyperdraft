// The wick: energy held back. Cards that read the energy you have, pay for ending on exactly one, or spend the last drop.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { hit, sweep, block, draw, oil, grit, next, when, left, sparked, heat, scale, glow, card, habit } from "./kit.ts";

export const glowCards: CardDef[] = [
  card("mist", "Mist Veil", "common", 1, up => [block(glow(4, 3 + up))]),
  card("wisp", "Marsh Wisp", "common", 0, up => [oil(1 + up)], "exhaust"),
  card("fan", "Fan the Wick", "common", 1, up => [draw(2 + up), oil(1)], "exhaust"),
  card("sun", "Sun Fleck", "uncommon", 0, up => [hit(glow(1, 2 + up))], "exhaust"),
  card("spark", "Spark Shower", "uncommon", 1, up => [hit(3 + up, 3)]),
  card("lens", "Fresnel Lens", "rare", 1, up => [hit(glow(3, 7 + up * 2)), block(6)]),
  card("locket", "Match Safe", "common", 0, up => [oil(1), block(3 + 3 * up)], "pocket", "exhaust"),
  card("pilot", "Lantern Spark", "common", 1, up => [hit(8 + 3 * up), when(sparked, grit(2))]),
  card("trim", "Trim the Wick", "common", 1, up => [block(7 + 3 * up), when(sparked, draw(2))]),
  card("stump", "Candle Stub", "common", 1, up => [hit(8 + 4 * up), when(left(0), oil(1))], "exhaust"),
  card("flurry", "Wing Beats", "common", 1, up => [hit(4 + up, 2), when(sparked, hit(4 + up, 2))]),
  card("dusk", "Dusk Oil", "common", 0, up => [block(4 + 3 * up), next(oil(2))], "exhaust"),
  card("gale", "Gale Lantern", "uncommon", 2, up => [grit(2 + up), sweep(8), when(sparked, block(9))], "exhaust"),
  card("keeper", "Lightkeeper", "uncommon", 1, up => [block(scale(heat, 5, 2 + up)), draw(1)]),
  habit("anchor", "Anchor Light", "uncommon", 1, up => ({
    on: "statusApplied", to: "player", status: "grit", when: null, effect: [block(7 + 3 * up)],
  }), block(4)),
  habit("vigil", "Night Watch", "rare", 1, up => ({
    on: "turnEnd", when: sparked, effect: [next(oil(1), draw(2 + up))],
  }), draw(1)),
  card("furnace", "White Flame", "rare", 1, up => [grit(scale(heat, 0)), hit(4 + up, 3)], "exhaust"),
];
