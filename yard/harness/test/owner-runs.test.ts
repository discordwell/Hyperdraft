// What `yard owner-runs` says of the runs a person played here (cmd/owner-runs.ts), on a scripted player's.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, expect, it, vi } from "vitest";
import { noir } from "../../packages/content-noir/src/index.ts";
import type { RunLog } from "../../packages/protocol/src/index.ts";
import { runLogText } from "../../packages/protocol/src/index.ts";
import { scriptedRun } from "../../packages/sim/test/scripted-human.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import { ownerRuns } from "../cmd/owner-runs.ts";
import { YARD } from "./git.ts";

const home = testDir("yard-owner-runs-");
let whole: RunLog;
beforeAll(() => {
  const pool = Object.values(noir.content.cards).filter((c) => c.type !== "junk" && c.rarity !== "starter").map((c) => c.id as string);
  whole = scriptedRun(noir, 12, { take: pool, upgrade: pool, remove: [] }, { difficulty: "regular", runId: "r-person-a-00012", cap: 60 });
});
const read = (...logs: readonly RunLog[]) => {
  const dir = join(home, `my-runs-${logs.length}`);
  mkdirSync(dir, { recursive: true });
  for (const l of logs) writeFileSync(join(dir, `${l.header.runId}.jsonl`), runLogText(l));
  return ownerRuns({ gameId: "four-dollars", root: YARD, folders: [dir], players: ["random"], lab: "none", strategy: join(home, "none.json"), workers: 0, runs: join(home, "records") });
};

it("a run counts once, though a part of it lies there too, a bot's not at all; and so few are called no measurement", async () => {
  const part: RunLog = { ...whole, header: { ...whole.header, runId: "r-person-a-part" }, actions: whole.actions.slice(0, 40), footer: null };
  const bot: RunLog = { ...whole, header: { ...whole.header, runId: "r-a-bot-00012", who: { kind: "bot", name: "greedy" } } };
  const r = await read(whole, part, bot);
  expect(r.n).toBe(1);
  expect(r.text.split("\n")[0]).toMatch(/^Human runs: 1 read .*n = 1, not a measurement; no flag moved/);
});

// Its record is kept in git, and the repository is public.
it("names no folder of the person's machine, in what it prints and in the record that is published", async () => {
  vi.stubEnv("HOME", home);
  const r = await read(whole);
  for (const text of [r.text, readFileSync(r.record!, "utf8")]) {
    expect(text).not.toContain(home);
    expect(text).toContain("~/my-runs");
  }
});
