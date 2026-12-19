// A game's rules as data (core examples/rules-file.ts; delve A1, unit examples-core): the file read into its type, and
// every way it disagrees with the game's modules, its examples and its plan's promises, on X4's fixture game (the cairn's
// three rules and the echo's two).

import { describe, expect, it } from "vitest";
import type { RuleEntry, RulesFile } from "../../src/index.ts";
import { parseRulesFile, rulesFileFaults, rulesJson, syncRules } from "../../src/index.ts";
import { cairn, echo, fixture } from "../../../sim/test/contract/fixture.ts";

const said = (id: string): string => [...cairn.rules, ...echo.rules].find((r) => r.id === id)!.text;
const rule = (id: string, by: string, examples: readonly string[], more: Partial<RuleEntry> = {}): RuleEntry => ({ id, by, text: by === "content" ? "The kit takes one thing off the boss." : said(id), kind: "behaviour", examples, ...more });

const PROMISES = ["A stack is worked bottom first.", "A run's kit is its own.", "A road is built during the run."];
const EXAMPLES = ["stack", "stack-twice", "strike", "stands", "hear", "room", "kit"].map((id) => ({ id }));

/** A file that agrees with the fixture, its examples and its promises. */
const agrees: RulesFile = {
  rules: [
    rule("cairn.stack", "cairn", ["stack", "stack-twice"], { kind: "stacks", twice: "stack-twice" }),
    rule("cairn.work", "cairn", ["strike"], { kind: "exact" }),
    rule("cairn.stands", "cairn", ["stands"], { edge: "It reads the cairn's height as the stack does." }),
    rule("echo.hear", "echo", ["hear"]),
    rule("echo.room", "echo", ["room"]),
    rule("content.kit", "content", ["kit"]),
  ],
  promises: [
    { n: 1, text: PROMISES[0]!, rules: ["cairn.stack", "cairn.work"], examples: ["stack-twice", "strike"] },
    { n: 2, text: PROMISES[1]!, rules: ["content.kit"], examples: ["kit"] },
    { n: 3, text: PROMISES[2]!, rules: [], examples: [], test: "test/pack.test.ts: promise 3" },
  ],
};

const faults = (file: RulesFile, examples = EXAMPLES, promises = PROMISES) => rulesFileFaults(file, fixture, examples, promises);
const withRules = (f: (rules: RuleEntry[]) => RuleEntry[]): RulesFile => ({ ...agrees, rules: f([...agrees.rules]) });
const withPromise = (n: number, change: Partial<RulesFile["promises"][number]>): RulesFile => ({ ...agrees, promises: agrees.promises.map((p) => (p.n === n ? { ...p, ...change } : p)) });

describe("parseRulesFile", () => {
  it("reads a file that is one, through JSON and back", () => {
    expect(parseRulesFile(JSON.parse(JSON.stringify(agrees)))).toEqual(agrees);
  });

  it("names every way the JSON is not one", () => {
    const bad = {
      rules: [{ id: "a.one", by: "a", text: "", kind: "always", examples: "x", note: 1 }, 7],
      promises: [{ n: 0, text: "p", rules: [], examples: [], test: 3 }],
      extra: true,
    };
    expect(parseRulesFile(bad)).toEqual({
      faults: [
        'the file has a field "extra" that a rules file does not hold',
        'rules[0] (a.one) has a field "note" that no entry holds',
        'rules[0] (a.one)\'s text is "", not a text',
        'rules[0] (a.one)\'s examples is "x", not a list of texts',
        'rules[0] (a.one)\'s kind is "always", not behaviour, exact, stacks, pile',
        "rules[1] is not an object",
        "promises[0]'s n is 0, not a whole number from 1",
        "promises[0]'s test is 3, not a text",
      ],
    });
    expect(parseRulesFile([])).toEqual({ faults: ["the file is not a JSON object"] });
    expect(parseRulesFile({})).toEqual({ faults: ["the file's rules is missing", "the file's promises is missing"] });
  });
});

