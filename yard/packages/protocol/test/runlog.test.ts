// The run log (BRIEF 5.13): any random run's log replays to the same final state; a log another build wrote is refused
// with the reason and the build that would replay it; undos, look-ups and chunks keep the log the run as it stands.

import { describe, expect, it } from "vitest";
import fc from "fast-check";
import type { GameState, LegalAction } from "@yard/core";
import { gameForRun, legalActions, newRun, parseSpendPayload, seed, step, withTuning } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { RecorderStart, RunLog, RunLogAction, RunLogLine, TallyState } from "../src/index.ts";
import {
  LOOK_CAP,
  RunRecorder,
  assembleLog,
  linesOf,
  linesToAppend,
  parseChunk,
  parseRunLog,
  readRunLog,
  refusalText,
  replayRunLog,
  runLogFromActions,
  runLogText,
  startTally,
  stateHash,
  tallyStep,
  tallySummary,
} from "../src/index.ts";
import type { Rand } from "./truth/helpers.ts";
import { rand, randomAction } from "./truth/helpers.ts";

const COMMIT = "abc1234";

/** `hp`: a start HP override, as a sim's setup may carry, so the replay reads the setup's overrides. */
function startOf(runSeed: number, difficulty: "regular" | "hard", hp?: number): { readonly state: GameState; readonly init: RecorderStart } {
  const state = newRun(noir, { seed: seed(runSeed), difficulty, ...(hp === undefined ? {} : { hp }) });
  const init: RecorderStart = {
    runId: `run-${runSeed}-${difficulty}`,
    playerId: "player-test-0001",
    who: { kind: "bot", name: "random" },
    commit: COMMIT,
    startedAt: "2026-12-06T00:00:00.000Z",
    setup: { seed: runSeed, difficulty, coldOpen: state.run.coldOpen, ...(hp === undefined ? {} : { hp }) },
  };
  return { state, init };
}

/**
 * The random policy, leaning on plays: in a fight mostly a random play, else the end of turn with the most spent;
 * elsewhere any action. It lives to a later day than uniform choice (which dies on day 1 or 2) and reaches rewards,
 * the board and days off.
 */
function lean(r: Rand, legal: readonly LegalAction[]): LegalAction {
  const plays = legal.filter((l) => l.action.t === "play");
  if (plays.length > 0 && r.chance(0.85)) return plays[r.below(plays.length)]!;
  const ends = legal.filter((l) => l.action.t === "endTurn");
  const size = (l: LegalAction) => (l.action.t === "endTurn" ? parseSpendPayload(l.action.payload)!.spend.length : 0);
  if (ends.length > 0 && r.chance(0.9)) {
    const max = Math.max(...ends.map(size));
    const top = ends.filter((e) => size(e) === max);
    return top[r.below(top.length)]!;
  }
  return randomAction(r, legal);
}

type Played = { readonly rec: RunRecorder; readonly state: GameState; readonly chunks: RunLogLine[][]; readonly kept: string[] };

/**
 * A run played by the random policy for up to `cap` actions, with plays held undoable at random and some taken back,
 * look-ups between, and chunks taken at random moments. `kept` is the keys still standing, in order.
 */
function playRandom(runSeed: number, actSeed: number, cap: number, difficulty: "regular" | "hard", hp?: number): Played {
  const r = rand(actSeed);
  let clock = 1_000;
  const { state: start, init } = startOf(runSeed, difficulty, hp);
  const rec = RunRecorder.start(noir, init, start, () => clock);
  let state = start;
  const undo: { state: GameState; kept: number }[] = [];
  const kept: string[] = [];
  const chunks: RunLogLine[][] = [];
  for (let i = 0; i < cap && state.screen.screen !== "over"; i++) {
    clock += 1 + r.below(5000);
    if (r.chance(0.2)) rec.look(["pile:draw", "drawer:deck", "peek:c3", "wiki"][r.below(4)]!);
    const a = lean(r, legalActions(noir, state));
    const res = step(noir, state, a.action);
    if (!res.ok) throw new Error(`rejected ${a.key}`);
    const undoable = a.action.t === "play" && r.chance(0.6);
    if (undoable) undo.push({ state, kept: kept.length });
    else undo.length = 0;
    rec.commit(a.key, a.action, res.events, res.state, undoable);
    state = res.state;
    kept.push(a.key);
    if (undo.length > 0 && r.chance(0.4)) {
      const f = undo.pop()!;
      state = f.state;
      kept.length = f.kept;
      rec.undo();
    }
    if (r.chance(0.05)) {
      const c = rec.takeChunk();
      if (c !== null) chunks.push([...c.lines]);
    }
  }
  rec.finish(state, "2026-12-06T01:00:00.000Z");
  const c = rec.takeChunk();
  if (c !== null) chunks.push([...c.lines]);
  return { rec, state, chunks, kept };
}

