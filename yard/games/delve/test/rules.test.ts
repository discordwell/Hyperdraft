// The rule book (bible/rules.json) is what happens (KEPT.md, promise 1): the file agrees with the game, and every example
// is played through the real `step`, titled with the rules it plays and the promises it shows. When a module's sentence
// moves, `node games/delve/bible/sync-rules.ts` writes it back.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { modulesOf, parseRulesFile, rulesFileFaults, runExample } from "../../../packages/core/src/index.ts";
import { PROMISES } from "../bible/plan.ts";
import { RULES_FILE, rulesJson, syncRules } from "../bible/sync-rules.ts";
import { examples, game } from "../content/index.ts";

const raw = readFileSync(RULES_FILE, "utf8");
const file = parseRulesFile(JSON.parse(raw));
if ("faults" in file) throw new Error(`bible/rules.json does not read: ${file.faults.join("; ")}`);

it("the rule book agrees with the game: its examples are the game's, its promises the plan's, its sentences the modules'", () => {
  expect(rulesFileFaults(file, game, examples, PROMISES)).toEqual([]);
  expect(rulesJson(syncRules(file, modulesOf(game), PROMISES).file)).toBe(raw);
  const named = new Set(file.rules.flatMap((r) => r.examples));
  expect(examples.map((e) => e.id).filter((id) => !named.has(id)), "examples of no rule").toEqual([]);
});

// "<file>: <a test's title as it begins, or a wiki proof's id>", for a promise no example can show.
it("a promise that no example shows names a test that is there", () => {
  const missing = file.promises.flatMap(({ n, test }) => {
    if (test === undefined) return [];
    const [path, title] = test.split(/: | \(/) as [string, string];
    return readFileSync(new URL(`../${path}`, import.meta.url), "utf8").includes(`"${title}`) ? [] : [`promise ${n}: ${test}`];
  });
  expect(missing).toEqual([]);
});

describe("an example of the rule book", () => {
  it.each(examples.map((ex) => {
    const rules = file.rules.filter((r) => r.examples.includes(ex.id)).map((r) => r.id);
    const promises = file.promises.filter((p) => p.examples.includes(ex.id)).map((p) => p.n);
    return [`${ex.id}: ${ex.title}; ${rules.join(", ")}${promises.length === 0 ? "" : `; promises ${promises.join(", ")}`}`, ex] as const;
  }))("%s", (_title, ex) => {
    expect(runExample(game, ex).failures).toEqual([]);
  });
});
