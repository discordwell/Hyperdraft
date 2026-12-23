// The Shadow: the Still, between the city and its light. Who they are is in story/ships.ts.

import { type Act, type C, foe, type FoeKind, type SeenFoe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";
import { graze, GRAZES } from "./common.ts";

/** Whose trouble is it? */
export const monitor = foe({
  act: 3, hull: 83, pull: 18, wreck: 9, parts: CARRIES.monitor, n: { every: 3, lights: 1, graze: 2 },
  text: "Shades the city: every {every:word} turns a light goes out, caught or not. Burns us for {graze} a turn, even caught.",
  plan: (_f, turn, _roll, n) => [turn % n.every === 0 ? { t: "light", n: n.lights, always: true } : { t: "load", in: n.every - (turn % n.every), always: true }, graze(n.graze)],
  does: GRAZES,
});

const open = (f: SeenFoe): boolean => f.memo["held"] === 1 || f.acts.some((a) => a.t === "shot");
/** Do you wait for it, or leave a hand there? */
export const oyster = foe({
  act: 3, hull: 64, pull: 20, wreck: 9, parts: CARRIES.oyster, n: { hit: 18, every: 2, graze: 1 },
  text: "Shut, it can't be hurt. It opens to strike, and stays open while there's a hand on it. Burns us for {graze} a turn, even caught.",
  plan: (f, turn, roll, n) => [(turn + f.slot) % n.every === 0 ? { t: "shot", rib: roll(5), n: n.hit } : { t: "load", n: n.hit, in: 1 }, graze(n.graze)],
  does: GRAZES,
  on: {
    hurts: (_c, f, _n, x) => (open(f) ? x : 0),
    night: (c, f) => c.memo(f, "held", open(f) && c.holders(f.id).length > 0 ? 1 : 0),
  },
});

/** What would you hold and not hurt? */
export const hospital = foe({
  act: 3, hull: 55, pull: 15, wreck: 8, parts: CARRIES.hospital, n: { mend: 8 }, meek: true,
  text: "Mends the others by {mend} a turn, unless it's caught. Our hands don't hurt it, and we needn't break it.",
  plan: (): readonly Act[] => [{ t: "nurse" }],
  does: { nurse: { text: "Mends the others.", run: (c, f, n) => { for (const g of c.s.foes.slice()) if (g.id !== f.id && g.kind !== f.kind && g.hull < g.max) c.mendFoe(g, Math.min(n.mend, g.max - g.hull)); } } },
  on: { squeezed: () => 0 },
});

/** Do you shift it or work round it? */
export const blockship = foe({
  act: 3, hull: 92, pull: 99, wreck: 10, parts: CARRIES.blockship, n: { hands: 3 }, meek: true, bars: 1,
  text: "No hand gets past it, but a throw does. It takes {hands:word} hands at once to haul it away, or we can leave it.",
  plan: (): readonly Act[] => [{ t: "none" }],
  on: {
    canGrab: (_c, f, _n, g) => (g.id !== f.id && g.kind !== f.kind ? false : undefined),
    caught: (c, f, n) => c.holders(f.id).length >= n.hands,
    after: (c, f, n) => { const on = c.holders(f.id); if (on.length >= n.hands && on[0]) c.breakFoe(f, on[0]); },
  },
});

/** What are you saving, if not for this? */
export const ram = foe({
  act: 3, hull: 92, pull: 21, wreck: 10, parts: CARRIES.ram, n: { hit: 43, turns: 3, graze: 1 },
  text: "Strikes every {turns:word} turns, unless it's caught on that very turn. Burns us for {graze} each time it sets out, even caught.",
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit, in: n.turns - 1 }, graze(n.graze)],
  does: GRAZES,
});

/** How much can one hand do? */
const metIt = (c: C, f: SeenFoe): boolean => c.s.did.some((d) => d.verb !== "drop" && (d.on === f.id || d.at === f.id));
export const duellist = foe({
  act: 3, hull: 57, pull: 12, wreck: 8, parts: CARRIES.duellist, n: { hit: 14, graze: 2 },
  text: "Caught or not, it lets one hand near it a turn, to take hold or to throw, and burns us for {graze}. Once only Champions are left, they leave a turn later, caught or not.",
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }, graze(n.graze)],
  does: GRAZES,
  on: {
    turn: (c, f) => { if (c.s.foes.every((g) => g.kind === f.kind)) c.setActs(f, [...f.acts, { t: "leave", always: true }]); },
    canGrab: (c, f, _n, g) => (g.id === f.id && metIt(c, f) ? false : undefined),
    canHit: (c, f, _n, g) => (g.id === f.id && metIt(c, f) ? false : undefined),
  },
});

/** Do you use them before it takes them? */
export const lighter = foe({
  act: 3, hull: 71, pull: 17, wreck: 8, parts: CARRIES.lighter, n: { hit: 10, graze: 1 },
  text: "Lifts a container off us every turn. Broken, it drops the lot. Burns us for {graze} a turn, even caught.",
  plan: (_f, _turn, roll, n) => [{ t: "lift" }, { t: "shot", rib: roll(5), n: n.hit }, graze(n.graze)],
  does: GRAZES,
});

/** What it can take over: what they do on their turn, not how they are built. */
const JOBS: Readonly<Record<string, FoeKind>> = { monitor, oyster, hospital, ram, duellist, lighter };
/** What order do you do them in? */
export const relief = foe({
  act: 3, hull: 62, pull: 16, wreck: 9, parts: CARRIES.relief, n: { hit: 15 },
  text: "Waits. When another ship breaks, it does that one's job from then on, and takes the wreck, unless it's caught. Broken, it drops the lot.",
  plan: (f, turn, roll, n, c) => {
    const id = f.memo["job"];
    if (id === undefined) return [{ t: "none" }];
    const job = JOBS[String(id)];
    // Whatever that one did though it was caught, this one doesn't: its own line promises nothing of the kind.
    return job ? job.plan(f, turn, roll, job.n, c).map((a) => ({ ...a, always: false })) : [{ t: "shot", rib: roll(5), n: n.hit }];
  },
  does: { ...GRAZES, nurse: { text: "Mends the others.", run: (c, f, _n, act) => hospital.does?.["nurse"]?.run(c, f, hospital.n, act) } },
  on: {
    anyBroke: (c, f, _n, what) => {
      const wreck = c.thing(what.wreck);
      if (what.kind === "foe" && wreck !== undefined && !c.caught(f)) { c.memo(wreck, "gift", 1); c.seize(f, wreck); }
      if (what.kind === "foe" && what.id !== f.id && what.of !== null && what.of !== "blockship" && f.memo["job"] === undefined) c.memo(f, "job", what.of);
    },
  },
});
