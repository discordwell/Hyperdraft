// The game's sound as the shell plays it: every sound made in the page by the code in audio/, and what lies under which
// page. audio/cues.ts says what each thing that happens sounds like.

import type { GameAudio, ObsOf } from "../../../packages/shell/src/game.ts";
import { BEDS, at, bed, soon } from "./audio/beds.ts";
import { LEVELS } from "./audio/mix.ts";
import type { SoundName } from "./audio/table.ts";
import { SOUNDS } from "./audio/table.ts";
import { touch } from "./audio/touch.ts";
import type { Shape } from "./engine.tsx";

export { heard } from "./audio/cues.ts";

/** An act's map as it is first seen (pages/map.tsx `useGrowing`): before her first step on it. */
const grows = (obs: ObsOf<Shape> | null): { readonly sound: SoundName } | null => (obs?.run.map == null || obs.run.map.at !== null ? null : { sound: obs.run.act === 2 ? "grows.town" : obs.run.act === 3 ? "grows.king" : "grows.wood" });

export const audio: GameAudio<Shape> = {
  sounds: SOUNDS,
  beds: BEDS,
  mix: LEVELS,
  early: true,
  at,
  bed,
  soon,
  touch,
  // A fight begun has its own. A new run opens on the first picture of the story, which has its own (`over`).
  page: (from, to, obs) => (to === "fight" || to === "ending" || (from === "newRun" && to === "run") ? null : (to === "run" ? grows(obs) : null) ?? { sound: "page" }),
  // From one picture of the story to the next is a leaf turned, and after the last of them the act's map comes up.
  over: (from, to, obs) => {
    const picture = /^intro:([0-3])$/.exec(to ?? "")?.[1];
    if (picture === undefined && !/^(scene|intro):/.test(from ?? "")) return from === null && to === null ? null : { sound: "corner" };
    return picture !== undefined ? { sound: `told.${Number(picture) + 1}` } : to === null ? (grows(obs) ?? { sound: "page" }) : { sound: "page" };
  },
};
