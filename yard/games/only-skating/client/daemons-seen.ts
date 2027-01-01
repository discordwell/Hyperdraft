// What the page knows of the gods' daemons beside the fight they stand in: what each stop of the act's map still ahead is to the
// debts she owes, with who comes there, and what each gift the gods hold out would put on it. Read off the rules as the page's
// observation is made (engine.tsx), for the map (grid.tsx), the offer (offer.tsx) and the map under a gift that is pointed at.

import type { Game, RunState } from "../../../packages/core/src/index.ts";
import type { Comer, GiftPrice } from "../mechanics/debt/price.ts";
import { comerAt, giftPrice } from "../mechanics/debt/price.ts";
import type { HisStop } from "../mechanics/debt/road.ts";
import { hisStops } from "../mechanics/debt/road.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { debtRunOf } from "../mechanics/state.ts";
import type { BlessingId, Kind } from "../mechanics/types.ts";

/** What a stop is to a debt: his mark hangs there, he stands there himself, or he stands beside the act's boss; who he is, and the gift it is for. */
export type Stood = Omit<HisStop, "debt"> & { readonly debt: number | null; readonly comer: Comer | null; readonly gift: BlessingId | null };
export type StoodAt = Readonly<Record<string, readonly Stood[]>>;
export type DaemonsSeen = { readonly stops: StoodAt; /** By god: what one more debt to him would come to. */ readonly gifts: Readonly<Partial<Record<Kind, GiftPrice>>> };

export const NO_DAEMONS: DaemonsSeen = { stops: {}, gifts: {} };

export function daemonsSeen(g: Game, run: RunState, offers: readonly Kind[]): DaemonsSeen {
  const t = debtTuning(g), hard = run.difficulty === "hard", act = Number(run.act), owed = debtRunOf(run)?.owed ?? [];
  const stops = Object.fromEntries([...hisStops(run)].map(([id, all]) => [id, all.map((x): Stood => ({ ...x, comer: x.is === "mark" ? null : comerAt(t, x.god, act, x.is === "him" ? "road" : "gate", hard), gift: owed.find((d) => d.id === x.debt)?.blessing ?? null }))]));
  return { stops, gifts: Object.fromEntries(offers.map((k) => [k, giftPrice(g, run, k)])) };
}

/** What a gift would put on the map, by stop; `boss`: the act's last. */
export function wouldStand(p: GiftPrice, gift: BlessingId, boss: string | undefined): StoodAt {
  const at = (is: HisStop["is"], comer: Comer | null): readonly Stood[] => [{ is, god: p.god, debt: null, comer, gift }];
  return {
    ...Object.fromEntries(p.road.marks.map((id) => [id, at("mark", null)])),
    ...(p.road.his === null ? {} : { [p.road.his]: at("him", p.him) }),
    ...(boss === undefined || p.gate === null ? {} : { [boss]: at("gate", p.gate) }),
  };
}

/** Whether the one at the gate is only known by his shape yet: as long as his own stop is still ahead of her, she can be quit of him before. */
export const inTheDark = (at: StoodAt, debt: number | null): boolean => Object.values(at).some((all) => all.some((x) => x.is === "him" && x.debt === debt));
