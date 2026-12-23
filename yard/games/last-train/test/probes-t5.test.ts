// T5 r1 p1 triage: the defects the probes' players found (run/results/T5/r1/p1/triage.md), one test a finding, each
// failing on the lane as the probes found it. The finding's number is the report's.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, GameEvent, GameState } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, cardDef, cardLabel, carriedOf, cloneState, createLog, encSim, enemyDef, legalAction, newRun, observe, seed, step, tierMark, toExhausted } from "../../../packages/core/src/index.ts";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { encounterState, loadTable, parseFlags, runChoice, seedsOf } from "../../../packages/sim/src/index.ts";
import { narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { measuringRung } from "../../../harness/jobs/ladder.ts";
import * as pack from "../content/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CINDER, FITTING_KEYS, card, fight, fitting, foe } from "../content/keys.ts";
import { CARD_KEYS } from "../content/keys.ts";
import { enemyOpText } from "../mechanics/train/foes.ts";
import { carHit } from "../mechanics/train/hits.ts";
import { ASH_TUNING } from "../mechanics/ash/tuning.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { trainRules } from "../mechanics/train/rulebook.ts";
import { trainTell } from "../mechanics/train/tells.ts";
import { cardWords, relicWords } from "../mechanics/train/words.ts";
import type { TrainCtx, TrainPort, TrainRun, TrainState, TrainTuning } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import { fittingHolds } from "./helpers/fake-port.ts";
import { addCard, fakeCtx, fakeFight, onFlatcar } from "./helpers/fake-port.ts";
import type { FakeFight } from "./helpers/fake-port.ts";
import { edit, endTurn, fightOf, fixture, flat, play, read, trainIn, uidsOf } from "./helpers/train-fixture.ts";

const DEV = seedsOf("dev", 1)[0]!;

// ---- helpers on the pack ------------------------------------------------------------------------------------------

/** A fight of the pack on a dev seed, its deck these kinds at these tiers. */
function start(f: Parameters<typeof fight>[0], deck: readonly (readonly [CardKey, number])[]): GameState {
  const cards = deck.map(([k, tier]) => ({ card: card(k), upgraded: tier > 0, tier }));
  return encounterState(game, { caseId: fight(f), difficulty: "hard", soured: false, deck: cards, relics: [], flags: [], hp: game.content.economy.maxHp }, DEV);
}

/** The pack's fight as a sim, the log off. */
const sim = (s: GameState): EncSim => encSim({ game, state: s, log: createLog(false) });

/**
 * A whole run of the pack on Hard, every fight won by setting each foe to 1 health and playing an attack at it (the
 * turn ended when the hand holds none), every other screen's first choice taken. `look` sees the state before each
 * step; it stops the run by returning true.
 */
function walkRun(runSeed: number, look: (s: GameState) => boolean): void {
  let s: GameState = newRun(game, { seed: seed(runSeed), difficulty: "hard" });
  for (let i = 0; i < 600 && s.screen.screen !== "over"; i++) {
    if (look(s)) return;
    const obs = observe(game, s);
    let key = obs.legal[0]!.key;
    if (s.screen.screen === "encounter") {
      s = cloneState(s);
      for (const e of sim(s).enc.enemies) e.hp = 1;
      const legal = observe(game, s).legal;
      key = (legal.find((l) => l.action.t === "play" && /:e\d+$/.test(l.key)) ?? legal.find((l) => l.action.t === "endTurn")!).key;
    }
    const l = legalAction(game, s, key);
    if (l === null) throw new Error(`${key} is not legal`);
    const r = step(game, s, l.action);
    if (!r.ok) throw new Error(`${key} was refused`);
    s = r.state;
  }
}

/** The train in the run, as the run carries it between fights. */
const runTrain = (s: GameState): TrainRun => s.run.mech![TRAIN] as unknown as TrainRun;

// ---- finding 1: the measuring player's run policy takes no card ----------------------------------------------------

describe("finding 1: the measuring player takes cards", () => {
  // The prior run policy values every card the train fires below a skip (sim policy.ts `firedByModule`, prior weight 0):
  // on dev seed 1000003 it skipped all 14 card rewards of a whole run (scores -1.1 to -7.1 against the skip's 0), and
  // the fork job's drafter took 0 of 87 jade offers. The census, the growth measure and every whole-run fork reading
  // then measure a ten-card starter that never grows, where the model players won through two acts by taking cards.
  it("finding 1: the measuring player's run policy takes a card at some card reward of Act 1, not the skip every time", () => {
    const rung = measuringRung(readManifest("last-train"));
    expect(rung).not.toBeNull();
    const at = rung!.flags.indexOf("--policy");
    const named = at < 0 ? "prior" : rung!.flags[at + 1]!;
    const table = loadTable(named.includes("/") ? new URL(`../../../${named}`, import.meta.url).pathname : named);
    expect(parseFlags(["--game", "last-train", ...rung!.flags]).spec).toBeDefined();
    const chosen: string[] = [];
    walkRun(1000003, (s) => {
      if (s.run.act !== 1) return true;
      const obs = observe(game, s);
      if (obs.screen.view === "reward" && obs.legal.some((l) => l.action.t === "takeCard")) chosen.push(runChoice(game, obs, { weights: table.weights, rates: table.rates, deckOverrides: {} })[0]!.legal.key);
      return false;
    });
    expect(chosen.length).toBeGreaterThan(2);
    expect(chosen.filter((k) => k.startsWith("takeCard:"))).not.toEqual([]);
  });
});

// ---- finding 2: the pack's run never grows the train ---------------------------------------------------------------

describe("finding 2: the run picks up carriages (promise 22)", () => {
  // `pickUp` has no caller outside its test and the forks' runner (players/record.ts PICK_UPS, four Pick-ups a run), so
  // every played run kept three flatcars for all its fights while the fork job measured trains of up to seven.
  it("finding 2: the pack's own run brings a carriage before Act 1's boss", () => {
    const most: number[] = [];
    walkRun(1000003, (s) => {
      if (s.run.act !== 1) return true;
      most.push(runTrain(s).flatcars);
      return false;
    });
    expect(Math.max(...most)).toBeGreaterThan(TRAIN_TUNING.startFlatcars);
  });
});

// ---- finding 3: a car takes a hit of any size whole ----------------------------------------------------------------

/** A foe's hit landed as core's `dealHit` lands it on the fake fight: the train's step before Block, Block, then health. Returns the health lost. */
function land(ctx: TrainCtx, f: FakeFight, amount: number): number {
  const answer = carHit(ctx, { amount, flags: ["car:rear"], source: 100 }, f.block);
  const absorbed = answer.block ? Math.min(f.block, answer.pass) : 0;
  f.block -= absorbed;
  const lost = Math.min(f.hp, answer.pass - absorbed);
  f.hp -= lost;
  return lost;
}

describe("finding 3: a hit past a carriage's Hold reaches Daisy (promise 12)", () => {
  // Players laid the cheapest card where an intent's car hit would land and Daisy took none of a 16, a 20 or a 26
  // (model-b F1, model-c 3, model-d 6, first-timer-b 2: about half of all lays were such shields).
  for (const carHitArm of ["loose", "hold"] as const) {
    it(`finding 3: under carHit ${carHitArm}, a 26 on a Brace carriage at no Block costs Daisy all but what the carriage can hold`, () => {
      const f = fakeFight([{ key: "drover", hp: 110, at: "alongside" }]);
      const t: Partial<TrainTuning> = { carHit: carHitArm };
      const base = fakeCtx(f, { flatcars: 3, tuning: t });
      const port: TrainPort = { ...base.port };
      const ctx: TrainCtx = { ...base, port };
      onFlatcar(ctx, f, 1, addCard(f, 1, "brace"));
      f.block = 0;
      const lost = land(ctx, f, 26);
      expect(lost).toBeGreaterThanOrEqual(26 - ctx.t.hold);
      expect(lost).toBeGreaterThan(0);
    });
  }
});

// ---- finding 4: the seams between acts play no scene ---------------------------------------------------------------

describe("finding 4: every seam between acts plays a scene (B5.14-seam-shown, gate content.act-seams)", () => {
  it("finding 4: each act that leads to another has a closing, or the next act an opening", () => {
    const acts = game.content.acts;
    for (let i = 0; i + 1 < acts.length; i++) {
      const scenes = (acts[i]!.closing?.length ?? 0) + (acts[i + 1]!.opening?.length ?? 0);
      expect(scenes, `the seam from act ${acts[i]!.act} to act ${acts[i + 1]!.act}`).toBeGreaterThan(0);
    }
  });
});

// ---- finding 5: Dining Car pays while it sits out for Drag ---------------------------------------------------------

describe("finding 5: a carriage sitting out for Drag hears nothing (promise 6)", () => {
  // model-d run2 line 137: "Energy 4/3" while the train panel showed "Flatcar 3: Dining Car. Sits out: Drag." The opening
  // draw's hearing (index.ts afterDraw) runs on a chain outside the run, so Drag never reaches it.
  it("finding 5: a coupled Dining Car on the back carriage under Drag 1 gains no energy from the opening draw", () => {
    const deck: readonly CardKey[] = ["headbutt", "headbutt", "headbutt", "brace", "brace", "brace", "coal_shovel", "dining_car"];
    const s = fightOf("first", deck, { fittings: ["first_class_berth"], run: (r, run) => ({ ...r, berths: { berth_1: uidsOf(run, "dining_car")[0]! } }) });
    expect(trainIn(s).cars["1"]).toBe(uidsOf(s.run, "dining_car")[0]);
    const dragged = edit(s, (_es, t) => {
      t.drag = 1;
    });
    const two = endTurn(dragged).state;
    expect(trainIn(two).drag).toBeGreaterThan(0);
    expect(read(two).enc.player.energy).toBe(fixture.content.economy.energy);
  });
});

// ---- finding 6: the highball is not shown before it is blown -------------------------------------------------------

/** The pack's fight with the first hand's cards of these kinds coupled on flatcars 1, 2, ... */
function coupled(s: GameState, kinds: readonly CardKey[]): GameState {
  const c = cloneState(s);
  const es = sim(c);
  const t = es.enc.mech![TRAIN] as unknown as TrainState;
  kinds.forEach((k, i) => {
    const h = es.enc.piles.hand.find((x) => es.run.deck[x.uid]!.card === card(k))!;
    toExhausted(es, h.uid);
    t.cars[String(i + 1)] = h.uid;
  });
  return c;
}

describe("finding 6: the highball's price and run are shown before it is taken (promise 16)", () => {
  const s = coupled(start("a1_heelers", [["brace", 0], ["brace", 0], ["headbutt", 0], ["headbutt", 0], ["headbutt", 0]]), ["brace", "headbutt"]);

  it("finding 6: the pack exports a forecast, and it forecasts the highball", () => {
    const forecastWork = (pack as Record<string, unknown>)["forecastWork"];
    expect(typeof forecastWork).toBe("function");
    const r = (forecastWork as (g: typeof game, st: GameState, p: string) => unknown)(game, s, ":hb");
    expect(r).not.toBeNull();
  });

  it("finding 6: the screen names the highball's energy and its Cinders where it lists it", () => {
    // The action list's highball end (the Incoming line names the highball as an end it is not read for: LN446).
    const line = renderObservation(observe(game, s))
      .split("\n")
      .find((l) => /^\s+\d+\. .*highball/i.test(l) && !/:hb/.test(l));
    expect(line).toBeDefined();
    expect(line).toMatch(/energy/i);
    expect(line).toMatch(/Cinder/i);
  });
});

// ---- finding 7: the hook's price is hidden -------------------------------------------------------------------------

describe("finding 7: the Hook Car's intent says what a hooked card gives the Hangman", () => {
  // Three seats were surprised by "Hook Car: The Hangman Express has Strength +4": the intent said "hooks your rear car".
  it("finding 7: the hook's words name the Strength each card it holds gives the Hangman", () => {
    expect(enemyOpText("hook:rear", 0)).toMatch(/Strength/);
  });
});

// ---- finding 8: an intent names a car its foe does not stand on -----------------------------------------------------

describe("finding 8: a hit on the carriage a foe stands on names no carriage while it stands on none", () => {
  // "Brand the Car: 18 damage (on the car it stands on)" was shown with the Inspector on no car, and the hit landed on
  // Daisy (model-c 12, model-d 3, first-timer-a 5, first-timer-b 9): a decoy laid where the words pointed took nothing.
  it("finding 8: the Brand Inspector's Brand the Car, with no car boarded, does not say it hits the car it stands on", () => {
    const s0 = start("a1_inspector", [["brace", 0], ["brace", 0], ["headbutt", 0], ["headbutt", 0], ["headbutt", 0]]);
    const s = cloneState(s0);
    const es = sim(s);
    const inspector = es.enc.enemies.find((e) => e.enemy === foe("brand_inspector"))!;
    const move = enemyDef(es.game.content, inspector.enemy).pattern.actions.find((a) => a.name === "Brand the Carriage")!;
    inspector.intent = { ...inspector.intent!, action: move.id };
    (es.enc.mech![TRAIN] as unknown as TrainState).boarders = {};
    const screen = renderObservation(observe(game, s));
    expect(screen).toContain("Brand the Carriage");
    expect(screen).not.toContain("on the carriage it stands on");
  });
});

// ---- finding 9: words a player misreads -----------------------------------------------------------------------------

describe("finding 9: the train's lines say what happened", () => {
  it("finding 9: a coupling's line names the card at its tier", () => {
    const deck: readonly CardKey[] = ["headbutt", "headbutt", "headbutt", "brace", "brace", "coal_shovel", "coal_shovel", "coal_shovel"];
    const s = edit(fightOf("first", deck), (es) => {
      for (const h of es.enc.piles.hand) if (es.run.deck[h.uid]!.card === card("coal_shovel")) (es.run.deck[h.uid] as { tier: number }).tier = 1;
    });
    const shovel = read(s).enc.piles.hand.find((h) => s.run.deck[h.uid]!.card === card("coal_shovel"))!.uid;
    const told = flat(endTurn(s, `${shovel}@1`).events)
      .flatMap((e: GameEvent) => (e.e === "mech" && e.ev === "couple" && "told" in e ? [e.told as string] : []));
    const def = cardDef(fixture.content, card("coal_shovel"));
    expect(told).toContain(`${cardLabel({ name: def.name, tierMark: tierMark(fixture, def, 1) })} couples on carriage 1.`);
  });

  it("finding 9: a played Heat card says the Heat it made", () => {
    const deck: readonly CardKey[] = ["coal_shovel", "coal_shovel", "coal_shovel", "coal_shovel", "coal_shovel"];
    const s = fightOf("first", deck);
    const shovel = read(s).enc.piles.hand[0]!.uid as CardUid;
    const told = flat(play(s, shovel).events).flatMap((e: GameEvent) => (e.e === "mech" && "told" in e ? [e.told as string] : []));
    expect(told.some((l) => /Heat/.test(l))).toBe(true);
  });

  it("finding 9: the Town's first model is not 'another'", () => {
    expect(trainTell({ by: TRAIN, ev: "build", n: 1 }, CHASSIS_WORDS)).not.toMatch(/another/);
  });

  it("finding 9: a hit on a carriage says the carriage took it, after Block, as the train meets it", () => {
    const taken = game.words?.takenAfterBlock;
    expect(taken).toBeDefined();
    expect(taken).toMatch(/car/);
  });

  it("finding 9: no card, fitting or rule calls one pass of the train a 'run', the word a whole run has", () => {
    const pass = /\b(this|each|last|next|a given) run\b|\bfires twice each run\b/i;
    const texts: string[] = [
      ...FITTING_KEYS.map((k) => relicWords(game, game.content.relics[fitting(k)]!)!),
      ...trainRules().map((r) => r.text),
      ...CARD_KEYS.flatMap((k) => [0, 1].map((tier) => cardWords(game, cardDef(game.content, card(k)), tier) ?? "")),
    ];
    expect(texts.filter((t) => pass.test(t))).toEqual([]);
  });
});

// ---- finding 13: small screen words (the fixer's, T5 r1) --------------------------------------------------------------

describe("finding 13: the screen says what the train has and what a foe will do", () => {
  it("finding 13: a Berth's card is named on the run's line once chosen", () => {
    const s = fightOf("first", ["headbutt", "headbutt", "headbutt", "brace", "brace", "steam_hammer"], {
      fittings: ["first_class_berth"],
      run: (r, run) => ({ ...r, berths: { berth_2: uidsOf(run, "steam_hammer")[0]! } }),
    });
    expect(carriedOf(fixture, s.run).join(" ")).toContain("First-Class Berth: Steam Hammer on carriage 2");
  });

  it("finding 13: a boarding says it takes the nearest carriage when the one it names is not there", () => {
    expect(enemyOpText("board:third", 0)).toMatch(/nearest/);
  });

  it("finding 13: Incoming names the carriages beside Block, which take a carriage hit's share", () => {
    expect(game.words?.incomingAfter).toMatch(/car/);
  });

  it("finding 13: the Cinder's face says what it burns with Asbestos Gloves bolted on", () => {
    const says = (held: readonly string[]) => cardWords(game, cardDef(game.content, CINDER), 0, held);
    expect(says([])).toContain(`burns you for ${ASH_TUNING.burn} and is gone.`);
    expect(says([fitting("asbestos_gloves")])).toContain(`burns you for ${fittingHolds("asbestos_gloves", "softCinders")} and is gone.`);
  });
});

describe("finding 13: a Runaway Boiler burn is told once", () => {
  it("finding 13: the whistle's boiler burn names its number on one line only", () => {
    const s = edit(fightOf("first"), (_es, t) => {
      t.heat = 10;
      t.turn.boilers = 1;
    });
    const r = endTurn(s);
    const lines = narrate(r.events, observe(fixture, s), observe(fixture, r.state));
    const burn = Math.floor(10 / TRAIN_TUNING.boilerEvery);
    expect(lines.some((l) => /Runaway Boiler/.test(l))).toBe(true);
    expect(lines.filter((l) => new RegExp(`\\b${burn}\\b`).test(l) && /Boiler|health|lose|burn/i.test(l))).toHaveLength(1);
  });
});
