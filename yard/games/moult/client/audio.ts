// The game's sound as the shell plays it: every sound made in the page by the code in audio/, and what lies under which
// page. audio/cues.ts says what each thing that happens sounds like.

import type { GameAudio, ObsOf } from "../../../packages/shell/src/game.ts";
import { BEDS, at, bed, soon, toldOut } from "./audio/beds.ts";
import { LEVELS } from "./audio/mix.ts";
import type { SoundName } from "./audio/table.ts";
import { SOUNDS } from "./audio/apart.ts";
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

/** What the `n`th of the pictures does that the run tells now, over its map or before its last page (views.tsx `scenePictures`; pages/acts.ts). */
function acts(obs: ObsOf<Shape> | null, n: number): { readonly sound: SoundName } | null {
  const panels = obs == null ? [] : obs.screen.view === "over" ? obs.screen.ending : (obs.run.map?.scenes ?? []).flatMap((s) => s.panels);
  const sound = `told.${panels[n - 1]?.panel.replace("scene/", "")}`;
  return sound in SOUNDS ? { sound: sound as SoundName } : null;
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
  blow: { sound: "blow.body" },
  // A fight begun has its own. What lies over a page as it comes is drawn at once with it, and only the page is asked for a
  // sound: the first picture of the story as a new run opens; and between two acts and at the end the first of theirs, under
  // which a map is not seen to grow, nor heard to, till the last of them is gone (`over`).
  page: (from, to, obs, model) => {
    if (to === "run" && model?.shell.intro === true) return { sound: "told.1" };
    if (from === "newRun" || to === "newRun") return null;
    if (to === "fight") return null;
    const told = to === "run" || to === "ending" ? acts(obs, (model?.scene ?? 0) + 1) : null;
    if (told !== null) return told;
    return to === "ending" ? null : ((to === "run" && (obs?.run.map?.scenes ?? []).length === 0 ? grows(obs) : null) ?? { sound: "page" });
  },
  // A leaf turns to the deck a card is taken out of at the shop, and back.
  model: (was, is) => (takesOut(was) !== takesOut(is) ? { sound: "page" } : null),
  // From one picture of the story to the next is a leaf turned, and after the last of them the act's map comes up.
  over: (from, to, obs) => {
    const picture = /^intro:([0-3])$/.exec(to ?? "")?.[1], told = to?.startsWith("scene:") === true ? acts(obs, Number(to.slice(6))) : null;
    if (told !== null) return told;
    // What an event answered comes about on the event's own leaf, and that is turned as she goes on (pages/leaf.ts).
    if (to === "came") return null;
    if (from === "came") return { sound: "page" };
    if (from?.startsWith("scene:") && to?.startsWith("scene:")) return { sound: "page" };
    if (picture === undefined && !/^(scene|intro):/.test(from ?? "")) return from === null && to === null ? null : { sound: "corner" };
    // The act's own music comes with its map.
    if (to === null) toldOut(obs);
    return picture !== undefined ? { sound: `told.${Number(picture) + 1}` } : to === null ? (grows(obs) ?? { sound: "page" }) : { sound: "page" };
  },
};
