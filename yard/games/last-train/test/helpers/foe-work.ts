// What a foe shows against what it then does, for the tests of an act's foes (test/foes/): its fight on a train that is
// whole, short, burning or not there, and its move there in a line of short words.

import { expect } from "vitest";
import type { Difficulty, GameState, IntentView } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { FightKey, FoeKey } from "../../content/keys.ts";
import { card, fight } from "../../content/keys.ts";
import type { FoeWork } from "../../mechanics/train/forecast.ts";
import { at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { encOf, endsAsSaid } from "./ahead.ts";
import { edit } from "./train-fixture.ts";

/** The trains each move is read against, by the flatcars loaded: whole, one carriage on flatcar 2, whole with its front and back carriages about to burn up, none. */
const TRAINS = { whole: [1, 2, 3, 4, 5], short: [2], burning: [1, 2, 3, 4, 5], none: [] } as const;
type Train = keyof typeof TRAINS;
export type OnEach = Readonly<Record<Train, string>>;

/** The fight with Braces coupled on those flatcars, 6 Heat, 10 money and nothing in the hand: Daisy at 900 health, so no hit fells her. */
const withTrain = (s: GameState, train: Train): GameState =>
  edit(s, (es, t) => {
    const all = Object.values(es.run.deck).map((c) => c.uid);
    const on = TRAINS[train];
    const cars = all.slice(0, on.length);
    Object.assign(es.enc.piles, { hand: [], exhausted: [...cars], discard: [], unseen: [], window: all.slice(on.length) });
    t.cars = Object.fromEntries(on.map((f, i) => [at(f), cars[i]!]));
    t.order = [...cars];
    t.heat = 6;
    t.alight = train === "burning" ? { [String(cars[0]!)]: 1, [String(cars[4]!)]: 1 } : {};
    es.enc.player.block = 0;
    es.run.hp = 900;
    es.run.gold = 10;
  }, game);

/** A fight as it opens on a deck of Braces, none of which hits anything. */
export const braces = (k: FightKey, difficulty: Difficulty): GameState =>
  fightStart(game, { caseId: fight(k), deck: Array.from({ length: 12 }, () => ({ card: card("brace"), tier: 0 })), hp: 900, maxHp: 900, flatcars: 5, seed: 1, difficulty });

/** One foe's move as the page tells it: what it does to the train, then each hit and the flatcars that took of it ("9 on 1"). */
const told = (w: FoeWork): string =>
  [
    ...(w.boards === null ? [] : [`climbs onto ${w.boards}`]),
    ...(w.takes === null ? [] : [`takes ${w.takes}`]),
    ...(w.lights === null ? [] : [`lights ${w.lights}`]),
    ...(w.rests === null ? [] : [`freezes ${w.rests}`]),
    ...(w.drag === 0 ? [] : [`${w.drag} Drag`]),
    ...(w.turns ? ["turns the train"] : []),
    ...(w.lets === 0 ? [] : [`${w.lets} Heat gone`]),
    ...(w.robs === 0 ? [] : [`${w.robs} money`]),
    ...(w.builds ? ["builds"] : []),
    ...(w.casts.length === 0 ? [] : [`casts ${w.casts.length}`]),
    ...(w.bursts === undefined ? [] : [`bursts for ${w.bursts}`]),
    ...w.hits.map((h) => `${h.amount}${h.cars.length === 0 ? "" : ` on ${h.cars.map((c) => c.flatcar).join(", ")}`}`),
  ].join(", ");

/** What the foe `n`th on the board does on turn `turn` of a fight, each turn before it ended on the same train; "; " between the two moves of one that makes two. `lever`: how that turn is ended (":hb" a Highball). */
export function does(start: GameState, n: number, turn: number, lever = ""): OnEach {
  return Object.fromEntries(
    (Object.keys(TRAINS) as Train[]).map((train) => {
      let s = withTrain(start, train);
      for (let t = 1; t < turn; t++) s = withTrain(endsAsSaid(game, s).state, train);
      return [train, endsAsSaid(game, s, lever).said.acts.filter((a) => a.foe === (encOf(s)!.enemies[n]!.uid as number)).map(told).filter((x) => x !== "").join("; ")];
    }),
  ) as OnEach;
}
export const same = (x: string): OnEach => ({ whole: x, short: x, burning: x, none: x });

/** Holds every number the foes of a fight show, over `turns` turns on each train, to the hit that then lands; one just in moves a turn later. `but`: the foes whose number is counted as they move, by the train. */
export function landsAsShown(start: GameState, turns: number, but: (k: FoeKey, train: string) => boolean = () => false): void {
  for (const train of Object.keys(TRAINS) as Train[]) {
    let s = withTrain(start, train);
    for (let turn = 1; turn <= turns; turn++) {
      const screen = observe(game, s).screen;
      if (screen.view !== "encounter") throw new Error("the fight is over");
      const { said, state } = endsAsSaid(game, s);
      for (const e of screen.enemies) {
        const hits = (i: IntentView | null): number[] => (i?.parts ?? []).flatMap((p) => (p.part === "hit" ? Array.from({ length: p.hits }, () => p.perHit) : []));
        const acts = said.acts.filter((a) => a.foe === (e.uid as number));
        // One that bursts makes no move. A second move in the turn is shown beside the first, with the Strength that one gives in it.
        const shows = [e.justIn || acts[0]?.bursts !== undefined ? [] : hits(e.intent), ...acts.slice(1).map((a) => hits(a.move))];
        const lands = acts.length === 0 ? [[]] : acts.map((a) => a.hits.map((h) => h.amount));
        if (!but(e.enemy as unknown as FoeKey, train)) expect([train, turn, e.name, lands]).toEqual([train, turn, e.name, shows]);
      }
      s = withTrain(state, train);
    }
  }
}
