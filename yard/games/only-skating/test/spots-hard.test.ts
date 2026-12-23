// The hard fights' own places (mechanics/line/spots-hard.ts): what a line and a turn that go on for long cost her, where she
// sees it, and that the screens say it before it is done.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { forecastTurn } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER } from "../content/keys.ts";
import { landingOf } from "../mechanics/line/landing.ts";
import { EACH, FIST, NOISE, STARES } from "../mechanics/line/spots-hard.ts";
import { edit, endTurn, inHand, lineIn, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";
import { lineFor, spotFight, unhurt, viewOf } from "./helpers/spots.ts";

const trick = (s: GameState): GameState => {
  const at = plantHand(game, s, ["kickflip"], 9);
  return play(game, at, inHand(game, at, "kickflip")[0]!).state;
};
/** The turn with so many tricks played in it, the last from her hand. */
const tricks = (s: GameState, n: number): GameState => trick(edit(game, s, (es) => void (lineIn(game, es.state).tricksThisTurn = n - 1)));
/** So many tricks on her bar, the last played from her hand. */
const onBar = (s: GameState, n: number): GameState => trick(edit(game, s, (es) => void (lineIn(game, es.state).bar = { spin: 0, grind: 0, hands: 0, flip: n - 1 })));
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

  it("makes a fist of every five tricks on her bar, and each hits her as her turn ends", () => {
    for (const [n, fists] of [[1, 0], [4, 0], [5, 1], [9, 1], [10, 2], [17, 3]] as const) {
      const s = bare(onBar(S, n));
      expect([n, fistsTake(s)]).toEqual([n, fists * FIST.hard]);
      expect([n, board(s).chalked]).toEqual([n, [fists * FIST.hard || null]]);
    }
  });

  it("is met by Block, but for the second of a turn, and the ends of her turn say the same before she takes one", () => {
    const s = bare(onBar(S, 10));
    for (const [n, through] of [[5, 0], [9, 0], [10, 1], [15, 1], [60, 1]] as const) {
      const held = edit(game, onBar(S, n), (es) => void (es.enc.player.block = 500));
      expect([n, lost(held, ride(held))]).toEqual([n, through * FIST.hard]);
      expect([n, viewOf(held).ride.takes]).toEqual([n, through * FIST.hard]);
    }
    const told = (x: GameState): number => forecastTurn(read(game, x), { payload: "ride" }).lost;
    expect([told(s), told(open(s))]).toEqual([lost(s, ride(s)), lost(s, ride(s)) - 2 * FIST.hard]);
  });

  it("shuts a finger a trick, and comes down for a landing as for a ride, which clears the bar first", () => {
    const at = (s: GameState): number => board(s).things["hand"]!;
    expect([at(S), at(onBar(S, 1)), at(onBar(S, 5)), at(onBar(S, 6))]).toEqual([0, 0.2, 1, 0.2]);
    const s = bare(onBar(S, 10));
    const land = (x: GameState): GameState => endTurn(game, x, `land:${read(game, x).enc.enemies[0]!.uid as number}`).state;
    expect(lost(s, land(s)) - lost(s, land(open(s)))).toBe(2 * FIST.hard);
    expect(at(land(s))).toBeLessThan(1);
  });

  it("does nothing to a turn that wins the fight", () => {
    const last = edit(game, onBar(S, 10), (es) => {
      es.enc.player.block = 0;
      es.enc.waves.splice(0);
      for (const e of es.enc.enemies) e.hp = 1;
    });
    const won = endTurn(game, last, `land:${read(game, last).enc.enemies[0]!.uid as number}`).state;
    expect([won.screen.screen, lost(last, won)]).toEqual(["reward", 0]);
  });
});

