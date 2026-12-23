// Frames from another build, made again in this one (src/runlog/convert-frames.ts; BUILD.md X2). The other build is
// planted: its saves hold Drunk where a refactor would move it and an older schema number, so they do not load here.
// Their records, written in the build that made them, convert into frames that load at this build's schema (core
// SCHEMA) and are the same moments; a record whose rules changed is refused.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Game, GameState, LegalAction } from "@yard/core";
import { legalActions, newRun, parseSpendPayload, SCHEMA, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Frame, FramePath, FrameRecord, SampledStart } from "../src/runlog/convert-frames.ts";
import { convertFrame, frameLoads, momentOf, parseRecords, pathOfLog, pathOfSave, recordFrame, recordsText, replayPath, startState } from "../src/runlog/convert-frames.ts";
import { runLogFromActions, stateHash } from "../src/index.ts";
import type { Rand } from "./truth/helpers.ts";
import { rand, randomAction } from "./truth/helpers.ts";

/** A play leaning on cards in a fight, so it reaches later days: as runlog.test.ts plays. */
function lean(r: Rand, legal: readonly LegalAction[]): LegalAction {
  const plays = legal.filter((l) => l.action.t === "play");
  if (plays.length > 0 && r.chance(0.85)) return plays[r.below(plays.length)]!;
  const ends = legal.filter((l) => l.action.t === "endTurn");
  if (ends.length > 0 && r.chance(0.9)) return ends.reduce((a, b) => (b.action.t === "endTurn" && a.action.t === "endTurn" && parseSpendPayload(b.action.payload)!.spend.length > parseSpendPayload(a.action.payload)!.spend.length ? b : a));
  return randomAction(r, legal);
}

/** Frames of one play from `start`, taken after each count of actions in `at`, each with the path that reaches it. */
function framesOf(game: Game, kind: string, start: Parameters<typeof startState>[1], at: readonly number[], playSeed: number, name = playSeed): { readonly frame: Frame; readonly path: FramePath }[] {
  const r = rand(playSeed);
  let state = startState(game, start);
  const keys: string[] = [];
  const out: { frame: Frame; path: FramePath }[] = [];
  for (let n = 0; n <= Math.max(...at); n++) {
    if (at.includes(n)) out.push({ frame: { id: `test/${kind}/${name}/${n}`, tags: [`at:${n}`], save: state }, path: { start, keys: [...keys] } });
    if (state.screen.screen === "over") break;
    const a = lean(r, legalActions(game, state));
    const res = step(game, state, a.action);
    if (!res.ok) throw new Error(`rejected ${a.key}`);
    keys.push(a.key);
    state = res.state;
  }
  // New content moves what a seed deals, and a play may end too soon: the next one is as good.
  return out.length === at.length ? out : framesOf(game, kind, start, at, playSeed + 1, name);
}

const runStart = (runSeed: number) => ({ kind: "run" as const, setup: { seed: runSeed, difficulty: "regular" as const, coldOpen: newRun(noir, { seed: seed(runSeed), difficulty: "regular" }).run.coldOpen } });
const fightStart: SampledStart = {
  seed: 7_300_005,
  difficulty: "hard",
  caseId: "wine_cellar",
  soured: false,
  deck: ["jab", "jab", "jab", "duck", "duck", "snoop", "rough_up", "shot_of_rye"].map((card) => ({ card, upgraded: false })),
  relics: [],
  flags: [],
  hp: 44,
  gold: 99,
  street: null,
};

const made = [...framesOf(noir, "run", runStart(1_063_010), [0, 9, 40, 90], 17), ...framesOf(noir, "encounter", { kind: "encounter", setup: fightStart }, [0, 6], 12)];

/** The planted other build: Drunk kept at `enc.mechanics.drunk.level`, and a schema number one older than this one's. */
function aged(s: GameState): GameState {
  const m = structuredClone(s) as unknown as { schema: number; screen: { screen: string; enc?: { player: { drunk?: number }; mechanics?: unknown } } };
  m.schema = SCHEMA - 1;
  if (m.screen.screen === "encounter" && m.screen.enc !== undefined) {
    m.screen.enc.mechanics = { drunk: { level: m.screen.enc.player.drunk } };
    delete m.screen.enc.player.drunk;
  }
  return m as unknown as GameState;
}

/** The record as the planted build wrote it: the same path and moment, its own schema and hash. */
function recordedThere(f: Frame, path: FramePath): FrameRecord {
  const here = recordFrame(noir, f, path);
  if (!here.ok) throw new Error(here.reason);
  const old = aged(f.save);
  return { ...here.record, was: { ...here.record.was, schema: old.schema, hash: stateHash(old) } };
}

