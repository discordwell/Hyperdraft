// Kinds of arm, each a place for a hand: five plain ones to begin with, and one of three after each of the first two bosses.
// The words and the exact rules: D of the pool.

import { rule } from "../fight/types.ts";
import type { Hand } from "../fight/types.ts";
import type { Arm } from "../rules/types.ts";

export const ARMS = {
  plain: { looks: "arm" },
  davit: {
    boss: 1, looks: "hook",
    fight: rule({
      n: {}, text: "The hand in it never tires, and never lets go until what it holds is gone.",
      on: { tire: (_c, _a, _n, t) => Math.min(0, t), slip: () => true, canDrop: () => false },
    }),
  },
  shyOne: {
    boss: 1, looks: "eye",
    fight: rule({
      n: {}, text: "What the hand in it holds cannot be hit or taken. It cannot hold a foe.",
      on: { canGrab: (c, _a, _n, id) => (c.foe(id) ? false : undefined), canStand: (c, a, _n, id) => a === null || !c.held(a).includes(id), safe: () => true },
    }),
  },
  nightWatch: {
    boss: 1, looks: "lamp",
    fight: rule({
      n: {}, text: "The hand in it squeezes once more after the foes have acted.",
      // A place is told of the hand in it, though the type has nobody there.
      on: { foesDone: (c, a: Hand | null) => { if (a !== null && a.on !== null && a.stuck === null && a.out <= 0) c.squeeze(a); } },
    }),
  },
  backDoor: {
    boss: 2, looks: "maw",
    fight: rule({ n: {}, text: "It is filled with the hand that was spent last, not from the deck.", on: { fills: (c) => c.s.gone.at(-1) } }),
  },
  redArm: {
    boss: 2, looks: "heart",
    fight: rule({
      n: { places: 2, itself: 1 }, text: "{places:word} places, on turns that begin with an open wound. None on others.",
      on: { room: (c, _a, n, r) => r - n.itself + (c.openWounds().length > 0 ? n.places : 0) },
    }),
  },
  crane: {
    boss: 2, looks: "mast",
    fight: rule({
      n: { places: 2, itself: 1, others: 0 }, text: "A hand that takes {places:word} places takes only this one. No other fits.",
      // It is no place for the draw to fill: a great hand that comes along goes there, and takes none of the others.
      on: { fits: (_c, _a, n, places) => places >= n.places, places: (_c, _a, n) => n.others, room: (_c, _a, n, r) => r - n.itself },
    }),
  },
} as const satisfies Record<string, Arm>;
