// What the engine promises a game's rules module (core mechanic.ts; docs/yard/harness/X4-contract.md), a test for each
// member, on two small games whose modules are written against the contract alone: the cairn and the echo (fixture.ts), the
// herd and the bet (herd.ts). The line above a test says what went wrong once, or whose need the member is.

import { describe, expect, it } from "vitest";
import type { CardUid, Effect, EncSim, EventBlock, Game, GameEvent, GameState, LogEntry, Mechanic } from "@yard/core";
import { addEnemy, arrivalOrigin, caseId, changeStacks, cloneState, createLog, encSim, endTurnPlan, foundTier, legalAction, legalActions, newRun, observe, payloadForecast, rngKeys, rollCardOffer, seed, startEncounter, step, tierMark } from "@yard/core";
import { renderObservation, replayRunLog, runLogFromActions } from "@yard/protocol";
import { NO_CONTEXT, T2_DEFAULTS, encounterState, growthOrderFaults, leafValue, makeBot, publicModel, tier0Step } from "../../src/index.ts";
import type { CairnRun, CairnState, EchoState } from "./fixture.ts";
import { CHILLER, DUMMY, ECHO_STEP, LOBBER, MASON, TEND, TENDER, cairn, echo, fixture, growStackUpward, runOf, stackOf, stateOf } from "./fixture.ts";
import type { HerdState } from "./herd.ts";
import { CALLOUT, HOLLER, LASSO, RUMMAGE, WAGER, cheat, herd, herdGame } from "./herd.ts";

const STRIKE = "scaffold_strike";
const GUARD = "scaffold_guard";
const DECK = [STRIKE, GUARD, STRIKE, GUARD, STRIKE, GUARD, STRIKE, GUARD, STRIKE, GUARD];

