// The game's sound as the shell plays it: every sound made in the page by the code in audio/, and what lies under which
// page. audio/cues.ts says what each thing that happens sounds like.

import type { GameAudio, ObsOf } from "../../../packages/shell/src/game.ts";
import { BEDS, at, bed, soon, toldOut } from "./audio/beds.ts";
import { LEVELS } from "./audio/mix.ts";
import type { SoundName } from "./audio/table.ts";
import { SOUNDS } from "./audio/table.ts";
import { touch } from "./audio/touch.ts";
import type { Shape } from "./engine.tsx";
import { takesOut } from "./pages/more.ts";

export { heard } from "./audio/cues.ts";

const grown = new Set<string>();
/** An act's map as it is first seen (pages/map.tsx `useGrowing`): before her first step on it, and once. */
function grows(obs: ObsOf<Shape> | null): { readonly sound: SoundName } | null {
  const map = obs?.run.map;
  if (obs == null || map == null || map.at !== null) return null;
  const { act } = obs.run, sign = `${act} ${map.stops.map((s) => s.id + s.kind).join()}`;
  if (grown.has(sign)) return null;
  grown.add(sign);
  return { sound: act === 2 ? "grows.town" : act === 3 ? "grows.king" : "grows.wood" };
}

export const audio: GameAudio<Shape> = {
  sounds: SOUNDS,
  beds: BEDS,
  mix: LEVELS,
  early: true,
  at,
  bed,
  soon,
  touch,
  // A fight begun has its own. A new run opens on the first picture of the story, drawn at once with its page, and
  // only the page is asked for its sound. Between two acts
  // pictures lie over the map: it is not seen to grow, nor heard to, till the last of them is gone (`over`).
  page: (from, to, obs) => (from === "newRun" && to === "run" ? { sound: "told.1" } : to === "fight" || to === "ending" ? null : (to === "run" && (obs?.run.map?.scenes ?? []).length === 0 ? grows(obs) : null) ?? { sound: "page" }),
  // A leaf turns to the deck a card is taken out of at the shop, and back.
  model: (was, is) => (takesOut(was) !== takesOut(is) ? { sound: "page" } : null),
  // From one picture of the story to the next is a leaf turned, and after the last of them the act's map comes up.
  over: (from, to, obs) => {
    const picture = /^intro:([0-3])$/.exec(to ?? "")?.[1];
    // What an event answered lies there as a leaf of its own (pages/leaf.ts).
    if (from === "came" || to === "came") return { sound: "page" };
    // From one scene to the next the leaf stays, and only what is in its frame passes (pages/scene.tsx).
    if (from?.startsWith("scene:") && to?.startsWith("scene:")) return { sound: "corner" };
    if (picture === undefined && !/^(scene|intro):/.test(from ?? "")) return from === null && to === null ? null : { sound: "corner" };
    // The act's own music comes with its map.
    if (to === null) toldOut(obs);
    return picture !== undefined ? { sound: `told.${Number(picture) + 1}` } : to === null ? (grows(obs) ?? { sound: "page" }) : { sound: "page" };
  },
};
