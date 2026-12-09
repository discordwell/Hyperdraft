// X4b check, part 1: does the searching player dig where digging is worth it and refuse where it is not? Four built
// turns, each with its control, and the seam's share as the ore's worth moves (fork dig-price's measure, F10).
import { describe, expect, it } from "vitest";
import type { Game, GameState, Mechanic } from "../../../packages/core/src/index.ts";
import { cloneState, observe } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import type { Built } from "../mechanics/course.ts";
import { ORE_HP } from "../mechanics/course.ts";
import { KEYS, act, botFight, courseOf, fight, game, mech, noiseOf, read, tally0 } from "./helpers.ts";

/** The row the searching player ends this turn on, and whether it dug. */
function turn(g: Game, s: GameState): { key: string; dug: number; won: boolean } {
  const bot = makeBot(g, { bot: "t2" });
  bot.reset();
  const d = bot.decide(observe(g, s), publicModel(g, s));
  const r = act(g, s, d.key);
  const dug = mech(r.events).filter((m) => m.startsWith("course.dug")).reduce((a, m) => a + Number(m.split(":")[1]), 0);
  return { key: d.key, dug, won: r.state.screen.screen !== "encounter" || read(g, r.state).enc.outcome === "victory" };
}

/** A fight's first turn with the hand drawn from `deck` (six cards: the whole deck), then edited. */
function setUp(deck: readonly string[], hp: number, edit: (s: GameState) => void): GameState {
  const s = cloneState(fight(game, "stone", 1, deck, hp));
  edit(s);
  return s;
}

describe("the searching player's dig, turn by turn", () => {
  it("digs a plain seam's ore when nothing else is at stake", () => {
    const s = setUp(["pick", "brace", "brace", "brace", "brace", "brace"], 60, () => {});
    const t = turn(game, s);
    console.log("plain dig:", t);
    expect(t.dug).toBeGreaterThan(0);
  });

  it("refuses the dig that would pass a mark for one ore, and takes it when the mark is not near", () => {
    const near = setUp(["pick", "brace", "brace", "brace", "brace", "brace"], 60, (s) => {
      courseOf(game, s).seam.ore = 1;
      noiseOf(game, s).noise = 2;
    });
    const far = setUp(["pick", "brace", "brace", "brace", "brace", "brace"], 60, (s) => {
      courseOf(game, s).seam.ore = 1;
    });
    const [a, b] = [turn(game, near), turn(game, far)];
    console.log("one ore at a mark:", a, "one ore, no mark near:", b, "ore worth", ORE_HP);
    expect([a.dug, b.dug]).toEqual([0, 1]);
  });

  it("strikes the killing blow rather than dig", () => {
    const s = setUp(["mattock", "brace", "brace", "brace", "brace", "brace"], 60, (st) => {
      read(game, st).enc.enemies[0]!.hp = 12;
    });
    const t = turn(game, s);
    console.log("kill or dig:", t);
    expect([t.dug, t.won]).toEqual([0, true]);
  });

  it("refuses a dig that leaves it to die, and takes it at full health", () => {
    // Two lamps stand on blocks 1 and 2, so two blocks are free: a Mattock on the face, or two Braces.
    const lamps = (s: GameState) => {
      const c = courseOf(game, s);
      const lamp = (uid: number): Built => ({ uid, key: "lamp", health: 0, flat: false, n: 0 });
      c.built[0] = lamp(2);
      c.built[1] = lamp(3);
    };
    const low = setUp(["mattock", "brace", "brace", "brace", "brace", "brace"], 5, lamps);
    const full = setUp(["mattock", "brace", "brace", "brace", "brace", "brace"], 60, lamps);
    const [a, b] = [turn(game, low), turn(game, full)];
    console.log("at 5 HP:", a, "at 60 HP:", b);
    expect([a.dug, b.dug > 0]).toEqual([0, true]);
  });
});

describe("the seam's share follows the ore's worth (fork dig-price)", () => {
  it("t2 over the 20 fights at none, half, as priced, and twice", () => {
    const rows: string[] = [];
    const shares: number[] = [];
    for (const k of [0, 0.5, 1, 2]) {
      const course = game.rules.mechanics.defining;
      const g: Game = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: { ...course, value: (es, s) => k * course.value!(es, s) } as Mechanic } } };
      const t = tally0();
      for (const key of KEYS) for (const seed of [1, 2, 3, 4]) botFight(g, "t2", key, seed, t);
      shares.push(t.ore / t.seam);
      rows.push(`ore at ${k} x ${ORE_HP.toFixed(2)} HP: seam ore taken ${t.ore}/${t.seam} (${(t.ore / t.seam).toFixed(3)}), dig turns ${t.digTurns}/${t.couldDig}, fights none/part/whole ${t.none}/${t.part}/${t.whole}, hp lost ${t.hpLost}, arrivals ${t.arrived}, won ${t.wins}`);
    }
    console.log(rows.join("\n"));
    expect(shares[0]).toBe(0);
    for (let i = 1; i < shares.length; i++) expect(shares[i]!).toBeGreaterThanOrEqual(shares[i - 1]!);
  });
});
