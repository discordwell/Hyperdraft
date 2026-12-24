// A god's feat landed with his Bailiff away: knocked out in this fight, or not walked in yet. A debt is paid only while its
// Bailiff stands (`state.ts` `featsInput`), so that landing pays nothing; the counter under the bar and the Land button say
// so before it, and the line over the stage as it lands, from the one reckoning here.

import type { EncSim } from "../../../../packages/core/src/index.ts";
import { gods } from "../../bible/story.ts";
import { settle } from "../feats.ts";
import { debtsOwed, featsInput } from "../state.ts";
import type { BarRead, Debt, Kind } from "../types.ts";

/** The debts this bar would let go too if their Bailiffs stood, oldest first. */
export function away(es: EncSim, bar: BarRead): readonly Debt[] {
  const input = featsInput(es, bar);
  const gone = debtsOwed(es).filter((d) => !input.debts.some((x) => x.id === d.id));
  if (gone.length === 0) return [];
  const paid = settle({ ...input, debts: [...input.debts, ...gone.map((d) => ({ id: d.id, god: d.god }))] }).letGo;
  return gone.filter((d) => paid.some((x) => x.debt === d.id));
}

/** Why a feat pays that god nothing now. */
export const awayWords = (god: Kind): string => `That pays ${gods[god].name} only while his Bailiff stands.`;
