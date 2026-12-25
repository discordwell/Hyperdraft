// The routes measure on a game whose fights are not won by damage (ask beast T3-routes-shape): its foes stay on the
// board at 0 until its module takes them (core `atZero: "stays"`), so the measure's stress, every foe's health times
// ten, kept every foe short of 0 through the windows it reads, and nothing the module does with a foe at 0 (a pen, a
// cage) was ever read. Under stress such a game's foes keep their own health and the room is filled again as it is
// cleared, as the third game's stand-in keeps it full; any other game's foes take ten times their health, as before.

import { describe, expect, it } from "vitest";
import type { Game, GameEvent, GameState, LogEntry } from "@yard/core";
import { caseId, legalAction, observe, step } from "@yard/core";
import { encounterState, makeBot, publicModel } from "@yard/sim";
import { REFILLS, shaped } from "../src/index.ts";
import { herdGame } from "../../sim/test/contract/herd.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const FIRST = caseId("scaffold_first");
const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/** One fight of `g` read to turn 9 by the searching player at 10 times the player's health: the events it met. */
function readTo9(g: Game): GameEvent[] {
  let s: GameState = encounterState(g, { caseId: FIRST, difficulty: "hard", soured: false, deck: Array.from({ length: 10 }, () => ({ card: "scaffold_strike" as never, upgraded: false })), relics: [], flags: [], hp: 600 }, 3);
  const bot = makeBot(g, { bot: "t2" });
  bot.reset();
  const out: GameEvent[] = [];
  for (let i = 0; i < 400 && s.screen.screen === "encounter" && s.screen.enc.turn <= 9; i++) {
    const l = legalAction(g, s, bot.decide(observe(g, s), publicModel(g, s)).key)!;
    const r = step(g, s, l.action, { events: true });
    if (!r.ok) throw new Error("refused");
    out.push(...flat(r.events));
    s = r.state;
  }
  return out;
}

describe("the measure's stress on a game whose foes stay at 0", () => {
  it("keeps each foe's own health and fills the room again as it is cleared; a game that kills at 0 is stressed by health as before", () => {
    const herd = shaped(herdGame, { masks: [], stress: 10 });
    expect(Object.values(herd.content.enemies).map((e) => e.hp)).toEqual(Object.values(herdGame.content.enemies).map((e) => e.hp));
    expect(herd.content.cases[FIRST]!.waves).toHaveLength(herdGame.content.cases[FIRST]!.waves.length + REFILLS);
    const plain = shaped(scaffold, { masks: [], stress: 10 });
    expect(Object.values(plain.content.enemies).map((e) => e.hp)).toEqual(Object.values(scaffold.content.enemies).map((e) => e.hp * 10));
    expect(plain.content.cases[FIRST]!.waves).toEqual(scaffold.content.cases[FIRST]!.waves);
  });

  // Bug 2026-12-10: no foe reached 0 under the measure, so what a game does with a foe at 0 was never read.
  it("brings the module's own work into the windows the measure reads: foes caged and more walking in", () => {
    const events = readTo9(shaped(herdGame, { masks: [], stress: 10 }));
    expect(events.filter((e) => e.e === "defeated" && e.caged === true).length).toBeGreaterThan(1);
    expect(events.filter((e) => e.e === "arrived").length).toBeGreaterThan(2);
  });
});
