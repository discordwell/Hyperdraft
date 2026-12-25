// The probe pack's own test (T4 unit pack, round 2): what the pack holds, held to the simulation and to the mechanic's
// document, and whole runs played in the text game through its own path, on the Site's plan: the screen as text, the
// actions as a person types them (a listed number, or a fight's action typed as its key), and what happened, until the
// run is over, on each difficulty. Promise 14 is played to a shop here. The soak (game.soak.test.ts) plays whole runs
// by the sim's players.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, CardId, Difficulty, Game, GameState, LegalAction, RelicId } from "../../../packages/core/src/index.ts";
import { cardDef, cloneState, createLog, defOf, encSim, legalAction, legalActions, moduleRelicText, newRun, observe, restHealOf, seed, statusTableFaults, step, unusedParts } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { encounterState, greedyPolicy, makeBot, publicModel, rand, seedsOf } from "../../../packages/sim/src/index.ts";
import { scaffoldIn } from "../../../harness/scaffold/mark.ts";
import * as pack from "../content/index.ts";
import { PREFIX, game } from "../content/index.ts";
import { CORNERED, BAG, COUNTED, FIGHT_KEYS, FIGHT_TIERS, STARSTRUCK, THING_KEYS, fightId, thingId, trophyId } from "../content/keys.ts";
import type { FightKey, ThingKey } from "../content/keys.ts";
import type { Foe } from "../content/act1/index.ts";
import { foeId } from "../content/act1/index.ts";
import { ACT_ENEMIES, pieceCaseId } from "../content/fights.ts";
import { PLAN } from "../content/map.ts";
import { LOCKER_DRAWS, LOCKER_SURE, LOCKER_TEN, TROPHIES } from "../content/relics.ts";
import { CARDS as POOL_CARDS } from "../content/pool/skeleton.ts";
import { KIND_KEYS, STARTER, cardDefOf, kindId } from "../mechanics/cage/cards.ts";
import { cagePort } from "../mechanics/cage/port.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { HARD_PUSH } from "../content/hard.ts";
import { CAGE_TUNING } from "../mechanics/cage/tuning.ts";
import { DARE_TUNING } from "../mechanics/dare/tuning.ts";
import type { BeastTuning, ThingData, TrophyKey } from "../mechanics/types.ts";
import { BUILT_TROPHY_KEYS, CAGE, TROPHY_KEYS } from "../mechanics/types.ts";

const DEV = seedsOf("dev", 12);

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

type TextRun = { readonly result: string; readonly commands: number; readonly screens: ReadonlySet<string>; readonly fights: number; readonly text: string };

/**
 * One run in the text game, typed by a seeded player: on a fight's turn, the action the sim's greedy player would take,
 * typed as its key (a card played at random loses the first fight before the plan's second row); everywhere else a
 * listed action by number. It keeps every screen's text and every narrated line.
 */
function playInText(runSeed: number, difficulty: Difficulty): TextRun {
  let state: GameState = newRun(game, { seed: seed(runSeed), difficulty });
  const pick = typist(runSeed);
  const player: Bot = makeBot(game, { bot: "greedy" });
  player.reset();
  let commands = 0;
  let fights = state.screen.screen === "encounter" ? 1 : 0;
  const screens = new Set<string>();
  const text: string[] = [];
  while (state.screen.screen !== "over") {
    if (commands > 20_000) throw new Error(`seed ${runSeed}: no end after ${commands} commands`);
    const obs = observe(game, state);
    const screen = renderObservation(obs);
    expect(screen.length).toBeGreaterThan(0);
    text.push(screen);
    screens.add(state.screen.screen);
    const named = actionNames(obs);
    expect(named.length).toBeGreaterThan(0);
    const fighting = state.screen.screen === "encounter" && state.screen.enc.pending === null;
    const typed = fighting ? player.decide(obs, publicModel(game, state)).key : String(1 + Math.floor(pick() * named.length));
    const parsed = parseCommand(typed, named, obs);
    if (!parsed.ok) throw new Error(`seed ${runSeed}: ${typed}: ${parsed.error}`);
    const r = step(game, state, parsed.legal.action, { events: true });
    if (!r.ok) throw new Error(`seed ${runSeed}: rejected ${parsed.legal.key}: ${r.rejected.reason}`);
    text.push(...narrate(r.events, obs, observe(game, r.state)));
    if (state.screen.screen !== "encounter" && r.state.screen.screen === "encounter") fights++;
    state = r.state;
    commands++;
  }
  return { result: state.screen.result, commands, screens, fights, text: text.join("\n") };
}

