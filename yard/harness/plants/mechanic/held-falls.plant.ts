// A progress that falls only where the modules' state is held across turns and then let go (the general fault of ask
// beast T4-probe-held: the pen's progress counted the things held and fell when they burst out). The risk module keeps a
// count of the turns in a row that ended on the empty payload; the defining module's progress is that count alone; a
// turn ended on any other payload after two such lets them go, and the progress falls. `mechanic.contract`'s probe must
// fail it. Ask beast T4-held-falls-masked: the progress was the larger of the module's own and the count, and on a game
// whose own progress rises with every turn of the empty payload (the third game's cage: each press shuts a door) the
// own stood over the count where it fell, so the plant fell nowhere and read nothing of the probe's power.

import type { EncSim, Game, Json, Mechanic } from "../../../packages/core/src/index.ts";
import { payloadsOf } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";

type Held = { held?: number };

export function heldFalls(game: Game): Game {
  const { defining, risk } = game.rules.mechanics;
  if (risk === undefined) return game;
  const none = (es: EncSim): string => payloadsOf(game).none(es);
  const heldOf = (es: EncSim): number => ((es.enc.mech?.[risk.id] ?? {}) as Json as Held).held ?? 0;
  const planted: Mechanic = {
    ...risk,
    hooks: {
      ...risk.hooks,
      turnEnd: (es, s, end) => {
        risk.hooks.turnEnd?.(es, s, end);
        const h = s as unknown as Held;
        if (h === null || typeof h !== "object") return;
        if (end.payload === none(es)) h.held = (h.held ?? 0) + 1;
        else if ((h.held ?? 0) >= 2) h.held = 0;
      },
    },
  };
  const counted: Mechanic = { ...defining, progress: (es) => Math.min(1, heldOf(es) / 4) };
  return { ...game, rules: { ...game.rules, mechanics: { defining: counted, risk: planted } } } as Game;
}

const plant: Plant = {
  id: "mechanic.held-falls",
  rows: ["L62"],
  what: "the defining module's progress counts the turns the risk module holds in a row, and falls when a turn lets them go",
  async make(game, ctx) {
    return { game: heldFalls(game), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
