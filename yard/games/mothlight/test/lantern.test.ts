import { expect, it } from "vitest";
import type { ActNo, GameState } from "../../../packages/core/src/index.ts";
import { cardUid, caseId, createLog, encounterKey, legalAction, newRun, observe, relicId, rngKeys, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { cardKey } from "../content/cards.ts";
import { game } from "../content/index.ts";
import { lanternOf, wickOf } from "../mechanics/wick.ts";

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

function without(state: GameState, relic: string): GameState {
  state.run.relics = state.run.relics.filter((r) => r !== relic);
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

// The lantern once went out when Bleeding or a set blow won the fight after a turn that ended on exactly one energy: by
// then the unused energy was gone, or the next turn's had come.
it("reads the energy the turn ended on when the last foe falls before your next play", () => {
  for (const [plays, last] of [[["play:4", "play:5"], "lit"], [["play:4"], "dark"]] as const) {
    const bled = start(without(fresh("1_shore"), "moth_jar"), "1_shore", 60);
    if (bled.screen.screen !== "encounter") throw new Error("no fight");
    for (const e of bled.screen.enc.enemies) Object.assign(e, { hp: 1, statuses: { ...e.statuses, bleeding: 1 } });
    expect(lanternOf(play(bled, ...plays, "endTurn:").run).last, "Bleeding").toBe(last);

    const set = start(without(fresh("1_shore"), "moth_jar"), "1_shore", 5);
    if (set.screen.screen !== "encounter") throw new Error("no fight");
    set.screen.enc.delayed.push({ effect: [{ op: "damage", amount: 9, times: 1, target: { sel: "allEnemies" } }], source: { src: "case" }, turn: 2 });
    expect(lanternOf(play(set, ...plays, "endTurn:").run).last, "a set blow").toBe(last);
  }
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

// Three people who had never seen the game won their first Hard runs with 16 to 28 Flame at the start of every fight of
// Act 3, and no foe there had a turn (2026-12-22). A streak is the act's now: its beacon takes the lights.
it("a beacon takes the lights a win would have kept, for max health, and the next act begins dark", () => {
  const boss = (act: ActNo) => String(game.content.acts.find((a) => a.act === act)!.boss.fallback).replace("moth_", "");
  const at = (act: ActNo, lit: number) => {
    const s = fresh(boss(act));
    s.run.hp = 40;
    s.run.mech = { ...s.run.mech, wick: { ...(s.run.mech?.["wick"] as object), lit } } as NonNullable<GameState["run"]["mech"]>;
    return start(s, boss(act), 1);
  };
  const one = at(1, 3);
  const lights = observe(game, one).screen;
  if (lights.view !== "encounter") throw new Error(lights.view);
  expect(wickOf(lights)).toMatchObject({ beacon: 2, won: { last: "out", gave: 0 } });
  const won = play(one, "play:4", "play:1:e1");
  expect(lanternOf(won.run)).toMatchObject({ lit: 0, last: "given", gave: 8 });
  expect(won.run.maxHp - one.run.maxHp).toBe(8);
  expect(won.run.hp).toBeGreaterThanOrEqual(48);
  expect(observe(game, won).run.carried).toBeUndefined();
  // The Buoy King gets up again from a blow that leaves other than 1.
  const up = play(at(1, 3), "play:1:e1");
  if (up.screen.screen === "encounter") up.screen.enc.enemies[0]!.hp = 1;
  const missed = play(up, "play:4", "play:2:e2");
  expect(lanternOf(missed.run)).toMatchObject({ lit: 0, last: "out" });
  expect(missed.run.maxHp).toBe(one.run.maxHp);
});

it("the last fight of all says nothing of a next one", () => {
  const boss = String(game.content.acts.at(-1)!.boss.fallback).replace("moth_", "");
  const s = observe(game, start(fresh(boss), boss)).screen;
  if (s.view !== "encounter") throw new Error(s.view);
  expect(wickOf(s)).toMatchObject({ beacon: 0, won: null });
});