// The simulation's things as the pack ports them (docs/yard/beast/mechanic/synthesis/sim.py `FOES`, round 5; 16.1),
// written out here so a pack that drifts from them fails: nerve, push, class, and each move's hit and times, in order.
const SIM_FOES: Readonly<Record<ThingKey, readonly [number, number, ThingData["cls"], readonly (readonly [number, number])[]]>> = {
  moth: [8, 4, "safe", [[4, 1], [6, 1]]],
  chair: [8, 3, "safe", [[5, 1], [5, 1]]],
  guard: [14, 5, "euclid", [[6, 1], [9, 1]]],
  hands: [10, 4, "euclid", [[3, 2], [7, 1]]],
  rats: [19, 2, "euclid", [[3, 3], [5, 1]]],
  eyes: [29, 11, "keter", [[8, 1], [5, 1], [11, 1]]],
  monitor: [34, 13, "keter", [[11, 1], [6, 1], [14, 1]]],
  grey: [68, 23, "keter", [[6, 1], [8, 1], [4, 2], [14, 1]]],
};
/** sim.py `FIGHTS`: the eight fights and their things, by keys.ts's keys; four of them with numbers of the wiki in the place of its people (2026-12-24). */
const SIM_FIGHTS: Readonly<Record<FightKey, readonly Foe[]>> = {
  moths: ["shoes", "moth", "shoes"],
  guards: ["hut", "guard"],
  drain: ["hands", "hands", "moth"],
  chairs: ["bear", "guard", "bear"],
  drains: ["lizard", "guard"],
  eyes: ["eyes", "moth"],
  monitor: ["monitor", "guard"],
  boss: ["grey"],
};

const thing = (k: ThingKey) => game.content.enemies[thingId(k)]!;

