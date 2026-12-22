// A landed commit's reading, made in the process that runs `advance` (its `read` option): the stage's scripted checks as
// `yard read` files them (run/reading.ts), with no checkout, no loop and no job, so an advance and its reading are one
// step, and the same step twice.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { openHarness } from "../../checks/registry.ts";
import { main as check } from "../../cmd/check.ts";
import { readJson } from "../../run/lanes.ts";
import { readingFile } from "../../run/job-start.ts";
import { type Part, type ReadArgs, type Reading, factsOf, partVerdicts, seenIn } from "../../run/reading.ts";
import type { VerdictFile } from "../../run/verdict.ts";

const read = (of: Pick<Extract<Part, { state: "read" }>, "seen" | "passed"> = { seen: [], passed: [] }): Part => ({ state: "read", seconds: 0, ...of });

export async function readHere(a: Omit<ReadArgs, "say">): Promise<void> {
  const dir = join(a.runs, a.game);
  const file = partVerdicts(dir, a.stage, a.round, "checks");
  const { log, error } = console;
  console.log = console.error = () => undefined;
  try {
    await check(["--stage", a.stage, "--game", a.game, "--runs", a.runs, "--harness", a.harness!, "--workers", "1", "--verdicts", file]);
  } finally {
    Object.assign(console, { log, error });
  }
  const v = readJson<VerdictFile>(file)!;
  const reading: Reading = { stage: a.stage, round: a.round, commit: a.commit, loops: read(), checks: read(seenIn(v, factsOf(await openHarness(a.harness!)))), measures: read() };
  const to = readingFile(dir, a.stage, a.round);
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, JSON.stringify(reading));
}
