// What is picked up shows every place that takes it (docs/yard/BRIEF.md, 5.148): the strips of gold, the two halves of the landing, and the piano's front, which is its ends.

import { expect, test } from "vitest";
import { TABLE } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { endsOf, goldAt, placesOf, sendsHome, tried } from "../../fight/board.tsx";
import { layIn } from "../../fight/moves.ts";
import { act, landing } from "../../test/landing.ts";
import { FightPage } from "../fight.tsx";
import { RUN, drawn } from "./drawn.tsx";

const board = { x: 16, y: 60, w: 1408, h: 450 };

test("gold lies under whoever takes the key, and along the lid, aslant as it is, for one that goes anywhere", () => {
  const f = landing([7, 3], [["sitter", 1, 100], ["keeper", 6, 100]]), l = layIn(board);
  const [his, hers] = f.who.map((w) => goldAt(f, board, `who-${w.uid}`, [])[0]!);
  expect(his!.x).toBeLessThan(hers!.x);
  expect(his!.y).toBeLessThan(hers!.y);
  const [lid] = goldAt(f, board, TABLE, []);
  expect(lid!.x).toBeCloseTo((l.x[0] + l.x[1]) / 2);
  expect(lid!.w).toBeGreaterThan(l.x[1] - l.x[0]);
  expect(lid!.turn).toBeCloseTo(his!.turn);
});

test("a key that asks which end goes to the half its middle is on, however high or low it is let go", () => {
  // On a phone the key lay over her end and went home, for the finger was over the box round it (12-24).
  const table = { x: 0, y: 48, w: 844, h: 160 }, [his, hers] = endsOf({ x: 16, y: 0, w: 1400, h: 450 }, 0.59, table);
  expect([his!.rect.y, his!.rect.h, hers!.rect.y, hers!.rect.h]).toEqual([48, 160, 48, 160]);
  expect(his!.rect.x + his!.rect.w).toBeCloseTo(hers!.rect.x);
  expect(his!.rect.w + hers!.rect.w).toBeCloseTo(844);
});

test("a rung where somebody goes home is another one than a rung where nobody does", () => {
  const f = landing([7, 7], [["sitter", 6, 10]]);
  expect([sendsHome(f, "lift:1=6"), sendsHome(f, "lift:1=2")]).toEqual([false, true]);
});

test("each half of the piano's front takes hold of its end, beside the grip", () => {
  const page = drawn({ w: 1440, h: 800 }, "desk", (props) => <FightPage {...props} />, {}, RUN.fight());
  expect(page.match(/data-front="[01]"/g)).toEqual(['data-front="0"', 'data-front="1"']);
});

test("a key that was only pressed goes to the piano or to who stands on it, and not to the bare wall under it", () => {
  // On a phone a tap on the wall put the crate on at his end, unasked (a marker, 12-24). The wall begins under the piano's wheels.
  const table = { x: 0, y: 48, w: 844, h: 200 }, k = 0.59, r = { x: 16, y: 0, w: 1400, h: 450 }, l = layIn(r);
  for (const h of [[7, 7], [7, 3], [2, 7]] as const) for (const [e, { rect }] of endsOf(r, k, table, h).entries()) {
    const lid = (l.floor - 38 - ((h[e]! + (h[0] + h[1]) / 2) / 2) * l.u - 62) * k, wall = (l.floor - 38 - Math.min(h[e]!, (h[0] + h[1]) / 2) * l.u + 50) * k;
    expect([h, e, rect.y < lid && rect.y + rect.h > lid, rect.y + rect.h > wall]).toEqual([h, e, true, false]);
  }
});

test("the end that is taken up for nothing says so on the piano, and by an arrow whoever fell off is seen to get on at the other end", () => {
  const page = (fight: unknown): string => drawn({ w: 1440, h: 800 }, "desk", (props) => <FightPage {...props} />, {}, ((run) => ({ ...run, place: { ...run.place, fight } }) as typeof run)(RUN.fight()));
  const f = landing([7, 7], [["sitter", -1, 100], ["night", 2, 100]], ["heave", "useful"]);
  f.hand = ["c1", "c2"];
  expect([page(f).includes("data-free"), page(f).includes("data-rounds")]).toEqual([false, false]);
  expect(page(act(f, "play:c1@e1")).match(/data-free="[01]"/g)).toEqual(['data-free="1"']);
  const fell = { ...f, stay: { ...f.stay, across: 1 }, who: f.who.map((w) => (w.id === "sitter" ? { ...w, fell: true, plan: { do: "on", end: 0 } } : w)) };
  expect(page(fell).match(/data-rounds="[^"]*"/g)).toEqual(['data-rounds="w1&gt;0"']);
  // Three weights are carried for her, and are seen as three.
  expect(page(act(f, "play:c2")).match(/data-below/g)).toHaveLength(3);
});

test("what the widow plays now, because she was let, stands over the others while the key is held over her", () => {
  const f = landing([7, 7], [["widow", 1, 100], ["night", 6, 100]], ["afteryou"]);
  f.hand = ["c1"];
  const then = tried(f, "play:c1@w1");
  expect([then.left, Object.keys(then.how)]).toEqual([{ w1: 100, w2: 112 }, ["w2"]]);
});

test("three who fell and stand close together are each taken where he is seen, as two on neighbouring seats are", () => {
  const f = landing([7, 7], [["night", -1, 100], ["keeper", -1, 100], ["aunt", -1, 100], ["sitter", 6, 100], ["widow", 7, 100]]);
  const all = placesOf(f, { x: 0, y: 0, w: 1400, h: 450 }).map((p) => p.rect).sort((a, b) => a.x - b.x);
  expect(all).toHaveLength(5);
  for (const [i, a] of all.entries()) {
    expect(a.w).toBeGreaterThan(20);
    for (const b of all.slice(i + 1)) expect(a.x + a.w).toBeLessThanOrEqual(b.x + 0.01);
  }
});
