// A choice turned round (`--turned HOW`): any player, but where a choice whose name begins with these words is open it is
// made the other way. The same starts played as the player would and turned round say whether what it always does is right,
// or only what it always does. The names are those a row of `--acts` gives the choices between fights (acts.ts `choiceName`).
//
// A kit file (kit.ts).

import type { Game, GameState, Observation } from "@yard/core";
import type { Bot, Decision } from "../src/bots.ts";
import type { PublicModel } from "../src/model.ts";
import { mix } from "../src/model.ts";
import { choiceName } from "./acts.ts";

const HOW = ["never", "always", "last", "any"] as const;
type Turn = { readonly how: (typeof HOW)[number]; readonly what: string };

/** "never X", "always X" (the first X there is), "last X" and "any X" (of those that begin so, where two or more are open), "; " between them; or what is wrong with them. */
export function turnsOf(words: string): readonly Turn[] | string {
  const out: Turn[] = [];
  for (const w of words.split(";").map((x) => x.trim())) {
    const [, how, what] = /^(\w+) (.+)$/.exec(w) ?? [];
    if (!HOW.includes(how as never)) return `--turned takes ${HOW.join(", ")} and the beginning of a choice's name, not "${w}"`;
    out.push({ how: how as Turn["how"], what: what! });
  }
  return out;
}

export class Turned implements Bot {
  readonly name: string;
  private readonly game: Game;
  private readonly inner: Bot;
  private readonly turns: readonly Turn[];

  constructor(game: Game, inner: Bot, turns: readonly Turn[]) {
    this.game = game;
    this.inner = inner;
    this.turns = turns;
    this.name = `${inner.name}, turned`;
  }

  reset(): void {
    this.inner.reset();
  }

  sees(state: GameState): void {
    (this.inner as { sees?(s: GameState): void }).sees?.(state);
  }

  decide(obs: Observation, model: PublicModel): Decision {
    if (obs.screen.view === "encounter" || obs.legal.length < 2) return this.inner.decide(obs, model);
    let legal = obs.legal;
    for (const { how, what } of this.turns) {
      const its = legal.filter((l) => choiceName(this.game, obs, l.action).startsWith(what));
      if (its.length === 0) continue;
      if (how === "never") {
        const others = legal.filter((l) => !its.includes(l));
        if (others.length > 0) legal = others;
      } else if (how === "always") legal = its;
      else if (its.length > 1) return { key: (how === "last" ? its.at(-1)! : its[mix(model.key, 0x7a3) % its.length]!).key, steps: 0, search: null };
    }
    if (legal === obs.legal) return this.inner.decide(obs, model);
    const said = legal.length === 1 ? null : this.inner.decide({ ...obs, legal }, model);
    // A player that reads the choice elsewhere than in the list is turned round all the same.
    return said !== null && legal.some((l) => l.key === said.key) ? said : { key: legal[0]!.key, steps: 0, search: null };
  }
}
