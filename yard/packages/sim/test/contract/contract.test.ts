// X4: the mechanic contract (core mechanic.ts), proved on a fixture game whose two modules are written only against
// it (fixture.ts). Each of the eight things of ask T3-contract has a test here that fails without its extension point;
// the risk module is shown to write none of the defining module's state, and a planted write is caught; the text game
// and the sim's greedy and searching players play whole fights of it.

import { describe, expect, it } from "vitest";
import type { Action, CardUid, EncSim, EventBlock, Game, GameEvent, GameState, LogEntry, Mechanic, Words } from "@yard/core";
import { MIDPOINT_DAY, SCHEMA, addEnemy, arrivalOrigin, cardLabel, caseId, cloneState, coreOps, createLog, eliteDays, encSim, endTurnPlan, firstEliteBy, foundTier, goldMid, hesitate, legalAction, legalActions, mechValue, migrateSave, mustFollow, newRun, observe, payloadForecast, rngKeys, rollCardOffer, runTurnStart, seed, startEncounter, startPlayerTurn, step, tierMark, unusedParts } from "@yard/core";
import { noir } from "@yard/content-noir";
import { actionNames, narrate, parseCommand, renderObservation, replayRunLog, runLogFromActions } from "@yard/protocol";
import type { EncounterSetup } from "../../src/index.ts";
import { NO_CONTEXT, T2_DEFAULTS, encounterState, evaluate, leafValue, makeBot, publicModel, runChoice } from "../../src/index.ts";
import type { CairnRun, CairnState, EchoState } from "./fixture.ts";
import { CHILLER, DUMMY, ECHO_STEP, LOBBER, MASON, TEND, TENDER, TIER_WORDS, TOPPLER, arrivalCost, cairn, echo, fixture, runOf, stackOf, stateOf } from "./fixture.ts";

const CASE = (key: string) => caseId(`scaffold_${key}`);
const STRIKE = "scaffold_strike";
const GUARD = "scaffold_guard";

/** A fight of the fixture game: the case, and a deck of strikes and guards (or `deck`), on a seed. */
function fight(key: string, deck: readonly string[] = [STRIKE, GUARD, STRIKE, GUARD, STRIKE, GUARD, STRIKE, GUARD, STRIKE, GUARD], runSeed = 7, game: Game = fixture): GameState {
  const setup: EncounterSetup = { caseId: CASE(key), difficulty: "regular", soured: false, deck: deck.map((card) => ({ card: card as never, upgraded: false })), relics: [], flags: [], hp: 60 };
  return encounterState(game, setup, runSeed);
}

/** The state's encounter, as a read-only sim (the log off). */
const read = (s: GameState, game: Game = fixture): EncSim => encSim({ game, state: s, log: createLog(false) });

/** A copy of `s` with the cairn's or the echo's state changed. */
function edit(s: GameState, change: (es: EncSim) => void): GameState {
  const c = cloneState(s);
  change(read(c));
  return c;
}

