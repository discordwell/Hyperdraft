// The lesson's positions (src/lessons.ts), each played every way there is: what it asks solves it, and nothing else does. A
// card, a foe or a rule whose number changes turns one of these red: then the position is dealt anew.

import { expect, it } from "vitest";
import type { GameState, Observation } from "@yard/core";
import { observe, parseSpendPayload, step } from "@yard/core";
import type { Lesson } from "../src/index.ts";
import { learnt, lessonEnd, lessonOver, lessonsOf, noir } from "../src/index.ts";

/** A way through a lesson's turn: the names of what was played and of what was spent, whether it is right, and the health it took. */
type Way = { readonly played: readonly string[]; readonly spent: readonly string[]; readonly good: boolean; readonly lost: number };

function* waysOf(l: Lesson): Generator<Way> {
  const { game, state } = l.start(), was = observe(game, state), seen = new Set<string>();
  const names = new Map(was.screen.view === "encounter" ? was.screen.hand.map((h) => [h.uid as number, h.name]) : []);
  function* on(s: GameState, obs: Observation, played: readonly string[]): Generator<Way> {
    for (const { action } of obs.legal) {
      const r = step(game, s, action);
      if (!r.ok) throw new Error("a legal action was refused");
      const now = observe(game, r.state), next = action.t === "play" ? [...played, names.get(action.card)!] : played;
      if (lessonOver(was, now)) {
        const end = lessonEnd(was, now);
        yield { played: next, spent: action.t === "endTurn" ? parseSpendPayload(action.payload)!.spend.map((u) => names.get(u) ?? "drawn") : [], good: learnt(l, end), lost: end.lost };
        continue;
      }
      const key = JSON.stringify(r.state);
      if (!seen.has(key)) { seen.add(key); yield* on(r.state, now, next); }
    }
  }
  yield* on(state, was, []);
}
const count = (of: readonly string[], name: string): number => of.filter((x) => x === name).length;

/** What each asks, said of a way: exactly the ways of which it is true come out right. */
const ASKED: readonly (readonly [string, (w: Way) => boolean])[] = [
  ["Jab on the rat", (w) => w.played.includes("Jab")],
  ["Sweet Talk spent, not played", (w) => w.spent.includes("Sweet Talk")],
  ["a key and a boot spent", (w) => w.spent.includes("Duck") && (w.spent.includes("Jab") || w.spent.includes("Rough Up"))],
  ["both Ducks played", (w) => count(w.played, "Duck") >= 2],
  ["the two cards with four symbols spent", (w) => w.spent.includes("Gumshoe") && w.spent.includes("Shake the Truth Out")],
  ["both boots spent", (w) => w.spent.includes("Rough Up") && w.spent.includes("Jab")],
];

it("each position is solved by what it asks and the way it shows, by nothing else, and kills nobody who gets it wrong", () => {
  const lessons = lessonsOf(noir);
  expect(lessons).toHaveLength(ASKED.length);
  lessons.forEach((l, i) => {
    const [about, is] = ASKED[i]!, ways = [...waysOf(l)];
    expect(ways.filter((w) => w.good !== is(w) || w.lost >= 40), about).toEqual([]);
    expect(new Set(ways.map((w) => w.good)).size, about).toBe(2);
    const { game, state } = l.start(), was = observe(game, state);
    const shown = observe(game, l.way.reduce((s: GameState, a) => { const r = step(game, s, a); if (!r.ok) throw new Error(`${about}: refused`); return r.state; }, state));
    expect([lessonOver(was, shown), learnt(l, lessonEnd(was, shown))], about).toEqual([true, true]);
  });
});
