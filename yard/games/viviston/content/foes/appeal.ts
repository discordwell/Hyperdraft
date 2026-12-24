// Appeal, the other ship at the end of the last act: every case is heard again (asked for so, 2026-12-23). The three ships that
// cost her the most blood in this run stand in it, the worst one last (rules/reckon.ts, `comesBack`), and it lets them out one after
// the other. It strikes nobody and nothing of ours hurts it: its hull is how many of them there still are.

import { type Act, type C, foe, type FoeKind, repays, type SeenFoe } from "../../fight/types.ts";

/** Whoever is only sent by another ship: the blood is that one's doing. */
const SENT_BY: Readonly<Record<string, string>> = { pigeon: "loft" };
/** Who never comes back: a ship that goes off, or leaves with what it took, before anybody has broken it; one that is only itself beside others; and one that does what others did. */
const NEVER: ReadonlySet<string> = new Set(["fireship", "bailiff", "boom", "knowYourStation", "relief"]);
/** Who comes back for the blood this ship has cost: null for nobody. The great ships do not, nor what belongs to them. */
export const backAs = (id: string, kind: Pick<FoeKind, "act">): string | null => SENT_BY[id] ?? (kind.act === 0 || NEVER.has(id) || GREAT.has(id) ? null : id);
const GREAT: ReadonlySet<string> = new Set(["usualChannels", "properDistance", "everythingInItsPlace", "appeal"]);

/** Whether a ship is one that it let out. */
const again = (f: SeenFoe): boolean => f.memo["blood"] !== undefined;
const out = (c: C): readonly SeenFoe[] => c.s.foes.filter(again);

/** What hurt you before, and can you hold one ship while you break another? */
export const appeal = foe({
  act: 3, hull: 3, tally: true, pull: 16, wreck: 20, parts: [], n: { ships: 3, mend: 8, every: 3, weighs: 20 }, meek: true,
  text: "The {ships:word} ships that hurt you most in this run come back, a new one every {every:nth} turn. Each one you break gives back half the blood it took. Unless it's caught, it mends them by {mend} a turn.",
  // The next one is on its way as soon as nobody is left out there.
  plan: (_f, _turn, _roll, n, c): readonly Act[] => [...(out(c).length > 0 ? [{ t: "nurse", n: n.mend }] : []), ...((c.s.comes ?? []).length > 0 ? [{ t: "sends" }] : [])],
  does: {
    nurse: { text: "Mends the others.", run: (c, _f, n) => { for (const g of out(c)) if (g.hull < g.max) c.mendFoe(g, Math.min(n.mend, g.max - g.hull)); } },
    sends: {
      text: "The next one is a turn nearer.",
      run: (c) => { const comes = c.s.comes ?? [], near = out(c).length === 0 ? (comes[0]?.in ?? 0) : 1; for (const x of comes) c.comesIn(x.slot, x.in - near); },
    },
  },
  on: {
    enter: (c, _f, n) => { for (const [i, x] of (c.s.comes ?? []).entries()) c.comesIn(x.slot, i * n.every); },
    hurts: (_c, _f, _n, x, by) => (by === "appeal" ? x : 0),
    weight: (_c, _f, n) => n.weighs,
    // Half of what one of them took is hers again (all of it cost her nothing over the whole fight: 24 of 30 left with more than they brought, 2026-12-24), and with the last of them it breaks.
    anyBroke: (c, f, _n, what) => {
      if (what.kind !== "foe" || what.id === f.id) return;
      const blood = Number(f.memo[what.id] ?? 0), left = (c.s.comes ?? []).length + out(c).length;
      if (blood > 0) c.heal(repays(blood));
      if (left < f.hull) c.hurt(f, f.hull - left, "appeal");
    },
    turn: (c, f) => { for (const g of out(c)) if (f.memo[g.id] === undefined) c.memo(f, g.id, Number(g.memo["blood"])); },
  },
});
