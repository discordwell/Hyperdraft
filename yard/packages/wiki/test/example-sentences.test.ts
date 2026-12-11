// A worked example says each thing once (Her Mark 4d, item 4). The page put a flag's meaning in place of its id one
// sentence at a time, so a meaning of two sentences came back whole and its second sentence was said again: "Flag set:
// Word is out that you're looking for Dot. Cases have more enemies now. Cases have more enemies now." on the morning of
// day 5 and the full board of day 6, where Act 1's calendar sets word_out (rule 185).

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { viewExample } from "../src/examples.ts";
import { wikiExamples } from "../src/examples/index.ts";
import { fullBoard, morning } from "../src/examples/run.ts";

/** A sentence said twice in a row: "X. X." */
const TWICE = /(?:^|[.!?] )([^.!?]{8,}[.!?]) \1/;

/** Every line of an example's page: its setup, each step's narration and checks, and its result. */
function linesOf(ex: (typeof wikiExamples)[number]): string[] {
  const v = viewExample(noir, ex);
  return [...v.setup, ...v.steps.flatMap((st) => (st.kind === "act" ? [st.text, ...st.narration] : st.sentences)), ...v.caption];
}

describe("a worked example says each thing once", () => {
  it("the calendar's flag on the morning of day 5 and the full board of day 6: its meaning once, with no id", () => {
    const meaning = noir.content.flags["word_out" as keyof typeof noir.content.flags]!.meaning;
    for (const ex of [morning, fullBoard]) {
      const setup = viewExample(noir, ex).setup.join(" ");
      for (const sentence of meaning.split(/(?<=\.) /)) expect(setup.split(sentence.replace(/\.$/, "")).length - 1, setup).toBe(1);
      expect(setup).not.toMatch(/\*\w+\*/);
    }
  });

  it("no example's page says a sentence twice in a row", () => {
    const bad = wikiExamples.flatMap((ex) => linesOf(ex).filter((l) => TWICE.test(l)).map((l) => `${ex.id}: ${l}`));
    expect(bad).toEqual([]);
  });
});
