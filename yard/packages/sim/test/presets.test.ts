// The fight halves of the presets, each by a decision it changes (bots-check's test gaps, 2026-12-04: the Exposed refit,
// the newcomer's rush and the newcomer's dial were each a mutation no behaviour test caught). Each test shows T2 one
// position under the weights the named skill plays by and checks what it does there. The newcomer's dial, read over 60
// random positions, is presets.soak.test.ts.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { parseSpendPayload } from "@yard/core";
import { noir } from "@yard/content-noir";
import { enc, end, start } from "../../content-noir/test/verify/helpers.ts";
import type { EvalWeights } from "../src/index.ts";
import { EVAL_WEIGHTS, T2_DEFAULTS, applyOverrides, botOptions, determinize, parseFlags, parseOverride, searchTurn, splitFlags } from "../src/index.ts";

const STARTER = ["jab", "duck", "rough_up", "snoop", "sweet_talk", "shot_of_rye", "case_file", "gumshoe", "jab", "duck"];

/** T2's best plan from `s` under weights `w`: its plays as "card@enemy" and its spend, by card id. */
function bestPlan(s: GameState, w: EvalWeights, game = noir): { plays: string[]; spend: string[] } {
  const p = searchTurn(game, determinize(game, s, 5), { ...T2_DEFAULTS, weights: w }, { steps: 0 }).plans[0]!;
  const name = (uid: number) => s.run.deck[uid as never]!.card as string;
  const who = (uid: number | null) => (uid === null ? "" : `@${enc(s).enemies.find((e) => e.uid === uid)!.enemy}`);
  return { plays: p.plays.map((a) => (a.t === "play" ? `${name(a.card)}${who(a.target)}` : a.t)), spend: (p.end === null ? [] : parseSpendPayload(p.end)!.spend).map(name) };
}

const weightsOf = (skill: string): EvalWeights => botOptions(parseFlags(splitFlags(`--skill ${skill}`)).spec).t2.weights;

describe("Exposed is worth what the turns it lasts can use (bots-leaf's refit, 2 -> 0.5)", () => {
  // Big Sal's office, turn 1: two Goons punching, and a hand of two Get Under His Skins (2 Exposed and 1 Shaken each), a
  // Jab and two Ducks. At 2 a stack, T2 put 4 Exposed on a Goon and blocked 5; at 0.5 it blocks 10, jabs, and spends
  // the two lips on Talk terms.
  // The Goons (14 HP, Punch 5, Grab 2) and the collectors' Mugger (no Grit a swing) at the numbers this test was written
  // on, before tune-attrition (2026-12-05): with them grown the talk's call of Sal costs more than half a talk saves,
  // which is the elites' tuning and not the Exposed weight this test reads.
  // And with his office as staged before tune-fights (2026-12-06): two Goons, Sal behind his desk until the talk.
  const office = applyOverrides(noir, { tuning: [], content: [parseOverride("enemies.goon.hp=14"), parseOverride("enemies.goon.pattern.actions.0.effect.0.amount=5"), parseOverride("enemies.goon.pattern.actions.1.effect.0.amount=2"), parseOverride("enemies.mugger.pattern.actions.0.effect.1.stacks=0"), parseOverride('cases.big_sals_back_office.enemies=[{"enemy":"goon","cast":null,"ownStep":null},{"enemy":"goon","cast":null,"ownStep":null}]'), parseOverride("cases.big_sals_back_office.waves.0.turn=null")] });
  const s = start(office, { case: "big_sals_back_office", deck: ["get_under_his_skin", "get_under_his_skin", "jab", "duck", "duck", ...STARTER] });

  // Since rule 54's just in (2026-12-06, BRIEF 5.8) Sal, called by the talk, sits that enemy turn out, so one Duck covers
  // the Goons: the expert plays one Get Under His Skin for its Shaken on a punching Goon and talks terms with the other
  // and a Duck's key. What it never does is stack the two.
  it("the expert blocks the punches and talks terms rather than stack Exposed on a Goon", () => {
    const plan = bestPlan(s, weightsOf("expert"), office);
    expect(plan.plays.filter((p) => p.startsWith("get_under_his_skin")).length).toBeLessThan(2);
    expect(plan.spend.length).toBe(2);
    expect(plan.spend).toContain("get_under_his_skin");
  });

  it("at the old weight it stacks them (the test reads the weight it pins)", () => {
    const w = { ...EVAL_WEIGHTS, enemyStatus: { ...EVAL_WEIGHTS.enemyStatus, exposed: 2 } };
    expect(bestPlan(s, w, office).plays.filter((p) => p.startsWith("get_under_his_skin")).length).toBe(2);
  });
});

describe("the newcomer's rush at the case's named enemy (bots-calibrate's fit, defeatTarget 0.6)", () => {
  // Talk terms filled with two Ducks on turn 1, so Big Sal is in with his boy (one since tune-fights, 2026-12-06); turn
  // 2's hand is three Jabs and two Ducks. The model players went for the named man; the expert blocks and thins the Goons.
  const s = end(noir, start(noir, { case: "big_sals_back_office", deck: ["duck", "duck", "jab", "jab", "jab", "jab", "jab", "jab", "duck", "duck", ...STARTER] }), [1, 2]);

  it("the newcomer puts every Jab into Big Sal; the expert does not", () => {
    expect(enc(s).enemies.map((e) => e.enemy)).toContain("big_sal");
    expect(bestPlan(s, weightsOf("newcomer")).plays).toEqual(["jab@big_sal", "jab@big_sal", "jab@big_sal"]);
    expect(bestPlan(s, weightsOf("expert")).plays.filter((p) => p === "jab@big_sal").length).toBeLessThan(3);
  });
});
