// What players say of their runs, read beside the runs.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { observe } from "@yard/core";
import { renderObservation } from "@yard/protocol";
import { game } from "../../../harness/scaffold/content/index.ts";
import { FILES, applyBatch, createStore, newSession, offLimitPaths, record, triage } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";
import { keepApart } from "./apart.ts";

keepApart();

// Promises: what a player says of a run stands beside the screen it chose from; and what is said of a run that does not
// replay is set apart (2026-12-03).
it("each thing said stands beside the screen its player saw, and what is said of a run that does not replay is set apart", () => {
  const root = testDir("yard-triage-");
  const decision = { line: 1, decision: "which card first", why: "the intent" };
  const played = (name: string) => {
    const { meta, state } = newSession(game, "stub", 3, "regular");
    createStore(join(root, name), meta, state);
    const first = applyBatch(game, state, ["end turn"], 1);
    const second = applyBatch(game, first.state, ["end turn"], 2);
    record(join(root, name), [...first.lines, ...second.lines], second.state);
    writeFileSync(join(root, name, FILES.report), JSON.stringify({ result: { outcome: "unfinished", summary: "Stopped early." }, observations: [{ kind: "wording", line: 2, expected: "x", happened: "y" }], hardest: [decision, decision, decision], picks: [] }));
    return { meta, before: first.state };
  };
  const { before } = played("a");
  writeFileSync(join(root, "b", FILES.meta), JSON.stringify({ ...played("b").meta, seed: 4 }));
  const [a, b] = triage(game, root).runs;
  expect(a!.observations[0]!.cited).toMatchObject({ action: "end turn", screen: renderObservation(observe(game, before), { compactSpends: true }) });
  expect(b!.replay).not.toBe("ok");
  expect(b!.observations[0]!.cited).toBeNull();
});

// Promise: a player that read more than a person at the page can see is told (2026-12-03).
it("a player that read the game's source or another's run is told, and not one that read its own folder and its brief", () => {
  const cmd = (command: string): string => JSON.stringify({ type: "item.completed", item: { type: "command_execution", command: `/bin/zsh -lc '${command}'` } });
  const allowed = ["cat /y/yard/packages/players/briefs/newcomer.md", "cat ../manual.md notes.md /b/batch/run1/log.jsonl", './session act "play Jab #2 -> Ragpicker 1"'];
  const read = [...allowed, "rg Ragpicker /y/yard/packages/content-noir/src", "cat ../run2/report.json"].map(cmd).join("\n");
  expect(offLimitPaths(read, "/b/batch/run1")).toEqual(["/b/batch/run2/report.json", "/y/yard/packages/content-noir/src"]);
});