/** A fight of `game`, its state changed by `change` before the first move. */
function fight(key: string, change: (es: EncSim) => void = () => {}, game: Game = fixture, deck: readonly string[] = DECK, tier = 0): GameState {
  return edit(encounterState(game, { caseId: caseId(`scaffold_${key}`), difficulty: "regular", soured: false, deck: deck.map((card) => ({ card: card as never, upgraded: false, tier })), relics: [], flags: [], hp: 60 }, 7), change, game);
}
const read = (s: GameState, game: Game = fixture): EncSim => encSim({ game, state: s, log: createLog(false) });
function edit(s: GameState, change: (es: EncSim) => void, game: Game = fixture): GameState {
  const c = cloneState(s);
  change(read(c, game));
  return c;
}
function act(s: GameState, key: string, game: Game = fixture): { readonly state: GameState; readonly events: readonly GameEvent[] } {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${key} was rejected`);
  return { state: r.state, events: flat(r.events) };
}
const flat = (entries: readonly (LogEntry | EventBlock)[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
const said = (events: readonly GameEvent[]): string[] => events.flatMap((e) => (e.e === "mech" ? [`${e.by}.${e.ev}`] : []));
const hand = (s: GameState): CardUid[] => read(s).enc.piles.hand.map((h) => h.uid);
/** The first card of this name in hand. */
const held = (s: GameState, card: string): CardUid => hand(s).find((u) => s.run.deck[u]!.card === card)!;
const cairnOf = (s: GameState): CairnState => stateOf<CairnState>(read(s), cairn);
const echoOf = (s: GameState): EchoState => stateOf<EchoState>(read(s), echo);
const inFight = (s: GameState, game: Game = fixture) => {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error("not a fight");
  return v;
};
const withModules = (defining: Mechanic, risk: Mechanic = echo, content: Partial<Game["content"]> = {}): Game => ({ ...fixture, content: { ...fixture.content, ...content }, rules: { ...fixture.rules, mechanics: { defining, risk } } });
/** The fixture with one foe's only move doing this. */
const moving = (foe: typeof LOBBER, effect: Effect): Game["content"]["enemies"] => {
  const def = fixture.content.enemies[foe]!;
  return { ...fixture.content.enemies, [foe]: { ...def, pattern: { ...def.pattern, actions: def.pattern.actions.map((a) => ({ ...a, effect })) } } } as Game["content"]["enemies"];
};
const tall = (height: number) => (es: EncSim): void => void (stateOf<CairnState>(es, cairn).height = height);
const owing = (es: EncSim): void => void (stateOf<EchoState>(es, echo).owed = 1);
const arrives = (es: EncSim): void => void addEnemy(es, DUMMY, { origin: arrivalOrigin(es, DUMMY), cast: null, ownStep: null, from: null });
/** The board between fights, with this many of the act's stones carried. */
function board(stones: number, game: Game = fixture): GameState {
  const s: GameState = { ...cloneState(newRun(game, { seed: seed(3), difficulty: "regular" })), screen: { screen: "board" } };
  s.run.mech = { ...s.run.mech, cairn: { act: s.run.act, stones } };
  return s;
}
const acts = (s: GameState, game: Game = fixture): string[] => legalActions(game, s).flatMap((l) => (l.action.t === "mech" ? [l.key] : []));

describe("a turn's end", () => {
  // beforeBlock (T3-contract 1): a module takes a hit before Block. What the screen says you will lose is what you lose.
  it("costs the health the screen foretold, whatever the module takes, passes or sends past Block", () => {
    const dark = withModules(cairn, echo, { enemies: moving(LOBBER, [{ op: "attack", amount: 3, times: 1, flags: ["dark"] }]) });
    const blocked = (es: EncSim): void => (tall(4)(es), void (es.enc.player.block = 10));
    // A shove that strikes the cairn twice as hard, and a lob over it; the same where the cairn takes less of it; then a lob that no Block meets.
    for (const [game, s, lost] of [[fixture, fight("flags", tall(6)), 4], [fixture, fight("flags", tall(4)), 5], [dark, fight("flags", blocked, dark), 3]] as const) {
      const after = act(s, "endTurn:", game).state;
      expect([inFight(s, game).incoming.afterBlock, s.run.hp - after.run.hp]).toEqual([lost, lost]);
    }
  });

  // endTurn.search (T3-contract 2): the menu lists one stone, and a stack of more is what the player has to find.
  it("takes any payload the module passes, listed or not, and refuses the others in the module's words", () => {
    const s = fight("first");
    const { payload } = leafValue(fixture, s, T2_DEFAULTS.weights, { steps: 0 }, false, NO_CONTEXT, T2_DEFAULTS.beam);
    expect(stackOf(payload)!.length).toBeGreaterThan(1);
    expect(legalActions(fixture, s).map((l) => l.key)).not.toContain(`endTurn:${payload}`);
    act(s, `endTurn:${payload}`);
    const [a, b, c, d] = hand(s);
    for (const no of [`${a},${b},${c},${d}`, `${a},${a}`, "999"]) expect(legalAction(fixture, s, `endTurn:${no}`), no).toBeNull();
    expect(step(fixture, s, { t: "endTurn", payload: `${a},${a}` })).toMatchObject({ ok: false, rejected: { why: "a card is stacked once" } });
  });

  // forecast and plan (T5-forecast-member, X4 check): what is shown before the turn ends is what then happens.
  it("does what the forecast and the plan named, stone by stone and with the arrival it tells", () => {
    const s = fight("first", (es) => void (stateOf<EchoState>(es, echo).noise = ECHO_STEP - 1));
    const payload = `${held(s, GUARD)},${held(s, STRIKE)}`;
    const { events } = act(s, `endTurn:${payload}`);
    const worked = events.flatMap((e) => (e.e === "mech" && e.about?.card !== undefined ? [[e.about.card, e.about.block]] : []));
    expect(payloadForecast(read(s), payload)!.map((f) => [f.card, f.at])).toEqual(worked);
    const plan = endTurnPlan(fixture, s, payload)!.mech!.map((m) => `${m.by}.${m.ev}`);
    expect(plan).toEqual(["cairn.stacked", "cairn.struck", "echo.told"]);
    expect(said(events).slice(0, 3)).toEqual(plan);
    expect(payloadForecast(read(s), "not a stack")).toBeNull();
  });

  // Order of hooks (T3-contract 8): the risk module hears the work done, and bills before the defining one's next turn.
  it("runs the defining module and then the risk module, and a turn's start the other way round", () => {
    const s = fight("first", (es) => void (stateOf<EchoState>(es, echo).noise = ECHO_STEP - 1));
    expect(said(act(s, `endTurn:${held(s, GUARD)}`).events)).toEqual(["cairn.stacked", "echo.told", "cairn.took", "echo.arrived", "cairn.stands"]);
  });

  // X4 check, 2026-12-06: the turn that won the fight was not heard, so what a run carried was short of it.
  it("is heard by the risk module when it wins the fight, too", () => {
    const tally: Mechanic = {
      ...echo,
      init: () => ({ heard: 0 }),
      run: { init: () => ({ heard: 0 }), close: (_es, s, r) => ({ heard: (r as { heard: number }).heard + (s as { heard: number }).heard }) },
      hooks: { turnEnd: (_es, s, end) => void ((s as { heard: number }).heard += end.heard.filter((e) => e.ev === "stacked").length) },
    };
    const game = withModules(cairn, tally);
    const s = fight("first", (es) => void (es.enc.enemies[0]!.hp = 1), game);
    const { state } = act(s, `endTurn:${held(s, GUARD)},${held(s, STRIKE)}`, game);
    expect([state.run.lastEncounter?.result, state.run.mech!["echo"]]).toEqual(["victory", { heard: 1 }]);
  });

  // Only Skating, T4-incoming-payload: every Tier 0 walk of that game threw, for an end that commits no card was held to
  // the screen's Incoming, which is the turn ended on the module's `none`.
  it("is held by Tier 0 to its own plan, not to that of the end that does least", () => {
    const riling: Mechanic = {
      ...cairn,
      hooks: {
        ...cairn.hooks,
        turnEnd: (es, s, end) => {
          if (end.payload !== "rile") return cairn.hooks.turnEnd!(es, s, end);
          for (const e of es.enc.enemies) changeStacks(es, { unit: "enemy", uid: e.uid }, "grit", 3);
        },
      },
      endTurn: { ...cairn.endTurn!, none: () => "rile", problem: (es, p) => (p === "rile" ? null : cairn.endTurn!.problem(es, p)), cards: (p) => (p === "rile" ? [] : cairn.endTurn!.cards(p)) },
    };
    const game = withModules(riling);
    const s = fight("first", undefined, game);
    expect(inFight(s, game).incoming.total).toBeGreaterThan(endTurnPlan(game, s, "")!.total);
    expect(tier0Step(game, s, legalAction(game, s, "endTurn:")!, false).forecastChecked).toBe(true);
  });
});

describe("a turn's start", () => {
  // draw, cardDrawn, afterDraw (T3-contract 3, last-train's T3) and turnBegun (Mothlight, 2026-12-22).
  it("draws what the module says, tells it of each card, of the hand and, once all that was stored is done, of the turn", () => {
    type Seen = { log: string[] };
    const logs = (s: unknown): string[] => (s as Seen).log;
    const hears: Mechanic = {
      ...cairn,
      init: (es, run) => ({ ...(cairn.init!(es, run) as object), log: [] }),
      hooks: {
        ...cairn.hooks,
        cardDrawn: (_es, s) => void logs(s).push("card"),
        afterDraw: (es, s) => (es.enc.player.energy++, void logs(s).push(`hand ${es.enc.piles.hand.length}`)),
        turnBegun: (es, s) => void logs(s).push(`begun, Block ${es.enc.player.block}, energy ${es.enc.player.energy}`),
      },
    };
    const game = withModules(hears);
    const stored: Effect[] = [[{ op: "block", amount: 3 }], [{ op: "scry", n: 1 }], [{ op: "block", amount: 4 }]];
    const s = fight("first", (es) => {
      tall(30)(es);
      logs(es.enc.mech!["cairn"]).length = 0;
      es.enc.delayed.push(...stored.map((effect) => ({ effect, source: { src: "case" } as const, turn: es.enc.turn + 1 })));
    }, game);
    let after = act(s, "endTurn:", game).state;
    const heard = (): string[] => logs(read(after, game).enc.mech!["cairn"]);
    // Tall, so a sixth card; and the look at the pile waits for an answer before the turn has begun.
    expect(heard()).toEqual([...Array<string>(6).fill("card"), "hand 6"]);
    while (read(after, game).enc.pending !== null) after = act(after, legalActions(game, after)[0]!.key, game).state;
    expect(heard().at(-1)).toBe("begun, Block 7, energy 1");
    expect(hand(act(fight("first"), "endTurn:").state)).toHaveLength(5);
  });

  // An arrival (T3-contract 5) comes as told and acts a turn later; a room cleared first is won without it.
  it("brings in what a module told, which acts a turn later, and nothing once the room is cleared", () => {
    const { state } = act(fight("first", owing), "endTurn:");
    expect(read(state).enc.enemies.map((e) => e.justIn)).toEqual([false, true]);
    expect(act(state, "endTurn:").events.filter((e) => e.e === "hit" && e.target.unit === "player")).toHaveLength(1);
    const s = fight("first", (es) => (owing(es), void (es.enc.enemies[0]!.hp = 1)));
    const won = act(s, `endTurn:${held(s, STRIKE)}`);
    expect(won.state.run.lastEncounter?.result).toBe("victory");
    expect(won.events.some((e) => e.e === "arrived")).toBe(false);
  });
});

describe("a fight's start", () => {
  // init (delve's opening; X4b's nits): a module may order the draw pile, and never change what is in it.
  it("lets a module order the draw pile and stops one that changes a card in it", () => {
    const opening = (put: (es: EncSim) => void): Game => withModules({ ...cairn, init: (es, run) => (put(es), cairn.init!(es, run)) });
    const guards = (es: EncSim): CardUid[] => es.enc.piles.unseen.filter((u) => es.run.deck[u]!.card === GUARD);
    const first = opening((es) => void (es.enc.piles.unseen = [...guards(es), ...es.enc.piles.unseen.filter((u) => !guards(es).includes(u))]));
    const s = fight("first", undefined, first);
    expect(hand(s).map((u) => s.run.deck[u]!.card)).toEqual(Array(5).fill(GUARD));
    const thief = opening((es) => void es.enc.piles.unseen.pop());
    const forger = opening((es) => void (es.run.deck[guards(es)[0]!] = { ...es.run.deck[guards(es)[0]!]!, card: STRIKE as never }));
    for (const game of [thief, forger]) expect(() => fight("first", undefined, game)).toThrow(/init changed the cards in the draw pile/);
  });

  // run (T3-contract 4): what a fight leaves in the run is what the next one starts from, and its reward is paid.
  it("reads what the last fights left in the run", () => {
    const s = fight("first", (es) => (Object.assign(stateOf<CairnState>(es, cairn), { height: 7, stacked: 10 }), void (es.enc.enemies[0]!.hp = 1)));
    const plain = fight("first", (es) => void (es.enc.enemies[0]!.hp = 1));
    const [won, bare] = [s, plain].map((x) => act(x, `endTurn:${held(x, STRIKE)}`).state) as [GameState, GameState];
    expect(won.run.gold - bare.run.gold).toBe(7);
    expect(runOf<CairnRun>(won.run, cairn).stones).toBe(10);
    const next = (stones: number): number => {
      const at = board(stones);
      startEncounter({ game: fixture, state: at, log: createLog(false) }, { caseId: caseId("scaffold_first"), soured: false, street: null });
      return cairnOf(at).height;
    };
    expect([next(0), next(10)]).toEqual([0, 2]);
  });
});

describe("a cleared room", () => {
  const answering = (more: Partial<Mechanic["cleared"] & object> = {}): Mechanic => ({
    ...echo,
    cleared: { most: 1, say: (es, s) => { const e = s as unknown as EchoState; if (e.owed > 0) (e.owed = 0), arrives(es); }, ...more },
  });
  const felled = (es: EncSim): void => es.enc.enemies.forEach((e) => (e.hp = 1));
  const strike = (s: GameState, game: Game): GameState => act(s, `endTurn:${held(s, STRIKE)}`, game).state;

  // cleared (T4-won-fight): a module may bring in what it told as the room would end. X4c check: the screen said both that
  // one more comes in and that beating those standing wins the fight.
  it("is held open by what a module told, and the screen says so before", () => {
    const game = withModules(cairn, answering());
    const [told, not] = [fight("first", (es) => (owing(es), felled(es)), game), fight("first", felled, game)];
    expect(strike(told, game).screen.screen).toBe("encounter");
    expect(strike(not, game).run.lastEncounter?.result).toBe("victory");
    const last = "The last of them are in";
    expect([told, not].map((s) => renderObservation(observe(game, s)).includes(last))).toEqual([false, true]);
    // The fixture's own echo has no such say, but owes one all the same: it comes with the next turn.
    expect(renderObservation(observe(fixture, fight("first", (es) => (owing(es), es.enc.waves.forEach((w) => (w.came = Math.max(1, w.came)))))))).not.toContain(last);
  });

  it("is held no more often than the module's `most`, by one module at a time, which hears the work that cleared it", () => {
    const always = withModules(cairn, answering({ most: 2, say: arrives }));
    let s = strike(fight("first", felled, always), always);
    let holds = 1;
    for (; s.screen.screen === "encounter" && holds < 9; holds++) s = strike(edit(s, felled, always), always);
    expect(holds).toBe(3);
    const both = withModules({ ...cairn, cleared: { most: 1, say: arrives } }, answering({ say: arrives }));
    expect(read(strike(fight("first", felled, both), both), both).enc.enemies).toHaveLength(1);
    const hears = withModules(cairn, answering({ say: (es, _s, heard) => void (heard.some((h) => h.ev === "stacked") && arrives(es)) }));
    const at = fight("first", felled, hears);
    expect(act(at, `endTurn:${held(at, GUARD)},${held(at, STRIKE)}`, hears).state.screen.screen).toBe("encounter");
    expect(strike(at, hears).run.lastEncounter?.result).toBe("victory");
  });
});

describe("a foe", () => {
  // intentHidden (T3-contract 6).
  it("whose intent the module hides shows none, and the count of what comes leaves it out", () => {
    const [low, high] = [inFight(fight("pair")), inFight(fight("pair", tall(4)))];
    expect([low, high].map((v) => v.enemies.map((e) => e.intentHidden === true))).toEqual([[false, true], [false, false]]);
    expect(low.incoming.total).toBeLessThan(high.incoming.total);
  });

  // enemyOp (X4b 5) and mend (T4-mend-enemy).
  it("does to the module, and mends of another, what its intent said", () => {
    const chilled = fight("chill", tall(5));
    expect(inFight(chilled).enemies[0]!.intent!.parts).toMatchObject([{ part: "mech", by: "cairn", ev: "chill", n: 2 }]);
    const after = act(chilled, "endTurn:").state;
    expect([cairnOf(after).height, after.run.hp]).toEqual([3, chilled.run.hp]);
    for (const down of [TEND + 3, TEND - 2, 0]) {
      const s = fight("tend", (es) => (tall(4)(es), void (es.enc.enemies[0]!.hp -= down)));
      const [part] = inFight(s).enemies.find((e) => e.enemy === TENDER)!.intent!.parts;
      const mended = read(act(s, "endTurn:").state).enc.enemies[0]!.hp - read(s).enc.enemies[0]!.hp;
      expect([part, mended]).toEqual([expect.objectContaining({ part: "mend", amount: Math.min(TEND, down) }), Math.min(TEND, down)]);
    }
  });
});

describe("a card's tier", () => {
  // tier in place of upgraded (T3-contract 7); T4-tier-word: a game that starts above tier 0 showed its whole starter as
  // upgraded; T5-found-tier: its found cards came in below its starter.
  it("is raised one at a time to the game's top, weighs as the module says, and counts from the starter's", () => {
    const uid = Object.values(board(0).run.deck)[0]!.uid;
    const study: GameState = { ...board(0), screen: { screen: "study", left: 3 } };
    const twice = act(act(study, `upgrade:${uid}`).state, `upgrade:${uid}`).state;
    expect(twice.run.deck[uid]!.tier).toBe(2);
    expect(legalAction(fixture, twice, `upgrade:${uid}`)).toBeNull();
    const weighs = [0, 1, 2].map((tier) => fight("first", undefined, fixture, DECK, tier)).map((s) => cairnOf(act(s, `endTurn:${held(s, GUARD)}`).state).stacked);
    expect(weighs).toEqual([1, 2, 3]);
    const { tierWord: _, ...plain } = cairn;
    const slate = withModules(plain, echo, { tuning: { ...fixture.content.tuning, starterTier: 1 } });
    expect([1, 2].map((t) => tierMark(slate, slate.content.cards[STRIKE as never]!, t).plus)).toEqual([0, 1]);
    expect(foundTier(slate)).toBe(1);
    const run = cloneState(newRun(slate, { seed: seed(5), difficulty: "regular" })).run;
    for (let i = 0; i < 10; i++) for (const o of rollCardOffer(slate, run, rngKeys.offer(`x/${i}` as never), "normal")) expect(o.tier).toBeGreaterThanOrEqual(1);
  });

  // cardText (X4b 3): the hand said what the card's face would do, which is nothing in a game whose module fires it.
  it("is in the module's words for what the card does, in hand and one tier up", () => {
    const strike = inFight(fight("first")).hand.find((h) => h.card === STRIKE)!;
    const words = (tier: number) => cairn.cardText!(fixture, fixture.content.cards[STRIKE as never]!, tier);
    expect([strike.text, strike.upgrade?.to.text]).toEqual([words(0), words(1)]);
  });
});

describe("between fights", () => {
  // hub (X4b 2, delve's forge; T5: it was not offered on a day a lead must be followed, nor beside a reward).
  it("a module's act is offered wherever the day stands, is paid, and leaves the screen as it was", () => {
    const [act0] = fixture.content.acts;
    const forced = board(MASON);
    forced.run.day = fixture.content.economy.daysPerAct - 1;
    forced.run.leads = [{ lead: act0!.midpoint as never, lastDay: forced.run.day, soured: false }];
    const reward: GameState = { ...board(MASON), screen: { screen: "reward", queue: [{ choice: "card", options: [{ card: GUARD as never, tier: 0 }] }], later: [], followUps: [], bossClosed: false } };
    for (const s of [board(MASON), forced, reward]) {
      const [key] = acts(s);
      const { state } = act(s, key!);
      expect(state.run.deck[Number(key!.split(":")[2]) as CardUid]!.tier).toBe(1);
      expect([runOf<CairnRun>(state.run, cairn).stones, state.screen, state.run.day]).toEqual([0, s.screen, s.run.day]);
    }
    expect(acts(board(MASON - 1))).toEqual([]);
  });

  it("the act is in the run's log, and the log plays again to the same state", () => {
    const player = makeBot(fixture, { bot: "t2" });
    player.reset();
    let s = newRun(fixture, { seed: seed(11), difficulty: "regular" });
    const keys: string[] = [];
    while (s.screen.screen !== "over" && !keys.some((k) => k.startsWith("mech:"))) {
      keys.push(player.decide(observe(fixture, s), publicModel(fixture, s)).key);
      s = act(s, keys.at(-1)!).state;
    }
    expect(keys.at(-1)).toMatch(/^mech:cairn:/);
    const built = runLogFromActions(fixture, { runId: "run-hub", playerId: "player-test-0001", who: { kind: "bot", name: "t2" }, commit: null, startedAt: null, setup: { seed: 11, difficulty: "regular", coldOpen: s.run.coldOpen } }, "live", keys.map((key) => ({ key })));
    if (!built.ok) throw new Error(built.reason);
    const again = replayRunLog(fixture, built.log);
    expect(again.ok && JSON.stringify(again.state)).toBe(JSON.stringify(s));
  });
});

// L62, the owner's games' own rule: a risk module writes none of the defining module's state, wherever it is called.
// X4's and X4b's checks found members that ran outside the comparison.
describe("a risk module that writes the defining module's state is stopped", () => {
  const write = (es: EncSim): void => tall(9)(es);
  const stones = (run: GameState["run"]): void => void ((run.mech!["cairn"] as unknown as { stones: number }).stones = 0);
  const hooked = (hook: "turnStart" | "turnEnd" | "afterDraw" | "cardDrawn" | "turnBegun"): Partial<Mechanic> => ({ hooks: { ...echo.hooks, [hook]: write } });
  const turn = (game: Game): unknown => act(fight("first", undefined, game), "endTurn:", game);
  const shrieks = { enemies: moving(CHILLER, [{ op: "mech", id: "echo", ev: "shriek", n: 1 }]) };
  const hub = (menu: Mechanic["hub"] & object): Partial<Mechanic> => ({ hub: menu });
  const cases: readonly (readonly [member: string, risk: Partial<Mechanic>, does: (game: Game) => unknown, content?: Partial<Game["content"]>])[] = [
    ["init", { init: (es, run) => (write(es), echo.init!(es, run)) }, turn],
    ["observe", { observe: (es, s) => (write(es), echo.observe!(es, s)) }, (game) => observe(game, fight("first", undefined, game))],
    ["turnStart", hooked("turnStart"), turn],
    ["cardDrawn", hooked("cardDrawn"), turn],
    ["afterDraw", hooked("afterDraw"), turn],
    ["turnBegun", hooked("turnBegun"), turn],
    ["turnEnd", hooked("turnEnd"), turn],
    ["enemyOp", { enemyOp: { apply: write, text: () => "shrieks" } }, (game) => act(fight("chill", undefined, game), "endTurn:", game), shrieks],
    ["cleared", { cleared: { most: 1, say: write } }, (game) => { const s = fight("first", (es) => void (es.enc.enemies[0]!.hp = 1), game); return act(s, `endTurn:${held(s, STRIKE)}`, game); }],
    ["hub.menu", hub({ menu: (_g, run) => (stones(run), []), apply: (_sim, r) => r ?? null }), (game) => legalActions(game, board(MASON))],
    ["hub.apply", hub({ menu: () => [{ payload: "x", name: "shout", price: "nothing" }], apply: (sim, r) => (stones(sim.state.run), r ?? null) }), (game) => act(board(MASON), "mech:echo:x", game)],
  ];
  for (const [member, risk, does, content = {}] of cases) it(`in ${member}`, () => {
    expect(() => does(withModules(cairn, { ...echo, ...risk }, content))).toThrow(new RegExp(`^L62: the risk module echo wrote the defining module cairn's state in ${member.replace(".", "\\.")}`));
  });
  it("in cardOp", () => {
    const game: Game = { ...herdGame, rules: { ...herdGame.rules, mechanics: { defining: herd, risk: cheat } } };
    const s = fight("first", undefined, game, Array<string>(5).fill(WAGER));
    expect(() => act(s, `play:${hand(s)[0]}`, game)).toThrow(/^L62: .* in cardOp/);
  });
});

