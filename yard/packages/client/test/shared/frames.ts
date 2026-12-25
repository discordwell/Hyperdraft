// The states the client's unit tests read (loops-verify gap 1, screen fix 5, 2026-12-05): states of real play, each
// loaded through the client's own Session. Where the gameplay loop has recorded its frame file (`pnpm game:frames`,
// `loops/frames.jsonl`, which no checkout holds), they are that file's; else they are played here once for this
// content by the quick player, a stretch from each act's start and the last blow of a won run, and kept in the
// machine's temporary folder for the other test files. The first test to ask after a case has changed plays them, which
// takes a minute or two: a test that reads them has no time limit of its own under the config's.

import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { GameState, Observation } from "@yard/core";
import { contentHash, legalAction, legalActions, newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { BOT_DEFAULTS, SearchBot, frameTags, publicModel } from "@yard/sim";
import type { Frame } from "../../gfx/frames.ts";
import { GAME_FRAMES, readFrames } from "../../gfx/frames.ts";
import { endingState, saveSession, seamState } from "../../src/shared/hooks/fixtures.ts";
import type { Session } from "../../src/shared/session/session.ts";

const STILL = { turnStart: false, waveIn: false, rested: false, actCard: null, meterDown: false };

/** One state in this many is kept, and every state of a screen seen less than `RARE` times so far. */
const EVERY = 7;
const RARE = 8;
/** A stretch is played no further than this many actions. */
const LONGEST = 900;

/** The quick player from `state` on: every so many states, to the end of the act, the run or the stretch. */
function* stretch(name: string, from: GameState, seen: Map<string, number>): Generator<Frame> {
  const bot = new SearchBot(noir, BOT_DEFAULTS, true);
  const act = from.run.act;
  let state = from;
  for (let at = 0; at < LONGEST && state.screen.screen !== "over"; at++) {
    const obs = observe(noir, state);
    const n = seen.get(obs.screen.view) ?? 0;
    if (at % EVERY === 0 || n < RARE) {
      seen.set(obs.screen.view, n + 1);
      yield { id: `${name}/${at}`, tags: frameTags(noir, obs, STILL), save: state };
    }
    const r = step(noir, state, legalAction(noir, state, bot.decide(obs, publicModel(noir, state)).key)!.action);
    if (!r.ok) throw new Error(`${name}/${at}: a legal action was refused`);
    state = r.state;
    if (state.run.act !== act) return;
  }
}

/** The run won: the last boss case one blow from its end, and the blow. */
function won(): Frame {
  const state = endingState(noir, 30);
  for (const l of legalActions(noir, state)) {
    const r = step(noir, state, l.action);
    if (r.ok && r.state.screen.screen === "over") return { id: "won", tags: frameTags(noir, observe(noir, r.state), STILL), save: r.state };
  }
  throw new Error("no blow wins the run from the ending's state");
}

function played(): Frame[] {
  const kept = join(tmpdir(), "yard-client-frames", `${contentHash(noir.content)}.jsonl`);
  if (existsSync(kept)) return readFileSync(kept, "utf8").trim().split("\n").map((l) => JSON.parse(l) as Frame);
  const seen = new Map<string, number>();
  const out = [
    ...[1, 2].flatMap((n) => [...stretch(`act1/${n}`, newRun(noir, { seed: seed(n), difficulty: n === 1 ? "regular" : "hard" }), seen)]),
    ...([2, 3] as const).flatMap((act) => [...stretch(`act${act}`, afterSeam(act), seen)]),
    won(),
  ];
  mkdirSync(join(tmpdir(), "yard-client-frames"), { recursive: true });
  writeFileSync(`${kept}.${process.pid}`, out.map((f) => JSON.stringify(f)).join("\n"));
  renameSync(`${kept}.${process.pid}`, kept);
  return out;
}

/** Act `act`'s first day, its boss before it answered by the first of each offer. */
function afterSeam(act: 2 | 3): GameState {
  let state = seamState(noir, act);
  while (state.run.act !== act) {
    const r = step(noir, state, legalActions(noir, state)[0]!.action);
    if (!r.ok) throw new Error(`the way into act ${act} was refused`);
    state = r.state;
  }
  return state;
}

let frames: readonly Frame[] | null = null;

/** Every state of real play there is to read. */
export function gameFrames(): readonly Frame[] {
  frames ??= existsSync(GAME_FRAMES) ? readFrames([GAME_FRAMES]) : played();
  return frames;
}

/** Each state as a Session, with its observation, where `want` takes it. */
export function* frameSessions(want: (o: Observation) => boolean = () => true): Generator<{ readonly frame: Frame; readonly session: Session; readonly obs: Observation }> {
  for (const frame of gameFrames()) {
    const session = saveSession(noir, structuredClone(frame.save));
    const obs = session.obs();
    if (want(obs)) yield { frame, session, obs };
  }
}