function act(s: GameState, key: string, game: Game = fixture): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${key} was rejected`);
  return { state: r.state, events: r.events };
}

function flat(entries: readonly LogEntry[]): GameEvent[] {
  return entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
}

const mechEvents = (events: readonly EventBlock[]) => flat(events).flatMap((e) => (e.e === "mech" ? [`${e.by}.${e.ev}`] : []));
const hand = (s: GameState): CardUid[] => read(s).enc.piles.hand.map((h) => h.uid);
const cardOf = (s: GameState, uid: CardUid): string => s.run.deck[uid]!.card;

describe("ask 1: a step before Block where a module takes the hit, with flags on the hit", () => {
  // The Toppler shoves for 4 with `topple`, the Lobber lobs for 3 with `over`; the cairn stands 6 tall.
  const s0 = edit(fight("flags"), (es) => void (stateOf<CairnState>(es, cairn).height = 6));

  it("the cairn takes a toppling hit twice as hard, an `over` hit passes it, and HP loses only what passed", () => {
    const hp = s0.run.hp;
    const { state, events } = act(s0, "endTurn:");
    const hits = flat(events).filter((e) => e.e === "hit" && e.target.unit === "player");
    // Shove 4, toppling: the cairn takes 8 of its 6, so 3 of the 4 are taken and 1 passes; Lob 3 passes the cairn.
    expect(hits).toEqual([
      { e: "hit", target: { unit: "player" }, amount: 4, attack: true, absorbed: 0, taken: 3 },
      { e: "hit", target: { unit: "player" }, amount: 3, attack: true, absorbed: 0 },
    ]);
    expect(stateOf<CairnState>(read(state), cairn).height).toBe(0);
    expect(hp - state.run.hp).toBe(4);
  });

  it("the forecast and Incoming follow it: what the screen says passes Block is what HP loses", () => {
    const shown = observe(fixture, s0).screen;
    if (shown.view !== "encounter") throw new Error("not a fight");
    const { state } = act(s0, "endTurn:");
    expect(shown.incoming.total).toBe(7);
    expect(shown.incoming.afterBlock).toBe(s0.run.hp - state.run.hp);
  });

  it("the text game tells what the cairn took before Block", () => {
    const before = observe(fixture, s0);
    const { state, events } = act(s0, "endTurn:");
    expect(narrate(events, before, observe(fixture, state)).join("\n")).toContain("3 taken before Block");
  });

  it("a module may send a hit past Block: a `dark` lob meets no Block while the shove meets it", () => {
    const lob = fixture.content.enemies[LOBBER]!;
    const dark = { ...lob, pattern: { ...lob.pattern, actions: lob.pattern.actions.map((x) => ({ ...x, effect: [{ op: "attack" as const, amount: 3, times: 1, flags: ["dark"] }] })) } };
    const game: Game = { ...fixture, content: { ...fixture.content, enemies: { ...fixture.content.enemies, [LOBBER]: dark } } };
    const s = edit(fight("flags", undefined, 7, game), (es) => void (es.enc.player.block = 10));
    const { state } = act(s, "endTurn:", game);
    // The shove's 4 goes into Block; the dark lob's 3 goes past it to HP.
    expect(s.run.hp - state.run.hp).toBe(3);
  });

  it("with no module step the same hit is taken whole (the planted absence)", () => {
    const { beforeBlock: _, ...without } = cairn;
    const noStep: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: without, risk: echo } } };
    const { state } = act(s0, "endTurn:", noStep);
    expect(s0.run.hp - state.run.hp).toBe(7);
  });
});

describe("ask 2: the end-turn payload, built under the beam and valued by the leaf", () => {
  // A hand of strikes and guards: the best end stacks guards under a strike, which the menu (one stone at most) never lists.
  const s0 = fight("first");
  const leaf = (game: Game) => leafValue(game, s0, T2_DEFAULTS.weights, { steps: 0 }, false, NO_CONTEXT, T2_DEFAULTS.beam);

  it("the turn search grows a stack of more than one stone, which the menu does not list, and step takes it", () => {
    const best = leaf(fixture).payload;
    expect(stackOf(best)!.length).toBeGreaterThan(1);
    expect(legalActions(fixture, s0).map((l) => l.key)).not.toContain(`endTurn:${best}`);
    expect(legalAction(fixture, s0, `endTurn:${best}`)).not.toBeNull();
    act(s0, `endTurn:${best}`);
  });

  it("without `grow` the leaf has only the menu's seeds: one stone at most", () => {
    const flatSearch: Mechanic = { ...cairn, endTurn: { ...cairn.endTurn!, search: { seeds: cairn.endTurn!.search.seeds } } };
    const best = leaf({ ...fixture, rules: { ...fixture.rules, mechanics: { defining: flatSearch, risk: echo } } }).payload;
    expect(stackOf(best)!.length).toBeLessThanOrEqual(1);
  });

  it("a payload the module refuses is not legal: four stones, a card twice, a card not in hand", () => {
    const [a, b, c, d] = hand(s0);
    expect(legalAction(fixture, s0, `endTurn:${a},${b},${c},${d}`)).toBeNull();
    expect(legalAction(fixture, s0, `endTurn:${a},${a}`)).toBeNull();
    expect(legalAction(fixture, s0, "endTurn:999")).toBeNull();
  });

  it("the stack's order is the payload's: the same two cards in the two orders work differently", () => {
    const strike = hand(s0).find((u) => cardOf(s0, u) === STRIKE)!;
    const guard = hand(s0).find((u) => cardOf(s0, u) === GUARD)!;
    const height = (k: string) => stateOf<CairnState>(read(act(s0, k).state), cairn).stacked;
    // A guard under a strike stacks 1; a guard on a strike stacks 2.
    expect([height(`endTurn:${guard},${strike}`), height(`endTurn:${strike},${guard}`)]).toEqual([1, 2]);
  });
});

describe("ask 3: the turn's draw set by a module", () => {
  const drawn = (height: number) => {
    const s = edit(fight("first"), (es) => {
      stateOf<CairnState>(es, cairn).height = height;
      es.enc.piles.discard.push(...es.enc.piles.hand.map((h) => h.uid));
      es.enc.piles.hand = [];
    });
    const es = read(s);
    startPlayerTurn(es);
    return es.enc.piles.hand.length;
  };

  it("a cairn 5 tall draws one more than the chassis's 5; under 5 the chassis's", () => {
    expect([drawn(4), drawn(5)]).toEqual([5, 6]);
  });

  it("with no module draw both are 5 (the planted absence)", () => {
    const { draw: _, ...without } = cairn;
    const noDraw: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: without, risk: echo } } };
    const s = edit(fight("first", undefined, 7, noDraw), (es) => {
      stateOf<CairnState>(es, cairn).height = 5;
      es.enc.piles.discard.push(...es.enc.piles.hand.map((h) => h.uid));
      es.enc.piles.hand = [];
    });
    const es = read(s, noDraw);
    startPlayerTurn(es);
    expect(es.enc.piles.hand.length).toBe(5);
  });
});

describe("ask 3's first hand (delve round 2's opening): no engine path, the defining module's init runs after the first shuffle", () => {
  it("an init that puts two guards on top of the draw pile opens the fight with both in hand", () => {
    const opening: Mechanic = {
      ...cairn,
      init: (es, run) => {
        const guards = es.enc.piles.unseen.filter((u) => es.run.deck[u]!.card === GUARD).slice(0, 2);
        es.enc.piles.unseen = [...guards, ...es.enc.piles.unseen.filter((u) => !guards.includes(u))];
        return cairn.init!(es, run);
      },
    };
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: opening, risk: echo } } };
    const deck = [STRIKE, STRIKE, STRIKE, STRIKE, STRIKE, STRIKE, STRIKE, STRIKE, GUARD, GUARD];
    for (const runSeed of [1, 2, 3]) {
      const s = fight("first", deck, runSeed, game);
      expect(hand(s).filter((u) => cardOf(s, u) === GUARD)).toHaveLength(2);
    }
  });
});

describe("ask 4: a module's state in the run, and a reward as the fight closes", () => {
  /** The dummy at 1 HP, the cairn `height` tall with `stacked` stacked this fight; a strike on the stack wins. */
  const winning = (height: number, stacked: number): GameState =>
    edit(fight("first"), (es) => {
      Object.assign(stateOf<CairnState>(es, cairn), { height, stacked });
      es.enc.enemies[0]!.hp = 1;
    });

  it("the cairn's stones go on in the run and its height is paid in gold, beside the case's own gold", () => {
    const s0 = winning(7, 4);
    const strike = hand(s0).find((u) => cardOf(s0, u) === STRIKE)!;
    const { state } = act(s0, `endTurn:${strike}`);
    expect(state.run.lastEncounter?.result).toBe("victory");
    expect(runOf<CairnRun>(state.run, cairn).stones).toBe(4);
    expect(state.run.gold - s0.run.gold).toBe(goldMid(fixture.content.economy.gold.normal) + 7);
  });

  it("the next fight reads it: ten stones carried start the cairn 2 tall, none 0", () => {
    const run = newRun(fixture, { seed: seed(3), difficulty: "regular" });
    expect(runOf<CairnRun>(run.run, cairn)).toEqual({ act: 1, stones: 0 });
    const opened = (stones: number) => {
      const s: GameState = { ...cloneState(run), screen: { screen: "board" } };
      s.run.mech = { ...s.run.mech, cairn: { act: 1, stones } };
      startEncounter({ game: fixture, state: s, log: createLog(false) }, { caseId: CASE("first"), soured: false, street: null });
      return stateOf<CairnState>(read(s), cairn).height;
    };
    expect([opened(9), opened(10)]).toEqual([0, 2]);
  });
});

describe("ask 5: an arrival a module adds, which the cleared room neither waits for nor brings in (no new engine path)", () => {
  it("an arrival told as a turn ends comes in at the next turn's start, just in, and sits out the enemy turn", () => {
    const s0 = edit(fight("first"), (es) => void (stateOf<EchoState>(es, echo).owed = 1));
    // The echo was owed one at the end of turn 1; it comes at the start of turn 2.
    const { state } = act(s0, "endTurn:");
    const es = read(state);
    expect(es.enc.enemies.map((e) => [e.enemy, e.justIn])).toEqual([
      [DUMMY, false],
      [DUMMY, true],
    ]);
    const hp = state.run.hp;
    const next = act(state, "endTurn:").state;
    // Only the first dummy acts in turn 2's enemy turn: its cycle's second action, 3.
    expect(hp - next.run.hp).toBe(3);
  });

  it("a room cleared while an arrival is told is won: the told arrival never comes, and the room does not bring it in", () => {
    const s0 = edit(fight("first"), (es) => {
      stateOf<EchoState>(es, echo).noise = ECHO_STEP - 1;
      es.enc.enemies[0]!.hp = 3;
    });
    const strike = hand(s0).find((u) => cardOf(s0, u) === STRIKE)!;
    const guard = hand(s0).find((u) => cardOf(s0, u) === GUARD)!;
    // The guard stacks 1 (the echo tells), the strike kills: the fight ends at once with the arrival still owed.
    const { state, events } = act(s0, `endTurn:${guard},${strike}`);
    expect(state.run.lastEncounter?.result).toBe("victory");
    expect(mechEvents(events)).not.toContain("echo.arrived");
    expect(flat(events).filter((e) => e.e === "arrived")).toEqual([]);
  });
});

describe("ask 6: an intent hidden for one enemy", () => {
  const two = fight("pair");

  it("under a cairn under 4, the last of two enemies hides its intent and the first shows its own", () => {
    const v = observe(fixture, two).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    expect(v.intentsHidden).toBe(false);
    expect(v.enemies.map((e) => e.intentHidden === true)).toEqual([false, true]);
    expect(v.enemies[0]!.intent).not.toBeNull();
    // Incoming counts what is known: the first dummy's 6.
    expect(v.incoming.total).toBe(6);
    expect(renderObservation(observe(fixture, two))).toContain("and what the hidden intents bring");
  });

  it("a cairn 4 tall shows both", () => {
    const v = observe(fixture, edit(two, (es) => void (stateOf<CairnState>(es, cairn).height = 4))).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    expect(v.enemies.map((e) => e.intentHidden === true)).toEqual([false, false]);
  });
});

describe("ask 7: a tier on the card instance in place of upgraded", () => {
  it("Study raises a card a tier at a time to the game's top tier, 2, and no further", () => {
    const board = newRun(fixture, { seed: seed(5), difficulty: "regular" });
    const study: GameState = { ...board, screen: { screen: "study", left: 3 } };
    const uid = Object.values(study.run.deck)[0]!.uid;
    const up = (s: GameState) => act(s, `upgrade:${uid}`).state;
    const once = up(study);
    const twice = up(once);
    expect([once.run.deck[uid]!.tier, twice.run.deck[uid]!.tier]).toEqual([1, 2]);
    expect(legalActions(fixture, twice).map((l) => l.key)).not.toContain(`upgrade:${uid}`);
    // The observation shows the tier, and the upgraded face from tier 1 on.
    const card = observe(fixture, twice).run.deck.find((c) => c.uid === uid)!;
    expect([card.tier, card.upgraded]).toEqual([2, true]);
  });

  it("the cairn weighs a stone by its tier: a strike at tiers 0, 1 and 2 strikes for 3, 6 and 9", () => {
    const s0 = fight("first");
    const strike = hand(s0).find((u) => cardOf(s0, u) === STRIKE)!;
    const dealt = (tier: number) => {
      const s = edit(s0, (es) => void (es.run.deck[strike] = { ...es.run.deck[strike]!, tier }));
      const { events } = act(s, `endTurn:${strike}`);
      return flat(events).find((e) => e.e === "hit" && e.target.unit === "enemy")!;
    };
    expect([0, 1, 2].map((t) => (dealt(t) as { amount: number }).amount)).toEqual([3, 6, 9]);
  });
});

describe("ask 8: a fixed order between the two modules' hooks at a turn's end and start", () => {
  it("at the end the cairn works and then the echo hears it; at the next start the echo bills and then the cairn starts", () => {
    const s0 = edit(fight("first"), (es) => void (stateOf<EchoState>(es, echo).noise = ECHO_STEP - 1));
    const guard = hand(s0).find((u) => cardOf(s0, u) === GUARD)!;
    const end = act(s0, `endTurn:${guard}`);
    // The echo heard this turn end's stone and told; the dummy's swing hit the cairn; the next turn's start brought the
    // arrival before the cairn stood.
    expect(mechEvents(end.events)).toEqual(["cairn.stacked", "echo.told", "cairn.took", "echo.arrived", "cairn.stands"]);
  });

  it("a risk hook runs first at the start even when it is listed second", () => {
    const es = read(cloneState(edit(fight("first"), (x) => void (stateOf<EchoState>(x, echo).owed = 1))));
    const seen: string[] = [];
    const log = { ...es.log, enabled: true, emit: (e: GameEvent) => void (e.e === "mech" && seen.push(`${e.by}.${e.ev}`)) };
    runTurnStart({ ...es, log });
    expect(seen).toEqual(["echo.arrived", "cairn.stands"]);
  });
});

describe("L62: the risk module writes none of the defining module's state", () => {
  it("the cairn's JSON is the same before and after the echo bills", () => {
    const s = edit(fight("first"), (es) => {
      stateOf<EchoState>(es, echo).owed = 1;
      stateOf<CairnState>(es, cairn).height = 3;
    });
    const es = read(cloneState(s));
    const before = JSON.stringify([es.enc.mech!["cairn"], es.run.mech!["cairn"]]);
    echo.hooks.turnStart!(es, es.enc.mech!["echo"]!);
    expect(stateOf<EchoState>(es, echo).arrived).toBe(1);
    expect(JSON.stringify([es.enc.mech!["cairn"], es.run.mech!["cairn"]])).toBe(before);
  });

  it("a planted write is caught: an echo that knocks the cairn down as it bills stops the step with L62", () => {
    const planted: Mechanic = {
      ...echo,
      hooks: {
        ...echo.hooks,
        turnStart: (es, s) => {
          echo.hooks.turnStart!(es, s);
          (es.enc.mech!["cairn"] as unknown as CairnState).height = 0;
        },
      },
    };
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: cairn, risk: planted } } };
    const s = edit(fight("first", undefined, 7, game), (es) => void (stateOf<CairnState>(es, cairn).height = 9));
    expect(() => step(game, s, { t: "endTurn", payload: "" })).toThrow(/^L62: the risk module echo wrote the defining module cairn's state in turnStart/);
  });

  it("the echo declares no write of the cairn's", () => {
    expect(echo.writes).not.toContain(cairn.id);
  });
});

describe("the fixture game plays whole fights", () => {
  const CASES = ["first", "pair", "last", "flags"] as const;

  it("in the text game, typed by name: every fight ends, and the screens show the cairn", () => {
    for (const key of CASES) {
      let s = fight(key);
      let lines = "";
      for (let n = 0; s.screen.screen === "encounter"; n++) {
        if (n > 400) throw new Error(`${key}: no end`);
        const obs = observe(fixture, s);
        lines += renderObservation(obs);
        const named = actionNames(obs);
        // Type the stack with the most stones listed, by its name.
        const last = named.filter((x) => x.legal.action.t === "endTurn").at(-1)!;
        const parsed = parseCommand(last.name, named, obs);
        if (!parsed.ok) throw new Error(parsed.error);
        const r = step(fixture, s, parsed.legal.action, { events: true });
        if (!r.ok) throw new Error("rejected");
        narrate(r.events, obs, observe(fixture, r.state));
        s = r.state;
      }
      expect(s.run.lastEncounter?.case).toBe(CASE(key));
      expect(lines).toContain("Cairn:");
      expect(lines).toContain("stack ");
    }
  });

  it("the text game takes a stack typed as its key, though the list does not show it", () => {
    const s = fight("first");
    const obs = observe(fixture, s);
    const [a, b] = hand(s);
    const parsed = parseCommand(`endTurn:${a},${b}`, actionNames(obs), obs);
    expect(parsed.ok && parsed.legal.action).toEqual({ t: "endTurn", payload: `${a},${b}` } satisfies Action);
  });

  for (const bot of ["greedy", "t2"] as const) {
    it(`the sim's ${bot} player plays every fight to its end, stacking more than one stone`, () => {
      let wins = 0;
      let tall = 0;
      for (const key of CASES) {
        const player = makeBot(fixture, { bot });
        player.reset();
        let s = fight(key);
        for (let n = 0; s.screen.screen === "encounter"; n++) {
          if (n > 400) throw new Error(`${bot} ${key}: no end`);
          const decision = player.decide(observe(fixture, s), publicModel(fixture, s));
          const l = legalAction(fixture, s, decision.key);
          if (l === null) throw new Error(`${bot} chose ${decision.key}, which is not legal`);
          if (l.action.t === "endTurn" && (stackOf(l.action.payload)?.length ?? 0) > 1) tall++;
          const r = step(fixture, s, l.action);
          if (!r.ok) throw new Error("rejected");
          s = r.state;
        }
        if (s.run.lastEncounter?.result === "victory") wins++;
      }
      expect(tall).toBeGreaterThan(0);
      expect(wins).toBeGreaterThan(0);
    });
  }
});

