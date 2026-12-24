// Places where the words said one thing and the rules did another, each seen twice by people who asked the game what players ask (12-24).

import { expect, test } from "vitest";
import { BOX, BUMP, type Fight, MID, inLift, onIt, people } from "../fight/beam.ts";
import { meansOf, slidesAt, willOf } from "../fight/means.ts";
import { act, landing, wants } from "./landing.ts";

const one = (f: Fight, id: string): Fight["who"][number] => f.who.find((w) => w.id === id)!;
/** Nobody breaks a rung here, whatever weighs. */
const strong = (f: Fight): Fight => ({ ...f, hold: [60, 60] });
/** He has been moved there by a key since the turn began. */
const moved = (f: Fight, id: string, place: number): Fight => ({ ...f, who: f.who.map((w) => (w.id === id ? { ...w, place } : w)) });

test("at which end somebody does what he shows follows from where he is when the turn ends", () => {
  const f = strong(landing([7, 7], [["keeper", 1, 300], ["sailor", 5, 300]])), over = act(moved(f, "keeper", 7), "end");
  expect([one(act(f, "end"), "keeper").side, one(over, "keeper").side]).toEqual([0, 1]);
  const aunt = strong(landing([7, 7], [["aunt", 1, 300], ["sailor", 5, 300]])), crate = (g: Fight): number => one(act(g, "end"), "crate").place;
  expect([crate(aunt), crate(moved(aunt, "aunt", 7))]).toEqual([8, 0]);
});
test("whoever sleeps in the middle stays there, though a key put him there", () => {
  const f = moved(strong(landing([7, 7], [["night", 1, 300], ["widow", 7, 300]])), "night", MID);
  expect([meansOf(f, "w1")?.glyph, one(act(f, "end"), "night").place]).toEqual(["sleeps", MID]);
});
test("in the middle nobody shows a weight that he puts on an end", () => {
  for (const id of ["boy", "sitter"]) for (let f = strong(landing([7, 7], [[id, 7, 300], ["sailor", 1, 300]])), turn = 1; turn < 4; turn++, f = act(f, "end"))
    expect([id, turn, meansOf(moved(f, id, MID), "w1")?.weight ?? 0]).toEqual([id, turn, 0]);
});
test("whoever has let go shows that he slides at any slope, and the sailor nothing of his rope", () => {
  const f = landing([7, 7], [["sailor", 2, 300], ["night", 6, 300]], ["near", "startle"]), near = act(f, "play:c1");
  expect(people(near).map((w) => slidesAt(near, w))).toEqual([1, 1].map((at) => ({ at, to: Infinity, hops: false })));
  expect([willOf(f, "w1").includes("rope"), willOf(near, "w1").includes("rope")]).toEqual([true, false]);
  const boo = act(f, "play:c2@w2");
  expect([slidesAt(boo, one(boo, "night"))?.at, act(boo, "lift:1=6").who.find((w) => w.id === "night")?.place]).toEqual([1, -1]);
});
test("the Goldfish Bowl pays for a turn without a throw, and not for one after which a key took the end up again", () => {
  const f = { ...landing([7, 7], [["sitter", 4, 300]], ["foot"]), rules: { ...landing([7, 7], []).rules, bowl: 4 } }, level = (g: Fight): Fight => ({ ...g, h: [7, 7] });
  const owes = (g: Fight): readonly number[] => act(g, "end").arms;
  const calm = owes(f), thrown = owes(level(act(f, "lift:1=3")));
  expect(calm.map((n, e) => n - thrown[e]!)).toEqual([4, 4]);
});
test("Mind Your Heads and Coming Through count for whoever a crate hits, however it does", () => {
  const longway = (f: Fight): Fight => ({ ...f, stay: { ...f.stay, hit: 28 } }), through = (f: Fight): Fight => ({ ...f, just: { ...f.just, crash: 28 } });
  const beside = { ...landing([7, 7], [["sitter", 1, 300]], ["toolbox"]), breath: [9, 9] as [number, number] }, under = landing([7, 7], [["crate", 0], ["sitter", -1, 300]]);
  const left = (as: (f: Fight) => Fight): readonly number[] => [wants(act(as(beside), "play:c1@e0"))["sitter"]!, wants(act(as(under), "lift:1=5"))["sitter"]!];
  expect([left((f) => f), left(longway), left(through)]).toEqual([[300 - BUMP, 300 - 9 * 2], [300 - BUMP - 28, 300 - 9 * 2 - 28], [300 - BUMP - 28, 300 - 9 * 2 - 28]]);
});
test("each has a place of his own at a shut end, crates too", () => {
  for (const who of [[["crate", 0], ["crate", 8]], [["crate", 0], ["crate", 1], ["sitter", 8, 300]], [["crate", 7], ["sitter", 8, 300]]] as const) {
    const f = act({ ...landing([7, 7], who), shut: [false, true] }, "lift:1=6"), places = onIt(f).map((w) => w.place);
    expect([new Set(places).size, Math.max(...places)]).toEqual([who.length, 8]);
    if (f.who.some((w) => w.id === "sitter")) expect(wants(f)["sitter"]).toBeLessThanOrEqual(300 - BOX);
  }
});
test("whom the music sends home as the turn ends is followed as anybody is", () => {
  const f = { ...strong(landing([7, 7], [["sitter", 2, 5]])), crowd: 1, waits: [{ id: "aunt", side: 1 as const, want: 90 }] };
  const g = act({ ...f, stay: { ...f.stay, tune: 10 } }, "end");
  expect([people(g).map((w) => w.id), g.waits.length, one(g, "aunt").place >= 0]).toEqual([["aunt"], 0, true]);
});
test("the caretaker who hangs over the lift does not stand in it", () => {
  const f = strong(landing([7, 7], [["keeper", 6, 300], ["sitter", 2, 300]]));
  f.lift = { gone: 0, here: true, since: 0 };
  const g = act(f, "end");
  expect([one(g, "keeper").hung, one(g, "keeper").side, inLift(g).some((w) => w.id === "keeper")]).toEqual([true, 1, false]);
});
