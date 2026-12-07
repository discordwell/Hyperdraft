// The behaviour digest (docs/yard/harness/BUILD.md X2). The trace gate (trace.ts) hashes every event, the final
// state's JSON and the stats, so a refactor that moves one field of state changes it although the game plays the same
// (DESIGN.md 9: "Their old proof (a byte-equal trace) cannot pass a refactor that moves state"). This digest plays the
// trace gate's own items (every named skill's runs and sampled encounters, and the bench) and hashes only what a player
// and the bots meet through the engine's contract: at each decision the legal actions offered and the one taken, the
// player's and each enemy's health, and how the item ended. Moving state leaves it unchanged; changing a rule, or how a
// bot plays, changes it. `node packages/sim/bin/digest.ts` records it before a refactor and compares it after.
//
// Every read of the state goes through a Contract. CORE is the engine as it stands; a test hands in another to show
// that the digest never reads the state's layout (test/behaviour-plants.ts).

import { createHash } from "node:crypto";
import type { Action, Difficulty, EventBlock, Game, GameState, LegalAction, Observation } from "@yard/core";
import { legalAction, newRun, observe, seed, step } from "@yard/core";
import type { BenchBuild } from "./bench.ts";
import { BENCH, BENCH_HP, benchGame, benchSeed, buildOf } from "./bench.ts";
import type { EncounterSetup } from "./bot.ts";
import { encounterState, flat, rand, randomEncounterSetup } from "./bot.ts";
import type { SkillName } from "./cli.ts";
import { SKILLS, parseFlags, splitFlags } from "./cli.ts";
import type { PublicModel } from "./model.ts";
import { publicModel } from "./model.ts";
import type { TraceItem } from "./trace.ts";
import { traceItems, traceLabel } from "./trace.ts";
import { makeBot } from "./task.ts";

/** Everything the digest's player reads from a state `S`. The engine reads it; the digest never does. */
export type Contract<S> = {
  /** A whole run's start (core newRun). */
  readonly newRun: (game: Game, runSeed: number, difficulty: Difficulty) => S;
  /** A sampled encounter's start (bot.ts encounterState). */
  readonly encounter: (game: Game, setup: EncounterSetup, runSeed: number) => S;
  readonly observe: (game: Game, s: S) => Observation;
  /** The legal action a key names, scry answers included (core legalAction). */
  readonly legalAction: (game: Game, s: S, key: string) => LegalAction | null;
  /** Throws when the engine rejects the action. */
  readonly step: (game: Game, s: S, action: Action) => { readonly state: S; readonly events: readonly EventBlock[] };
  /** What a bot decides on beside the observation (model.ts). */
  readonly model: (game: Game, s: S) => PublicModel;
  /** The build a run leaves, for the bench (bench.ts buildOf). */
  readonly build: (s: S) => BenchBuild;
};

/** The engine as it stands. */
export const CORE: Contract<GameState> = {
  newRun: (game, runSeed, difficulty) => newRun(game, { seed: seed(runSeed), difficulty }),
  encounter: (game, setup, runSeed) => encounterState(game, setup, runSeed),
  observe,
  legalAction,
  step: (game, s, action) => {
    const r = step(game, s, action, { events: true });
    if (!r.ok) throw new Error(`behaviour digest: the engine rejected a legal action (${r.rejected.reason})`);
    return { state: r.state, events: r.events };
  },
  model: publicModel,
  build: buildOf,
};

/** Actions before a whole run is cut off, and before a sampled encounter is (the trace gate's caps). */
export const RUN_CAP = 20_000;
export const ENCOUNTER_CAP = 3000;

/** One decision as the player met it: what was offered and what was taken, in the state's observation. */
export type Met = { readonly obs: Observation; readonly key: string };

/** A play to digest: a skill's whole run, or a skill's sampled encounter (`setup` from its seed unless given). */
export type Play =
  | { readonly kind: "run"; readonly skill: SkillName; readonly seed: number; readonly difficulty: Difficulty }
  | { readonly kind: "encounter"; readonly skill: SkillName; readonly seed: number; readonly setup?: EncounterSetup };

export const skillSpec = (skill: SkillName) => parseFlags(splitFlags(SKILLS[skill].flags)).spec;

/** A sampled encounter's setup, as the fire census and the trace gate draw it from its seed. */
export function sampledSetup(game: Game, encounterSeed: number): EncounterSetup {
  return randomEncounterSetup(game, rand(encounterSeed));
}

/** How a play ended, read from the observation and the events, never from the state. */
export type Ended = {
  /** The last observation, the state the play stopped in. */
  readonly last: Observation;
  /** "won" / "lost" for a run; "victory" / "loss" for an encounter (its encounterEnded event); "capped" when cut off. */
  readonly result: string;
  readonly actions: number;
};

/**
 * Plays `p` by its skill's bot through `c`, calling `visit` before each action with what was offered and taken, and
 * returns how it ended and its last state. A whole run plays to its end; an encounter until its fight is over; either
 * stops, that action not taken, when `visit` returns true.
 */
