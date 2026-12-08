// The audio report (DESIGN 7.6; L47: "Synth SFX + CC0 music"): every engine event has a cue or a chosen silence;
// every sound a cue plays has a synthesized patch, rendered at its bus's peak and under its loudness ceiling; every bed
// is CC0, with its licence line, its evidence page, a pinned hash its download still has and its loudness in range.
// Whether the music suits the game is not judged. The report is tools/audio/report.ts (BUILD.md M2), which reads the
// game's table (`yard/games/<id>/audio/table.ts`) through its manifest; a game with none fails, having examined nothing.

import type { Check } from "../types.ts";

const check: Check = {
  id: "audio.report",
  rows: ["L47"],
  level: "data",
  cls: "gate",
  stages: ["G5", "J1"],
  plants: ["audio.silent-event"],
  // The report imports the synth and the loudness meter, so it loads when the check runs, not with the registry.
  run: async (_game, ctx) => (await import("../../../tools/audio/report.ts")).audioVerdict(ctx),
};

export default check;
