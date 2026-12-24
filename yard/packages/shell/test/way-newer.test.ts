// The way back of a run that a newer build goes on with (session/session.ts `recall`, session/delta.ts). Regression
// (another builder's check of the far UNDO, 2026-12-24): the way was kept as its keys and played again from its start, so a
// run carried into a build that plays one of them otherwise kept its last 24 steps alone, inside the fight it stood in, and
// UNDO said that "the last boss stays beaten" where none had been. A save keeps where each fight and each stop began: the
// newer build goes back by those over what it plays otherwise, and says plainly why its way ends where it does.

import fc from "fast-check";
import { describe, expect, it } from "vitest";
import type { GameClient } from "../src/game.ts";
import { storageKey } from "../src/game.ts";
import { deltaOf, patched } from "../src/session/delta.ts";
import type { KeyValueStore } from "../src/session/save.ts";
import { memoryStore } from "../src/session/save.ts";
import { didBy } from "../src/session/did.ts";
import { undoLine } from "../src/ui/UndoButton.tsx";
import type { TinyObs, TinyShape, TinyState } from "./fixture/engine.ts";
import { engine } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

/** What a later build does otherwise: a foe's turn in the fight of this number leaves other luck, and it may read some states no longer. */
type Otherwise = { readonly fight: number; readonly reads?: (s: TinyState) => boolean };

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
      return r.ok && key === "end" && s.fights === otherwise?.fight ? { ...r, state: { ...r.state, seed: r.state.seed + 1 } } : r;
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
type Saved = { undo: { keys: string[]; stops?: unknown[]; near?: { at: number } } };

/** A run some turns into its second fight, as the first build left it: its save, and every page it stood on. */
function begun(rounds = 5, until: (o: TinyObs) => boolean = (o) => o.fights === 1 && o.hp < 20): { readonly storage: KeyValueStore; readonly seen: readonly TinyObs[]; readonly saved: Saved } {
  const storage = memoryStore(), p = pageOf(build("one"), storage);
  p.newRun("regular", { seed: 2 });
  const seen = plays(p, rounds, until);
  return { storage, seen, saved: JSON.parse(storage.getItem(key)!) as Saved };
}

