// Says a sound now. The shell plays a sound when a step of the run lands, and a whole turn is one step: the honks, the
// hits and the scrapes inside it have moments of their own, which only the board knows. So the board says them as it
// draws them, through a second player of the shell's own kind: the same levels, the same settings, the same rules
// (nothing before the first press, nothing while the page is hidden).

import type { GameAudio, Settings } from "../../../../packages/shell/src/game.ts";
import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import { pageShown, windowPresses } from "../../../../packages/shell/src/audio/install.ts";
import { AudioPlayer, browserWorld } from "../../../../packages/shell/src/audio/player.ts";
import { readSettings } from "../../../../packages/shell/src/session/save.ts";
import type { Shape } from "../engine.ts";
import type { Sound } from "./index.ts";
import { SAID, SOUND } from "./index.ts";

const settings = (): Settings => readSettings(localStorage, namespaceOf("broadside"));
let mouth: AudioPlayer<Shape> | null = null;

function open(): AudioPlayer<Shape> {
  const audio: GameAudio<Shape> = { sounds: SAID, beds: {}, ...(SOUND.mix === undefined ? {} : { mix: SOUND.mix }), bed: () => null };
  const player = new AudioPlayer<Shape>(audio, browserWorld(), settings());
  pageShown((on) => player.shown(on));
  return player;
}

/** Makes ready on the first press, so that the first honk is not late. Safe to call again. */
export function listen(): void {
  if (mouth !== null) return;
  const player = (mouth = open());
  windowPresses(() => player.unlock());
}

/** Say it, now: `say(honk({ size: 3 }))`. */
export function say(sound: Sound | null): void {
  if (sound === null) return;
  listen();
  mouth!.setSettings(settings());
  mouth!.onCue({ cue: { t: "panel", panel: sound, edge: "start" }, beats: [], at: 0, dur: 0, seq: 0, snap: false, replay: 0 }, [{ sound, from: "event" }], 0);
}

/** The act was skipped: what sounds stops. */
export function hush(): void {
  mouth?.skip();
}
