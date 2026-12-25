// The rule book (bible/rules.json) is what the game does: each rule has an example, and each example is played (KEPT.md, promise 1).

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseRulesFile, rulesFileFaults, runExample } from "../../../packages/core/src/index.ts";
import { PROMISES } from "../bible/plan.ts";
import { RULES_FILE } from "../bible/sync-rules.ts";
import { examples, game } from "../content/index.ts";

const file = parseRulesFile(JSON.parse(readFileSync(RULES_FILE, "utf8")));
if ("faults" in file) throw new Error(`bible/rules.json does not read: ${file.faults.join("; ")}`);

it("the rule book agrees with the game: each rule and each promise has its example or its test, and each example its rule", () => {
  expect(rulesFileFaults(file, game, examples, PROMISES)).toEqual([]);
  const named = new Set(file.rules.flatMap((r) => r.examples));
  expect(examples.map((e) => e.id).filter((id) => !named.has(id))).toEqual([]);
  // "<file>: <a test's title as it begins>", its promise after it in brackets.
  const missing = file.promises.flatMap(({ n, test }) => {
    if (test === undefined) return [];
    const [path, title] = test.split(/: | \(/) as [string, string];
    return readFileSync(new URL(`../${path}`, import.meta.url), "utf8").includes(`"${title}`) ? [] : [`promise ${n}: ${test}`];
  });
  expect(missing).toEqual([]);
});

describe("the rule book's examples", () => {
  it.each(examples.map((ex) => [`${ex.id}: ${ex.title}`, ex] as const))("%s", (_, ex) => expect(runExample(game, ex).failures).toEqual([]));
});
