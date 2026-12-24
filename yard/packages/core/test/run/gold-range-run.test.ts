// A fight's gold as a range (LN540) moves no other roll of a run: the whole engine, no fakes. A fixed-seed run of the
// scaffold game, its foe's intents rolled at random, is played with each tier flat and again with that tier turned into
// a range, by a script that never reads the gold: every state the two runs pass through, the gold aside, is the same
// (every card offer, every Fence stock, every shuffle and hand, every foe's rolled intent); every roll the ranged run
// asks of rng.ts is the flat run's, in order, but for one roll on each paying fight's own gold key, which no other roll
// reads; and the range is paid, a different whole number inside its bounds from seed to seed. A gold roll that drew on
// another stream's key, or moved one on, fails here; a range the engine does not roll fails the pay. The rng is the
// real one, each call recorded on its way through. Unit: run layer (U5).

import { describe, expect, it, vi } from "vitest";
import type { Action, EnemyDef, Game, GameEvent, GameState, GoldRange } from "../../src/index.ts";
import { legalActions, newRun, seed, step } from "../../src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

/** Every call into rng.ts that rolls, in order: the function, its key, and its counter where it takes one. */
const rec = vi.hoisted(() => ({ rolls: [] as string[] }));
vi.mock("../../src/rng.ts", async (orig) => {
  const real = await orig<typeof import("../../src/rng.ts")>();
  const keyed = <A extends unknown[], R>(name: string, f: (...a: A) => R, at: (a: A) => string) => (...a: A): R => {
    rec.rolls.push(`${name} ${at(a)}`);
    return f(...a);
  };
  return {
    ...real,
    hash32: keyed("hash32", real.hash32, (a) => `${a[1]}#${a[2]}`),
    rollBelow: keyed("rollBelow", real.rollBelow, (a) => `${a[1]}#${a[2]}`),
    itemRoll: keyed("itemRoll", real.itemRoll, (a) => `${a[1]}#${a[2]}`),
    rollWeighted: keyed("rollWeighted", real.rollWeighted, (a) => `${a[1]}#${a[2]}`),
    drawFrom: keyed("drawFrom", real.drawFrom, (a) => `${a[1]}#${a[2]}`),
    shuffled: keyed("shuffled", real.shuffled, (a) => `${a[1]}`),
    rollFrom: keyed("rollFrom", real.rollFrom, (a) => `${a[1]}`),
    rollShuffle: keyed("rollShuffle", real.rollShuffle, (a) => `${a[1]}`),
    rollPick: keyed("rollPick", real.rollPick, (a) => `${a[1]}`),
    rollIndex: keyed("rollIndex", real.rollIndex, (a) => `${a[1]}`),
  };
});

/** The scaffold with its foe's intent picked at random each turn (rule 48), so the foe's rolls are in the run. */
function rolling(gold: Partial<Record<"normal" | "elite", GoldRange>> = {}): Game {
  const c = scaffold.content;
  const enemies = Object.fromEntries(
    Object.entries(c.enemies).map(([id, e]): [string, EnemyDef] => {
      const [a, b] = e.pattern.actions.map((x) => x.id);
      return [id, { ...e, pattern: { ...e.pattern, then: { kind: "pick", options: [{ action: a!, weight: 2, notTwice: false }, { action: b ?? a!, weight: 1, notTwice: false }] } } }];
    }),
  );
  return { ...scaffold, content: { ...c, enemies, economy: { ...c.economy, gold: { ...c.economy.gold, ...gold } } } } as Game;
}

/**
 * The script: a fight plays its first playable card, else ends the turn; the board goes to the Fence when it may, else
 * follows an elite lead, else its first way; the Fence is left; every other screen takes its first choice. Nothing it
 * does reads the gold.
 */
