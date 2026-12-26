// A person's run read back (src/runlog-read.ts, runlog-account.ts): a scripted player's log, whose draft is known, and what a
// folder of logs and saves holds that cannot be read.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { SCHEMA, newRun, seed } from "@yard/core";
import { runLogText } from "@yard/protocol";
import type { C0Pair, Reach } from "../src/index.ts";
import { BOT_DEFAULTS, SearchBot, botLineOn, c0Reading, deckWork, loadLogs, readRun, runAccount } from "../src/index.ts";
import { scriptedRun } from "./scripted-human.ts";
import { testDir } from "../../tmp/src/test.ts";

/** Every card a reward can offer, in the content's order: the script takes the first of them that is offered. */
const pool = Object.values(noir.content.cards).filter((c) => c.type !== "junk" && c.rarity !== "starter").map((c) => c.id as string);
const log = scriptedRun(noir, 2, { take: pool, upgrade: pool, remove: [...noir.content.starterDeck], dayOff: "study" }, { difficulty: "regular", runId: "r-scripted-00001", cap: 160 });

// The promise: a record read back is the run that was played.
it("a run's account is what the player did: each card drafted, improved and removed, and so the deck it ended with", () => {
  const r = readRun(noir, { file: "scripted.jsonl", log, converted: false }, null);
  if (!r.ok) throw new Error(r.refusal.reason);
  const acc = runAccount(r.run), work = deckWork(acc);
  const offers = acc.offers.filter((o) => o.kind === "card");
  expect([offers.length, work.upgraded.length, work.removed.length].every((n) => n > 0)).toBe(true);
  expect(offers.map((o) => o.taken)).toEqual(offers.map((o) => [pool.find((c) => o.offered.includes(c))]));
  expect(work.drafted.filter((d) => d.via === "reward").map((d) => d.card)).toEqual(offers.flatMap((o) => o.taken));
  const want = [...Object.values(r.run.start.run.deck).map((c) => c.card as string), ...work.drafted.map((d) => d.card)];
  for (const gone of work.removed) want.splice(want.indexOf(gone.card), 1);
  // A favor owed stands in the deck and is no card of the draft.
  const deck = r.run.summary.deck.map((c) => c.replace(/\+$/, "")).filter((c) => !c.startsWith("owed_"));
  expect(deck.sort()).toEqual(want.sort());

  // A test player's line on a person's start is that player's own run, the same each time.
  const greedy = { name: "greedy", make: () => new SearchBot(noir, BOT_DEFAULTS, true) };
  const own = botLineOn(r.run, greedy, 50);
  expect(own.log.header).toMatchObject({ setup: log.header.setup, who: { kind: "bot", name: "greedy" } });
  expect(botLineOn(own, greedy, 50).log.actions.map((a) => a.key)).toEqual(own.log.actions.map((a) => a.key));
});

// 2026-12-06: nine runs of a person's are told as nine runs, and never as a measurement.
it("under its least number of people's runs a comparison is not a measurement", () => {
  const reach = (result: Reach["result"], act: number): Reach => ({ result, act, day: 9, bosses: [] });
  const pairs = Array.from({ length: 9 }, (_, i): C0Pair => ({ run: `r${i}`, human: reach("won", 3), players: { ref: reach("lost", 1) } }));
  expect(c0Reading(pairs, { least: 10, reference: "ref", gapAtCert: 0 })).toMatchObject({ line: "n = 9, not a measurement", measured: false, moves: [] });
});

// 2026-12-08 (BRIEF 5.19): one save of a tuning that was gone threw, and the whole folder with it was not read.
it("a save or a log of another schema, and a save of a tuning this build has not, are refused in words", () => {
  const dir = testDir("yard-runlog-shape-"), later = SCHEMA + 1;
  const state = newRun(noir, { seed: seed(5), difficulty: "hard" });
  const save = (file: string, schema: number): void => writeFileSync(join(dir, file), JSON.stringify({ v: 1, schema, contentHash: "585e444188bcfbd9", state: { ...state, schema, contentHash: "585e444188bcfbd9", run: { ...state.run, tuning: "extra-loose" } }, journal: [] }));
  save("run-later.json", later);
  save("run-old.json", SCHEMA);
  writeFileSync(join(dir, "later.jsonl"), runLogText({ ...log, header: { ...log.header, build: { ...log.header.build, schema: later } } }));
  const { logs, skipped } = loadLogs(noir, [dir], { commit: null });
  expect(logs.map((l) => readRun(noir, l, null))).toMatchObject([{ ok: false, refusal: { reason: `its state schema is ${later}, this build's is ${SCHEMA}` } }]);
  expect(skipped.map((k) => k.reason)).toEqual(Array(2).fill(expect.stringContaining('the tuning "extra-loose", which this build does not have')));
  expect(skipped.map((k) => k.shape!.schema).sort()).toEqual([SCHEMA, later]);
});
