// One at the end of each act (story/ships.ts, BOSSES), and whoever they send.

import { type Act, type C, foe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";

const asked = (c: C): number => c.s.did.filter((d) => d.verb === "grab" || d.verb === "pass" || d.verb === "throw").length;

/** What do you ask for first, when the first thing comes late? */
export const usualChannels = foe({
  act: 1, hull: 56, pull: 14, wreck: 16, parts: CARRIES.usualChannels, frees: "bernadette", n: { first: 6, big: 10, small: 3, clerks: 2, one: 1, both: 2, half: 2 },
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
  act: 0, hull: 7, pull: 3, wreck: 4, parts: ["letterbox", "frontDoor"], n: { hit: 4 },
  text: "Comes to see what's keeping us.",
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }],
});
