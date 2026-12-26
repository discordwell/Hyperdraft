// A run of today is the same in the next build, wherever it stands (carried.ts), on a game of two shops with a fight between
// them whose money was once ten times as much. 2026-12-23: the mark that the money had been changed went with a won fight, and each
// new build took nine tenths of it again.

import { expect, it } from "vitest";
import { carriedRuns } from "./carried.ts";
import type { Heads } from "./heads.ts";
import type { E } from "./own-player.ts";

type State = { readonly hash: string; readonly act: 1; readonly place: { readonly at: string; readonly turn?: number }; readonly money: number; readonly mark?: true };
const PLACES: readonly State["place"][] = [{ at: "shop" }, { at: "fight", turn: 1 }, { at: "fight", turn: 2 }, { at: "chart" }, { at: "end" }];
/** What does not come back of the game's runs. `won` is what a won fight leaves of one. */
const differs = (won: (s: State) => State, over: Partial<E> = {}) =>
  carriedRuns(
    {
      profiles: { fresh: null },
      variants: [],
      variantOf: () => null,
      contentHash: () => "todays",
      newRun: (): State => ({ hash: "todays", act: 1, place: PLACES[0]!, money: 40, mark: true }),
      step: (s: State) => {
        const place = PLACES[PLACES.findIndex((p) => JSON.stringify(p) === JSON.stringify(s.place)) + 1]!, next = { ...s, place };
        return { ok: true, state: place.at === "chart" ? won(next) : next, log: [place.at] };
      },
      ended: (log: readonly string[]) => (log[0] === "end" ? "won" : null),
      migrateSave: (saved: State, previous: string, current: string) => (saved.hash !== previous ? null : { ...saved, hash: current, mark: true, money: saved.mark ? saved.money : saved.money / 10 }),
      ...over,
    } as unknown as E,
    { quick: () => () => ["on"] } as unknown as Heads,
    null,
  ).differs;

it("a run that comes into the next build as it was is passed, and one that lost something is told by what and where", () => {
  expect(differs((s) => s)).toEqual([]);
  expect(differs(({ mark: _mark, ...s }) => s)).toEqual([expect.objectContaining({ path: "money", was: "40", is: "4", stop: "act 1 chart" }), expect.objectContaining({ path: "mark", is: "true", stop: "act 1 chart" })]);
  expect(differs((s) => s, { migrateSave: () => { throw new Error("no such card"); } })).toEqual([expect.objectContaining({ path: "the whole run", is: expect.stringContaining("no such card") })]);
});
