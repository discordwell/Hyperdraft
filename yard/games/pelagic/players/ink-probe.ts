// The ink's probe (the ink's designer, 2026-12-21): whole Hard runs, or the same fights played again under each of the
// ink's arms, by a named player, recording each end of the turn as the ink's choice reads it. One JSON line a run, so a
// stopped probe goes on from the seeds it has (`--out` is read first and its seeds skipped).
//
//   node games/pelagic/players/ink-probe.ts --out <file.jsonl> --player expert|d14|mid|greedy [--lift <file>]
//       --from <n> --n <n> [--pool dev] [--arm '<json sets>'] [--shadows '<json {name: sets}>']
//
// From yard/. `--arm` is the game the run is played under (content paths and values, as bible/forks.json's arms set
// them; none plays the pack as it stands). `--shadows` names arms whose game plays each fight of the run again from
// the same start, by the same player: paired fights, the run's own path kept. The players are the sim's own: `expert`
// (`--bot t2 --boss-c3 4,6,4`, the shipped strongest; it takes no card at a reward), `d14` (the expert drafting by the
// lift table `--lift`, any content), `mid` (`--bot t2 --fallible 10`), `greedy`, and `expert-noink` and `d14-noink`, who
// never choose to ink.
//
// Each end of the turn holds: its turn; whether the round was inked (0 no, 1 chosen, 2 given by the game); what the
// hunt's turn took from Maren with no ink and with it, and the followers it killed each way (the chosen end and the same
// end with the ink flag turned over, stepped on a copy; null where the turned end is refused); the hunt's shown strikes
// summed; the bill's health that landed as her next turn started; whether she bit, and whether Bold rose or would have
// with no Bite (record.ts `quietOf`).