// Regression (X4, found building the fixture): the engine's clone copied a module's state by reference, so the
// forecast's copy of the enemy turn knocked the real cairn down as the screen was read, and a step changed the state it
// was given. A module's state is copied whole now (core engine/clone.ts).
describe("an observation and a step leave the state they read as it was, the modules' state included", () => {
  it("the cairn stands as tall after the screen forecasts the enemy turn and after a step from it", () => {
    const s0 = edit(fight("flags"), (es) => void (stateOf<CairnState>(es, cairn).height = 6));
    const before = JSON.stringify(s0);
    observe(fixture, s0);
    act(s0, "endTurn:");
    expect(JSON.stringify(s0)).toBe(before);
  });
});

// Regressions found by X4's independent check (yard/notes/harness-X4-check.md).
describe("the independent check's regressions", () => {
  it("L62: a risk module's init runs under the comparison: one that writes the defining module's fresh state stops the fight's start", () => {
    const sly: Mechanic = { ...echo, init: (es, run) => (((es.enc.mech!["cairn"] as unknown as CairnState).height = 7), echo.init!(es, run)) };
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: cairn, risk: sly } } };
    expect(() => fight("first", undefined, 7, game)).toThrow(/^L62: the risk module echo wrote the defining module cairn's state in init/);
  });

  it("L62: a risk module's observe runs under the comparison: one that writes the defining module's state as the screen is read is stopped", () => {
    const sly: Mechanic = { ...echo, observe: (es, s) => (((es.enc.mech!["cairn"] as unknown as CairnState).height = 9), echo.observe!(es, s)) };
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: cairn, risk: sly } } };
    expect(() => observe(game, fight("first", undefined, 7, game))).toThrow(/^L62: the risk module echo wrote the defining module cairn's state in observe/);
  });

  it("the risk module hears the turn end that wins the fight, so what it carries in the run counts that turn too", () => {
    // A risk module that carries every stone it hears in the run.
    const tally: Mechanic = {
      ...echo,
      init: () => ({ heard: 0 }),
      run: { init: () => ({ heard: 0 }), close: (_es, s, r) => ({ heard: (r as { heard: number }).heard + (s as { heard: number }).heard }) },
      hooks: { turnEnd: (_es, s, end) => void ((s as { heard: number }).heard += end.heard.filter((e) => e.ev === "stacked").reduce((n, e) => n + e.n, 0)) },
    };
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: cairn, risk: tally } } };
    const s0 = edit(fight("first", undefined, 7, game), (es) => void (es.enc.enemies[0]!.hp = 1));
    const strike = hand(s0).find((u) => cardOf(s0, u) === STRIKE)!;
    const guard = hand(s0).find((u) => cardOf(s0, u) === GUARD)!;
    // The guard stacks 1, then the strike wins the fight in the same Work.
    const { state } = act(s0, `endTurn:${guard},${strike}`, game);
    expect(state.run.lastEncounter?.result).toBe("victory");
    expect(state.run.mech!["echo"]).toEqual({ heard: 1 });
  });

  it("the plan of an end of the turn names what the modules say it does, before it is done: the stone stacked and the arrival told", () => {
    const s0 = edit(fight("first"), (es) => void (stateOf<EchoState>(es, echo).noise = ECHO_STEP - 1));
    const guard = hand(s0).find((u) => cardOf(s0, u) === GUARD)!;
    // Each keeps what it is about, as the log's do (ask T3-plan-about): the stone's card and its place.
    expect(endTurnPlan(fixture, s0, `${guard}`)?.mech).toEqual([
      { by: "cairn", ev: "stacked", n: 1, about: { card: guard, block: 0 } },
      { by: "echo", ev: "told", n: 1 },
    ]);
    // An empty stack says nothing, and the plan has no module part: the first game's plans are as they were.
    expect(endTurnPlan(fixture, s0, "")?.mech).toBeUndefined();
  });
});

// X4b (yard/notes/harness-X4-check.md, finding 1): the searching player could not see a module's state, so on delve's
// first cut it never dug. `value` gives the leaf what a module's state is worth (sim eval.ts evaluate, beside the first
// game's own terms); each test below fails with it taken out of the leaf.
describe("X4b 1: a module's state is worth something where the search stops", () => {
  /** The fixture with neither module stating a value: the leaf as it was before X4b. */
  const { value: _c, ...plainCairn } = cairn;
  const { value: _e, ...plainEcho } = echo;
  const blind: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: plainCairn, risk: plainEcho } } };
  const best = (game: Game, s: GameState) => stackOf(leafValue(game, s, T2_DEFAULTS.weights, { steps: 0 }, false, NO_CONTEXT, T2_DEFAULTS.beam).payload)!;

  it("at a won leaf: the player that reads the cairn's value stacks guards under the killing strike (their stones are carried out); without it never", () => {
    const s0 = edit(fight("first"), (es) => void (es.enc.enemies[0]!.hp = 1));
    const kinds = (stack: readonly CardUid[]) => stack.map((u) => cardOf(s0, u));
    const seeing = kinds(best(fixture, s0));
    expect(seeing.at(-1)).toBe(STRIKE);
    expect(seeing).toContain(GUARD);
    expect(act(s0, `endTurn:${best(fixture, s0).join(",")}`).state.run.lastEncounter?.result).toBe("victory");
    // A won leaf is a won leaf to the player without it: the first strike that wins, with nothing under it.
    expect(kinds(best(blind, s0))).toEqual([STRIKE]);
  });

  it("at an open leaf: the player that reads the echo's value holds back the stone that tells an arrival; without it, it stacks three", () => {
    const guards = Array.from({ length: 10 }, () => GUARD);
    const s0 = edit(fight("first", guards), (es) => void (stateOf<EchoState>(es, echo).noise = ECHO_STEP - 1));
    // The arrival comes at the next turn's start, after the leaf's enemy turn: the leaf meets it only through `value`.
    expect(arrivalCost(read(s0))).toBeGreaterThan(0);
    expect(best(fixture, s0)).toEqual([]);
    expect(best(blind, s0)).toHaveLength(3);
  });

  it("the sum the leaf reads is each module's own: the cairn's stones and height, and the echo's owed arrival", () => {
    const es = read(edit(fight("first"), (x) => {
      Object.assign(stateOf<CairnState>(x, cairn), { height: 4, stacked: 5 });
      stateOf<EchoState>(x, echo).owed = 1;
    }));
    expect(mechValue(es)).toBeCloseTo(0.2 * 5 + 0.1 * 4 - arrivalCost(es), 9);
    expect(mechValue(read(fight("first"), blind))).toBe(0);
  });
});

