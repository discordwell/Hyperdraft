// What ending the turn with a staged spend lands (core's endTurnPlan; rules
// 39, 47, 154, 155; ui-v2 D7 and D21): each actor's move as it lands after the
// spend, an enemy the spend brings in included, none for one gone or a case
// that closes first, and the total past Block. The screen draws its chips, its
// heart tag and its hatch from this one call, so over random encounters every
// legal spend's plan is what ending the turn with it does; a part that cannot
// be known is named and left out, so what is shown is a floor.
//
// Regression (screen look 1, 2026-12-04, defects 1 to 3): the screen read the
// intents with nothing spent and cut its forecast at the first arrival, so with
// "Talk terms" staged it showed −3 and Big Sal, called in by the step, hit for
// 12 more; with a closing spend staged the chips kept showing bites that never
// land. The old truth tests checked only the spends a search player chose,
// which never fill a step that brings someone in.

import { describe, expect, it } from "vitest";
import type { EncounterView, EndTurnPlan, EventBlock, GameEvent, GameState, LegalAction, LogEntry, PartView } from "@yard/core";
import { actionId, endTurnPlan, enemyId, legalActions, observe, step } from "@yard/core";
import { act, caseOf, encounterOf, enemy, gameWith, noir, rand, randomAction, randomSetup, skill, start } from "./helpers.ts";

const ENCOUNTERS = Number(process.env["YARD_TRUTH_ENCOUNTERS"] ?? 80);

/** Every hit on you in the enemy turn, in order, and the HP you lost there. */
function enemyTurn(blocks: readonly EventBlock[]): { readonly hits: number[]; readonly lost: number } {
  const hits: number[] = [];
  let lost = 0;
  const walk = (entries: readonly LogEntry[], inTurn: boolean) => {
    for (const x of entries) {
      if ("block" in x) walk(x.children, inTurn || x.block === "enemyTurn");
      else if (inTurn) visit(x);
    }
  };
  const visit = (e: GameEvent) => {
    if (e.e === "hit" && e.target.unit === "player") hits.push(e.amount);
    if (e.e === "hp" && e.unit.unit === "player" && e.delta < 0) lost -= e.delta;
  };
  walk(blocks, false);
  return { hits, lost };
}

/** Plays, or ends the turn spending as much as it can, so cases reach their last steps and close. */
function advance(r: ReturnType<typeof rand>, legal: readonly LegalAction[]): LegalAction {
  const ends = legal.filter((l) => l.action.t === "endTurn");
  const most = Math.max(0, ...ends.map((l) => (l.action.t === "endTurn" ? l.action.spend.length : 0)));
  const big = ends.filter((l) => l.action.t === "endTurn" && l.action.spend.length === most);
  if (big.length > 0 && r.chance(0.4)) return big[r.below(big.length)]!;
  return randomAction(r, legal);
}

/** The hits the plan's chips show, in the order the actors act: only those that act. */
const hitsOf = (parts: readonly PartView[]): number[] => parts.flatMap((p) => (p.part === "hit" ? Array.from({ length: p.hits }, () => p.perHit) : []));
const shownHits = (plan: EndTurnPlan): number[] => plan.actors.flatMap((a) => (a.acts && a.intent !== null ? hitsOf(a.intent.parts) : []));

