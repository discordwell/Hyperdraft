// Every example the pack exports (examples/), played through the real `step` by core's `runExample`, each titled with
// the rules of bible/rules.json it plays and the promises it shows. A rule's example failing here is that rule broken
// as the game plays it. test/rules-file.test.ts holds that each rule and each promise has its examples.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { RulesFile } from "../../../packages/core/src/index.ts";
import { runExample } from "../../../packages/core/src/index.ts";
import { RULES_FILE } from "../bible/sync-rules.ts";
import { examples, game } from "../content/index.ts";

// Its shape is test/rules-file.test.ts's to hold.
const file = JSON.parse(readFileSync(RULES_FILE, "utf8")) as RulesFile;

/** "<id>: <title>; <rules>; promises <n, ...>", from the file. */
function titleOf(ex: { readonly id: string; readonly title: string }): string {
  const rules = file.rules.filter((r) => r.examples.includes(ex.id)).map((r) => r.id);
  const promises = file.promises.filter((p) => p.examples.includes(ex.id)).map((p) => p.n);
  const shows = promises.length === 0 ? "" : `; ${promises.length === 1 ? "promise" : "promises"} ${promises.join(", ")}`;
  return `${ex.id}: ${ex.title}; ${rules.join(", ")}${shows}`;
}

describe("the examples, through the real step", () => {
  it("each id is one example's", () => {
    const ids = examples.map((e) => e.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  for (const ex of examples)
    it(titleOf(ex), () => {
      const report = runExample(game, ex);
      expect(report.failures).toEqual([]);
      expect(report.ok).toBe(true);
    });
});
