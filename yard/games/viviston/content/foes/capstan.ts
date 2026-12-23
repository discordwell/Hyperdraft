// The Capstan (asked for so, 2026-12-23): a winch with a press before it. Its chain is in her side from the start. Whoever holds the
// chain holds the ship off, and what our hands have beyond that tears at it; but the winch takes a lower gear for every turn it is held.
// So a length of chain is something one gives, to have the ring small again, and there are only so many before the press.

import { type Act, type C, foe, type SeenFoe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";
import { row } from "./common.ts";

const ship = (c: C): SeenFoe | undefined => c.s.foes.find((x) => x.kind === "capstan");

/** How long can you hold? */
export const capstan = foe({
  act: 1, blunt: true, hull: 36, pull: 99, wreck: 16, parts: CARRIES.capstan, frees: "esperanza", n: { hit: 4, bays: 2, every: 2 },
  // One reads it once and knows a turn of this fight (asked for so, 2026-12-23).
  text: "Its chain is in our side and hauls us in one length a turn. Hands that catch the chain stop it, and what they squeeze beyond its pull tears at the Capstan. With the last length in, its press shuts on us.",
  plan: (_f, turn, roll, n) => (turn % n.every === 0 ? row(roll, n.bays, n.hit) : [{ t: "load", n: n.hit, in: 1 }]),
  on: {
    canGrab: (_c, f, _n, g) => (g.id === f.id ? false : undefined),
    caught: () => false,
  },
});

/** Its hull is how many lengths are still out. */
export const chain = foe({
  act: 0, hull: 5, pull: 6, wreck: 0, parts: [], n: { more: 2, tears: 3, press: 22 }, meek: true,
  text: "Caught, it hauls nothing in, but pulls {more} harder next turn. Let go, it hauls us in one length and pulls no harder than at first.",
  plan: (f, _turn, _roll, n): readonly Act[] => [{ t: "shot", rib: Number(f.memo["rib"]), ...(f.hull > 1 ? { n: n.tears } : { n: n.press, blunt: true }) }, { t: "haul" }],
  does: {
    haul: { text: "Hauls us in one length.", run: (c, f) => { if (f.hull > 1) c.hurt(f, 1, f.id); else c.mendFoe(f, f.max - f.hull); } },
  },
  on: {
    // The hook is in one of the three middle bays.
    enter: (c, f) => c.memo(f, "rib", 1 + c.roll(3)),
    // Nothing of ours makes it shorter or longer.
    canHit: (_c, f, _n, g) => (g.id === f.id ? false : undefined),
    forbids: (_c, f, _n, act) => act.verb === "throw" && act.on === f.id,
    hurts: (_c, f, _n, x, by) => (by === f.id ? x : 0),
    felt: (c, f, _n, x, by) => { const s = ship(c), over = x - c.pullOf(f); if (by === "hands" && s !== undefined && over > 0) c.hurt(s, over, by); },
    // Before the hands tire: held is held, whatever they have left then.
    after: (c, f) => c.memo(f, "held", c.stayed(f) ? Number(f.memo["held"] ?? 0) + 1 : 0),
    pull: (_c, f, n, p) => p + n.more * Number(f.memo["held"] ?? 0),
  },
});