describe("the plan after a staged spend is what ending the turn with it does", () => {
  it("over random encounters, at every legal spend: each acting actor's hits are its chips', the tag's number is the HP lost, and a closing spend shows nothing landing", () => {
    let checked = 0;
    let arrivals = 0;
    let closing = 0;
    let floors = 0;
    let lethal = 0;
    const bad: string[] = [];
    for (let i = 0; i < ENCOUNTERS; i++) {
      const r = rand(93_000_000 + i);
      let s: GameState = encounterOf(noir, { ...randomSetup(noir, r), hp: 999 }, 93_000_000 + i);
      for (let n = 0; n < 40 && s.screen.screen === "encounter"; n++) {
        const legal = legalActions(noir, s);
        for (const l of legal) {
          if (l.action.t !== "endTurn") continue;
          const plan = endTurnPlan(noir, s, l.action.spend, l.action.optionalFirst);
          if (plan === null) {
            bad.push(`seed ${i}: a legal end of turn had no plan`);
            continue;
          }
          const real = step(noir, s, l.action);
          if (!real.ok) throw new Error("rejected");
          const got = enemyTurn(real.events);
          const at = `seed ${i} turn ${(s.screen as { enc: { turn: number } }).enc.turn} ${l.key}`;
          if (plan.closes) {
            closing++;
            if (plan.actors.some((a) => a.acts)) bad.push(`${at}: the case closes, and an actor still acts`);
            if (got.hits.length > 0) bad.push(`${at}: the case closes, and ${got.hits.length} hits landed`);
            continue;
          }
          arrivals += plan.actors.filter((a) => a.arrival !== null).length;
          // You fall in the enemy turn (initialRun holds HP to the max, so a long fight can kill even here): no hit after
          // that lands, and the plan, which plays the turn out unhurt (forecast.ts UNHURT) so its tag says the whole
          // blow, must say it kills you: what gets past your Block is at least the HP you had.
          const hpBefore = s.run.hp;
          if (real.state.run.hp <= 0) {
            lethal++;
            if (plan.afterBlock < hpBefore) bad.push(`${at}: you fall with ${hpBefore} HP, and the tag says ${plan.afterBlock}`);
            continue;
          }
          if (plan.unknown.length > 0) {
            floors++;
            // A pick not yet rolled or a hidden intent is left out: what lands is at least the known part.
            if (plan.unknown.every((u) => u.why !== "unseenCard") && got.lost < plan.afterBlock) bad.push(`${at}: lost ${got.lost}, under the floor ${plan.afterBlock}`);
            continue;
          }
          if (JSON.stringify(got.hits) !== JSON.stringify(shownHits(plan))) bad.push(`${at}: chips ${JSON.stringify(shownHits(plan))}, landed ${JSON.stringify(got.hits)}`);
          if (got.lost !== plan.afterBlock) bad.push(`${at}: the tag ${plan.afterBlock}, lost ${got.lost}`);
          if (plan.total !== got.hits.reduce((a, b) => a + b, 0)) bad.push(`${at}: total ${plan.total}, hits ${got.hits.join("+")}`);
          checked++;
        }
        const res = step(noir, s, advance(r, legal).action, { events: false });
        if (!res.ok) throw new Error("rejected");
        s = res.state;
      }
    }
    expect(bad.slice(0, 10)).toEqual([]);
    expect(checked).toBeGreaterThan(1500);
    expect(closing).toBeGreaterThan(20);
    // A step's call or a cleared room at the end of the turn brings someone in who acts: the case the old screen missed.
    expect(arrivals).toBeGreaterThan(0);
    expect(floors).toBeLessThan(checked);
    expect(lethal).toBeLessThan(checked / 10);
  }, 240_000);

  it("is the observation's intents and Incoming when nothing is spent", () => {
    for (let i = 0; i < 40; i++) {
      const r = rand(94_000_000 + i);
      let s: GameState = encounterOf(noir, randomSetup(noir, r), 94_000_000 + i);
      for (let n = 0; n < 20 && s.screen.screen === "encounter"; n++) {
        const legal = legalActions(noir, s);
        if (legal.some((l) => l.action.t === "endTurn" && l.action.spend.length === 0)) {
          const o = observe(noir, s).screen as EncounterView;
          const plan = endTurnPlan(noir, s, [], false)!;
          const board = plan.actors.filter((a) => a.uid !== null && a.arrival === null);
          expect(board.map((a) => [a.uid, a.intent])).toEqual(o.enemies.map((e) => [e.uid, e.intent]));
          expect(plan.actors[plan.actors.length - 1]!.intent).toEqual(o.scene.intent);
          expect([plan.total, plan.afterBlock, plan.unknown]).toEqual([o.incoming.total, o.incoming.afterBlock, o.incoming.unknown]);
        }
        const res = step(noir, s, randomAction(r, legal).action, { events: false });
        if (!res.ok) throw new Error("rejected");
        s = res.state;
      }
    }
  });
});

