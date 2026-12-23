// When Pip's wings are heard to give out (wings.ts): from the moment little of its health is left (blows.ts "hurt.low") for as long as
// that is so, in the fight and nowhere else. They are still at once when Pip is healed or the fight is left, and the page's
// own loops take two seconds to go (index.ts `mix`): so a second player of the shell's kind plays it, by the same
// settings and the same rules (nothing before the first press, nothing while the page is hidden).

import type { GameAudio, PageKind, Settings } from "../../../../packages/shell/src/game.ts";
import { pageShown, windowPresses } from "../../../../packages/shell/src/audio/install.ts";
import { AudioPlayer, browserWorld } from "../../../../packages/shell/src/audio/player.ts";
import type { Model, MothObs, Shape } from "../engine.tsx";
import { wornBy } from "../skin/tells.ts";
import { falters } from "../falter.ts";
import { GAIN } from "./mix.ts";
import { FAILING } from "./wings.ts";

/** How long they wait to begin, in ms: "hurt.low" is the first time they give. */
const WAITS_MS = 900;

/** Whether they are: in a fight still being fought, by what the page shows of Pip's health as its blows land. */
export function wingsHeard(page: PageKind, obs: MothObs | null, view: Model["view"]): boolean {
  if (page !== "fight" || obs === null || obs.screen.view !== "encounter") return false;
  const hp = view?.hp ?? obs.run.hp, foes = view?.encounter?.enemies ?? obs.screen.enemies;
  return hp > 0 && foes.length > 0 && wornBy(hp, obs.run.maxHp) === 2;
}

let player: AudioPlayer<Shape> | null = null, begins: ReturnType<typeof setTimeout> | null = null, failing = false;

function open(settings: Settings): AudioPlayer<Shape> {
  const audio: GameAudio<Shape> = { sounds: {}, beds: { wings: FAILING }, mix: { gain: GAIN, crossfadeMs: 80 }, bed: () => null };
  const made = new AudioPlayer<Shape>(audio, browserWorld(), settings);
  pageShown((on) => made.shown(on));
  windowPresses(() => made.unlock());
  return made;
}

/** Whether they do as the page stands: the fight's music and its sea are heard dull for as long, as with the head under water, and the lantern's flame beats close by (index.ts `muffled`, wings.ts). */
export const failsNow = (): boolean => failing;

/** They fail from now on, or do not. A run that never comes to it never has the second player. */
export function fails(on: boolean, settings: Settings | null): void {
  if (settings !== null) player?.setSettings(settings);
  if (on === failing) return;
  failing = on;
  if (typeof AudioContext === "undefined") return;
  if (begins !== null) clearTimeout(begins);
  begins = null;
  if (!on) return player?.setBeds([]);
  if (settings === null) return;
  // Whoever has come this far has pressed something: a browser that asks for a press all the same has the next one.
  if (player === null) (player = open(settings)).unlock();
  begins = setTimeout(() => {
    player?.setBeds(["wings"]);
    falters(performance.now());
  }, WAITS_MS);
}
