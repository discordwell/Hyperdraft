// Finding an entry by what a player types (src/find.ts; the owner, 2026-12-24: "I like search features").

import { describe, expect, it } from "vitest";
import type { Entries } from "../src/entries.ts";
import { noEntries } from "../src/entries.ts";
import { find, indexOf, shownOf, stem } from "../src/find.ts";

const wiki: Entries = {
  ...noEntries({ id: "tiny", title: "Tiny" }),
  cards: [
    { id: "low_wall", name: "Low Wall", kind: "Skill", tiers: [{ cost: "1", text: [{ text: "Gain 5 [[t:block|Block]]." }] }], does: ["block"], words: ["block"] },
    { id: "high_wall", name: "High Wall", kind: "Skill", tiers: [{ cost: "2", text: [{ text: "Gain 12 [[t:block|Block]]." }] }], does: ["block"], words: ["block"] },
    { id: "kettle", name: "Kettle", kind: "Attack", tiers: [{ cost: "1", text: [{ text: "Deal 7 damage. Gain 1 [[t:drag|Drag]]." }] }], does: ["damage"], words: ["drag"], looks: "a pot on a chain" },
  ],
  relics: [{ id: "lamp", name: "Lamp", text: "Your first card each turn costs 0." }],
  words: [
    { id: "block", name: "Block", short: "Takes hits for you.", asks: ["armor", "guard"] },
    { id: "drag", name: "Drag", short: "The higher it is, the less energy you get." },
  ],
  foes: [{ id: "crab", name: "Old Pincer", act: 1, role: "boss", health: { regular: "120" }, rule: "It shuts its shell every third turn.", looks: "a red crab", fights: ["beach"] }],
  fights: [{ id: "beach", name: "The Beach", act: 1, kind: "boss", rows: [{ foe: "crab", regular: { turns: [{ name: "Snap", signs: [{ sign: "hit", n: "9", say: "Hits you for 9" }] }] } }] }],
  asks: [
    { id: "does-block-stay", on: "t:block", q: "Does Block stay for the next turn?", a: "No. It is gone when your next turn starts.", also: ["does armor carry over"] },
    { id: "how-is-drag-lost", on: "t:drag", q: "How do I get rid of Drag?", a: "It goes down by 1 each turn." },
  ],
};
const index = indexOf(wiki);
const first = (line: string) => find(index, line)?.hits[0]?.doc.to;
const shown = (line: string) => { const f = find(index, line); return f === null ? null : shownOf(f); };

describe("what a player types", () => {
  it("finds a name whole, by its beginning, and with a slip in it", () => {
    expect([first("low wall"), first("kett"), first("ketle"), first("OLD PINCER")]).toEqual(["c:low_wall", "c:kettle", "c:kettle", "e:crab"]);
  });

  it("finds a thing by what it looks like, by a player's own word for it and by another game's", () => {
    expect([first("red crab"), first("pot on a chain"), first("armor"), first("guard")]).toEqual(["e:crab", "c:kettle", "t:block", "t:block"]);
  });

  // Regression (2026-12-24): "goon turn 3" found nothing at all, for no page of a foe has the words "turn" and "3".
  it("finds whoever is named whole, whatever else is written beside it", () => {
    expect([first("old pincer turn 3"), first("kettle or wall")]).toEqual(["e:crab", "c:kettle"]);
  });

  it("answers which cards give a thing with the word for it", () => {
    for (const q of ["which cards make block", "what gives block"]) expect([q, shown(q)!.groups[0]?.hits[0]?.doc.to]).toEqual([q, "t:block"]);
  });

  it("finds a card by the number on it", () => {
    expect(first("12 block")).toBe("c:high_wall");
  });

  it("answers a question with the one asked before, however it is put", () => {
    for (const q of ["does block carry over", "does armor stay until next turn", "will my shield still stay next turn?"]) {
      const s = shown(q)!;
      expect([q, s.asksFirst, s.asks[0]?.ask.id]).toEqual([q, true, "does-block-stay"]);
    }
    expect(shown("get rid of drag")!.asks[0]!.ask.id).toBe("how-is-drag-lost");
  });

  it("answers what a word means with the word itself", () => {
    const s = shown("what is drag")!;
    expect([s.asksFirst, s.groups[0]?.section, s.groups[0]?.hits[0]?.doc.to]).toEqual([false, "words", "t:drag"]);
  });

  it("finds nothing where there is nothing, and says so apart from an empty line", () => {
    expect(shown("zeppelin")).toEqual({ asks: [], asksFirst: false, groups: [], many: 0 });
    expect([find(index, ""), find(index, " ?! ")]).toEqual([null, null]);
  });

  it("knows a word under its endings", () => {
    expect(["hits", "berries", "cards", "ties", "blocked", "bus"].map(stem)).toEqual(["hit", "berry", "card", "tie", "block", "bus"]);
  });
});
