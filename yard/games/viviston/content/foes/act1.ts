// The Approach: the Melk, clan by clan. Who they are is in story/ships.ts.

import { type Act, type C, foe, type Hand, type SeenFoe, type SeenThing } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";
import { dropsWhenCaught, row, strewn, takesOrFires } from "./common.ts";

/** Is a hand free on the turn it matters? */
export const picket = foe({
  act: 1, hull: 36, pull: 8, wreck: 6, parts: CARRIES.picket, n: { hit: 18, every: 2 },
  text: "Strikes every other turn.",
  plan: (f, turn, roll, n) => {
    const past = (turn + f.slot) % n.every;
    const wait = past > 0 ? n.every - past : turn === 1 ? n.every : 0;
    return [wait === 0 ? { t: "shot", rib: roll(5), n: n.hit } : { t: "load", n: n.hit, in: wait }];
  },
});

/** Do you stop it, or put something there and let it grind? It is the plainest Melk there is: it comes in and stays on her. */
export const grinder = foe({
  act: 1, hull: 38, pull: 9, wreck: 5, parts: CARRIES.grinder, n: { hit: 7, more: 5 },
  text: "Grinds at the same bay every turn, {more:hits} deeper each time. Caught, it stops, and starts again somewhere else.",
  plan: (f, _turn, roll, n) => {
    const at = f.memo["at"];
    return [{ t: "shot", rib: typeof at === "number" ? at : roll(5), n: n.hit + n.more * Number(f.memo["deep"] ?? 0) }];
  },
  on: {
    // Where it has ground this turn it goes on, unless it was caught as the turn ended, as every act of a ship is settled then (`stayed`).
    night: (c, f) => {
      const shot = f.acts.find((a) => a.t === "shot"), stops = c.stayed(f) || shot === undefined;
      c.memo(f, "at", stops ? "" : (shot.rib ?? 0));
      c.memo(f, "deep", stops ? 0 : Number(f.memo["deep"] ?? 0) + 1);
    },
  },
});

/** What takes a thing out of your hand? */
export const bailiff = foe({
  act: 1, blunt: true, hull: 30, pull: 7, wreck: 5, parts: CARRIES.bailiff, n: { hit: 7 },
  text: "Takes the container, wreck or missile you've held longest, and leaves with it a turn later, unless it's caught or broken by then. With none in your hands, it strikes.",
  plan: (f, _turn, roll, n) => [f.has.length > 0 ? { t: "leave" } : { t: "shot", rib: roll(5), n: n.hit }],
  on: {
    look: (c, f) => {
      let prey: SeenThing | undefined;
      for (const a of c.s.arms) for (const id of c.held(a)) {
        const x = c.thing(id);
        if (x && (!prey || x.held > prey.held)) prey = x;
      }
      takesOrFires(c, f, prey);
    },
  },
});

// What a hand of hers holds is not out of her reach, though the big one has come free again.
const hidden = (c: C, f: SeenFoe): boolean => {
  let big: SeenFoe | undefined;
  for (const g of c.s.foes) if (g.kind !== "tagalong" && g.hull > (big?.hull ?? 0)) big = g;
  return big !== undefined && !c.caught(big) && f.kind === "tagalong" && c.holders(f.id).length === 0;
};

/** What hides behind another? */
export const tagalong = foe({
  act: 1, blunt: true, hull: 20, pull: 5, wreck: 4, parts: CARRIES.tagalong, n: { hit: 5, every: 2, blows: 3 },
  text: "Lets {blows:word} missiles go every other turn. Out of reach until the other ship with the most hull is caught, and again if that one comes loose, unless a hand is holding the Lurker.",
  plan: (f, turn, roll, n) => ((turn + f.slot) % n.every === 1 ? strewn(roll, n.blows, n.hit, "lob") : [{ t: "load", n: n.hit, in: 1 }]),
  on: {
    canGrab: (c, f, _n, g) => (g.id === f.id && hidden(c, f) ? false : undefined),
    canHit: (c, f, _n, g) => (g.id === f.id && hidden(c, f) ? false : undefined),
  },
});

