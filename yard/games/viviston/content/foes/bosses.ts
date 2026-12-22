// One at the end of each act (story/ships.ts, BOSSES), and whoever they send.

import { type Act, foe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";

/** What do you ask for first, when the first thing comes late? */
export const usualChannels = foe({
  act: 1, hull: 60, pull: 14, wreck: 16, parts: CARRIES.usualChannels, n: { first: 6, big: 11, small: 4, clerks: 2, one: 1, both: 2, half: 2 },
  text: "What we do first each turn happens next turn. Once it's half gone, the first {both:word}.",
  plan: (_f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    if (turn === 1) return [shot(n.first)];
    if (turn % 3 === 2) return [{ t: "call", of: "clerk", most: n.clerks, always: true }, shot(n.small)];
    return turn % 3 === 0 ? [shot(n.big)] : [shot(n.small), shot(n.small)];
  },
  on: {
    putsOff: (c, f, n) => {
      if (c.caught(f)) return false;
      const asked = c.s.did.filter((d) => d.verb === "grab" || d.verb === "pass" || d.verb === "throw").length;
      return asked < (f.hull * n.half <= f.max ? n.both : n.one);
    },
  },
});

/** Somebody else who was in the queue. */
export const clerk = foe({
  act: 0, hull: 7, pull: 3, wreck: 4, parts: ["letterbox", "frontDoor"], n: { hit: 4 },
  text: "Comes to see what's keeping us.",
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }],
});
