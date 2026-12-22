// What the census's paired sample says on the probe pack's planted rounds (fixtures/round.ts): a census of `runs` runs an
// arm (the first argument, 40 by default) by the greedy player, then the same census after each round with the first
// kept, each census in its own worker thread. Prints each round's verdict and what was made again.
//   node packages/discover/test/fixtures/sample-read.ts [runs]

import { fileURLToPath } from "node:url";
import { ArmStander, Pool, censusAgainst, contentParts, measureCensus } from "../../src/index.ts";
import type { ArmStanding } from "../../src/index.ts";
import { after } from "./round.ts";
import type { Round } from "./round.ts";

const CARDS = ["k01", "k03", "k09", "k11", "k13"];
const players = [{ name: "strongest", what: "the greedy player", spec: { bot: "greedy" as const } }];
const RUNS = Number(process.argv[2] ?? 40);
const ref = { module: fileURLToPath(new URL("./round.ts", import.meta.url)), export: "game" };

async function census(round: Round | null, was: ArmStanding["was"]): Promise<{ readonly was: NonNullable<ArmStanding["was"]>; readonly lines: readonly string[] }> {
  if (round === null) delete process.env["YARD_HZ_ROUND"];
  else process.env["YARD_HZ_ROUND"] = round;
  const game = after(round);
  const parts = contentParts(game);
  const stand = new ArmStander({ tool: "census", mode: "changed", parts, engine: "e", players: "p", was, against: censusAgainst, now: new Date().toISOString() });
  const pool = new Pool(1);
  const arms = await measureCensus({ pool, ref, game, difficulty: "hard", players, cards: CARDS, runs: RUNS, seedPool: "dev", from: 0, per: 10, engine: [], payLine: 0, stand, log: () => {} });
  await pool.close();
  return { was: { engineHash: "e", playerHash: "p", contentHash: parts.hash, seeds: { pool: "dev", from: 0, runs: RUNS }, players, arms }, lines: stand.making("arm").lines };
}

const first = await census(null, null);
for (const r of ["starter", "foe", "nothing"] as const) console.log(`${r}:\n  ${(await census(r, first.was)).lines.join("\n  ")}`);
process.exit(0);
