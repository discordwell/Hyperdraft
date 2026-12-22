// The player's energy as it changes during the turn: by what a card costs, and by what an effect gives or takes. The
// energy a turn starts with, and what is lost as it ends, are the turn's own (turn.ts).

import type { EncSim } from "../rules.ts";
import { runEnergyChanged } from "../mechanic.ts";

export function changeEnergy(es: EncSim, delta: number): void {
  const player = es.enc.player;
  const before = player.energy;
  const after = Math.max(0, before + delta);
  if (after === before) return;
  player.energy = after;
  es.log.emit({ e: "energy", delta: after - before, after });
  runEnergyChanged(es, before, after);
}