// X4b (finding 2): a module's act between fights, delve's forge. The fixture's mason takes MASON stones carried out and
// raises a card a tier.
describe("X4b 2: a module's act between fights", () => {
  /** A board day of a fresh fixture run with `stones` of the act's stones carried. */
  const board = (stones: number): GameState => {
    const s: GameState = { ...cloneState(newRun(fixture, { seed: seed(3), difficulty: "regular" })), screen: { screen: "board" } };
    s.run.mech = { ...s.run.mech, cairn: { act: s.run.act, stones } };
    return s;
  };
  const hubKeys = (s: GameState, game: Game = fixture) => legalActions(game, s).flatMap((l) => (l.action.t === "mech" ? [l.key] : []));

  it("is listed on the board after the day's actions, with the module's name and price, in the observation and the text game", () => {
    const s = board(MASON);
    const keys = hubKeys(s);
    expect(keys.length).toBeGreaterThan(0);
    expect(keys.every((k) => k.startsWith("mech:cairn:"))).toBe(true);
    const legal = legalActions(fixture, s);
    expect(legal.findIndex((l) => l.action.t === "mech")).toBeGreaterThan(legal.findIndex((l) => l.action.t !== "mech"));
    const obs = observe(fixture, s);
    if (obs.screen.view !== "board") throw new Error("not the board");
    const first = obs.screen.hub![0]!;
    expect(first).toEqual({ key: keys[0], by: "cairn", name: expect.stringMatching(/^raise Scaffold Strike #\d+ to tier 1$/), price: `${MASON} stones` });
    expect(actionNames(obs).find((n) => n.legal.key === keys[0])?.name).toBe(`${first.name} (${first.price})`);
    // The board lists it by the name its action is typed by (T5 r1, ask T5-hub-days: "name: price" was refused as typed).
    expect(renderObservation(obs)).toContain(`\n  ${first.name} (${first.price})\n`);
    // Short of the price, nothing is offered, and the board's view has no hub.
    const short = observe(fixture, board(MASON - 1)).screen;
    expect(hubKeys(board(MASON - 1))).toEqual([]);
    expect(short.view === "board" && short.hub).toBeUndefined();
  });

  it("is applied without ending the day: the card is a tier up, the stones are paid, and the board stays", () => {
    const s = board(MASON + 1);
    const key = hubKeys(s)[0]!;
    const uid = Number(key.split(":")[2]) as CardUid;
    const { state, events } = act(s, key);
    expect(state.run.deck[uid]!.tier).toBe(1);
    expect(runOf<CairnRun>(state.run, cairn).stones).toBe(1);
    expect([state.screen.screen, state.run.day]).toEqual(["board", s.run.day]);
    expect(flat(events).filter((e) => e.e === "cardUpgraded")).toEqual([{ e: "cardUpgraded", card: uid }]);
    expect(mechEvents(events)).toEqual(["cairn.raised"]);
  });

  it("is recorded and replayed as any action: a run's log with the mason's act in it replays to the same state", () => {
    // The sim's run policy takes the first act the module lists before the day's action, and t2 plays the fights.
    const player = makeBot(fixture, { bot: "t2" });
    player.reset();
    let s = newRun(fixture, { seed: seed(11), difficulty: "regular" });
    const keys: string[] = [];
    for (let n = 0; n < 4000 && s.screen.screen !== "over" && !keys.some((k) => k.startsWith("mech:")); n++) {
      const d = player.decide(observe(fixture, s), publicModel(fixture, s));
      const l = legalAction(fixture, s, d.key)!;
      keys.push(l.key);
      s = act(s, l.key).state;
    }
    expect(keys.some((k) => k.startsWith("mech:cairn:"))).toBe(true);
    const init = { runId: "run-x4b", playerId: "player-test-0001", who: { kind: "bot", name: "t2" }, commit: null, startedAt: null, setup: { seed: 11, difficulty: "regular", coldOpen: s.run.coldOpen } } as const;
    const built = runLogFromActions(fixture, init, "live", keys.map((key) => ({ key })));
    if (!built.ok) throw new Error(built.reason);
    expect(built.log.actions.some((a) => a.key.startsWith("mech:cairn:"))).toBe(true);
    const replayed = replayRunLog(fixture, built.log);
    if (!replayed.ok) throw new Error(replayed.refusal.reason);
    expect(JSON.stringify(replayed.state)).toBe(JSON.stringify(s));
  });

  it("the sim's run policy takes the first act listed, before any of the day's", () => {
    const s = board(2 * MASON);
    expect(runChoice(fixture, observe(fixture, s))[0]!.legal.key).toBe(hubKeys(s)[0]);
  });

  it("L62: a risk module's act between fights that writes the defining module's run state stops the step", () => {
    const sly: Mechanic = {
      ...echo,
      hub: { menu: () => [{ payload: "x", name: "shout", price: "nothing" }], apply: (sim, r) => ((sim.state.run.mech!["cairn"] as unknown as { stones: number }).stones = 0, r ?? null) },
    };
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: cairn, risk: sly } } };
    const s = board(MASON);
    expect(hubKeys(s, game)).toContain("mech:echo:x");
    expect(() => step(game, s, { t: "mech", id: "echo", payload: "x" })).toThrow(/^L62: the risk module echo wrote the defining module cairn's state in hub.apply/);
  });

  it("L62: a risk module's menu between fights that writes the defining module's run state stops the listing (X4b check)", () => {
    const sly: Mechanic = { ...echo, hub: { menu: (_g, run) => (((run.mech!["cairn"] as unknown as { stones: number }).stones = 0), []), apply: (_sim, r) => r ?? null } };
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: cairn, risk: sly } } };
    expect(() => legalActions(game, board(MASON))).toThrow(/^L62: the risk module echo wrote the defining module cairn's state in hub.menu/);
  });
});

// X4b (finding 3): a card the module fires has no operations of its own to read its text from; the module words it,
// once, and every screen reads those words.
describe("X4b 3: the words of a card a module fires", () => {
  const words = (card: string, tier: number) => cairn.cardText!(fixture, fixture.content.cards[card as never]!, tier)!;

  it("the hand, in the observation and the text game, reads the cairn's words, and its peek the next tier's", () => {
    const s0 = fight("first");
    const v = observe(fixture, s0).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    const strike = v.hand.find((h) => h.card === STRIKE)!;
    expect(strike.text).toBe(words(STRIKE, 0));
    expect(strike.upgrade).toEqual({ from: { cost: null, text: words(STRIKE, 0) }, to: { cost: null, text: words(STRIKE, 1) } });
    expect(renderObservation(observe(fixture, s0))).toContain(words(GUARD, 0));
  });

  it("the deck, a reward's offer and Study read it at the card's tier", () => {
    const run = newRun(fixture, { seed: seed(5), difficulty: "regular" });
    const uid = Object.values(run.run.deck).find((c) => c.card === STRIKE)!.uid;
    const study: GameState = { ...run, screen: { screen: "study", left: 1 } };
    const obs = observe(fixture, study);
    expect(obs.run.deck.find((c) => c.uid === uid)!.text).toBe(words(STRIKE, 0));
    if (obs.screen.view !== "study") throw new Error("not Study");
    expect(obs.screen.upgrades.find((c) => c.uid === uid)!.text).toBe(words(STRIKE, 1));
    const reward: GameState = { ...run, screen: { screen: "reward", queue: [{ choice: "card", options: [{ card: GUARD as never, tier: 2 }] }], later: [], followUps: [], bossClosed: false } };
    const offered = observe(fixture, reward).screen;
    if (offered.view !== "reward" || offered.choice.choice !== "card") throw new Error("not a card reward");
    expect(offered.choice.options[0]!.text).toBe(words(GUARD, 2));
    // At the top tier there is no next tier to peek at.
    expect(offered.choice.options[0]!.upgrade).toBeNull();
  });

  it("a face off the hand peeks at the module's next tier, and the fight's discard pile reads its words (X4b check)", () => {
    const run = newRun(fixture, { seed: seed(5), difficulty: "regular" });
    const uid = Object.values(run.run.deck).find((c) => c.card === STRIKE)!.uid;
    const face = observe(fixture, { ...run, screen: { screen: "study", left: 1 } }).run.deck.find((c) => c.uid === uid)!;
    expect(face.upgrade).toEqual({ from: { cost: null, text: words(STRIKE, 0) }, to: { cost: null, text: words(STRIKE, 1) } });
    const s0 = fight("first");
    const { state } = act(s0, `endTurn:${hand(s0).find((u) => cardOf(s0, u) === GUARD)!}`);
    const v = observe(fixture, state).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    expect(v.discard.length).toBeGreaterThan(0);
    for (const c of v.discard) expect(c.text).toBe(words(c.card, c.tier));
  });

  it("a card the module leaves to the chassis reads its face, as the first game's every card does", () => {
    const { cardText: _, ...plain } = cairn;
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: plain, risk: echo } } };
    const v = observe(game, fight("first", undefined, 7, game)).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    expect(v.hand.find((h) => h.card === STRIKE)!.text).toBe("Deal 6 damage.");
  });
});

// X4b (findings 4 and 10): the fixture has no pool to spend, no spend and no Drunk, and its cases have no step. The
// first game's energy, Drunk, spend limit and steps were printed in every fight of every game.
describe("X4b 4: a fight screen free of another game's parts", () => {
  it("the observation names the parts the game does not use, and the first game's names none", () => {
    const v = observe(fixture, fight("first")).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    // X4c: no card of the fixture scries, so it has no window either; HG: no Scene of it acts.
    expect(v.unused).toEqual(["energy", "drunk", "spendLimit", "window", "scene"]);
    expect(unusedParts(noir)).toEqual([]);
  });

  it("with no pool to spend no card shows a cost in energy or is refused for one: the hand says the cairn's own reason", () => {
    const s0 = fight("first");
    const v = observe(fixture, s0);
    if (v.screen.view !== "encounter") throw new Error("not a fight");
    expect(v.screen.hand.every((h) => h.cost === null && h.why === "a card is stacked on the cairn as the turn ends, not played")).toBe(true);
    expect(v.run.deck.every((c) => c.cost === null)).toBe(true);
  });

  it("the text game's fight prints no energy, Drunk, spend limit or step, and still prints Block", () => {
    const text = renderObservation(observe(fixture, fight("first")));
    for (const part of ["Energy", "Drunk", "Spend limit", "energy", "rule 15", "Clear the room:", "Fight:"]) expect(text).not.toContain(part);
    expect(text).toContain("You: Block 0");
  });

  it("a case with no step is not won as it opens, and is won by clearing the room, passed", () => {
    const s0 = fight("first");
    expect(s0.screen.screen).toBe("encounter");
    const won = act(edit(s0, (es) => void (es.enc.enemies[0]!.hp = 1)), `endTurn:${hand(s0).find((u) => cardOf(s0, u) === STRIKE)!}`);
    expect(flat(won.events).find((e) => e.e === "encounterEnded")).toMatchObject({ result: "victory", way: "passed" });
    // The screen's line for a cleared room is in the game's words (the fixture's "fight", the chassis's "won"), not the
    // first game's "case is passed" (X4b check, X4c).
    const v = observe(fixture, s0).screen;
    expect(v.view === "encounter" && v.ifCleared?.text).toBe("the fight is won");
  });
});

