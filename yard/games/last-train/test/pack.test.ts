// The pack's own test: what it holds and at what numbers, the fights it deals on the chart of the line (content/map.ts;
// test/chart.test.ts holds the chart itself), what it offers, and whole runs played in the text game through its own path: the screen as text, the actions as a person types them
// (a listed number, or a fight's action typed as its key), and what happened, until the run is over, on each
// difficulty. The soak (game.soak.test.ts) plays whole runs by the sim's players.

import { describe, expect, it } from "vitest";
import type { CardId, CaseId, Difficulty, EnemyDef, GameState, MapStop, Op } from "../../../packages/core/src/index.ts";
import { LAST_STOP, buildExampleState, changeStacks, cloneState, createLog, encSim, encounterKey, harderKinds, initialRun, makeMap, newRun, observe, relicPool, rngKeys, rollCardOffer, rollFenceStock, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { makeBot, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { scaffoldIn } from "../../../harness/scaffold/mark.ts";
import * as pack from "../content/index.ts";
import { EAR_TAG, game } from "../content/index.ts";
import { ACTS, ROOMS } from "../content/fights.ts";
import { CHART } from "../content/map.ts";
import { FITTINGS } from "../content/fittings.ts";
import { FLAGGED, PRESS, STRENGTH } from "../content/foes.ts";
import type { FightKey, FoeKey } from "../content/keys.ts";
import { CARD_KEYS, CINDER, DEALT_FIGHTS, FIGHTS, FIGHT_KEYS, FIRST_KEYS, FITTING_KEYS, FOE_KEYS, STARTER, card, fight, fitting, foe } from "../content/keys.ts";
import { CARD_DEFS } from "../mechanics/train/cards.ts";
import { fittingWords } from "../mechanics/train/words.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { ASH_TUNING } from "../mechanics/ash/tuning.ts";
import type { CaseData, FoeData, Trouble } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";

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

/** A move as the table below writes it: "hit 5", "car:rear 8", "drag 2", "board:rear", "block 6", "+1" (its Strength, and 1 more for each `PRESS` it has). */
function said(op: Op): string {
  if (op.op === "attack") return `${op.flags?.[0] ?? "hit"} ${String(op.amount)}${op.times === 1 ? "" : `x${String(op.times)}`}`;
  if (op.op === "mech") return op.n === 0 ? op.ev : `${op.ev} ${String(op.n)}`;
  if (op.op === "gainBlock") return `block ${op.amount}`;
  if (op.op === "applyStatus") {
    const n = op.stacks;
    const pressed = typeof n !== "number" && n.per === 1 && n.of.count === "statusStacks" && n.of.status === op.status && n.of.target.sel === "self" && n.of.every === PRESS;
    return pressed ? `+${n.base}` : `+${JSON.stringify(n)}`;
  }
  return op.op;
}

/** A foe as the table writes it: its health, then each move, the ones it makes once before an "again". */
function foeAs(e: EnemyDef, difficulty: Difficulty): readonly string[] {
  const hard = difficulty === "hard";
  const move = (id: string): string => {
    const a = e.pattern.actions.find((x) => x.id === id)!;
    return ((hard ? a.hardEffect : undefined) ?? a.effect).map(said).join(", ");
  };
  const then = e.pattern.then;
  if (then.kind !== "cycle") throw new Error(`${e.name}'s moves are no cycle`);
  const once = e.pattern.opener.map(move);
  return [String(hard ? (e.hardBaseHp ?? e.hp) : e.hp), ...once, ...(once.length === 0 ? [] : ["again"]), ...then.order.map(move)];
}

// Every foe's numbers, written out for each difficulty: Hard's are the design's, and Regular's 15% less health and 1 less
// on each hit, so a number that drifts in content/foes.ts fails here by name.
const NUMBERS: Readonly<Record<FoeKey, { readonly hard: readonly string[]; readonly regular: readonly string[] }>> = {
  yard_bull: { hard: ["58", "hit 6, +1", "drag 1, hit 5, +1", "hit 10, +1"], regular: ["49", "hit 5, +1", "drag 1, hit 4, +1", "hit 9, +1"] },
  heeler: { hard: ["34", "hit 7, +1", "+1", "again", "car:rear 8, +1", "hit 7, +1"], regular: ["29", "hit 6, +1", "+1", "again", "car:rear 7, +1", "hit 6, +1"] },
  rustler: { hard: ["30", "hit 6", "board:rear, +1", "again", "car:mine 8, +1", "hit 8, +1"], regular: ["26", "hit 5", "board:rear, +1", "again", "car:mine 7, +1", "hit 7, +1"] },
  brand_inspector: { hard: ["100", "board:front, +1", "again", "hit 13, +1", "car:mine 15, +1"], regular: ["85", "board:front, +1", "again", "hit 12, +1", "car:mine 14, +1"] },
  hangman: { hard: ["110", "hit 9, +1", "block 9, hit 8, +1", "hit 13, +1"], regular: ["94", "hit 8, +1", "block 9, hit 7, +1", "hit 12, +1"] },
  hook_car: { hard: ["44", "hook", "hit 6"], regular: ["37", "hook", "hit 5"] },
  rail_gang: { hard: ["116", "drag 1, hit 6", "hit 9, +1"], regular: ["99", "drag 1, hit 5", "hit 8, +1"] },
  committee_man: { hard: ["39", "car:front 8, +1", "hit 7, +1"], regular: ["33", "car:front 7, +1", "hit 6, +1"] },
  repo_man: { hard: ["59", "board:third, +1", "again", "car:mine 9, +1", "hit 9, +1"], regular: ["50", "board:third, +1", "again", "car:mine 8, +1", "hit 8, +1"] },
  slag_ladle: { hard: ["60", "light:hardest, hit 7", "hit 14, +1", "light:front, hit 9"], regular: ["51", "light:hardest, hit 6", "hit 13, +1", "light:front, hit 8"] },
  company_town: { hard: ["300", "town 8"], regular: ["255", "town 7"] },
  town_model: { hard: ["23", "hit 8, +2", "car:rear 8, +2"], regular: ["20", "hit 7, +2", "car:rear 7, +2"] },
  tie_burner: { hard: ["140", "drag 1, hit 7, +1", "hit 10, +1"], regular: ["119", "drag 1, hit 6, +1", "hit 9, +1"] },
  outrider: { hard: ["54", "hit 7, +1", "car:rear 7, +1"], regular: ["46", "hit 6, +1", "car:rear 6, +1"] },
  coyote: { hard: ["80", "board:rear, +1", "again", "car:mine 8, +1", "hit 8, +1"], regular: ["68", "board:rear, +1", "again", "car:mine 7, +1", "hit 7, +1"] },
  drover: { hard: ["250", "hit 16, +1", "drag 1, hit 11, +1", "car:front 19, +1"], regular: ["213", "hit 15, +1", "drag 1, hit 10, +1", "car:front 18, +1"] },
  devil: { hard: ["300", "hit 15, +1", "drag 1, hit 10, +1", "pull, hit 12, +1", "hit 10x2, +1"], regular: ["255", "hit 14, +1", "drag 1, hit 9, +1", "pull, hit 11, +1", "hit 9x2, +1"] },
};

/** Where each foe stands, and its part in a boss's fight. */
const STANDS: Readonly<Record<FoeKey, Trouble>> = {
  yard_bull: "ahead", heeler: "alongside", rustler: "aboard", brand_inspector: "aboard", hangman: "alongside", hook_car: "alongside",
  rail_gang: "ahead", committee_man: "alongside", repo_man: "aboard", slag_ladle: "ahead", company_town: "alongside", town_model: "ahead",
  tie_burner: "ahead", outrider: "alongside", coyote: "aboard", drover: "alongside", devil: "alongside",
};

/** A fight of the pack as it opens, against the starter deck. */
function opened(k: FightKey, difficulty: Difficulty): GameState {
  const deck = STARTER.map((c, i) => ({ label: `c${i}`, card: card(c), upgraded: false }));
  return buildExampleState(game, { case: fight(k), difficulty, hp: 80, gold: 0, deck, relics: [], flags: [], shuffles: [deck.map((d) => d.label)], picks: [], enemies: {}, act: FIGHTS[k].act });
}

/** The foes on the board of a fight: each one's health and the name of the move it shows. */
function shown(s: GameState): readonly (readonly [number, string])[] {
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  return s.screen.enc.enemies.map((e) => [e.hp, game.content.enemies[e.enemy]!.pattern.actions.find((a) => a.id === e.intent!.action)!.name]);
}

/** Ends the turn plainly. */
function turnOn(s: GameState): GameState {
  const r = step(game, s, { t: "endTurn", payload: "" }, { events: false });
  if (!r.ok) throw new Error(`the turn did not end: ${r.rejected.reason}`);
  return r.state;
}

/**
 * The hard fights a sheet of the chart offers beside a plain way, read as `content.board-ways` reads a run on a map
 * (harness/checks/content/board-walk.ts `readMaps`): each act's sheet as a run of the seed makes it, each stop's ways on
 * and the first row's, a choice with a Hard fight and a stop of another kind among them.
 */
function hardBeside(runs: number): ReadonlySet<CaseId> {
  const harder = new Set(harderKinds(CHART));
  const out = new Set<CaseId>();
  for (let n = 1; n <= runs; n++)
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

const foeData = (k: FoeKey): FoeData => game.content.enemies[foe(k)]!.mech![TRAIN] as unknown as FoeData;
const caseData = (k: FightKey): CaseData => game.content.cases[fight(k)]!.mech![TRAIN] as unknown as CaseData;

describe("the probe pack", () => {
  const c = game.content;

  it("is last-train's own: named last-train-probe, with no scaffold mark left", () => {
    expect(c.name).toBe("last-train-probe");
    expect("scaffold" in pack).toBe(false);
    expect(scaffoldIn(game)).toEqual({ named: false, keys: [] });
  });

  it("deals the 39 kinds of cards.ts and the Cinder, starts from five Headbutts and five Braces, and gives Hard the Ear Tag", () => {
    expect(Object.keys(c.cards).sort()).toEqual([...CARD_KEYS.map(card), CINDER, EAR_TAG.id].sort());
    expect(CARD_KEYS).toHaveLength(39);
    for (const d of CARD_DEFS) expect(c.cards[d.id]).toBe(d);
    expect(c.starterDeck).toEqual(STARTER.map(card));
    expect(c.hardJunk).toBe(EAR_TAG.id);
    expect([EAR_TAG.type, EAR_TAG.leaves]).toEqual(["junk", "never"]);
  });

  // Regression: a Coal Shovel was sold and paid out to a deck with nothing that uses Heat (core CardDef `onlyMakes`).
  it("tells the offers which cards only make Heat and which spend it", () => {
    const marked = (is: (c: (typeof CARD_DEFS)[number]) => boolean) => CARD_DEFS.filter(is).map((c) => c.id as string).sort();
    expect(marked((c) => c.type !== "junk" && c.onlyMakes === "heat")).toEqual((["bellows", "clinkers_rake", "coal_shovel", "runaway_boiler", "stokers_pride"] as const).map(card).sort());
    expect(marked((c) => c.type !== "junk" && c.spends?.includes("heat") === true)).toEqual((["firebox_blast", "pressure_valve", "scalding_jet", "steam_hammer", "well_done"] as const).map(card).sort());
  });

  it("offers the nine new cards after fights and in the shop, each at its rarity, and nothing it offers is a card no run may hold", () => {
    const run = initialRun(game, { seed: seed(1), difficulty: "regular" });
    const met = new Map<string, Set<string>>();
    const see = (where: string, id: CardId): void => void (met.get(where) ?? met.set(where, new Set()).get(where)!).add(id);
    for (let day = 1; day <= 400; day++) {
      const at = { ...run, seed: seed(day), day };
      for (const tier of ["normal", "elite"] as const) for (const o of rollCardOffer(game, at, rngKeys.offer(encounterKey(fight("a1_gate"), { act: 1, day })), tier)) see("fight", o.card);
      for (const slot of rollFenceStock(game, at).cards) see("shop", slot.offer.card);
    }
    const offered = CARD_KEYS.filter((k) => c.cards[card(k)]!.rarity !== "starter").map(card).sort();
    expect([...met.get("fight")!].sort()).toEqual(offered);
    expect([...met.get("shop")!].sort()).toEqual(offered);
    expect(FIRST_KEYS.map((k) => [k, c.cards[card(k)]!.rarity])).toEqual([
      ["well_done", "common"],
      ["trip_hammer", "common"],
      ["kitchen_car", "uncommon"],
      ["ash_blanket", "common"],
      ["cow_tipping", "uncommon"],
      ["powder_car", "common"],
      ["kerosene", "common"],
      ["cowhand", "common"],
      ["buckshot", "uncommon"],
    ]);
  });

  it("holds the seventeen foes at their numbers on each difficulty, each where it stands", () => {
    expect(Object.keys(c.enemies).sort()).toEqual(FOE_KEYS.map(foe).sort());
    for (const k of FOE_KEYS) {
      const e = c.enemies[foe(k)]!;
      expect([k, foeAs(e, "hard")]).toEqual([k, NUMBERS[k].hard]);
      expect([k, foeAs(e, "regular")]).toEqual([k, NUMBERS[k].regular]);
      expect([k, foeData(k).at]).toEqual([k, STANDS[k]]);
    }
    expect(foeData("drover").smoke).toBe(true);
    expect(FOE_KEYS.filter((k) => foeData(k).role !== undefined).map((k) => [k, foeData(k).role])).toEqual([
      ["hangman", "hangman"],
      ["hook_car", "hook"],
      ["company_town", "town"],
      ["town_model", "model"],
      ["devil", "devil"],
    ]);
    // The Town's models alone stand in the train's way.
    expect(FOE_KEYS.filter((k) => foeData(k).inWay === true)).toEqual(["town_model"]);
  });

  it("puts nothing on top of the foes' own numbers on Hard: a boss and a hard fight's foe open at the health written", () => {
    expect([shown(opened("a1_hangman", "hard")).map((x) => x[0]), shown(opened("a1_hangman", "regular")).map((x) => x[0])]).toEqual([[110, 44], [94, 37]]);
    expect([shown(opened("a3_drovers", "hard"))[0]![0], shown(opened("a3_drovers", "regular"))[0]![0]]).toEqual([250, 213]);
  });

  it("builds the Company Town's models at the difficulty's health, each bigger than the last", () => {
    const models = (difficulty: Difficulty): number[] => shown(turnOn(turnOn(opened("a2_town", difficulty)))).map((x) => x[0]).slice(1);
    expect([models("hard"), models("regular")]).toEqual([[23, 33], [20, 29]]);
  });

  it("starts two of a kind a move apart, and the Coyotes together", () => {
    const opens = (k: FightKey): string[] => shown(opened(k, "hard")).map((x) => x[1]);
    expect(opens("a1_heelers")).toEqual(["Catch Up", "Snap"]);
    // One Rustler climbs on at once; the other hits first and climbs on a turn later.
    expect(opens("a1_rustlers")).toEqual(["Climb On at the Back", "Ride In Close"]);
    expect(shown(turnOn(opened("a1_rustlers", "hard"))).map((x) => x[1])).toEqual(["Pry the Coupling", "Climb On at the Back"]);
    expect(opens("a2_committee")).toEqual(["Move to Strike", "Point of Udder"]);
    expect(opens("a3_outriders")).toEqual(["Ride Down", "Shoot the Coupling"]);
    expect(opens("a3_coyotes")).toEqual(["Leap Aboard", "Leap Aboard"]);
    // The Ladles: one goes for the carriage that hit hardest, the other for the front one.
    expect(opens("a2_slag")).toEqual(["Pour on the Best", "Pour on the Front"]);
  });

  it("states two statuses, Strength and Flagged, and every ramp writes Strength", () => {
    expect(game.statuses?.map((s) => [s.id, s.name, s.behaviour, s.ticks])).toEqual([
      [STRENGTH, "Strength", "hitBonus", "never"],
      [FLAGGED, "Flagged", "takesMore", "sideEnd"],
    ]);
    const writes = Object.values(c.enemies).flatMap((e) => e.pattern.actions.flatMap((a) => a.effect.filter((op) => op.op === "applyStatus")));
    expect(writes.every((op) => op.op === "applyStatus" && op.status === STRENGTH && op.target.sel === "self")).toBe(true);
  });

  it("deals half again as much damage to a Flagged foe, and counts Flagged down a turn at a time", () => {
    const s = cloneState(opened("a1_gate", "hard"));
    const es = encSim({ game, state: s, log: createLog(false) });
    const bull = es.enc.enemies[0]!;
    changeStacks(es, { unit: "enemy", uid: bull.uid }, FLAGGED, 2);
    const flagged = (x: GameState): number => (x.screen.screen === "encounter" ? x.screen.enc.enemies[0]!.statuses[FLAGGED] : -1);
    const headbutt = es.enc.piles.hand.find((h) => es.run.deck[h.uid]!.card === card("headbutt"))!;
    const hit = step(game, s, { t: "play", card: headbutt.uid, target: bull.uid }, { events: false });
    if (!hit.ok) throw new Error("the Headbutt was refused");
    // A Headbutt's 6 is 9.
    expect(shown(hit.state)[0]![0]).toBe(58 - 9);
    expect([flagged(s), flagged(turnOn(s)), flagged(turnOn(turnOn(s)))]).toEqual([2, 1, 0]);
  });

  it("gives every move that hits its way of hitting, and no other", () => {
    for (const e of Object.values(c.enemies))
      for (const a of e.pattern.actions) expect([e.id, a.name, a.how !== undefined]).toEqual([e.id, a.name, a.effect.some((op) => op.op === "attack")]);
  });

  it("holds the fifteen fights, each won by clearing its room, with its act, tier, trouble mark and the story's name", () => {
    expect(Object.keys(c.cases).sort()).toEqual(FIGHT_KEYS.map(fight).sort());
    for (const k of FIGHT_KEYS) {
      const d = c.cases[fight(k)]!;
      expect([k, d.act, d.tier, caseData(k).trouble, d.beats, d.enemies.map((s) => s.enemy)]).toEqual([k, FIGHTS[k].act, FIGHTS[k].tier, FIGHTS[k].trouble, [], ROOMS[k].map(foe)]);
    }
    expect(FIGHT_KEYS.filter((k) => caseData(k).bringsBackCar === true)).toEqual(["a1_hangman"]);
    expect(c.cases[fight("a2_gang")]!.name).toBe("The Rail Gang");
    expect(c.cases[fight("a3_devil")]!.name).toBe("The Devil Himself");
  });

  it("deals every fight but the Slag Run on the chart: each act's cold open on its first row, its plain and hard fights on its stops, its boss at the end of the line", () => {
    expect(c.acts).toBe(ACTS);
    expect(c.map).toBe(CHART);
    const dealt = new Set<CaseId>();
    for (let n = 1; n <= 20; n++)
      for (const a of c.acts) {
        const run = initialRun(game, { seed: seed(n), difficulty: "regular" });
        const map = makeMap(game, { ...run, act: a.act }, a.act);
        for (const s of map.stops) if (s.case !== null) dealt.add(s.case);
        expect(map.stops.find((s) => s.kind === LAST_STOP)!.case).toBeNull();
        dealt.add(a.boss.fallback);
      }
    expect([...dealt].sort()).toEqual(DEALT_FIGHTS.map(fight).sort());
    expect(FIGHT_KEYS.filter((k) => !DEALT_FIGHTS.includes(k))).toEqual(["a2_slag"]);
    // Each fight stands on a stop of its act's sheet, its tier the stop's: the cold opens on the first row.
    expect(c.acts.map((a) => a.coldOpens)).toEqual([[fight("a1_heelers")], [fight("a2_gang")], [fight("a3_outriders")]]);
    expect(c.oneWay).toBe("on");
  });

  it("offers each hard fight on a sheet beside a plain way, on some of ten runs' sheets (content.board-ways, B5.24-harder-offered)", () => {
    expect([...hardBeside(10)].sort()).toEqual([fight("a1_inspector"), fight("a3_drovers")]);
  });

  it("holds the fifteen fittings with the train's words and no passives, the Berths and Long Siding rare", () => {
    expect(Object.keys(c.relics).sort()).toEqual(FITTING_KEYS.map(fitting).sort());
    for (const k of FITTING_KEYS) {
      const r = c.relics[fitting(k)]!;
      expect([k, r.name, r.rarity, r.says, r.passives]).toEqual([k, FITTINGS[k].name, FITTINGS[k].rarity, fittingWords(k), { triggers: [], statics: [] }]);
    }
    expect(FITTING_KEYS.filter((k) => FITTINGS[k].rarity === "rare")).toEqual(["long_siding", "berth_1", "berth_2", "berth_3"]);
  });

  it("gives one Berth, the First: no hard fight, find or shop of any act has the Second or the Third to give", () => {
    for (const { act } of c.acts) {
      const run = { ...initialRun(game, { seed: seed(1), difficulty: "regular" }), act };
      const given = relicPool(game, run, ["common", "uncommon", "rare", "boss", "fence"]);
      expect(given.filter((r) => r.startsWith("berth_"))).toEqual([fitting("berth_1")]);
      expect(given).toHaveLength(FITTING_KEYS.length - 2);
    }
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
