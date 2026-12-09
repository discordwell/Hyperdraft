// A person's run read back (BUILD.md Q5): on a scripted player's log with a known draft, the account says what it
// drafted, upgraded and removed and agrees with the run's own summary; a bot's line on a run's start is that bot's run;
// a chosen use the strategy file lacks is a claim; C0 is "n = k, not a measurement" and moves no flag under its least;
// a run's tuning and schema are read from the file, never assumed.

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { SCHEMA, newRun, seed } from "@yard/core";
import type { RunLog } from "@yard/protocol";
import { runLogText } from "@yard/protocol";
import type { C0Pair, CardUse, DeckWork, Reach } from "../src/index.ts";
import {
  BOT_DEFAULTS,
  HUMANS,
  SearchBot,
  botLineOn,
  c0Reading,
  cardUses,
  claimsOf,
  deckWork,
  further,
  humanRunsReport,
  labUseOf,
  loadLogs,
  noHumanRunsLine,
  parseStrategy,
  reachOf,
  readRun,
  runAccount,
  tuningOfLog,
} from "../src/index.ts";
import { scriptedRun } from "./scripted-human.ts";

/** Every card a reward can offer, in the content's order: the script takes the first offered of them, so it drafts at every reward. */
const pool = Object.values(noir.content.cards)
  .filter((c) => c.type !== "junk" && c.rarity !== "starter")
  .map((c) => c.id as string);
const script = { take: pool, upgrade: pool, remove: [...noir.content.starterDeck] };
const log = scriptedRun(noir, 12, script, { difficulty: "regular", runId: "r-scripted-00012" });

function read(l: RunLog) {
  const r = readRun(noir, { file: "scripted.jsonl", log: l, converted: false }, null);
  if (!r.ok) throw new Error(r.refusal.reason);
  return r.run;
}

describe("a scripted person's run, read back", () => {
  const run = read(log);
  const acc = runAccount(run);
  const work = deckWork(acc);

  it("is a person's run with a footer: its result is the log's", () => {
    expect(log.header.who).toEqual({ kind: "human" });
    expect(log.footer).not.toBeNull();
    expect(run.summary.result).toBe(log.footer!.summary.result);
  });

  it("what it drafted is what the script took at each reward, and only that", () => {
    const taken = acc.offers.filter((o) => o.kind === "card").flatMap((o) => o.taken);
    expect(taken.length).toBeGreaterThan(0);
    expect(work.drafted.filter((d) => d.via === "reward").map((d) => d.card)).toEqual(taken);
    for (const o of acc.offers.filter((x) => x.kind === "card")) expect(o.taken).toEqual([pool.find((c) => o.offered.includes(c))]);
  });

  it("the deck at the end is the start's, plus what it drafted, less what it removed, upgraded as it upgraded", () => {
    const start = Object.values(run.start.run.deck).map((c) => c.card as string);
    const want = [...start, ...work.drafted.map((d) => d.card)];
    for (const r of work.removed) want.splice(want.indexOf(r.card), 1);
    expect([...run.summary.deck].map((c) => c.replace(/\+$/, "")).sort()).toEqual(want.sort());
    const upgraded = new Set([...work.upgraded, ...work.drafted.filter((d) => d.upgraded === true)].map((m) => m.card));
    for (const c of run.summary.deck.filter((x) => x.endsWith("+"))) expect(upgraded.has(c.slice(0, -1))).toBe(true);
    expect(work.upgraded.length).toBeGreaterThan(0);
    expect(work.removed.length).toBeGreaterThan(0);
  });

  it("each card's use: its plays and spends add up to the log's, and its use is what it mostly did", () => {
    const uses = cardUses(run, acc);
    expect(uses.reduce((a, u) => a + u.played, 0)).toBe(log.actions.filter((a) => a.key.startsWith("play:")).length);
    for (const u of uses) {
      if (u.use === "spend") expect(u.spent).toBeGreaterThan(u.played);
      if (u.use === "play") expect(u.played).toBeGreaterThanOrEqual(u.spent);
    }
  });

  it("a bot's line on a run's start is that bot's own run: the greedy bot on its own run's start plays it again", () => {
    const greedy = { name: "greedy", make: () => new SearchBot(noir, BOT_DEFAULTS, true) };
    const own = botLineOn(run, greedy);
    const again = botLineOn(own, greedy);
    expect(again.log.actions.map((a) => a.key)).toEqual(own.log.actions.map((a) => a.key));
    expect(own.log.header.setup).toEqual(log.header.setup);
    expect(own.log.header.who).toEqual({ kind: "bot", name: "greedy" });
  });
});