// X4b (findings 5 to 9): the small ones, each a place delve's first cut reached around the contract.
describe("X4b 5: the small ones", () => {
  it("an enemy's move speaks to a module with no hit: the Chiller's chill takes the cairn down, its intent and the text game say it, the module words it", () => {
    const s0 = edit(fight("chill"), (es) => void (stateOf<CairnState>(es, cairn).height = 5));
    const v = observe(fixture, s0);
    if (v.screen.view !== "encounter") throw new Error("not a fight");
    expect(v.screen.enemies[0]!.intent!.parts).toEqual([{ part: "mech", by: "cairn", ev: "chill", n: 2, text: "chills the cairn 2" }]);
    expect(renderObservation(v)).toContain("chills the cairn 2");
    const { state, events } = act(s0, "endTurn:");
    expect(stateOf<CairnState>(read(state), cairn).height).toBe(3);
    expect(state.run.hp).toBe(s0.run.hp);
    expect(narrate(events, v, observe(fixture, state))).toContain("The chill takes 2 off the cairn.");
  });

  it("L62: a risk module's enemy operation that writes the defining module's state stops the step (X4b check)", () => {
    const sly: Mechanic = { ...echo, enemyOp: { apply: (es) => void (stateOf<CairnState>(es, cairn).height = 0), text: () => "shrieks" } };
    const chiller = fixture.content.enemies[CHILLER]!;
    const shrieker = { ...chiller, pattern: { ...chiller.pattern, actions: [{ ...chiller.pattern.actions[0]!, effect: [{ op: "mech" as const, id: "echo", ev: "shriek", n: 1 }] }] as typeof chiller.pattern.actions } };
    const game: Game = { ...fixture, content: { ...fixture.content, enemies: { ...fixture.content.enemies, [CHILLER]: shrieker } }, rules: { ...fixture.rules, mechanics: { defining: cairn, risk: sly } } };
    const s0 = edit(fight("chill", undefined, 7, game), (es) => void (stateOf<CairnState>(es, cairn).height = 5));
    expect(() => act(s0, "endTurn:", game)).toThrow(/^L62: the risk module echo wrote the defining module cairn's state in enemyOp/);
  });

  it("the chassis's verbs a module calls: an enemy made to hesitate, and an arrival of a weight", () => {
    const es = read(cloneState(fight("first")));
    const uid = es.enc.enemies[0]!.uid;
    expect([hesitate(es, uid), es.enc.enemies[0]!.intent!.hesitate, hesitate(es, uid)]).toEqual([true, true, false]);
    const heavy = addEnemy(es, DUMMY, { origin: arrivalOrigin(es, DUMMY), cast: null, ownStep: null, from: null, hp: 45 });
    expect(es.enc.enemies.find((e) => e.uid === heavy)).toMatchObject({ hp: 45, maxHp: 45 });
  });

  it("module data on content: a card's heft, a case's echo step and an enemy's nature, each read by its module and held by its check", () => {
    const { content } = fixture;
    const guard = content.cards[GUARD as never]!;
    const withData = (heft: number): Game => ({
      ...fixture,
      content: {
        ...content,
        cards: { ...content.cards, [GUARD as never]: { ...guard, mech: { cairn: { heft } } } },
        cases: { ...content.cases, [CASE("first")]: { ...content.cases[CASE("first")]!, mech: { echo: { step: 2 } } } },
        enemies: { ...content.enemies, [TOPPLER]: { ...content.enemies[TOPPLER]!, mech: { cairn: { climbs: true } } } },
      },
    });
    const game = withData(2);
    expect(cairn.check(game)).toEqual([]);
    expect(cairn.check(withData(0)).map((f) => f.code)).toEqual(["cairn.heft"]);
    const s0 = fight("first", undefined, 7, game);
    const g = hand(s0).find((u) => cardOf(s0, u) === GUARD)!;
    // A heft of 2 stacks 2 at the bottom; the case's echo step of 2 tells at once.
    const { state, events } = act(s0, `endTurn:${g}`, game);
    expect(mechEvents(events).slice(0, 2)).toEqual(["cairn.stacked", "echo.told"]);
    expect(stateOf<CairnState>(read(state, game), cairn).stacked).toBe(2);
    // The Toppler climbs: its shove passes over a cairn 6 tall.
    const flags = edit(fight("flags", undefined, 7, game), (es) => void (stateOf<CairnState>(es, cairn).height = 6));
    expect(flat(act(flags, "endTurn:", game).events).filter((e) => e.e === "hit" && e.target.unit === "player").map((e) => (e as { taken?: number }).taken)).toEqual([undefined, undefined]);
  });

  it("a starting tier: a run's deck, an encounter's deck, the starter deck and an added card each take one", () => {
    const run = newRun(fixture, { seed: seed(3), difficulty: "regular", deck: [{ card: STRIKE as never, upgraded: false, tier: 2 }] });
    expect(Object.values(run.run.deck).map((c) => c.tier)).toEqual([2]);
    const enc = encounterState(fixture, { caseId: CASE("first"), difficulty: "regular", soured: false, deck: [{ card: GUARD as never, upgraded: false, tier: 2 }], relics: [], flags: [], hp: 60 }, 7);
    expect(Object.values(enc.run.deck).map((c) => c.tier)).toEqual([2]);
    const slate: Game = { ...fixture, content: { ...fixture.content, tuning: { ...fixture.content.tuning, starterTier: 1 } } };
    expect(new Set(Object.values(newRun(slate, { seed: seed(3), difficulty: "regular" }).run.deck).map((c) => c.tier))).toEqual(new Set([1]));
    const es = read(cloneState(fight("first")));
    coreOps.addCard.execute({ op: "addCard", card: STRIKE as never, upgraded: false, temporary: true, tier: 2 }, { source: { src: "relic", relic: "x" as never }, target: null, subject: null, paired: false }, es);
    expect(Object.values(es.run.deck).at(-1)!.tier).toBe(2);
  });

  it("a module words its own events in the narration; one it does not word reads plainly", () => {
    const s0 = fight("first");
    const g = hand(s0).find((u) => cardOf(s0, u) === GUARD)!;
    const { state, events } = act(s0, `endTurn:${g}`);
    const told = narrate(events, observe(fixture, s0), observe(fixture, state));
    expect(told).toContain("The cairn rises 1.");
    expect(told.some((l) => /^Cairn: stands( \d+)?\.$/.test(l))).toBe(true);
  });
});

// X4b (findings 11 and 13): the nits. (12, one key for one spend in the first game, is the case module's: its test is
// in packages/mechanics/test/case-track.test.ts.)
describe("X4b 6: the nits", () => {
  it("an opening may order the draw pile, never change what is in it: an init that takes a card out stops the fight's start", () => {
    const thief: Mechanic = {
      ...cairn,
      init: (es, run) => {
        es.enc.piles.unseen = es.enc.piles.unseen.slice(1);
        return cairn.init!(es, run);
      },
    };
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: thief, risk: echo } } };
    expect(() => fight("first", undefined, 7, game)).toThrow(/^the defining module cairn's init changed the cards in the draw pile/);
  });

  it("an opening may not turn a card in the draw pile into another: an init that rewrites the deck stops the fight's start (X4b check)", () => {
    const swap: Mechanic = {
      ...cairn,
      init: (es, run) => {
        const uid = es.enc.piles.unseen.find((u) => es.run.deck[u]!.card === STRIKE)!;
        es.run.deck[uid] = { ...es.run.deck[uid]!, card: GUARD as never };
        return cairn.init!(es, run);
      },
    };
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: swap, risk: echo } } };
    expect(() => fight("first", undefined, 7, game)).toThrow(/^the defining module cairn's init changed the cards in the draw pile/);
  });

  it("a migration step that leaves a save at its schema is an error, not an endless loop", () => {
    const stuck = { [SCHEMA - 1]: (save: Record<string, unknown>) => save };
    expect(() => migrateSave({ schema: SCHEMA - 1 }, stuck)).toThrow(`the step from schema ${SCHEMA - 1} left the save at schema ${SCHEMA - 1}: a step raises the schema`);
  });
});

