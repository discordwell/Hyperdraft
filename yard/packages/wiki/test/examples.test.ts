// The worked examples on a game's wiki (src/examples.ts): a script played on the real rules, told as a reader would tell
// it. That every example of the first game holds is its build's own check (build.test.ts).

import { expect, it } from "vitest";
import type { MechCheck, ModuleExample } from "@yard/core";
import { cardId, caseId } from "@yard/core";
import { noir } from "@yard/content-noir";
import { fixture } from "../../sim/test/contract/fixture.ts";
import type { ExampleStyle, ExampleWords } from "../src/examples.ts";
import { viewExample } from "../src/examples.ts";
import { wikiExamples } from "../src/examples/index.ts";

const setup: ModuleExample["setup"] = {
  case: caseId("scaffold_first"), difficulty: "regular", hp: 60, gold: 0, relics: [], flags: [], picks: [], enemies: { D: 1 }, mech: { cairn: { act: 1, stones: 10 } }, shuffles: [["S1", "G1"]],
  deck: [{ label: "S1", card: cardId("scaffold_strike"), upgraded: false }, { label: "G1", card: cardId("scaffold_guard"), upgraded: false }],
};
const example = (...script: ModuleExample["script"]): ModuleExample => ({ id: "x", title: "x", teaches: [], setup, script });
const height: MechCheck = { check: "observed", id: "cairn", at: "height", is: 2 }, stones = (is: number): MechCheck => ({ check: "carried", id: "cairn", at: "stones", is });
/** The cairn's words: its height as the screen shows it then, and nothing for what it carries. */
const words: ExampleWords = (c, at) => (c.check === "observed" && c.at === "height" ? `The cairn stands ${JSON.stringify((at.shown as { height: number }).height)} tall.` : null);

// Delve!, 2026-12-21: 20 pages opened with a "Now" that said nothing.
it("says what a module's check found in the game's words, and holds one it has no words for all the same", () => {
  const said = viewExample(fixture, example({ expect: [height, stones(10)] }), words);
  expect([said.ok, said.steps]).toEqual([true, [{ kind: "check", when: "now", sentences: ["The cairn stands 2 tall."], failed: [] }]]);
  expect(viewExample(fixture, example({ expect: [stones(10)] }), words)).toMatchObject({ ok: true, steps: [] });
  expect(viewExample(fixture, example({ expect: [stones(11)] }), words)).toMatchObject({ ok: false, steps: [{ failed: [expect.stringContaining("carried cairn.stones 10")] }] });
});

// The same day: "End the turn with {PickA}@0,{Cairn}@1", "Deck: Brace (BraceA)", "WolfA has 6 health".
it("tells a play in the game's sentence, and calls cards and foes what the screens call them", () => {
  const style: ExampleStyle = { act: (a, at) => (a.do === "endTurn" ? `Stack ${at.card("S1")} and ${at.card("G1")}.` : null), shown: true };
  const v = viewExample(fixture, example({ act: { do: "endTurn", payload: "{S1},{G1}" } }, { expect: [{ check: "enemyHp", enemy: "D", is: 27 }] }), words, style);
  const said = [...v.setup, ...v.steps.flatMap((s) => (s.kind === "act" ? [s.text, ...s.narration] : s.sentences))].join("\n");
  expect(said).toContain("Stack Scaffold Strike and Scaffold Guard.");
  expect(said).not.toMatch(/\{|@|\bS1\b|\bG1\b|\bD has\b/);
});

// Harrow, 2026-12-10: "Cases have more enemies now. Cases have more enemies now.", from a flag whose meaning is two sentences.
it("says no sentence twice in a row, and a flag by its meaning", () => {
  const lines = ["a-morning", "a-full-board"].flatMap((id) => ((v) => [...v.setup, ...v.steps.flatMap((s) => (s.kind === "act" ? [s.text, ...s.narration] : s.sentences)), ...v.caption])(viewExample(noir, wikiExamples.find((x) => x.id === id)!)));
  expect(lines.join("\n")).toContain(Object.entries(noir.content.flags).find(([id]) => id === "word_out")![1].meaning);
  expect(lines.filter((l) => /(?:^|[.!?] )([^.!?]{8,}[.!?]) \1|\*\w+\*/.test(l))).toEqual([]);
});
