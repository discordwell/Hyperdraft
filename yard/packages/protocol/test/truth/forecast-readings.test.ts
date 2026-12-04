// Two readings of the END TURN forecast checked against the rules' words
// (2026-12-03 triage of review R31's fix, b9ecff04; settled the same day).
//
// Rule 47: "The number in a shown intent is the hit as it will land if you end
// your turn now." Rule 155: "an action that would do nothing if you end your
// turn now, as one does whose enemy will not live to act, shows no intent
// unless it is Hesitate" (and so does every action when ending the turn closes
// the case: no enemy turn comes). Rule 154: Incoming is "the shown hits of the Scene and of every
// enemy that will live to act, given in all and after your
// Block, as it stands when each hit lands, absorbs what it can of them."

import { describe, expect, it } from "vitest";
import type { EncounterView, GameState, Op } from "@yard/core";
import { renderObservation } from "../../src/index.ts";
import { observe } from "@yard/core";
import { BITER, act, caseOf, enemy, flat, gameWith, play, screen, skill, start } from "./helpers.ts";

const boots = (key: string, n: number, onFill: Op[] = []) => ({ key, goals: [{ goal: "symbols", accepts: ["boot"], count: n }] as never, onFill });
const big = { key: "big", goals: [{ goal: "symbols", accepts: ["lens"], count: 40 }] as never };
/** A Both card: its two boots are spent at the end of the turn (rule 7). */
const both = skill("truth_both", ["boot", "boot"], [], 0, ["both"]);
const blank = skill("truth_blank", ["lens"], []);
/** Puts 1 Exposed on you, then attacks for 3. */
const JABBER = enemy("truth_jabber", "Jab", 50, [{ op: "applyStatus", status: "exposed", stacks: 1, target: { sel: "player" } } as Op, { op: "attack", amount: 3, times: 1 }]);

const g = gameWith({
  cards: [both, blank],
  enemies: [JABBER],
  cases: [
    caseOf("truth_two_flee_at_end", { enemies: [BITER, BITER], steps: [boots("s1", 2, [{ op: "flee", target: { sel: "named", enemy: BITER } }]), big] }),
    caseOf("truth_close_at_end", { enemies: [BITER, BITER], steps: [boots("s1", 2)] }),
    caseOf("truth_jabber", { enemies: [JABBER.id], steps: [big] }),
  ],
});

function endTurn(s: GameState): { hits: number[]; pastBlock: number } {
  const r = act(g, s, { t: "endTurn", spend: [], optionalFirst: false });
  const hits = flat(r.events).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e] : []));
  return { hits: hits.map((h) => h.amount), pastBlock: hits.reduce((n, h) => n + h.amount - h.absorbed, 0) };
}

/** The hits the screen's intents show, enemies and Scene. */
const shownHits = (v: EncounterView) =>
  [...v.enemies.map((e) => e.intent), v.scene.intent].reduce((n, i) => n + (i?.parts ?? []).reduce((m, p) => m + (p.part === "hit" ? p.perHit * p.hits : 0), 0), 0);

const withBoth = ["truth_both", ...Array<string>(9).fill("truth_blank")];

describe("rules 47 and 155 against an enemy that will not live to act", () => {
  // The Both card's boots fill step 1 at the end of the turn, and both Biters
  // flee before the enemy turn. Before the fix each still showed "Bite 3"
  // (forecast.ts read an actor that never comes to act as it stands now), so
  // the intents promised 6 while Incoming said 0 and nothing landed.
  it("an enemy that flees at the end of your turn shows its Bite with 0, says it will not live to act, and the shown hits add up to Incoming", () => {
    const s = play(g, start(g, { case: "truth_two_flee_at_end", deck: withBoth }), 1);
    const v = screen(g, s);
    expect(endTurn(s).hits).toEqual([]);
    expect(v.incoming.total).toBe(0);
    expect(shownHits(v)).toBe(v.incoming.total);
    const zero = { text: "Bite 3", nothing: "falls", parts: [{ part: "hit", how: null, hits: 0, perHit: 0, byThen: [] }] };
    expect(v.enemies.map((e) => e.intent)).toMatchObject([zero, zero]);
    expect(renderObservation(observe(g, s))).toContain("“Bite 3” does nothing now: it will not live to act (rule 155)");
  });

  it("an enemy turn the case's close comes before shows each Bite with 0, the case closing first", () => {
    const s = play(g, start(g, { case: "truth_close_at_end", deck: withBoth }), 1);
    const v = screen(g, s);
    expect(v.enemies.map((e) => [e.intent?.nothing, e.intent?.parts])).toEqual([
      ["closes", [{ part: "hit", how: null, hits: 0, perHit: 0, byThen: [] }]],
      ["closes", [{ part: "hit", how: null, hits: 0, perHit: 0, byThen: [] }]],
    ]);
    expect(v.incoming).toMatchObject({ total: 0, afterBlock: 0 });
    expect(endTurn(s).hits).toEqual([]);
  });

  it("the same enemies show their hits while ending the turn would leave them to act", () => {
    const s = start(g, { case: "truth_two_flee_at_end", deck: Array<string>(10).fill("truth_blank") });
    const v = screen(g, s);
    expect(v.enemies.map((e) => e.intent?.text)).toEqual(["Bite 3", "Bite 3"]);
    expect(v.incoming.total).toBe(6);
    expect(endTurn(s).hits).toEqual([3, 3]);
  });
});

describe("rule 154's Block, as it stands when each hit lands", () => {
  // The screen lets Block absorb each hit as it stands when the hit lands, so
  // Block that comes after now counts: Rainy Day Fund's at the end of your
  // turn (forecast.test.ts) and Mouthguard's in the enemy turn (here). The
  // rule said "your current Block"; it now says what the number is.
  it("Mouthguard's Block, gained when an enemy's intent puts a status on you, absorbs that intent's hit in the after-Block number", () => {
    const s = start(g, { case: "truth_jabber", deck: Array<string>(10).fill("truth_blank"), relics: ["mouthguard"] });
    const v = screen(g, s);
    expect(v.block).toBe(0);
    expect(v.incoming).toMatchObject({ total: 4, afterBlock: 1 });
    expect(endTurn(s)).toEqual({ hits: [4], pastBlock: 1 });
  });
});
