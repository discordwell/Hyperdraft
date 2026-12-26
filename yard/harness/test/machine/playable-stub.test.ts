// `yard playable` and `yard touch` whole, in a browser, on the shell's stub: it can be played through, and each fault that
// once passed by them is laid in its page and must be named.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, it } from "vitest";
import type { PageRun } from "../../../loops/page-run.ts";
import type { Touched } from "../../../loops/touch-lines.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";
import type { Playable } from "../../run/playable.ts";

const dir = testDir("yard-playable-stub-");
function ran<T>(name: string, ...args: readonly string[]): { readonly status: number | null; readonly told: T } {
  const out = join(dir, `${name}.json`), r = spawnSync(process.execPath, [...args, "--game", "stub", "--out", out], { cwd: resolve(import.meta.dirname, "../../.."), encoding: "utf8" });
  if (!existsSync(out)) throw new Error(`${name} told nothing: ${r.stdout}${r.stderr}`);
  return { status: r.status, told: JSON.parse(readFileSync(out, "utf8")) as T };
}
const pageRun = (plant: string) => ran<PageRun>(plant, "loops/page-run.ts", "--plant", plant);

it("the stub can be played through", { timeout: 900_000 }, () => {
  const { status, told } = ran<Playable>("playable", "harness/bin/yard.ts", "playable");
  expect([status, told.findings, told.machine]).toEqual([0, [], null]);
});

it("a page is stuck whose way on takes no press, or whose turn cannot be ended after UNDO (2026-12-22)", { timeout: 600_000 }, () => {
  const refused = pageRun("refused-action"), undo = pageRun("undo");
  expect([refused.status, refused.told.finding?.where]).toEqual([1, expect.stringContaining("the fight page")]);
  expect([undo.status, undo.told.finding]).toEqual([1, expect.objectContaining({ kind: "stuck", what: expect.stringContaining("UNDO") })]);
});

// 2026-12-21: a heal between acts, drawn over the page it came to, was called a page with no way on. 2026-12-23: a page built
// four minutes before its rules were read played another run than they did, and the game was called unplayable.
it("a page is not stuck under a panel that is pressed past, nor where it plays another run than the rules", { timeout: 600_000 }, () => {
  expect(pageRun("panel").status).toBe(0);
  const other = pageRun("other-run");
  expect([other.status, other.told.logged]).toEqual([0, expect.arrayContaining([expect.stringContaining("the page plays another run than the rules do")])]);
});

// 2026-12-23: a page threw as it was left, and whole runs at "instant" never drew a page so.
it("a page that throws as it is left is named", { timeout: 600_000 }, () => {
  expect(pageRun("leaving").told.logged).toContainEqual(expect.stringContaining("the fight page threw as it was left"));
});

// 2026-12-20: a card's question that the page never answered. 2026-12-16: a card that sprang back from the open table where one
// foe stood.
it("`yard touch` names a card that asks what nothing answers, which holds, and one that springs back, which does not", { timeout: 900_000 }, () => {
  const touched = (plant: string) => ((r) => [r.status, r.told.lines.map((l) => l.kind)])(ran<Touched>(plant, "loops/touch.ts", "--minutes", "0", "--plant", plant));
  expect(touched("unanswered")).toEqual([1, expect.arrayContaining(["no-answer"])]);
  expect(touched("ground")).toEqual([0, expect.arrayContaining(["ground-dead"])]);
});
