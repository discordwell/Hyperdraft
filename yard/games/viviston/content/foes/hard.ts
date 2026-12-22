// Nine ships with a name and somebody locked up in each (story/ships.ts, HARD).

import { type Act, foe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";
import { dropsWhenCaught } from "./common.ts";

/** What is it worth to know? */
export const seenAndNotHeard = foe({
  act: 1, hull: 54, pull: 14, wreck: 12, parts: CARRIES.seenAndNotHeard, frees: "tam", n: { first: 6, big: 10, small: 5 },
  text: "We can't tell where it will fire until a hand is on it.",
  plan: (_f, turn, _roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: null, n: x });
    return turn === 1 ? [shot(n.first)] : turn % 2 === 1 ? [shot(n.big)] : [shot(n.small), shot(n.small)];
  },
});

/** What would you mind least having done to you? */
export const ifEveryoneDidThat = foe({
  act: 1, hull: 66, pull: 12, wreck: 12, parts: CARRIES.ifEveryoneDidThat, frees: "pim", n: { first: 7, hit: 9, thrown: 11, tires: 1 },
  text: "Does back what we did most last turn: throws, squeezes, or takes a container.",
  plan: (_f, turn, roll, n, c) => {
    let threw = 0, held = 0, kept = 0;
    for (const d of c.s.didLast) {
      if (d.verb === "throw" || d.verb === "strike") threw++;
      else if ((d.verb === "grab" || d.verb === "pass") && c.foe(d.on)) held++;
      else if (d.verb === "grab" || d.verb === "pass") kept++;
    }
    const most = Math.max(threw, held, kept);
    const acts: Act[] = [{ t: "shot", rib: roll(5), n: turn === 1 ? n.first : n.hit }];
    if (most === 0) return acts;
    if (threw === most) for (let i = 0; i < most; i++) acts.push({ t: "shot", rib: roll(5), n: n.thrown });
    else acts.push(held === most ? { t: "squeeze", n: n.tires } : { t: "lift" });
    return acts;
  },
  on: { look: dropsWhenCaught },
  does: {
    squeeze: {
      text: "Every hand that holds loses {n} more grip.",
      run: (c, _f, n) => { for (const a of [...c.s.arms]) if (a.on !== null) c.tire(a, n.tires); },
    },
  },
});

/** Can you fight without holding on? */
export const handsToYourself = foe({
  act: 1, hull: 54, pull: 12, wreck: 12, parts: CARRIES.handsToYourself, frees: "ulla", n: { first: 6, big: 11, small: 6, prick: 4 },
  text: "Hands on it when the turn ends come away with a wound of {prick} each, unless it's caught.",
  plan: (_f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    return turn === 1 ? [shot(n.first)] : turn % 2 === 1 ? [shot(n.big)] : [shot(n.small), shot(n.small)];
  },
  on: {
    after: (c, f, n) => {
      if (c.caught(f)) return;
      for (const a of [...c.holders(f.id)]) {
        c.letGo(a, "made");
        let rib = 0;
        for (let r = 1; r < c.s.wounds.length; r++) if ((c.s.wounds[r]?.n ?? 0) < (c.s.wounds[rib]?.n ?? 0)) rib = r;
        c.wound(rib, n.prick, f.id);
      }
    },
  },
});
