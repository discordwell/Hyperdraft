/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Only Skating's sound: its own (audio/patches.ts; sounds.ts), each drawn in the page, over one track (audio/track.ts).
// What a fight sounds like is laid on its beats (heard.ts); here is what a page sounds like as it turns. The track's
// files are built, not committed: a checkout that has not built them plays no music.

import { sharedAudio, soundsFrom } from "../../../packages/shell/src/audio/shared.ts";
import type { GameAudio, PageKind, SoundAsk } from "../../../packages/shell/src/game.ts";
import { MIX } from "../audio/mix.ts";
import { PATCHES } from "../audio/patches.ts";
import type { Shape, SkateObs } from "./shape.tsx";
import { OWN_SOUNDS, droppedSound, offeredSound } from "./sounds.ts";

const shared: GameAudio<Shape> = sharedAudio(import.meta.glob<string>("../audio/built/*.{webm,m4a}", { eager: true, query: "?url", import: "default" }));

/** Off to the next stop her wheels take her there; any other page is one of the zine's, turned. */
function turned(from: PageKind, to: PageKind, o: SkateObs | null): SoundAsk | null {
  return droppedSound(from, to, o) ?? (to === "fight" ? null : from === "run" ? { sound: "board.push" } : { sound: "page.turn" });
}

export const audio: GameAudio<Shape> = {
  sounds: { ...soundsFrom(PATCHES), ...OWN_SOUNDS },
  beds: shared.beds,
  bed: shared.bed,
  mix: MIX,
  page: turned,
  over: (from, to, o) => offeredSound(from, to, o) ?? (to === null && from?.startsWith("intro:") !== true ? null : { sound: "page.turn" }),
};
