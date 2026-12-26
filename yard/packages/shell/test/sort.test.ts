// The shared look at the draw pile, its pure part (ui/sort.ts): reading a look off a chassis observation, moving a
// card, the answer's key, and the page's gesture for any answer, made as the panel takes clicks (ui/Sort.tsx: a click
// lifts a card, a click on a place puts it there, a discard switch marks it).

import { describe, expect, it } from "vitest";
import type { Gesture } from "../src/page.ts";
import type { SortCardView } from "../src/ui/sort.ts";
import { keptOf, lookIn, moveTo, placeOver, sortChoiceOf, sortGesture, sortKey, sortSel } from "../src/ui/sort.ts";

const card = (uid: number, name = `Card ${uid}`): SortCardView => ({ uid, card: `c${uid}`, name, type: "skill", rarity: "common", cost: 1, text: "Do a thing.", tierMark: { word: null, plus: 0 } });
const obs = (window: SortCardView[], revealed: SortCardView[]) => ({ screen: { view: "encounter", pending: { choice: "scryPlace", window, revealed, shuffledAt: null, by: null } } });

/** The panel's order and discards after a gesture's clicks, as Sort.tsx takes them; the key DONE sends at the end. */
function play(shown: readonly number[], g: Gesture): string {
  let order = [...shown];
  const out = new Set<number>();
  let lifted: number | null = null;
  const steps = g.kind === "steps" ? g.steps : [g];
  let sent = "";
  for (const s of steps) {
    if (s.kind !== "click") throw new Error(`a ${s.kind} in a look's gesture`);
    const c = /data-sort-card="(\d+)"/.exec(s.at);
    const d = /data-sort-discard="(\d+)"/.exec(s.at);
    const p = /data-sort-place="(\d+)"/.exec(s.at);
    if (c !== null) {
      // Regression (2026-12-24): a place lies over every card once one is lifted, and a run played by machine pressed for the card under it.
      if (lifted !== null) throw new Error(`a place lies over the card ${c[1]} while ${lifted} is lifted`);
      lifted = Number(c[1]);
    } else if (p !== null) {
      if (lifted === null) throw new Error("a place is there only while a card is lifted");
      order = moveTo(order, lifted, Number(p[1]));
      lifted = null;
    } else if (d !== null) {
      const uid = Number(d[1]);
      // A phone's two rows show it on the lifted card alone; a press on it puts the card down.
      if (lifted !== uid) throw new Error(`the switch of ${uid} may not be in sight`);
      if (out.has(uid)) out.delete(uid);
      else out.add(uid);
      lifted = null;
    } else if (s.at.startsWith(sortSel.done)) sent = sortKey(order, out);
    else throw new Error(`no part of the look is ${s.at}`);
  }
  return sent;
}

describe("the shared look, its pure part", () => {
  // The owner, 2026-12-24, of every game in which something is carried: "The thing's own middle decides the place", and "Let go anywhere else, it goes home".
  it("a card dragged is over the place its middle is over, the end ones a little past their edge, and over none clear of the row", () => {
    const row = { n: 3, across: 3, pitch: 150, down: 0, w: 120, h: 170 };
    expect([0, 70, 80, 220, 230, 300].map((dx) => placeOver(row, 0, dx, 0))).toEqual([0, 0, 1, 1, 2, 2]);
    expect([-70, -80, 0, 80].map((dx) => placeOver(row, 1, dx, 20))).toEqual([1, 0, 1, 2]);
    expect([0, 110, 125].map((dx) => placeOver(row, 2, dx, 0))).toEqual([2, 2, null]);
    expect([0, -140, 140, -150, 150].map((dy) => placeOver(row, 1, 0, dy))).toEqual([1, 1, 1, null, null]);
  });

  it("answers with the kept cards front first, as core's key, and reads such a key back", () => {
    expect(sortKey([3, 1, 2], new Set([1]))).toBe("scryPlace:3,2");
    expect(sortKey([3, 1], new Set([1, 3]))).toBe("scryPlace:");
    expect(keptOf("scryPlace:3,2")).toEqual([3, 2]);
    expect(keptOf("scryPlace:")).toEqual([]);
    expect(keptOf("play:3")).toBeNull();
  });

  it("makes every answer of a look by clicks on the panel, the answer it opens on by DONE alone", () => {
    const look = sortChoiceOf(obs([card(4)], [card(7), card(2)]))!;
    const shown = [4, 7, 2];
    const answers = ["scryPlace:4,7,2", "scryPlace:2,4,7", "scryPlace:7", "scryPlace:", "scryPlace:2,7,4", "scryPlace:7,4"];
    for (const key of answers) {
      const g = sortGesture(look, key)!;
      expect(play(shown, g), key).toBe(key);
    }
    expect(sortGesture(look, "scryPlace:4,7,2")).toEqual({ kind: "click", at: `${sortSel.done}[data-action-key="scryPlace:4,7,2"]` });
    // Only the cards shown, each once.
    expect(sortGesture(look, "scryPlace:9")).toBeNull();
    expect(sortGesture(look, "scryPlace:4,4")).toBeNull();
    expect(sortGesture(look, "endTurn:")).toBeNull();
  });
});

describe("a look in a game's own observation, and its line", () => {
  // Regression (the check of the look, 2026-12-20): the look was read off the chassis's observation shape alone, so a
  // game whose observation wraps it (as a field, `inner`) drew no look, and a card of its that looked would have locked
  // the fight as Sneak Peek did.
  it("reads the look through the game's way to the chassis's observation, and off the observation itself without one", () => {
    const inner = obs([], [card(7), card(2)]);
    expect(lookIn({}, { inner })).toBeNull();
    expect(lookIn({ sort: { observation: (o: { inner: unknown }) => o.inner } } as never, { inner } as never)?.cards.map((c) => c.uid)).toEqual([7, 2]);
    expect(lookIn({}, inner as never)?.cards.map((c) => c.uid)).toEqual([7, 2]);
    expect(lookIn({}, null)).toBeNull();
  });
});
