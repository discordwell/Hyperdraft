// The first lesson: the rule nobody knows from elsewhere, one thing in each step, on the real landing and by the player's own hand,
// before the first floor. The people plan here as they do in a run.

import type { Lesson } from "../../../packages/shell/src/lesson/play.ts";
import type { Step } from "../../../packages/shell/src/lesson/lead.ts";
import { rulesOf } from "../../../packages/run/src/index.ts";
import { book, game } from "../content/index.ts";
import { type End, type Fight, add, people, plan } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import type { Shape } from "./engine.ts";
import { FIGHT } from "./engine.ts";

const fresh = () => game.rules.newRun({ seed: 1, difficulty: "regular" });

type One = { readonly id: string; /** 0 beside him to 8 beside her; absent: on the floor. */ readonly place?: number; readonly side?: End; readonly want?: number; readonly weight?: number };
/** The piano hanging so, with these on it, and these keys in your hand: `c1` is the first of them. */
function landing(h: readonly [number, number], who: readonly One[], hand: readonly string[] = []): Fight {
  const { health, healthMax, difficulty, artifacts } = fresh();
  const deck = hand.map((id, i) => ({ uid: `c${i + 1}`, id, level: 0 }));
  const f = door.start({ seed: 1, act: 1, rank: "fight", group: "lunch", foes: [], deck, health, healthMax, artifacts, rules: rulesOf(book, { difficulty, artifacts }) });
  for (const one of who) Object.assign(add(f, one.id, one.side ?? 1, one.want), { place: one.place ?? -1, ...(one.weight === undefined ? {} : { weight: one.weight }) });
  f.h = [...h];
  plan(f);
  return f;
}
const onLid = (f: Fight): number => people(f).filter((w) => w.place >= 0).length;

const steps = (): readonly Step<Fight>[] => [
  {
    over: "Let it down",
    state: landing([5, 5], [{ id: "sitter", place: 6, want: 30 }]),
    moves: /^lift:0=[1-3]$/,
    given: (now) => onLid(now) === 0,
    asks: "He has sat down on it. Drag the left end down until he slides.",
    then: [],
    good: () => true,
    answer: "Letting an end down costs nothing.",
  },
  {
    over: "The long way",
    state: landing([5, 5], [{ id: "sitter", place: 1, want: 8 }]),
    moves: /^lift:1=[1-3]$/,
    given: (now) => people(now).length === 0,
    asks: "He wants it put down 8 more. Each place he slides is 1 less. Send him the long way.",
    then: [],
    good: () => true,
    answer: "At 0 he goes home.",
  },
  {
    over: "Into each other",
    state: landing([5, 5], [{ id: "sitter", place: 2, want: 4 }, { id: "crate", place: 7 }]),
    moves: /^lift:0=4$/,
    given: (now) => people(now).length === 0,
    asks: "A crate slides before he does. Let the left end down by one.",
    then: [],
    good: () => true,
    answer: "Whoever is run into loses as much as the other came far.",
  },
  {
    over: "Hold it",
    state: landing([3, 4], [{ id: "sitter", place: 0, want: 30, weight: 4 }], ["brace"]),
    moves: /^play:c1/,
    given: (now) => now.hold[0] > 0,
    asks: "A square is weight, a dot is strength. Each red square sinks that end by 1, and it can't be lifted that high again. Play Brace.",
    then: ["No red square is left on his side. Press END TURN."],
    good: (now, was) => now.reach[0] === was.reach[0],
    answer: "An end that touches the floor is put down, and stays there.",
  },
];

export const lesson: Lesson<Shape, Fight> = {
  steps,
  run: (fight) => ({ ...fresh(), asks: [], place: { at: "fight", rank: "fight", group: "lunch", then: [], fight } }),
  at: ({ page }) => ("at" in page && page.at === "fight" ? (page.fight as Fight) : null),
  order: (key) => (key.startsWith(FIGHT) ? key.slice(FIGHT.length) : null),
};
