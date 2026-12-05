// The client's own frames, until `pnpm game:frames` writes the gameplay loop's (loops/README.md): the combat screen's
// reference states, every Act 1 case on its first turn, three encounters played to their end (the first case, the
// wine cellar, Big Sal's office) and two whole runs (one won with every off-duty choice, one lost), every state
// recorded headless in Node with the e2e player's choices. Written to gfx/out/fixture-frames.jsonl.
//
//   node packages/client/gfx/fixture-frames.ts

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { Action, Game, GameState, LogEntry, Observation } from "@yard/core";
import { caseDef, newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { exampleState, firstTurnState } from "../src/shared/hooks/fixtures.ts";
import type { ReferenceId } from "../src/shared/hooks/reference.ts";
import { REFERENCES, STAGE_STATES, referenceGame, referenceState } from "../src/shared/hooks/reference.ts";
import { COLD_OPEN, findSeed } from "../e2e/mirror.ts";
import type { Plan } from "../e2e/policy.ts";
import { GREEDY, Player } from "../e2e/policy.ts";
import type { Frame } from "./frames.ts";
import { FIXTURE_FRAMES } from "./frames.ts";

/** Whether a step's log holds an event. */
function holds(es: readonly LogEntry[], e: string): boolean {
  return es.some((x) => ("block" in x ? holds(x.children, e) : x.e === e));
}

/** The frame's tags, from the observation (loops/README.md's vocabulary). */
export function tagsOf(game: Game, obs: Observation, moment: { readonly turnStart: boolean; readonly waveIn: boolean }): string[] {
  const s = obs.screen;
  const tags = [`day:${obs.run.day}`];
  if (s.view === "encounter") {
    const open = s.beats.findIndex((b) => b.state === "open");
    tags.push(`case:${s.case.id}`, `beat:${open < 0 ? s.beats.length : open + 1}`, `tier:${caseDef(game.content, s.case.id).tier}`);
    if (moment.turnStart) tags.push("turn-start");
    if (s.scene.tell !== null || s.stage.waiting.some((w) => w.due)) tags.push("tell");
    if (moment.waveIn) tags.push("wave-in");
    if (s.pending !== null) tags.push(`choice:${s.pending.choice}`);
    tags.push(`drunk:${s.drunk}`, `hand:${s.hand.length}`, `enemies:${s.enemies.length}`);
    if (s.incoming.afterBlock >= obs.run.hp) tags.push("dying");
  } else if (s.view === "board") tags.push("screen:board", `leads:${s.leads.length}`);
  else if (s.view === "reward") tags.push(s.choice.choice === "card" ? "screen:reward" : "screen:relic", `choice:${s.choice.choice}`);
  else if (s.view === "over") tags.push(s.result === "won" ? "screen:won" : "screen:lost");
  else tags.push(`screen:${s.view}`);
  return tags;
}

const frames: Frame[] = [];
const add = (id: string, game: Game, state: GameState, moment = { turnStart: false, waveIn: false }) => frames.push({ id, tags: tagsOf(game, observe(game, state), moment), save: state });

// The reference states, each on its own game (three lay a geometry test over a real case).
for (const r of [...REFERENCES, ...STAGE_STATES]) {
  const id = r.id as ReferenceId;
  add(`ref/${id}`, referenceGame(id), referenceState(id), { turnStart: false, waveIn: false });
}

// Every Act 1 case on its first turn.
const ACT1 = Object.values(noir.content.cases)
  .filter((c) => c.act === 1)
  .map((c) => c.id)
  .sort();
for (const c of ACT1) add(`first/${c}`, noir, firstTurnState(noir, c), { turnStart: true, waveIn: false });

// The examples the browser specs loaded (`__yard.load({ example })`), at the moment each loaded.
const EXAMPLES: readonly { readonly id: string; readonly at: "start" | "end" | number; readonly order?: readonly number[] }[] = [
  { id: "client-two-way", at: "end" },
  { id: "client-sorkin-runner", at: "start" },
  { id: "client-pier-nine", at: "start" },
  { id: "optional-rival-rewrite", at: "start" },
  { id: "client-viaduct-filled", at: "end" },
  { id: "client-marked-goon", at: 3 },
  { id: "client-marked-goon", at: "end" },
  { id: "client-marked-goon", at: "end", order: [1, 3, 2] },
  { id: "client-peacoat", at: "end" },
  { id: "the-fence", at: 1 },
  { id: "a-full-board", at: "start" },
  { id: "scry-and-the-window", at: 1 },
  { id: "rest-and-walk-the-beat", at: 1 },
  { id: "run-lost", at: "start" },
  { id: "junk-and-targets", at: "start" },
  { id: "passed-by-fighting", at: "start" },
  { id: "on-fill-and-swap", at: "start" },
];
for (const x of EXAMPLES) add(`ex/${x.id}@${x.at}${x.order === undefined ? "" : `@${x.order.join("")}`}`, noir, exampleState(noir, x.id, x.at, x.order), { turnStart: x.at === "start", waveIn: false });

/** Plays from `state` with the e2e player until `stop` says so, recording each state `keep` names. */
function play(prefix: string, game: Game, start: GameState, player: Player, keep: (o: Observation, moment: { turnStart: boolean; waveIn: boolean }) => boolean, stop: (o: Observation) => boolean): void {
  let state = start;
  let moment = { turnStart: true, waveIn: false };
  for (let n = 0; n < 4000; n++) {
    const o = observe(game, state);
    if (keep(o, moment)) add(`${prefix}/${String(n).padStart(4, "0")}`, game, state, moment);
    if (stop(o)) return;
    const { action } = player.next(state, o);
    const r = step(game, state, action as Action);
    if (!r.ok) throw new Error(`${prefix}: step ${n} refused`);
    state = r.state;
    moment = { turnStart: action.t === "endTurn" || (o.screen.view !== "encounter" && observe(game, state).screen.view === "encounter"), waveIn: holds(r.events, "waveIn") };
  }
  throw new Error(`${prefix}: did not stop`);
}

// Three encounters played to their end, every state between actions (words.spec's played encounters).
for (const id of ["v2-first-turn", "v2-cellar-open", "v2-sal"] as const) {
  const game = referenceGame(id);
  play(`play/${id}`, game, referenceState(id), new Player(game, GREEDY), (o) => o.screen.view === "encounter", (o) => o.screen.view !== "encounter");
}

// Two whole runs: every screen between fights and every turn's start.
const PLAN: Plan = { offDuty: ["fence", "rest", "study", "fence"] };
for (const want of ["won", "lost"] as const) {
  const runSeed = findSeed("regular", PLAN, (r) => r.result === want && (want === "lost" || (r.views.has("fence") && r.views.has("study"))));
  const state = newRun(noir, { seed: seed(runSeed), difficulty: "regular", coldOpen: COLD_OPEN as GameState["run"]["coldOpen"] });
  play(`run-${want}`, noir, state, new Player(noir, PLAN), (o, m) => o.screen.view !== "encounter" || m.turnStart, (o) => o.screen.view === "over");
}

mkdirSync(dirname(FIXTURE_FRAMES), { recursive: true });
writeFileSync(FIXTURE_FRAMES, frames.map((f) => JSON.stringify(f)).join("\n") + "\n");
console.log(`${frames.length} frames to ${FIXTURE_FRAMES}`);
