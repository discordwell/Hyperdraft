// Fork fell-turn's measure on a slice of its own population, through the fork's own runner (players/forks.ts): the
// Fell's first minute as the tests read it (first-minute.test.ts, first-minute.soak.test.ts).

import { readFileSync } from "node:fs";
import { seedsOf } from "../../../../packages/sim/src/index.ts";
import { FORKS_FILE, POPULATIONS, armGame, playUnits, readForks } from "../../players/forks.ts";
import * as M from "../../players/measures.ts";
import type { FightRecord } from "../../players/record.ts";

/**
 * Fork fell-turn's two lines, as its `direction` in bible/forks.json words them (LN20 (1), LN23 (1)): (a) order beats
 * a random order in at least 44.8% of turns; (b) a sequenced budget turn could stand in for under 8%.
 */
export const FIRST_MINUTE = { order: 0.448, budget: 0.08 } as const;

/** Fork fell-turn's measure on its arm as decided, for these fights and decks of its population (all when absent), on the first `seeds` dev seeds. */
export async function firstMinute(o: { readonly fights?: readonly string[]; readonly decks?: readonly string[]; readonly seeds: number }) {
  const fork = readForks(JSON.parse(readFileSync(FORKS_FILE, "utf8"))).find((f) => f.id === "fell-turn")!;
  const game = armGame(fork, fork.arms.find((a) => a.name === "as-decided")!);
  const pop = POPULATIONS["fell-turn"]!;
  const units = pop.units(game, seedsOf("dev", o.seeds, 0)).filter((u) => (o.fights === undefined || o.fights.includes(u.caseId ?? "")) && (o.decks === undefined || o.decks.includes(u.deck)));
  return M.fellTurn(playUnits(game, pop, units) as FightRecord[]);
}
