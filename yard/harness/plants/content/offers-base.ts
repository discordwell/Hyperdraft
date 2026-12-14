// A sound census with the arms that read how its first player answers an offer it may leave (LN323, LN324; harness unit
// HY-b): the player taking every offer and leaving every one beside its base arm, on the same seeds. `take` and `leave`
// move each arm's score from the base arm's; `same` plays the judging player's runs as the one taking every offer.

import type { ArmResult } from "../../../packages/discover/src/census.ts";
import type { CensusMeasured } from "../../../packages/discover/src/census-read.ts";
import { armId } from "../../../packages/discover/src/census-read.ts";
import type { Game } from "../../checks/types.ts";
import { aggOf, runsOf, soundCensus } from "./census-base.ts";

export async function offersCensus(game: Game, gameId: string, o: { readonly take: number; readonly leave: number; readonly same?: boolean }): Promise<CensusMeasured> {
  const r = await soundCensus(game, gameId);
  const first = r.players[0]!.name;
  const base = r.arms.find((a) => a.arm.id === armId(first, "base"))!;
  const arm = (rule: "take" | "leave", runs: ArmResult["runs"]): ArmResult => ({ arm: { id: armId(first, `offers:${rule}`), player: first, added: [], draft: "none", dealAny: [] }, runs, agg: aggOf() });
  // The base arm's runs are drawn from seed 7 around a score of 12; each rule's around 12 + its move, from the same seed.
  const take = o.same === true ? base.runs : runsOf(12 + o.take, 7);
  return { ...r, arms: [...r.arms, arm("take", take), arm("leave", runsOf(12 + o.leave, 7))] };
}
