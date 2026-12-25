// The session driver, through the same store and batch functions the CLI
// calls: a whole run played with the greedy bot's choices replays to the
// live state, a rejected command changes nothing, and replay fails loudly on
// a tampered log.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { observe, withNamedTuning } from "@yard/core";
import type { ActionKey, Game, GameState, NamedTuning } from "@yard/core";
import { noir } from "@yard/content-noir";
import { cardTextKey } from "@yard/protocol";
import { rand } from "@yard/sim";
import { FILES, ReplayError, applyBatch, createStore, load, newSession, readLog, readMeta, readRejections, record, recordRejection, replay, replayKeys, sessionScreen, summarize, turnRecord, where } from "../src/index.ts";
import { greedyCommand, quietPlay, seedCrossingScreens } from "./helpers.ts";
import { testDir } from "../../tmp/src/test.ts";

/** What `act` does for one call: load, apply, record. */
function act(dir: string, commands: readonly string[]) {
  const loaded = load(noir, dir);
  const batch = applyBatch(noir, loaded.state, commands, loaded.lines.length + 1);
  record(dir, batch.lines, batch.state);
  if (batch.stop?.stop === "rejected") recordRejection(dir, { afterLine: loaded.lines.length + batch.lines.length, command: batch.stop.command, reason: batch.stop.reason, at: where(batch.state) });
  return batch;
}

function start(seedN: number): { dir: string; state: GameState } {
  const dir = testDir("yard-session-");
  const { meta, state } = newSession(noir, "noir", seedN, "regular");
  createStore(dir, meta, state);
  return { dir, state };
}

const current = (dir: string) => load(noir, dir).state;

