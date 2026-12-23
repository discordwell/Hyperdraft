// A keepsake acts: said as core says it of one whose trigger fires (rule 79), before what it gives is told, so the page shows
// it act and where that goes (client/keeps.tsx). For what the course and the noise read by a keepsake's id themselves.

import type { EncSim, RelicId, Trigger } from "../../../packages/core/src/index.ts";

export const acts = (es: EncSim, relic: string, on: Trigger["on"]): void => es.log.emit({ e: "triggered", by: { src: "relic", relic: relic as RelicId }, on });
