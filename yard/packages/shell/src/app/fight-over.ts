// The end of a fight, on the fight's own page (docs/yard/shell/ends.md; HOW.md section 6: "The end of a run is seen where it
// happens"). With the blow that decides it what lay on the table leaves (theme/css.ts `data-decided`); where the run is over
// with it, a few large words say so there (app/Decided.tsx), and the page goes once they can have been read. The replay says
// when that blow lands and asks whether the page may go (stage/timeline.ts); the store keeps one of these.
// Regression (the players' films of eleven games, 2026-12-27; BRIEF 5.228): each game had this to do by itself, and in five
// the hand and END TURN stood for four to six seconds under the last blow, and the word that the run was won came after a story.

import type { Clock, Decided, Speed } from "../game.ts";

/** How a run ended, where the game does not say (`GameWords.over`): a frame's page never saw its last step, so it says only that it is over. */
export const OVER = { won: "You won.", lost: "You lost.", over: "The run is over." } as const;

/**
 * In ms of the page's clock: how long after the last who goes down the words come up, and how long they stand before the page
 * goes. A run ends once, so at Instant too there is time to read how.
 */
const TIMES: Readonly<Record<Speed, { readonly after: number; readonly stands: number }>> = { normal: { after: 900, stands: 2400 }, fast: { after: 450, stands: 1600 }, instant: { after: 0, stands: 1200 } };
/** How long they stand at the least where the player presses to go on. */
export const LEAST_MS = 900;

/** What a step ends: the fight, in what way, and the words of a run that is over with it, or null. */
export type FightEnd = { readonly how: Decided["how"]; readonly says: string | null };

export class FightOver {
  /** The fight whose page stands though it is over. `blow`: the one that decides it has landed; `said`: since when its words stand; `pressed`: he has pressed to go on since. */
  private now: (FightEnd & { blow: boolean; said: number | null; pressed: boolean }) | null = null;
  private readonly clock: Clock;
  private readonly speed: () => Speed;
  private readonly changed: () => void;

  constructor(clock: Clock, speed: () => Speed, changed: () => void) {
    this.clock = clock;
    this.speed = speed;
    this.changed = changed;
  }

  /** A step's replay begins, which ends this; null for one that ends no fight, and as the page goes. */
  begins(end: FightEnd | null): void {
    this.now = end === null ? null : { ...end, blow: false, said: null, pressed: false };
  }

  /** Whether the step that plays ends a fight. */
  get ends(): boolean {
    return this.now !== null;
  }

  /** What the page shows of it: nothing before the blow. */
  seen(): Decided | null {
    const { now } = this;
    return now === null || !now.blow ? null : { how: now.how, ...(now.said === null || now.says === null ? {} : { says: now.says }) };
  }

  /** The replay has come to the blow that decides it, or to the fall of the last who goes down (ReplayerDeps.decided). */
  told(what: "blow" | "fall"): void {
    const { now, clock } = this;
    if (now === null) return;
    if (what === "blow") {
      now.blow = true;
      return this.changed();
    }
    if (now.says === null) return;
    const fell = clock.now(), { after } = TIMES[this.speed()];
    clock.loop(() => {
      if (this.now !== now || now.said !== null) return false;
      if (clock.now() - fell < after) return true;
      this.say(now);
      return false;
    });
  }

  /** Whether the page may go (ReplayerDeps.leaves): with words, once they can have been read. A held clock waits for nothing. */
  leaves(): boolean {
    const { now, clock } = this;
    if (now === null || now.says === null || clock.frozen()) return true;
    if (now.said === null) this.say(now);
    return clock.now() - now.said! >= (now.pressed ? LEAST_MS : TIMES[this.speed()].stands);
  }

  /** The player presses to go on: whether the words stand, and it goes on from them. */
  goesOn(): boolean {
    if (this.now === null || this.now.said === null) return false;
    return (this.now.pressed = true);
  }

  private say(now: { said: number | null }): void {
    now.said = this.clock.now();
    this.changed();
  }
}
