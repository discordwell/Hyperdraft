// What he finds in a case (src/story/found.ts): each answer belongs to a step of its case, and is short enough to be
// read while the fight goes on.

import { expect, it } from "vitest";
import type { CaseId } from "@yard/core";
import { content } from "../src/index.ts";
import { found } from "../src/story/found.ts";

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
