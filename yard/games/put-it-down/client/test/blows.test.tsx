// Whom one of them runs into, and who does: beside each other they lay over each other, so that nobody could tell who was meant (12-24).

import { expect, test } from "vitest";
import { type Hit, signsOf } from "../../fight/blows.tsx";
import { Board, tried } from "../../fight/board.tsx";
import { landing } from "../../test/landing.ts";
import { phoneFight } from "../phone.ts";
import { RUN, drawn } from "./drawn.tsx";

const hit = (uid: string, x: number, floor: boolean, by: readonly string[] = ["a"]): Hit => ({ uid, id: "boy", by, x, y: 200, floor });

test("one alone stands where it happens and says who does it; several say whom as well, and none lies on another", () => {
  expect(signsOf([hit("x", 300, false)], 1, [0, 900])).toMatchObject([{ x: 300, y: 200, named: false }]);
  for (const q of [1, 1.4]) for (const floor of [false, true]) {
    const signs = signsOf([hit("x", 300, floor), hit("y", 340, floor, ["a", "b"]), hit("z", 380, floor, ["a", "b", "c"])], q, [0, 900]);
    for (const [i, a] of signs.entries()) for (const b of signs.slice(i + 1)) expect([floor, q, Math.abs(a.x - b.x) >= ((a.wide + b.wide) / 2) * q || Math.abs(a.y - b.y) >= 40 * q]).toEqual([floor, q, true]);
    expect(signs.map((s) => s.named)).toEqual([true, true, true]);
  }
});
test("whoever lies at the edge of the page has his signs on it", () => {
  for (const x of [5, 895]) for (const s of signsOf([hit("x", x, true), hit("y", x + 3, true, ["a", "b", "c"])], 1.4, [8, 892])) expect([s.x - (s.wide * 1.4) / 2 >= 8, s.x + (s.wide * 1.4) / 2 <= 892]).toEqual([true, true]);
});
test("four who are thrown off one end, on the desk and on a phone", () => {
  const f = landing([7, 7], [["sitter", 1, 190], ["aunt", 2, 150], ["night", 4, 170], ["widow", 7, 160]], ["brace"]), off = (): undefined => undefined, on = phoneFight({ w: 844, h: 390 });
  for (const [size, form, how, q] of [[{ w: 1440, h: 800 }, "desk", { rect: { x: 16, y: 56, w: 1408, h: 430 } }, 1], [{ w: 844, h: 390 }, "phone", { rect: on.rect, phone: { fit: on.fit, page: on.page, bar: 40 / on.fit.k, free: [300, 900] as const, opens: off } }, on.fit.q]] as const) {
    const page = drawn(size, form, () => <Board shown={{ fight: f, ev: null, ms: 0 }} then={tried(f, "lift:1=2")} picture="bg/fight" glides prefix="f:" look={off} press={off} {...how} />, {}, RUN.fight());
    const tops = [...page.matchAll(/data-blow="[^>]*?left:([\d.]+)px;top:([\d.]+)px/g)].map((m) => Number(m[2])).sort((a, b) => a - b);
    expect([form, tops.length >= 2, tops.slice(1).every((y, i) => y - tops[i]! >= 40 * q)]).toEqual([form, true, true]);
  }
});