/** The first random run of at least `n` standing actions: the random policy loses most runs within a few dozen. */
function longRun(n: number): Played {
  for (let i = 1; i < 400; i++) {
    const p = playRandom(i, i * 7 + 1, 2000, "regular");
    if (p.kept.length >= n) return p;
  }
  throw new Error(`no random run of ${n} actions in 400 seeds`);
}

function replayTally(log: RunLog): { final: GameState; tally: TallyState } {
  let tally: TallyState | null = null;
  const r = replayRunLog(noir, log, {
    commit: COMMIT,
    onStart: (s) => void (tally = startTally(noir, s)),
    onStep: (s) => void (tally = tallyStep(noir, tally!, s.action, s.events, s.after)),
  });
  if (!r.ok) throw new Error(refusalText(r.refusal));
  return { final: r.state, tally: tally! };
}

describe("a run log replays to the run it records", () => {
  it("any random run, with undos, look-ups and chunks, replays to the same final state and summary", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 0xffffff }), fc.integer({ min: 1, max: 0xffffff }), fc.boolean(), fc.boolean(), (runSeed, actSeed, hard, tough) => {
        const p = playRandom(runSeed, actSeed, 700, hard ? "hard" : "regular", tough ? 5000 : undefined);
        const log = parseRunLog(runLogText(assembleLog(p.rec.allLines())));
        expect(log.actions.map((a) => a.key)).toEqual(p.kept);
        const { final, tally } = replayTally(log);
        expect(stateHash(final)).toBe(stateHash(p.state));
        expect(log.footer?.hash).toBe(stateHash(p.state));
        expect(tallySummary(tally, final)).toEqual(log.footer?.summary);
        // The chunks, each sent twice and in any order a server might append them, assemble to the same log.
        let held: RunLogLine[] = [];
        for (const c of [...p.chunks, ...p.chunks.slice().reverse()]) held = [...held, ...linesToAppend(held, c)];
        expect(linesOf(assembleLog(held))).toEqual(linesOf(log));
      }),
      { numRuns: 12, seed: 5_130_206 },
    );
  });

  it("a whole run read back from JSON (a save's round trip) keeps its hashes", () => {
    const p = longRun(60);
    const json = JSON.parse(JSON.stringify(p.rec.snapshot()));
    const again = RunRecorder.resume(noir, json);
    expect(again.allLines()).toEqual(p.rec.allLines());
    expect(replayRunLog(noir, assembleLog(again.allLines())).ok).toBe(true);
  });

  it("a hash rides on every 50th action and times on every action", () => {
    const p = longRun(100);
    const log = assembleLog(p.rec.allLines());
    expect(log.actions.length).toBeGreaterThanOrEqual(50);
    for (const a of log.actions) {
      expect(a.hash !== undefined).toBe(a.n % 50 === 0);
      expect(a.ms).toBeGreaterThan(0);
    }
  });

  it("an undo's key and the look-ups before it ride on the next action, in the order taken back", () => {
    const { state: start, init } = startOf(11, "regular");
    let clock = 0;
    const rec = RunRecorder.start(noir, init, start, () => clock);
    const plays = legalActions(noir, start).filter((l) => l.action.t === "play");
    expect(plays.length).toBeGreaterThanOrEqual(2);
    const [a, b] = plays as [(typeof plays)[0], (typeof plays)[0]];
    const ra = step(noir, start, a.action);
    if (!ra.ok) throw new Error("rejected");
    rec.look("peek:c1");
    clock = 100;
    rec.commit(a.key, a.action, ra.events, ra.state, true);
    const bAfterA = legalActions(noir, ra.state).find((l) => l.key === b.key);
    if (bAfterA !== undefined) {
      const rb = step(noir, ra.state, bAfterA.action);
      if (!rb.ok) throw new Error("rejected");
      clock = 250;
      rec.commit(b.key, bAfterA.action, rb.events, rb.state, true);
      rec.look("pile:discard");
      rec.undo();
    }
    rec.undo();
    // Nothing settled is sent while an undo could take it back.
    expect(rec.takeChunk()?.lines.map((l) => l.t)).toEqual(["head"]);
    const end = legalActions(noir, start).find((l) => l.action.t === "endTurn")!;
    const re = step(noir, start, end.action);
    if (!re.ok) throw new Error("rejected");
    clock = 400;
    rec.commit(end.key, end.action, re.events, re.state, false);
    const line = rec.takeChunk()!.lines[0]!;
    expect(line).toMatchObject({ t: "act", n: 1, key: end.key, ms: 400, undo: bAfterA === undefined ? [a.key] : [b.key, a.key], look: bAfterA === undefined ? ["peek:c1"] : ["peek:c1", "pile:discard"] });
  });

  it("look-ups between two actions are capped, the rest counted as one \"more\"", () => {
    const { state: start, init } = startOf(12, "regular");
    const rec = RunRecorder.start(noir, init, start);
    for (let i = 0; i < 200; i++) rec.look(`tip:${i}`);
    const end = legalActions(noir, start).find((l) => l.action.t === "endTurn")!;
    const r = step(noir, start, end.action);
    if (!r.ok) throw new Error("rejected");
    rec.commit(end.key, end.action, r.events, r.state, false);
    const look = (rec.allLines()[1] as RunLogAction).look ?? [];
    expect(look).toHaveLength(LOOK_CAP + 1);
    expect(look.at(-1)).toBe("more");
  });

  it("a log built from the kept keys is the recorder's, less its times, undos and look-ups", () => {
    const p = playRandom(31, 4, 300, "hard", 5000);
    const { init } = startOf(31, "hard", 5000);
    const built = runLogFromActions(noir, init, "live", p.kept.map((key) => ({ key })), { abandoned: true, endedAt: "2026-12-06T01:00:00.000Z" });
    if (!built.ok) throw new Error(built.reason);
    const strip = (l: RunLogLine) => {
      if (l.t !== "act") return l.t === "end" ? { ...l, ms: undefined, look: undefined, undo: undefined } : l;
      const { ms, look, undo, ...rest } = l;
      return rest;
    };
    expect(linesOf(built.log).map(strip)).toEqual(p.rec.allLines().map(strip));
  });
});

