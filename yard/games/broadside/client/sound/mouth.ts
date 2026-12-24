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
import { SAID, SOUND, hit, honk, hurt, turn, way } from "./index.ts";

const settings = (): Settings => readSettings(localStorage, namespaceOf("broadside"));
let mouth: AudioPlayer<Shape> | null = null;

function open(): AudioPlayer<Shape> {
  const audio: GameAudio<Shape> = { sounds: SAID, beds: {}, ...(SOUND.mix === undefined ? {} : { mix: SOUND.mix }), bed: () => null };
  const player = new AudioPlayer<Shape>(audio, browserWorld(), settings());
  pageShown((on) => player.shown(on));
  return player;
}

/** Made as the page loads, so that the first press makes every sound ready and the first honk is not late. */
if (typeof window !== "undefined") {
  const player = (mouth = open());
  windowPresses(() => player.unlock());
  // Undo is the shell's own, and lands no event: its button is the only place that knows.
  window.addEventListener("click", (e) => {
    if (e.target instanceof Element && e.target.closest('[data-control="undo"]') !== null) say("undo");
  });
}

/** Say it, now: `say(honk({ size: 3, both: true }))`, `say(honk({ who: foe.kind }))`. */
export function say(sound: Sound | null): void {
  if (sound === null || mouth === null) return;
  mouth.setSettings(settings());
  mouth.onCue({ cue: { t: "panel", panel: sound, edge: "start" }, beats: [], at: 0, dur: 0, seq: 0, snap: false, replay: 0 }, [{ sound, from: "event" }], 0);
}

/** The act was skipped: what sounds stops. */
export function hush(): void {
  clearTimeout(falling);
  mouth?.skip();
}

let falling: ReturnType<typeof setTimeout> | undefined;

/** What the board calls its moments (`Options.sound` of board/fight.d.ts), said. A name it does not know is silent. */
export function sound(name: string, what: Readonly<Record<string, unknown>> = {}): void {
  const n = Number(what["n"] ?? 0);
  switch (name) {
    case "honk":
      return say(honk({ size: Number(what["size"] ?? 1), both: what["both"] === true, ...(what["me"] === true ? {} : { who: String(what["kind"]) }) }));
    case "drive":
      say(turn(Number(what["turn"] ?? 0)));
      return say(way(Number(what["len"] ?? 0)));
    case "hit":
      return say(hit(n));
    case "hurt":
      // A bad one takes the bumper with it.
      if (n >= 20) falling = setTimeout(() => say("bumper.falls"), 480);
      return say(hurt(n));
    case "clang":
      return say("bumper.holds");
    case "crash":
      return say(Number(what["power"] ?? 1) < 1 ? "cone" : "crash");
    case "die":
      return say("wreck");
    default:
      return say(NAMED[name] ?? null);
  }
}
/** `load` is not here: the step that loads a card says it, with the note its side has got to (`SOUND.event`). */
const NAMED: Readonly<Record<string, Sound>> = { pick: "card", tick: "signal", wheel: "wheel", no: "no", hook: "tow", spin: "turn.hard", stamp: "stamp", "stamp.fail": "stamp.fail", drop: "cone", scrape: "scrape", brakes: "brakes", burn: "flare", undo: "undo", press: "press" };
