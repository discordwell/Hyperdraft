// X4b check, part 1: 20 fights each by the greedy and the searching player on the cut, with the modules' `value` and
// without it (a control: the X4 check's leaf), and what each did with the seam.
import { describe, expect, it } from "vitest";
import type { Game } from "../../../packages/core/src/index.ts";
import { KEYS, botFight, game, tally0, without } from "./helpers.ts";

const SEEDS = [1, 2, 3, 4];
const noValue: Game = without(without(game, "defining", "value"), "risk", "value");

describe("the cut's fights by the two players", () => {
  for (const [label, g] of [["value", game], ["no value", noValue]] as const)
    for (const bot of ["t2", "greedy"] as const)
      it(`${bot}, ${label}: 20 fights`, () => {
        const t = tally0();
        const trace: string[] = [];
        for (const key of KEYS) for (const seed of SEEDS) trace.push(`${key}/${seed}: ${botFight(g, bot, key, seed, t).join(" ")}`);
        console.log(`${bot} ${label}: ${JSON.stringify(t)}\n  dig share of turns a dig fit: ${(t.digTurns / Math.max(1, t.couldDig)).toFixed(3)}; seam ore taken: ${t.ore}/${t.seam} = ${(t.ore / t.seam).toFixed(3)}`);
        expect(t.fights).toBe(20);
        if (label === "no value") expect(t.ore).toBe(0);
      });
});
