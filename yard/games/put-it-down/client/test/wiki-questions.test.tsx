// What the answers of ../../wiki/questions.ts say of signs on the page, drawn: the rules under them are played by ../../test/questions/*.ts.

import { createElement } from "react";
import { expect, test } from "vitest";
import { OWN, PLACES, TIRE } from "../../fight/beam.ts";
import { tried } from "../../fight/board.tsx";
import { type Fight, door } from "../../fight/door.ts";
import { KINDS } from "../../fight/foes.ts";
import { act, landing } from "../../test/landing.ts";
import type { Shape } from "../engine.ts";
import client from "../index.tsx";
import { Key } from "../key.tsx";
import { faceOf } from "../parts.tsx";
import { RUN, drawn } from "./drawn.tsx";

const DESK = { w: 1440, h: 800 };
/** The fight's page with this landing on it. */
const page = (f: Fight): string => ((s) => drawn(DESK, "desk", (p) => createElement(client.views.fight!, p), {}, { ...s, place: { ...s.place, fight: f } } as Shape["state"]))(RUN.fight());
const key = (id: string, level = 0): string => drawn(DESK, "desk", () => <Key face={faceOf(id, level, 1)} w={190} h={260} zone="hand" />);
const NIGHT = ["night", 4, 900] as const;

test("a-new-one-comes: those behind the doors are figures under the bar, and there are none where nobody waits", () => {
  const f = landing([7, 7], [NIGHT]), one = { id: "widow", want: 90, side: 1 } as const;
  expect([[], [one], [one, one]].map((waits) => /data-behind="(\d)"/.exec(page({ ...f, waits }))?.[1])).toEqual([undefined, "1", "2"]);
});

test("piano-grows-heavier: the sign with +1 stands there the turn before with an arrow, in the turn itself without one, and in no other", () => {
  const signs: (string | undefined)[] = [];
  let f = landing([7, 7], [NIGHT]);
  for (let turn = 1; turn <= TIRE + 2; turn++, f = act(f, "end")) signs.push(/data-tires="(\w+)"/.exec(page(f))?.[1]);
  expect(signs).toEqual([...Array.from({ length: TIRE - 1 }, () => undefined), "next", "now", undefined]);
});

test("the-fork: a tuned key has the fork and the + behind its name, and a plain one neither", () => {
  expect([0, 1].map((level) => ((html) => [html.includes('aria-label="tuned"'), html.includes('data-plus="true"')])(key("shove", level)))).toEqual([[false, false], [true, true]]);
});

test("whose-black-keys: what a key costs him lies at its left, and what it costs her at its right", () => {
  const costs = (id: string): readonly string[] => [...key(id).matchAll(/aria-label="costs (him|her) \d" style="position:absolute;(left|right):/g)].map(([, who, side]) => `${who} ${side}`);
  expect([costs("brace"), costs("grip"), costs("three")]).toEqual([["him left"], ["her right"], ["him left", "her right"]]);
});

test("numbers-are-exact, falling-is-a-place: what stands over their heads and on END TURN before the hand lets go is what comes of it, and the sum says the places with the fall", () => {
  const f = landing([7, 7], [["sitter", 0, 90], ["widow", 5, 100], ["aunt", 7, 80]]);
  for (const at of ["lift:1=6", "lift:1=4", "lift:1=1", "lift:0=3"]) {
    const said = tried(door.see(f) as Fight, at), then = act(f, at);
    expect([at, said.left]).toEqual([at, Object.fromEntries(f.who.map((w) => [w.uid, then.who.find((x) => x.uid === w.uid)?.want ?? 0]))]);
    expect([at, said.end.reach]).toEqual([at, act(then, "end").reach]);
  }
  expect(tried(landing([7, 7], [["sitter", 0, 90]]), "lift:1=4").how["w1"]!.way).toBe(`${PLACES} \u00d7 3`);
});

test("fallen-weigh: what weighs under each end before END TURN is pressed has those who fell on it, the piano, and the rungs it hangs low", () => {
  const f = act(landing([7, 7], [["sitter", 6, 90], ["widow", 7, 100]]), "lift:1=4"), said = ["His", "Her"].map((who) => Number(new RegExp(`aria-label="${who} end: (\\d+) weighs on it`).exec(page(f))?.[1]));
  expect(f.who.map((w) => w.place)).toEqual([-1, -1]);
  expect(said).toEqual([OWN, OWN + KINDS["sitter"]!.weight + KINDS["widow"]!.weight + 3]);
});
