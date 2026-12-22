import { expect, it } from "vitest";
import type { ActNo, GameState } from "../../../packages/core/src/index.ts";
import { cardUid, caseId, createLog, encounterKey, legalAction, newRun, observe, relicId, rngKeys, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { cardKey } from "../content/cards.ts";
import { game } from "../content/index.ts";
import { lanternOf } from "../mechanics/wick.ts";

const HAND = ["beam", "beam", "beam", "fold", "fold"];

function start(state: GameState, room: string, foe?: number): GameState {
  const id = caseId("moth_" + room);
  state.run.act = Number(room[0]) as ActNo;
  startEncounter({ game, state, log: createLog(false) }, { caseId: id, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error(room);
  if (foe !== undefined) for (const e of state.screen.enc.enemies) e.hp = foe;
  return state;
}

function fresh(room: string): GameState {
  const shuffle = rngKeys.shuffle(encounterKey(caseId("moth_" + room), null), 1);
  return newRun(game, {
    seed: seed(1), difficulty: "hard", relics: [relicId("moth_jar")], deck: HAND.map((k) => ({ card: cardKey(k), upgraded: false })),
    forced: { [shuffle]: { forced: "order", uids: HAND.map((_, i) => cardUid(i + 1)) } },
  });
}

function play(state: GameState, ...keys: string[]): GameState {
  for (const key of keys) {
    const entry = legalAction(game, state, key);
    if (!entry) throw new Error(`No ${key} among ${observe(game, state).legal.map((l) => l.key).join(", ")}`);
    const result = step(game, state, entry.action);
    if (!result.ok) throw new Error(result.rejected.reason);
    state = result.state;
  }
  return state;
}

const flame = (state: GameState) => {
  const s = observe(game, state).screen;
  if (s.view !== "encounter") throw new Error(s.view);
  return s.statuses["grit"] ?? 0;
};

it("a fight won on exactly one energy keeps the lantern lit, two Flame more each time, and any other win puts it out", () => {
  // Three energy: two plays leave one, one play leaves two, three leave none.
  const lit = play(start(fresh("1_shore"), "1_shore", 5), "play:4", "play:1:e1");
  expect(lanternOf(lit.run)).toMatchObject({ lit: 1, last: "lit" });
  const second = start(structuredClone(lit), "1_mast", 5);
  expect(flame(second)).toBe(2);
  const twice = play(second, "play:4", "play:1:e1");
  expect(lanternOf(twice.run)).toMatchObject({ lit: 2, last: "lit" });
  expect(flame(start(structuredClone(twice), "1_deep"))).toBe(4);
  for (const plays of [["play:1:e1"], ["play:4", "play:5", "play:1:e1"]]) {
    const out = play(start(structuredClone(twice), "1_deep", 5), ...plays);
    expect(lanternOf(out.run)).toMatchObject({ lit: 0, last: "out" });
    expect(flame(start(structuredClone(out), "1_mast"))).toBe(0);
  }
});

it("a lantern that was never lit stays dark, and the bar says what it carries", () => {
  const dark = play(start(fresh("1_shore"), "1_shore", 5), "play:1:e1");
  expect(lanternOf(dark.run)).toMatchObject({ lit: 0, last: "dark" });
  expect(observe(game, dark).run.carried).toBeUndefined();
  const lit = play(start(fresh("1_shore"), "1_shore", 5), "play:4", "play:1:e1");
  expect(observe(game, lit).run.carried).toEqual(["lantern lit: next fight starts with 2 Flame"]);
});

// A preview is as exact as the fight. The Choir Gull's badge once said 6 and it hit for 9: the Exposed its own move put
// on first was not in the number shown.
it("a move that exposes you first shows the hit it will really deal", () => {
  for (const room of ["1_mast", "2_mast"]) {
    const state = start(fresh(room), room);
    const s = observe(game, state).screen;
    if (s.view !== "encounter") throw new Error(s.view);
    const shown = s.enemies[0]!.intent!.parts.flatMap((p) => (p.part === "hit" ? [p.perHit * p.hits] : [])).reduce((a, b) => a + b, 0);
    const after = play(state, "endTurn:");
    expect(shown, room).toBe(state.run.hp - after.run.hp);
  }
});