import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";
import type { CaseId, EncSim, Game, GameEvent, GameState, Json, LogEntry } from "../../../packages/core/src/index.ts";
import { caseDef, cloneState, createLog, encSim, legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import type { Bot, BotSpec } from "../../../packages/sim/src/index.ts";
import { flat, hpAfterFight, makeBot, parseFlags, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { shownStrikes } from "../mechanics/fall/block.ts";
import { fallOf } from "../mechanics/state.ts";
import type { FallPayload } from "../mechanics/types.ts";
import { FALL, FALL_EV, INK, INK_EV, parsePayload, payloadText } from "../mechanics/types.ts";
import { applySets, loadPack } from "./forks.ts";
import { RuledBot, TURN_CAP, fightOfCase, keyOf, noInk, quietOf } from "./record.ts";

const PLAYERS: Readonly<Record<string, readonly string[]>> = {
  expert: ["--bot", "t2", "--boss-c3", "4,6,4"],
  d14: ["--bot", "t2", "--boss-c3", "4,6,4"],
  // The expert and the drafter who never choose to ink (record.ts `noInk`): a given ink still comes.
  "expert-noink": ["--bot", "t2", "--boss-c3", "4,6,4"],
  "d14-noink": ["--bot", "t2", "--boss-c3", "4,6,4"],
  mid: ["--bot", "t2", "--fallible", "10"],
  greedy: ["--bot", "greedy"],
};

/** An end of the turn: [turn, inked 0|1|2, dmgNoInk, dmgInk, diedNoInk, diedInk, shown, bill, bit 0|1, quiet 0|1|2 (none, Bold rose, bitten)]. */
export type TurnRow = [number, number, number | null, number | null, number | null, number | null, number, number, number, number];

export type FightRow = {
  readonly f: string;
  readonly act: number;
  readonly tier: string;
  readonly won: boolean;
  readonly capped: boolean;
  readonly turns: number;
  readonly hp0: number;
  readonly hp1: number;
  readonly t: TurnRow[];
  sh?: Record<string, FightRow>;
};

export type RunRow = { readonly seed: number; readonly player: string; readonly result: "won" | "lost" | "capped"; readonly act: number; readonly fights: FightRow[] };

const fail = (why: string): never => {
  throw new Error(why);
};

const DECISION_CAP = TURN_CAP * 120;
const RUN_DECISION_CAP = 60_000;

type Seat = { readonly game: Game; readonly bot: Bot };

/** What the hunt's turn of a step took from Maren, and her followers it killed (the fall's `sink` of a follower inside it). */
function huntTurn(entries: readonly LogEntry[]): { readonly dmg: number; readonly died: number } {
  let dmg = 0;
  let died = 0;
  const walk = (xs: readonly LogEntry[], inHunt: boolean): void => {
    for (const x of xs) {
      if ("block" in x) walk(x.children, inHunt || x.block === "enemyTurn");
      else if (inHunt && x.e === "hp" && x.unit.unit === "player" && x.delta < 0) dmg -= x.delta;
      else if (inHunt && x.e === "mech" && x.by === FALL && x.ev === FALL_EV.sink && x.about?.block !== undefined) died++;
    }
  };
  walk(entries, false);
  return { dmg, died };
}

const said = (events: readonly GameEvent[], by: string, ev: string): number => events.filter((e) => e.e === "mech" && e.by === by && e.ev === ev).reduce((n, e) => n + (e as { n: number }).n, 0);
const saidCount = (events: readonly GameEvent[], by: string, ev: string): number => events.filter((e) => e.e === "mech" && e.by === by && e.ev === ev).length;

/** The hunt's shown strikes summed, as the screen shows them (an At glow strike only while the floor glows). */
function shownSum(es: EncSim): number {
  const glowing = fallOf(es)?.glowing ?? false;
  return shownStrikes(es).reduce((n, x) => n + (glowing || !x.flags.includes("atGlow") ? x.amount * Math.max(0, x.times) : 0), 0);
}

const payloadOf = (text: string): FallPayload | null => {
  const p = parsePayload(text);
  return "refused" in p ? null : p;
};

/** One fight from `start` to its end by the seat's player; the state after it. */
export function probeFight(seat: Seat, start: GameState): { readonly row: FightRow; readonly end: GameState } {
  if (start.screen.screen !== "encounter") throw new Error("probeFight: the start is not a fight");
  const { game, bot } = seat;
  const caseId = start.screen.enc.caseId as string;
  const def = caseDef(game.content, caseId as CaseId);
  const tier = fightOfCase(caseId)?.tier ?? String(def.tier);
  const rows: TurnRow[] = [];
  const made = (won: boolean, capped: boolean, hp1: number, turns: number): FightRow => ({ f: fightOfCase(caseId)?.key ?? keyOf(caseId), act: def.act, tier, won, capped, turns, hp0: start.run.hp, hp1, t: rows });
  bot.reset();
  let state = start;
  for (let i = 0; i < DECISION_CAP; i++) {
    if (state.screen.screen !== "encounter") throw new Error(`probeFight: the fight left its screen with no end (${state.screen.screen})`);
    const enc = state.screen.enc;
    if (enc.turn > TURN_CAP) return { row: made(false, true, 0, enc.turn), end: state };
    const obs = observe(game, state);
    const d = bot.decide(obs, publicModel(game, state));
    const legal = legalAction(game, state, d.key) ?? fail(`${bot.name} chose ${d.key}, which is not legal`);
    const a = legal.action;
    const ending = a.t === "endTurn" && enc.pending === null;
    const chosen = ending && a.t === "endTurn" ? payloadOf(a.payload) : null;
    const before = ending ? cloneState(state) : null;
    const shown = ending ? shownSum(encSim({ game, state, log: createLog(false) })) : 0;
    const r = step(game, state, a, { events: true });
    if (!r.ok) throw new Error(`probeFight: a legal action was rejected (${legal.key})`);
    const events = flat(r.events);
    // The step runs through the hunt's turn and her next turn's start, where this turn's ink bills.
    const bill = said(events, INK, INK_EV.bill);
    if (ending && before !== null) {
      const given = saidCount(events, INK, INK_EV.given) > 0;
      const inked = given ? 2 : chosen?.ink === true && saidCount(events, INK, INK_EV.ink) > 0 ? 1 : 0;
      const got = huntTurn(r.events);
      let other: { readonly dmg: number; readonly died: number } | null = null;
      if (!given && chosen !== null) {
        const flipped = step(game, cloneState(before), { t: "endTurn", payload: payloadText({ ...chosen, ink: !chosen.ink }) }, { events: true });
        if (flipped.ok) other = huntTurn(flipped.events);
      }
      const no = inked > 0 ? other : got;
      const yes = inked > 0 ? got : other;
      const q = quietOf(game, before, chosen, events);
      rows.push([enc.turn, inked, no?.dmg ?? null, yes?.dmg ?? null, no?.died ?? null, yes?.died ?? null, shown, bill, saidCount(events, FALL, FALL_EV.bite) > 0 ? 1 : 0, q === "quiet" ? 1 : q === "bitten" ? 2 : 0]);
    }
    const ended = events.find((e): e is Extract<GameEvent, { e: "encounterEnded" }> => e.e === "encounterEnded");
    if (ended !== undefined) return { row: made(ended.result === "victory", false, ended.result === "victory" ? hpAfterFight(events, state.run.hp) : 0, enc.turn), end: r.state };
    state = r.state;
  }
  return { row: made(false, true, 0, rows.length), end: state };
}

/** A whole Hard run on a seed by the seat's player; each fight played again by each shadow seat from the same start. */
export function probeRun(seat: Seat, runSeed: number, shadows: Readonly<Record<string, Seat>>, player: string): RunRow {
  const { game, bot } = seat;
  let state = newRun(game, { seed: seed(runSeed), difficulty: "hard" });
  bot.reset();
  const fights: FightRow[] = [];
  let result: RunRow["result"] = "capped";
  for (let i = 0; i < RUN_DECISION_CAP; i++) {
    const screen = state.screen;
    if (screen.screen === "over") {
      result = screen.result === "won" ? "won" : "lost";
      break;
    }
    if (screen.screen === "encounter") {
      const sh: Record<string, FightRow> = {};
      for (const [name, s] of Object.entries(shadows)) sh[name] = probeFight(s, cloneState(state)).row;
      const { row, end } = probeFight(seat, state);
      if (Object.keys(sh).length > 0) row.sh = sh;
      fights.push(row);
      bot.reset();
      if (row.capped) break;
      state = end;
      continue;
    }
    const obs = observe(game, state);
    const d = bot.decide(obs, publicModel(game, state));
    const legal = legalAction(game, state, d.key) ?? fail(`${bot.name} chose ${d.key}, which is not legal on ${state.screen.screen}`);
    const r = step(game, state, legal.action);
    if (!r.ok) throw new Error(`between fights: ${legal.key} was refused`);
    state = r.state;
  }
  return { seed: runSeed, player, result, act: state.run.act, fights };
}

function specOf(player: string, lift: string | undefined): BotSpec {
  const flags = PLAYERS[player] ?? fail(`--player is one of ${Object.keys(PLAYERS).join(", ")}`);
  const draft = player.startsWith("d14") ? ["--draft", `lift-any:${lift ?? fail("the d14 player drafts by a lift table: --lift")}`] : [];
  return parseFlags(["--game", "pelagic", "--hard", ...flags, ...draft]).spec;
}

const asSets = (text: string | undefined): Readonly<Record<string, Json>> => (text === undefined || text === "" ? {} : (JSON.parse(text) as Record<string, Json>));

export async function main(argv: readonly string[]): Promise<number> {
  const v = parseArgs({ args: [...argv], options: { out: { type: "string" }, player: { type: "string", default: "expert" }, lift: { type: "string" }, from: { type: "string", default: "0" }, n: { type: "string" }, pool: { type: "string", default: "dev" }, arm: { type: "string" }, shadows: { type: "string" } } }).values;
  const out = resolve(v.out ?? fail("--out is needed"));
  const from = Number(v.from);
  const n = Number(v.n ?? fail("--n is needed"));
  const player = v.player ?? "expert";
  const pack = await loadPack();
  const game = applySets(pack, asSets(v.arm), "--arm");
  const spec = specOf(player, v.lift);
  const botOf = (g: Game): Bot => (player.endsWith("-noink") ? new RuledBot(makeBot(g, spec), player, noInk) : makeBot(g, spec));
  const seat: Seat = { game, bot: botOf(game) };
  const shadowSets = asSets(v.shadows) as Readonly<Record<string, Readonly<Record<string, Json>>>>;
  const shadows: Record<string, Seat> = {};
  for (const [name, sets] of Object.entries(shadowSets)) {
    const g = applySets(pack, sets, `shadow ${name}`);
    shadows[name] = { game: g, bot: botOf(g) };
  }
  mkdirSync(dirname(out), { recursive: true });
  const done = new Set<number>();
  if (existsSync(out)) {
    // A line cut short by a stop is dropped, and its seed played again.
    const whole = readFileSync(out, "utf8").split("\n").filter((line) => {
      try {
        done.add((JSON.parse(line) as RunRow).seed);
        return true;
      } catch {
        return false;
      }
    });
    writeFileSync(out, whole.map((l) => `${l}\n`).join(""));
  }
  for (const s of seedsOf(v.pool === "confirm" ? "confirm" : "dev", n, from)) {
    if (done.has(s)) continue;
    const row = probeRun(seat, s, shadows, player);
    appendFileSync(out, `${JSON.stringify(row)}\n`);
  }
  return 0;
}

if (import.meta.main) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (e: unknown) => {
      console.error(e instanceof Error ? (e.stack ?? e.message) : String(e));
      process.exit(1);
    },
  );
}