describe("a log this build cannot rebuild is refused with the reason and the build that would", () => {
  const p = longRun(60);
  const log = assembleLog(p.rec.allLines());

  it("another build's content: refused before the first action, naming its commit", () => {
    const other = withTuning(noir, { draw: 6 });
    const r = replayRunLog(other, log, { commit: "def5678" });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.refusal.at).toBeNull();
    expect(r.refusal.reason).toContain("content hash");
    expect(refusalText(r.refusal)).toContain(`Replay it with commit ${COMMIT}`);
    expect(refusalText(r.refusal)).toContain("def5678");
  });

  it("another schema, another game", () => {
    const schema = replayRunLog(noir, { ...log, header: { ...log.header, build: { ...log.header.build, schema: 3 } } });
    expect(schema.ok === false && schema.refusal.reason).toContain("schema is 3");
    const game = replayRunLog(noir, { ...log, header: { ...log.header, game: "pulp" } });
    expect(game.ok === false && game.refusal.reason).toContain("a run of pulp");
  });

  it("an engine that plays the same content differently: refused at the hash that differs", () => {
    const at = log.actions.find((a) => a.hash !== undefined)!;
    const tampered: RunLog = { ...log, actions: log.actions.map((a) => (a.n === at.n ? { ...a, hash: "0000000000000000" } : a)) };
    const r = replayRunLog(noir, tampered);
    expect(r.ok === false && r.refusal.at).toBe(at.n);
    const start = replayRunLog(noir, { ...log, header: { ...log.header, start: "0000000000000000" } });
    expect(start.ok === false && start.refusal.reason).toContain("starts the run in another state");
    const end = replayRunLog(noir, { ...log, footer: { ...log.footer!, hash: "0000000000000000" } });
    expect(end.ok === false && end.refusal.reason).toContain("final state differs");
  });

  it("an action this build does not take there: refused at it", () => {
    const bad: RunLog = { ...log, actions: log.actions.map((a) => (a.n === 3 ? { ...a, key: "takeRelic:nothing" } : a)) };
    const r = replayRunLog(noir, bad);
    expect(r.ok === false && r.refusal.at).toBe(3);
  });
});

