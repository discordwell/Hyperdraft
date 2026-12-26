// The Muster, one of the bosses of act 1: twelve small ships and no great one (asked for so, 2026-12-23).

import { type Act, type C, foe, type SeenFoe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";

const loose = (c: C): number => c.s.foes.filter((f) => f.kind === "muster" && !c.caught(f)).length;
/** A bay that none of those before it strikes this turn. */
const ownBay = (c: C, f: SeenFoe, roll: (k: number) => number): number => {
  const mine = c.s.foes.findIndex((g) => g.id === f.id), taken = new Set(c.s.foes.slice(0, Math.max(0, mine)).flatMap((g) => g.acts.map((a) => a.rib))), free = [0, 1, 2, 3, 4].filter((r) => !taken.has(r));
  return free[roll(free.length)] ?? roll(5);
};

/**
 * How many can you finish at once? They are brave in numbers: what each of them strikes for is how many there are, so the page says it by itself, every one
 * that breaks or is caught makes all the others smaller at once, and the last of the twelve strikes for one. A great hand breaks one of them a turn, as a
 * small one does, and so does one container.
 * The last one that is loose struck for one for as long as one cared to stand there; so from turn 12 on each strikes for one more every turn (a fight has to press, asked for so by the lead, 2026-12-26).
 */
const since = (turn: number, { late, grows }: { readonly late: number; readonly grows: number }): number => grows * Math.max(0, turn - late + 1);
export const muster = foe({
  act: 1, blunt: true, hull: 7, pull: 5, wreck: 4, parts: CARRIES.muster, frees: "esperanza", n: { of: 12, by: 3, late: 12, grows: 1 },
  // In plain words what happens in a turn (asked for so, 2026-12-23).
  text: "{of:word} small ships instead of one big one. Every turn {by:word} more come, however many are left. Each hits for as many as are loose, and from turn {late} on for {grows} more each turn.",
  // One that is still to come cannot say how hard it will strike: that hangs on who is there by then.
  plan: (f, turn, roll, n, c): readonly Act[] => (c.s.foes.some((g) => g.id === f.id) ? [{ t: "shot", rib: ownBay(c, f, roll), n: loose(c) + since(turn, n), counts: true }] : []),
  on: {
    look: (c, f, n0) => {
      const n = Math.max(0, loose(c) + since(c.s.turn, n0) - f.weak);
      if (f.acts.some((a) => a.t === "shot" && a.n !== n)) c.setActs(f, f.acts.map((a) => (a.t === "shot" ? { ...a, n } : a)));
    },
  },
});
