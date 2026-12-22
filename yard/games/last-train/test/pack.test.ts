// The probe pack's own test (T4 unit pack): what the pack holds, held to the T3 simulation and to the mechanic's
// document, the fights it deals on the chart of the line (content/map.ts; test/chart.test.ts holds the chart itself),
// and whole runs played in the text game through its own path: the screen as text, the actions as a person types them
// (a listed number, or a fight's action typed as its key), and what happened, until the run is over, on each
// difficulty. The soak (game.soak.test.ts) plays whole runs by the sim's players.

import { describe, expect, it } from "vitest";
import type { CaseId, Difficulty, EnemyDef, GameState, MapStop, Op } from "../../../packages/core/src/index.ts";
import { rollFenceStock } from "../../../packages/core/src/run/fence.ts";
import { LAST_STOP, harderKinds, initialRun, makeMap, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { makeBot, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { scaffoldIn } from "../../../harness/scaffold/mark.ts";
import * as pack from "../content/index.ts";
import { EAR_TAG, game } from "../content/index.ts";
import { ACTS, ROOMS } from "../content/fights.ts";
import { CHART } from "../content/map.ts";
import { FITTINGS } from "../content/fittings.ts";
import { STRENGTH } from "../content/foes.ts";
import type { FightKey, FoeKey } from "../content/keys.ts";
import { CARD_KEYS, CINDER, FIGHTS, FIGHT_KEYS, FITTING_KEYS, FOE_KEYS, STARTER, card, fight, fitting, foe } from "../content/keys.ts";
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

/** A move as the table below writes it: "hit 5", "car:rear 8", "drag 2", "board:rear", "block 6", "+1" (its Strength). */
function said(op: Op): string {
  if (op.op === "attack") return `${op.flags?.[0] ?? "hit"} ${String(op.amount)}${op.times === 1 ? "" : `x${String(op.times)}`}`;
  if (op.op === "mech") return op.n === 0 ? op.ev : `${op.ev} ${String(op.n)}`;
  if (op.op === "gainBlock") return `block ${op.amount}`;
  if (op.op === "applyStatus") return `+${String(op.stacks)}`;
  return op.op;
}

/** A foe's moves as the table writes them: its first move (or null) and its cycle. */
function movesOf(e: EnemyDef): readonly [readonly string[] | null, readonly (readonly string[])[]] {
  const byId = new Map(e.pattern.actions.map((a) => [a.id, a]));
  const move = (id: string): string[] => byId.get(id as never)!.effect.map(said);
  const first = e.pattern.opener.length === 0 ? null : move(e.pattern.opener[0]!);
  const then = e.pattern.then;
  return [first, then.kind === "cycle" ? then.order.map(move) : []];
}

// The foes as the pack ports them from the simulation (the T3 synthesis seat's sim.mjs `F`; content/foes.ts says where
// the pack is not it), written out here so a pack that drifts fails: health, where it stands, its first move and its
// cycle, each move's operations in order, its ramp as its Strength after.
const SIM_FOES: Readonly<Record<FoeKey, readonly [number, Trouble, readonly string[] | null, readonly (readonly string[])[]]>> = {
  yard_bull: [44, "ahead", null, [["drag 2", "hit 5", "+1"], ["hit 10", "+1"]]],
  heeler: [18, "alongside", null, [["hit 6", "+1"], ["car:rear 8", "+1"]]],
  rustler: [28, "aboard", ["board:rear", "+1"], [["car:mine 8", "+1"], ["hit 8", "+1"]]],
  brand_inspector: [72, "aboard", ["board:front", "+1"], [["hit 12", "+1"], ["car:mine 14", "+1"]]],
  hangman: [75, "alongside", null, [["hit 7", "+1"], ["block 6", "hit 5", "+1"]]],
  hook_car: [25, "alongside", null, [["hook"], ["hit 5"]]],
  // Section 9's Rail Gang (75 health, Drag 1, hits 6 and 9 growing 1 a cycle), not the simulation's.
  rail_gang: [75, "ahead", null, [["drag 1", "hit 6"], ["hit 9", "+1"]]],
  committee_man: [24, "alongside", null, [["car:front 7", "+1"], ["hit 7", "+1"]]],
  repo_man: [44, "aboard", ["board:third", "+1"], [["car:mine 9", "+1"], ["hit 9", "+1"]]],
  // T5 r2 (2026-12-15) moved the Town, its models, the Tie Burner, the Drovers and the Devil off the simulation's numbers
  // (content/foes.ts says why above each; run/changes.tsv): 120 and 8, 7, 70 with Drag 3 and 14, Drag 2 and +2, 170 with
  // Drag 2 and +2 before.
  company_town: [75, "alongside", null, [["town 6"]]],
  town_model: [16, "ahead", null, [["hit 5"], ["car:rear 5"]]],
  tie_burner: [56, "ahead", null, [["drag 1", "hit 7", "+1"], ["hit 12", "+1"]]],
  outrider: [22, "alongside", null, [["hit 8", "+1"], ["car:rear 8", "+1"]]],
  coyote: [30, "aboard", ["board:rear", "+1"], [["car:mine 9", "+1"], ["hit 10", "+1"]]],
  drover: [100, "alongside", null, [["hit 14", "+1"], ["drag 1", "hit 8", "+1"], ["car:front 16", "+1"]]],
  devil: [140, "alongside", null, [["hit 10", "+1"], ["drag 1", "hit 6", "+1"], ["pull", "hit 7", "+1"], ["hit 8x2", "+1"]]],
};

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

  it("deals the 30 kinds of cards.ts and the Cinder, starts from five Headbutts and five Braces, and gives Hard the Ear Tag", () => {
    expect(Object.keys(c.cards).sort()).toEqual([...CARD_KEYS.map(card), CINDER, EAR_TAG.id].sort());
    for (const d of CARD_DEFS) expect(c.cards[d.id]).toBe(d);
    expect(c.starterDeck).toEqual(STARTER.map(card));
    expect(c.hardJunk).toBe(EAR_TAG.id);
    expect([EAR_TAG.type, EAR_TAG.leaves]).toEqual(["junk", "never"]);
  });

  it("holds the sixteen foes at the simulation's numbers, each with its train data", () => {
    expect(Object.keys(c.enemies).sort()).toEqual(FOE_KEYS.map(foe).sort());
    for (const k of FOE_KEYS) {
      const e = c.enemies[foe(k)]!;
      const [hp, at, first, cycle] = SIM_FOES[k];
      expect([k, e.hp, foeData(k).at, ...movesOf(e)]).toEqual([k, hp, at, first, cycle]);
    }
    expect(foeData("drover").smoke).toBe(true);
    expect(FOE_KEYS.filter((k) => foeData(k).role !== undefined).map((k) => [k, foeData(k).role])).toEqual([
      ["hangman", "hangman"],
      ["hook_car", "hook"],
      ["company_town", "town"],
      ["town_model", "model"],
      ["devil", "devil"],
    ]);
    // T5 r2 (2026-12-15): the shelling 6, from 8 (content/foes.ts).
    expect(foeData("company_town").town).toEqual({ model: "town_model", hp: 16, step: 6, shell: 6 });
  });

  it("states one status, Strength, and every ramp writes it", () => {
    expect(game.statuses?.map((s) => [s.id, s.name, s.behaviour, s.ticks])).toEqual([[STRENGTH, "Strength", "hitBonus", "never"]]);
    const writes = Object.values(c.enemies).flatMap((e) => e.pattern.actions.flatMap((a) => a.effect.filter((op) => op.op === "applyStatus")));
    expect(writes.every((op) => op.op === "applyStatus" && op.status === STRENGTH && op.target.sel === "self")).toBe(true);
  });

  it("gives every move that hits its way of hitting, and no other", () => {
    for (const e of Object.values(c.enemies))
      for (const a of e.pattern.actions) expect([e.id, a.name, a.how !== undefined]).toEqual([e.id, a.name, a.effect.some((op) => op.op === "attack")]);
  });

  it("holds the fourteen fights, each won by clearing its room, with its act, tier, trouble mark and the story's name", () => {
    expect(Object.keys(c.cases).sort()).toEqual(FIGHT_KEYS.map(fight).sort());
    for (const k of FIGHT_KEYS) {
      const d = c.cases[fight(k)]!;
      expect([k, d.act, d.tier, caseData(k).trouble, d.beats, d.enemies.map((s) => s.enemy)]).toEqual([k, FIGHTS[k].act, FIGHTS[k].tier, FIGHTS[k].trouble, [], ROOMS[k].map(foe)]);
    }
    expect(FIGHT_KEYS.filter((k) => caseData(k).bringsBackCar === true)).toEqual(["a1_hangman"]);
    expect(c.cases[fight("a2_gang")]!.name).toBe("The Rail Gang");
    expect(c.cases[fight("a3_devil")]!.name).toBe("The Devil Himself");
  });

  it("deals every fight on the chart: each act's cold open on its first row, its plain and hard fights on its stops, its boss at the end of the line", () => {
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
    expect([...dealt].sort()).toEqual(FIGHT_KEYS.map(fight).sort());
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
