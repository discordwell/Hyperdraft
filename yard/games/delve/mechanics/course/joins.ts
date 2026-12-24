// Who joins a fight late on Hard and is still to come (content/second.ts), each with the turn he comes in on, so the page
// names him from the first turn and not only the turn before (2026-12-23, as asked: "announced from turn 1 like every newcomer").

import type { EncSim } from "../../../../packages/core/src/index.ts";
import { caseDef, enemyDef } from "../../../../packages/core/src/index.ts";
import type { JoinView } from "../types.ts";

/** Those still to come, in the order they come; empty on Regular and where nobody joins. */
export function joinsView(es: EncSim): readonly JoinView[] {
  const { content } = es.game, { waves, hardWaves = [] } = caseDef(content, es.enc.caseId);
  if (es.run.difficulty !== "hard") return [];
  const ownLeft = es.enc.waves.slice(0, waves.length).some((w) => w.came === 0);
  return hardWaves.flatMap((w, i) => {
    const now = es.enc.waves[waves.length + i];
    if (now === undefined || now.came > 0 || typeof now.due !== "number") return [];
    const turn = now.due;
    return w.enemies.map(({ enemy }): JoinView => ({ enemy, name: enemyDef(content, enemy).name, turn, afterOwn: ownLeft }));
  });
}
