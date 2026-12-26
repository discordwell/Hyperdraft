// The way back of a run that a newer build goes on with (session/session.ts `recall`, session/delta.ts). Regression
// (another builder's check of the far UNDO, 2026-12-24): the way was kept as its keys and played again from its start, so a
// run carried into a build that plays one of them otherwise lost it, and UNDO said that "the last boss stays beaten" where none
// had been. The newer build goes over what it plays otherwise in one, to where the fight began, and says plainly why its way
// ends where it does. A save of before 2026-12-26 holds a longer way than UNDO goes now: it is cut to that, without a word.

import { describe, expect, it } from "vitest";
import type { GameClient } from "../src/game.ts";
import { storageKey } from "../src/game.ts";
import type { KeyValueStore } from "../src/session/save.ts";
import { deltaOf } from "../src/session/delta.ts";
import { memoryStore } from "../src/session/save.ts";
import { undoLine } from "../src/ui/UndoButton.tsx";
import type { TinyObs, TinyShape, TinyState } from "./fixture/engine.ts";
import { engine } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

/**
 * What a later build does otherwise. A foe's turn in the fight of this number lowers the hero's full health by one; or,
 * `unseen`, that fight won leaves the draw pile in another order, which no page shows. And it may read some states no longer.
 */
type Otherwise = { readonly fight: number; readonly unseen?: true; readonly reads?: (s: TinyState) => boolean };

/** The fixture with its fights and its stops told. `made`: the build's own name. */
const build = (made: string, otherwise: Otherwise | null = null): GameClient<TinyShape> => ({
  ...tiny,
  stood: (o) => (o.page === "fight" ? { turn: 1, fight: `Fight ${o.fights}` } : o.page === "reward" ? { stop: "the reward" } : null),
  engine: {
    ...engine,
    contentHash: () => made,
    migrateSave: (s) => (otherwise?.reads?.(s as TinyState) === false ? null : (s as TinyState)),
    step: (s, key) => {
      const r = engine.step(s, key);
      if (!r.ok || s.page !== "fight" || s.fights !== otherwise?.fight) return r;
      if (otherwise.unseen) return r.state.page === "reward" ? { ...r, state: { ...r.state, pile: r.state.pile.toReversed() } } : r;
      return key === "end" ? { ...r, state: { ...r.state, maxHp: r.state.maxHp - 1 } } : r;
    },
    opening: (o) => (o.page === "fight" ? { t: "fight", id: `f${o.fights}`, name: `Fight ${o.fights}`, hp: o.hp } : null),
    marks: (_log, was, now) => [
      ...(was.page === "fight" && now.page !== "fight" ? [{ t: "fought" as const, result: now.result === "lost" ? ("lost" as const) : ("won" as const), hp: now.hp, turns: 1 }] : []),
      ...(was.page !== "fight" && now.page === "fight" ? [{ t: "fight" as const, id: `f${now.fights}`, name: `Fight ${now.fights}`, hp: now.hp }] : []),
    ],
  },
});

const pageOf = (game: GameClient<TinyShape>, storage: KeyValueStore) => testStore({ storage, game }).store;
type Page = ReturnType<typeof pageOf>;

/** In each fight `rounds` turns of a guard, a draw and the turn's end, then hits until the foe falls. */
function plays(p: Page, rounds: number, until: (o: TinyObs) => boolean): TinyObs[] {
  const seen = [p.obs()!];
  for (let i = 0, ends = 0, fight = 0, drew = -1; i < 200 && !until(p.obs()!) && p.getSnapshot().legal.length > 0; i++) {
    const o = p.obs()!, of = (card: string) => o.hand.find((h) => h.card === card);
    if (o.fights !== fight) [fight, ends, drew] = [o.fights, 0, -1];
    const card = ends >= rounds ? of("hit") : o.block === 0 ? of("guard") : undefined;
    const draws = ends >= rounds || (o.block > 0 ? drew !== ends : of("guard") === undefined);
    const key = o.page === "reward" ? "take:guard" : card !== undefined ? `play:${card.uid}` : draws && o.pile > 0 ? "draw" : "end";
    if (key === "draw" && o.block > 0) drew = ends;
    if (key === "end") ends++;
    expect(p.press(key)).toBeNull();
    p.settleNow();
    seen.push(p.obs()!);
  }
  return seen;
}
const allBack = (p: Page): TinyObs[] => {
  const seen = [];
  while (p.undo()) seen.push(p.obs()!);
  return seen;
};
const allOn = (p: Page): TinyObs[] => {
  const seen = [];
  while (p.redo()) seen.push(p.obs()!);
  return seen;
};
const ends = (p: Page): string => {
  expect(p.openWay(null)).toBe(true);
  const { ends } = p.wayList()!.list;
  p.closeWay();
  return ends;
};
const key = storageKey(tiny.ns, "save");
type Saved = { state: TinyState; undo: { base: TinyState; keys: string[]; stops?: unknown[]; near?: { at: number } } };

/** A run some turns into its second fight, as the first build left it: its save, and every page it stood on. */
function begun(rounds = 5, until: (o: TinyObs) => boolean = (o) => o.fights === 1 && o.hp < 20): { readonly storage: KeyValueStore; readonly seen: readonly TinyObs[]; readonly saved: Saved } {
  const storage = memoryStore(), p = pageOf(build("one"), storage);
  p.newRun("regular", { seed: 2 });
  const seen = plays(p, rounds, until);
  return { storage, seen, saved: JSON.parse(storage.getItem(key)!) as Saved };
}

