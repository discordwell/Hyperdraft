// One at the end of each act (story/ships.ts, BOSSES), and whoever they send.

import { type Act, type C, foe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";

const asked = (c: C): number => c.s.did.filter((d) => d.verb === "grab" || d.verb === "pass" || d.verb === "throw").length;

/** What do you ask for first, when the first thing comes late? */
export const usualChannels = foe({
  act: 1, hull: 50, pull: 13, wreck: 16, parts: CARRIES.usualChannels, frees: "bernadette", n: { first: 6, big: 10, small: 3, clerks: 2, one: 1, both: 2, half: 2 },
  text: "What we do first each turn happens next turn. Once it's half gone, the first {both:word}.",
  plan: (_f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    if (turn === 1) return [shot(n.first)];
    if (turn % 3 === 2) return [{ t: "call", of: "clerk", most: n.clerks, always: true }, shot(n.small)];
    return turn % 3 === 0 ? [shot(n.big)] : [shot(n.small), shot(n.small)];
  },
  on: {
    // What was put off last turn has been done by now, and is not this turn's.
    turn: (c, f) => c.memo(f, "late", asked(c)),
    putsOff: (c, f, n) => !c.caught(f) && asked(c) - Number(f.memo["late"] ?? 0) < (f.hull * n.half <= f.max ? n.both : n.one),
  },
});

/** Somebody else who was in the queue. */
export const clerk = foe({
  act: 0, hull: 7, pull: 3, wreck: 4, parts: ["letterbox", "frontDoor"], n: { hit: 3 },
  text: "Comes to see what's keeping us.",
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }],
});

/** How many hands do you put on the rope, with holes in you? */
export const properDistance = foe({
  act: 2, hull: 96, pull: 18, wreck: 18, parts: CARRIES.properDistance, frees: "obuya", n: { first: 9, big: 18, small: 8, half: 2, porters: 2 },
  text: "Out of reach until its cable is hauled in. At half its hull it backs off, and there's another cable.",
  plan: (_f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    if (turn === 1) return [shot(n.first)];
    if (turn % 3 === 0) return [{ t: "call", of: "porter", most: n.porters, always: true }, shot(n.small)];
    return turn % 3 === 2 ? [shot(n.big)] : [shot(n.small), shot(n.small)];
  },
  on: {
    canGrab: (c, f, _n, g) => (g.id === f.id && c.s.foes.some((x) => x.kind === "cable") ? false : undefined),
    canHit: (c, f, _n, g) => (g.id === f.id && c.s.foes.some((x) => x.kind === "cable") ? false : undefined),
    hurt: (c, f, n) => {
      if (f.hull <= 0 || f.memo["cut"] === 1 || f.hull * n.half > f.max) return;
      c.memo(f, "cut", 1);
      c.loose(f);
      c.enter("cable");
    },
  },
});
/** Each hand on it hauls in one length: its hull is how many are left. */
export const cable = foe({
  act: 0, hull: 10, pull: 99, wreck: 4, parts: CARRIES.properDistance, n: { haul: 1 }, meek: true,
  text: "Every hand on it when the turn ends hauls in {haul} length.",
  plan: (): readonly Act[] => [{ t: "none" }],
  on: { caught: () => false, squeezed: (_c, _f, n) => n.haul, hurts: (_c, _f, _n, x, by) => (by === "hands" ? x : 0) },
});
/** Somebody to ask us to stand back. */
export const porter = foe({
  act: 0, hull: 12, pull: 4, wreck: 5, parts: ["dogLead", "coldHands"], n: { hit: 5 },
  text: "Would like us to stand back.",
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }],
});
