// People's own fights, from their recorded runs, for the reading of bosses.

import { rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterAll, expect, it } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import { gitCommit } from "../../sim/src/index.ts";
import { loadShellClient } from "../../shell/node/load.ts";
import { RunRecord } from "../../shell/src/session/record.ts";
import { loadGame } from "../../../harness/run/load-game.ts";
import { recordedBoards } from "../src/recorded-boards.ts";
import { testDir } from "../../tmp/src/test.ts";

const dir = testDir("yard-people-");
const was = process.env["YARD_HUMAN_RUNS"];
afterAll(() => {
  if (was === undefined) delete process.env["YARD_HUMAN_RUNS"];
  else process.env["YARD_HUMAN_RUNS"] = was;
  rmSync(dir, { recursive: true, force: true });
});

// BRIEF 5.13: a person's recorded run is read as they played it, turn by turn.
it("a person's fights are booked turn by turn as they were played", async () => {
  // A run of the stub, each choice the first or the last on offer by turns, recorded as the page records one.
  const client = await loadShellClient(readManifest("stub"));
  const e = client.engine;
  const setup = { seed: 11, difficulty: "hard" as const, variant: null };
  let state = e.newRun(setup, e.profiles.fresh);
  const rec = RunRecord.start({ id: client.id, engine: e }, { runId: "r-people-000011", playerId: "p-people-test", commit: gitCommit(), startedAt: "2026-12-11T12:00:00.000Z", setup, client: { speed: "normal", input: "mouse", width: 1440, height: 900, dpr: 1 } }, state, e.profiles.fresh, () => 0);
  let ended: "won" | "lost" | null = null;
  for (let i = 0; i < 400 && ended === null; i++) {
    const legal = e.legal(e.observe(state));
    const { key } = i % 3 === 0 ? legal.at(-1)! : legal[0]!;
    const s = e.step(state, key);
    if (!s.ok) throw new Error(s.reason);
    rec.commit(key, s.state, false);
    ended = e.ended(s.log);
    state = s.state;
  }
  rec.finish(state, ended ?? "abandoned", null);
  writeFileSync(join(dir, "r-people-1.jsonl"), rec.allLines().map((l) => `${JSON.stringify(l)}\n`).join(""));
  process.env["YARD_HUMAN_RUNS"] = dir;
  const { people, boards } = await recordedBoards(await loadGame("stub"), readManifest("stub"), resolve(import.meta.dirname, "../../.."), { people: true });
  expect(people.length).toBeGreaterThan(0);
  expect(people).toHaveLength(boards.length);
  expect(new Set(people.map((p) => p.fight.by))).toEqual(new Set(["person"]));
  // The stub's foes hit whatever is done, so each turn told has what it took, or would have taken unanswered.
  const turns = people.flatMap((p) => p.fight.foe);
  expect(turns.some((t) => t.bare!.health > 0)).toBe(true);
}, 60_000);