describe("claims", () => {
  const work: DeckWork = { drafted: [{ card: "a", act: 1, day: 2, via: "reward" }], upgraded: [{ card: "b", act: 1, day: 3, via: "study" }], removed: [] };
  const use = (card: string, played: number, spent: number, spentText: boolean): CardUse => ({ card, drawn: played + spent, played, spent, discarded: 0, dealt: 0, block: 0, inDeck: 1, use: spent > played ? "spend" : "play", spentText });

  it("a drafted card used in a way the strategy file lacks is a claim; one it holds is not", () => {
    const uses = [use("a", 1, 9, true), use("b", 5, 0, false)];
    const none = claimsOf("r1", work, uses, parseStrategy({}).held);
    expect(none.map((c) => `${c.card}|${c.what}`)).toEqual(["a|spent text", "b|upgrade"]);
    const held = parseStrategy({ uses: [{ card: "a", use: "spent text" }], upgrades: ["b"] }).held;
    expect(claimsOf("r1", work, uses, held)).toEqual([]);
    // Held for its play, the card spent for its text is still a claim.
    expect(claimsOf("r1", work, uses, parseStrategy({ uses: [{ card: "a", use: "play" }], upgrades: ["b"] }).held).map((c) => c.what)).toEqual(["spent text"]);
  });

  it("a card spent with no text on being spent is spent for its marks; a card dealt and only played is no claim", () => {
    expect(labUseOf(use("x", 0, 3, false))).toBe("marks");
    expect(claimsOf("r1", { drafted: [], upgraded: [], removed: [] }, [use("jab", 9, 0, false)], parseStrategy({}).held)).toEqual([]);
  });

  it("a malformed strategy entry is named and skipped", () => {
    const p = parseStrategy({ uses: [{ card: "a", use: "throw" }], upgrades: [{ nope: 1 }] });
    expect(p.held).toEqual({ uses: [], upgrades: [] });
    expect(p.faults).toHaveLength(2);
  });
});

describe("C0", () => {
  const reach = (result: Reach["result"], act: number, day: number, bossActs: readonly number[] = []): Reach => ({ result, act, day, bosses: bossActs.map((a) => ({ act: a, case: `boss${a}`, beaten: a < act || result === "won" })) });
  const pairs = (n: number): C0Pair[] => Array.from({ length: n }, (_, i) => ({ run: `r${i}`, human: reach("won", 3, 20, [1, 2, 3]), players: { ref: reach("lost", 1, 9, []) } }));

  it("further: a won run beats any loss, then the later act, then the later day", () => {
    expect(further(reach("won", 3, 1), reach("lost", 3, 20))).toBe(true);
    expect(further(reach("lost", 2, 1), reach("lost", 1, 20))).toBe(true);
    expect(further(reach("lost", 1, 9), reach("lost", 1, 9))).toBe(false);
  });

  it("under its least: 'n = k, not a measurement', and no flag moves however far the people got", () => {
    const c = c0Reading(pairs(9), { least: 10, reference: "ref", gapAtCert: 0 });
    expect(c.line).toBe("n = 9, not a measurement");
    expect(c.measured).toBe(false);
    expect(c.moves).toEqual([]);
    expect(c.ahead).toHaveLength(9);
    expect(c.bosses[HUMANS]!.map((b) => b.reached)).toEqual([9, 9, 9]);
    expect(c.bosses["ref"]!.map((b) => b.reached)).toEqual([0, 0, 0]);
  });

  it("from its least: a gap above the certificate's marks the tuning since untrusted; none, or no certificate, moves nothing", () => {
    const grew = c0Reading(pairs(10), { least: 10, reference: "ref", gapAtCert: 0.2 });
    expect(grew.line).toBe("n = 10");
    expect(grew.gap).toBe(1);
    expect(grew.moves).toEqual(["the tuning since the last certificate: untrusted"]);
    expect(c0Reading(pairs(10), { least: 10, reference: "ref", gapAtCert: 1 }).moves).toEqual([]);
    expect(c0Reading(pairs(10), { least: 10, reference: "ref", gapAtCert: null }).moves).toEqual([]);
  });

  it("with no run: n = 0 and no gap", () => {
    const c = c0Reading([], { least: 10, reference: "ref", gapAtCert: 0 });
    expect([c.n, c.gap, c.line]).toEqual([0, null, "n = 0, not a measurement"]);
  });

  it("reachOf reads the bosses a run met from its summary", () => {
    const r = reachOf(read(log).summary);
    for (const b of r.bosses) expect(noir.content.cases[b.case as keyof typeof noir.content.cases]?.tier).toBe("boss");
  });
});