// A step whose on-fill calls a wave of one enemy: with a fixed opener its move is known and lands; with a pick it
// rolls as it comes in (rule 48) its move is not known, so it is left out and the plan names it.
const SWING = { id: actionId("plan_swing"), name: "Swing", effect: [{ op: "attack", amount: 6, times: 1 }] } as const;
const JAB = { id: actionId("plan_jab"), name: "Jab", effect: [{ op: "attack", amount: 2, times: 1 }] } as const;
const OPENS = { ...enemy("plan_opens", "Swing", 30, []), pattern: { actions: [SWING, JAB], opener: [SWING.id], then: { kind: "cycle", order: [JAB.id] }, swaps: [] } } as const;
const PICKS = { ...enemy("plan_picks", "Swing", 30, []), pattern: { actions: [SWING, JAB], opener: [], then: { kind: "pick", options: [{ action: SWING.id, weight: 1, notTwice: false }, { action: JAB.id, weight: 1, notTwice: false }] }, swaps: [] } } as const;
const TALK = skill("plan_talk", ["lips"], []);
const callCase = (id: string, who: string) => ({
  ...caseOf(id, { enemies: [enemyId("truth_biter")], steps: [{ key: "talk", goals: [{ goal: "symbols", accepts: ["lips"], count: 1 }] as never, onFill: [{ op: "call" }] }, { key: "big", goals: [{ goal: "symbols", accepts: ["book"], count: 40 }] as never }] }),
  waves: [{ enemies: [{ enemy: enemyId(who), cast: null, ownStep: null }], turn: null, waits: { x: 0.5, lift: 0.1 } }],
});
const g = gameWith({ cards: [TALK], enemies: [OPENS as never, PICKS as never], cases: [callCase("plan_call_opens", "plan_opens") as never, callCase("plan_call_picks", "plan_picks") as never] });

describe("an enemy the spend brings in", () => {
  it("acts with its pattern's fixed opener, shown over its waiting figure, and the tag counts it", () => {
    const s = start(g, { case: "plan_call_opens", deck: ["plan_talk", ...Array<string>(9).fill("duck")] });
    const plan = endTurnPlan(g, s, [1 as never], false)!;
    const called = plan.actors.find((a) => a.arrival !== null)!;
    expect(called.arrival).toMatchObject({ enemy: "plan_opens", waiting: 0 });
    expect(called.acts).toBe(true);
    expect(hitsOf(called.intent!.parts)).toEqual([6]);
    expect(plan.unknown).toEqual([]);
    // The Biter's 3 and the arrival's 6, no Block: 9 lands.
    expect(plan.afterBlock).toBe(9);
    const real = act(g, s, { t: "endTurn", spend: [1 as never], optionalFirst: false });
    expect(enemyTurn(real.events)).toEqual({ hits: [3, 6], lost: 9 });
    // With nothing spent the step stays open, and only the Biter acts.
    expect(endTurnPlan(g, s, [], false)!.afterBlock).toBe(3);
  });

  it("whose move is a pick not yet rolled is left out, and named, so the tag is a floor", () => {
    const s = start(g, { case: "plan_call_picks", deck: ["plan_talk", ...Array<string>(9).fill("duck")] });
    const plan = endTurnPlan(g, s, [1 as never], false)!;
    const called = plan.actors.find((a) => a.arrival !== null)!;
    expect([called.unknown, called.acts, called.intent]).toEqual([true, false, null]);
    expect(plan.unknown).toEqual([{ why: "hiddenPick", enemy: "plan_picks", name: "Swing" }]);
    expect(plan.afterBlock).toBe(3);
    const lost = enemyTurn(act(g, s, { t: "endTurn", spend: [1 as never], optionalFirst: false }).events).lost;
    expect(lost === 5 || lost === 9).toBe(true);
  });
});
