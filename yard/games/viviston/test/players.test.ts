// Every fight there is has an end, on both difficulties.

import { expect, it } from "vitest";
import { GROUPS } from "../content/groups.ts";
import { NUMBERS } from "../content/numbers.ts";
import { start } from "../fight/engine.ts";
import { player, playOut, PLAYERS } from "../fight/players.ts";
import type { State } from "../fight/types.ts";
import { groupOn } from "../rules/reckon.ts";
import type { Difficulty } from "../rules/types.ts";
import { K } from "./board.ts";

const DECK = ["palm", "palm", "palm", "palm", "palm", "seam", "seam", "sling", "sling", "greatArm", "whip", "coatHooks", "hug"];
const against = (group: string, seed: number, difficulty: Difficulty = "regular"): State => {
  const g = groupOn(GROUPS[group] as (typeof GROUPS)[string], difficulty);
  return start(K, {
    hard: difficulty === "hard", seed, group, act: g.act, rank: g.rank, foes: g.foes, ...(g.arrives === undefined ? {} : { arrives: g.arrives }), ...(g.back === undefined ? {} : { back: g.back.map((kind) => ({ kind, blood: 0 })) }), deck: DECK.map((id) => ({ uid: null, id, way: null })), people: [], places: Array.from({ length: NUMBERS.start.arms + g.act - 1 }, () => "plain"),
    blood: 70, max: 70, containers: 9, lights: 30, city: 0, hits: 1, begins: [], carry: {},
  });
};

// No fight without an end (found 2026-12-22, in three of them), nor one that nothing can be done about on the first turn.
it.each(Object.entries(GROUPS).flatMap(([group, { hard }]) => [[group, "regular"] as const, ...(hard === undefined ? [] : [[group, "hard"] as const])]))("%s is fought to an end on %s", (group, difficulty) => {
  for (const seed of [1, 2]) {
    const s = against(group, seed, difficulty);
    expect(player(K, PLAYERS.QUICK, seed)(s)).not.toBe("end");
    expect(playOut(K, s, PLAYERS.QUICK, seed, 40).over).not.toBeNull();
  }
});