describe("session driver", () => {
  // Promise: a record read back is the run that was played (2026-12-03).
  it("plays a whole run with the greedy bot's choices, and the replay equals the live state", () => {
    const runSeed = seedCrossingScreens(3);
    const { dir } = start(runSeed);
    const r = rand(runSeed);
    let live = current(dir);
    let steps = 0;
    while (live.screen.screen !== "over") {
      const batch = act(dir, [greedyCommand(live, r)]);
      expect(batch.stop).toBeNull();
      expect(batch.lines).toHaveLength(1);
      live = batch.state;
      steps++;
      if (steps > 20_000) throw new Error("the greedy run did not end");
    }
    const lines = readLog(dir);
    expect(lines).toHaveLength(steps);
    expect(lines.map((l) => l.line)).toEqual(lines.map((_, i) => i + 1));
    expect(new Set(lines.map((l) => l.at.screen)).size).toBeGreaterThanOrEqual(2);
    const replayed = replay(noir, readMeta(dir), lines);
    expect(replayed).toEqual(live);
    expect(JSON.parse(readFileSync(join(dir, FILES.state), "utf8"))).toEqual(live);
    const summary = summarize(noir, readMeta(dir), lines, 0);
    expect(summary.result).toBe(live.screen.result);
    expect(summary.encounters.length).toBeGreaterThan(0);
    expect(summary.encounters.every((e) => e.result !== "in progress" && e.turns > 0)).toBe(true);
  });

  // Promise: a command the game refuses changes nothing (2026-12-03).
  it("a rejected command changes nothing: not the state, not the log", () => {
    const { dir, state } = start(3);
    act(dir, [quietPlay(state).name]);
    const stateBefore = readFileSync(join(dir, FILES.state), "utf8");
    const logBefore = readFileSync(join(dir, FILES.log), "utf8");
    const batch = act(dir, ["play Nothing #99"]);
    expect(batch.stop).toMatchObject({ stop: "rejected", index: 0, command: "play Nothing #99" });
    expect(batch.lines).toHaveLength(0);
    expect(readFileSync(join(dir, FILES.state), "utf8")).toBe(stateBefore);
    expect(readFileSync(join(dir, FILES.log), "utf8")).toBe(logBefore);
    expect(readRejections(dir)).toEqual([expect.objectContaining({ afterLine: 1, command: "play Nothing #99" })]);
  });

  it("applies a batch up to the rejected command and nothing after it", () => {
    const { dir, state } = start(3);
    const first = quietPlay(state).name;
    const batch = act(dir, [first, "play Nothing #99", "end turn"]);
    expect(batch.lines.map((l) => l.action)).toEqual([first]);
    expect(batch.stop).toMatchObject({ stop: "rejected", index: 1 });
    expect(batch.notApplied).toEqual(["end turn"]);
    expect(current(dir)).toEqual(applyBatch(noir, state, [first], 1).state);
  });

  it("refuses a number after the first command of a batch, since the screen it named has changed", () => {
    const { dir, state } = start(3);
    const batch = act(dir, [String(quietPlay(state).number), "1"]);
    expect(batch.lines).toHaveLength(1);
    expect(batch.stop).toMatchObject({ stop: "rejected", index: 1, command: "1" });
  });

  // Promise: a player decides on what it has seen: what it wrote for an older hand is not played on a new one (2026-12-03).
  it("stops a batch when the turn ends, before commands written for the old hand", () => {
    const { dir, state } = start(3);
    const later = quietPlay(state).name;
    const batch = act(dir, ["end turn", later]);
    expect(batch.lines).toHaveLength(1);
    expect(batch.stop).toEqual({ stop: "interrupted", index: 0, reason: "your turn ended" });
    expect(batch.notApplied).toEqual([later]);
  });

  // Promise: a run stopped between its two files goes on where it was (2026-12-03).
  it("rebuilds a state.json that fell behind its log", () => {
    const { dir, state } = start(3);
    act(dir, [quietPlay(state).name]);
    act(dir, ["end turn"]);
    const live = current(dir);
    writeFileSync(join(dir, FILES.state), JSON.stringify(state));
    const loaded = load(noir, dir);
    expect(loaded.rebuilt).not.toBeNull();
    expect(loaded.state).toEqual(live);
  });

  // Promise: a record that is not the run is refused, naming the line (2026-12-03).
  it("replay fails loudly, naming the line, when the log does not match", () => {
    const { dir, state } = start(3);
    act(dir, [quietPlay(state).name]);
    act(dir, ["end turn"]);
    act(dir, ["end turn"]);
    const lines = readLog(dir);
    const tampered = lines.map((l) => (l.line === 2 ? { ...l, after: "0000000000000000" } : l));
    expect(() => replay(noir, readMeta(dir), tampered)).toThrow(ReplayError);
    expect(() => replay(noir, readMeta(dir), tampered)).toThrow(/line 2/);
    const swapped = lines.map((l) => (l.line === 3 ? { ...l, key: "play:99" as ActionKey } : l));
    expect(() => replay(noir, readMeta(dir), swapped)).toThrow(/line 3/);
  });

  // Tier 2 pilot 1: the logs had to be read against a tree whose content had changed, which the hash-checked replay refuses.
  // Bug 2026-12-03: a record of an older build could not be read at all.
  it("a replay by keys alone applies every line it can, names the first line where the run stands elsewhere, and stops at a key that is not legal", () => {
    const { dir, state } = start(3);
    act(dir, [quietPlay(state).name]);
    act(dir, ["end turn"]);
    act(dir, ["end turn"]);
    const lines = readLog(dir);
    const clean = replayKeys(noir, readMeta(dir), lines);
    expect([clean.replayed, clean.stop, clean.drift]).toEqual([3, null, null]);
    expect(clean.state).toEqual(current(dir));
    // Hashes are not read: a log from changed content still replays.
    const hashless = lines.map((l) => ({ ...l, before: "0000000000000000", after: "0000000000000000" }));
    expect(replayKeys(noir, { ...readMeta(dir), contentHash: "elsewhere" }, hashless).replayed).toBe(3);
    // The position logged before line 2 is not where the rebuilt run stands.
    const moved = lines.map((l) => (l.line === 2 ? { ...l, at: { ...l.at, hp: l.at.hp - 1 } } : l));
    expect(replayKeys(noir, readMeta(dir), moved).drift?.line).toBe(2);
    const swapped = lines.map((l) => (l.line === 3 ? { ...l, key: "play:99" as ActionKey } : l));
    const stopped = replayKeys(noir, readMeta(dir), swapped);
    expect(stopped.replayed).toBe(2);
    expect(stopped.stop).toMatch(/^line 3: .* is not a legal action in the rebuilt state$/);
  });

  it("the brief screen leaves out card text already shown this encounter, and only that", () => {
    const { dir, state } = start(3);
    const first = sessionScreen(noir, state, 0, true, { encounter: null, texts: [] });
    const after = act(dir, [quietPlay(state).name]).state;
    const obs = observe(noir, after);
    if (obs.screen.view !== "encounter") throw new Error("the play left the encounter");
    const brief = sessionScreen(noir, after, 1, true, first.shown).text.split("\n");
    const full = sessionScreen(noir, after, 1, false, first.shown).text.split("\n");
    // The hand's line for a card: "  Duck #3 (1) [key]...", never an action or the spend line.
    const lineOf = (lines: readonly string[], uid: number) => lines.find((l) => new RegExp(`^  [^ ].* #${uid}( |$)`).test(l) && !/^\s+(\d+\.|spend )/.test(l))!;
    let left = 0;
    for (const h of obs.screen.hand) {
      expect(lineOf(full, h.uid)).toContain(`: ${h.text}`);
      if (!first.shown.texts.includes(cardTextKey(h))) continue;
      expect(lineOf(brief, h.uid)).not.toContain(`: ${h.text}`);
      left++;
    }
    expect(left).toBeGreaterThan(0);
    // The intents, Incoming, the case track, the spend limit, Drunk and the turn stay.
    const text = brief.join("\n");
    for (const kept of ["Incoming: ", "Case:", "[now]", "Spend limit ", "Drunk ", ", turn "]) expect(text).toContain(kept);
    for (const e of obs.screen.enemies) if (e.intent !== null) expect(text).toContain(`intends ${e.intent.text}`);
  });
  // The first game has one tuning since 2026-12-08 (BRIEF 5.19), so the mechanism is held on a test game: noir's content
  // with a test tuning beside it.
  // BRIEF 5.11: a run under a named setting is played and replayed under it.
  it("a run under a named tuning (BRIEF 5.11) records it, plays under it, and replays under it", () => {
    const step: NamedTuning = { name: "step", title: "Step", about: "A test tuning.", sets: { "cards.jab.base.effect.0.amount": 7 } };
    const tuned: Game = { ...noir, tunings: { base: noir.content, list: [{ name: "base", title: "Base", about: "As written.", sets: {} }, step] } };
    const dir = testDir("yard-session-");
    const { meta, state } = newSession(tuned, "noir", 11, "hard", "step");
    expect(meta.tuning).toBe("step");
    expect(state.run.tuning).toBe("step");
    createStore(dir, meta, state);
    const game = withNamedTuning(tuned, "step");
    expect(readMeta(dir).tuning).toBe("step");
    const r = rand(11);
    let live = load(game, dir).state;
    for (let i = 0; i < 40 && live.screen.screen !== "over"; i++) {
      const loaded = load(game, dir);
      const batch = applyBatch(game, loaded.state, [greedyCommand(loaded.state, r)], loaded.lines.length + 1);
      record(dir, batch.lines, batch.state);
      live = batch.state;
    }
    expect(replay(tuned, readMeta(dir), readLog(dir))).toEqual(live);
    expect(observe(game, live).run.tuning?.name).toBe("step");
    expect(newSession(tuned, "noir", 11, "hard").meta.tuning).toBeUndefined();
  });
});

