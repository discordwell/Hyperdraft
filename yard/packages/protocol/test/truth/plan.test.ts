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
import { actionId, coming, endTurnPlan, enemyId, legalActions, observe, parseSpendPayload, spendAction, step } from "@yard/core";
import { act, caseOf, encounterOf, enemy, flat, gameWith, noir, rand, randomAction, randomSetup, skill, start } from "./helpers.ts";

const ENCOUNTERS = Number(process.env["YARD_TRUTH_ENCOUNTERS"] ?? 80);

/** Every event in order, with the list it sits in and whether it is inside the enemy turn. */
type Placed = { readonly e: GameEvent; readonly parent: readonly LogEntry[]; readonly inEnemyTurn: boolean };
function placedEvents(entries: readonly LogEntry[], inEnemyTurn = false, out: Placed[] = []): Placed[] {
  for (const e of entries) {
    if ("block" in e) placedEvents(e.children, inEnemyTurn || e.block === "enemyTurn", out);
    else out.push({ e, parent: entries, inEnemyTurn });
  }
  return out;
}

/** Every hit on you in the enemy turn, in order; those before it, as your turn ends (a card you still hold, the car you are in); and the HP you lost to both. */
function enemyTurn(blocks: readonly EventBlock[]): { readonly hits: number[]; readonly beforeThem: number[]; readonly lost: number } {
  const hits: number[] = [];
  const beforeThem: number[] = [];
  let lost = 0;
  const walk = (entries: readonly LogEntry[], inTurn: boolean) => {
    for (const x of entries) {
      if ("block" in x) walk(x.children, inTurn || x.block === "enemyTurn");
      else if (inTurn) visit(x);
      else if (x.e === "hit" && x.target.unit === "player") {
        beforeThem.push(x.amount);
        lost += x.amount - x.absorbed;
      }
    }
  };
  // Changing places is no blow: its own chip shows the health you will have (the Funhouse), so the tag leaves it out.
  let places = false;
  const visit = (e: GameEvent) => {
    if (e.e === "hit" && e.target.unit === "player") hits.push(e.amount);
    if (e.e === "mech" && e.ev === "trade") places = true;
    else if (e.e === "hp" && e.unit.unit === "player" && places) places = false;
    else if (e.e === "hp" && e.unit.unit === "player" && e.delta < 0) lost -= e.delta;
  };
  walk(blocks, false);
  return { hits, beforeThem, lost };
}