describe("The Oathless: four knights, one after another", () => {
  const up = (s: GameState) => read(game, s).enc.enemies[0]!;
  const block = (s: GameState, n: number): GameState => edit(game, s, (es) => void (es.enc.player.block = n));
  const fells = (s: GameState, n = 0): GameState => {
    const at = block(lineFor(unhurt(s), 100_000), n);
    return endTurn(game, at, `land:${up(at).uid as number}`).state;
  };

  it("the second hits her as he steps in, and the sign says for how much", () => {
    const at = block(lineFor(quiet("a3-oath"), 100_000), 0);
    expect(viewOf(at).nextSwing).toBeGreaterThan(0);
    expect(lost(at, fells(at))).toBe(viewOf(at).nextSwing);
  });

  it("the third steps in behind his sword: no landing reaches him until he has struck, and nobody closes in on her for that turn", () => {
    const second = fells(quiet("a3-oath"));
    expect([viewOf(second).nextSwing, viewOf(second).nextSays]).toEqual([0, expect.stringContaining("no landing reaches him until he has struck")]);
    const third = lineFor(unhurt(fells(second)), 100_000);
    expect(viewOf(third).lands).toEqual([]);
    const struck = ride(block(third, 500));
    expect(lost(third, ride(block(third, 0)))).toBe(viewOf(third).nextHits ?? 32);
    expect(lost(block(third, 500), struck)).toBe(0);
    expect(viewOf(lineFor(struck, 50)).lands.map((l) => l.foe)).toEqual([up(struck).uid as number]);
  });

  it("the last takes the Block she has left, and wears it", () => {
    const third = fells(fells(quiet("a3-oath")));
    const last = fells(ride(block(third, 500)), 40);
    expect(read(game, last).enc.waves.every((w) => w.came > 0)).toBe(true);
    expect(up(last).block).toBe(40);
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
    const s = bare(tricks(S, 6));
    const all = lineFor(s, 100_000);
    const next = endTurn(game, edit(game, all, (es) => void es.enc.enemies.splice(1)), `land:${read(game, all).enc.enemies[0]!.uid as number}`).state;
    expect(read(game, next).enc.waves.filter((w) => w.came === 0)).toHaveLength(1);
    expect(crawlers(next)).toBe(5);
  });
});

describe("Private View: the mirror under the cloth", () => {
  const S = quiet("a3-private");
  const him = (s: GameState): number => read(game, s).enc.enemies[0]!.uid as number;
  const times = (s: GameState): number => landingOf(read(game, s), lineIn(game, s), him(s)).times;
  /** Lines from the smallest up to one past twice ×10. */
  const lines = [0, 1, 4, 8, 14].map((n) => bare(trick(edit(game, S, (es) => void (lineIn(game, es.state).bar = { spin: n, grind: n, hands: n, flip: n })))));

  it("throws a landing back at her for each whole ×10 its line has, whatever her Block, and says so on the button", () => {
    expect(times(lines[0]!)).toBeLessThan(EACH);
    expect(times(lines.at(-1)!)).toBeGreaterThan(2 * EACH);
    for (const s of lines) {
      const back = Math.floor(times(s) / EACH) * STARES.hard;
      const held = edit(game, s, (es) => void (es.enc.player.block = 500));
      expect([times(s), lost(held, endTurn(game, held, `land:${him(held)}`).state)]).toEqual([times(s), back]);
      expect([times(s), board(s).chalked]).toEqual([times(s), [back || null]]);
      expect(viewOf(held).lands.find((l) => l.foe === him(held))!.words.includes(`you lose ${back} health`)).toBe(back > 0);
    }
  });

  it("costs nothing to ride past, nor for the landing that wins the fight", () => {
    const s = edit(game, lines.at(-1)!, (es) => void (es.enc.player.block = 500));
    expect(lost(s, ride(s))).toBe(0);
    const last = edit(game, s, (es) => {
      es.enc.waves.splice(0);
      es.enc.enemies.splice(1);
      es.enc.enemies[0]!.hp = 1;
    });
    const won = endTurn(game, last, `land:${him(last)}`).state;
    expect([won.screen.screen, lost(last, won)]).toEqual(["reward", 0]);
  });

  it("has its cloth off from the first of them on", () => {
    const off = (s: GameState): number => board(s).things["cloth"]!;
    expect(off(lines[0]!)).toBeLessThan(1);
    expect(off(lines.at(-1)!)).toBe(1);
  });
});

describe("whoever comes later in a hard fight of Act 3", () => {
  it("has hit her as he steps in, so a room cleared every turn is no turn without one", () => {
    for (const key of ["a3-private"]) {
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
