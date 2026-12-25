// The bold player (`--habits bold`; src/habits.ts): three habits laid on any player, each held on a small case. At a stop
// that heals or makes cards better it makes them better, with a hard fight and an easier way both open it takes the hard
// fight, and it takes every gift with a catch; hurt below the habit's share of its health it heals and goes round. It
// changes those three decisions and no other, and a player without the flag is the player it was.

import { describe, expect, it } from "vitest";
import type { GameState, Observation, RunState } from "@yard/core";
import { legalAction, newRun, observe, seed, step } from "@yard/core";
import type { RunRow } from "../src/index.ts";
import { HabitBot, RUN_DEFAULTS, crossingAt, describeSpec, makeBot, newStats, parseFlags, playMeasuredRun, publicModel, splitFlags } from "../src/index.ts";
import { eitherRest, onMap, pick, player, stubMap, withGift } from "./habits-cases.ts";

const PLAYERS = ["--bot greedy", "--bot t2", "--bot random", "--bot t2 --route random", "--bot p4 --la-samples 1 --la-horizon 0 --la-boss 0"];
/** Bold's shares as they are: games are tuned with bold, so they do not move with the other presets. */
const SHARE = { rest: 0.2, hard: 0.25 };

describe("--habits bold", () => {
  it("at a stop that heals or makes cards better, makes cards better, and heals below its share or with no card left to better", () => {
    for (const p of PLAYERS) {
      const at = (share: number, more: Partial<RunState> = {}) => {
        const s = onMap(eitherRest, "rest", ["fight"], share);
        return pick(eitherRest, { ...s, run: { ...s.run, ...more } }, `${p} --habits bold`);
      };
      expect([p, at(1), at(SHARE.rest + 0.02), at(SHARE.rest - 0.02)]).toEqual([p, "offDuty:study", "offDuty:study", "offDuty:rest"]);
      const deck = onMap(eitherRest, "rest", ["fight"], 0.6).run.deck;
      const all = Object.fromEntries(Object.entries(deck).map(([k, c]) => [k, { ...c, tier: 1 }])) as RunState["deck"];
      expect([p, ["offDuty:rest", "offDuty:study"].includes(at(0.6, { deck: all }))]).toEqual([p, true]);
    }
    // The player under it, hurt but over the share, heals: the habit is what changed.
    expect(pick(eitherRest, onMap(eitherRest, "rest", ["fight"], SHARE.rest + 0.02), "--bot greedy")).toBe("offDuty:rest");
    const s = onMap(eitherRest, "rest", ["fight"], 0.6);
    const done: GameState = { ...s, run: { ...s.run, deck: Object.fromEntries(Object.entries(s.run.deck).map(([k, c]) => [k, { ...c, tier: 1 }])) as RunState["deck"] } };
    expect(crossingAt(eitherRest, observe(eitherRest, done))).toBeNull();
  });

  it("with a hard fight and an easier way both open, takes the hard fight on whichever side, and goes round below its share", () => {
    for (const p of PLAYERS)
      for (const ways of [["elite", "rest"], ["rest", "elite"], ["fight", "elite", "shop"]]) {
        const hard = `travel:2${"abc"[ways.indexOf("elite")]}`;
        const over = pick(stubMap, onMap(stubMap, "fight", ways, SHARE.hard + 0.02), `${p} --habits bold`);
        const under = pick(stubMap, onMap(stubMap, "fight", ways, SHARE.hard - 0.02), `${p} --habits bold`);
        expect([p, ways, over, under === hard]).toEqual([p, ways, hard, false]);
      }
    // The player under it goes round there; and of two hard fights the player under it picks.
    expect(pick(stubMap, onMap(stubMap, "fight", ["elite", "rest"], SHARE.hard + 0.02), "--bot t2")).toBe("travel:2b");
    expect(["travel:2a", "travel:2c"]).toContain(pick(stubMap, onMap(stubMap, "fight", ["elite", "rest", "elite"], 1), "--bot t2 --habits bold"));
    // With one kind of way open there is nothing to change.
    for (const ways of [["elite", "elite"], ["rest", "fight"]]) expect(crossingAt(stubMap, observe(stubMap, onMap(stubMap, "fight", ways, 1)))).toBeNull();
  });

  it("takes a gift with a catch every time it is offered, however hurt, where the module says it is one", () => {
    const named = withGift(true);
    const plain = withGift(false);
    for (const share of [1, 0.1]) {
      const s = (g: typeof named) => onMap(g, "fight", ["fight", "rest"], share);
      for (const p of PLAYERS) expect([p, pick(named, s(named), `${p} --habits bold`)]).toEqual([p, "mech:gift:purse"]);
      expect(pick(named, s(named), "--bot greedy")).not.toBe("mech:gift:purse");
      expect(pick(plain, s(plain), "--bot greedy --habits bold")).not.toBe("mech:gift:purse");
    }
  });

  // Stays: bold is the player it is laid on but for three choices, 22 December 2026.
  it("changes those three decisions and no other: at every other state of whole runs it plays as the player under it", () => {
    let crossed = 0;
    let same = 0;
    for (const s of [1, 2, 3]) {
      const under = player(eitherRest, "--bot greedy");
      const bold = player(eitherRest, "--bot greedy --habits bold");
      let state = newRun(eitherRest, { seed: seed(s), difficulty: "hard" });
      for (let i = 0; i < 2000 && state.screen.screen !== "over"; i++) {
        const obs: Observation = observe(eitherRest, state);
        const model = publicModel(eitherRest, state);
        const d = bold.decide(obs, model);
        if (crossingAt(eitherRest, obs) !== null) crossed++;
        else {
          expect(d.key).toBe(under.decide(obs, model).key);
          same++;
        }
        const r = step(eitherRest, state, legalAction(eitherRest, state, d.key)!.action, { events: false });
        if (!r.ok) throw new Error("rejected");
        state = r.state;
      }
    }
    expect(crossed).toBeGreaterThan(0);
    expect(same).toBeGreaterThan(100);
  });

  it("plays a seed the same way every time", () => {
    const run = (): Pick<RunRow, "result" | "hpCurve" | "fightHp" | "growth"> => {
      const { result, hpCurve, fightHp, growth } = playMeasuredRun(eitherRest, 5, player(eitherRest, "--bot greedy --habits bold"), newStats(), { ...RUN_DEFAULTS, difficulty: "hard" });
      return { result, hpCurve, fightHp, ...(growth === undefined ? {} : { growth }) };
    };
    expect(run()).toEqual(run());
  });

  it("is a flag of every run command, in the run's record; without it the spec and the player are as they were", () => {
    const bold = parseFlags(splitFlags("--game stub-map --bot t2 --habits bold"));
    const none = parseFlags(splitFlags("--game stub-map --bot t2"));
    expect(bold.spec).toEqual({ ...none.spec, habits: "bold" });
    expect(describeSpec(bold)).toBe(`${describeSpec(none)} habits=bold`);
    expect(none.spec).toEqual({ bot: "t2" });
    expect(makeBot(stubMap, bold.spec)).toBeInstanceOf(HabitBot);
    expect(makeBot(stubMap, none.spec)).not.toBeInstanceOf(HabitBot);
    expect(() => parseFlags(splitFlags("--habits timid"))).toThrow(/bold/);
    const { map: _, ...content } = stubMap.content;
    expect(() => makeBot({ ...stubMap, content }, bold.spec)).toThrow(/map/);
  });
});
