// A game's rules are proved by examples that play them, and each game's file of rules is held to its modules, its examples and
// its plan. A proof that cannot fail proves nothing: every way one can be wrong is found (KEPT.md, promise 10).

import { describe, expect, it } from "vitest";
import type { ExampleSetup, MechCheck, ModuleExample, RuleEntry, RulesFile } from "../src/index.ts";
import { cardId, caseId, parseRulesFile, rulesFileFaults, rulesJson, runExample, syncRules } from "../src/index.ts";
import { MASON, cairn, echo, fixture } from "../../sim/test/contract/fixture.ts";

const PROMISES = ["A stack is worked bottom first.", "A kit is its own."];
const EXAMPLES = ["stack", "twice", "strike", "stands", "hear", "room", "kit"].map((id) => ({ id }));
const entry = (id: string, examples: readonly string[], more: Partial<RuleEntry> = {}): RuleEntry => {
  const by = id.split(".")[0]!;
  return { id, by, text: [...cairn.rules, ...echo.rules].find((r) => r.id === id)?.text ?? "The kit takes one thing.", kind: "behaviour", examples, ...more };
};
const file: RulesFile = {
  rules: [entry("cairn.stack", ["stack", "twice"], { kind: "stacks", twice: "twice" }), entry("cairn.work", ["strike"]), entry("cairn.stands", ["stands"]), entry("echo.hear", ["hear"]), entry("echo.room", ["room"]), entry("content.kit", ["kit"])],
  promises: [{ n: 1, text: PROMISES[0]!, rules: ["cairn.stack"], examples: ["twice"] }, { n: 2, text: PROMISES[1]!, rules: [], examples: [], test: "test/kit.test.ts: promise 2" }],
};
const rules = (id: string, c: Partial<RuleEntry>): RulesFile => ({ ...file, rules: file.rules.map((r) => (r.id === id ? { ...r, ...c } : r)) });
const promise = (n: number, c: object): RulesFile => ({ ...file, promises: file.promises.map((p) => (p.n === n ? { ...p, ...c } : p)) });

describe("a file of rules", () => {
  it("that agrees has no fault, and reads back as it was written", () => {
    expect(rulesFileFaults(file, fixture, EXAMPLES, PROMISES)).toEqual([]);
    expect(parseRulesFile(JSON.parse(rulesJson(file)))).toEqual(file);
  });
  it.each<[string, RulesFile, RegExp]>([
    ["another sentence than the module's", rules("echo.room", { text: "A room waits." }), /echo\.room.*echo says/],
    ["a rule its module has not", rules("echo.room", { by: "cairn" }), /cairn.*no echo\.room/],
    ["a module the game has not", rules("content.kit", { by: "kit" }), /kit, which is neither/],
    ["a rule left out", { ...file, rules: file.rules.filter((r) => r.id !== "echo.hear") }, /echo\.hear, which the file lacks/],
    ["a rule twice", { ...file, rules: [...file.rules, file.rules[1]!] }, /cairn\.work is listed 2 times/],
    ["a rule nothing plays", rules("cairn.stands", { examples: [] }), /cairn\.stands names no example/],
    ["an example there is not", rules("cairn.stands", { examples: ["fallen"] }), /fallen, which the pack does not export/],
    ["a stacking rule played once", { ...file, rules: file.rules.map((r) => (r.id === "cairn.stack" ? entry(r.id, r.examples, { kind: "stacks" }) : r)) }, /cairn\.stack.*twice/],
    ["a rule of piles never played across a shuffle", rules("cairn.stands", { kind: "pile" }), /cairn\.stands.*shuffle/],
    ["another promise than the plan's", promise(1, { text: "Another." }), /promise 1 says/],
    ["a promise nothing shows", promise(1, { rules: [], examples: [] }), /promise 1 names no/],
    ["a promise shown by a test of another", promise(2, { test: "test/kit.test.ts: promise 21" }), /does not name promise 2/],
  ])("with %s is found out", (_what, bad, says) => {
    expect(rulesFileFaults(bad, fixture, EXAMPLES, PROMISES)).toEqual(expect.arrayContaining([expect.stringMatching(says)]));
  });
  it("is brought back to the game's sentences, and a rule that no module states is asked about", () => {
    const stale = { ...rules("echo.room", { text: "Old words." }), promises: promise(1, { text: "Old." }).promises };
    expect(syncRules(stale, fixture, PROMISES)).toMatchObject({ file, faults: [], changed: ["rule echo.room", "promise 1"] });
    expect(syncRules(rules("cairn.stands", { id: "cairn.gone" }), fixture, PROMISES).faults).toEqual([expect.stringContaining("cairn.gone"), expect.stringContaining("cairn.stands")]);
  });
  it("that is no such file is refused, with every reason", () => {
    const bad = parseRulesFile({ rules: [{ id: "a.one", by: "a", text: "", kind: "always", examples: "x", note: 1 }, 7], promises: [{ n: 0, text: "p", rules: [], examples: [] }], extra: true });
    expect("faults" in bad && bad.faults).toHaveLength(7);
  });
});