/** What isn't worth killing? */
export const bumboat = foe({
  act: 1, hull: 16, pull: 3, wreck: 4, parts: CARRIES.bumboat, n: {}, meek: true, bars: 0.15,
  text: "Keeps the containers, wrecks and missiles you throw at others, until it's caught.",
  plan: (): readonly Act[] => [{ t: "none" }],
  on: {
    look: dropsWhenCaught,
    thrownAt: (c, f, _n, t) => (t.to !== f.id && c.thing(t.id) && !c.caught(f) ? "keeps" : undefined),
  },
});

/** Which wreck do you want enough to hold now? */
export const wrecker = foe({
  act: 1, blunt: true, hull: 36, pull: 7, wreck: 7, parts: CARRIES.wrecker, n: { first: 4, hit: 5, more: 2.5, bays: 2 },
  text: "Strikes {bays:word} bays side by side. Takes a loose wreck instead of striking. Each one makes its blows {more:hits} larger.",
  plan: (f, turn, roll, n) => row(roll, n.bays, (turn === 1 ? n.first : n.hit) + n.more * f.has.length),
  on: {
    look: (c, f) => {
      let prey: SeenThing | undefined;
      for (const x of c.adrift()) if (x.kind === "wreck" && x.n > (prey?.n ?? 0)) prey = x;
      takesOrFires(c, f, prey);
    },
  },
});

/** Is one hand worth another? */
export const limpet = foe({
  act: 1, hull: 16, pull: 4, wreck: 4, parts: CARRIES.limpet, n: {},
  text: "Sticks to your strongest hand until other hands catch it.",
  plan: (f, _turn, _roll, _n, c) => [c.s.arms.some((a) => a.stuck === f.id) ? { t: "none" } : { t: "stick" }],
  on: {
    look: (c, f) => {
      if (c.caught(f)) for (const a of c.s.arms) if (a.stuck === f.id) c.stick(a, null);
      const act = f.acts[0];
      if (act?.t !== "stick" || c.s.arms.some((a) => a.id === act.id && a.stuck === null)) return;
      const meant = (id: string): boolean => c.s.foes.some((g) => g.id !== f.id && g.acts[0]?.t === "stick" && g.acts[0].id === id);
      let best: Hand | undefined;
      for (const a of c.s.arms) if (a.stuck === null && !meant(a.id) && a.grip > (best?.grip ?? 0)) best = a;
      if (best) c.setActs(f, [{ t: "stick", id: best.id }]);
    },
    // It has the hand, and what was in it falls.
    night: (c, f) => { for (const a of [...c.s.arms]) if (a.stuck === f.id && a.on !== null) c.letGo(a); },
  },
});

/** How long do you hold a thing that hurts to hold? */
export const fireship = foe({
  act: 1, blunt: true, hull: 24, pull: 7, wreck: 6, parts: CARRIES.fireship, n: { fuse: 3, first: 12, more: 5, tires: 2 }, light: true,
  text: "Goes off after {fuse:word} turns, caught or not, {more} harder each turn. Thrown at a ship, it goes off there. Hands on it lose {tires} grip a turn.",
  plan: (_f, _turn, roll, n) => [{ t: "blast", rib: roll(5), n: n.first, in: n.fuse - 1, always: true }],
  on: {
    weight: (_c, f, _n, w) => f.acts[0]?.n ?? w,
    // One that never tires does not tire here either: its card would say what is not so (asked for so, 2026-12-24).
    tire: (_c, _f, n, t) => (t > 0 ? n.tires : 0),
    threw: (c, f, _n, t) => { if (t.id === f.id) c.hurt(f, f.hull, f.id); },
    night: (c, f, n) => { const a = f.acts[0]; if (a?.t === "blast") c.setActs(f, [{ ...a, n: (a.n ?? 0) + n.more }]); },
  },
});