describe("chunks as a server takes them", () => {
  it("a chunk is checked: its run id, its lines, a header for another run", () => {
    expect(parseChunk("not json")).toBe("the body is not JSON");
    expect(parseChunk(JSON.stringify({ runId: "../etc", chunk: 0, lines: [] }))).toContain("runId");
    const p = playRandom(3, 3, 40, "regular");
    const lines = p.rec.allLines();
    const ok = parseChunk(JSON.stringify({ runId: p.rec.header.runId, chunk: 0, lines }));
    expect(typeof ok === "string" ? ok : ok.lines.length).toBe(lines.length);
    expect(parseChunk(JSON.stringify({ runId: "another-run-0001", chunk: 0, lines }))).toContain("names run");
  });

  it("a lost chunk shows as a missing action, never as a shorter run", () => {
    const p = longRun(20);
    const lines = p.rec.allLines().filter((l) => !(l.t === "act" && l.n === 7));
    expect(() => assembleLog(lines)).toThrow(/action 7 is missing/);
  });
});

// Regression (ux look, 2026-12-06, defect 4): one torn line or one lost chunk made the reader refuse the whole run.
describe("a log that is not whole is read as far as it goes", () => {
  const p = longRun(30);
  const text = runLogText(assembleLog(p.rec.allLines()));
  const rows = text.trimEnd().split("\n");

  it("a torn line is skipped and named; the rest reads and replays", () => {
    // The footer torn mid-write: every action is held, the end is not.
    const torn = [...rows.slice(0, -1), rows.at(-1)!.slice(0, 40)].join("\n");
    const r = readRunLog(torn);
    expect(r.problems).toEqual([`line ${rows.length} is not JSON (a write cut short): skipped`]);
    expect(r.log.actions).toHaveLength(rows.length - 2);
    expect(r.log.footer).toBeNull();
    expect(replayRunLog(noir, r.log).ok).toBe(true);
    expect(() => parseRunLog(torn)).toThrow(/not JSON/);
  });

  it("a lost chunk cuts the log before it, the footer with it, and says so", () => {
    const lost = rows.filter((_, i) => i < 10 || i > 14).join("\n");
    const r = readRunLog(lost);
    expect(r.log.actions.map((a) => a.n)).toEqual(Array.from({ length: 9 }, (_, i) => i + 1));
    expect(r.log.footer).toBeNull();
    expect(r.problems.join(" ")).toMatch(/action 10 is missing .* read to action 9/);
    expect(replayRunLog(noir, r.log).ok).toBe(true);
  });

  it("lines in any order read whole, the header anywhere", () => {
    const r = readRunLog([...rows].reverse().join("\n"));
    expect(r.problems).toEqual([]);
    expect(runLogText(r.log)).toBe(text);
  });

  it("with no header there is nothing to replay, and the reason says the start never arrived", () => {
    expect(() => readRunLog(rows.slice(1).join("\n"))).toThrow(/no header line, though it holds \d+ actions: its first chunk never arrived/);
  });
});

