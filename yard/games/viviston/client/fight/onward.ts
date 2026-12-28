// Her own press on End the turn runs straight on through the turns in which she can only wait (`fight/holds.ts`), until one comes that asks something of her. Any press or touch meanwhile stops it at the turn that comes next (asked for so, 2026-12-24).

import { book } from "../../content/game.ts";
import type { Door } from "../../fight/door.ts";
import { asks } from "../../fight/holds.ts";
import type { State } from "../../fight/types.ts";
import type { Fought } from "../engine.ts";
import type { Fight } from "./seam.ts";
import { leads } from "./teach.ts";

/** The turn that is run through stands for so long, ms: one sees that it was one. */
export const STANDS = 260;

export class Onward {
  /** Acts whose turn has been asked about: one that Undo brings back is not run through after all. */
  #asked = new WeakSet<Fought>();
  #plays: Fought | null = null;
  #touched = false;
  touch(): void { this.#touched = true; }
  /** An act begins to play. What was touched before it was the press that did it. */
  plays(step: Fought | null): void {
    if (step === this.#plays) return;
    this.#plays = step;
    this.#touched = step !== null && this.#asked.has(step);
  }
  /** Whether End is pressed for her again now that the act has played and `fight` stands. */
  goes(fight: Fight | null): boolean {
    const step = this.#plays;
    if (step === null || step.key !== "end" || this.#touched || fight === null || leads()) return false;
    this.#asked.add(step);
    return asks((book.door as Door).known, fight as unknown as State) === null;
  }
}
