// What the callers of every act are written with (docs/yard/four-dollars/fights.md 9): an answer, its money, and the thing
// an answer leaves you with for a while. That is a relic: it says what it does on the run's bar, and one for your next case
// or two goes by itself (core run/worn.ts).

import type { CallerGift, CallerPrice, CallerWay, CaseTier, EnemyId, Op, RelicDef, StaticMod, Trigger } from "@yard/core";
import { relicId } from "@yard/core";

export const way = (id: string, label: string, pays: readonly CallerPrice[], gets: readonly CallerGift[], later?: string): CallerWay => ({ id, label, pays, gets, ...(later === undefined ? {} : { later }) });
export const gold = (n: number) => ({ gold: n });

type Does = { readonly triggers?: readonly Trigger[]; readonly statics?: readonly StaticMod[] };
/** How many cases it is good for, and of which sort if not any. */
type For = { readonly fights?: number; readonly against?: CaseTier };

/** What only a caller gives. `says` is in his words, its numbers the ones it works with. */
export const given = (id: string, name: string, says: string, does: Does, good: For = {}): RelicDef => ({
  id: relicId(id), name, rarity: "common", place: { at: "caller" }, says, ...good, passives: { triggers: does.triggers ?? [], statics: does.statics ?? [] },
});
export const starts = (effect: Trigger["effect"]): Trigger => ({ on: "encounterStart", when: null, effect });
export const oneMore = (enemy: EnemyId): Op => ({ op: "summon", enemy, count: 1, upTo: null });
/** A relic of his, and about what it is worth in gold, for the test players. */
export const lends = (r: RelicDef, worth: number): CallerGift => ({ relic: r.id, worth });
