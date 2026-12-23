// A fight nobody can end is a run thrown away (2026-12-22: three cards with the Unbending Plate against the Crawlers, who
// called more as fast as she felled them, for ever). A small deck that only blocks, whatever stands before it: from the
// turn they have had enough they close in even when she lands (line/ride.ts `hadEnough`), so every fight comes to an end.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, STARTER, fight } from "../content/keys.ts";
import { closesAnyway } from "../mechanics/line/ride.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import type { LineView } from "../mechanics/types.ts";
import { LINE } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, lineIn, mechEvents, read } from "./helpers/fight.ts";
import { observe } from "../../../packages/core/src/index.ts";

const { enough, first, times } = lineTuning(game).closing;

/** Two decks that go through and do little: Block by the Grip, and two Braces beside one trick. All of it stays from turn to turn. */
const WALLS = {
  grip: { deck: ["body_armour", "yank", "pebble"], fixed: [0, 1] },
  brace: { deck: ["brace", "brace", "ollie"], fixed: [] },
} as const;
const PLATED = ["unbending_plate", "toe_caps"];

/** Turns to the end of a fight in which she plays all she can and lands on whoever has the least left, or null where it is still on after `most`. */
function standoff(key: string, wall: keyof typeof WALLS, most: number): number | null {
  const w = WALLS[wall];
  let s: GameState = fightOf(game, fight(key) as string, [...w.deck], { parts: PLATED, fixed: w.fixed, difficulty: "hard", act: FIGHTS[key]!.act });
  let turns = 0;
  while (s.screen.screen === "encounter") {
    if (turns >= most) return null;
    const legal = legalActions(game, s);
    const hp = new Map(read(game, s).enc.enemies.map((e) => [`endTurn:land:${e.uid as number}`, e.hp]));
    const lands = legal.filter((l) => hp.has(l.key)).sort((a, b) => hp.get(a.key)! - hp.get(b.key)!);
    const next = legal.find((l) => l.action.t === "play") ?? lands[0] ?? legal.find((l) => l.action.t !== "endTurn") ?? legal[0]!;
    if (next.action.t === "endTurn") turns++;
    const r = step(game, s, next.action, { events: false });
    if (!r.ok) throw new Error(`${key}: ${next.key} was refused`);
    s = r.state;
  }
  return turns;
}

describe("a standoff", () => {
  for (const wall of Object.keys(WALLS) as (keyof typeof WALLS)[])
    it(`every fight ends for a small deck that only blocks (${wall})`, () => {
      const on = Object.keys(FIGHTS).filter((key) => standoff(key, wall, enough + 20) === null);
      expect(on).toEqual([]);
    });
});

describe("they have had enough", () => {
  const late = (turn: number): GameState =>
    edit(game, fightOf(game, fight("a2-boss") as string, [...STARTER], { hp: 60 }), (es) => {
      es.enc.turn = turn;
      es.enc.player.block = 5000;
      const l = es.enc.mech![LINE] as unknown as { cards: unknown[]; trickPoints: number };
      l.cards = [{ uid: Object.values(es.run.deck)[0]!.uid as number, key: "ollie", tier: 0, points: 3, plain: false, put: { spin: 0, grind: 0, hands: 0, flip: 0 } }];
      l.trickPoints = 3;
    });
  const foeOf = (s: GameState): number => read(game, s).enc.enemies[0]!.uid as number;
  const view = (s: GameState): LineView => (observe(game, s).screen as unknown as { mech: Record<string, LineView> }).mech[LINE]!;
  const closed = (turn: number): number[] => {
    const s = late(turn);
    return mechEvents(endTurn(game, s, `land:${foeOf(s)}`).events).filter((e) => e.ev === "closedIn").map((e) => e.n);
  };

  it("keeps them off with a landing until then, and from then on a landing costs the closing-in hit, doubled each turn", () => {
    expect(closed(enough - 1)).toEqual([]);
    expect([0, 1, 2, 3].map((i) => closed(enough + i))).toEqual([0, 1, 2, 3].map((i) => [first * times ** i]));
  });

  // A run's Last Park, 2026-12-23: Block that doubled each turn met a hit that doubled each turn, for 26 turns.
  it("no Block stops it from then on, however much of it she has: a fight she only rides through ends within a few turns", () => {
    let s = late(enough), turns = 0;
    while (s.screen.screen === "encounter" && turns < 10) {
      const walled = edit(game, s, (es) => {
        es.enc.player.block = 1e9;
        for (const e of es.enc.enemies) e.hp = e.maxHp;
        (es.enc.mech![LINE] as unknown as { grip: number }).grip = 9;
      });
      const before = walled.run.hp;
      s = endTurn(game, walled, "ride").state;
      turns += 1;
      if (s.screen.screen === "encounter") expect(before - s.run.hp).toBeGreaterThanOrEqual(first * times ** (turns - 1));
    }
    expect([s.screen.screen, turns <= Math.ceil(Math.log2(60 / first)) + 1]).toEqual(["over", true]);
  });

  it("is said on the Land button with its number, and over the stage as it begins", () => {
    const s = late(enough + 2);
    const hit = closesAnyway(read(game, s), lineIn(game, s));
    const words = view(s).lands.map((l) => l.words);
    expect(words).toEqual(words.map(() => expect.stringContaining(`They close in for ${hit} all the same, and no Block stops it.`)));
    expect(words.length).toBeGreaterThan(0);
    expect(view(late(enough - 1)).lands[0]!.words).not.toContain("close in");
    const before = late(enough - 1);
    expect(mechEvents(endTurn(game, before, `land:${foeOf(before)}`).events).filter((e) => e.ev === "enough")).toHaveLength(1);
  });
});