function next(game: Game, s: GameState): Action {
  const legal = legalActions(game, s).map((l) => l.action);
  const first = (t: Action["t"]) => legal.find((a) => a.t === t);
  switch (s.screen.screen) {
    case "encounter":
      return first("play") ?? first("endTurn") ?? legal[0]!;
    case "board":
      return legal.find((a) => a.t === "offDuty" && a.what === "fence") ?? legal.find((a) => a.t === "follow" && game.content.leads[a.lead]?.kind === "elite") ?? legal[0]!;
    case "fence":
      return first("leaveFence")!;
    default:
      return legal[0]!;
  }
}

const flat = (events: readonly unknown[]): GameEvent[] =>
  events.flatMap((e) => ("block" in (e as object) ? flat((e as { children: readonly unknown[] }).children) : [e as GameEvent]));

/** Every state of the run in order with its gold left out, the gold each step paid, and every roll. */
function play(game: Game, n: number): { states: string[]; paid: number[]; rolls: string[] } {
  rec.rolls.length = 0;
  let s = newRun(game, { seed: seed(n), difficulty: "regular" });
  const states: string[] = [];
  const paid: number[] = [];
  for (let i = 0; i < 3000 && s.screen.screen !== "over"; i++) {
    const { gold: _gold, ...run } = s.run;
    states.push(JSON.stringify({ screen: s.screen, run }));
    const r = step(game, s, next(game, s), { events: true });
    if (!r.ok) throw new Error(`step ${i} was rejected`);
    for (const e of flat(r.events)) if (e.e === "gold") paid.push(e.delta);
    s = r.state;
  }
  return { states, paid, rolls: [...rec.rolls] };
}

const isGold = (roll: string): boolean => roll.split(" ")[1]!.startsWith("gold/");

describe("a fight's gold as a range moves no other roll of a run (LN540)", () => {
  it("every state of a fixed-seed run, gold aside, is the one its tier's flat gold gave, and the range is paid inside its bounds", () => {
    const eco = scaffold.content.economy;
    const ranges = { normal: { min: 200, max: 260 }, elite: { min: 400, max: 470 } } as const;
    for (const tier of ["normal", "elite"] as const) {
      const pays = new Set<number>();
      for (let n = 1; n <= 8; n++) {
        const was = play(rolling(), n);
        const now = play(rolling({ [tier]: ranges[tier] }), n);
        // The run goes through fights of both tiers, the Fence and its stock, and rewards.
        expect(was.states.length, `seed ${n}`).toBeGreaterThan(30);
        expect(was.states.filter((x) => x.startsWith('{"screen":{"screen":"fence"')).length, `seed ${n}`).toBeGreaterThan(0);
        expect(was.paid.filter((g) => g === eco.gold[tier]).length, `seed ${n}`).toBeGreaterThan(0);
        expect(now.states, `seed ${n}, ${tier}`).toEqual(was.states);
        expect(was.rolls.length, `seed ${n}`).toBeGreaterThan(40);
        for (const stream of ["shuffle/", "intent/", "offer/", "fence/"]) expect(was.rolls.some((r) => r.split(" ")[1]!.startsWith(stream)), `seed ${n}: ${stream}`).toBe(true);
        expect(was.rolls.filter(isGold)).toEqual([]);
        expect(now.rolls.filter((r) => !isGold(r)), `seed ${n}, ${tier}`).toEqual(was.rolls);
        // One roll for each pay of the tier, each on a gold key of its own.
        const golds = now.rolls.filter(isGold);
        expect(golds).toHaveLength(was.paid.filter((g) => g === eco.gold[tier]).length);
        expect(new Set(golds.map((r) => r.split(" ")[1])).size).toBe(golds.length);
        // Each pay of the tier's flat gold is a pay inside the range; every other pay is the same.
        expect(now.paid).toHaveLength(was.paid.length);
        was.paid.forEach((g, i) => {
          const got = now.paid[i]!;
          if (g !== eco.gold[tier]) expect(got, `seed ${n}, pay ${i}`).toBe(g);
          else {
            expect(Number.isInteger(got) && got >= ranges[tier].min && got <= ranges[tier].max, `seed ${n}, pay ${i}: ${String(got)}`).toBe(true);
            pays.add(got);
          }
        });
      }
      expect(pays.size, `${tier} pays`).toBeGreaterThan(1);
    }
  });
});
