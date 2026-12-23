// The bold road (`--route bold`): any player of the sim on a map, that goes for the hard fights and the treasures while
// it is well, and makes its cards better at a rest unless it is badly hurt. It reads no numbers: how well is well enough
// is said by the name, `bold:0.6,0.5` (in at a hard fight with 60 in 100 of its health or more; a rest under 50).
//
// Why it is here (Hard, 2026-12-23, one build, the same starts): the player by its own way won 20 of 30 runs, took one
// hard fight a run and rested two times for each time it made a card better. A person who plays that game well does the
// opposite. By this road the same player took five hard fights a run and won 15 of its first 16, where its own way won 10
// of the same 16, and each boss cost it half as much. A way that takes no hard fight is no way to say how hard a game is
// for a bold person. On a game whose hard fights are dear and pay little it is the wrong way, so it is asked for by name
// and a reading plays it beside the player's own.
//
// The rule: every way on is worth what it passes, as far as the act's end, and the player under it chooses among the
// best. A hard fight and a treasure are worth 3 and a hard fight met too hurt costs 4; the rest are worth little. A hard
// fight is taken to cost 30 in 100 of health and a plain one 12; a rest gives 30 back. A kit file: it runs in older builds.

import type { Game, Observation } from "@yard/core";
import type { Bot, Decision } from "./bots.ts";
import type { PublicModel } from "./model.ts";
import type { Walk, Way } from "./route-chain.ts";
import { mapWalk } from "./route-chain.ts";

/** Shares of full health: at least `enter` on the way into a hard fight, a rest rather than better cards under `rest`. */
export type Bold = { readonly enter: number; readonly rest: number };
export const BOLD: Bold = { enter: 0.6, rest: 0.5 };

/** What `--route` names, or null where it names no bold road. */
export function boldOf(name: string): Bold | null {
  if (name === "bold") return BOLD;
  const [, enter, rest] = /^bold:(0?\.\d+|0|1),(0?\.\d+|0|1)$/.exec(name) ?? [];
  return enter === undefined || rest === undefined ? null : { enter: Number(enter), rest: Number(rest) };
}

const COSTS = { hard: 0.3, plain: 0.12, rest: 0.3 };

/** A shop is worth the way with the price of two common cards in hand, in the game's own money: a game may count in coins or in buttons. */
const TWO_CARDS = 2;

/** The keys of the ways a bold player leaves open here; null where there is nothing to choose or no map. */
export function boldWays(game: Game, obs: Observation, bold: Bold): readonly string[] | null {
  if (obs.screen.view !== "board" || obs.run.map === undefined) return null;
  const walk = mapWalk(game, obs);
  if (walk === null || walk.t !== "choose") return null;
  const legal = new Set<string>(obs.legal.map((l) => l.key));
  const ways = walk.ways.filter((w) => legal.has(w.key));
  if (ways.length < 2) return null;
  const seen = new Map<string, number>();
  const from = (w: Walk, hp: number): number => {
    if (w.t === "boss") return 0;
    const at = `${w.id}|${hp.toFixed(2)}`;
    let v = seen.get(at);
    if (v === undefined) seen.set(at, (v = w.t === "choose" ? Math.max(0, ...w.ways.map((x) => by(x, hp))) : w.of.reduce((n, x) => n + x.p * from(x.walk, hp), 0)));
    return v;
  };
  const by = ({ step, then }: Way, hp: number): number => {
    const on = (worth: number, left: number): number => worth - (left <= 0.05 ? 5 : 0) + from(then, Math.min(1, left));
    switch (step.t) {
      case "fight":
        return step.fight.tier === "elite" ? on(hp >= bold.enter ? 3 : -4, hp - COSTS.hard) : on(0.2, hp - COSTS.plain);
      case "prize":
        return on(step.pays.relics > 0 ? 3 : 0.6, hp);
      case "rest":
        return on(hp < bold.rest ? 1 : 0, hp + COSTS.rest);
      case "study":
        return on(hp < bold.rest ? 0 : 1.2, hp);
      case "fence":
        return on(obs.run.gold >= TWO_CARDS * game.content.economy.cardPrice.common ? 1 : 0.3, hp);
      case "event":
        return on(0.6, hp);
      case "pass":
        return on(0, hp);
    }
  };
  const worth = ways.map((w) => by(w, obs.run.hp / obs.run.maxHp));
  const best = Math.max(...worth);
  return ways.filter((_, i) => worth[i]! > best - 1e-9).map((w) => w.key);
}

/** `inner`, its ways over the map a bold player's. */
export class BoldRoad implements Bot {
  readonly name: string;
  readonly inner: Bot;
  private readonly game: Game;
  private readonly bold: Bold;
  constructor(game: Game, inner: Bot, bold: Bold = BOLD) {
    this.game = game;
    this.inner = inner;
    this.bold = bold;
    this.name = `${inner.name}, bold road`;
  }

  reset(): void {
    this.inner.reset();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const open = boldWays(this.game, obs, this.bold);
    if (open === null) return this.inner.decide(obs, model);
    const walk = new Set((mapWalk(this.game, obs) as Extract<Walk, { readonly t: "choose" }>).ways.map((w) => w.key));
    return this.inner.decide({ ...obs, legal: obs.legal.filter((l) => !walk.has(l.key) || open.includes(l.key)) }, model);
  }
}