describe("the probe pack", () => {
  it("is beast's own: named beast-probe, every key of its tables beast's, with no scaffold mark left", () => {
    expect(game.content.name).toBe("beast-probe");
    expect("scaffold" in pack).toBe(false);
    expect(scaffoldIn(game)).toEqual({ named: false, keys: [] });
    const c = game.content;
    for (const table of [c.cards, c.relics, c.enemies, c.cases, c.leads, c.flags, c.people]) for (const key of Object.keys(table)) expect(key.startsWith(PREFIX)).toBe(true);
  });

  // A3 r1: the pool's parts add their kinds after the probe's 53 (test/pool/contract.test.ts holds them to the skeleton).
  it("holds the probe's 53 kinds and the pool's as the contract makes them and one junk card, the starter, the eight things and the acts' own, and the fifteen trophies", () => {
    const cards = Object.values(game.content.cards);
    const probe = KIND_KEYS.filter((k) => (POOL_CARDS as Readonly<Record<string, { readonly probe: boolean } | undefined>>)[k]?.probe === true);
    expect(probe).toHaveLength(53);
    expect(KIND_KEYS.slice(0, 53)).toEqual(probe);
    expect(cards.filter((c) => c.type !== "junk").map((c) => c.id).sort()).toEqual(KIND_KEYS.map(kindId).sort());
    for (const k of KIND_KEYS) expect(game.content.cards[kindId(k)]).toEqual(cardDefOf(k));
    const junk = cards.filter((c) => c.type === "junk");
    expect(junk.map((c) => c.id)).toEqual([game.content.hardJunk]);
    expect(junk[0]).toMatchObject({ name: "Buffering", leaves: "never", says: expect.stringMatching(/^[A-Z].*\.$/) });
    expect(game.content.starterDeck).toEqual(STARTER.map(kindId));
    // The eight things, and each act's own kinds (A4: content/act1, act2 and act3), none twice.
    expect(Object.keys(game.content.enemies).sort()).toEqual([...THING_KEYS.map(thingId), ...ACT_ENEMIES.map((e) => e.id)].sort());
    // A3 r1: the probe's fifteen are in the pack, and every relic is a trophy the modules read (P-trophies adds the pool's).
    for (const k of BUILT_TROPHY_KEYS) expect([k, trophyId(k) in game.content.relics]).toEqual([k, true]);
    expect(Object.keys(game.content.relics).filter((id) => !TROPHY_KEYS.map(trophyId).includes(id as never))).toEqual([]);
  });

  it("each thing at the simulation's nerve, push, class and hits, with the Grey Man's count", () => {
    // The moves it goes round; what a room has it open with (content/act1 `TURN_ONE`) is turn-one.test.ts's.
    const round = (k: (typeof THING_KEYS)[number]) => {
      const { actions, then } = thing(k).pattern;
      const order: readonly string[] = then.kind === "cycle" ? then.order : [];
      return actions.filter((a) => order.includes(a.id));
    };
    for (const k of THING_KEYS) {
      const e = thing(k);
      const [nerve, push, cls, hits] = SIM_FOES[k];
      const data = e.mech?.[CAGE] as ThingData | undefined;
      const moves = round(k).map((a) => a.effect.flatMap((op) => (op.op === "attack" ? [[op.amount, op.times]] : [])));
      expect([k, e.hp, data?.push, data?.cls, moves]).toEqual([k, nerve, push, cls, hits.map((h) => [h])]);
      expect([k, e.pattern.then.kind, e.pattern.opener, data?.hides]).toEqual([k, "cycle", [], undefined]);
    }
    // No move of theirs says a word to the cage (12.1): what each asks is a rule of its own (mechanics/cage/foes).
    expect(THING_KEYS.flatMap((k) => round(k).flatMap((a) => a.effect.filter((op) => op.op === "mech")))).toEqual([]);
    // 12.4 and LN249: he counts 1 a move, and the cage writes it, so no move of his carries a status of its own.
    expect(THING_KEYS.flatMap((k) => ((thing(k).mech?.[CAGE] as ThingData).counts === undefined ? [] : [[k, (thing(k).mech?.[CAGE] as ThingData).counts]]))).toEqual([["grey", 1]]);
    expect(THING_KEYS.flatMap((k) => thing(k).pattern.actions.flatMap((a) => a.effect.filter((op) => op.op === "applyStatus")))).toEqual([]);
  });

  it("each of the eight fights holds the simulation's things, at its tier, and is won by clearing its room", () => {
    for (const f of FIGHT_KEYS) {
      const c = game.content.cases[fightId(f)];
      expect([f, [...(c?.enemies ?? []), ...(c?.waves.flatMap((w) => w.enemies) ?? [])].map((s) => s.enemy), c?.tier, c?.beats]).toEqual([f, SIM_FIGHTS[f].map(foeId), FIGHT_TIERS[f], []]);
    }
    // Act 1's cold opens and boss are the measured fights; the later acts' are their own (A4: three acts).
    const opens = ["catcher", "drains", "wheels", "gorillas"].map((key) => pieceCaseId({ key }));
    expect(game.content.acts.map((a) => a.act)).toEqual([1, 2, 3]);
    expect([game.content.acts[0].coldOpens, game.content.acts[0].boss.fallback]).toEqual([opens, fightId("boss")]);
    // The plan's first row deals each act's cold opens, and no other.
    const first = PLAN.kinds[PLAN.spacing!.through![0]!]!.does;
    expect(first.does === "fight" ? first.cases : null).toEqual(game.content.acts.flatMap((a) => a.coldOpens));
  });

  // A3 r1 (TT-0.3): no trophy carries words written beside its data; the cage words the probe's thirteen from the numbers
  // its rules read (words.ts `cageTrophyText`), and each says the rule as the pool changed it (no first, no once a fight).
  it("each of the probe's trophies is a relic of its name, with no written words, worded from its numbers by its module, and no passives: the modules read it by id", () => {
    for (const k of BUILT_TROPHY_KEYS) {
      const r = game.content.relics[trophyId(k)]!;
      expect([k, r.name, r.says, r.passives]).toEqual([k, TROPHIES[k].name, undefined, { triggers: [], statics: [] }]);
      expect([k, moduleRelicText(game, r)]).toEqual([k, expect.stringMatching(/^[A-Z].*\.$/)]);
    }
    const says = (k: (typeof BUILT_TROPHY_KEYS)[number]): string => moduleRelicText(game, game.content.relics[trophyId(k)]!)!;
    expect([says("biscuit"), says("bullhorn"), says("chalk"), says("ring_light"), says("pleaser"), says("spare_key"), says("padlock"), says("popper"), says("mixed_bag")]).toEqual([
      expect.stringContaining(`${CAGE_TUNING.tin} Hype`),
      `Every Loud is ${CAGE_TUNING.bullhorn} more. Price: in the cage too.`,
      expect.stringContaining(`every loose thing ${CAGE_TUNING.chalk}.`),
      expect.stringContaining(`${CAGE_TUNING.ringLight} Hype`),
      expect.stringContaining(`${CAGE_TUNING.pleaser} Hype`),
      expect.stringContaining(`${CAGE_TUNING.spareKey} health`),
      "Each door leaves standing half the bars it did not need.",
      "Each fight's first Loud card draws a card. So does every card of Loud 3 or more.",
      "Each fight starts with 4 Block, 4 bars and 4 Hype.",
    ]);
  });

  it("offers three of the lockers' ten things as the run's first choice, drawn by the run, after the first fight's own rewards, under its line (LN125, LN340, LN364; ask T5-nan-take, A3-nan-draw)", () => {
    expect(game.content.firstChoice).toEqual({ at: "firstFight", relics: LOCKER_TEN.map(trophyId), drawRelics: LOCKER_DRAWS, sureRelics: LOCKER_SURE.map(trophyId) });
    expect(LOCKER_DRAWS).toBe(3);
    // A run's first fight, won by the searching player, then its rewards in order until the opening choice comes up.
    const offers = DEV.map((sd) => firstChoiceOf(sd)).filter((o) => o !== null);
    expect(offers.length).toBeGreaterThan(1);
    for (const o of offers) {
      expect(o.relics).toHaveLength(LOCKER_DRAWS);
      for (const r of o.relics) expect(LOCKER_TEN.map(trophyId)).toContain(r);
      // 2026-12-22: one opening in six held nothing for the deck he has that night.
      expect(o.relics.some((r) => LOCKER_SURE.map(trophyId).includes(r as RelicId))).toBe(true);
      expect(o.text).toContain(game.words!.opening!);
    }
    // A3 r2 regression (balance.pool-named-slot, LN340): the opening showed The Biscuit Tin, Old Boombox and Complete Multitool in
    // every run; drawn, two runs differ.
    expect(new Set(offers.map((o) => [...o.relics].sort().join(","))).size).toBeGreaterThan(1);
  });

  // 2026-12-23: the three lie in a storeroom nobody guards, and nobody says a word there: no picture plays as they are
  // offered or once one is taken.
  it("plays no scene as the three are offered, nor once one is taken", () => {
    const offers = DEV.map((sd) => firstChoiceOf(sd)).filter((o) => o !== null);
    expect(offers.length).toBeGreaterThan(1);
    expect(offers.map((o) => o.scenes)).toEqual(offers.map(() => []));
  });

  // A run saved on an earlier build as Cell One's scene played over the three: the scene is gone, the three still stand.
  it("goes on with a run saved over the scene that stood there before", () => {
    const at = DEV.map((sd) => firstChoiceOf(sd)).find((o) => o !== null)!.state;
    const old = structuredClone(at) as GameState & { run: { map: { scenes?: string[] } } };
    old.run.map.scenes = ["a1-home"];
    expect(observe(game, old).run.map?.scenes ?? []).toEqual([]);
    expect(legalActions(game, old).map((l) => l.key)).toEqual(legalActions(game, at).map((l) => l.key));
    expect(legalActions(game, old).filter((l) => l.action.t === "takeRelic")).toHaveLength(LOCKER_DRAWS);
  });

  it("puts in every opening one of four that each do something for the starting deck (2026-12-22)", () => {
    const deck = STARTER.map((k) => ({ card: kindId(k), upgraded: false }));
    const opens = (held: readonly TrophyKey[]): string => JSON.stringify(encounterState(game, { caseId: fightId("moths"), difficulty: "regular", soured: false, deck, relics: held.map(trophyId), flags: [], hp: 50 }, 1).screen);
    // Platypus Accountant reads cards the starting deck lacks, so with it a fight opens as with none.
    expect(opens(["clicker"])).toBe(opens([]));
    for (const k of LOCKER_SURE) {
      expect(LOCKER_TEN).toContain(k);
      const { triggers } = game.content.relics[trophyId(k)]!.passives;
      expect([k, opens([k]) !== opens([]) || triggers.some((t) => JSON.stringify(t).includes("caseClosed"))]).toEqual([k, true]);
    }
  });

  // A fight's tier pays now (A4 r2 fixer, LN540): test/tier-pay.test.ts holds what a Hard fight and a boss pay.
  it("has no energy, health that carries, and a hand cap no deck of the probe reaches", () => {
    const { economy } = game.content;
    expect([economy.energy, economy.maxHp, economy.healAfterCase]).toEqual([0, 70, { regular: 0, hard: 0 }]);
    expect(unusedParts(game)).toEqual(expect.arrayContaining(["energy", "drunk", "spendLimit"]));
    // A hand never holds more cards than the deck: the largest deck the probe builds is 24 (16.1).
    expect(economy.handCap).toBeGreaterThanOrEqual(24);
    expect(economy.playsPerTurn.limit).toBeGreaterThanOrEqual(economy.handCap);
  });

  // Regression (T4 r2 verifier, finding 12): the Rest's heal fed only the forks' act runner and the leaf, and no test read it.
  it("heals three tenths of his health at a Rest, as the simulation's rest before the boss (16.1)", () => {
    const run = cloneState(newRun(game, { seed: seed(DEV[0]!), difficulty: "regular" })).run;
    run.hp = 10;
    expect(restHealOf(game, run)).toBe(Math.floor((game.content.economy.maxHp * 3) / 10));
  });

  // Regression (T4 r2 verifier, finding 12): a cell's row read off by one passed every test, since no fight played was
  // entered from the plan.
  it("a fight entered from the plan's second row writes its cells on row 2, the story's day (12.2, section 5)", () => {
    const board = cloneState(newRun(game, { seed: seed(DEV[0]!), difficulty: "regular" }));
    const map = board.run.map!;
    map.at = map.stops.find((x) => x.row === 0)!.id;
    board.screen = { screen: "board" };
    board.run.day = 2;
    const fights = legalActions(game, board)
      .filter((l) => l.action.t === "travel")
      .map((l) => step(game, board, l.action))
      .flatMap((r) => (r.ok && r.state.screen.screen === "encounter" ? [r.state] : []));
    expect(fights.length).toBeGreaterThan(0);
    for (const s of fights) expect(cagePort(encSim({ game, state: s, log: createLog(false) }), null).row()).toBe(2);
  });

  // Regression (ask G2-cell-act, A4 r1, the integrator): a cell recorded the plan's row and not the act, so a cell shut on
  // Act 1's row 9 read no days on Act 2's row 2. A fight's row is the run's: every row of the acts before, each act's boss on a row of its own (2026-12-22), then its own.
  it("a fight of Act 2 writes its cells on the run's row, past every row of Act 1 and its boss's", () => {
    const board = cloneState(newRun(game, { seed: seed(DEV[0]!), difficulty: "regular" }));
    const map = board.run.map!;
    map.at = map.stops.find((x) => x.row === 0)!.id;
    board.screen = { screen: "board" };
    board.run.day = 2;
    board.run.act = 2;
    const fights = legalActions(game, board)
      .filter((l) => l.action.t === "travel")
      .map((l) => step(game, board, l.action))
      .flatMap((r) => (r.ok && r.state.screen.screen === "encounter" ? [r.state] : []));
    expect(fights.length).toBeGreaterThan(0);
    for (const s of fights) expect(cagePort(encSim({ game, state: s, log: createLog(false) }), null).row()).toBe(game.content.map!.rows + 1 + 2);
  });

  it("states the chassis's fields off, the better face as tier 1, a played card kept out, Starstruck a quarter softer, and both modules' tunings", () => {
    const t = game.content.tuning as BeastTuning;
    expect([t.spendLimit, t.draw, t.topTier, t.starterTier, t.playedStaysOut, t.shakenBps]).toEqual([0, 5, 1, 0, true, 7500]);
    expect(t.mech).toEqual({ cage: { ...CAGE_TUNING, hardPush: HARD_PUSH }, dare: DARE_TUNING });
    expect(t.runWorth).toBeUndefined();
  });

  it("plays the cage and the dare on the Site's plan, in the game's words and statuses", () => {
    expect([game.rules.mechanics.defining.id, game.rules.mechanics.risk?.id]).toEqual(["cage", "dare"]);
    expect(game.content.map).toBe(PLAN);
    expect(game.words).toMatchObject({ hero: "the Beast", health: "Fright left to break", heroHealth: "health", caged: "is shut in", beat: "cage", pass: "win", passed: "won" });
    // LN124, LN161, LN229.
    expect(game.words).toMatchObject({ money: "prize money", relic: "trophy", outFirst: "it is shut in first", hits: "reached", statusEnds: "ends", goal: "one", healthLost: "Fright to break" });
    // A3 r1 (B6): Starstruck stacks, so its count is said; Cornered and the count are what they add.
    expect(game.words?.statusCounts).toEqual({ [CORNERED]: "adds", [COUNTED]: "adds", [BAG]: "adds" });
    for (const w of [game.words?.hardJunk, game.words?.unknownHolds, game.words?.opening]) expect(w?.trim()).toBeTruthy();
    expect(statusTableFaults(game.statuses!)).toEqual([]);
    const st = (id: string) => game.statuses!.find((s) => s.id === id);
    expect([CORNERED, STARSTRUCK, COUNTED].map((id) => [id, st(id)?.behaviour, st(id)?.ticks, st(id)?.cap])).toEqual([
      [CORNERED, "hitBonus", "never", undefined],
      // A3 r1 (B6): it stacks and lasts until the thing is caged.
      [STARSTRUCK, "dealsLess", "never", undefined],
      [COUNTED, "hitBonus", "never", undefined],
    ]);
    // The count is under the classic Grit key, which the turn search's leaf reads as a hit bonus (content/keys.ts).
    expect(COUNTED).toBe("grit");
    for (const s of game.statuses!) expect(s.note?.startsWith(`${s.name}:`)).toBe(true);
  });

  it("plays whole runs in the text game on the Site's plan to their end, on both difficulties, past a fight to its reward and the plan", () => {
    const screens = new Set<string>();
    let fights = 0;
    for (const difficulty of ["regular", "hard"] as const) {
      const run = playInText(DEV[0]!, difficulty);
      expect(["won", "lost"]).toContain(run.result);
      fights = Math.max(fights, run.fights);
      for (const x of run.screens) screens.add(x);
      // The game's words, where the chassis's would be (LN124): a caged thing is shut in, and nothing is killed.
      expect(run.text).not.toMatch(/\bgold\b|\bkill(?:s|ed)?\b|\brelic\b/i);
    }
    expect(fights).toBeGreaterThan(1);
    expect([...screens].sort()).toEqual(expect.arrayContaining(["board", "encounter", "reward"]));
  });
});

