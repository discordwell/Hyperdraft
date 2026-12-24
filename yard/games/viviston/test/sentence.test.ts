// Sentence, a boss of act 3 (asked for so, 2026-12-24): on the fourth turn and four turns after that a fifth of the hull it has left falls on her, and with the second fall it breaks.

import { expect, it } from "vitest";
import { Blocks } from "../client/fight/blocks.ts";
import { KINDS } from "../content/foes.ts";
import { onHard, piecesOf, type State } from "../fight/types.ts";
import { board, end, night, press } from "./board.ts";

/** What hangs over her now, all bays together. */
const over = (s: State): number => (s.foes[0]?.acts ?? []).reduce((n, a) => n + (a.t === "shot" ? (a.n ?? 0) : 0), 0);
const fifth = (s: State): number => Math.ceil(s.foes[0]!.hull / 5), due = (s: State): readonly number[] => [...new Set(s.foes[0]!.acts.map((a) => a.in ?? 0))];
const meet = (o: Partial<Parameters<typeof board>[0]> = {}): State => board({ hand: ["palm:1"], foes: ["sentence"], blood: 300, hits: 1.7, lights: 3, ...o });
const wait = (s: State, turns: number): State => Array.from({ length: turns }).reduce<State>((x) => end(x), s);
const worn = (s: State, hull: number): State => ({ ...s, foes: s.foes.map((f) => ({ ...f, hull })) });

it("falls on the fourth turn and on the eighth, each time with a fifth of its hull whatever the siege, says so from the first turn on, and breaks with the second", () => {
  let s = meet();
  for (const left of [3, 2, 1, 0, 3, 2, 1, 0]) {
    expect([due(s), over(s)]).toEqual([[left], fifth(s)]);
    const next = left > 0 || s.turn === 4 ? end(s) : night(s);
    expect(s.blood - next.blood).toBe(left > 0 ? 0 : over(s)); s = next;
  }
  expect(s.over).toBe("won");
});

it("a first fall that comes late puts the second off as well, which is always four turns after it", () => {
  const third = wait(meet(), 2), seen: (readonly [number, number, number])[] = []; let s: State = { ...third, foes: third.foes.map((f) => ({ ...f, still: 3 })) };
  while (s.over === null) { const next = s.turn === 10 ? night(s) : end(s); seen.push([s.turn, Math.max(s.foes[0]!.still, ...due(s)), Math.sign(s.blood - next.blood)]); s = next; }
  // The turn, in how many it falls, whether it does.
  expect(seen).toEqual([[3, 3, 0], [4, 2, 0], [5, 1, 0], [6, 0, 1], [7, 3, 0], [8, 2, 0], [9, 1, 0], [10, 0, 1]]); expect(s.over).toBe("won");
});

it("hands that are on it stay on it as it falls, and what is held before a bay takes its part of the blow", () => {
  const s = end(worn(wait(meet({ hand: ["palm:9", "palm:9"], crates: 1, on: { a0: "f1" } }), 2), 150)), free = end(s), held = end(press(s, "grab:a1:c0")), stops = Math.floor(fifth(free) / 5);
  expect(free.arms.map((a) => a.on)).toContain("f1");
  expect([s.blood - free.blood, s.blood - held.blood]).toEqual([fifth(free), fifth(free) - stops]); expect(stops).toBeGreaterThan(3);
});

it("whatever takes hull off it makes the blow smaller at once, and for each twelfth that is gone a block comes loose", () => {
  const s = meet({ hand: ["sling:9"], crates: 1, on: { a0: "c0" } }), { max } = s.foes[0]!, before = Math.floor((max * 11) / 12) + 2, was = worn(s, before), hit = press(was, "throw:c0:f1");
  expect(over(hit)).toBe(fifth(hit)); expect(over(hit)).toBeLessThan(fifth(was));
  expect(hit.things.filter((x) => x.kind === "wreck" && x.of === "sentence")).toHaveLength(1);
});

it("comes apart in seven pieces on Hard, no more than one in a turn: what is over is lost, and the next turn takes the next", () => {
  const strong = (s: State): State => ({ ...s, arms: s.arms.map((a) => ({ ...a, on: "f1", grip: 999 })) }), left = [480, 400, 320, 240];
  expect(end(strong(meet())).over).toBe("won");
  let s = meet({ hard: true });
  // With each of them go two of its blocks.
  for (const [i, hull] of left.entries()) { s = end(strong(s)); expect([s.foes[0]!.hull, s.foes[0]!.memo["loose"]]).toEqual([hull, 2 * (i + 1)]); }
  // Less than a piece leaves the rest of it for the next turn, and no more.
  s = end({ ...strong(s), arms: s.arms.map((a) => ({ ...a, on: "f1", grip: 30 })) }); expect(s.foes[0]!.hull).toBe(210);
  s = end(strong(s)); expect(s.foes[0]!.hull).toBe(160);
});

it("says of a ship in pieces how many are gone, and what this turn can still take: never more than is left of one, and nothing once it has taken that", () => {
  const hard = onHard(KINDS["sentence"]!), at = (hull: number, lost: number) => piecesOf(hard, { hull, lost, max: 560 });
  expect(piecesOf(KINDS["sentence"]!, { hull: 560, lost: 0, max: 560 })).toBeNull();
  expect([at(560, 0), at(510, 50), at(480, 80), at(480, 0), at(400, 30), at(30, 0), at(0, 30)].map((q) => [q!.gone, q!.left])).toEqual([[0, 80], [0, 30], [1, 0], [1, 80], [2, 0], [6, 30], [7, 0]]);
});

it("in pieces its wall goes column by column, from its ends to the middle, and the number stands on the one at stake", () => {
  const room = { w: 1728, h: 934, bar: 55, k: 1, foot: 430 }, seen: number[] = [];
  for (let gone = 0; gone < 7; gone++) {
    const all = { many: 7, gone, of: 80, left: 50 }, wall = new Blocks(() => all), at = { x: 0, y: 0 }, two = [wall.cell(2 * gone, at, room), wall.cell(2 * gone + 1, at, room)];
    expect(two.map((q) => Math.round(q.x))).toEqual([0, 1].map(() => Math.round(wall.aside(room)))); expect(two[0]!.y).toBeLessThan(two[1]!.y); seen.push(Math.round(wall.aside(room) / wall.piece(room)!));
    // Once it is gone what was said of it is where it was.
    expect(new Blocks(() => ({ ...all, gone: gone + 1, left: 0 })).aside(room)).toBe(wall.aside(room));
  }
  expect(seen).toEqual([-3, 3, -2, 2, -1, 1, 0]); expect(new Blocks(() => null).aside(room)).toBe(0);
});
