// What she tears off them: the taken commons and uncommons. The words and the exact rules: C1 and C2 of the pool.

import { part } from "../../fight/types.ts";
import type { Act, C, Card, Hand, SeenFoe } from "../../fight/types.ts";
import type { Way } from "../../rules/types.ts";

/** Whether a hand has these words, its own or learned. */
const has = (a: Hand | Card, card: string, way?: Way): boolean => (a.card === card && (way === undefined || a.way === way)) || a.learned.some((l) => l.card === card && (way === undefined || l.way === way));
const isWound = (id: string | null): id is string => id !== null && id[0] === "w";
const ribOf = (id: string): number => Number(id.slice(1));
const RIBS = [0, 1, 2, 3, 4] as const;
/** Her other hands that hold something. */
const others = (c: C, a: Hand): readonly Hand[] => c.s.arms.filter((b) => b.id !== a.id && b.on !== null);
/** The ribs' first with nothing in front of it. */
const bare = (c: C): number | undefined => RIBS.find((r) => c.front(r) === undefined);
/** Whether this throw was an act of hers, and not a throw that answers one. */
const herThrow = (c: C, id: string): boolean => { const did = c.s.did.at(-1); return did?.verb === "throw" && did.on === id; };
/** What she threw is thrown at a foe; when that one is gone, at the weakest that is not itself the thing thrown. */
const target = (c: C, to: string, id: string): SeenFoe | undefined => (to === id ? undefined : c.foe(to)) ?? c.weakest(id);
/** The foe that stands after a place in their row, round to the first. */
const after = (c: C, slot: number, not: readonly string[] = []): SeenFoe | undefined => {
  const row = c.s.foes.filter((f) => !not.includes(f.id)).sort((p, q) => p.slot - q.slot);
  return row.find((f) => f.slot > slot) ?? row[0];
};
/** A wreck is in this hand, whoever has it now. */
const takes = (c: C, a: Hand, id: string): void => {
  const had = c.holders(id).filter((b) => b.id !== a.id);
  c.give(a, id);
  for (const b of had) c.letGo(b, "gone", id);
};
