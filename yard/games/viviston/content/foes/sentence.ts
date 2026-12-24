// Sentence, one of the bosses of act 3: it strikes once in the whole fight, with all that is left of it (asked for so, 2026-12-24).

import { type Act, type C, foe, type Foe, type SeenFoe } from "../../fight/types.ts";

const BAYS = [0, 1, 2, 3, 4] as const;
/** What falls on each bay: all the hull it has, shared out, and what is over in the middle. */
const onBay = (f: SeenFoe, rib: number): number => Math.max(0, Math.floor(f.hull / BAYS.length) + ([2, 1, 3, 0, 4].indexOf(rib) < f.hull % BAYS.length ? 1 : 0) - f.weak);

/** Its blow is its hull, whatever takes that: also as the turn ends in which it falls. Once it falls nothing changes it. */
const shares = (c: C, f: Foe): void => { if (f.memo["falls"] === undefined && f.acts.some((a) => a.t === "shot" && a.n !== onBay(f, a.rib ?? 0))) c.setActs(f, f.acts.map((a) => (a.t === "shot" ? { ...a, n: onBay(f, a.rib ?? 0) } : a))); };

/**
 * How much can you do in seven turns that nobody disturbs? Its hull is its blow, so the one number over it says how she stands, from the first turn to the
 * last, and whatever takes hull off it makes the blow smaller at once. What makes one turn unlike another are the blocks it is built of: they come loose as
 * it goes down, drift for two turns as every wreck does, and want a hand that would else be squeezing. Nobody has to break it: whoever still stands after
 * the blow has won, for it breaks on her.
 */
export const sentence = foe({
  act: 3, blunt: true, hull: 560, pull: 99, wreck: 20, parts: [], n: { quiet: 7, on: 8, blocks: 12, block: 30 },
  text: "It does nothing for {quiet:word} turns. On the {on:nth} it falls on us with all the hull it has left, and breaks. As its hull goes down, blocks come loose that we can throw back.",
  plan: (f, turn, _roll, n): readonly Act[] => {
    const wait = Math.max(0, n.on - turn), due = wait > 0 ? { in: wait } : {};
    return [{ t: "falls", ...due }, ...BAYS.map((rib): Act => ({ t: "shot", rib, n: onBay(f, rib), counts: true, ...due })), { t: "ends", ...due }];
  },
  does: {
    // Said before the five blows, which are one: the page lets it fall with this.
    falls: { text: "", run: (c, f) => c.memo(f, "falls", 1) },
    ends: { text: "", run: (c, f) => c.breakFoe(f, f.id) },
  },
  on: {
    // Nothing holds that.
    caught: () => false,
    look: shares,
    hurt: (c, f, n) => {
      if (f.hull <= 0) return;
      shares(c, f);
      const was = Number(f.memo["loose"] ?? 0), loose = Math.floor(((f.max - f.hull) * n.blocks) / f.max);
      if (loose <= was) return;
      c.memo(f, "loose", loose);
      // A piece of the last ship is nothing she brings home.
      for (let i = was; i < loose; i++) c.pays(c.wreck(f.kind, n.block), 0);
    },
  },
});
