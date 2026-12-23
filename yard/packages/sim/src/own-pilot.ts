// A player a game wrote for itself: `--player own:NAME` is NAME in the `PILOTS` of the build's games/<id>/players/run.ts,
// one that answers for the fights and one for the road between them.
//
// A kit file (kit.ts).

import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import * as core from "@yard/core";
import type { Action, Game, GameState, Observation } from "@yard/core";
import type { Bot, Decision } from "../src/bots.ts";

type Answer = (g: Game, s: GameState, o: Observation, roll: (below: number) => number) => Action | string;
type Pilot = { readonly fight: Answer; readonly road: Answer };

/** Why the build has no such player, or how to make one. */
export async function ownPilot(yard: string, game: string, name: string): Promise<string | (() => Pilot)> {
  const file = join(yard, "games", game, "players/run.ts");
  if (!existsSync(file)) return `the build has no player of ${game}'s own (games/${game}/players/run.ts)`;
  const { PILOTS } = (await import(pathToFileURL(file).href)) as { readonly PILOTS?: Readonly<Record<string, () => Pilot>> };
  const make = PILOTS?.[name];
  return make ?? `${game}'s own players are ${Object.keys(PILOTS ?? {}).join(", ") || "none"}: not ${name}`;
}

/** It thinks on the state itself, as its own runner has it do, so it is shown the state before it decides. */
export class OwnPilotBot implements Bot {
  readonly name: string;
  private readonly game: Game;
  private readonly make: () => Pilot;
  private pilot: Pilot;
  private state: GameState | null = null;
  private roll: (below: number) => number = () => 0;

  constructor(game: Game, name: string, make: () => Pilot) {
    this.game = game;
    this.name = `own:${name}`;
    this.make = make;
    this.pilot = make();
  }

  reset(): void {
    this.pilot = this.make();
    this.state = null;
  }

  sees(state: GameState): void {
    if (this.state === null) this.roll = dice(state.run.seed * 7919);
    this.state = state;
  }

  decide(obs: Observation): Decision {
    const s = this.state!;
    const answer = (s.screen.screen === "encounter" ? this.pilot.fight : this.pilot.road)(this.game, s, obs, this.roll);
    return { key: (typeof answer === "string" ? answer : core.actionKey(answer)) as Decision["key"], steps: 0, search: null };
  }
}

/** The dice such a runner throws for its players (2026-12-23), so that a run here is the run there. */
function dice(seed: number): (below: number) => number {
  let a = seed >>> 0;
  return (below) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) % below;
  };
}