/** Where the fight he stands in began. */
const began = (seen: readonly TinyObs[]): number => seen.findIndex((o) => o.fights === 1);

describe("a run carried into a newer build", () => {
  it("goes over the fight it plays otherwise in one, to where that began, and back again to where the run stood", () => {
    const { storage, seen } = begun(), here = seen.at(-1)!, start = seen[began(seen)]!;
    for (let i = 0; i < 2; i++) {
      // The second time it was saved by the newer build.
      const p = pageOf(build("two", { fight: 1 }), storage);
      expect(p.continueRun()).toBe(true);
      expect(allBack(p)).toEqual([start]);
      expect(ends(p)).toBe("This is where you came in.");
      expect(undoLine(p.undoLeads(), p.nothingToUndo())).toBe("This is where you came in. You can't go back further.");
      expect(allOn(p)).toEqual([here]);
    }
    // And from there the run goes on as this build plays it.
    const p = pageOf(build("two", { fight: 1 }), storage);
    expect(p.continueRun() && allBack(p).length).toBe(1);
    expect(p.press("end")).toBeNull();
    expect(p.getSnapshot().shell).toMatchObject({ undoDepth: 1, aheadDepth: 0 });
  });

  // 2026-12-25: a fight had kept one thing more, which nobody saw. 33 of 37 runs of a game, saved in a fight, lost some of UNDO or all of it.
  it("goes back step by step over what it plays otherwise where no page shows it, and forward again to the cards that were drawn", () => {
    const { storage, seen } = begun(0, (o) => o.page === "reward"), p = pageOf(build("two", { fight: 0, unseen: true }), storage);
    expect(p.continueRun()).toBe(true);
    expect(allBack(p)).toEqual(seen.slice(0, -1).reverse());
    expect(allOn(p)).toEqual(seen.slice(1));
  });

  it("goes back into a lost run it plays otherwise, and forgets the end it can't lead to", () => {
    const { storage, seen } = begun(40, () => false), p = pageOf(build("two", { fight: 1 }), storage);
    expect(seen.at(-1)!.result).toBe("lost");
    expect(p.continueRun()).toBe(true);
    expect(p.ended()?.won).toBe(false);
    expect(p.undo()).toBe(true);
    expect(seen).toContainEqual(p.obs());
    expect(p.ended()).toBeNull();
    expect(p.past.last).toHaveLength(0);
    expect(p.getSnapshot().shell.aheadDepth).toBe(0);
    allBack(p);
    expect(p.obs()).toEqual(seen[began(seen)]);
  });

  it("says that the game has changed where it could keep nothing of the way", () => {
    const { storage, seen } = begun();
    // Where the fight began is a state the newer build can't read.
    const p = pageOf(build("two", { fight: 0, reads: (s) => s.hp < 20 }), storage);
    expect(p.continueRun()).toBe(true);
    expect(p.obs()).toEqual(seen.at(-1));
    expect(p.getSnapshot().shell.undoDepth).toBe(0);
    expect(undoLine(p.undoLeads(), p.nothingToUndo())).toBe("This is as far back as you can go: the game has changed since.");
  });
});

describe("a save of before UNDO stopped where the fight began", () => {
  /** The same run as an older shell saved it: the way from the run's start, told with where its fight and its reward began, or without. */
  function old(told: boolean, rounds: number, until: (o: TinyObs) => boolean): { readonly storage: KeyValueStore; readonly seen: readonly TinyObs[] } {
    const storage = memoryStore(), game = build("one"), p = pageOf(game, storage), keys: string[] = [], states: TinyState[] = [];
    p.newRun("regular", { seed: 2 });
    const state = (): TinyState => (JSON.parse(storage.getItem(key)!) as Saved).state, press = p.press.bind(p);
    states.push(state());
    p.press = (k) => ((said) => (keys.push(k), states.push(state()), said))(press(k));
    const seen = plays(p, rounds, until), saved = JSON.parse(storage.getItem(key)!) as Saved & { begins?: string };
    let was: unknown = [states[0], null];
    const stops = states.flatMap((s, at) => {
      if (at === 0 || (s.page === states[at - 1]!.page && s.fights === states[at - 1]!.fights)) return [];
      const is = deltaOf(was, [s, null]);
      was = [s, null];
      return [{ at, is }];
    });
    const near = Math.max(began(seen), keys.length - 24);
    storage.setItem(key, JSON.stringify({ ...saved, begins: "run", undo: { base: states[0], keys, near: { at: near, state: states[near] }, ...(told ? { stops } : {}) } }));
    return { storage, seen };
  }

  it.each([[true, 5, 20], [true, 12, 6], [false, 5, 20], [false, 12, 6]] as const)("is cut to that as it is loaded, with its fights told (%s), %i turns into this one", (told, rounds, hp) => {
    const { storage, seen } = old(told, rounds, (o) => o.fights === 1 && o.hp < hp), p = pageOf(build("one"), storage), fight = seen.slice(began(seen));
    expect(p.continueRun()).toBe(true);
    if (told) expect(p.getSnapshot().shell.undoDepth).toBe(fight.length - 1);
    expect(allBack(p)).toEqual(fight.slice(0, -1).reverse());
    expect(ends(p)).toBe("This is where you came in.");
  });
});
