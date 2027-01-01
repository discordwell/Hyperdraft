// The gods' daemons as the map shows them: what each stop still ahead is to the debts she owes, who comes there and for which gift, and what
// a gift the gods hold out would put there. Out of what the observation says of them (shape.tsx `SkateObs.his`, `.gifts`).

import { game } from "../content/index.ts";
import type { Comer, GiftPrice } from "../mechanics/debt/price.ts";
import { comerAt } from "../mechanics/debt/price.ts";
import type { HisStop } from "../mechanics/debt/road.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import type { BlessingId } from "../mechanics/types.ts";
import type { SkateObs } from "./shape.tsx";

/** What a stop is to a debt: his mark hangs there, he stands there himself, or he stands beside the act's boss; who he is, and the gift it is for. */
export type Stood = Omit<HisStop, "debt"> & { readonly debt: number | null; readonly comer: Comer | null; readonly gift: BlessingId | null };
export type StoodAt = Readonly<Record<string, readonly Stood[]>>;

/** What the stops of her map are to the debts she owes. */
export function stoodAt(o: Pick<SkateObs, "his" | "run" | "gods">): StoodAt {
  const t = debtTuning(game), hard = o.run.difficulty === "hard", act = Number(o.run.act);
  return Object.fromEntries(Object.entries(o.his ?? {}).map(([id, all]) => [id, all.map((x): Stood => ({ ...x, comer: x.is === "mark" ? null : comerAt(t, x.god, act, x.is === "him" ? "road" : "gate", hard, x.held), gift: o.gods.owed.find((d) => d.id === x.debt)?.blessing ?? null }))]));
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