// The owner, BRIEF 5.13 (2026-12-06): "It can just be the game state: what's played, what happens on each turn, and what
// cards they choose. Basically what are their options, what do they do, and what's the status?" (act1-tuned, 2026-12-07)
describe("the turn record", () => {
  // BRIEF 5.13 (2026-12-06): "what are their options, what do they do, and what's the status", turn by turn.
  it("writes each turn as the status, the foes' intents, the hand, what was done and what followed, from the log alone", () => {
    const { dir } = start(2_000_003);
    const v0 = observe(noir, current(dir)).screen;
    if (v0.view !== "encounter") throw new Error("a run opens in its cold open");
    act(dir, ["end turn"]);
    act(dir, ["end turn"]);
    // Without the game's own line of its rules, which a fight has or has not.
    const rec = turnRecord(noir, readMeta(dir), readLog(dir)).filter((l) => !l.startsWith("   mech: "));
    expect(rec[0]).toBe(`D1 ${v0.case.name} (cold open) HP 70, relics none`);
    expect(rec[1]).toMatch(/^T1 HP 70 B0 E3\/3 D0 \| case: /);
    expect(rec[2]).toBe(`   foes: ${v0.enemies.map((e) => `${e.name} ${e.hp}/${e.maxHp} -> ${e.justIn ? "just in, then " : ""}${e.intent!.text}`).join("; ")} | incoming ${v0.incoming.total}/${v0.incoming.afterBlock}`);
    expect(rec[3]).toBe(`   hand: ${v0.hand.map((h) => `${h.name}(${h.cost ?? "-"} ${h.symbols.join("/") || "-"})${h.paired ? "P" : ""}`).join(" ")}`);
    expect(rec[4]).toBe("   did: end turn");
    // Foes just in sit out the first turn, so their blows are in the second.
    expect(rec[5]).toBe("   then: nothing placed");
    expect(rec[6]).toMatch(/^T2 HP 70 /);
    expect(rec[10]).toMatch(/^   then: nothing placed; .*you take \d+/);
    // --fights keeps the days and drops the other fights' turns.
    expect(turnRecord(noir, readMeta(dir), readLog(dir), { tiers: new Set(["boss"]) })).toEqual([rec[0]]);
  });
});