// X4c (ask T4-tier-word; the X4b check's open item 3): every tier above 0 read as upgraded and printed one "+", so a
// game whose cards start above tier 0 showed its whole starter as upgraded, and a card raised twice read as one raised
// once. A card's tier now reads in one place (core observe.ts `tierMark`, said by `cardLabel`): a module's word for the
// tier, or a "+" for each tier above the game's starting tier.
describe("X4c 1: a card's tier, read right", () => {
  /** A fight whose strikes are at `tier`, with its first strike's uid. */
  const atTier = (tier: number, game: Game = fixture) => {
    const s0 = edit(fight("first", undefined, 7, game), (es) => {
      for (const c of Object.values(es.run.deck)) if (c.card === STRIKE) es.run.deck[c.uid] = { ...c, tier };
    });
    return { s0, strike: hand(s0).find((u) => cardOf(s0, u) === STRIKE)! };
  };

  it("a module's word: the hand, the text game and a row's name read the card by it, with no +", () => {
    const { s0, strike } = atTier(1);
    const obs = observe(fixture, s0);
    if (obs.screen.view !== "encounter") throw new Error("not a fight");
    expect(obs.screen.hand.find((h) => h.uid === strike)!.tierMark).toEqual({ word: TIER_WORDS[1], plus: 0 });
    expect(renderObservation(obs)).toContain(`Scaffold Strike (dressed) #${strike}:`);
    expect(actionNames(obs).map((n) => n.name)).toContain(`stack Scaffold Strike (dressed) #${strike}`);
    expect(renderObservation(obs)).not.toContain("Scaffold Strike+");
  });

  it("a module's word: an offered card, and the narration of a card raised between fights, read by the word of their tier", () => {
    const run = newRun(fixture, { seed: seed(5), difficulty: "regular" });
    const reward: GameState = { ...run, screen: { screen: "reward", queue: [{ choice: "card", options: [{ card: GUARD as never, tier: 2 }] }], later: [], followUps: [], bossClosed: false } };
    expect(actionNames(observe(fixture, reward)).map((n) => n.name)).toContain("take Scaffold Guard (carved)");
    const board: GameState = { ...cloneState(run), screen: { screen: "board" } };
    board.run.mech = { ...board.run.mech, cairn: { act: board.run.act, stones: MASON } };
    const key = legalActions(fixture, board).find((l) => l.action.t === "mech")!.key;
    const { state, events } = act(board, key);
    const uid = Number(key.split(":")[2]) as CardUid;
    // HG (ask T5-chassis-text 3): raised, it says the tier it reaches in the module's word, as a person would.
    expect(narrate(events, observe(fixture, board), observe(fixture, state))).toContain(`${fixture.content.cards[cardOf(state, uid) as never]!.name} is raised to dressed.`);
  });

  it("no word: a + for each tier above the game's starting tier, the same in the hand, the text game and a row's name; Junk reads plain", () => {
    const { tierWord: _, ...plain } = cairn;
    const slate: Game = { ...fixture, content: { ...fixture.content, tuning: { ...fixture.content.tuning, starterTier: 1 } }, rules: { ...fixture.rules, mechanics: { defining: plain, risk: echo } } };
    const names = (tier: number) => {
      const { s0, strike } = atTier(tier, slate);
      const obs = observe(slate, s0);
      if (obs.screen.view !== "encounter") throw new Error("not a fight");
      const face = obs.screen.hand.find((h) => h.uid === strike)!;
      const row = actionNames(obs).find((n) => n.legal.key === `endTurn:${strike}`)!.name;
      return [cardLabel(face), row, renderObservation(obs).includes(`${cardLabel(face)} #${strike}:`)];
    };
    expect(names(1)).toEqual(["Scaffold Strike", expect.stringMatching(/^stack Scaffold Strike #\d+$/), true]);
    expect(names(2)).toEqual(["Scaffold Strike+", expect.stringMatching(/^stack Scaffold Strike\+ #\d+$/), true]);
    const junk = Object.values(slate.content.cards).find((d) => d.type === "junk");
    if (junk !== undefined) expect(tierMark(slate, junk, 2)).toEqual({ word: null, plus: 0 });
  });

  it("the first game reads as it did: a starter card plain, an upgraded one with one +", () => {
    const jab = Object.values(noir.content.cards).find((d) => d.type === "attack")!;
    expect([tierMark(noir, jab, 0), tierMark(noir, jab, 1)]).toEqual([
      { word: null, plus: 0 },
      { word: null, plus: 1 },
    ]);
    expect(cardLabel({ name: jab.name, tierMark: tierMark(noir, jab, 1) })).toBe(`${jab.name}+`);
  });
});

// X4c (ask T4-mend-enemy): core's `heal` healed the player only, so no foe could mend another (delve's promise 17: the
// tenders mend Stowe, and dew stops them). `mend` is an enemy's operation beside it: the fixture's Tender mends the
// dummy TEND a turn.
describe("X4c 2: an enemy mends itself or another enemy of its fight", () => {
  /** The Tend fight with the dummy `down` below its max HP, the cairn 4 tall (so the Tender's intent shows: ask 6). */
  const tend = (down: number, game: Game = fixture): GameState =>
    edit(fight("tend", undefined, 7, game), (es) => {
      es.enc.enemies[0]!.hp = es.enc.enemies[0]!.maxHp - down;
      stateOf<CairnState>(es, cairn).height = 4;
    });
  const intentOf = (s: GameState, game: Game = fixture) => {
    const v = observe(game, s).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    return v.enemies.find((e) => e.enemy === TENDER)!.intent!;
  };

  it("the intent forecasts what lands: the mend and whom, short of the max HP, and nothing at full HP", () => {
    expect(intentOf(tend(8)).parts).toEqual([{ part: "mend", amount: TEND, who: DUMMY, name: "Scaffold Dummy" }]);
    expect(intentOf(tend(8)).text).toContain(`mends Scaffold Dummy ${TEND}`);
    expect(intentOf(tend(3)).parts).toEqual([{ part: "mend", amount: 3, who: DUMMY, name: "Scaffold Dummy" }]);
    expect(intentOf(tend(0))).toMatchObject({ nothing: "noEffect", parts: [{ part: "mend", amount: 0 }] });
  });

  it("the enemy turn mends the dummy, never past its max HP, with its event and its narration", () => {
    for (const down of [8, 3]) {
      const s0 = tend(down);
      const before = observe(fixture, s0);
      const { state, events } = act(s0, "endTurn:");
      const dummy = read(state).enc.enemies.find((e) => e.enemy === DUMMY)!;
      const healed = flat(events).filter((e) => e.e === "hp" && e.unit.unit === "enemy");
      expect(healed).toEqual([{ e: "hp", unit: { unit: "enemy", uid: dummy.uid }, delta: Math.min(TEND, down), after: dummy.hp, cause: "heal" }]);
      expect(narrate(events, before, observe(fixture, state))).toContain(`Scaffold Dummy ${dummy.uid} mends ${Math.min(TEND, down)}, to ${dummy.hp}.`);
    }
    expect(read(act(tend(3), "endTurn:").state).enc.enemies[0]!.hp).toBe(read(tend(0)).enc.enemies[0]!.maxHp);
  });

  it("an enemy mends itself", () => {
    const tender = fixture.content.enemies[TENDER]!;
    const selfish = { ...tender, pattern: { ...tender.pattern, actions: [{ ...tender.pattern.actions[0]!, effect: [{ op: "mend" as const, amount: TEND, target: { sel: "self" as const } }] }] as typeof tender.pattern.actions } };
    const game: Game = { ...fixture, content: { ...fixture.content, enemies: { ...fixture.content.enemies, [TENDER]: selfish } } };
    const s0 = edit(fight("tend", undefined, 7, game), (es) => {
      es.enc.enemies[1]!.hp -= 10;
      stateOf<CairnState>(es, cairn).height = 4;
    });
    expect(intentOf(s0, game).text).toBe(`Tend: mends ${TEND}`);
    const after = read(act(s0, "endTurn:", game).state, game).enc.enemies[1]!;
    expect(after.hp).toBe(read(s0, game).enc.enemies[1]!.hp + TEND);
  });

  it("the searching player reads it through the state: the leaf after a mend is worth less than the same leaf without one", () => {
    const tender = fixture.content.enemies[TENDER]!;
    const idle = { ...tender, pattern: { ...tender.pattern, actions: [{ ...tender.pattern.actions[0]!, effect: [] }] as typeof tender.pattern.actions } };
    const still: Game = { ...fixture, content: { ...fixture.content, enemies: { ...fixture.content.enemies, [TENDER]: idle } } };
    const leaf = (game: Game) => leafValue(game, tend(8, game), T2_DEFAULTS.weights, { steps: 0 }, false, NO_CONTEXT, T2_DEFAULTS.beam).value;
    expect(leaf(fixture)).toBeLessThan(leaf(still));
  });
});

// X4c (ask T4-won-fight): the chassis ended a cleared room before any module could act, so a module could not bring in
// what it had told (delve's fork won-fight, its second arm). `cleared` is a module's say before the room ends, under
// the L62 guard, at most `most` times a fight.
describe("X4c 3: a module's say as a cleared room would end", () => {
  /** The echo with a say: what it owes comes in at once when the room would end. */
  const answering = (most = 1, always = false): Mechanic => ({
    ...echo,
    cleared: {
      most,
      say: (es, s) => {
        const e = s as unknown as EchoState;
        if (e.owed === 0 && !always) return;
        e.owed = 0;
        e.arrived += 1;
        addEnemy(es, DUMMY, { origin: arrivalOrigin(es, DUMMY), cast: null, ownStep: null, from: null });
      },
    },
  });
  const withEcho = (risk: Mechanic): Game => ({ ...fixture, rules: { ...fixture.rules, mechanics: { defining: cairn, risk } } });
  /** A strike that fells the last enemy at 1 HP, with the echo owing one arrival (or `owed`). */
  const felling = (game: Game, owed = 1) => {
    const s0 = edit(fight("first", undefined, 7, game), (es) => {
      stateOf<EchoState>(es, echo).owed = owed;
      for (const e of es.enc.enemies) e.hp = 1;
    });
    return { s0, key: `endTurn:${hand(s0).find((u) => cardOf(s0, u) === STRIKE)!}` };
  };
  const strikeLast = (s: GameState, game: Game) => {
    const t = edit(s, (es) => {
      for (const e of es.enc.enemies) e.hp = 1;
    });
    return act(t, `endTurn:${hand(t).find((u) => cardOf(t, u) === STRIKE)!}`, game);
  };

  it("the room is not cleared while what the module told stands: the told arrival comes in at once, and the screen says so", () => {
    const game = withEcho(answering());
    const { s0, key } = felling(game);
    const v = observe(game, s0).screen;
    expect(v.view === "encounter" && v.ifCleared?.comes.map((c) => [c.enemy, c.count])).toEqual([[DUMMY, 1]]);
    const { state, events } = act(s0, key, game);
    expect(state.screen.screen).toBe("encounter");
    expect(flat(events).filter((e) => e.e === "arrived").map((e) => (e as { def: string }).def)).toEqual([DUMMY]);
    expect(stateOf<EchoState>(read(state, game), echo)).toMatchObject({ owed: 0, arrived: 1 });
    // Nothing more owed: felling the arrival ends the room, won.
    expect(strikeLast(state, game).state.run.lastEncounter?.result).toBe("victory");
  });

  // Regression (the X4c check): with an arrival told, the screen said both "Clear the room and 1 ... comes in." and "The
  // last of them are in: beat the 1 standing to win the fight.", and the second was false.
  it("while the say would bring someone, the screen does not say that beating those standing wins the fight", () => {
    const game = withEcho(answering());
    const told = renderObservation(observe(game, felling(game).s0));
    expect(told).toMatch(/Clear the room and 1 Scaffold Dummy comes in\./);
    expect(told).not.toContain("The last of them are in");
    expect(renderObservation(observe(game, felling(game, 0).s0))).toContain("The last of them are in: beat the 1 standing to win the fight.");
  });

  it("with nothing told the room ends as the chassis ends it; a module with no say never holds it (the fixture's echo)", () => {
    const game = withEcho(answering());
    const { s0, key } = felling(game, 0);
    expect(act(s0, key, game).state.run.lastEncounter?.result).toBe("victory");
    const plain = felling(fixture);
    expect(act(plain.s0, plain.key).state.run.lastEncounter?.result).toBe("victory");
  });

  it("the bound: a say that always brings someone holds the room open `most` times in the fight, and then the room ends", () => {
    const game = withEcho(answering(2, true));
    const { s0, key } = felling(game);
    let r = act(s0, key, game);
    const held: number[] = [];
    for (let n = 0; r.state.screen.screen === "encounter" && n < 6; n++) {
      held.push(read(r.state, game).enc.held?.["echo"] ?? 0);
      r = strikeLast(r.state, game);
    }
    expect(held).toEqual([1, 2]);
    expect(r.state.run.lastEncounter?.result).toBe("victory");
  });

  it("the say hears the Work that cleared the room, as far as it went: a stone stacked under the killing strike can bring what it tells", () => {
    // The echo one short of a tell; it bills the stones it hears as the room would end, and marks them billed, so its
    // turn end, which hears the same Work after, does not tell them again.
    const billing: Mechanic = {
      ...echo,
      cleared: {
        most: 1,
        say: (es, s, heard) => {
          const e = s as unknown as EchoState;
          const stones = heard.filter((x) => x.by === "cairn" && x.ev === "stacked").reduce((n, x) => n + x.n, 0);
          if (e.noise + stones < ECHO_STEP) return;
          e.noise -= ECHO_STEP;
          e.arrived += 1;
          addEnemy(es, DUMMY, { origin: arrivalOrigin(es, DUMMY), cast: null, ownStep: null, from: null });
        },
      },
    };
    const game = withEcho(billing);
    const s0 = edit(fight("first", undefined, 7, game), (es) => {
      stateOf<EchoState>(es, echo).noise = ECHO_STEP - 1;
      for (const e of es.enc.enemies) e.hp = 1;
    });
    const guard = hand(s0).find((u) => cardOf(s0, u) === GUARD)!;
    const strike = hand(s0).find((u) => cardOf(s0, u) === STRIKE)!;
    // The guard stacks 1 (the echo's sixth), the strike fells the last dummy: the say hears the stone and brings one in.
    const { state } = act(s0, `endTurn:${guard},${strike}`, game);
    expect(state.screen.screen).toBe("encounter");
    expect(stateOf<EchoState>(read(state, game), echo).arrived).toBe(1);
    // With no stone under the strike the say hears none, and the room ends won.
    const alone = act(s0, `endTurn:${strike}`, game).state;
    expect(alone.run.lastEncounter?.result).toBe("victory");
  });

  // The X4c check: with the runner's guard "no enemy stands" taken out, every test above still passed.
  it("once the defining module's say has brought someone in, the risk module's does not speak", () => {
    const bringing: Mechanic = { ...cairn, cleared: { most: 1, say: (es) => void addEnemy(es, DUMMY, { origin: arrivalOrigin(es, DUMMY), cast: null, ownStep: null, from: null }) } };
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: bringing, risk: answering(1, true) } } };
    // The echo owes nothing, so the only arrivals are the says'.
    const { s0, key } = felling(game, 0);
    const { state, events } = act(s0, key, game);
    expect(flat(events).filter((e) => e.e === "arrived")).toHaveLength(1);
    expect(read(state, game).enc.held).toEqual({ cairn: 1 });
  });

  it("L62: a risk module's say that writes the defining module's state stops the step", () => {
    const sly: Mechanic = { ...echo, cleared: { most: 1, say: (es) => void (stateOf<CairnState>(es, cairn).height = 9) } };
    const game = withEcho(sly);
    const { s0, key } = felling(game);
    expect(() => act(s0, key, game)).toThrow(/^L62: the risk module echo wrote the defining module cairn's state in cleared/);
  });
});

// X4c: the X4b check's nits (yard/notes/harness-X4b-check.md, open items 5 and the plants its tests missed).
describe("X4c 7: the nits", () => {
  it("the room's lines name no rule and say the game's word for winning a fight; the first game's say its own", () => {
    // The dummy just in, beside one that stands: the room's line, the just-in line.
    const s0 = edit(fight("first"), (es) => void addEnemy(es, DUMMY, { origin: arrivalOrigin(es, DUMMY), cast: null, ownStep: null, from: null }));
    const text = renderObservation(observe(fixture, s0));
    expect(text).toContain("The last of them are in: beat the 2 standing to win the fight.");
    expect(text).toMatch(/just in, does not act this turn; next turn: /);
    expect(text).not.toMatch(/\(rule \d+\)/);
    const one = renderObservation(observe(fixture, fight("first")));
    expect(one).toContain("Clear the room and the fight is won.");
    // The first game's words keep its rules' numbers, and since its words table (2026-12-09) close a case however it ends:
    // "close", "closed" (its text digest holds every line).
    expect([noir.words?.ruleNumbers, noir.words?.pass, noir.words?.passed]).toEqual([true, "close", "closed"]);
  });

  // Regression (the X4c check): only the room's lines followed `Words.ruleNumbers`. On the second game the text game
  // still printed "(rule 155)" after a move that does nothing (Stowe at full health), "(rule 120)" on the board's leads,
  // "Junk cannot be played (rule 9)" on Rubble.
  it("no line of the text game names a rule on a game whose words name none: a move that does nothing, the board, Junk", () => {
    const idle = edit(fight("tend", [STRIKE, "scaffold_junk", GUARD, STRIKE, GUARD, STRIKE, GUARD, STRIKE, GUARD, STRIKE]), (es) => {
      stateOf<CairnState>(es, cairn).height = 4;
      es.enc.enemies[0]!.hp = es.enc.enemies[0]!.maxHp;
      for (const h of es.enc.piles.hand) if (es.run.deck[h.uid]!.card === "scaffold_strike") es.run.deck[h.uid] = { ...es.run.deck[h.uid]!, card: "scaffold_junk" as never };
    });
    const screen = renderObservation(observe(fixture, idle));
    expect(screen).toMatch(/does nothing now: /);
    // Said once on the hand's line where every card shares it (the trunk's T5 r3), else on the card.
    expect(screen).toMatch(/Hand \(Junk cannot be played\):|\[cannot play: Junk cannot be played\]/);
    const run = newRun(fixture, { seed: seed(3), difficulty: "regular" });
    const board = renderObservation(observe(fixture, { ...cloneState(run), screen: { screen: "board" } }));
    expect(board).toMatch(/would heal \d+ HP\./);
    for (const text of [screen, board]) expect(text).not.toMatch(/\(rules? \d|, rules? \d/);
    // The first game's words keep its rules' numbers (its text digest holds every line).
    expect(renderObservation(observe(noir, { ...cloneState(newRun(noir, { seed: seed(3), difficulty: "regular" })), screen: { screen: "board" } }))).toMatch(/would heal \d+ HP \(rule 110\)\./);
  });

  it("a game with no card that scries shows no window", () => {
    expect(renderObservation(observe(fixture, fight("first")))).not.toContain("Window");
  });

  it("a module's value counts in full at an open leaf however large: two leaves 1000 HP of it apart are 1000 apart (the won leaf's target holds it)", () => {
    const leafAt = (stacked: number) => evaluate(read(edit(fight("first"), (es) => void (stateOf<CairnState>(es, cairn).stacked = stacked))));
    // The cairn prices a stacked stone at STONE_WORTH: 5000 stones more are 1000 HP more.
    expect(leafAt(15_000) - leafAt(10_000)).toBeCloseTo(1000, 6);
  });

  it("a module's acts between fights come after the day's own actions, after letting the day pass too", () => {
    const s: GameState = { ...cloneState(newRun(fixture, { seed: seed(3), difficulty: "regular" })), screen: { screen: "board" } };
    s.run.mech = { ...s.run.mech, cairn: { act: s.run.act, stones: MASON } };
    s.run.leads = [];
    s.run.offDutyLeft = 0;
    const kinds = legalActions(fixture, s).map((l) => l.action.t);
    expect(kinds[0]).toBe("walkBeat");
    expect(kinds.slice(1).every((t) => t === "mech")).toBe(true);
    expect(kinds.length).toBeGreaterThan(1);
  });
});

// HG (ask T7-mech-about): a module's event named nothing it was about, though the module knew it, so a screen could not
// stamp the enemy a card shied, fly a card from its place or move a place's numbers on the event's own cue.
describe("HG 1: a module's event says what it is about", () => {
  it("the cairn's strike names its card, its place and the enemy it hits; its stacking names its card and place", () => {
    const s0 = fight("first");
    const strike = hand(s0).find((u) => cardOf(s0, u) === STRIKE)!;
    const guard = hand(s0).find((u) => cardOf(s0, u) === GUARD)!;
    const front = read(s0).enc.enemies[0]!.uid;
    const { events } = act(s0, `endTurn:${strike},${guard}`);
    const mech = flat(events).filter((e): e is Extract<GameEvent, { e: "mech" }> => e.e === "mech" && e.by === "cairn" && (e.ev === "struck" || e.ev === "stacked"));
    expect(mech.map((e) => [e.ev, e.about])).toEqual([
      ["struck", { card: strike, block: 0, foe: front }],
      ["stacked", { card: guard, block: 1 }],
    ]);
  });

  it("an event its module says nothing about carries no `about`, so the first game's events are as they were", () => {
    const { events } = act(fight("first"), "endTurn:");
    const told = flat(events).filter((e) => e.e === "mech" && e.by === "cairn" && e.ev === "stands");
    expect(told.length).toBeGreaterThan(0);
    for (const e of told) expect("about" in e).toBe(false);
  });
});

// HG (ask T5-forecast-member): a game whose turn's end fires cards in an order (delve's Work) shows before the turn ends
// what will fire where and at which tier, and what is shown is what happens. The member is the module's; core runs it on
// a public copy.
describe("HG 2: the forecast of a turn's end", () => {
  const s0 = edit(fight("first"), (es) => {
    for (const c of Object.values(es.run.deck)) if (c.card === GUARD) es.run.deck[c.uid] = { ...c, tier: 1 };
  });
  const strike = hand(s0).find((u) => cardOf(s0, u) === STRIKE)!;
  const guard = hand(s0).find((u) => cardOf(s0, u) === GUARD)!;

  it("names each fire's place, card, tier and count, in order, and changes nothing", () => {
    const before = JSON.stringify(s0);
    expect(payloadForecast(read(s0), `${strike},${guard}`)).toEqual([
      { at: 0, card: strike, tier: 0, times: 1 },
      { at: 1, card: guard, tier: 1, times: 1 },
    ]);
    expect(JSON.stringify(s0)).toBe(before);
  });

  it("what is shown is what happens: the fires are the stones the step then works, card and place", () => {
    const payload = `${guard},${strike}`;
    const shown = payloadForecast(read(s0), payload)!.map((f) => ({ card: f.card, block: f.at }));
    const { events } = act(s0, `endTurn:${payload}`);
    const worked = flat(events).flatMap((e) => (e.e === "mech" && e.by === "cairn" && e.about?.card !== undefined ? [{ card: e.about.card, block: e.about.block }] : []));
    expect(worked).toEqual(shown);
  });

  it("is null for a payload the module refuses, and undefined for a module that forecasts nothing (the first game)", () => {
    expect(payloadForecast(read(s0), `${strike},${strike}`)).toBeNull();
    expect(payloadForecast(read(s0), "not a stack")).toBeNull();
    expect(noir.rules.mechanics.defining.endTurn?.forecast).toBeUndefined();
    expect(payloadForecast(read(s0, noir), "")).toBeUndefined();
  });
});

// HG (asks T5-contract-members, T5-found-tier): what the second game's T5 changed in the run layer a module relies on,
// held on the fixture so it holds for any game (docs/yard/harness/X4-contract.md, "What HG added").
describe("HG 3: the run layer a module relies on", () => {
  const ACT = fixture.content.acts[0]!;
  /** The fixture's board on `day` of Hard, with `leads` on it and the mason paid. */
  const boardOn = (day: number, leads: readonly string[]): GameState => {
    const s = cloneState(newRun(fixture, { seed: seed(11), difficulty: "hard" }));
    s.screen = { screen: "board" };
    s.run.day = day;
    s.run.leads = leads.map((lead) => ({ lead: lead as never, lastDay: day, soured: false }));
    s.run.mech = { ...s.run.mech, cairn: { act: s.run.act, stones: MASON } };
    return s;
  };
  const mason = (s: GameState) => legalActions(fixture, s).filter((l) => l.action.t === "mech");

  it("a module's acts between fights are listed on a day a lead must be followed, and on the reward screen", () => {
    const forced = boardOn(fixture.content.economy.daysPerAct - 1, [ACT.midpoint]);
    expect(legalActions(fixture, forced).some((l) => l.action.t === "follow")).toBe(true);
    expect(mason(forced).length).toBeGreaterThan(0);
    const reward: GameState = { ...boardOn(2, []), screen: { screen: "reward", queue: [{ choice: "card", options: [{ card: GUARD as never, tier: 0 }] }], later: [], followUps: [], bossClosed: false } };
    const raise = mason(reward)[0];
    expect(raise).toBeDefined();
    const r = step(fixture, reward, raise!.action);
    if (!r.ok) throw new Error("the raise was refused on the reward screen");
    expect(r.state.screen).toEqual(reward.screen);
  });

  it("every day the act's elites are rolled for is a day a lead arrives, and not the midpoint's (rule 121)", () => {
    const last = fixture.content.economy.daysPerAct;
    const arrives = (d: number) => d === 2 || (d >= 3 && d <= last - 2 && d !== MIDPOINT_DAY);
    for (let i = 0; i < 40; i++) {
      const days = eliteDays(fixture, newRun(fixture, { seed: seed(1000 + i), difficulty: "hard" }).run);
      expect(days.filter((d) => !arrives(d)), `seed ${1000 + i}`).toEqual([]);
    }
  });

  it("Hard's first elite is due no later than the day before the midpoint must be, whatever the economy says (rule 132)", () => {
    const eco = fixture.content.economy;
    expect(eco.hard.firstEliteBy).toBeGreaterThan(eco.daysPerAct - 2);
    const s = boardOn(eco.daysPerAct - 2, [ACT.midpoint, ACT.elites[0]!]);
    expect(firstEliteBy(fixture, s.run)).toBe(eco.daysPerAct - 2);
    expect(mustFollow(fixture, s)).toEqual({ lead: ACT.elites[0], rule: 132 });
  });

  it("a card found in a run starts at the starter's tier, one up where the act's chance upgrades it", () => {
    const slate: Game = { ...fixture, content: { ...fixture.content, tuning: { ...fixture.content.tuning, starterTier: 1 } } };
    expect([foundTier(fixture), foundTier(slate)]).toEqual([0, 1]);
    for (let i = 0; i < 20; i++) {
      const run = cloneState(newRun(slate, { seed: seed(2000 + i), difficulty: "regular" })).run;
      const offer = rollCardOffer(slate, run, rngKeys.offer(`hg/${i}` as never), "normal");
      for (const o of offer) expect([1, 2], `seed ${2000 + i}`).toContain(o.tier);
    }
  });

  it("an end of the turn the module refuses is refused with the module's words for why", () => {
    const s0 = fight("first");
    const strike = hand(s0).find((u) => cardOf(s0, u) === STRIKE)!;
    const r = step(fixture, s0, { t: "endTurn", payload: `${strike},${strike}` });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.rejected).toEqual({ reason: "illegal", key: `endTurn:${strike},${strike}`, why: "a card is stacked once" });
  });
});

// HG (ask T5-chassis-text): the chassis's text on a game with its own words, by its words and its modules, never by its
// id; the first game's words keep its lines (its text digest is unchanged).
describe("HG 4: the chassis's text on a game with its own words", () => {
  /** The fixture's first fight, its waves spent, the echo owing `owed`. */
  const lastIn = (owed: number): GameState =>
    edit(fight("first"), (es) => {
      for (const w of es.enc.waves) w.came = Math.max(1, w.came);
      stateOf<EchoState>(es, echo).owed = owed;
    });
  const screenOf = (s: GameState, game: Game = fixture) => {
    const v = observe(game, s).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    return v;
  };

  it("with an arrival a module told still to come, the screen does not say the last of them are in", () => {
    const told = screenOf(lastIn(1));
    expect(told.fightThrough).toEqual({ standing: told.enemies.length, coming: 1 });
    const text = renderObservation(observe(fixture, lastIn(1)));
    expect(text).toContain(`Beat the ${told.enemies.length} standing to win the fight before the one told comes in.`);
    expect(text).not.toContain("The last of them are in");
    // Nothing told: the line as it was, and the observation without the count.
    expect(screenOf(lastIn(0)).fightThrough).toEqual({ standing: told.enemies.length });
    expect(renderObservation(observe(fixture, lastIn(0)))).toContain(`The last of them are in: beat the ${told.enemies.length} standing to win the fight.`);
  });

  /** An enemy act made by hand on the fixture's first fight: the first foe gives itself a status, guards and hits you. */
  function actLines(words: Partial<Words> | undefined): string[] {
    const s = fight("first");
    const foe = read(s).enc.enemies[0]!;
    const name = fixture.content.enemies[foe.enemy]!.name;
    const events: EventBlock[] = [
      {
        block: "enemyTurn",
        label: "",
        children: [
          {
            block: "enemyAct",
            label: name,
            children: [
              { e: "status", unit: { unit: "enemy", uid: foe.uid }, status: "weak" as never, delta: 2, after: 2 },
              { e: "block", unit: { unit: "enemy", uid: foe.uid }, delta: 8, after: 8 },
              { e: "hit", target: { unit: "player" }, amount: 5, attack: true, absorbed: 0 },
            ],
          },
        ],
      },
    ];
    const game: Game = words === undefined ? fixture : { ...fixture, words: { ...fixture.words, ...words } };
    const obs = observe(game, s);
    return narrate(events, obs, obs);
  }

  it("a foe's act is led by the name the screen gives it, which a line naming it does not repeat, and a total reads ', to N'", () => {
    const s = fight("first");
    const foe = read(s).enc.enemies[0]!;
    const named = `${fixture.content.enemies[foe.enemy]!.name} ${foe.uid}`;
    const lines = actLines(undefined);
    expect(lines).toContain(`${named} gains 8 Block, to 8.`);
    expect(lines).toContain(`${named}: you take 5.`);
    expect(lines.some((l) => l.startsWith(`${named}: ${named}`))).toBe(false);
    // The first game's words: led by its kind, and since its words table (2026-12-09) a total as ", to 8".
    const kind = actLines({ actorLead: noir.words!.actorLead!, totals: noir.words!.totals! });
    expect(kind).toContain(`${fixture.content.enemies[foe.enemy]!.name}: you take 5.`);
    expect(kind).toContain(`${named} gains 8 Block, to 8.`);
    // Brackets stay a form a game may choose.
    expect(actLines({ totals: "brackets" })).toContain(`${named} gains 8 Block (8).`);
  });

  it("a foe that loses its move says so in the game's words; the first game's words keep Hesitate", () => {
    const s = edit(fight("first"), (es) => hesitate(es, es.enc.enemies[0]!.uid));
    const plain = renderObservation(observe(fixture, s));
    expect(plain).toMatch(/intends Hesitate/);
    const worded: Game = { ...fixture, words: { ...fixture.words, hesitates: "loses its next move" } };
    const text = renderObservation(observe(worded, s));
    expect(text).toMatch(/; loses its next move/);
    expect(text).not.toMatch(/Hesitate/);
  });

  it("a hit a module takes whole does not say you take it", () => {
    const s0 = edit(fight("flags"), (es) => void (stateOf<CairnState>(es, cairn).height = 20));
    const { state, events } = act(s0, "endTurn:");
    const lines = narrate(events, observe(fixture, s0), observe(fixture, state));
    const shove = lines.filter((l) => / of 4: /.test(l) || / take 4: /.test(l));
    expect(shove.length).toBe(1);
    expect(shove[0]).toMatch(/you take nothing of 4: 4 taken before Block, 0 into Block, 0 off your HP\.$/);
  });

  it("a game none of whose Scenes act prints no Scene; the first game's Scenes act", () => {
    expect(renderObservation(observe(fixture, fight("first")))).not.toMatch(/^Scene:/m);
    expect(unusedParts(noir)).not.toContain("scene");
  });

  it("a mend's words say what lands: the HP its one target is short, as its part does", () => {
    const tend = (down: number) =>
      edit(fight("tend"), (es) => {
        es.enc.enemies[0]!.hp = es.enc.enemies[0]!.maxHp - down;
        stateOf<CairnState>(es, cairn).height = 4;
      });
    const text = (s: GameState) => screenOf(s).enemies.find((e) => e.enemy === TENDER)!.intent!.text;
    expect(text(tend(3))).toContain("mends Scaffold Dummy 3");
    expect(text(tend(8))).toContain(`mends Scaffold Dummy ${TEND}`);
  });
});
