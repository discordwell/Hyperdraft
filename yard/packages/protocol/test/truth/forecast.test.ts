// Rules 47, 154 and 155: the intents and Incoming are what lands "if you end
// your turn now", including what ending the turn itself does (review R31),
// and an action that does nothing shows no intent (review R18, R34).

import { describe, expect, it } from "vitest";
import type { GameState, Op, StepDef } from "@yard/core";
import { actionId, cardUid, spendAction, stepKey } from "@yard/core";
import { BITER, POST, act, caseOf, end, enemy, flat, gameWith, play, screen, skill, start } from "./helpers.ts";

const boots = (key: string, n: number, onFill: Op[] = []) => ({ key, goals: [{ goal: "symbols", accepts: ["boot"], count: n }] as never, onFill });
const big = { key: "big", goals: [{ goal: "symbols", accepts: ["lens"], count: 40 }] as never };
/** A Both card: its two boots are spent at the end of the turn (rule 7). */
const both = skill("truth_both", ["boot", "boot"], [], 0, ["both"]);
const blank = skill("truth_blank", ["lens"], []);
const ADVANCER = enemy("truth_advancer", "Push", 40, [{ op: "advance", n: 1 }]);

const rewriteTo: StepDef = { name: "s1", goals: [{ goal: "symbols", accepts: ["lens"], count: 3 }], onFill: [], startProgress: [] };
const rewrite = { id: actionId("rewrite"), name: "Lights out", effect: [{ op: "rewriteStep", step: { step: "key", key: stepKey("s1") }, to: rewriteTo }] as Op[] };
const quiet = { id: actionId("quiet"), name: "Quiet", effect: [] as Op[] };

const g = gameWith({
  cards: [both, blank],
  enemies: [ADVANCER],
  cases: [
    caseOf("truth_flee_at_end", { enemies: [BITER], steps: [boots("s1", 2, [{ op: "flee", target: { sel: "named", enemy: BITER } }]), big] }),
    caseOf("truth_fill_at_end", { enemies: [BITER], steps: [boots("s1", 2), big] }),
    caseOf("truth_biter", { enemies: [BITER], steps: [big] }),
    caseOf("truth_meter", { enemies: [ADVANCER.id], steps: [big], rival: { name: "R", meter: 1, advancedBy: [ADVANCER.id], result: [] } }),
    caseOf("truth_rewrite", {
      enemies: [POST],
      steps: [boots("s1", 1), big],
      scene: { name: "Lamp", pattern: { actions: [quiet, rewrite], opener: [quiet.id], then: { kind: "cycle", order: [rewrite.id] }, swaps: [] } },
    }),
  ],
});

/** Ends the turn with no spend: the hits on you before Block, and what got past Block. */
function endTurn(s: GameState, spend: number[] = []): { state: GameState; hits: number[]; pastBlock: number } {
  const r = act(g, s, spendAction(spend.map(cardUid)));
  const hits = flat(r.events).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e] : []));
  return { state: r.state, hits: hits.map((h) => h.amount), pastBlock: hits.reduce((n, h) => n + h.amount - h.absorbed, 0) };
}

describe("rules 47 and 154 count what ending the turn does", () => {
  it("a Both card that fills a step at the end of the turn makes the Biter flee: Incoming is 0, and nothing lands", () => {
    const s = play(g, start(g, { case: "truth_flee_at_end", deck: ["truth_both", ...Array<string>(9).fill("truth_blank")] }), 1);
    expect(screen(g, s).incoming).toMatchObject({ total: 0, afterBlock: 0 });
    expect(endTurn(s).hits).toEqual([]);
  });

  it("Getaway Car's Shaken, given when the Both card fills a step at the end of the turn, is in the Biter's shown hit", () => {
    const s = play(g, start(g, { case: "truth_fill_at_end", deck: ["truth_both", ...Array<string>(9).fill("truth_blank")], relics: ["getaway_car"] }), 1);
    expect(screen(g, s).enemies.map((e) => e.intent?.text)).toEqual(["Bite 2"]);
    expect(screen(g, s).incoming).toMatchObject({ total: 2, afterBlock: 2 });
    expect(endTurn(s).hits).toEqual([2]);
  });

  it("Block that Rainy Day Fund gives at the end of the turn absorbs the hit in Incoming's after-Block number", () => {
    const s = play(g, start(g, { case: "truth_biter", deck: ["rainy_day_fund", ...Array<string>(9).fill("truth_blank")] }), 1);
    expect(screen(g, s).incoming).toMatchObject({ total: 3, afterBlock: 0 });
    expect(endTurn(s)).toMatchObject({ hits: [3], pastBlock: 0 });
  });
});

describe("rule 155: an action that would do nothing shows its glyph with 0 (decision 1, 2026-12-04)", () => {
  it("an Advance shows while the meter has room, and with 0 once the meter is full", () => {
    let s = start(g, { case: "truth_meter", deck: Array<string>(10).fill("truth_blank") });
    expect(screen(g, s).enemies.map((e) => e.intent?.text)).toEqual(["Push: Advance 1"]);
    s = end(g, s);
    expect(screen(g, s).meter).toMatchObject({ filled: 1, size: 1 });
    expect(screen(g, s).enemies.map((e) => [e.intent?.nothing, e.intent?.parts])).toEqual([["noEffect", [{ part: "advance", n: 0 }]]]);
  });

  it("a Rewrite of a step that is already filled (rule 45) shows doing nothing", () => {
    let s = start(g, { case: "truth_rewrite", deck: ["truth_both", ...Array<string>(9).fill("truth_blank")] });
    s = end(g, s, [1]);
    expect(screen(g, s).beats[0]!.steps[0]).toMatchObject({ filled: true });
    expect(screen(g, s).scene.intent).toMatchObject({ nothing: "noEffect", parts: [{ part: "rewrite", step: "s1", name: "s1", goals: [{ goal: "symbols", accepts: ["lens"], count: 3 }] }] });
  });

  it("a Rewrite of a step still open shows", () => {
    const s = end(g, start(g, { case: "truth_rewrite", deck: Array<string>(10).fill("truth_blank") }));
    // Her Mark's words name the step (Words.rewriteBy, 4d item 3); the chassis's "Rewrite step 1 to 3 of lens".
    expect(screen(g, s).scene.intent?.text).toBe('Lights out: "s1" now asks 3 of lens');
  });
});
