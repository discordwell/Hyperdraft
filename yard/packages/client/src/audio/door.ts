// The door between the pictures and the sound (docs/yard/four-dollars/polish.md, "What the sounds must tell"): a picture
// says by name what has just happened in it, on the frame it happens, and never how that sounds. What an event of the game
// makes is in the cue table (cues.ts); this is for what only the picture knows the moment of, so that a picture somebody
// moves takes its sound with it. It costs a page without sound nothing, and a name with no sound is silent.

import type { CardSymbol } from "@yard/core";
import { isBack } from "../shared/app/pace.ts";

/**
 * What a picture tells.
 * The hand: `over` something is here, `press` it went in, `lift` a card is in his hand, `carry` it moves through the air,
 * `aim` it has him, `back` it is home and nothing is spent, `clip` and `unclip` a card into and out of the clip, `turnEnd`.
 * The case: `away` a symbol leaves its card, `home` it goes into its ring (`sym` and `ring` with both).
 * The pages: `open` and `close` a sheet comes and goes, `book` and `bookShut` the notebook, `leaf` a day is gone, `pin` a
 * lead has come, `turn` a page, `flip` a card turned over, `fly` it is yours, `taken` the deck has it, `coin` one coin, `stamp` it is settled, `step`
 * a foot on the street, `place` another place opens, `painting` one picture laid over the last, `act` the act's card.
 * On his leaf: `heal` his heart has it.
 * The case's own file, once he has taken what it gives: `fileShuts` it falls shut, `fileGoes` it goes off the table.
 * A day off: `laid` a thing of what it offers is laid out, `lampOff` the lamp on his desk goes out at the end of it.
 * The way into a case: `tread` a foot of his on its floor, `file` its file is laid on the table.
 * From outside: `bell` the telephone rings twice, `knock` somebody at the door, `door` it opens, `shop` the bell over the
 * pawnbroker's, `flash` a press camera, `bulb` it comes on, `key` a typed letter, `paperDown` the newspaper.
 */
export type DoorName =
  | "over" | "press" | "lift" | "carry" | "aim" | "back" | "clip" | "unclip" | "turnEnd"
  | "away" | "home"
  | "open" | "close" | "book" | "bookShut" | "leaf" | "pin" | "turn" | "flip" | "fly" | "taken" | "coin" | "stamp" | "step" | "place" | "painting" | "act"
  | "heal"
  | "fileShuts" | "fileGoes"
  | "laid" | "lampOff"
  | "tread" | "file"
  | "bell" | "knock" | "door" | "shop" | "flash" | "bulb" | "key" | "paperDown";

export type Floor = "stone" | "wood";

export type Told = {
  /** How far ahead of now it falls, in ms of the player's own clock: for a picture that knows a landing as the flight begins. */
  readonly inMs?: number;
  /** Which of its row it is, from 0: a row climbs a step with each. */
  readonly nth?: number;
  /** A symbol, for `away` and `home`, and the ring it goes into. */
  readonly sym?: CardSymbol;
  readonly ring?: number;
  /** What he stands on, for a `tread`: known where the sound is made (install.ts). */
  readonly floor?: Floor;
  /** How much less than his step on this floor it is heard, in dB: a `tread` on the other side of a door. */
  readonly less?: number;
};

let ear: ((name: DoorName, told: Told) => void) | null = null;

export function sound(name: DoorName, told: Told = {}): void {
  if (!isBack()) ear?.(name, told);
}

/** The page's sound, once (install.ts); a test's own ear. */
export function listen(fn: ((name: DoorName, told: Told) => void) | null): void {
  ear = fn;
}
