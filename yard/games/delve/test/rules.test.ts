// bible/rules.json is the game's rules as data (A1; DESIGN 6.4), and this is what reads it: every rule's examples exist,
// every promise of the plan has its rule and its example (or the test that shows it), and the modules' `rules`, which
// the engine and the text game read, say the file's sentences under the file's ids. That each example passes is
// test/examples.test.ts's. When a module's sentence moves, `node games/delve/bible/sync-rules.ts` writes it back.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Mechanic, RulesFile } from "../../../packages/core/src/index.ts";
import { modulesOf, parseRulesFile, rulesFileFaults } from "../../../packages/core/src/index.ts";
import { workshopFaults } from "../../../harness/checks/engine/player-text-words.check.ts";
import { TARGETS } from "../../../harness/targets.ts";
import { PROMISES } from "../bible/plan.ts";
import { RULES_FILE, rulesJson, syncRules } from "../bible/sync-rules.ts";
import { examples, game } from "../content/index.ts";

const raw = readFileSync(RULES_FILE, "utf8");
const parsed = (): ReturnType<typeof parseRulesFile> => parseRulesFile(JSON.parse(raw));
const file = (): RulesFile => {
  const p = parsed();
  if ("faults" in p) throw new Error(`bible/rules.json does not read: ${p.faults.join("; ")}`);
  return p;
};

/** A rule's sentences, split where one ends and the next starts with a capital. */
const sentences = (text: string): string[] => text.split(/(?<=[.!?]["”)]?)\s+(?=["“(]?[A-Z])/);
const words = (s: string): number => s.split(/\s+/).filter((w) => w !== "").length;

describe("bible/rules.json", () => {
  it("reads as a rules file", () => {
    const p = parsed();
    expect("faults" in p ? p.faults : []).toEqual([]);
  });

  it("agrees with the game: each rule's examples are the pack's, each promise is the plan's with its rule and example, each module rule is the file's sentence", () => {
    expect(rulesFileFaults(file(), game, examples, PROMISES)).toEqual([]);
  });

  // A promise no example form can show names its test, "test/pack.test.ts: promise 31": that file holds a test (or a
  // todo, for a whole-run reading a later stage takes) whose title starts with the promise.
  it("each promise shown by a test names a test of this folder that is there", () => {
    const missing = file().promises.flatMap((p) => {
      if (p.test === undefined) return [];
      const path = p.test.split(":")[0]!;
      const text = (() => {
        try {
          return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
        } catch {
          return "";
        }
      })();
      return new RegExp(`\\bit(?:\\.todo)?\\(\\s*["'\`]promise ${p.n}:`).test(text) ? [] : [`promise ${p.n}: ${p.test}`];
    });
    expect(missing).toEqual([]);
  });

  it("every example the pack exports plays a rule of the file", () => {
    const named = new Set(file().rules.flatMap((r) => r.examples));
    expect(examples.map((e) => e.id).filter((id) => !named.has(id))).toEqual([]);
  });

  it("is as bible/sync-rules.ts writes it", () => {
    const out = syncRules(file(), modulesOf(game), PROMISES);
    expect(out.faults).toEqual([]);
    expect(out.changed).toEqual([]);
    expect(rulesJson(out.file)).toBe(raw);
  });

  // The brief's two traps for player text (A1): it says what is true now, and no sentence runs over the target's length.
  it("says what is true now, in sentences no longer than text.rule-sentence", () => {
    const most = TARGETS["text.rule-sentence"].value;
    const long = file().rules.flatMap((r) => sentences(r.text).filter((s) => words(s) > most).map((s) => `${r.id}: ${words(s)} words: ${s}`));
    expect(long).toEqual([]);
    expect(workshopFaults(file().rules.map((r) => ({ where: r.id, text: r.text }))).map((f) => f.message)).toEqual([]);
  });
});

describe("bible/sync-rules.ts", () => {
  const mod = (id: string, rules: readonly { id: string; text: string }[]): Mechanic => ({ id, rules }) as unknown as Mechanic;
  const base: RulesFile = {
    rules: [
      { id: "a.one", by: "a", text: "Old words.", kind: "behaviour", examples: ["one"] },
      { id: "kit", by: "content", text: "The kit's words.", kind: "behaviour", examples: ["kit"] },
    ],
    promises: [{ n: 1, text: "An old promise.", rules: ["a.one"], examples: ["one"] }],
  };

  it("writes a module's sentence and the plan's promise back, and leaves a content rule and every other field as they were", () => {
    const out = syncRules(base, [mod("a", [{ id: "a.one", text: "New words." }])], ["A new promise."]);
    expect(out.faults).toEqual([]);
    expect(out.changed).toEqual(["rule a.one", "promise 1"]);
    expect(out.file.rules).toEqual([{ ...base.rules[0], text: "New words." }, base.rules[1]]);
    expect(out.file.promises).toEqual([{ ...base.promises[0], text: "A new promise." }]);
  });

  it("refuses a module rule the file lacks, a file rule no module states, and a plan with another count of promises", () => {
    const out = syncRules(base, [mod("a", [{ id: "a.two", text: "Two." }])], ["One.", "Two."]);
    expect(out.faults).toEqual([
      "rule a.one: module a states no rule of that id; remove it from the file or give it back to the module",
      "rule a.two: module a states it and the file lacks it; add it with its kind and its examples",
      "the plan makes 2 promises and the file holds 1; add or remove each with its rules and examples",
    ]);
  });
});
