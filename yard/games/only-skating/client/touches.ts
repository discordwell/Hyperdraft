// What is heard on a page outside a fight that no step of the run tells and no hand is on: her wheels and her tricks on
// the title, her riding out of it, a coin that comes home. The moment that shows it asks for it (`heardNow`), and
// audio.ts `touch` gives it on to the player.

import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import type { SoundAsk, Touched } from "../../../packages/shell/src/game.ts";
import { trickAsks } from "./heard.ts";
import { trickFor } from "./skin/plays.ts";

const ON: Touched = { kind: "control", id: "heard" };
let asked: SoundAsk | null = null;

/** Asks for sounds now, each `after` its ms at Normal. `pace`: what those are multiplied by (pace.ts `paceOf`). */
export function heardNow(asks: readonly SoundAsk[], pace = 1): void {
  for (const a of asks) {
    asked = { ...a, after: (a.after ?? 0) * pace };
    sayTouch("back", ON);
  }
  asked = null;
}

/** The sound a moment asked for, or null for a touch of the player's own hand. */
export const askedOf = (on: Touched): SoundAsk | null => (on.id === ON.id ? asked : null);

/** She answers the press on START by pushing off, so the press that then begins the run has no sound of its own. */
let answered = false;
export const pressAnswered = (): boolean => {
  const was = answered;
  answered = false;
  return was;
};

/** On the title she is heard as in a fight, and well under it. */
const FAR = -7;

/** She begins a trick on the title, by its card's name; she rides out of it; or she is down again (null), and her wheels go on. */
export function rides(what: string | null, pace = 1): void {
  if (what === "out") {
    answered = true;
    return heardNow([{ sound: "board.push" }, { sound: "board.roll", after: 120, gain: 5 }], pace);
  }
  if (what === null) return heardNow([{ sound: "board.roll", after: 420, gain: FAR }]);
  const trick = trickFor(what);
  heardNow(trickAsks(trick, trick.ms, 0).map((a) => ({ ...a, gain: (a.gain ?? 0) + FAR })));
}
