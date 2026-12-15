// The probe pack's own test (T4 unit pack): what the pack holds, held to the T3 simulation and to the mechanic's
// document, and whole runs played in the text game through its own path: the screen as text, the actions as a person
// types them (a listed number, or a fight's action typed as its key), and what happened, until the run is over, on each
// difficulty. The soak (game.soak.test.ts) plays whole runs by the sim's players.

import { describe, expect, it } from "vitest";
import type { CaseId, Difficulty, EnemyDef, Game, GameState, Op } from "../../../packages/core/src/index.ts";
import { legalActions, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { greedyPolicy, makeBot, publicModel, rand, seedsOf } from "../../../packages/sim/src/index.ts";
import { scaffoldIn } from "../../../harness/scaffold/mark.ts";
import { wayIsHarder } from "../../../harness/checks/content/board-walk.ts";
import * as pack from "../content/index.ts";
import { EAR_TAG, game } from "../content/index.ts";
import { ACTS, ROOMS, leadOf } from "../content/fights.ts";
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
 * The hard fights a board offers beside a plain way, walked as `content.board-ways` walks the board: every foe at 1
 * health and Daisy's health topped up, so the runs reach Act 3; on the board a plain way that is not the midpoint, else
 * a day off, else any way; the greedy policy elsewhere.
 */
function hardBeside(runs: number): ReadonlySet<CaseId> {
  const g: Game = { ...game, content: { ...game.content, enemies: Object.fromEntries(Object.entries(game.content.enemies).map(([id, e]) => [id, { ...e, hp: 1 }])) as Game["content"]["enemies"] } };
  const out = new Set<CaseId>();
  const r = rand(1);
  for (let n = 1; n <= runs; n++)
    for (const difficulty of ["regular", "hard"] as const) {
      let s = newRun(g, { seed: seed(70_000 + n), difficulty });
      for (let i = 0; i < 3000 && s.screen.screen !== "over"; i++) {
        const legal = legalActions(g, s);
        let pick = legal[0]!;
        if (s.screen.screen === "board") {
          const ways = legal.filter((l) => l.action.t === "follow");
          const harder = ways.filter((l) => wayIsHarder(g, s, l.action));
          if (harder.length > 0 && harder.length < ways.length)
            for (const l of harder) if (l.action.t === "follow") out.add((g.content.leads[l.action.lead]!.target as { readonly case: CaseId }).case);
          const mid = g.content.acts.find((a) => a.act === s.run.act)?.midpoint;
          pick = ways.find((l) => !harder.includes(l) && !(l.action.t === "follow" && l.action.lead === mid)) ?? legal.find((l) => l.action.t === "offDuty") ?? ways[0] ?? pick;
        } else pick = greedyPolicy(r, legal, s, g);
        const next = step(g, s, pick.action);
        if (!next.ok) break;
        s = { ...next.state, run: { ...next.state.run, hp: next.state.run.maxHp } };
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

  it("stands the fights on three acts' lead boards: each fight is the cold open, a lead's or the boss, once", () => {
    expect(c.acts).toBe(ACTS);
    const reached = c.acts.flatMap((a) => {
      const led = [a.midpoint, ...a.elites, ...a.pool].map((l) => c.leads[l]!).map((l) => (l.target.kind === "case" ? l.target.case : null));
      return [...a.coldOpens, a.boss.fallback, ...new Set(led)];
    });
    expect([...reached].sort()).toEqual(FIGHT_KEYS.map(fight).sort());
    // The hard fights' leads are elite leads; Act 2's elite slot is its pool lead, no harder.
    expect(c.acts.map((a) => a.elites.map((l) => c.leads[l]!.kind))).toEqual([["elite"], ["pool"], ["elite"]]);
    expect(c.acts[1]!.elites).toEqual([leadOf("a2_committee")]);
    // A street lead leads to its act's cold open, closed by day 2, so it is never dealt.
    expect(c.acts.map((a) => c.leads[a.street[0]]!.target)).toEqual(c.acts.map((a) => ({ kind: "case", case: a.coldOpens[0] })));
    expect(c.oneWay).toBe("on");
  });

  it("offers each hard fight on a board beside a plain way, on some of twenty walked runs (content.board-ways, B5.24-harder-offered)", () => {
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

  it("plays whole runs in the text game to their end, on both difficulties", () => {
    const results = new Set<string>();
    const screens = new Set<string>();
    let fights = 0;
    for (const s of DEV) {
      const run = playInText(s, s % 2 === 0 ? "hard" : "regular");
      results.add(run.result);
      fights = Math.max(fights, run.fights);
      for (const x of run.screens) screens.add(x);
    }
    expect([...results].every((r) => r === "won" || r === "lost")).toBe(true);
    // Past the first fight: its reward and the board between fights.
    expect([...screens].sort()).toEqual(expect.arrayContaining(["board", "encounter", "reward"]));
    expect(fights).toBeGreaterThan(2);
  });
});