// ---- promise 14: the kept cards ------------------------------------------------------------------------------------

/** The starter's kinds the Shop never takes the last of (2.2, 12.3). */
const KEPT: readonly KindKey[] = ["put_up_bars", "duck", "hello"];

/** The fight's action the greedy player takes, or the policy's elsewhere: a run walked to its next screen of a kind. */
function decide(g: Game, s: GameState, bot: Bot, r: ReturnType<typeof rand>): LegalAction {
  if (s.screen.screen === "encounter" && s.screen.enc.pending === null) {
    const key = bot.decide(observe(g, s), publicModel(g, s)).key;
    const l = legalAction(g, s, key);
    if (l === null) throw new Error(`the greedy player chose ${key}, which is not legal`);
    return l;
  }
  return greedyPolicy(r, legalActions(g, s), s, g);
}

/** How many rows a stop is from the nearest stop of a kind along the map's paths, or Infinity. */
function rowsTo(s: GameState, from: string, kind: string): number {
  const stops = new Map((s.run.map?.stops ?? []).map((x) => [x.id, x]));
  const seen = new Set<string>();
  let front = [from];
  for (let d = 0; front.length > 0; d++) {
    const next: string[] = [];
    for (const id of front) {
      const x = stops.get(id);
      if (x === undefined || seen.has(id)) continue;
      seen.add(id);
      if (x.kind === kind) return d;
      next.push(...x.to);
    }
    front = next;
  }
  return Infinity;
}

