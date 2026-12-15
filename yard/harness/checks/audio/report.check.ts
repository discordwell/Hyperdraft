// The audio report (DESIGN 7.6; L47: "Synth SFX + CC0 music"): every engine event has a cue or a chosen silence;
// every sound a cue plays has a synthesized patch, rendered at its bus's peak and under its loudness ceiling; every bed
// is CC0, with its licence line, its evidence page, a pinned hash its download still has and its loudness in range.
// Whether the music suits the game is not judged. The report is tools/audio/report.ts (BUILD.md M2), which reads the
// game's table (`yard/games/<id>/audio/table.ts`) through its manifest; a game with none fails, having examined nothing.
//
// A bed whose licence is not CC0, or that has no licence page, is named apart (`audio.bed-licence`): music the game
// holds no licence for must never reach a player, so that failure alone holds a stage (LN385). A cue, a patch, a level
// or a hash gets one fix round and is carried.

import type { Check, Verdict } from "../types.ts";

export const BED_LICENCE = "audio.bed-licence";

/** A bed's fault that says it is not CC0 or has no licence page (tools/audio/report.ts `auditBeds`). */
const licenceFault = (code: string, message: string): boolean => code === "audio.beds" && (/^licence ".*" is not CC0$/.test(message) || message === "no licence page");

/** The report's verdict with each bed's licence fault named apart. */
export const licenceNamed = (v: Verdict): Verdict => (v.faults === undefined ? v : { ...v, faults: v.faults.map((f) => (licenceFault(f.code, f.message) ? { ...f, code: BED_LICENCE } : f)) });

const check: Check = {
  id: "audio.report",
  rows: ["L47"],
  level: "data",
  cls: "gate",
  holds: { stage: true, for: "licence", why: "a music bed without its licence", only: [BED_LICENCE] },
  stages: ["G5", "J1"],
  plants: ["audio.silent-event", "audio.bed-not-cc0"],
  // The report imports the synth and the loudness meter, so it loads when the check runs, not with the registry.
  run: async (_game, ctx) => licenceNamed(await (await import("../../../tools/audio/report.ts")).audioVerdict(ctx)),
};

export default check;
