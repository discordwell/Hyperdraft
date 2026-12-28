// What the pages of the stops say, without drawing them.

import { expect, test, vi } from "vitest";
import { fading } from "../client/move/travels.ts";
import { type Fought, engine } from "../client/engine.ts";
import { piles } from "../client/face.ts";
import { GROUPS } from "../content/groups.ts";
import { run } from "../content/index.ts";
import type { CardInDeck, RunState } from "../rules/types.ts";
import { type Board, board } from "./board.ts";

// Her list of parts needs the kinds and not the drawing, which wants a browser.
vi.mock("../client/ship.ts", async () => ({ KINDS: (await import("../ship/kinds.ts")).MODELS, body: { high: 0.37, rise: () => 0 } }));


test("equal parts lie as one, and apart where going home would leave something else", () => {
  const card = (uid: string, id: string, from: string): CardInDeck => ({ uid, id, level: 0, way: null, from });
  const deck = [card("a", "palm", "start"), card("b", "palm", "start"), card("c", "palm", "port"), card("d", "sling", "start")];
  expect(piles(deck).map((p) => [p.card.uid, p.n])).toEqual([["a", 3], ["d", 1]]);
  expect(piles(deck, (c) => c.from).map((p) => [p.card.uid, p.n])).toEqual([["a", 2], ["c", 1], ["d", 1]]);
});

// 2026-12-24: the sky of the page she left drifts for ever, and a browser throws when that is asked to finish: her way stopped in the middle, with the page still shifted.
test("what she leaves behind is ended only where it has an end", () => {
  const lasts = (endTime: number): Animation => ({ effect: { getComputedTiming: () => ({ endTime }) } }) as unknown as Animation, drifts = lasts(Infinity), fades = lasts(300);
  expect(fading({ getAnimations: () => [drifts, fades] })).toEqual([fades]);
});

// Found 2026-12-24: lost to twelve ships that come by threes, the last page said "7 of 7 left", which was one of them.
test("the last page says of a boss how much was left after the last blow, and of one that is many ships how many, with those that have yet to come", () => {
  const { foes: all, arrives } = GROUPS["muster"]!, late = arrives!.slice(3);
  const near = (group: string, b: Omit<Board, "blood">): Fought["near"] | undefined => {
    const s = { ...run.newRun({ seed: 3, difficulty: "regular" }), place: { at: "fight", rank: "boss", group, then: [], fight: { ...board({ ...b, blood: 1, wounds: { 4: 9 } }), comes: late.map(({ turn }) => ({ kind: "muster", turn })) } } } as unknown as RunState;
    const r = engine.step(s, "f:end" as never); if (!r.ok) throw new Error(r.reason);
    return (r.log as readonly { readonly e: string }[]).flatMap((e) => (e.e === "fought" ? [e as Fought] : []))[0]?.near;
  };
  expect(near("muster", { hand: ["palm:9"], foes: [{ kind: "muster", hull: 5 }, "muster", "muster"], on: { a0: "f1" } })).toEqual({ left: 2 + late.length, of: all.length, ships: true });
  expect(near("usualChannels", { hand: ["palm:9"], foes: [{ kind: "usualChannels", hull: 90 }], on: { a0: "f1" } })).toMatchObject({ left: 90 - 9, of: 90 });
});