/** A run played to its first shop: on the plan, each step toward the nearest Shop room. Null if the run ends first. */
function toShop(g: Game, runSeed: number): GameState | null {
  let s = newRun(g, { seed: seed(runSeed), difficulty: "regular" });
  const bot = makeBot(g, { bot: "greedy" });
  bot.reset();
  const r = rand(runSeed);
  for (let i = 0; i < 20_000 && s.screen.screen !== "over"; i++) {
    if (s.screen.screen === "fence") return s;
    let l = decide(g, s, bot, r);
    if (s.screen.screen === "board") {
      const ways = legalActions(g, s).filter((x) => x.action.t === "travel");
      const near = ways.map((x) => ({ x, d: x.action.t === "travel" ? rowsTo(s, x.action.stop, "shop") : Infinity })).sort((a, b) => a.d - b.d)[0];
      if (near !== undefined) l = near.x;
    }
    const out = step(g, s, l.action);
    if (!out.ok) throw new Error(`seed ${runSeed}: ${l.key} rejected: ${out.rejected.reason}`);
    s = out.state;
  }
  return null;
}

/**
 * Promise 14 at a shop the run reached: the kinds of the cards the Shop offers to take out, one entry a copy offered. The
 * page that says why is the text game's shop line (core FenceView `kept`, Words `keptWhy`) and the client's (T7).
 */
