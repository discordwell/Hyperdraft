// Appeal, the other ship at the end of the last act: every case is heard again (asked for so, 2026-12-23). The three ships that
// cost her the most blood in this run stand in it, the worst one last (rules/reckon.ts, `comesBack`), and it lets them out one after
// the other. It strikes nobody and nothing of ours hurts it: its hull is how many of them there still are.

import { type Act, type C, foe, type FoeKind, repays, type SeenFoe } from "../../fight/types.ts";

/** Whoever is only sent by another ship: the blood is that one's doing. */
const SENT_BY: Readonly<Record<string, string>> = { pigeon: "loft" };
/** Who never comes back: a ship that goes off, or leaves with what it took, before anybody has broken it; one that is only itself beside others; one that does what others did; and one whose blow doubles until it is caught, which this ship forbids. */
const NEVER: ReadonlySet<string> = new Set(["fireship", "bailiff", "boom", "knowYourStation", "relief", "kettle"]);
/** Who comes back for the blood this ship has cost: null for nobody. `great`: the ships at the end of an act do not, nor what belongs to them. */
export const backAs = (id: string, kind: Pick<FoeKind, "act">, great: boolean): string | null => SENT_BY[id] ?? (kind.act === 0 || NEVER.has(id) || great ? null : id);

/** Whether a ship is one that it let out. */
const again = (f: SeenFoe): boolean => f.memo["blood"] !== undefined;
const out = (c: C): readonly SeenFoe[] => c.s.foes.filter(again);

/** What hurt you before, and can you hold one ship while you break another? */
export const appeal = foe({
  act: 3, hull: 3, tally: true, counted: true, pull: 16, wreck: 20, parts: [], n: { ships: 3, harder: 8, weighs: 20 }, meek: true,
  text: "Caught or not, it lets out the {ships:word} ships that hurt you most in this run, a new one each turn. They hit {harder} harder. Each one you break gives back half the blood it took. Unless Appeal is caught, none of them can be.",
  // Held, it let nobody out: with a hand on it that never tires and the ships before the next one broken, the fight stood still for good (asked for so, 2026-12-24).
  plan: (_f, _turn, _roll, _n, c): readonly Act[] => ((c.s.comes ?? []).length > 0 ? [{ t: "sends", always: true }] : []),
  does: { sends: { text: "Lets the next one out.", run: (c) => { for (const x of c.s.comes ?? []) c.comesIn(x.slot, x.in - 1); } } },
  on: {
    enter: (c, _f, n) => { for (const [i, x] of (c.s.comes ?? []).entries()) c.comesIn(x.slot, i, n.harder); },
    // It mended them at first, and a new one came every third turn: each was caught as it came and broken alone, and three fights of four cost nothing (measured 2026-12-24).
    guards: (c, f, _n, other) => again(other) && !c.caught(f),
    hurts: (_c, _f, _n, x, by) => (by === "appeal" ? x : 0),
    weight: (_c, _f, n) => n.weighs,
    // Half of what one of them took is hers again, and with the last of them it breaks.
    anyBroke: (c, f, _n, what) => {
      if (what.kind !== "foe" || what.id === f.id) return;
      const blood = Number(f.memo[what.id] ?? 0), left = (c.s.comes ?? []).length + out(c).length;
      if (blood > 0) c.heal(repays(blood));
      if (left < f.hull) c.hurt(f, f.hull - left, "appeal");
    },
    turn: (c, f) => { for (const g of out(c)) if (f.memo[g.id] === undefined) c.memo(f, g.id, Number(g.memo["blood"])); },
  },
});
