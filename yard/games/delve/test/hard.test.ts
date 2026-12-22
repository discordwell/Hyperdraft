// What Hard does to the foes (content/hard.ts, 2026-12-22): it grows them and changes nothing Regular meets. The owner:
// "Hard difficulty should be: you're able to win at about 25% of the time with Optimize strategy with full notes".
// And how much one blow may take, on both difficulties.

import { describe, expect, it } from "vitest";
import type { ActionId, CaseDef, Difficulty, EnemyDef, Op } from "../../../packages/core/src/index.ts";
import { actionDef, enemyMaxHp, initialRun, seed } from "../../../packages/core/src/index.ts";
import { ENEMIES } from "../content/foes.ts";
import { game } from "../content/index.ts";
import { RISE } from "../content/statuses.ts";

const run = (difficulty: Difficulty) => initialRun(game, { seed: seed(1), difficulty, forced: {} });

/** Every number of an effect's hits, in order, a hit of three counted three times. */
const hits = (ops: readonly Op[]): number[] =>
  ops.flatMap((op) => (op.op === "attack" ? Array.from({ length: Number(op.times) }, () => Number(op.amount)) : op.op === "if" ? [...hits(op.then), ...hits(op.else)] : []));

const movesOf = (e: EnemyDef, difficulty: Difficulty) => e.pattern.actions.map((a) => hits(actionDef(e.pattern, a.id, difficulty).effect));

/** Every foe a fight brings, its waves too. */
const foesOf = (c: CaseDef): EnemyDef[] => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].map((s) => game.content.enemies[s.enemy]!);

type Blow = { readonly name: string; readonly turn: number; readonly past: number; readonly at: number };

/**
 * A foe's blows over its first six turns, its Rise by then in each hit: what a blow takes past walls and what
 * it takes at them. A foe that picks at random has each move once as it comes and once after it has raised itself.
 */
function blows(e: EnemyDef, difficulty: Difficulty): Blow[] {
  let rise = 0;
  const land = (id: ActionId, turn: number): Blow => {
    const { name, effect } = actionDef(e.pattern, id, difficulty);
    const blow = { name, turn, past: 0, at: 0 };
    const play = (ops: readonly Op[]): void => {
      for (const op of ops) {
        if (op.op === "if") play(op.else);
        else if (op.op === "applyStatus" && op.status === RISE && op.target.sel === "self") rise += Number(op.stacks);
        else if (op.op === "attack") blow[op.flags?.includes("reach") === true ? "past" : "at"] += (Number(op.amount) + rise) * Number(op.times);
      }
    };
    play(effect);
    return blow;
  };
  const next = e.pattern.then;
  if (next.kind === "cycle") {
    const { opener } = e.pattern;
    return Array.from({ length: 6 }, (_, i) => land(opener[i] ?? next.order[(i - opener.length) % next.order.length]!, i + 1));
  }
  let raised = 0;
  const each = (turn: number): Blow[] =>
    e.pattern.actions.map((a) => {
      rise = raised * (turn - 1);
      const blow = land(a.id, turn);
      if (turn === 1) raised = Math.max(raised, rise);
      return blow;
    });
  return [...each(1), ...each(2)];
}

describe("Hard's foes", () => {
  it("are Regular's or stronger: no move hits for less, none has less health", () => {
    for (const e of ENEMIES) {
      expect(enemyMaxHp(game, run("hard"), e), e.name).toBeGreaterThanOrEqual(enemyMaxHp(game, run("regular"), e));
      const [hard, regular] = [movesOf(e, "hard"), movesOf(e, "regular")];
      regular.forEach((r, i) => {
        const [h, move] = [hard[i]!, `${e.name}: ${e.pattern.actions[i]!.name}`];
        expect(h.length, move).toBe(r.length);
        r.forEach((n, j) => expect(h[j]!, move).toBeGreaterThanOrEqual(n));
      });
    }
  });

  it("hit harder in every fight of Acts 2 and 3", () => {
    for (const c of Object.values(game.content.cases)) {
      if (c.act === 1) continue;
      const foes = foesOf(c);
      expect(foes.some((e) => JSON.stringify(movesOf(e, "hard")) !== JSON.stringify(movesOf(e, "regular"))), c.name).toBe(true);
    }
  });

  // 2026-12-10 and 2026-12-22, as asked: Act 1's balance is right as it is, so Hard grows nothing there, its harder fights
  // and its boss included. Regression: with those three grown, 16 of 55 runs with his habits ended in act one, 5 of 31 without.
  it("are Regular's own in every fight of Act 1, its harder fights and its boss too", () => {
    const first = Object.values(game.content.cases).filter((c) => c.act === 1);
    expect(first.some((c) => c.tier !== "normal")).toBe(true);
    for (const e of first.flatMap(foesOf)) {
      expect(movesOf(e, "hard"), e.name).toEqual(movesOf(e, "regular"));
      expect(e.hardBaseHp, e.name).toBeUndefined();
    }
  });
});

// 2026-12-22, the rule as asked, for Hard and then for Regular too: "no single blow on Hard takes more than about half of
// full health (35) past walls unless the player was told of it a full turn before, in plain sight, whatever the light is;
// and it is never more than a full-health Wren with an ordinary answer can live through". Regression: on his second turn
// the King's Great Blow took 67 of her 70 past her walls on Hard and 52 on Regular, in a dark that hid it. Only the Old
// Country's dark hides a front foe's move.
describe.each(["regular", "hard"] as const)("a foe's blows on %s", (difficulty) => {
  const full = run(difficulty).maxHp;

  it("in the Old Country, whose dark hides every move, take about half of Wren's health past her walls at most", () => {
    for (const e of ENEMIES.filter((x) => x.acts.includes(3))) for (const b of blows(e, difficulty)) expect(b.past, `${e.name}: ${b.name}, turn ${b.turn}`).toBeLessThanOrEqual(full / 2 + 1);
  });

  it("never take a full-health Wren who answers nothing at the first landing of a move", () => {
    for (const e of ENEMIES) {
      const met = new Set<string>();
      for (const b of blows(e, difficulty)) {
        if (!met.has(b.name)) expect(b.past + b.at, `${e.name}: ${b.name}, turn ${b.turn}`).toBeLessThan(full);
        met.add(b.name);
      }
    }
  });
});