function takeOuts(g: Game, s: GameState): readonly KindKey[] {
  const offered = legalActions(g, s).flatMap((l) => (l.action.t === "removeCard" ? [defOf(g, s.run, l.action.card).id] : []));
  return offered.map((id) => id.slice(PREFIX.length) as KindKey);
}

/** A copy of the game whose card of a kind is no longer kept (the break). */
function unkept(g: Game, k: KindKey): Game {
  const def = cardDef(g.content, kindId(k)) as ActionCardDef;
  const { kept: _kept, ...plain } = def;
  return { ...g, content: { ...g.content, cards: { ...g.content.cards, [kindId(k)]: plain as ActionCardDef } as Readonly<Record<CardId, ActionCardDef>> } };
}

/** The first dev seed whose run reaches a shop with a take-out offered, the shop, and what it offers. */
function shopOffers(g: Game): { readonly seed: number; readonly shop: GameState; readonly offers: readonly KindKey[] } {
  for (const sd of DEV) {
    const s = toShop(g, sd);
    if (s === null) continue;
    const offers = takeOuts(g, s);
    if (offers.length > 0) return { seed: sd, shop: s, offers };
  }
  throw new Error("no run of the first twelve dev seeds reached a shop that offered a take-out");
}

/**
 * Promise 14's example: a shop a run reached offers a take-out, never the last copy of a kept card (T5 r5, LN255: kept
 * by kind, six of the starter's ten could never leave), and its page names the kept cards and says why.
 */
