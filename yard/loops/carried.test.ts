// Whether `migrateSave` leaves a run of today alone wherever it stands (carried.ts), on a game of two shops with a fight
// between them whose money was once ten times as much. Regression (Mothlight, 2026-12-23): the mark that the money had
// been changed went with a won fight, and each new build took nine tenths of it again; the save opened twice in a row was
// as it should be.

import { describe, expect, it } from "vitest";
import { carriedRuns } from "./carried.ts";
import type { Heads } from "./heads.ts";
import type { E } from "./own-player.ts";

type State = { readonly hash: string; readonly act: 1; readonly place: { readonly at: string; readonly fight?: { readonly turn: number } }; readonly money: number; readonly mark?: true };

/** The stops in order. `won`: what a won fight leaves of the run. */
const PLACES: readonly State["place"][] = [{ at: "shop" }, { at: "fight", fight: { turn: 1 } }, { at: "fight", fight: { turn: 2 } }, { at: "chart" }, { at: "end" }];
const game = (won: (s: State) => State, over: Partial<E> = {}): E =>
  ({
    profiles: { fresh: null },
    variants: [],
    variantOf: () => null,
    contentHash: () => "todays",
    newRun: (): State => ({ hash: "todays", act: 1, place: PLACES[0]!, money: 40, mark: true }),
    step: (s: State) => {
      const at = PLACES.findIndex((p) => JSON.stringify(p) === JSON.stringify(s.place)) + 1;
      const next = { ...s, place: PLACES[at]! };
      return { ok: true, state: PLACES[at]!.at === "chart" ? won(next) : next, log: [PLACES[at]!.at] };
    },
    ended: (log: readonly string[]) => (log[0] === "end" ? "won" : null),
    migrateSave: (saved: State, previous: string, current: string) => (saved.hash !== previous ? null : { ...saved, hash: current, mark: true, money: saved.mark ? saved.money : saved.money / 10 }),
    ...over,
  }) as unknown as E;
const heads = { quick: () => () => ["on"] } as unknown as Heads;

describe("a run of today, carried into the next build", () => {
  it("comes back as it was at every stop", () => {
    expect(carriedRuns(game((s) => s), heads, null)).toEqual({ said: "6 stops of 2 runs carried into the next build, each as it was", differs: [] });
  });

  it("is told by what differs and where, once a won fight has dropped the mark", () => {
    const { differs } = carriedRuns(game(({ mark: _mark, ...s }) => s), heads, null);
    expect(differs).toEqual([
      { path: "money", was: "40", is: "4", run: "seed 1", stop: "act 1 chart", stops: 2 },
      { path: "mark", was: "nothing", is: "true", run: "seed 1", stop: "act 1 chart", stops: 2 },
    ]);
  });

  it("is told as refused, by a step that throws and by a game that has none", () => {
    const whole = (e: E) => carriedRuns(e, heads, null).differs.map((d) => `${d.path}: ${d.is}`);
    expect(whole(game((s) => s, { migrateSave: () => { throw new Error("no such card"); } }))).toEqual([expect.stringContaining("the whole run: refused: it throws no such card")]);
    const { migrateSave: _none, ...none } = game((s) => s);
    expect(whole(none as E)).toEqual(["the whole run: refused, for the engine has no migrateSave"]);
  });
});