describe("an example", () => {
  const card = (label: string, id: string, tier?: number) => ({ label, card: cardId(id), upgraded: false, ...(tier === undefined ? {} : { tier }) });
  const setup: ExampleSetup = {
    case: caseId("scaffold_first"), difficulty: "regular", hp: 60, gold: 0, relics: [], flags: [], picks: [], enemies: { D: 1 },
    deck: [...["S1", "S2", "S3"].map((l) => card(l, "scaffold_strike", 2)), card("G1", "scaffold_guard"), card("G2", "scaffold_guard")],
    shuffles: [["S1", "S2", "S3", "G1", "G2"]], mech: { cairn: { act: 1, stones: MASON } },
  };
  const found = (script: ModuleExample["script"], over: Partial<ExampleSetup> = {}) => runExample(fixture, { id: "x", title: "x", teaches: [], setup: { ...setup, ...over }, script }).failures.map((f) => f.actual);
  const turn = (payload: string) => ({ act: { do: "endTurn", payload } }) as const, hub = (payload: string) => ({ do: "hub", id: "cairn", payload }) as const;

  it.each<[string, MechCheck, MechCheck]>([
    ["a card's tier", { check: "tier", card: "S1", is: 2 }, { check: "tier", card: "S1", is: 0 }],
    ["what a module shows", { check: "observed", id: "echo", at: "owed", is: 0 }, { check: "observed", id: "echo", at: "owed", is: 5 }],
    ["what it carries", { check: "carried", id: "cairn", at: "stones", is: MASON }, { check: "carried", id: "cairn", at: "stones", is: 0 }],
    ["what it foretells", { check: "forecast", payload: "{G1},{S1}", fires: ["G1@0:0", "S1@1:2"] }, { check: "forecast", payload: "{G1},{S1}", fires: ["S1@1:2"] }],
    ["what it refuses", { check: "refused", payload: "{S1}", is: null }, { check: "refused", payload: "{S1},{S1}", is: null }],
  ])("that no longer agrees on %s fails, and one that does passes", (_what, right, wrong) => {
    expect([found([{ expect: [right] }]), found([{ expect: [wrong] }]).length]).toEqual([[], 1]);
  });
  it("plays the fight and the stop after it as the game does", () => {
    const won = [turn("{S1},{S2},{S3}"), { expect: [{ check: "ended", result: "victory" }, { check: "can", do: hub("{S1}"), is: false }] }] as const;
    expect(found([...won, { act: hub("{G1}") }, { expect: [{ check: "tier", card: "G1", is: 1 }, { check: "events", id: "cairn", are: ["raised:1"] }] }])).toEqual([]);
    expect(found([...won, { expect: [{ check: "events", id: "cairn", are: [] }, { check: "can", do: hub("{G1}"), is: false }, { check: "observed", id: "cairn", at: "", is: null }] }])).toHaveLength(3);
    expect(found([...won, { act: hub("{S1}") }]).at(-1)).toMatch(/^rejected/);
  });
  it("whose fight cannot be set up fails, and says why", () => {
    for (const over of [{ act: 3 as const }, { mech: { mason: 1 } }, { rolls: [{ key: "echo/{enc}/1", index: 0 }, { key: "echo/scaffold_first/1", index: 1 }] }]) expect(found([], over)).toEqual([expect.stringMatching(/^setup failed: /)]);
  });
});