function promise14(g: Game): void {
  const { shop, offers } = shopOffers(g);
  const inDeck = (k: KindKey) => Object.values(shop.run.deck).filter((c) => c.card === kindId(k)).length;
  // One card goes a visit, so every copy is offered while another of it stays, and the last copy never is.
  for (const k of KEPT) expect([k, offers.filter((x) => x === k).length]).toEqual([k, inDeck(k) > 1 ? inDeck(k) : 0]);
  expect(offers).toContain("surprise");
  const page = renderObservation(observe(g, shop));
  expect(page).toMatch(/Never your last .*Duck.*: one of each stays in every deck/);
}

describe("promise 14 on the probe pack", () => {
  it("promise 14: Put Up Bars, Duck and Hello, Everybody! are kept: a run played to a shop offers a take-out, never the last of a kept card, and the page says why", () => {
    for (const k of KEPT) expect([k, (cardDef(game.content, kindId(k)) as ActionCardDef).kept]).toEqual([k, true]);
    expect(KIND_KEYS.filter((k) => (cardDef(game.content, kindId(k)) as ActionCardDef).kept === true)).toEqual([...KEPT]);
    promise14(game);
  });

  // A copy beside another may go (T5 r5, LN255), so the break is the starter's one Hello, Everybody!, its last copy.
  it("break: a shop that offers the last Hello, Everybody! for take-out, caught by promise 14", () => {
    expect(() => promise14(unkept(game, "hello"))).toThrow();
  });

  it("promise 14: a deck of the kept cards alone frightens and cages a room of three moths", () => {
    const deck = [...STARTER.filter((k) => KEPT.includes(k))].map((k) => ({ card: kindId(k), upgraded: false }));
    expect(deck).toHaveLength(6);
    let won = 0;
    for (const sd of DEV.slice(0, 4)) {
      let s = encounterState(game, { caseId: fightId("moths"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, sd);
      const bot = makeBot(game, { bot: "t2" });
      bot.reset();
      const r = rand(sd);
      for (let i = 0; s.screen.screen === "encounter"; i++) {
        if (i > 2000) throw new Error(`seed ${sd}: the moths' fight has no end`);
        const out = step(game, s, decide(game, s, bot, r).action);
        if (!out.ok) throw new Error(`seed ${sd}: rejected: ${out.rejected.reason}`);
        s = out.state;
      }
      if (s.run.lastEncounter?.result === "victory") won++;
    }
    expect(won).toBe(4);
  });
});

/** The opening choice a run offers after its first fight: its relics, the reward page's text, and the page's once one is taken. Null if the first fight is lost. */
function firstChoiceOf(runSeed: number): { readonly state: GameState; readonly relics: readonly RelicId[]; readonly text: string; readonly scenes: readonly string[] } | null {
  let s = newRun(game, { seed: seed(runSeed), difficulty: "regular" });
  const bot = makeBot(game, { bot: "t2" });
  bot.reset();
  const r = rand(runSeed);
  let fought = s.screen.screen === "encounter";
  for (let i = 0; i < 5000 && s.screen.screen !== "over"; i++) {
    if (s.screen.screen === "reward") {
      const now = s.screen.queue[0];
      if (now !== undefined && "opening" in now && now.opening === true && now.choice === "prizeRelic") {
        const took = step(game, s, legalActions(game, s).find((l) => l.action.t === "takeRelic")!.action);
        if (!took.ok) throw new Error(`seed ${runSeed}: rejected: ${took.rejected.reason}`);
        return { state: s, relics: now.options, text: renderObservation(observe(game, s)), scenes: [s, took.state].flatMap((x) => (observe(game, x).run.map?.scenes ?? []).map((y) => y.id)) };
      }
    }
    if (fought && s.screen.screen === "board") return null;
    const out = step(game, s, decide(game, s, bot, r).action);
    if (!out.ok) throw new Error(`seed ${runSeed}: rejected: ${out.rejected.reason}`);
    s = out.state;
    fought = fought || s.screen.screen === "encounter";
  }
  return null;
}
