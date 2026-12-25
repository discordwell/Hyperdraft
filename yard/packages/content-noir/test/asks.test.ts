// What a room's rule asks for can be done whatever you carry. A relic may hide what a man means to do or take a card off
// your spend; it may not take away the slot he is given a card in, what he does once you hit him, or your last spend.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState, RelicId } from "@yard/core";
import { buildExampleState, legalActions } from "@yard/core";
import { noir } from "../src/index.ts";
import { act, enc, end, play, see, start } from "./verify/helpers.ts";

const cases = Object.keys(noir.content.cases) as CaseId[];
const deck = noir.content.starterDeck.map((card, i) => ({ label: `c${i}`, card, upgraded: false }));
const opened = (id: string, relics: readonly string[]): GameState =>
  buildExampleState(noir, { case: id as CaseId, difficulty: "hard", act: noir.content.cases[id as CaseId]!.act, hp: 900, gold: 300, deck, relics: relics as RelicId[], flags: [], shuffles: [], picks: [], enemies: {} });

/** Every slot to give a man something on the second turn, the first on which anybody moves, with nothing played. */
function slots(id: string, ...relics: string[]): string[] {
  let s = opened(id, relics);
  for (let i = 0; i < 30 && s.screen.screen === "encounter" && (enc(s).turn < 2 || see(s).pending !== null); i++) {
    const all = legalActions(noir, s);
    s = act(noir, s, (all.find((l) => l.key.startsWith("endTurn")) ?? all[0]!).action).state;
  }
  return s.screen.screen !== "encounter" ? [] : see(s).enemies.flatMap((e) => (e.answer === undefined ? [] : [`${e.enemy} ${e.answer.symbol ?? `${e.answer.gold} gold`}`]));
}

describe("whatever you carry", () => {
  // Regression (a whole run on Hard, 2026-12-22): with the Smoked Glasses on nobody at Five at Table could be named, no
  // mourner at the Wake given his symbol, and the man at the Toll's gate took nothing.
  it("a man who can be given a card can be given it with his intent hidden, in every room, and while he hesitates where the room asks it", () => {
    expect(cases.filter((c) => slots(c).join() !== slots(c, "smoked_glasses").join())).toEqual([]);
    expect(slots("five_at_table", "smoked_glasses").length).toBeGreaterThan(0);
    for (const c of ["five_at_table", "the_toll_on_hill_road"]) expect(slots(c, "forged_warrant"), c).toEqual(slots(c));
    // What only stops a move is not asked of a man who makes none.
    expect(slots("last_call_at_the_gilded_bell", "forged_warrant").length).toBeLessThan(slots("last_call_at_the_gilded_bell").length);
  });

  it("a man who minds being hit does his other move, seen or not", () => {
    const moves = (relics: string[]) => {
      const s = start(noir, { case: "coffee_in_the_jungle_act1", deck: Array<string>(12).fill("jab"), relics }), foe = enc(s).enemies.find((e) => e.enemy === "the_road_kid")!;
      return [foe.intent!.action, enc(play(noir, s, 1, foe.uid as number)).enemies.find((e) => e.uid === foe.uid)?.intent?.action];
    };
    expect([moves(["smoked_glasses"]), new Set(moves([])).size]).toEqual([moves([]), 2]);
  });

  // Shiner and Back Alley Rules hit back at the man at the Toll's gate, who has 1 health: the fight was over on turn 3.
  it("a man who isn't yours to hit is not hurt for hitting you", () => {
    let s = opened("the_toll_on_hill_road", ["shiner"]);
    for (let t = 0; t < 3; t++) s = end(noir, s);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["the_man_at_the_gate"]);
  });

  it("one card can be spent in every room with two off your spend, but where your hands are cuffed", () => {
    expect(cases.filter((c) => c !== "cuffed_to_the_witness" && see(opened(c, ["retainer", "violin_case", "a_hard_man"])).spendLimit! < 1)).toEqual([]);
  });
});
