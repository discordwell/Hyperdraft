// The Siege: the Court, between the city and its light, and the Melk who stayed for the loot. Who they are is in story/ships.ts.

import { type Act, type Did, foe, type FoeKind, onHard, type SeenFoe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";
import { AS_IT_COMES, asItComes, everyTurn, IN_PIECES, row, strewn } from "./common.ts";

/** The city goes dark, whoever holds it. */
const shades = (turn: number, n: { readonly every: number; readonly lights: number }): Act => (turn % n.every === 0 ? { t: "light", n: n.lights, always: true } : { t: "load", in: n.every - (turn % n.every), always: true });
/** Whose trouble is it? */
export const monitor = foe({
  act: 3, tells: true, blunt: true, hull: 112, pull: 24, wreck: 9, parts: CARRIES.monitor, n: { every: 2, lights: 1, hit: 4, bays: 2, /* the same on Hard */ each: 4, wide: 2 },
  text: "Strikes {bays:word} bays side by side. Shades the city: every {every:nth} turn a light goes out, caught or not.",
  plan: (_f, turn, roll, n) => [...row(roll, n.bays, n.hit), shades(turn, n)],
  hard: { even: 0.571,
    pieces: 2, hull: 130, pull: 30, n: { hit: 7 }, text: `Strikes {wide:word} bays side by side, and as it comes caught or not. Shades the city: every {every:nth} turn a light goes out, caught or not. ${IN_PIECES}`,
    plan: (f, turn, roll, n, c) => [...everyTurn(c, f, turn, roll, n), shades(turn, n)],
  },
});

export const open = (f: { readonly memo?: Readonly<Record<string, unknown>>; readonly acts: readonly { readonly t: string }[] }): boolean => f.memo?.["held"] === 1 || f.acts.some((a) => a.t === "shot");
/** Do you wait for it, or leave a hand there? */
export const oyster = foe({
  act: 3, tells: true, blunt: true, hull: 86, pull: 27, wreck: 9, parts: CARRIES.oyster, n: { hit: 7.8, every: 2, blows: 3 },
  text: "Shut, it can't be hurt. It opens to strike {blows:word} bays, and stays open while there's a hand on it.",
  hard: { even: 0.578, hull: 102, pull: 34, n: { hit: 13.5 } },
  plan: (f, turn, roll, n) => ((turn + f.slot) % n.every === 0 ? strewn(roll, n.blows, n.hit) : [{ t: "load", n: n.hit, in: 1 }]),
  on: {
    hurts: (_c, f, _n, x) => (open(f) ? x : 0),
    night: (c, f) => c.memo(f, "held", open(f) && c.holders(f.id).length > 0 ? 1 : 0),
  },
});

/** What would you hold and not hurt? */
export const hospital = foe({
  act: 3, tells: true, hull: 74, pull: 20, wreck: 8, parts: CARRIES.hospital, n: { mend: 8 }, meek: true,
  text: "Mends the others by {mend} a turn, unless it's caught. Your hands don't hurt it, and you don't have to break it.",
  hard: { hull: 88, pull: 26, n: { mend: 16 } },
  plan: (): readonly Act[] => [{ t: "nurse" }],
  does: { nurse: { text: "Mends the others.", run: (c, f, n) => { for (const g of c.s.foes.slice()) if (g.id !== f.id && g.kind !== f.kind && g.hull < g.max) c.mendFoe(g, Math.min(n.mend, g.max - g.hull)); } } },
  on: { squeezed: () => 0 },
});

/** Do you shift it or work round it? */
export const blockship = foe({
  act: 3, tells: true, hull: 120, pull: 99, wreck: 10, parts: CARRIES.blockship, n: { hands: 3 }, meek: true, bars: 1,
  text: "While it's there, no hand can grab another ship. It takes {hands:word} hands at once to haul it away, or you can leave it.",
  hard: { hull: 135 },
  plan: (): readonly Act[] => [{ t: "none" }],
  on: {
    canGrab: (_c, f, _n, g) => (g.id !== f.id && g.kind !== f.kind ? false : undefined),
    caught: (c, f, n) => c.holders(f.id).length >= n.hands,
    after: (c, f, n) => { const on = c.holders(f.id); if (on.length >= n.hands && on[0]) c.breakFoe(f, on[0]); },
  },
});

/** What are you saving, if not for this? */
export const ram = foe({
  act: 3, blunt: true, hull: 124, pull: 28, wreck: 10, parts: CARRIES.ram, n: { hit: 26.5, turns: 3, tires: 2 },
  text: "Strikes every {turns:word} turns, unless it's caught on that very turn. It pulls hard: hands on it lose {tires} grip a turn.",
  hard: { even: 0.576, pieces: 2, hull: 145, pull: 35, n: { hit: 46 }, text: `Strikes every {turns:word} turns, unless it's caught on that very turn. It pulls hard: hands on it lose {tires} grip a turn. ${IN_PIECES}` },
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit, in: n.turns - 1 }],
  on: { tire: (_c, _f, n, t) => (t > 0 ? n.tires : 0) },
});

