// The Winch (asked for so, 2026-12-23): a winch with a press before it. Its chain is in her side from the start. Whoever holds the
// chain pulls at the ship with all of that, and whoever catches it holds the ship off; but the winch takes a lower gear for every turn it is held.
// So a length of chain is something one gives, to have the ring small again, and there are only so many before the press.

import { type Act, type C, foe, type SeenFoe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";
import { row } from "./common.ts";

const one = (c: C, kind: string): SeenFoe | undefined => c.s.foes.find((x) => x.kind === kind);
/** The press: so many lengths off, or at the last one a blow on the bay with the hook, unless the chain is held. */
const press = (c: C, n: number): readonly Act[] => {
  const it = one(c, "chain");
  return it === undefined ? [] : it.hull > 1 ? [{ t: "load", n, in: it.hull - 1 }] : [{ t: "shot", rib: Number(it.memo["rib"]), n, if: it.id }];
};

/** How long can you hold? */
export const capstan = foe({
  act: 1, blunt: true, hull: 57, pull: 99, wreck: 16, parts: CARRIES.capstan, frees: "esperanza", handsOn: "chain", n: { hit: 5, bays: 1, every: 2, press: 18 },
  // One reads it once and knows a turn of this fight (asked for so, 2026-12-23).
  text: "Its chain is in your side and hauls you in one length a turn. What hands squeeze on the chain tears at The Winch, and once they catch it nothing is hauled in. With the last length in, its press shuts on you.",
  plan: (_f, turn, roll, n, c): readonly Act[] => [...press(c, n.press), ...(turn % n.every === 0 ? row(roll, n.bays, n.hit) : [{ t: "load", n: n.hit, in: 1 } as const])],
  on: {
    canGrab: (_c, f, _n, g) => (g.id === f.id ? false : undefined),
    caught: () => false,
    // Its chain is gone with it: nobody holds on to one that leads nowhere.
    broke: (c) => { const it = one(c, "chain"); if (it !== undefined) c.leave(it); },
    // Who saw this turn before it began saw the lengths of that one.
    turn: (c, f) => { const [first, ...others] = f.acts; if (first?.n !== undefined && one(c, "chain") !== undefined) c.setActs(f, [...press(c, first.n), ...others]); },
  },
  hard: { even: 0.5, n: { bays: 2 } },
});

/** Its hull is how many lengths are still out. */
export const chain = foe({
  act: 0, hull: 5, pull: 5, wreck: 0, parts: [], n: { more: 2 }, meek: true, counted: true, rooted: true,
  /* its first sentence: both who beat The Winch waited for its wreck in the hands on its chain (2026-12-27) */ text: "Hands on it don't hold The Winch. Caught, it hauls nothing in, but takes {more} more grip to catch next turn. Loose, it hauls you in one length, and is as easy to catch as at first.",
  plan: (): readonly Act[] => [{ t: "haul" }],
  does: {
    // After the last one it runs out again.
    haul: { text: "Hauls you in one length.", run: (c, f) => { if (f.hull > 1) c.hurt(f, 1, f.id); else c.mendFoe(f, f.max - f.hull); } },
  },
  on: {
    // The hook is in one of the two middle bays that lie furthest from the ship.
    enter: (c, f) => c.memo(f, "rib", 2 + c.roll(2)),
    // Nothing of ours makes it shorter or longer.
    canHit: (_c, f, _n, g) => (g.id === f.id ? false : undefined),
    forbids: (_c, f, _n, act) => act.verb === "throw" && act.on === f.id,
    hurts: (_c, f, _n, x, by) => (by === f.id ? x : 0),
    felt: (c, _f, _n, x, by) => { const s = one(c, "capstan"); if (by === "hands" && s !== undefined && x > 0) c.hurt(s, x, by); },
    // Before the hands tire: held is held, whatever they have left then.
    after: (c, f) => c.memo(f, "held", c.stayed(f) ? Number(f.memo["held"] ?? 0) + 1 : 0),
    pull: (_c, f, n, p) => p + n.more * Number(f.memo["held"] ?? 0),
  },
});