describe("frames made again in this build", () => {
  it("the planted build's frames do not load here", () => {
    const fight = made.find((m) => m.frame.save.screen.screen === "encounter")!;
    expect(frameLoads(noir, { ...fight.frame, save: aged(fight.frame.save) })).toBe(`its save is schema ${SCHEMA - 1}, this build's is ${SCHEMA}`);
    for (const m of made) expect(frameLoads(noir, { ...m.frame, save: aged(m.frame.save) })).not.toBeNull();
  });

  // The integrator's plant (wave 3b): with the content-hash line taken out, every test here stayed green.
  it("a frame saved on other content, at this schema, does not load here", () => {
    const fight = made.find((m) => m.frame.save.screen.screen === "encounter")!;
    const other = { ...fight.frame.save, contentHash: "another-content" } as GameState;
    expect(frameLoads(noir, { ...fight.frame, save: other })).toMatch(/^its save's content hash is another-content, this build's is /);
  });

  it("their records convert into frames that load at this build's schema, each the same moment", () => {
    for (const m of made) {
      const c = convertFrame(noir, recordedThere(m.frame, m.path));
      if (!c.ok) throw new Error(`${c.id}: ${c.reason}`);
      expect(c.frame.save.schema).toBe(SCHEMA);
      expect(frameLoads(noir, c.frame)).toBeNull();
      expect(stateHash(c.frame.save)).toBe(stateHash(m.frame.save));
      expect(c.frame.id).toBe(m.frame.id);
      expect(c.frame.tags).toEqual(m.frame.tags);
    }
  });

  it("a record survives its file: JSON lines out and back", () => {
    const records = made.map((m) => recordedThere(m.frame, m.path));
    expect(parseRecords(recordsText(records))).toEqual(records);
    expect(() => parseRecords('{"id":"x"}\n')).toThrow(/not a frame record/);
  });

  it("is refused when the rules changed between the builds", () => {
    // Rule 13 in the build that converts: a turn starts with one more energy.
    const changed: Game = { ...noir, content: { ...noir.content, economy: { ...noir.content.economy, energy: noir.content.economy.energy + 1 } } };
    const fight = made.find((m) => m.frame.id === "test/encounter/12/6")!;
    const c = convertFrame(changed, recordedThere(fight.frame, fight.path));
    expect(c.ok).toBe(false);
    if (!c.ok) expect(c.reason).toMatch(/not legal there|another moment/);
  });

  it("records only a path that reaches its frame's save exactly", () => {
    const m = made.find((x) => x.frame.id === "test/run/17/40")!;
    expect(recordFrame(noir, m.frame, m.path).ok).toBe(true);
    const short = recordFrame(noir, m.frame, { ...m.path, keys: m.path.keys.slice(0, -1) });
    expect(short).toMatchObject({ ok: false, at: 39, reason: expect.stringMatching(/does not end in its save/) });
    const wrong = recordFrame(noir, m.frame, { ...m.path, keys: [...m.path.keys.slice(0, 5), "takeRelic:nothing", ...m.path.keys.slice(6)] });
    expect(wrong).toMatchObject({ ok: false, at: 6, reason: "takeRelic:nothing is not legal there" });
  });

  it("the moment leaves out the state's shape and keeps what the player meets", () => {
    const fight = made.find((m) => m.frame.id === "test/encounter/12/6")!;
    const s = fight.frame.save;
    expect(momentOf(noir, structuredClone(s))).toBe(momentOf(noir, s));
    if (s.screen.screen !== "encounter") throw new Error("not a fight");
    const hurt = structuredClone(s);
    if (hurt.screen.screen === "encounter") hurt.screen.enc.enemies[0]!.hp -= 1;
    expect(momentOf(noir, hurt)).not.toBe(momentOf(noir, s));
  });

  it("a client save's journal and a run log's actions are paths too", () => {
    const m = made.find((x) => x.frame.id === "test/run/17/90")!;
    const fromSave = replayPath(noir, pathOfSave({ state: m.frame.save, journal: m.path.keys.map((key) => ({ key })) }));
    expect(fromSave.ok && stateHash(fromSave.state)).toBe(stateHash(m.frame.save));
    const setup = runStart(1_063_010).setup;
    const built = runLogFromActions(noir, { runId: "run-x2", playerId: "player-test-0001", who: { kind: "bot", name: "random" }, commit: null, startedAt: null, setup }, "live", m.path.keys.map((key) => ({ key })));
    if (!built.ok) throw new Error(built.reason);
    const fromLog = replayPath(noir, pathOfLog(built.log, 40));
    const at40 = made.find((x) => x.frame.id === "test/run/17/40")!;
    expect(fromLog.ok && stateHash(fromLog.state)).toBe(stateHash(at40.frame.save));
  });

  it("names no schema number: the version is core's", () => {
    const src = readFileSync(new URL("../src/runlog/convert-frames.ts", import.meta.url), "utf8").split("\n").filter((l) => !l.trimStart().startsWith("//"));
    expect(src.filter((l) => /schema\W+\d|SCHEMA\s*[-+=]|\b1[12]\b/.test(l))).toEqual([]);
  });
});