describe("the state a step or a screen was given", () => {
  // X4, 2026-12-06: the clone shared a module's state, so reading the screen knocked the real cairn down. T5-out-shared,
  // 2026-12-10: it shared the list of cards played this turn, and no run of the third game could be played again.
  it("is as it was, the modules' state and the cards played this turn too", () => {
    const s = fight("flags", tall(6));
    const before = JSON.stringify(s);
    observe(fixture, s);
    act(s, "endTurn:");
    expect(JSON.stringify(s)).toBe(before);
    let t = fight("first", undefined, herdGame, Array<string>(10).fill(LASSO));
    for (let i = 0; i < 3; i++) {
      const was = JSON.stringify(t);
      const next = act(t, `play:${hand(t)[0]}`, herdGame).state;
      expect(JSON.stringify(t)).toBe(was);
      t = next;
    }
  });
});

describe("a player that searches", () => {
  const best = (game: Game, s: GameState, beam = T2_DEFAULTS.beam) => leafValue(game, s, T2_DEFAULTS.weights, { steps: 0 }, false, NO_CONTEXT, beam);
  const kinds = (s: GameState, payload: string): string[] => stackOf(payload)!.map((u) => s.run.deck[u]!.card);

  // value (X4b 1, 2026-12-07): no player saw what a module's state was worth, so delve's never dug.
  it("sees what a module's state is worth, in a fight it wins and in one that goes on", () => {
    const [{ value: _c, ...mute }, { value: _e, ...still }] = [cairn, echo];
    const blind = withModules(mute, still);
    const won = fight("first", (es) => void (es.enc.enemies[0]!.hp = 1));
    expect(kinds(won, best(fixture, won).payload)).toEqual(expect.arrayContaining([GUARD, STRIKE]));
    expect(kinds(won, best(blind, won).payload)).toEqual([STRIKE]);
    // One more stone tells an arrival.
    const open = fight("first", (es) => void (stateOf<EchoState>(es, echo).noise = ECHO_STEP - 1), fixture, Array<string>(10).fill(GUARD));
    expect([fixture, blind].map((g) => kinds(open, best(g, open).payload).length)).toEqual([0, 3]);
  });

  // LN90, delve: a payload grown at one end only loses the card laid first for the one after it.
  it("finds a set-up card under its pay-off, and a module that grows a payload at one end only is told so", () => {
    const grown = (grow: (es: EncSim, payload: string) => string[]): Game => withModules({ ...cairn, endTurn: { ...cairn.endTurn!, search: { ...cairn.endTurn!.search, grow } } });
    const upward = grown(growStackUpward);
    const downward = grown((es, p) => growStackUpward(es, p).map((x) => [x.split(",").at(-1)!, ...x.split(",").slice(0, -1)].join(",")));
    const faults = [fixture, upward, downward].map((g) => new Set(growthOrderFaults(g).map((f) => /no card (before|after)/.exec(f.message)?.[1])));
    expect(faults).toEqual([new Set(), new Set(["before"]), new Set(["after"])]);
    const s = fight("first", undefined, fixture, [STRIKE, STRIKE, GUARD, GUARD, GUARD]);
    expect(kinds(s, best(fixture, s, 1).payload)).toEqual([GUARD, STRIKE, STRIKE]);
    expect(best(upward, s, 2).value).toBeLessThan(best(fixture, s, 1).value);
  });

  it("plays every fight of the game to its end", () => {
    for (const bot of ["greedy", "t2"] as const) {
      const ends = ["first", "pair", "last", "flags"].map((key) => {
        const player = makeBot(fixture, { bot });
        player.reset();
        let s = fight(key);
        for (let n = 0; s.screen.screen === "encounter" && n < 400; n++) s = act(s, player.decide(observe(fixture, s), publicModel(fixture, s)).key).state;
        return s.run.lastEncounter?.result;
      });
      expect(ends, bot).toContain("victory");
      expect(ends, bot).not.toContain(undefined);
    }
  });
});