// Regression (ux look, 2026-12-06, defect 6): an action's time held the animation before it.
describe("the replay's wait rides beside each action's time", () => {
  it("ready() keeps how long the replay ran; an undo puts back the wait of the action before", () => {
    let clock = 0;
    const { state: start, init } = startOf(5, "regular");
    const rec = RunRecorder.start(noir, init, start, () => clock);
    const step1 = (undoable: boolean) => {
      const l = rec.allLines();
      const state = l.length === 1 ? start : stateAfter(l);
      const a = legalActions(noir, state).find((x) => x.action.t === "play") ?? legalActions(noir, state)[0]!;
      const r = step(noir, state, a.action);
      if (!r.ok) throw new Error("rejected");
      rec.commit(a.key, a.action, r.events, r.state, undoable);
    };
    const stateAfter = (l: readonly RunLogLine[]) => {
      let st = start;
      for (const x of l) {
        if (x.t !== "act") continue;
        const a = legalActions(noir, st).find((y) => y.key === x.key)!;
        const r = step(noir, st, a.action);
        if (!r.ok) throw new Error("rejected");
        st = r.state;
      }
      return st;
    };
    clock = 1000;
    step1(false);
    clock = 1600;
    rec.ready();
    clock = 1700;
    rec.ready();
    clock = 2600;
    step1(true);
    let acts = rec.allLines().filter((l): l is RunLogAction => l.t === "act");
    expect(acts[1]).toMatchObject({ ms: 1600, wait: 600 });
    clock = 3000;
    rec.undo();
    clock = 4000;
    step1(false);
    acts = rec.allLines().filter((l): l is RunLogAction => l.t === "act");
    expect(acts).toHaveLength(2);
    expect(acts[1]).toMatchObject({ ms: 3000, wait: 600 });
  });
});

describe("the text game writes the same format", () => {
  it("pnpm play --runlog: each command a line, quitting before the end writes it abandoned, and it replays", async () => {
    const { execFileSync } = await import("node:child_process");
    const { mkdtempSync, readFileSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const { join } = await import("node:path");
    const file = join(mkdtempSync(join(tmpdir(), "yard-play-runlog-")), "run.jsonl");
    const bin = new URL("../bin/play.ts", import.meta.url).pathname;
    execFileSync("node", [bin, "--seed", "3", "--runlog", file, "--who", "tester"], { input: "1\n1\n1\nquit\n", encoding: "utf8" });
    const log = parseRunLog(readFileSync(file, "utf8"));
    expect(log.header.who).toEqual({ kind: "model", name: "tester" });
    expect(log.actions).toHaveLength(3);
    expect(log.footer?.summary.result).toBe("abandoned");
    expect(replayRunLog(noir, log).ok).toBe(true);
  });
});

// The join of the retune (2026-12-07): a run under a named tuning (BRIEF 5.11) keeps it in its log's setup, so a
// replay plays that tuning's game. Before, the setup had no tuning: an extra-loose run's log replayed on loose and was
// refused at its content hash, and a log built from a session's keys replayed the run on loose.
describe("a run under a named tuning", () => {
  it("the text game's log names the tuning and replays on it; without the name it is refused", async () => {
    const { execFileSync } = await import("node:child_process");
    const { mkdtempSync, readFileSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const { join } = await import("node:path");
    const file = join(mkdtempSync(join(tmpdir(), "yard-play-tuned-")), "run.jsonl");
    const bin = new URL("../bin/play.ts", import.meta.url).pathname;
    execFileSync("node", [bin, "--seed", "3", "--tuning", "extra-loose", "--runlog", file], { input: "1\n1\nquit\n", encoding: "utf8" });
    const log = parseRunLog(readFileSync(file, "utf8"));
    expect(log.header.setup.tuning).toBe("extra-loose");
    expect(replayRunLog(noir, log).ok).toBe(true);
    const { tuning: _, ...untuned } = log.header.setup;
    const r = replayRunLog(noir, { ...log, header: { ...log.header, setup: untuned } });
    expect(r.ok ? "" : r.refusal.reason).toMatch(/content hash/);
  });

  it("a log built from the keys plays the setup's tuning", () => {
    const state = newRun(noir, { seed: seed(5), difficulty: "regular", tuning: "extra-loose" });
    const game = gameForRun(noir, state.run);
    const keys = [legalActions(game, state)[0]!.key];
    const init: RecorderStart = { runId: "run-tuned-5", playerId: "player-test-0001", who: { kind: "bot", name: "random" }, commit: COMMIT, startedAt: null, setup: { seed: 5, difficulty: "regular", coldOpen: state.run.coldOpen, tuning: "extra-loose" } };
    const built = runLogFromActions(noir, init, "live", keys.map((key) => ({ key })));
    expect(built.ok && built.log.header.build.contentHash).toBe(state.contentHash);
    expect(built.ok && replayRunLog(noir, built.log).ok).toBe(true);
  });
});
