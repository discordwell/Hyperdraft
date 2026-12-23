/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Only Skating's sound: its own (audio/patches.ts; sounds.ts), each drawn in the page, over the air of the place she is in
// (audio/beds.ts) and one track (audio/track.ts). What a fight sounds like is laid on its beats (heard.ts); here is what a
// page sounds like as it turns, and a card as it is picked up. The track's files are built, not committed: a checkout that
// has not built them plays no music.

import { sharedAudio, soundsFrom } from "../../../packages/shell/src/audio/shared.ts";
import type { GameAudio, ModelOf, PageKind, SoundAsk } from "../../../packages/shell/src/game.ts";
import { AIR, airOf } from "../audio/beds.ts";
import { MIX } from "../audio/mix.ts";
import type { SkateSound } from "../audio/patches.ts";
import { PATCHES } from "../audio/patches.ts";
import type { Shape, SkateObs } from "./shape.tsx";
import { isUnder } from "./shape.tsx";
import { OWN_SOUNDS, droppedSound, offeredSound } from "./sounds.ts";

const shared: GameAudio<Shape> = sharedAudio(import.meta.glob<string>("../audio/built/*.{webm,m4a}", { eager: true, query: "?url", import: "default" }));

/** Off to the next stop her wheels take her there; any other page is one of the zine's, turned. A fight won has its own sound (heard.ts). */
function turned(from: PageKind, to: PageKind, o: SkateObs | null): SoundAsk | null {
  return droppedSound(from, to, o) ?? (to === "fight" || from === "fight" ? null : from === "run" ? { sound: "board.push" } : { sound: "page.turn" });
}

/**
 * What her hands do that no step tells: a card picked up out of the hand or put back in it (one that is played is heard as
 * it flies), a play taken back, the map, the deck or the rules opened over the page and closed, a setting changed.
 */
function handled(from: ModelOf<Shape>, to: ModelOf<Shape>): SoundAsk | null {
  const was = from.shell, is = to.shell;
  if (is.busy) return null;
  if (was.drawer !== is.drawer) return { sound: "page.turn", ...(is.drawer === null ? { rate: 0.88, gain: -3 } : {}) };
  if (was.settings !== is.settings) return { sound: "ui.press" };
  if (is.undoDepth === was.undoDepth - 1) return { sound: "card.back", gain: 4 };
  if (from.aim === to.aim || from.obs !== to.obs) return null;
  return { sound: to.aim === null ? "card.back" : "card.lift" };
}

/** What the first minute asks for, in its order: the sounds are drawn one after another from the first press on. */
const FIRST: readonly SkateSound[] = ["page.turn", "ui.press", "board.push", "card.draw", "card.lift", "card.play", "line.note", "board.pop", "board.down", "board.roll", "card.back", "trick.flip", "trick.spin", "trick.grind", "trick.hands", "block.up", "card.slide", "foes.boots", "foe.comes.1", "foe.swing.1", "foe.comes.2", "foe.swing.2", "her.hurt.1", "her.block.1", "land.breath"];
const sounds = { ...soundsFrom(PATCHES), ...OWN_SOUNDS };

export const audio: GameAudio<Shape> = {
  sounds: { ...Object.fromEntries(FIRST.map((id) => [id, sounds[id]!])), ...sounds },
  beds: { ...AIR, ...shared.beds },
  // `part`: below the city's streets, where the act's own air does not reach.
  at: (o) => ({ act: o.run.act, boss: false, part: isUnder(o) ? 1 : 0 }),
  bed: (page, at) => [airOf(at.act, at.part === 1), ...[shared.bed(page, at) ?? []].flat()],
  mix: MIX,
  page: turned,
  over: (from, to, o) => offeredSound(from, to, o) ?? (to === null && from?.startsWith("intro:") !== true ? null : { sound: "page.turn" }),
  model: handled,
};
