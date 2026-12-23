// When Pip's heart (heart.ts) is heard: from the moment little of its health is left (blows.ts "hurt.low") for as long as
// that is so, in the fight and nowhere else. It is gone at once when Pip is healed or the fight is left, and the page's
// own loops take two seconds to go (index.ts `mix`): so a second player of the shell's kind plays it, by the same
// settings and the same rules (nothing before the first press, nothing while the page is hidden).

import type { GameAudio, PageKind, Settings } from "../../../../packages/shell/src/game.ts";
import { pageShown, windowPresses } from "../../../../packages/shell/src/audio/install.ts";
import { AudioPlayer, browserWorld } from "../../../../packages/shell/src/audio/player.ts";
import type { Model, MothObs, Shape } from "../engine.tsx";
import { wornBy } from "../skin/tells.ts";
import { HEART } from "./heart.ts";

/** How long it waits to begin, in ms: the first of these comes a second after the last of "hurt.low". */
const WAITS_MS = 900;

/** Whether it is heard: in a fight still being fought, by what the page shows of Pip's health as its blows land. */
export function heartHeard(page: PageKind, obs: MothObs | null, view: Model["view"]): boolean {
  if (page !== "fight" || obs === null || obs.screen.view !== "encounter") return false;
  const hp = view?.hp ?? obs.run.hp, foes = view?.encounter?.enemies ?? obs.screen.enemies;
  return hp > 0 && foes.length > 0 && wornBy(hp, obs.run.maxHp) === 2;
}

let player: AudioPlayer<Shape> | null = null, begins: ReturnType<typeof setTimeout> | null = null, beating = false;

function open(settings: Settings): AudioPlayer<Shape> {
  const audio: GameAudio<Shape> = { sounds: {}, beds: { heart: HEART }, mix: { crossfadeMs: 80 }, bed: () => null };
  const made = new AudioPlayer<Shape>(audio, browserWorld(), settings);
  pageShown((on) => made.shown(on));
  windowPresses(() => made.unlock());
  return made;
}

/** It beats from now on, or does not. A run that never comes to it never has the second player. */
export function beats(on: boolean, settings: Settings | null): void {
  if (settings !== null) player?.setSettings(settings);
  if (on === beating || typeof AudioContext === "undefined") return;
  beating = on;
  if (begins !== null) clearTimeout(begins);
  begins = null;
  if (!on) return player?.setBeds([]);
  if (settings === null) return;
  // Whoever has come this far has pressed something: a browser that asks for a press all the same has the next one.
  if (player === null) (player = open(settings)).unlock();
  begins = setTimeout(() => player?.setBeds(["heart"]), WAITS_MS);
}
