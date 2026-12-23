// What a thing does to a fight, by taking it away: the same fight from the same deck, health and shuffles with the thing
// and with a blank in its place. This file plans the fights and reads them; bin/acts-fights.ts plays them.

import type { ActsFight, ActsThing } from "../bin/acts-fights.ts";
import type { Board, CaseSeen } from "../bin/pairs-play.ts";
import { give, mean } from "./acts-read.ts";
import { mix } from "./model.ts";

/** Kinds of fight in the measure, in turn: as many plain ones as hard ones and bosses together, as in a run. */
const TIERS = ["normal", "elite", "normal", "boss"] as const;
/** A fight is left after so many turns. */
const TURNS = 30;

/** `n` fights from number `from` on, over the usual decks in turn, each against one of its act's own cases. */
export function boardsOf(usual: readonly { readonly act: number }[], cases: readonly CaseSeen[], n: number, from = 0): Board[] {
  // Decks of each act in turn, so that any stretch of the list holds all acts alike.
  const acts = [...new Set(usual.map((u) => u.act))].sort((x, y) => x - y);
  return Array.from({ length: n }, (_, k) => {
    const i = from + k;
    const act = acts[i % acts.length]!;
    const decks = usual.flatMap((u, base) => (u.act === act ? [base] : []));
    const round = Math.floor(i / acts.length);
    const tier = TIERS[round % TIERS.length]!;
    const here = cases.filter((c) => c.act === act && c.tier === tier);
    const pool = here.length > 0 ? here : cases.filter((c) => c.act === act);
    return { case: pool[mix(i, 0x5ac7) % pool.length]!.id, act, base: decks[round % decks.length]!, seed: mix(i, 0x1d3f), health: 1, long: 1, turns: TURNS };
  });
}

export type Gain = {
  readonly fights: number;
  /** Fewer turns, fewer moves of the foes and less health lost with the thing, a fight, each with half its interval. */
  readonly turns: { readonly mean: number; readonly give: number };
  readonly foes: { readonly mean: number; readonly give: number };
  readonly lost: { readonly mean: number; readonly give: number };
  /** Fights lost with it and with the blank. */
  readonly died: readonly [number, number];
  /** The blank's own fights: turns and foes' moves. */
  readonly plain: { readonly turns: number; readonly foes: number };
};

/** The two arms read in pairs. Turns and moves are read of the pairs both won: a fight lost early is short for another reason. */
export function gainOf(pairs: readonly { readonly thing: ActsFight; readonly blank: ActsFight }[]): Gain {
  const ok = pairs.filter((p) => p.thing.end !== "bad" && p.blank.end !== "bad");
  const both = ok.filter((p) => p.thing.end === "won" && p.blank.end === "won");
  const of = (ps: typeof ok, f: (x: ActsFight) => number) => {
    const d = ps.map((p) => f(p.blank) - f(p.thing));
    return { mean: mean(d), give: give(d) };
  };
  return {
    fights: ok.length, turns: of(both, (x) => x.turns), foes: of(both, (x) => x.foes.did), lost: of(ok, (x) => x.lost),
    died: [ok.filter((p) => p.thing.end !== "won").length, ok.filter((p) => p.blank.end !== "won").length],
    plain: { turns: mean(both.map((p) => p.blank.turns)), foes: mean(both.map((p) => p.blank.foes.did)) },
  };
}

/** The lower end of what a thing is worth by the foes' moves it keeps from coming: what a list is ordered by. */
export const sure = (g: Gain): number => (g.fights < 2 || Number.isNaN(g.foes.give) ? -Infinity : g.foes.mean - g.foes.give / 2);

export type Told = { readonly thing: ActsThing; readonly gain: Gain };
