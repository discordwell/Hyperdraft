// Whether the page tells every action as it came out: over whole runs and single fights in Node, the fold of each step's
// events (what the page counts up and down while it plays them, shared/timeline) against the state the rules came to.
// Where the two part the page has shown something that is not so, and snaps to what is as the replay ends.
//
//   node packages/client/e2e/folds.ts [runs=72] [from=1] [fights=2]
//
// `runs`: whole runs, told by Augie and by each witness in turn, on Regular and on Hard; in two of three he is kept alive,
// so that they come to the end. `fights`: how often each case of the game is fought on each difficulty besides, with a deck
// drawn from everything there is. A run costs about ten seconds, all the fights once about two minutes.
//
// Prints each kind of difference with how often it came and where first, and keeps the state it came from, with the key
// that brings it, in test-results/folds.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import type { CaseId, Difficulty, Game, GameState } from "@yard/core";
import { gameForRun, legalActions, newRun, observe, playerEvents, playerView, foldEvents, seed, statusTableOf, step } from "@yard/core";
import { WITNESSES, noir } from "@yard/content-noir";
import { encounterState, greedyPolicy, rand, randomEncounterSetup, randomPolicy } from "@yard/sim";
import type { Policy } from "@yard/sim";
import { sameView } from "../src/shared/timeline/display.ts";

const [runs = 72, from = 1, fights = 2] = process.argv.slice(2).map(Number);
const OUT = new URL("../test-results/folds/", import.meta.url).pathname;
const TELLERS: readonly (string | null)[] = [null, ...Object.keys(WITNESSES)];
/** Actions after which a run or a fight that does not end is left: a deck of chance can stand in a room for ever. */
const MOST = { run: 6000, fight: 400 };

type Kind = { n: number; readonly first: string };
const kinds = new Map<string, Kind>();
const cases = new Set<string>();
const ends = new Map<string, number>();
let steps = 0;

/** One action, its fold held against what it came to. The state after it. */
function told(game: Game, state: GameState, policy: Policy, r: ReturnType<typeof rand>, where: string): GameState {
  const chosen = policy(r, legalActions(game, state), state, game);
  const done = step(game, state, chosen.action);
  if (!done.ok) throw new Error(`${where}: ${chosen.key} was refused`);
  steps++;
  const events = playerEvents(done.events, observe(game, state), observe(game, done.state));
  const off = sameView(foldEvents(playerView(state), events, statusTableOf(game)), playerView(done.state));
  if (off !== null) {
    const kase = state.screen.screen === "encounter" ? state.screen.enc.caseId : state.screen.screen;
    const kind = `${off.replace(/\.\d+/g, ".n").replace(/: .*/, "")} (${chosen.action.t})`;
    const seen = kinds.get(kind);
    if (seen !== undefined) seen.n++;
    else {
      const file = `${OUT}${kinds.size + 1}.json`;
      kinds.set(kind, { n: 1, first: `${where}, ${kase}, ${chosen.key}: ${off}; ${file}` });
      writeFileSync(file, JSON.stringify({ key: chosen.key, state }));
      console.error(`new: ${kind}, ${where}, ${kase}, ${chosen.key}`);
    }
  }
  return done.state;
}

/** Whole and well again, so that a run comes to the acts it would else die before. */
const mended = (s: GameState): GameState => (s.run.hp === s.run.maxHp || s.run.hp <= 0 ? s : { ...s, run: { ...s.run, hp: s.run.maxHp } });

function run(n: number): void {
  const teller = TELLERS[n % TELLERS.length] ?? null;
  const difficulty: Difficulty = Math.floor(n / TELLERS.length) % 2 === 0 ? "hard" : "regular";
  const lives = n % 3 !== 0;
  let state = newRun(noir, { seed: seed(n), difficulty, ...(teller === null ? {} : { tuning: `deal-${teller}` }) });
  const game = gameForRun(noir, state.run);
  const r = rand(n);
  const name = `run ${n} (${difficulty}, ${teller ?? "Augie"}${lives ? ", kept alive" : ""})`;
  let at = 0;
  for (; at < MOST.run && state.screen.screen !== "over"; at++) {
    if (state.screen.screen === "encounter") cases.add(state.screen.enc.caseId);
    state = told(game, lives ? mended(state) : state, greedyPolicy, r, `${name} action ${at}`);
  }
  const end = `${state.screen.screen === "over" ? state.screen.result : "never ended"} in Act ${state.run.act}`;
  ends.set(end, (ends.get(end) ?? 0) + 1);
}

function fight(caseId: CaseId, difficulty: Difficulty, n: number): void {
  const r = rand(n);
  let state = encounterState(noir, { ...randomEncounterSetup(noir, r), caseId, difficulty, act: noir.content.cases[caseId]!.act ?? 1, hp: noir.content.economy.maxHp }, n);
  cases.add(caseId);
  // Half of them by a player who tries everything, half by one who fights.
  const policy: Policy = n % 2 === 0 ? (x, legal) => randomPolicy(x, legal) : greedyPolicy;
  for (let at = 0; at < MOST.fight && state.screen.screen === "encounter"; at++) state = told(noir, n % 3 === 0 ? state : mended(state), policy, r, `fight ${n} ${difficulty} action ${at}`);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const began = Date.now();
for (let n = from; n < from + runs; n++) run(n);
const all = Object.keys(noir.content.cases) as CaseId[];
for (let k = 0; k < fights; k++) all.forEach((id, i) => (["hard", "regular"] as const).forEach((d, j) => fight(id, d, (from + k) * 10_000 + i * 2 + j)));

console.log(`${runs} runs (${[...ends].map(([k, n]) => `${n} ${k}`).join(", ")}) and ${all.length * 2 * fights} fights, ${steps} actions, ${cases.size} of ${all.length} cases, ${Math.round((Date.now() - began) / 1000)} s`);
for (const [kind, k] of [...kinds].sort((a, b) => b[1].n - a[1].n)) console.log(`${k.n} x ${kind}\n    first ${k.first}`);
if (kinds.size === 0) console.log("every fold is what the rules came to");
process.exitCode = kinds.size === 0 ? 0 : 1;
