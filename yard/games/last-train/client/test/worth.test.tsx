// Which places of a held card are marked as the ones that matter more (worth.ts).

import { describe, expect, it } from "vitest";
import { worthMore } from "../worth.ts";

const more = (places: Readonly<Record<string, readonly number[]>>): readonly string[] => [...worthMore(new Map(Object.entries(places)))];

describe("the places that matter more than another", () => {
  it("are none where all are alike", () => expect(more({ a: [1, 2], b: [1, 2] })).toEqual([]));
  it("are those that leave more of something and less of nothing", () => expect(more({ a: [1, 2], b: [1, 5], c: [1, 5], d: [0, 5] })).toEqual(["b", "c"]));
  it("are both where one leaves more of one thing and one of another", () => expect(more({ a: [3, 1], b: [1, 3], c: [1, 1] })).toEqual(["a", "b"]));
  it("are none where one thing is given up for another", () => expect(more({ a: [3, 1], b: [1, 3] })).toEqual([]));
});
