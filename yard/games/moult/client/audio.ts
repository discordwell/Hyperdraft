// The game's sound as the shell plays it: every sound made in the page by the code in audio/, and what lies under which
// page. audio/cues.ts says what each thing that happens sounds like.

import type { GameAudio } from "../../../packages/shell/src/game.ts";
import { BEDS, at, bed, soon } from "./audio/beds.ts";
import { LEVELS } from "./audio/mix.ts";
import { SOUNDS } from "./audio/table.ts";
import { touch } from "./audio/touch.ts";
import type { Shape } from "./engine.tsx";

export { heard } from "./audio/cues.ts";

export const audio: GameAudio<Shape> = {
  sounds: SOUNDS,
  beds: BEDS,
  mix: LEVELS,
  early: true,
  at,
  bed,
  soon,
  touch,
  // A fight begun and a fight ended have their own.
  page: (from, to) => (to === "fight" || from === "fight" || to === "ending" ? null : { sound: "page" }),
  // From one picture of the story to the next is a leaf turned.
  over: (from, to) => (from === null && to === null ? null : { sound: /^(scene|intro):/.test(from ?? "") ? "page" : "corner" }),
};
