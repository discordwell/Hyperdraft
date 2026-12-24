// A measure of the tests' own, over whole runs by arm: the starter with a card nobody can play, and the starter with
// each of a few cards, each card read against the unplayable one. It is what the tests of the sampler (src/breadth.ts)
// and of kept arms (src/arm-standing.ts) play; no command does.

import { seedsOf } from "@yard/sim";
import type { BotSpec, GameRef } from "@yard/sim";
import { CENSUS_DEAD, armId, censusJobOf, sampleArms, scoreOf } from "../../src/index.ts";
import type { ArmReading, ArmStander, BudgetRead, CensusPlayer, MeasureBudget, Pool, Sampled, Want } from "../../src/index.ts";

export type CardArms = {
  readonly pool: Pool;
  readonly ref: GameRef;
  readonly players: readonly CensusPlayer[];
  readonly cards: readonly string[];
  readonly runs: number;
  readonly per: number;
  /** The first pass's runs an arm; absent, every arm is played whole at once. */
  readonly first?: number;
  /** A card is settled above or below this many fights a run. */
  readonly line?: number;
  readonly budget?: MeasureBudget | null;
  readonly stand?: ArmStander;
  readonly onPass?: (arms: readonly Sampled[], read: BudgetRead) => void;
  readonly writeEvery?: number;
  readonly log?: (line: string) => void;
};

/** What a card's arm is read against: the unplayable card's. */
export const cardAgainst = (id: string): string | null => (/:card:[^:]+$/.test(id) ? id.replace(/:card:[^:]+$/, ":dead") : null);

/** Plays the arms; the first player's cards decide, the others' are only listed. */
export async function playCards(x: CardArms): Promise<Sampled[]> {
  const wants: Want[] = x.players.flatMap((p): Want[] => {
    const arm = (what: string, added: readonly string[], bot: BotSpec = p.spec): Want => ({ arm: { id: armId(p.name, what), player: p.name, added, draft: "none" }, bot });
    return [arm("dead", [CENSUS_DEAD]), ...x.cards.map((c) => arm(`card:${c}`, [c]))];
  });
  const first = x.players[0]!.name;
  const reading = (id: string): ArmReading | null => {
    const against = cardAgainst(id);
    if (against === null) return null;
    const player = id.split(":")[0]!;
    return { against, what: "fights a run", scale: player, by: scoreOf, line: x.line ?? 0, ...(player === first ? { decides: true } : {}) };
  };
  const stand = x.stand;
  const asked = { pool: x.pool, ref: x.ref, difficulty: "hard" as const, runs: x.runs, seedPool: "dev" as const, from: 0, per: x.per, engine: [] };
  const { arms } = await sampleArms({
    pool: x.pool,
    shape: { first: x.first ?? x.runs, full: x.runs, per: x.per },
    seeds: seedsOf("dev", x.runs, 0),
    jobOf: (w, seeds) => censusJobOf(asked, w, seeds),
    wants: () => wants,
    reading,
    stand: stand === undefined ? async (ws) => ws.map(() => ({ kept: null, widen: true })) : (ws) => stand.stand(asked, ws),
    budget: x.budget ?? null,
    ...(x.onPass === undefined ? {} : { onPass: x.onPass }),
    ...(x.writeEvery === undefined ? {} : { writeEvery: x.writeEvery }),
    log: x.log ?? ((): void => {}),
  });
  return [...arms];
}
