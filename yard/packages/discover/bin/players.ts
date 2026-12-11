// The players the census, the growth measure and the boss reading play by, and their lines from targets.ts (the bins'
// shared part: the bins may read the harness, the library may not).
//
// - **strongest**: the game's strongest player that plays a whole run in minutes, the ladder's top rung as built: the
//   search with the game's own leaf and its fitted drafter where the game has a fitted run policy, else the search on
//   the prior run policy (harness/jobs/ladder.ts `rungsOf`). A game given as a module has the search on the prior.
// - **expert**: the shipped expert (`--skill expert`), the player most of the game's earlier numbers were read by.

import { parseFlags } from "@yard/sim";
import type { CensusLine, CensusPlayer } from "../src/census-read.ts";
import type { BossLine } from "../src/boss.ts";
import { LIMITS } from "../../../harness/targets.ts";

export async function censusPlayers(gameId: string | null): Promise<CensusPlayer[]> {
  const expert: CensusPlayer = { name: "expert", what: "the shipped expert: the search at its own beam on the sim's run policy", spec: parseFlags(["--skill", "expert"]).spec };
  // A game given as a module has no fitted run policy: the ladder's search rung, as for a game id without one.
  if (gameId === null) return [{ name: "strongest", what: "the ladder's search rung: the one-turn search on the prior run policy", spec: parseFlags(["--bot", "t2", "--policy", "prior"]).spec }, expert];
  const { readManifest } = await import("../../core/node/manifest.ts");
  const { rungsOf } = await import("../../../harness/jobs/ladder.ts");
  const rungs = rungsOf(readManifest(gameId)).rungs;
  const r = rungs.find((x) => x.id === "reference") ?? rungs.find((x) => x.id === "search")!;
  return [{ name: "strongest", what: `the ladder's ${r.id} rung: ${r.what}`, spec: parseFlags(["--game", gameId, ...r.flags]).spec }, expert];
}

export const censusLine = (): CensusLine => ({ pay: LIMITS["census.pay-line"].value, flips: true });

export const bossLine = (): BossLine => ({ setup: LIMITS["boss.setup"].value, idle: LIMITS["boss.idle-line"].value, firstTurn: LIMITS["boss.first-turn-line"].value, dueWithin: LIMITS["boss.due-within"].value });
