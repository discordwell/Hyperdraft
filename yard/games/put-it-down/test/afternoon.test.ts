// What a player has to be able to count on in the second act: who sleeps, what wet stairs do, and how the piano comes round the corner.

import { expect, test } from "vitest";
import { type Fight, MID, people, rest } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { CORNER, CROSS } from "../fight/foes.ts";
import { type One, act, landing, wants } from "./landing.ts";

const LOTS = 400;
/** The same landing, with whoever is named asleep on it. */
const lies = (f: Fight, id: string): Fight => ({ ...f, who: f.who.map((w) => (w.id === id ? { ...w, nap: "lies" as const, plan: null } : w)) });
const asleep = (f: Fight): readonly string[] => people(f).filter((w) => w.nap !== undefined).map((w) => w.id);

test("whoever sleeps does nothing and is woken by a slide, and is cross; music lets him sleep, and when only sleepers are left they wake and are not", () => {
  const two = (keys: readonly string[] = []): Fight => ({ ...lies(landing([7, 7], [["sitter", 2, LOTS], ["sailor", 6, LOTS]], keys), "sitter"), hold: [60, 60] });
  expect(asleep(act(two(), "end"))).toEqual(["sitter"]);
  // He slides one place as steep as it is at 5, and wants it more by a share of what he wanted at first.
  const thrown = act(two(), "lift:0=5"), lost = people(thrown).find((w) => w.id === "sitter")!;
  expect([asleep(thrown), lost.want > LOTS]).toEqual([[], true]);
  const fell = act(landing([7, 7], [["sitter", 2, LOTS], ["sailor", 6, LOTS]]), "lift:0=5");
  expect(lost.want).toBe(wants(fell)["sitter"]! + LOTS * CROSS);
  const sung = act({ ...two(["hum"]), breath: [2, 2] }, "play:c1");
  expect([asleep(sung), wants(sung)["sitter"]! < LOTS]).toEqual([["sitter"], true]);
  const alone = act({ ...lies(landing([7, 7], [["sitter", 2, LOTS]]), "sitter"), hold: [60, 60] }, "end");
  expect([asleep(alone), wants(alone)["sitter"]]).toEqual([[], LOTS]);
});

test("on wet stairs everybody lets go one rung sooner, and nobody where it does not slope", () => {
  const who: readonly One[] = [["widow", MID, LOTS]], moves = (f: Fight, to: number): boolean => people(act(f, `lift:0=${to}`))[0]!.place !== MID;
  const dry = landing([7, 7], who), wet: Fight = { ...dry, wet: 1 };
  expect([6, 5, 4].map((to) => moves(dry, to))).toEqual([false, false, true]);
  expect([6, 5, 4].map((to) => moves(wet, to))).toEqual([false, true, true]);
  expect(people(act({ ...wet, hold: [60, 60] }, "end"))[0]!.place).toBe(MID);
});

test("at the corner it comes round a bit when both ends have been down at their mark, over as many turns as it takes, and lies the other way then; round it is won with everybody on it", () => {
  const start = (n: number): Fight => ((f) => ({ ...f, h: rest(f), hold: [60, 60] as [number, number] }))({ ...landing([7, 7], [["widow", 1, LOTS], ["keeper", 2, LOTS]]), corner: { n, high: n % 2 === 0 ? 1 : 0, been: [false, false] } } as Fight);
  const f = start(0), once = act(act(f, `lift:0=${CORNER.mark}`), "end");
  expect([once.corner!.n, once.corner!.been, once.h]).toEqual([0, [true, false], rest(f)]);
  const twice = act(act({ ...once, hold: [60, 60] }, `lift:1=${CORNER.mark}`), "end");
  expect([twice.corner!.n, twice.h]).toEqual([1, [rest(f)[1], rest(f)[0]]]);
  // Not as far as the mark is not at it.
  expect(act(act(f, `lift:0=${CORNER.mark + 1}`), "end").corner!.been).toEqual([false, false]);
  const last = start(CORNER.takes.hard - 1), done = act(act(act(last, `lift:0=${CORNER.mark}`), "end"), `lift:1=${CORNER.mark}`), over = door.over(done) ?? door.over(act(done, "end"));
  expect(over).toBe("won");
});
