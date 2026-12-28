// Names beside what they name, where there is little room: on the page of a run that was won, and on the chart of one that was kept.
import { expect, it } from "vitest";
import { daysBeside } from "../client/kept/days.ts";
import { settled } from "../look/named.ts";

type Box = readonly [number, number, number, number];
const meet = ([a, b, c, d]: Box, [x, y, w, h]: Box): boolean => a < x + w && x < a + c && b < y + h && y < b + d;

// Eleven aboard and seven hands on a phone: a name lay on the eleventh face, and two lay on each other (a player, 2026-12-28).
it("every hand that is held up has its name, on no other name and on nobody's face", () => {
  const names = ["Command ×3", "Wreck Driver", "Ram Head ×4", "Keelhaul", "Flaying Edge+", "Long Lance ×2", "Chain Stopper+"], tops = [112, 112, 118, 124, 118, 118, 132], faces: Box = [132, 8, 400, 34];
  const seats = names.map((name, i) => { const left = 108 + 41 * i, top = tops[i]!, wide = 32; return { name, left, wide, half: name.length * 3.2 + 4, hangs: false, mid: 0, line: 0, top, rim: [{ x: left, y: top }, { x: left + wide, y: top }, { x: left + wide, y: top + 40 }, { x: left, y: top + 40 }] }; });
  const all = settled(seats, 17, (q) => q.top - 2, [faces], { w: 844, top: 4, foot: 390 }), boxes = all.map((q): Box => [q!.mid - q!.half, q!.line - 17, 2 * q!.half, 17]);
  expect(all.map((q) => q!.name)).toEqual(names); expect(boxes.flatMap((b, i) => [...boxes.slice(i + 1), faces].filter((c) => meet(b, c)))).toEqual([]);
  // And it is nearer to its own hand than to any other that has one.
  all.forEach((q, i) => expect(Math.abs(q!.mid - (seats[i]!.left + 16))).toBeLessThan(62));
});

it("the day of a stop stands beside its picture and on no other", () => {
  const stops = [[23, 160, 630, 45, 40], [24, 235, 640, 30, 45], [25, 280, 620, 30, 40], [27, 322, 660, 30, 40], [28, 418, 645, 66, 40], [29, 450, 590, 74, 40]].map(([day, x, y, w, h]) => ({ id: `s${day}`, day: day!, x: x!, y: y!, w: w!, h: h! })), signs = stops.map((s): Box => [s.x - s.w / 2, s.y - s.h / 2, s.w, s.h]);
  const all = daysBeside(stops, [], { w: 520, h: 720 }, 16), boxes = stops.map((s): Box => { const q = all.get(s.id)!; return [s.x + q.dx - q.w / 2, s.y + q.dy - q.h / 2, q.w, q.h]; });
  expect(boxes.flatMap((b, i) => [...boxes.slice(i + 1), ...signs].filter((c) => meet(b, c)))).toEqual([]);
});
