// What Hard does to the foes (content/hard.ts, 2026-12-22): it grows them and changes nothing Regular meets. The owner:
// "Hard difficulty should be: you're able to win at about 25% of the time with Optimize strategy with full notes".

import { describe, expect, it } from "vitest";
import type { ActionId, EnemyDef, Op } from "../../../packages/core/src/index.ts";
import { actionDef, enemyMaxHp, initialRun, seed } from "../../../packages/core/src/index.ts";
import { ACT_ONE } from "../content/act1/index.ts";
import { ENEMIES } from "../content/foes.ts";
import { game } from "../content/index.ts";
import { RISE } from "../content/statuses.ts";

const run = (difficulty: "regular" | "hard") => initialRun(game, { seed: seed(1), difficulty, forced: {} });

/** Every number of an effect's hits, in order, a hit of three counted three times. */
const hits = (ops: readonly Op[]): number[] =>
  ops.flatMap((op) => (op.op === "attack" ? Array.from({ length: Number(op.times) }, () => Number(op.amount)) : op.op === "if" ? [...hits(op.then), ...hits(op.else)] : []));

const sum = (ns: readonly number[]): number => ns.reduce((a, b) => a + b, 0);

const movesOf = (e: EnemyDef, difficulty: "regular" | "hard") => e.pattern.actions.map((a) => hits(actionDef(e.pattern, a.id, difficulty).effect));

type Blow = { readonly name: string; readonly turn: number; readonly past: number; readonly at: number };

/**
 * A foe's blows on Hard over its first six turns, its Rise by then in each hit: what a blow takes past walls and what
 * it takes at them. A foe that picks at random has each move once as it comes and once after it has raised itself.
 */
function blows(e: EnemyDef): Blow[] {
  let rise = 0;
  const land = (id: ActionId, turn: number): Blow => {
    const { name, effect } = actionDef(e.pattern, id, "hard");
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
        expect(sum(h), move).toBeGreaterThanOrEqual(sum(r));
        // A blow cut in two is measured whole; every other hit is measured against its own.
        if (h.length === r.length) r.forEach((n, j) => expect(h[j]!, move).toBeGreaterThanOrEqual(n));
      });
    }
  });

  it("hit harder in every fight of Acts 2 and 3, and at every harder fight and boss", () => {
    for (const c of Object.values(game.content.cases)) {
      if (c.act === 1 && c.tier === "normal") continue;
      const foes = [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].map((s) => game.content.enemies[s.enemy]!);
      expect(foes.some((e) => JSON.stringify(movesOf(e, "hard")) !== JSON.stringify(movesOf(e, "regular"))), c.name).toBe(true);
    }
  });

  it("are Regular's own in the run's first fights, which stay kind to a starter deck: Act 1's cold opens and its middle", () => {
    const first = [...ACT_ONE.coldOpens, ACT_ONE.middle].map((id) => game.content.cases[id]!);
    for (const e of first.flatMap((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)]).map((s) => game.content.enemies[s.enemy]!)) {
      expect(movesOf(e, "hard"), e.name).toEqual(movesOf(e, "regular"));
      expect(enemyMaxHp(game, run("hard"), e), e.name).toBe(e.hp);
    }
  });

  // 2026-12-22, the rule as asked: "no single blow on Hard takes more than about half of full health (35) past
  // walls unless the player was told of it a full turn before, in plain sight, whatever the light is; and it is never
  // more than a full-health Wren with an ordinary answer can live through". Regression: the King's Great Blow took 67 of
  // her 70 past her walls on his second turn, in a dark that hid it. Only the Old Country's dark hides a front foe's move.
  it("in the Old Country, whose dark hides every move, take about half of Wren's health past her walls at most", () => {
    const most = run("hard").maxHp / 2 + 1;
    for (const e of ENEMIES.filter((x) => x.acts.includes(3))) for (const b of blows(e)) expect(b.past, `${e.name}: ${b.name}, turn ${b.turn}`).toBeLessThanOrEqual(most);
  });

  it("never take a full-health Wren who answers nothing at the first landing of a move", () => {
    const full = run("hard").maxHp;
    for (const e of ENEMIES) {
      const met = new Set<string>();
      for (const b of blows(e)) {
        if (!met.has(b.name)) expect(b.past + b.at, `${e.name}: ${b.name}, turn ${b.turn}`).toBeLessThan(full);
        met.add(b.name);
      }
    }
  });
});
