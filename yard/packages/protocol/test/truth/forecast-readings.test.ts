// Two readings of the END TURN forecast checked against the rules' words
// (2026-12-03 triage of review R31's fix, b9ecff04).
//
// Rule 47: "The number in a shown intent is the hit as it will land if you end
// your turn now." Rule 154: Incoming is "the shown hits of the Scene and of
// every enemy that will live to act, plus Stalling, given in all and after
// your current Block absorbs what it can of the hits."

import { describe, expect, it } from "vitest";
import type { EncounterView, GameState, Op } from "@yard/core";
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
  [...v.enemies.map((e) => e.intent), v.scene.intent].reduce((n, i) => n + (i?.attack === null || i?.attack === undefined ? 0 : i.attack.perHit * i.attack.hits), 0);

describe("rule 47 against an enemy that will not live to act", () => {
  // The Both card's boots fill step 1 at the end of the turn, and both Biters
  // flee before the enemy turn. Incoming leaves them out (rule 154, "every
  // enemy that will live to act"), but each still shows "Bite 3": forecast.ts
  // reads an actor that never comes to act as it stands now.
  it.fails("rule 47 reading: an enemy that flees at the end of your turn shows no hit, so the shown hits add up to Incoming", () => {
    const s = play(g, start(g, { case: "truth_two_flee_at_end", deck: ["truth_both", ...Array<string>(9).fill("truth_blank")] }), 1);
    const v = screen(g, s);
    expect(endTurn(s).hits).toEqual([]);
    expect(v.incoming.total).toBe(0);
    expect(shownHits(v)).toBe(v.incoming.total);
  });
});

describe("rule 154's 'current Block'", () => {
  // The screen lets Block absorb each hit as it stands when the hit lands, so
  // Block that comes after now counts: Rainy Day Fund's at the end of your
  // turn (forecast.test.ts) and Mouthguard's in the enemy turn (here). The
  // number is what happens; the rule's "current Block" says less than that.
  it("Mouthguard's Block, gained when an enemy's intent puts a status on you, absorbs that intent's hit in the after-Block number", () => {
    const s = start(g, { case: "truth_jabber", deck: Array<string>(10).fill("truth_blank"), relics: ["mouthguard"] });
    const v = screen(g, s);
    expect(v.block).toBe(0);
    expect(v.incoming).toEqual({ total: 4, afterBlock: 1 });
    expect(endTurn(s)).toEqual({ hits: [4], pastBlock: 1 });
  });
});