describe("the shapes the retune brings: a tuning in the setup, another schema", () => {
  it("a log's tuning is read from its setup; a log from before names none", () => {
    expect(tuningOfLog(log)).toBeNull();
    const tuned: RunLog = { ...log, header: { ...log.header, setup: { ...log.header.setup, tuning: "loose" } as typeof log.header.setup } };
    expect(tuningOfLog(tuned)).toBe("loose");
  });

  it("a save of another schema is refused, naming the schema and the tuning the file holds; a log of another schema names both builds'", () => {
    const dir = mkdtempSync(join(tmpdir(), "yard-runlog-shape-"));
    const state = newRun(noir, { seed: seed(5), difficulty: "hard" });
    const next = SCHEMA + 1;
    writeFileSync(join(dir, "run-later.json"), JSON.stringify({ v: 1, schema: next, contentHash: "0000000000000000", state: { ...state, schema: next, contentHash: "0000000000000000", run: { ...state.run, tuning: "extra-loose" } }, journal: [] }));
    writeFileSync(join(dir, "later.jsonl"), runLogText({ ...log, header: { ...log.header, build: { ...log.header.build, schema: next } } }));
    const { logs, skipped } = loadLogs(noir, [dir], { commit: null });
    expect(skipped).toHaveLength(1);
    expect(skipped[0]!.shape).toEqual({ schema: next, tuning: "extra-loose" });
    const r = readRun(noir, logs[0]!, null);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.refusal.reason).toBe(`its state schema is ${next}, this build's is ${SCHEMA}`);
    rmSync(dir, { recursive: true, force: true });
  });

  // The one tuning (2026-12-08, BRIEF 5.19): a save of a tuning this build no longer has, at this build's schema, threw
  // "the game has no named tunings" out of loadLogs (runLogFromSave's gameForRun); it is skipped with its reason.
  it("a save of a tuning this build does not have is skipped with its reason, never thrown", () => {
    const dir = mkdtempSync(join(tmpdir(), "yard-runlog-tuning-"));
    const state = newRun(noir, { seed: seed(5), difficulty: "hard" });
    const old = { ...state, contentHash: "585e444188bcfbd9", run: { ...state.run, tuning: "extra-loose" } };
    writeFileSync(join(dir, "run-old.json"), JSON.stringify({ v: 1, schema: SCHEMA, contentHash: "585e444188bcfbd9", state: old, journal: [] }));
    const { logs, skipped } = loadLogs(noir, [dir], { commit: null });
    expect(logs).toHaveLength(0);
    expect(skipped.map((k) => k.reason)).toEqual([expect.stringContaining('it was played on the tuning "extra-loose", which this build does not have')]);
    rmSync(dir, { recursive: true, force: true });
  });
});

describe("the report", () => {
  it("with no run on disk it is one line, the count first", () => {
    const line = noHumanRunsLine(["playtests/owner-runs/logs", "playtests/owner-runs"]);
    expect(line.split("\n")).toHaveLength(1);
    expect(line).toMatch(/^Human runs: 0 \(n = 0, not a measurement\)\./);
  });

  it("prints the count first, then each run's draft, use and tuning, then C0", () => {
    const run = read(log);
    const acc = runAccount(run);
    const c0 = c0Reading([{ run: run.log.header.runId, human: reachOf(run.summary), players: {} }], { least: 10, reference: "expert", gapAtCert: null });
    const text = humanRunsReport(noir, {
      folders: [{ dir: "playtests/owner-runs/logs", found: 1 }],
      runs: [{ run, work: deckWork(acc), uses: cardUses(run, acc), best: null, players: [], lab: "no lab report on disk", claims: [], saved: null }],
      refused: [],
      same: [],
      c0,
      bestFrom: "no lab report",
      strategy: "none",
    });
    const lines = text.split("\n");
    expect(lines[0]).toMatch(/^Human runs: 1 read \(1 (won|lost|abandoned|in play)\)\. n = 1, not a measurement; no flag moved/);
    expect(text).toContain("tuning: the game's own (none named)");
    expect(text).toMatch(/^Drafted \(\d+\): /m);
    expect(text).toMatch(/^Upgraded \(\d+\): /m);
    expect(text).toContain("Played most, and for what:");
    expect(text).toContain("## C0: each act's boss");
  });
});
