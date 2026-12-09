// The X4c check (ask T4-tier-word): the client template's card face (harness/scaffold/client/table.tsx `faceOf`) reads
// a card's tier as core's `tierMark` says it, but no test held it: a plant that put the bare name back in its title
// passed every test. A tier the game words is in the title, and the frame draws no upgrade mark; with no word, the "+"
// marks are the title's but the last, which the frame draws as its own mark.

import { describe, expect, it } from "vitest";

const { faceOf } = await import("../../../harness/scaffold/client/table.tsx");

const face = (tierMark: { readonly word: string | null; readonly plus: number }) =>
  ({ card: "pick", name: "Pick", type: "attack", rarity: "starter", cost: null, symbols: [], upgraded: true, tier: 1, tierMark, text: "Hit 5.", upgrade: null, uid: 3 }) as never;

describe("the client template's card face reads a card's tier", () => {
  it("by the game's word in the title, with no upgrade mark", () => {
    expect(faceOf(face({ word: "slate", plus: 0 }))).toMatchObject({ title: "Pick (slate)", upgraded: false });
  });
  it("by its + marks, the last drawn by the frame", () => {
    expect(faceOf(face({ word: null, plus: 0 }))).toMatchObject({ title: "Pick", upgraded: false });
    expect(faceOf(face({ word: null, plus: 1 }))).toMatchObject({ title: "Pick", upgraded: true });
    expect(faceOf(face({ word: null, plus: 2 }))).toMatchObject({ title: "Pick+", upgraded: true });
  });
});
