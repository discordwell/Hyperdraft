// The hard fights' own places (mechanics/line/spots-hard.ts): what each more trick of a turn costs her past a number of
// them, where she sees it, and that the screens say it before it is done.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { forecastTurn } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER } from "../content/keys.ts";
import { FIST, NOISE, STARES } from "../mechanics/line/spots-hard.ts";
import { edit, endTurn, inHand, lineIn, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";
import { lineFor, spotFight, trickNow, unhurt, viewOf } from "./helpers/spots.ts";

/** A trick more, played from her hand with all the energy there is. */
const trick = (s: GameState): GameState => {
  const at = plantHand(game, s, ["kickflip"], 9);
  return play(game, at, inHand(game, at, "kickflip")[0]!).state;
};
const tricks = (s: GameState, n: number): GameState => Array.from({ length: n }).reduce((x: GameState) => trick(x), s);
/** The fight on Hard at its first turn, with nobody who does anything, no Block and all the health there is. */
const quiet = (key: string): GameState => edit(game, unhurt(spotFight(key, {}, [...STARTER, "kickflip"])), (es) => {
  es.enc.player.block = 0;
  lineIn(game, es.state).grip = 9;
  for (const e of es.enc.enemies) e.intent!.hesitate = true;
});
const bare = (s: GameState): GameState => edit(game, s, (es) => void (es.enc.player.block = 0));
const lost = (a: GameState, b: GameState): number => a.run.hp - b.run.hp;
const ride = (s: GameState): GameState => endTurn(game, s, "ride").state;
const board = (s: GameState) => viewOf(s).spot.trick!;

describe("The Oathless: the stone hand", () => {
  const S = quiet("a3-oath");
  const open = (s: GameState): GameState => edit(game, s, (es) => void (lineIn(game, es.state).spot.trick!.n = 0));
  /** What the fists take of a ride: all it costs her, less what it does with the hand open. */
  const fistsTake = (s: GameState): number => lost(s, ride(s)) - lost(s, ride(open(s)));

  it("makes a fist of every five tricks, and each hits her as her turn ends", () => {
    for (const [n, fists] of [[1, 0], [4, 0], [5, 1], [9, 1], [10, 2], [15, 3]] as const) {
      const s = bare(tricks(S, n));
      expect([n, fistsTake(s)]).toEqual([n, fists * FIST.hard]);
      expect([n, board(s).chalked]).toEqual([n, [fists * FIST.hard || null]]);
    }
  });

  it("is met by Block, and the ends of her turn say the same before she takes one", () => {
    const s = bare(tricks(S, 10));
    const held = edit(game, s, (es) => void (es.enc.player.block = 500));
    expect(lost(held, ride(held))).toBe(0);
    const told = (x: GameState): number => forecastTurn(read(game, x), { payload: "ride" }).lost;
    expect([told(s), told(open(s))]).toEqual([lost(s, ride(s)), lost(s, ride(s)) - 2 * FIST.hard]);
  });

  it("opens again as her next turn starts, and shuts a finger a trick", () => {
    const at = (s: GameState): number => board(s).things["hand"]!;
    expect([at(S), at(tricks(S, 1)), at(tricks(S, 5)), at(tricks(S, 6)), at(ride(tricks(S, 3)))]).toEqual([0, 0.2, 1, 0.2, 0]);
  });

  it("does nothing to a turn that wins the fight", () => {
    const last = edit(game, tricks(S, 10), (es) => {
      es.enc.player.block = 0;
      es.enc.waves.splice(0);
      for (const e of es.enc.enemies) e.hp = 1;
    });
    const won = endTurn(game, last, `land:${read(game, last).enc.enemies[0]!.uid as number}`).state;
    expect([won.screen.screen, lost(last, won)]).toEqual(["reward", 0]);
  });
});

describe("The Teeming, Grown: what is awake in the pit", () => {
  const S = quiet("a2-road");
  const crawlers = (s: GameState): number => read(game, s).enc.enemies.length;
  const calm = (s: GameState): GameState => edit(game, s, (es) => void (lineIn(game, es.state).spot.trick!.n = 0));

  it("wakes one for every six tricks of a turn: each bites her as the turn ends, and climbs up beside the others", () => {
    for (const [n, up] of [[5, 0], [6, 1], [12, 2]] as const) {
      const s = bare(tricks(S, n));
      expect([n, lost(s, ride(s)) - lost(s, ride(calm(s)))]).toEqual([n, up * NOISE.hard]);
      expect([n, crawlers(ride(s))]).toEqual([n, crawlers(S) + up]);
      expect([n, board(s).chalked]).toEqual([n, [up * NOISE.hard || null]]);
    }
  });

  it("holds no more of them than there is beam, and those who found no place bite all the same", () => {
    const s = bare(tricks(S, 24));
    expect(crawlers(ride(s))).toBe(5);
    expect(lost(s, ride(s)) - lost(s, ride(calm(s)))).toBe(4 * NOISE.hard);
  });

  it("keeps nobody back who was to come: a room cleared with noise brings the next one and those it woke", () => {
    const s = bare(tricks(edit(game, S, (es) => es.enc.enemies.forEach((e) => (e.hp = 1))), 6));
    const all = lineFor(s, 100_000);
    const next = endTurn(game, edit(game, all, (es) => void es.enc.enemies.splice(1)), `land:${read(game, all).enc.enemies[0]!.uid as number}`).state;
    expect(read(game, next).enc.waves.filter((w) => w.came === 0)).toHaveLength(1);
    expect(crawlers(next)).toBe(5);
  });
});

describe("Private View: the mirror under the cloth", () => {
  const S = quiet("a3-private");

  it("costs nothing for ten tricks of a turn, and health for each one after, there and then, whatever her Block", () => {
    const ten = tricks(S, 10);
    expect(lost(S, ten)).toBe(0);
    const held = edit(game, ten, (es) => void (es.enc.player.block = 500));
    expect([lost(held, trick(held)), lost(held, tricks(held, 3))]).toEqual([STARES.hard, 3 * STARES.hard]);
  });

  it("counts down on the thing itself, then up in health, and is covered again as her next turn starts", () => {
    expect([S, tricks(S, 4), tricks(S, 10), tricks(S, 12)].map((s) => board(s).chalked)).toEqual([[10], [6], [0], [-2 * STARES.hard]]);
    const next = ride(tricks(S, 12));
    expect([board(next).chalked, board(next).things["cloth"]]).toEqual([[10], 0]);
    expect(trickNow(next)!.n).toBe(0);
  });
});

describe("whoever comes later in a hard fight of Act 3", () => {
  it("has hit her as he steps in, so a room cleared every turn is no turn without one", () => {
    for (const key of ["a3-oath", "a3-private"]) {
      let s = quiet(key);
      while (read(game, s).enc.waves.some((w) => w.came === 0)) {
        const at = bare(lineFor(unhurt(s), 100_000));
        expect(viewOf(at).nextSwing, key).toBeGreaterThan(0);
        s = endTurn(game, at, `land:${read(game, at).enc.enemies[0]!.uid as number}`).state;
        expect(lost(at, s), key).toBeGreaterThan(0);
      }
    }
  });
});