/** Plays, or ends the turn spending as much as it can, so cases reach their last steps and close. */
function advance(r: ReturnType<typeof rand>, legal: readonly LegalAction[]): LegalAction {
  const ends = legal.filter((l) => l.action.t === "endTurn");
  const most = Math.max(0, ...ends.map((l) => (l.action.t === "endTurn" ? parseSpendPayload(l.action.payload)!.spend.length : 0)));
  const big = ends.filter((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === most);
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
          const plan = endTurnPlan(noir, s, l.action.payload);
          if (plan === null) {
            bad.push(`seed ${i}: a legal end of turn had no plan`);
            continue;
          }
          const real = step(noir, s, l.action);
          if (!real.ok) throw new Error("rejected");
          const got = enemyTurn(real.events);
          const lands = coming(plan);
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
          // A fall from Bleeding as the next turn starts (Act 3's Pale Crawler bleeds you 2 a bite) is after the enemy turn the
          // tag is about, and the screen shows it apart (the forecast's bleedNext).
          if (real.state.run.hp <= 0 && hpBefore - got.lost > 0) continue;
          if (real.state.run.hp <= 0) {
            lethal++;
            // A hidden intent or a pick not rolled is left out of the tag (below), so the tag is then only a floor.
            if (plan.unknown.length === 0 && lands.afterBlock < hpBefore) bad.push(`${at}: you fall with ${hpBefore} HP, and the tag says ${lands.afterBlock}`);
            continue;
          }
          if (plan.unknown.length > 0) {
            floors++;
            // What you find out by ending the turn may close the case (Knock Three Times: the last knock was right).
            if (plan.unknown.some((u) => u.why === "foundOut") && real.state.screen.screen !== "encounter") continue;
            // A pick not yet rolled or a hidden intent is left out: what lands is at least the known part.
            if (plan.unknown.every((u) => u.why !== "unseenCard") && got.lost < lands.afterBlock) bad.push(`${at}: lost ${got.lost}, under the floor ${lands.afterBlock}`);
            continue;
          }
          if (JSON.stringify(got.hits) !== JSON.stringify(shownHits(plan))) bad.push(`${at}: chips ${JSON.stringify(shownHits(plan))}, landed ${JSON.stringify(got.hits)}`);
          if (got.lost !== lands.afterBlock) bad.push(`${at}: the tag ${lands.afterBlock}, lost ${got.lost}`);
          if (lands.total !== [...got.beforeThem, ...got.hits].reduce((a, b) => a + b, 0)) bad.push(`${at}: total ${lands.total}, hits ${[...got.beforeThem, ...got.hits].join("+")}`);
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
    // A step's call or a cleared room at the end of the turn brings someone in (just in since rule 54: the plan shows them
    // landing nothing): the case the old screen missed.
    expect(arrivals).toBeGreaterThan(0);
    expect(floors).toBeLessThan(checked);
    expect(lethal).toBeLessThan(checked / 10);
  });

  // The game check (2026-12-04, question 2): the tell was read before your end-of-turn spend, so a fill in the spend
  // changed who came with no screen between (blocking the coal chute: the tell said 2 rats, 3 came). Ruling 24 fixes who
  // a told wave brings as its tell first shows, so the screen draws the observation's tell whatever is staged, and hides
  // it only where END TURN's plan brings that wave in now or closes the case (encounter/WayChips.tsx). So at every legal
  // spend the wave brings exactly who its tell names, or fewer where the tell shows rule 55's cap, and it comes in now
  // exactly when the plan shows it among the actors.
  it("says, at every legal spend, who the told wave brings: its tell's enemies, fewer only under the cap it shows, and now only where the plan brings it", () => {
    let told = 0;
    let cut = 0;
    let capped = 0;
    const bad: string[] = [];
    // Random encounters, and the two rooms whose fills change the board before the wave or whose cap cuts it.
    const setups = (i: number, r: ReturnType<typeof rand>) => (i % 3 === 0 ? randomSetup(noir, r) : { ...randomSetup(noir, r), caseId: (i % 3 === 1 ? "rats_in_the_coal_cellar_act1" : "wine_cellar") as never });
    const sorted = (xs: readonly string[]) => JSON.stringify([...xs].sort());
    for (let i = 0; i < ENCOUNTERS; i++) {
      const r = rand(95_000_000 + i);
      let s: GameState = encounterOf(noir, { ...setups(i, r), hp: 999 }, 95_000_000 + i);
      for (let n = 0; n < 40 && s.screen.screen === "encounter"; n++) {
        const legal = legalActions(noir, s);
        const tell = (observe(noir, s).screen as EncounterView).scene.tell;
        if (tell !== null) {
          const said = tell.arrivals.flatMap((a) => Array<string>(a.count).fill(a.enemy));
          if (tell.upTo !== null) capped++;
          for (const l of legal) {
            if (l.action.t !== "endTurn") continue;
            const plan = endTurnPlan(noir, s, l.action.payload)!;
            const real = step(noir, s, l.action);
            if (!real.ok) throw new Error("rejected");
            const events = placedEvents(real.events);
            const at = `seed ${i} turn ${(s.screen as { enc: { turn: number } }).enc.turn} ${l.key}`;
            const w = events.findIndex((x) => x.e.e === "waveIn" && x.e.wave === tell.wave);
            const inNow = plan.actors.some((a) => a.arrival !== null && a.arrival.wave === tell.wave);
            // A plan that closes the case ends the encounter in this step. The told wave may still come in on the way and
            // fall in the same step (the doubled pool's merge, 2026-12-20: in the coal cellar Closing Argument's hit on the
            // filled step clears the room, the told rats come in, and Cut Me In's hit on the spend clears them too): the
            // screen shows the case closing and no tell, and nobody is left to act. Before, nothing your spend set off could
            // clear a room, and this line read "the plan closes the case, and the told wave came".
            if (plan.closes && real.state.screen.screen === "encounter") bad.push(`${at}: the plan closes the case, and the encounter goes on`);
            if (w < 0) continue;
            const why = (events[w]!.e as { why: string }).why;
            // A wave that comes during the enemy turn (on its turn, or a room the enemy turn cleared: Bleeding ticking out
            // the last man, 2026-12-06's The Long Con) comes before your next turn either way; only one your spend brings
            // in comes now, before the enemy turn.
            const now = !events[w]!.inEnemyTurn && why !== "turn";
            if (!plan.closes && inNow !== now) bad.push(`${at}: the plan ${inNow ? "brings the told wave in now" : "leaves it for its turn"}, and it came ${why}`);
            told++;
            const came: string[] = [];
            // The wave's own arrivals: the ones beside its waveIn, not a Scene's summon that follows in a block of its own.
            // What meets them as they come (the Duchess bites each) lies between them.
            for (let k = w + 1; events[k]?.parent === events[w]!.parent && events[k]!.e.e !== "waveIn"; k++) {
              if (events[k]!.e.e === "arrived") came.push((events[k]!.e as { def: string }).def);
            }
            if (sorted(came) === sorted(said)) continue;
            const over = came.some((e) => came.filter((x) => x === e).length > said.filter((x) => x === e).length);
            if (tell.upTo === null || over) bad.push(`${at}: the tell says ${said.join(",")}${tell.upTo === null ? "" : ` up to ${tell.upTo}`}, came ${came.join(",")}`);
            else cut++;
          }
        }
        const res = step(noir, s, randomAction(r, legal).action, { events: false });
        if (!res.ok) throw new Error("rejected");
        s = res.state;
      }
    }
    expect(bad.slice(0, 10)).toEqual([]);
    expect(told).toBeGreaterThan(100);
    // The cellars' six: a cap shown, and a wave it cut, in these runs.
    expect(capped).toBeGreaterThan(0);
    expect(cut).toBeGreaterThan(0);
  });

  it("is the observation's intents and Incoming when nothing is spent", () => {
    for (let i = 0; i < 40; i++) {
      const r = rand(94_000_000 + i);
      let s: GameState = encounterOf(noir, randomSetup(noir, r), 94_000_000 + i);
      for (let n = 0; n < 20 && s.screen.screen === "encounter"; n++) {
        const legal = legalActions(noir, s);
        if (legal.some((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 0)) {
          const o = observe(noir, s).screen as EncounterView;
          const plan = endTurnPlan(noir, s, "")!;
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

// A step whose on-fill calls a wave of one enemy. It comes in during your turn, so it is just in (rule 54, 2026-12-06,
// BRIEF 5.8: "they should not attack right away"): it lands nothing in the coming enemy turn, and shows its move for the
// one after, known with a fixed opener, not yet rolled with a pick (rule 48), which leaves nothing of what lands unknown.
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
  it("is just in: it shows its fixed opener over its waiting figure for the turn after, and the tag leaves it out", () => {
    const s = start(g, { case: "plan_call_opens", deck: ["plan_talk", ...Array<string>(9).fill("duck")] });
    const plan = endTurnPlan(g, s, "1")!;
    const called = plan.actors.find((a) => a.arrival !== null)!;
    expect(called.arrival).toMatchObject({ enemy: "plan_opens", waiting: 0 });
    expect([called.justIn, called.acts, called.hits]).toEqual([true, false, 0]);
    expect(hitsOf(called.intent!.parts)).toEqual([6]);
    expect(plan.unknown).toEqual([]);
    // Only the Biter's 3 lands, no Block.
    expect(plan.afterBlock).toBe(3);
    const real = act(g, s, spendAction([1 as never]));
    expect(enemyTurn(real.events)).toEqual({ hits: [3], beforeThem: [], lost: 3 });
    // On the next turn it is just in no more, and its Swing 6 lands with the Biter's 3.
    expect(endTurnPlan(g, real.state, "")!.afterBlock).toBe(9);
    expect(enemyTurn(act(g, real.state, spendAction([])).events)).toEqual({ hits: [3, 6], beforeThem: [], lost: 9 });
  });

  it("whose move is a pick not yet rolled shows no move, and nothing of what lands is unknown", () => {
    const s = start(g, { case: "plan_call_picks", deck: ["plan_talk", ...Array<string>(9).fill("duck")] });
    const plan = endTurnPlan(g, s, "1")!;
    const called = plan.actors.find((a) => a.arrival !== null)!;
    expect([called.justIn, called.unknown, called.acts, called.intent]).toEqual([true, true, false, null]);
    expect(plan.unknown).toEqual([]);
    expect(plan.afterBlock).toBe(3);
    expect(enemyTurn(act(g, s, spendAction([1 as never])).events).lost).toBe(3);
  });
});