describe("a run carried into a newer build", () => {
  it("goes back step by step where the keys lead where they did", () => {
    const { storage, seen } = begun(), p = pageOf(build("two"), storage);
    expect(p.continueRun()).toBe(true);
    expect(allBack(p)).toEqual(seen.slice(0, -1).reverse());
    expect(ends(p)).toBe("The run began here.");
  });

  it("goes over a fight it plays otherwise in one, to where that began, and back again to where the run stood", () => {
    const { storage, seen } = begun(), here = seen.at(-1)!;
    const p = pageOf(build("two", { fight: 0 }), storage);
    expect(p.continueRun()).toBe(true);
    // The fight he stands in and the reward step by step, and the first fight whole.
    const steps = seen.filter((o) => o.fights === 1 || o.page === "reward");
    const back = [...steps.slice(0, -1).reverse(), seen[0]!];
    expect(allBack(p)).toEqual(back);
    expect(p.getSnapshot().shell.undoDepth).toBe(0);
    expect(ends(p)).toBe("The run began here.");
    expect(undoLine(p.undoLeads(), p.nothingToUndo())).toBe("Nothing to undo yet.");
    expect(allOn(p)).toEqual([...back.slice(0, -1).reverse(), here]);
    // Saved by the newer build and opened again it is the same way.
    const again = pageOf(build("two", { fight: 0 }), storage);
    expect(again.continueRun()).toBe(true);
    expect(allBack(again)).toEqual(back);
    // And from the first fight's start the run goes on as this build plays it.
    expect(again.press("end")).toBeNull();
    expect(again.getSnapshot().shell).toMatchObject({ undoDepth: 1, aheadDepth: 0 });
  });

  it("goes to where the fight he stands in began where that is played otherwise, and on by the steps he takes since", () => {
    const { storage, seen } = begun(), here = seen.at(-1)!, p = pageOf(build("two", { fight: 1 }), storage);
    expect(p.continueRun()).toBe(true);
    expect(p.press("end")).toBeNull();
    p.settleNow();
    const on = p.obs()!, first = seen.find((o) => o.fights === 1)!;
    const back = [here, first, ...seen.slice(0, seen.indexOf(first)).reverse()];
    // A reload, and the same again.
    for (const page of [p, pageOf(build("two", { fight: 1 }), storage)]) {
      if (page !== p) expect(page.continueRun()).toBe(true);
      expect(allBack(page)).toEqual(back);
      expect(allOn(page).at(-1)).toEqual(on);
    }
  });

  it("names where one press leads over what it plays otherwise, by the first step it still has there", () => {
    const { storage, seen, saved } = begun(), p = pageOf(build("two", { fight: 0 }), storage);
    expect(p.continueRun()).toBe(true);
    while (p.obs()!.page !== "reward" || p.obs()!.fights !== 0) expect(p.undo()).toBe(true);
    expect(undoLine(p.undoLeads(), p.nothingToUndo())).toBe(`Back to turn 1: before you ${didBy(engine, seen[0]!, saved.undo.keys[0] as never).did}.`);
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
    const began = seen.findIndex((o) => o.fights === 1);
    expect(allBack(p).slice(-began - 1)).toEqual(seen.slice(0, began + 1).reverse());
  });

  it("offers no way forward that leads elsewhere", () => {
    const { storage } = begun(), p = pageOf(build("one"), storage);
    expect(p.continueRun()).toBe(true);
    while (p.undo());
    for (const [otherwise, ahead] of [[null, true], [{ fight: 0 }, false]] as const) {
      const again = pageOf(build("two", otherwise), storage);
      expect(again.continueRun()).toBe(true);
      expect(again.redo()).toBe(ahead);
      while (again.undo());
    }
  });

  it("opens a save of before where fights and stops began was kept as it did, and says why its way ends there", () => {
    const { storage, saved } = begun(12, (o) => o.fights === 1 && o.hp < 6);
    expect(saved.undo.near!.at).toBeGreaterThan(0);
    const { stops: _, ...undo } = saved.undo;
    const old = JSON.stringify({ ...saved, undo });
    storage.setItem(key, old);
    const same = pageOf(build("one"), storage);
    expect(same.continueRun() && allBack(same).length).toBe(undo.keys.length);
    storage.setItem(key, old);
    const p = pageOf(build("two", { fight: 0 }), storage);
    expect(p.continueRun() && allBack(p).length).toBe(undo.keys.length - undo.near!.at);
    expect(ends(p)).toBe("The game has changed since: this is as far back as you can go.");
    expect(undoLine(p.undoLeads(), p.nothingToUndo())).toBe("This is as far back as you can go: the game has changed since.");
  });

  it("speaks of a boss only where one was beaten: not where it could keep nothing of the way", () => {
    const { storage, seen } = begun();
    // Its first state is one the newer build can't read.
    const p = pageOf(build("two", { fight: 0, reads: (s) => s.fights === 1 }), storage);
    expect(p.continueRun()).toBe(true);
    expect(p.obs()).toEqual(seen.at(-1));
    expect(p.getSnapshot().shell.undoDepth).toBe(0);
    expect(undoLine(p.undoLeads(), p.nothingToUndo())).toBe("This is as far back as you can go: the game has changed since.");
  });
});

describe("a state told by another", () => {
  it("is itself again, its fields in their order, and shares what did not change", () => {
    const json = fc.jsonValue({ maxDepth: 4 });
    fc.assert(fc.property(json, json, (a, b) => {
        expect(JSON.stringify(patched(a, JSON.parse(JSON.stringify(deltaOf(a, b))) as never))).toBe(JSON.stringify(b));
      }), { numRuns: 500 });
    const was = { map: [{ at: 1 }, { at: 2 }], deck: ["a", "b", "c"], hp: 5, gone: 1 }, is = { map: [{ at: 1 }, { at: 2 }], deck: ["a", "x", "b", "c"], hp: 5, came: { n: 1 } };
    expect(deltaOf(was, is)).toEqual({ gone: 1, deck: [1, 0, "x"], came: [{ n: 1 }] });
    expect((patched(was, deltaOf(was, is)) as typeof is).map).toBe(was.map);
  });
});
