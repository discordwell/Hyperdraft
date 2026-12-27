// More people who may come aboard (asked for so by the owner, 2026-12-27: "the events And your essentially crew that joins will need variety"). As in people.ts: `text` and `on`
// are what somebody gives, `asks` is what they want for it. Each rule is meant to be able to break the game with the right hands ("everything feels broken" is what he likes).

import { rule } from "../fight/types.ts";
import type { C, Hand } from "../fight/types.ts";
import type { Person } from "../rules/types.ts";
import type { RunUse } from "./verbs.ts";

/** Whether another hand holds this one. */
const isHeld = (c: C, a: Hand): boolean => c.holders(a.id).length > 0;
/** The grip of every hand that hangs on this one: that holds it, or holds one that does. As it stands on them, so nothing goes round in a circle. */
const hanging = (c: C, a: Hand, deep = 0): number => (deep > 24 ? 0 : c.holders(a.id).reduce((n, h) => n + h.grip + hanging(c, h, deep + 1), 0));

export const MORE_PEOPLE = {
  // Hands that hold hands (the owner, 2026-12-27: "some crazy combo strat that's just hands holding hands; you just need to be able to actually make it happen!").
  oksana: {
    tier: "plain", looks: "mast",
    fight: rule({
      n: { free: 0 }, text: "A hand that another hand holds takes no place.",
      on: { places: (c, a, n, p) => (isHeld(c, a) ? n.free : p) },
      asks: {
        text: "When a hand lets go of a hand, everybody down that chain lets go.",
        // Each that opens says so of the next, down to the one on the ship. One that somebody has taken over is still held.
        on: { letGo: (c, _a, _n, l) => { const b = l.last ? c.hand(l.id) : undefined; if (b && b.on !== null) c.letGo(b, "made"); } },
      },
    }),
  },
  achille: {
    tier: "plain", looks: "arm",
    fight: rule({
      n: { less: 1 }, text: "A hand that another hand holds has the grip of both, and so on down the chain.",
      on: { power: (c, a, _n, g) => g + hanging(c, a) },
      asks: {
        text: "A hand all alone on a ship has {less} grip less there.",
        on: { power: (c, a, n, g, on) => (c.foe(on) && !isHeld(c, a) && c.holders(on as string).every((h) => h.id === a.id) ? g - n.less : g) },
      },
    }),
  },

  // Throwing.
  dot: {
    tier: "plain", looks: "claw",
    fight: rule({
      n: { less: 1 }, text: "A ship you throw is not hurt by it, and no hand lets go of it.",
      on: { spares: () => true, keepsHold: () => true },
      asks: { text: "Each hand on it loses {less} grip.", on: { threw: (c, _a, n, t) => { if (t.kind === "foe") for (const h of c.holders(t.id)) c.tire(h, n.less); } } },
    }),
  },
  tariq: {
    tier: "plain", looks: "fan",
    fight: rule({
      n: { first: 0.5, second: 2, more: 3 }, text: "The second thing you throw in a turn hits {second:times} as hard, every one after it {more:times}.",
      on: { multiplies: (c, _a, n) => [n.first, n.second][c.s.now.threw] ?? n.more },
      asks: { text: "The first hits half as hard.", on: {} },
    }),
  },
} as const satisfies Record<string, Person<RunUse>>;
