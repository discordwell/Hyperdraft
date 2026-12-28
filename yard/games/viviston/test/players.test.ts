// Every fight there is has an end, on both difficulties.

import { expect, it } from "vitest";
import { GROUPS } from "../content/groups.ts";
import { NUMBERS } from "../content/numbers.ts";
import { start, step } from "../fight/engine.ts";
import { player, playOut, PLAYERS } from "../fight/players.ts";
import type { State } from "../fight/types.ts";
import { groupOn } from "../rules/reckon.ts";
import type { Difficulty } from "../rules/types.ts";
import { board, K } from "./board.ts";

const DECK = ["palm", "palm", "palm", "palm", "palm", "seam", "seam", "sling", "sling", "greatArm", "whip", "coatHooks", "hug"];
const against = (group: string, difficulty: Difficulty, people: readonly string[] = []): State => {
  const g = groupOn(GROUPS[group] as (typeof GROUPS)[string], difficulty);
  return start(K, {
    hard: difficulty === "hard", seed: 1, group, act: g.act, rank: g.rank, foes: g.foes, ...(g.arrives === undefined ? {} : { arrives: g.arrives }), ...(g.back === undefined ? {} : { back: g.back.map((kind) => ({ kind, blood: 0 })) }), deck: DECK.map((id) => ({ uid: null, id, way: null })), people: people.map((id) => ({ id, counts: {} })), places: Array.from({ length: NUMBERS.start.arms + g.act - 1 }, () => "plain"),
    blood: 70, max: 70, containers: 9, lights: 30, hits: 1, begins: [], carry: {},
  });
};

// No fight without an end (found 2026-12-22, in three of them), nor one that nothing can be done about on the first turn.
it.each(Object.entries(GROUPS).flatMap(([group, { hard }]) => [[group, "regular"] as const, ...(hard === undefined ? [] : [[group, "hard"] as const])]))("%s is fought to an end on %s", (group, difficulty) => {
  const s = against(group, difficulty);
  expect(player(K, PLAYERS.QUICK, 1)(s)).not.toBe("end");
  expect(playOut(K, s, PLAYERS.QUICK, 1, 40).over).not.toBeNull();
});

// Three runs of 150 stood sixty turns beside a last ship with one to three hull (found 2026-12-25): a container in a great hand could break it at any time, and that hand, free again on a board without a ship, looked better than any win.
it("breaks a last ship that it can break now, at the latest one turn on, with something in its hands", () => {
  const s = board({ hand: ["goodRiddance:60", "palm", "palm"], deck: ["palm", "palm", "palm", "palm"], foes: [{ kind: "pigeon", hull: 1 }], things: [{ kind: "crate", n: 9, in: "a0" }], crates: 3, turn: 6 });
  const { over, turn } = playOut(K, s, PLAYERS.TWO, 1, 12);
  expect([over, turn <= 7]).toEqual(["won", true]);
});

/** The fight after QUICK's first turn, and how many of its hands were on another hand when that ended. */
const turnOne = (from: State): { readonly blood: number; readonly wounds: number; readonly linked: number } => {
  const next = player(K, PLAYERS.QUICK, 1); let s = from, linked = 0;
  for (let key = ""; key !== "end" && s.over === null; ) { key = next(s); linked = s.arms.filter((a) => a.on?.startsWith("a")).length; s = step(K, s, key).state; }
  return { blood: s.blood, wounds: s.wounds.reduce((n, w) => n + w.n, 0), linked };
};
// A chain of hands was one move among single hands, and brought more than any of them: with somebody aboard who speaks of grip every hand went into it on turn 1, and nothing stood before the blow. QUICK won 13 of 100 runs on Hard,
// where it had won 22 (found 2026-12-27).
it.each([["achille", "orchard"], ["achille", "ringDoorPolicy"], ["achille", "ringOpenWounds"], ["lunt", "ringDoorPolicy"]] as const)("with %s aboard QUICK comes out of its first turn against %s no worse than with nobody", (who, group) => {
  const [alone, helped] = [turnOne(against(group, "hard")), turnOne(against(group, "hard", [who]))];
  expect(helped.blood - helped.wounds).toBeGreaterThanOrEqual(alone.blood - alone.wounds);
});
it("QUICK still lays a chain of hands where that is worth more", () => {
  expect(turnOne(board({ hand: ["tugOfWar", "tugOfWar", "tugOfWar", "palm", "palm", "palm"], deck: ["palm", "palm"], foes: [{ kind: "post", hull: 200, pull: 40 }] })).linked).toBeGreaterThanOrEqual(3);
});
// Hands that held each other had no end of grip to add up, and the count of a run broke off there (found 2026-12-27): the hand of a chain that has thrown what it held is free, with the next one still on it.
it("QUICK lays no hand on one that already hangs on it", () => {
  const s = board({ hand: ["oneWithButtons", "palm", "mother+own", "palm"], deck: ["palm", "palm"], foes: [{ kind: "post", hull: 200, pull: 40 }], on: { a1: "a0" } });
  expect(s.arms.map((a) => a.on)).toEqual([null, "a0", null, null]);
  expect(() => player(K, PLAYERS.QUICK, 1)(s)).not.toThrow();
});