describe("rulesFileFaults", () => {
  it("finds none in a file that agrees", () => {
    expect(faults(agrees)).toEqual([]);
  });

  it("holds the modules' rules to the file, sentence and id", () => {
    expect(faults(withRules((r) => [...r, r[1]!]))).toEqual(["rule cairn.work is listed 2 times"]);
    expect(faults(withRules((r) => r.map((x) => (x.id === "echo.room" ? { ...x, text: "A room waits." } : x))))).toEqual([`rule echo.room says "A room waits." where the module echo says "${said("echo.room")}"`]);
    expect(faults(withRules((r) => r.map((x) => (x.id === "echo.room" ? { ...x, by: "cairn" } : x))))).toEqual(["rule echo.room is by cairn, whose rules have no echo.room"]);
    expect(faults(withRules((r) => r.map((x) => (x.id === "content.kit" ? { ...x, by: "kit" } : x))))).toEqual(['rule content.kit is by kit, which is neither a module of the game nor "content"']);
    expect(faults(withRules((r) => r.filter((x) => x.id !== "echo.hear")))).toEqual(["the risk module echo states the rule echo.hear, which the file lacks"]);
  });

  it("holds each rule to examples the pack exports, a stacking rule to one played twice and a pile rule to one across a shuffle", () => {
    const change = (id: string, c: Partial<RuleEntry>) => withRules((r) => r.map((x) => (x.id === id ? { ...x, ...c } : x)));
    expect(faults(change("cairn.stands", { examples: [] }))).toEqual(["rule cairn.stands names no example"]);
    expect(faults(change("cairn.stands", { examples: ["stands", "fallen"] }))).toEqual(["rule cairn.stands names the example fallen, which the pack does not export"]);
    const untwice = rule("cairn.stack", "cairn", ["stack", "stack-twice"], { kind: "stacks" });
    expect(faults(withRules((r) => r.map((x) => (x.id === "cairn.stack" ? untwice : x))))).toEqual(["rule cairn.stack is a stacks rule and names no example that plays it twice (twice)"]);
    expect(faults(change("cairn.stack", { twice: "strike" }))).toEqual(["rule cairn.stack's twice example strike is not one of its examples"]);
    expect(faults(change("cairn.stands", { kind: "pile" }))).toEqual(["rule cairn.stands is a pile rule and names no example that plays it across a shuffle (shuffle)"]);
    expect(faults(change("cairn.stands", { twice: "stands" }))).toEqual(["rule cairn.stands names a twice example, which only a stacks rule names"]);
    expect(faults(agrees, [...EXAMPLES, { id: "kit" }])).toEqual(["the pack exports the example kit 2 times"]);
  });

  it("holds the promises to the plan's, in order, each kept by rules and their examples or shown by a test", () => {
    expect(faults(agrees, EXAMPLES, [...PROMISES, "One more."])).toEqual(["the file lists 3 promises and the plan 4"]);
    expect(faults(agrees, EXAMPLES, PROMISES.map((p, i) => (i === 1 ? "A run's kit is the house's." : p)))).toEqual([`promise 2 says "${PROMISES[1]}" where the plan says "A run's kit is the house's."`]);
    expect(faults({ ...agrees, promises: [agrees.promises[1]!, agrees.promises[0]!, agrees.promises[2]!] }).slice(0, 2)).toEqual(["the file's promise at place 1 is numbered 2", `promise 1 says "${PROMISES[1]}" where the plan says "${PROMISES[0]}"`]);
    expect(faults(withPromise(2, { rules: [], examples: [] }))).toEqual(["promise 2 names no rule that keeps it, and no test", "promise 2 names no example that shows it, and no test"]);
    expect(faults(withPromise(2, { rules: ["content.kit", "kit.bucket"] }))).toEqual(["promise 2 names the rule kit.bucket, which the file lacks"]);
    expect(faults(withPromise(1, { examples: ["stack", "hear"] }))).toEqual(["promise 1 names the example hear, which none of its rules plays"]);
    expect(faults(withPromise(3, { rules: ["echo.hear"] }))).toEqual(["promise 3 names a test and also rules or examples: one or the other shows it"]);
    expect(faults(withPromise(3, { test: "test/pack.test.ts: promise 31" }))).toEqual(['promise 3\'s test "test/pack.test.ts: promise 31" does not name promise 3 in its title']);
  });
});

// The file brought back to the game's sentences (beast's A1, 2026-12-17: delve's bible/sync-rules.ts, moved to core for
// the second game that needs it).
describe("syncRules", () => {
  const stale: RulesFile = {
    rules: agrees.rules.map((r) => (r.id === "echo.room" || r.id === "content.kit" ? { ...r, text: "Old words." } : r)),
    promises: agrees.promises.map((p) => (p.n === 2 ? { ...p, text: "An old promise." } : p)),
  };

  it("leaves a file that agrees as it is", () => {
    expect(syncRules(agrees, fixture, PROMISES)).toEqual({ file: agrees, faults: [], changed: [] });
  });

  it("writes each module's sentence and the plan's promise back, and leaves a content rule and every other field as they were", () => {
    const out = syncRules(stale, fixture, PROMISES);
    expect(out.faults).toEqual([]);
    expect(out.changed).toEqual(["rule echo.room", "promise 2"]);
    expect(out.file.rules).toEqual(agrees.rules.map((r) => (r.id === "content.kit" ? { ...r, text: "Old words." } : r)));
    expect(out.file.promises).toEqual(agrees.promises);
    expect(rulesFileFaults(out.file, fixture, EXAMPLES, PROMISES)).toEqual([]);
  });

  it("writes a module's sentence as the game's tuning plays it (rulesAt), as rulesFileFaults reads it", () => {
    const tuned = { ...cairn, rulesAt: () => cairn.rules.map((r) => (r.id === "cairn.work" ? { ...r, text: "A stack is worked top first." } : r)) };
    const game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: tuned, risk: echo } } };
    const out = syncRules(agrees, game, PROMISES);
    expect(out.changed).toEqual(["rule cairn.work"]);
    expect(out.file.rules.find((r) => r.id === "cairn.work")?.text).toBe("A stack is worked top first.");
    expect(rulesFileFaults(out.file, game, EXAMPLES, PROMISES)).toEqual([]);
  });

  it("refuses a file rule no module states, a module rule the file lacks, and a plan with another count of promises", () => {
    const file: RulesFile = { ...agrees, rules: [...agrees.rules.filter((r) => r.id !== "echo.hear"), { ...agrees.rules[0]!, id: "cairn.gone" }] };
    expect(syncRules(file, fixture, [...PROMISES, "One more."]).faults).toEqual([
      "rule cairn.gone: module cairn states no rule of that id; remove it from the file or give it back to the module",
      "rule echo.hear: module echo states it and the file lacks it; add it with its kind and its examples",
      "the plan makes 4 promises and the file holds 3; add or remove each with its rules and examples",
    ]);
  });
});

describe("rulesJson", () => {
  it("is two-space JSON with a last newline, which reads back as the file", () => {
    const text = rulesJson(agrees);
    expect(text.endsWith("}\n")).toBe(true);
    expect(text.split("\n")[1]).toBe('  "rules": [');
    expect(parseRulesFile(JSON.parse(text))).toEqual(agrees);
  });
});
