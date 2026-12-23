// The lesson's six positions (src/lessons.ts), each played every way there is: what it asks solves it, and nothing else
// does. A card, a foe or a rule whose number changes turns one of these red: then the position is dealt anew.

import { describe, expect, it } from "vitest";
import type { Action, GameState, Observation } from "@yard/core";
import { observe, parseSpendPayload, step } from "@yard/core";
import type { Lesson, LessonEnd } from "../src/index.ts";
import { learnt, lessonEnd, lessonOver, lessonsOf, noir } from "../src/index.ts";

/** A way through a lesson's turn: the names of what was played and on whom, and what was spent. */
type Way = { readonly played: readonly string[]; readonly spent: readonly string[]; readonly end: LessonEnd; readonly good: boolean };

function* waysOf(l: Lesson): Generator<Way> {
  const { game, state } = l.start();
  const was = observe(game, state);
  if (was.screen.view !== "encounter") throw new Error("no fight");
  const names = new Map(was.screen.hand.map((h) => [h.uid as number, h.name]));
  const seen = new Set<string>();
  function* on(s: GameState, obs: Observation, played: readonly string[]): Generator<Way> {
    for (const { action } of obs.legal) {
      const r = step(game, s, action);
      if (!r.ok) throw new Error("a legal action was refused");
      const now = observe(game, r.state);
      const next = action.t === "play" ? [...played, names.get(action.card)!] : played;
      if (!lessonOver(was, now)) {
        const key = JSON.stringify(r.state);
        if (!seen.has(key)) { seen.add(key); yield* on(r.state, now, next); }
        continue;
      }
      const spent = action.t === "endTurn" ? parseSpendPayload(action.payload)!.spend.map((u) => names.get(u) ?? "drawn") : [];
      const end = lessonEnd(was, now);
      yield { played: next, spent, end, good: learnt(l, end) };
    }
  }
  yield* on(state, was, []);
}

const has = (of: readonly string[], ...names: readonly string[]): boolean => {
  const left = [...of];
  return names.every((n) => left.includes(n) && left.splice(left.indexOf(n), 1).length === 1);
};

/** What each asks, said of a way: exactly the ways of which it is true come out right. */
const ASKED: readonly { readonly about: string; readonly is: (w: Way) => boolean }[] = [
  { about: "Jab on the rat", is: (w) => w.played.includes("Jab") },
  { about: "Sweet Talk spent, not played", is: (w) => w.spent.includes("Sweet Talk") },
  { about: "a key and a boot spent", is: (w) => w.spent.includes("Duck") && (w.spent.includes("Jab") || w.spent.includes("Rough Up")) },
  { about: "both Ducks played", is: (w) => has(w.played, "Duck", "Duck") },
  { about: "the two cards with four symbols spent", is: (w) => has(w.spent, "Stare Down", "Case File") },
  { about: "both boots spent", is: (w) => has(w.spent, "Rough Up", "Jab") },
];

const lessons = lessonsOf(noir);

describe("the lesson", () => {
  it("has six positions", () => expect(lessons).toHaveLength(ASKED.length));

  describe.each(lessons.map((l, i) => ({ l, n: i + 1, ...ASKED[i]! })))("$n: $about", ({ l, is }) => {
    it("is solved by what it asks and by nothing else", () => {
      const ways = [...waysOf(l)];
      const say = (w: Way) => `${w.played.join("+") || "-"} | spend ${w.spent.join("+") || "-"} -> ${w.end.closed ?? `open, ${w.end.filled} filled`}, lost ${w.end.lost}`;
      expect(ways.filter((w) => w.good !== is(w)).map(say)).toEqual([]);
      expect(ways.some((w) => w.good)).toBe(true);
      expect(ways.some((w) => !w.good)).toBe(true);
    });

    it("is solved by the way it shows", () => {
      const { game, state } = l.start();
      const was = observe(game, state);
      const end = l.way.reduce((s: GameState, a: Action) => {
        const r = step(game, s, a);
        if (!r.ok) throw new Error(`refused: ${JSON.stringify(a)}`);
        return r.state;
      }, state);
      expect(lessonOver(was, observe(game, end))).toBe(true);
      expect(learnt(l, lessonEnd(was, observe(game, end)))).toBe(true);
    });

    it("kills nobody who gets it wrong, and says it in a breath", () => {
      for (const w of waysOf(l)) expect(w.end.lost).toBeLessThan(40);
      for (const line of [l.asks, l.answer, l.wrong]) expect(line.split(/\s+/).length).toBeLessThanOrEqual(22);
    });
  });
});
