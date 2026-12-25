// The player that looks ahead at every turn as `pnpm play:session look` does for a language model (ahead.ts, BRIEF 5.172;
// docs/yard/players/SEARCH.md 2). It finds a few ways to play the turn, plays each on to the fight's end on the same deals of
// all that the page hides, and plays the one that comes out best, up to the first thing that shows something new; then it
// looks again. Between fights the player under it chooses.
//
// A kit file (kit.ts), loaded only where it is asked for (kit-play.ts).

import type { ActionKey, Game, GameState, Observation } from "@yard/core";
import type { Bot, Decision } from "../src/bots.ts";
import type { PublicModel } from "../src/model.ts";
import { findLines, PROGRAM } from "./ahead.ts";
import { coreDoor } from "./doors/core.ts";
import type { FightDoor, Key } from "./fight-door.ts";

/** `hard`: in hard fights and against bosses only. */
export type Where = "all" | "hard";
export const isWhere = (s: string): s is Where => s === "all" || s === "hard";

/** The games whose page tells a foe's moves in their order. In the others only the wiki does. */
export const ORDER_TOLD: ReadonlySet<string> = new Set(["last-train", "delve", "beast"]);

export class Looks implements Bot {
  readonly name = "look";
  private readonly game: Game;
  private readonly door: FightDoor<GameState>;
  private readonly inner: Bot;
  private readonly where: Where;
  /** What is still to be done of the line it chose. */
  private line: Key[] = [];
  private asked = 0;
  constructor(game: Game, id: string, inner: Bot, where: Where) {
    this.game = game;
    this.door = coreDoor(game, id);
    this.inner = inner;
    this.where = where;
  }

  reset(): void {
    this.line = [];
    this.asked = 0;
    this.inner.reset();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    if (obs.screen.view !== "encounter" || (this.where === "hard" && this.game.content.cases[obs.screen.case.id]!.tier === "normal")) {
      this.line = [];
      return this.inner.decide(obs, model);
    }
    if (obs.legal.length === 1) return { key: obs.legal[0]!.key, steps: 0, search: null };
    // The door deals all that the page hides anew, so a sample of it is as good as the fight itself.
    const s = model.sample(0), next = this.line[0];
    if (next === undefined || !(this.door.ends(next) || obs.legal.some((l) => l.key === next))) this.line = [...findLines(this.door, s, { ...PROGRAM, seed: ++this.asked })[0]!.line];
    return { key: this.line.shift()! as ActionKey, steps: 0, search: null };
  }
}
