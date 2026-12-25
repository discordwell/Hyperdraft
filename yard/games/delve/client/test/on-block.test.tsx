// What lies on a block of her row has one place there and one kind of sign (client/on-block.tsx, 2026-12-24): what is said of
// each, where it stands on a desk and on a phone, and what of it the Work as laid changes.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { act3FightId } from "../../content/act3/index.ts";
import { rowOf } from "../../mechanics/course/row.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import client from "../index.tsx";
import { bareOver, lyingListed, lyingOn, lyingWidth } from "../on-block.tsx";
import type { DelveState, Shape } from "../shape.tsx";

const BOXES = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } } as const;
function render(state: DelveState, box: keyof typeof BOXES): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const b = boxFor(BOXES[box], box);
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}
/** One of each: sand, ice, a stone, marks under a laid Hammer, a drilled hole under a laid Pick, a flaw, marks under a wall, and marks where the ore is. */
function six(): DelveState {
  const f = foeFight([{ key: "hod" }], [{ stands: "flaws" }, null, null, "hammer", "pick", null, { stands: { kind: "wall", health: 24 } }, null], {
    len: 8, lit: true,
    before: (es, c) => void Object.assign((Object.assign(c.built.find((b) => b.card === "delve_flaws")!, { at: -1, width: 0 }), c), { sand: { "0": 2 }, rime: { n: 1, until: es.enc.turn, at: [1] }, stones: { "2": 99 }, marks: { "3": 2, "6": 3, "7": 1 }, holes: { "4": 3 }, shines: [5] } satisfies Partial<CourseState>),
  });
  return { inner: f.s, row: [...rowOf(f.payload)!] };
}
const EACH = [["sand", "2"], ["ice", undefined], ["stone", undefined], ["marks", "2"], ["hole", "3"], ["flaw", undefined], ["marks", "3"], ["marks", "1"]];
/** The signs of a page in order: which, its number, and whether it stands in the row of marks over its block. */
function signs(page: string) {
  const over = [...page.matchAll(/data-marks-at="(\d+)"[^>]*><span data-on-block="(\d+)"/g)].map((m) => Number(m[2]));
  const all = [...page.matchAll(/data-on-block="(\d+)"[^>]*><span[^>]*?data-lies="(\w+)"(?: data-lies-n="(\d+)")?/g)].map((m) => ({ at: Number(m[1]), is: [m[2], m[3]] })).sort((a, b) => a.at - b.at);
  return { over: over.sort((a, b) => a - b), each: all.map((x) => x.is) };
}

describe("what lies on a block", () => {
  it("has its sign on a bare block of a desk, and at the left end of the row over one with a card or a thing on it", () => {
    const { over, each } = signs(render(six(), "desk"));
    expect(each).toEqual(EACH);
    expect(over).toEqual([3, 4, 6]);
  });

  it("has it in the row over every block of a phone, where a tap on the block, or on the card there, lists it by name", () => {
    const page = render(six(), "phone"), { over, each } = signs(page);
    expect(each).toEqual(EACH);
    expect(over).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    const lists = (at: number) => new RegExp(`data-lists="([^"]*)"[^>]*data-block="${at}"`).exec(page)?.[1] ?? "";
    expect([0, 1, 2, 5, 6, 7].map(lists)).toEqual([0, 1, 2, 5, 6, 7].map((at) => expect.stringContaining(["Sanded", "Frozen", "A stone", "", "", "A flaw", "Keld&#x27;s marks", "Keld&#x27;s marks"][at]!)));
    expect(page).toMatch(/data-lists="[^"]*Keld&#x27;s marks[^"]*"[^>]*data-card-zone="block:3"/);
    expect(page).toMatch(/data-lists="[^"]*Drilled[^"]*"[^>]*data-card-zone="block:4"/);
    // A stone is said once, by the words every stone has.
    expect(lists(2).match(/stone/g)).toHaveLength(1);
  });

  // A promise of the game, that what a foe does is seen before WORK: a card laid on the block hid the stone that falls there
  // once the card has gone, and only pointing at it told (2026-12-25, seen in The Low Gallery on Hard).
  it("has the sign of a stone that will fall there over the card that lies on it", () => {
    const f = foeFight([{ key: "delver2" }, { key: "hod" }], ["pick", "pick", { stands: { kind: "wall", health: 90 } }, "pick"], { hard: true, lit: true, len: 6, room: act3FightId(307) });
    const page = (box: keyof typeof BOXES) => signs(render({ inner: f.s, row: [...rowOf(f.payload)!] }, box));
    expect([page("desk"), page("phone")].map((x) => x.over)).toEqual([[0, 1], [0, 1]]);
  });

  it("says what the Work as laid makes of it only where that is another number, or is not there yet", () => {
    const b = { rime: false }, now = { ...b, marks: 2, hole: 3 };
    expect(lyingOn(now, { ...now, marks: 3, sand: 2 })).toEqual([{ kind: "hole", now: { n: 3 } }, { kind: "marks", now: { n: 2 }, then: { n: 3 } }, { kind: "sand", then: { n: 2 } }]);
    // Ice that thaws and a stone that breaks say so themselves.
    expect(lyingOn({ rime: true, thaws: 3, stone: true }, b)).toEqual([{ kind: "ice", now: { n: 3 } }, { kind: "stone", now: { n: null } }]);
    expect(lyingListed(lyingOn({ rime: true, thaws: 3 }), false)).toEqual([{ glyph: "ice", n: 3, title: "Frozen", line: "Nothing can be laid here this turn. As it thaws, it gives every foe 3 Cracks." }]);
  });

  it("goes without its numbers on a phone where several find no room over the block, and never alone", () => {
    const one = lyingOn({ rime: false, marks: 12 }), three = lyingOn({ rime: false, marks: 2, hole: 3, sand: 2 });
    expect([bareOver(one, 10), bareOver(three, 50), bareOver(three, 200)]).toEqual([false, true, false]);
    expect(lyingWidth(three, true, true)).toBeLessThan(60);
  });
});
