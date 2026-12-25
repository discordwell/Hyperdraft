// The pack's own test: what it holds, the fights it deals on the chart of the line (content/map.ts; test/chart.test.ts
// holds the chart itself), what it offers, and whole runs played in the text game through its own path: the screen as
// text, the actions as a person types them (a listed number, or a fight's action typed as its key), and what happened,
// until the run is over, on each difficulty. The soak (game.soak.test.ts) plays whole runs by the sim's players.
//
// It names no number of cards, foes, fights or fittings: a new one is a row in its own file, and what each says and does
// is tested beside its kind (test/cards/, test/foes/, test/fittings.test.ts).

import { describe, expect, it } from "vitest";
import type { CardId, CaseId, Difficulty, GameState, MapStop } from "../../../packages/core/src/index.ts";
import { LAST_STOP, bossCase, changeStacks, cloneState, createLog, encSim, encounterKey, harderKinds, initialRun, makeMap, newRun, observe, rngKeys, rollCardOffer, rollFenceStock, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { makeBot, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { scaffoldIn } from "../../../harness/scaffold/mark.ts";
import * as pack from "../content/index.ts";
import { EAR_TAG, game } from "../content/index.ts";
import { ACTS, ROOMS } from "../content/fights.ts";
import { CHART } from "../content/map.ts";
import { FLAGGED, RATTLED, STRENGTH } from "../content/foes.ts";
import type { CardKey } from "../content/keys.ts";
import { BOTTLE_KEYS, BOXCAR, BUILDS, CARD_KEYS, CINDER, DEALT_FIGHTS, FIGHTS, FIGHT_KEYS, FITTING_KEYS, FOE_KEYS, STARTER, bottle, card, fight, fitting, foe } from "../content/keys.ts";
import { CARD_DEFS } from "../mechanics/train/cards.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { ASH_TUNING } from "../mechanics/ash/tuning.ts";
import { caseData, opened, turnOn } from "./helpers-old/pack.ts";

const DEV = seedsOf("dev", 4);

/** A small seeded generator: the same seed types the same commands. */
function typist(n: number): () => number {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type TextRun = { readonly result: string; readonly commands: number; readonly screens: ReadonlySet<string>; readonly fights: number; readonly acts: number };

/**
 * One run in the text game, typed by a seeded player: on a fight's turn, the action the sim's greedy player would take,
 * typed as its key (a card played at random loses the first fight); everywhere else a listed action by number.
 */
function playInText(runSeed: number, difficulty: Difficulty): TextRun {
  let state: GameState = newRun(game, { seed: seed(runSeed), difficulty });
  const pick = typist(runSeed);
  const player: Bot = makeBot(game, { bot: "greedy" });
  player.reset();
  let commands = 0;
  let fights = state.screen.screen === "encounter" ? 1 : 0;
  const screens = new Set<string>();
  while (state.screen.screen !== "over") {
    if (commands > 20_000) throw new Error(`seed ${runSeed}: no end after ${commands} commands`);
    // The greedy player lets a fight that can't hurt it go on for ever: say which, rather than play it to the limit above.
    if (state.screen.screen === "encounter" && state.screen.enc.turn > 100) throw new Error(`seed ${runSeed}: ${state.screen.enc.key} has no end: it is on turn ${state.screen.enc.turn}`);
    const obs = observe(game, state);
    expect(renderObservation(obs).length).toBeGreaterThan(0);
    screens.add(state.screen.screen);
    const named = actionNames(obs);
    expect(named.length).toBeGreaterThan(0);
    const fighting = state.screen.screen === "encounter" && state.screen.enc.pending === null;
    const typed = fighting ? player.decide(obs, publicModel(game, state)).key : String(1 + Math.floor(pick() * named.length));
    const parsed = parseCommand(typed, named, obs);
    if (!parsed.ok) throw new Error(`seed ${runSeed}: ${typed}: ${parsed.error}`);
    const r = step(game, state, parsed.legal.action, { events: true });
    if (!r.ok) throw new Error(`seed ${runSeed}: rejected ${parsed.legal.key}: ${r.rejected.reason}`);
    narrate(r.events, obs, observe(game, r.state));
    if (state.screen.screen !== "encounter" && r.state.screen.screen === "encounter") fights++;
    state = r.state;
    commands++;
  }
  return { result: state.screen.result, commands, screens, fights, acts: state.run.act };
}

/**
 * The hard fights the sheets of the chart offer beside a plain way, read as `content.board-ways` reads a run on a map
 * (packages/lint/src/board-walk.ts `readMaps`): each act's sheet as a run of the seed makes it, each stop's ways on
 * and the first row's, a choice with a Hard fight and a stop of another kind among them. Reads runs until it has met
 * `all`, and gives up after 60.
 */
function hardBeside(all: number): ReadonlySet<CaseId> {
  const harder = new Set(harderKinds(CHART));
  const out = new Set<CaseId>();
  for (let n = 1; n <= 60 && out.size < all; n++)
    for (const act of [1, 2, 3] as const) {
      const run = initialRun(game, { seed: seed(70_000 + n), difficulty: "hard" });
      const map = makeMap(game, { ...run, act }, act);
      const byId = new Map(map.stops.map((x) => [x.id, x]));
      const choices = [map.stops.filter((x) => x.row === 0), ...map.stops.map((x) => x.to.map((t) => byId.get(t)).filter((y): y is MapStop => y !== undefined))];
      for (const ways of choices) {
        const hard = ways.filter((w) => harder.has(w.kind));
        if (hard.length > 0 && hard.length < ways.length) for (const w of hard) if (w.case !== null) out.add(w.case);
      }
    }
  return out;
}

describe("the probe pack", () => {
  const c = game.content;

  it("is last-train's own: named last-train-probe, with no scaffold mark left", () => {
    expect(c.name).toBe("last-train-probe");
    expect("scaffold" in pack).toBe(false);
    expect(scaffoldIn(game)).toEqual({ named: false, keys: [] });
  });

  it("deals every card of its builds, the Cinder and the boxcar, no card in two builds, starts from five Headbutts and five Braces, and gives Hard the Ear Tag", () => {
    expect(Object.values(BUILDS).reduce((n, rows) => n + Object.keys(rows).length, 0)).toBe(CARD_KEYS.length);
    expect(Object.keys(c.cards).sort()).toEqual([...CARD_KEYS.map(card), CINDER, BOXCAR, ...BOTTLE_KEYS.map(bottle), EAR_TAG.id].sort());
    for (const d of CARD_DEFS) expect(c.cards[d.id]).toBe(d);
    expect(c.starterDeck).toEqual(STARTER.map(card));
    expect([STARTER.filter((k) => k === "headbutt").length, STARTER.filter((k) => k === "brace").length, STARTER.length]).toEqual([5, 5, 10]);
    expect(c.hardJunk).toBe(EAR_TAG.id);
    expect([EAR_TAG.type, EAR_TAG.leaves]).toEqual(["junk", "never"]);
  });

  // Regression: a Coal Shovel was sold and paid out to a deck with nothing that uses Heat (core CardDef `onlyMakes`).
  it("tells the offers which cards only make Heat and which spend it", () => {
    const said = (k: CardKey) => {
      const c = CARD_DEFS.find((x) => x.id === card(k))!;
      if (c.type === "junk") throw new Error(`${k} is offered nowhere`);
      return [k, c.onlyMakes ?? "more than Heat", c.spends?.includes("heat") === true ? "spends it" : "spends none"];
    };
    for (const k of ["bellows", "blast_pipe", "condenser", "runaway_boiler", "stokers_pride"] as const) expect(said(k)).toEqual([k, "heat", "spends none"]);
    for (const k of ["firebox_blast", "pressure_valve", "scalding_jet", "steam_hammer", "well_done"] as const) expect(said(k)).toEqual([k, "more than Heat", "spends it"]);
    for (const k of ["coal_shovel", "hot_box", "headbutt"] as const) expect(said(k)).toEqual([k, "more than Heat", "spends none"]);
  });

  it("offers every card but the starter's, those that have left the offers and the Hired Hand, which a fight makes, after fights and in the shop, and nothing it offers is a card no run may hold", () => {
    const run = initialRun(game, { seed: seed(1), difficulty: "regular" });
    const left = CARD_KEYS.filter((k) => c.cards[card(k)]!.rarity === "special").sort();
    expect(left).toEqual(["axle_grease", "chuck_wagon", "copycow", "gravy_train", "high_steaks", "hired_hand", "insurance_job", "kindling", "loading_dock", "rattle_the_rails", "round_trip", "switchback"]);
    const offered = CARD_KEYS.filter((k) => c.cards[card(k)]!.rarity !== "starter" && !left.includes(k)).map(card).sort();
    const met = { fight: new Set<CardId>(), shop: new Set<CardId>() };
    // Day after day until each has been met both ways; a rare one takes a while.
    for (let day = 1; day <= 4000 && (met.fight.size < offered.length || met.shop.size < offered.length); day++) {
      const at = { ...run, seed: seed(day), day };
      for (const tier of ["normal", "elite"] as const) for (const o of rollCardOffer(game, at, rngKeys.offer(encounterKey(fight("a1_gate"), { act: 1, day })), tier)) met.fight.add(o.card);
      for (const slot of rollFenceStock(game, at).cards) met.shop.add(slot.offer.card);
    }
    expect([...met.fight].sort()).toEqual(offered);
    expect([...met.shop].sort()).toEqual(offered);
  });

  it("holds the foes of the three acts and no other", () => {
    expect(Object.keys(c.enemies).sort()).toEqual(FOE_KEYS.map(foe).sort());
  });

  it("states three statuses, Strength, Flagged and Rattled, and every ramp writes Strength", () => {
    expect(game.statuses?.map((s) => [s.id, s.name, s.behaviour, s.ticks])).toEqual([
      [STRENGTH, "Strength", "hitBonus", "never"],
      [FLAGGED, "Flagged", "takesMore", "sideEnd"],
      [RATTLED, "Rattled", "dealsLess", "sideEnd"],
    ]);
    const writes = Object.values(c.enemies).flatMap((e) => e.pattern.actions.flatMap((a) => a.effect.filter((op) => op.op === "applyStatus")));
    expect(writes.every((op) => op.op === "applyStatus" && op.status === STRENGTH)).toBe(true);
  });

  it("deals half again as much damage to a Flagged foe, and counts Flagged down a turn at a time", () => {
    const s = cloneState(opened("a1_gate", "hard"));
    const es = encSim({ game, state: s, log: createLog(false) });
    const bull = es.enc.enemies[0]!;
    changeStacks(es, { unit: "enemy", uid: bull.uid }, FLAGGED, 2);
    const flagged = (x: GameState): number => (x.screen.screen === "encounter" ? x.screen.enc.enemies[0]!.statuses[FLAGGED] : -1);
    const health = (x: GameState): number => (x.screen.screen === "encounter" ? x.screen.enc.enemies[0]!.hp : -1);
    const headbutt = es.enc.piles.hand.find((h) => es.run.deck[h.uid]!.card === card("headbutt"))!;
    const hit = step(game, s, { t: "play", card: headbutt.uid, target: bull.uid }, { events: false });
    if (!hit.ok) throw new Error("the Headbutt was refused");
    // A Headbutt's 6 is 9.
    expect(health(s) - health(hit.state)).toBe(9);
    expect([flagged(s), flagged(turnOn(s)), flagged(turnOn(turnOn(s)))]).toEqual([2, 1, 0]);
  });

  // Regression: Rattled had core's own number for it, and took a third off where its words say a quarter.
  it("takes a quarter off a Rattled foe's hits, on the number over it too, and counts Rattled down a turn at a time", () => {
    const s = cloneState(opened("a2_gang", "regular"));
    const es = encSim({ game, state: s, log: createLog(false) });
    changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, RATTLED, 2);
    const over = (x: GameState): string | undefined => {
      const { screen } = observe(game, x);
      return screen.view === "encounter" ? screen.enemies[0]!.intent?.text : undefined;
    };
    const rattled = (x: GameState): number => (x.screen.screen === "encounter" ? x.screen.enc.enemies[0]!.statuses[RATTLED] : -1);
    // The Rail Gang's 10 is 7.
    expect([over(opened("a2_gang", "regular")), over(s)]).toEqual([expect.stringMatching(/ 10 damage$/), expect.stringMatching(/ 7 damage$/)]);
    const next = turnOn(s);
    expect(s.run.hp - next.run.hp).toBe(7);
    expect([rattled(s), rattled(next), rattled(turnOn(next))]).toEqual([2, 1, 0]);
  });

  it("gives every move that hits its way of hitting, and no other", () => {
    for (const e of Object.values(c.enemies))
      for (const a of e.pattern.actions) expect([e.id, a.name, a.how !== undefined]).toEqual([e.id, a.name, a.effect.some((op) => op.op === "attack")]);
  });

  it("holds the fights of the three acts and no other, each won by clearing its room, with its act, tier, trouble mark and the story's name", () => {
    expect(Object.keys(c.cases).sort()).toEqual(FIGHT_KEYS.map(fight).sort());
    for (const k of FIGHT_KEYS) {
      const d = c.cases[fight(k)]!;
      expect([k, d.act, d.tier, caseData(k).trouble, d.beats, d.enemies.map((s) => s.enemy)]).toEqual([k, FIGHTS[k].act, FIGHTS[k].tier, FIGHTS[k].trouble, [], ROOMS[k].map(foe)]);
    }
    expect(FIGHT_KEYS.filter((k) => caseData(k).bringsBackCar === true)).toEqual(["a1_hangman"]);
    expect(c.cases[fight("a2_gang")]!.name).toBe("The Rail Gang");
    expect(c.cases[fight("a3_devil")]!.name).toBe("The Devil Himself");
  });

  it("deals every fight on the chart but those that stand alone: each act's opening fights on its first row, its plain and hard ones on its stops, its boss at the end of the line", () => {
    expect(c.acts).toBe(ACTS);
    expect(c.map).toBe(CHART);
    const dealt = new Set<CaseId>();
    // Run after run until each has been dealt, and never one that stands alone.
    for (let n = 1; n <= 20 || (n <= 400 && dealt.size < DEALT_FIGHTS.length); n++)
      for (const a of c.acts) {
        const run = initialRun(game, { seed: seed(n), difficulty: "regular" });
        const map = makeMap(game, { ...run, act: a.act }, a.act);
        for (const s of map.stops) if (s.case !== null) dealt.add(s.case);
        expect(map.stops.find((s) => s.kind === LAST_STOP)!.case).toBeNull();
        dealt.add(bossCase(game, { ...newRun(game, { seed: seed(n), difficulty: "regular" }).run, act: a.act }));
      }
    expect([...dealt].sort()).toEqual(DEALT_FIGHTS.map(fight).sort());
    expect(FIGHT_KEYS.filter((k) => !DEALT_FIGHTS.includes(k))).toEqual(FIGHT_KEYS.filter((k) => FIGHTS[k].kind === "alone"));
    expect(c.acts.map((a) => a.coldOpens)).toEqual(c.acts.map((a) => FIGHT_KEYS.filter((k) => FIGHTS[k].act === a.act && FIGHTS[k].kind === "open").map(fight)));
    expect(c.oneWay).toBe("on");
  });

  it("offers each hard fight on a sheet beside a plain way (content.board-ways, B5.24-harder-offered)", () => {
    const hard = FIGHT_KEYS.filter((k) => FIGHTS[k].kind === "hard").map(fight);
    expect([...hardBeside(hard.length)].sort()).toEqual([...hard].sort());
  });

  it("is played at the architect's economy, with every module number stated under the tuning's mech", () => {
    const e = c.economy;
    expect([e.maxHp, e.energy, e.handCap, c.tuning.draw, c.tuning.topTier, c.tuning.starterTier]).toEqual([80, 3, 10, 5, 1, 0]);
    expect((c.tuning as { readonly mech?: unknown }).mech).toEqual({ train: TRAIN_TUNING, ash: ASH_TUNING });
    expect([game.words?.hero, game.words?.health, game.words?.foeNumbers]).toEqual(["Daisy", "health", "twins"]);
  });

  // One test a run, so `-t "seed <n>"` plays each in a process of its own: four in one test passed a minute's limit on a slow machine.
  const runs = new Map<number, TextRun>();
  it.each(DEV)("plays a whole run in the text game to its end: seed %i", (s) => {
    const run = playInText(s, s % 2 === 0 ? "hard" : "regular");
    runs.set(s, run);
    expect(run.result === "won" || run.result === "lost").toBe(true);
    // Past the first fight: its reward and the board between fights.
    if (run.fights > 1) expect([...run.screens].sort()).toEqual(expect.arrayContaining(["board", "encounter", "reward"]));
  });
  it("plays runs that go past their second fight", () => {
    // Run with a filter that leaves the runs out, there is nothing to read.
    if (runs.size === DEV.length) expect(Math.max(...[...runs.values()].map((r) => r.fights))).toBeGreaterThan(2);
  });
});

// Regressions (a player's run, 2026-12-22): after a hard fight both fittings offered would have hurt his train and one had
// to be taken; and his first two shops sold ten cards, none of which hits.
describe("what the road offers", () => {
  it("lets a hard fight's fittings be left", () => {
    const s = structuredClone(newRun(game, { seed: seed(3), difficulty: "hard" }));
    const options = FITTING_KEYS.slice(0, 2).map(fitting);
    const page: GameState = { ...s, screen: { screen: "reward", queue: [{ choice: "eliteRelic", options }], later: [], followUps: [], bossClosed: false } };
    const left = step(game, page, { t: "leaveRelic" });
    expect(left.ok && left.state.run.relics).toEqual(s.run.relics);
  });

  it("sells a card that hits in every shop", () => {
    for (const n of DEV)
      for (const act of [1, 2, 3])
        for (let fenceVisits = 0; fenceVisits < 6; fenceVisits++) {
          const { run } = newRun(game, { seed: seed(n), difficulty: "hard" });
          const stock = rollFenceStock(game, { ...run, act, fenceVisits } as typeof run);
          expect(stock.cards.some((c) => game.content.cards[c.offer.card]?.type === "attack"), `seed ${n}, act ${act}, shop ${fenceVisits + 1}`).toBe(true);
        }
  });
});
