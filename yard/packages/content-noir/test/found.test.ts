// What he finds in a case (src/story/found.ts): each answer belongs to a step of its case, and is short enough to be
// read while the fight goes on.

import { expect, it } from "vitest";
import type { CaseId } from "@yard/core";
import { content, noirStory } from "../src/index.ts";
import { found, heard } from "../src/story/found.ts";

it("answers only steps its case has, each in seven words and 56 letters at the most", () => {
  const wrong = Object.entries(found).flatMap(([id, steps]) => {
    const c = content.cases[id as CaseId];
    const keys = c === undefined ? [] : [...c.beats.flatMap((b) => b.steps), ...(c.optional === null ? [] : [c.optional])].map((s) => s.key as string);
    return Object.entries(steps).filter(([key, text]) => !keys.includes(key) || text.length > 56 || text.split(" ").length > 7 || text === "").map(([key, text]) => `${id}.${key}: ${text}`);
  });
  expect(wrong).toEqual([]);
});

it("leaves at most four lines on a case's receipt", () => {
  // Of a beat that any one of its steps closes, one run answers one.
  const lines = (id: string, steps: object): number => {
    const beats = content.cases[id as CaseId]?.beats ?? [];
    const either = beats.filter((b) => b.any === true).map((b) => b.steps.filter((s) => s.key in steps).length);
    return Object.keys(steps).length - either.reduce((n, k) => n + Math.max(0, k - 1), 0);
  };
  expect(Object.entries(found).filter(([id, steps]) => lines(id, steps) > 4)).toEqual([]);
});

// A stranger's note (2026-12-23): the gray Packard, the gentleman Dot feared and the reporter's notebook were spoken once
// and written nowhere. The casebook finds a line by the words that were said, so words that change take it along.
it("writes down only what somebody says as a case closes, in 56 letters at the most", () => {
  const said = new Set(noirStory.cases.flatMap((c) => [c, ...(c.swap ?? []).map((s) => s.then)].flatMap((w) => [w.cracked.join(" "), (w.passed ?? []).join(" ")])));
  expect(Object.entries(heard).filter(([words, text]) => !said.has(words) || text === "" || text.length > 56)).toEqual([]);
});