// The third game's asks (T3-zero-say, T3-caged, T3-card-aim, T3-played-out), on the herd.
describe("a game whose foes stay at 0 until the module takes them", () => {
  const STRIKES = Array<string>(10).fill(STRIKE);
  const down = (es: EncSim): void => es.enc.enemies.forEach((e) => (e.hp = 0));

  it("keeps a foe at 0 on the board, where it acts and no card can be aimed at it", () => {
    const s = fight("first", (es) => void (es.enc.enemies[0]!.hp = 1), herdGame, STRIKES);
    const [foe] = read(s, herdGame).enc.enemies;
    const { state } = act(s, `play:${hand(s)[0]}:e${foe!.uid}`, herdGame);
    expect(read(state, herdGame).enc.enemies.map((e) => [e.uid, e.hp])).toEqual([[foe!.uid, 0]]);
    expect(legalActions(herdGame, state).some((l) => l.action.t === "play")).toBe(false);
    expect(act(state, "endTurn:wait", herdGame).state.run.hp).toBeLessThan(state.run.hp);
  });

  it("wins as the module takes the last of them, and never takes the wave that comes in as it does", () => {
    const close = (key: string) => act(fight(key, down, herdGame, STRIKES), "endTurn:close", herdGame).state;
    for (const key of ["first", "pair", "last"]) expect(close(key).run.lastEncounter?.result, key).toBe("victory");
    expect(read(close("wave"), herdGame).enc.enemies.map((e) => e.hp > 0)).toEqual([true]);
  });

  it("hears whom a card was aimed at, and keeps a card played this turn out of the turn's shuffle", () => {
    const heard = fight("pair", undefined, herdGame, [CALLOUT, CALLOUT, CALLOUT, HOLLER, HOLLER]);
    const foe = read(heard, herdGame).enc.enemies[1]!.uid;
    const aimed = act(act(heard, `play:${held(heard, CALLOUT)}:e${foe}`, herdGame).state, `play:${held(heard, HOLLER)}`, herdGame).state;
    expect((read(aimed, herdGame).enc.mech!["herd"] as unknown as HerdState).heard.map((h) => h.target)).toEqual([foe, null]);
    const s = fight("first", (es) => {
      const { piles } = es.enc;
      const all = Object.values(es.run.deck).map((c) => c.uid);
      Object.assign(piles, { hand: all.slice(0, 2).map((uid) => ({ uid, paired: false })), unseen: [], discard: all.slice(2) });
    }, herdGame, [LASSO, RUMMAGE, LASSO, LASSO]);
    const played = held(s, LASSO);
    const { state, events } = act(act(s, `play:${played}`, herdGame).state, `play:${held(s, RUMMAGE)}`, herdGame);
    const [shuffled] = events.flatMap((e) => (e.e === "shuffled" ? [e.order] : []));
    expect(shuffled).toHaveLength(2);
    expect([shuffled!.includes(played), read(state, herdGame).enc.piles.discard.includes(played)]).toEqual([false, true]);
  });
});