export function playThrough<S>(game: Game, p: Play, c: Contract<S>, visit: (met: Met) => boolean | void = () => {}): Ended & { readonly state: S } {
  const bot = makeBot(game, skillSpec(p.skill));
  bot.reset();
  const sampled = p.kind === "encounter";
  let state = sampled ? c.encounter(game, p.setup ?? sampledSetup(game, p.seed), p.seed) : c.newRun(game, p.seed, p.difficulty);
  let obs = c.observe(game, state);
  let ended: string | null = null;
  let actions = 0;
  const cap = sampled ? ENCOUNTER_CAP : RUN_CAP;
  for (; actions < cap && ended === null; actions++) {
    if (sampled ? obs.screen.view !== "encounter" : obs.screen.view === "over") break;
    const key = bot.decide(obs, c.model(game, state)).key;
    const legal = c.legalAction(game, state, key);
    if (legal === null) throw new Error(`behaviour digest: ${p.skill} chose ${key}, which is not legal`);
    if (visit({ obs, key }) === true) break;
    const r = c.step(game, state, legal.action);
    if (sampled) for (const e of flat(r.events)) if (e.e === "encounterEnded") ended = e.result;
    state = r.state;
    obs = c.observe(game, state);
  }
  const result = obs.screen.view === "over" && !sampled ? obs.screen.result : (ended ?? (sampled && obs.screen.view !== "encounter" ? "ended at its start" : "capped"));
  return { last: obs, result, actions, state };
}

/** Health as the player sees it: Augie's HP, and each enemy's in a fight, by uid as the action keys name them. */
export function healthOf(obs: Observation): string {
  const augie = `${obs.run.hp}/${obs.run.maxHp}`;
  if (obs.screen.view !== "encounter") return augie;
  return `${augie} ${obs.screen.enemies.map((e) => `e${e.uid}:${e.hp}/${e.maxHp}`).join(",")}`;
}

/**
 * One decision's line: the legal actions offered (as a set, sorted: the list's order is the screen's, not a rule), the
 * action taken and the health it was taken at.
 */
export function decisionLine(met: Met): string {
  const offered = met.obs.legal.map((l) => l.key as string).sort();
  return `${offered.join(" ")}|${met.key}|${healthOf(met.obs)}\n`;
}

type Hash = { update(s: string): void; done(): string };

function hasher(): Hash {
  const h = createHash("sha256");
  return { update: (s) => void h.update(s), done: () => h.digest("hex").slice(0, 24) };
}

/** A play's digest: every decision's line, then how it ended. */
function digestPlay<S>(game: Game, p: Play, c: Contract<S>): Ended & { readonly hash: string; readonly state: S } {
  const h = hasher();
  const end = playThrough(game, p, c, (met) => h.update(decisionLine(met)));
  h.update(`end|${end.result}|${healthOf(end.last)}|act ${end.last.run.act} day ${end.last.run.day}\n`);
  return { ...end, hash: h.done() };
}

/** The bench: the build the expert's run on `seed` leaves, each bench fight played by G1 (trace.ts traceBench). */
function digestBench<S>(game: Game, runSeed: number, c: Contract<S>): string {
  const run = playThrough(game, { kind: "run", skill: "expert", seed: runSeed, difficulty: "regular" }, c);
  const build = c.build(run.state);
  const bench = benchGame(game);
  const h = hasher();
  let won = 0;
  for (const [i, f] of BENCH.entries()) {
    const setup: EncounterSetup = {
      caseId: f.case as EncounterSetup["caseId"],
      difficulty: "regular",
      soured: false,
      deck: build.deck.map(([card, upgraded]) => ({ card: card as EncounterSetup["deck"][number]["card"], upgraded })),
      relics: build.relics as EncounterSetup["relics"],
      flags: [],
      hp: BENCH_HP,
    };
    const fight = digestPlay(bench, { kind: "encounter", skill: "greedy", seed: benchSeed(0, i), setup }, c);
    h.update(`${f.key} ${fight.result} ${fight.actions} ${fight.hash}\n`);
    if (fight.result === "victory") won++;
  }
  return `fights ${BENCH.length} won ${won} ${h.done()}`;
}

/** One trace item's line: its label (the trace gate's), how it ended and its digest. */
export function behaviourLine<S>(game: Game, it: TraceItem, c: Contract<S>): string {
  let body: string;
  if (it.kind === "bench") body = digestBench(game, it.seed, c);
  else if (it.kind === "run") {
    const d = digestPlay(game, it, c);
    body = `${d.result} act ${d.last.run.act} day ${d.last.run.day} actions ${d.actions} ${d.hash}`;
  } else {
    const d = digestPlay(game, it, c);
    body = `${d.result} actions ${d.actions} ${d.hash}`;
  }
  return `${traceLabel(it)}: ${body}`;
}

/** The digest's items: the trace gate's. */
export function behaviourItems(): TraceItem[] {
  return traceItems();
}

/** The label a line starts with. */
export function labelOf(line: string): string {
  return line.slice(0, line.indexOf(":"));
}

/** What changed between two recorded digests: lines that differ, and labels on one side only. */
export type DigestDiff = { readonly differ: readonly { readonly label: string; readonly was: string; readonly now: string }[]; readonly missing: readonly string[]; readonly extra: readonly string[] };

export function compareDigests(was: readonly string[], now: readonly string[]): DigestDiff {
  const before = new Map(was.map((l) => [labelOf(l), l]));
  const after = new Map(now.map((l) => [labelOf(l), l]));
  const differ = [...after].filter(([k, l]) => before.has(k) && before.get(k) !== l).map(([label, l]) => ({ label, was: before.get(label)!, now: l }));
  return { differ, missing: [...before.keys()].filter((k) => !after.has(k)), extra: [...after.keys()].filter((k) => !before.has(k)) };
}

/** Whether two digests are the same behaviour. */
export const sameBehaviour = (d: DigestDiff): boolean => d.differ.length === 0 && d.missing.length === 0 && d.extra.length === 0;

/** A recorded digest's lines, without its comment lines. */
export function digestLines(text: string): string[] {
  return text.split("\n").filter((l) => l.length > 0 && !l.startsWith("#"));
}