/** How much can one hand do? */
export const metIt = (did: readonly Did[], id: string): boolean => did.some((d) => d.verb !== "drop" && (d.on === id || d.at === id));
export const duellist = foe({
  act: 3, tells: true, hull: 77, pull: 16, wreck: 8, parts: CARRIES.duellist, n: { hit: 20, bays: 1 },
  text: "Caught or not, it lets one hand near it a turn, to take hold or to throw. Once only Champions are left, they leave a turn later, caught or not.",
  hard: { even: [1.429, 2.857],
    pieces: 2, hull: 90, pull: 20, n: { hit: 7, bays: 2 }, plan: (f, turn, roll, n) => asItComes(f, turn, roll, n),
    text: `${AS_IT_COMES} Caught or not, it lets one hand near it a turn, to take hold or to throw. Once only Champions are left, they leave a turn later, caught or not. ${IN_PIECES}`,
  },
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }],
  on: {
    turn: (c, f) => { if (c.s.foes.every((g) => g.kind === f.kind)) c.setActs(f, [...f.acts, { t: "leave", always: true }]); },
    canGrab: (c, f, _n, g) => (g.id === f.id && metIt(c.s.did, f.id) ? false : undefined),
    canHit: (c, f, _n, g) => (g.id === f.id && metIt(c.s.did, f.id) ? false : undefined),
  },
});

/** Do you use them before it takes them? */
export const lighter = foe({
  act: 3, blunt: true, hull: 96, pull: 23, wreck: 8, parts: CARRIES.lighter, n: { hit: 4, bays: 3, /* the same on Hard */ each: 4, wide: 3 },
  text: "Strikes {bays:word} bays side by side. Lifts a container off you every turn. Broken, it drops everything it took.",
  hard: { even: 0.571,
    pieces: 2, hull: 112, pull: 29, n: { hit: 7, bays: 2 }, text: `Strikes {wide:word} bays side by side, and as it comes caught or not. Lifts a container off you every turn. Broken, it drops everything it took. ${IN_PIECES}`,
    plan: (f, turn, roll, n, c) => [{ t: "lift" }, ...everyTurn(c, f, turn, roll, n)],
  },
  plan: (_f, _turn, roll, n) => [{ t: "lift" }, ...row(roll, n.bays, n.hit)],
});

/** What it can take over: what they do on their turn, not how they are built. */
const JOBS: Readonly<Record<string, FoeKind>> = { monitor, oyster, hospital, ram, duellist, lighter };
/** What order do you do them in? */
export const relief = foe({
  act: 3, tells: true, blunt: true, hull: 84, pull: 22, wreck: 9, parts: CARRIES.relief, n: { hit: 4, bays: 3 },
  text: "Waits. When another ship breaks, it does that one's job from then on, and takes the wreck, unless it's caught. Broken, it drops everything it took.",
  hard: { pieces: 2, hull: 98, pull: 28, n: { hit: 7 }, text: `Waits. When another ship breaks, it does that one's job from then on, and takes the wreck, unless it's caught. Broken, it drops everything it took. ${IN_PIECES}` },
  plan: (f, turn, roll, n, c) => {
    const id = f.memo["job"];
    if (id === undefined) return [{ t: "none" }];
    const met = JOBS[String(id)], job = met !== undefined && c.s.hard === true ? onHard(met) : met;
    // Whatever that one did though it was caught, this one doesn't: its own line promises nothing of the kind.
    return job ? job.plan(f, turn, roll, job.n, c).map((a) => ({ ...a, always: false, blunt: a.blunt ?? job.blunt ?? false, ...(job.hard?.even === undefined ? {} : { even: job.hard.even }) })) : row(roll, n.bays, n.hit);
  },
  does: { nurse: { text: "Mends the others.", run: (c, f, _n, act) => hospital.does?.["nurse"]?.run(c, f, hospital.n, act) } },
  on: {
    anyBroke: (c, f, _n, what) => {
      const wreck = c.thing(what.wreck);
      if (what.kind === "foe" && wreck !== undefined && !c.caught(f)) { c.memo(wreck, "gift", 1); c.seize(f, wreck); }
      if (what.kind === "foe" && what.id !== f.id && what.of !== null && what.of !== "blockship" && f.memo["job"] === undefined) c.memo(f, "job", what.of);
    },
  },
});
