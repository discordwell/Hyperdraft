// The fights of Act 3, Over the Moon (rows.ts).

import type { FightRows } from "./rows.ts";

export const ACT3_FIGHTS = {
  a3_ties: { kind: "plain", trouble: "ahead", scene: "a3-first-ties", room: ["tie_burner"] },
  a3_outriders: { kind: "open", trouble: "alongside", scene: "a3-first-riders", room: ["outrider", "outrider"] },
  a3_coyotes: { kind: "plain", trouble: "aboard", scene: "a3-pack", room: ["coyote", "coyote"] },
  a3_drovers: { kind: "hard", trouble: "alongside", scene: "a3-smoke", room: ["drover"] },
  a3_devil: { kind: "boss", trouble: "alongside", scene: "a3-boss", room: ["devil"] },
} as const satisfies FightRows;
