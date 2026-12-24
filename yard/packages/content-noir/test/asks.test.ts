// What a room's rule asks for can be done whatever you carry. A relic may hide what a man means to do or take a card off
// your spend; it may not take away the slot he is given a card in, what he does once you hit him, or your last spend.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState, RelicId } from "@yard/core";
import { buildExampleState, createLog, encSim, legalActions, observe, spendLimit, step } from "@yard/core";
import { noir } from "../src/index.ts";
import { enc, end, play, start } from "./verify/helpers.ts";

const cases = Object.keys(noir.content.cases) as CaseId[];
const deck = noir.content.starterDeck.map((card, i) => ({ label: `c${i}`, card, upgraded: false }));
const opened = (id: CaseId, relics: readonly string[]): GameState =>
  buildExampleState(noir, { case: id, difficulty: "hard", act: noir.content.cases[id]!.act, hp: 900, gold: 300, deck, relics: relics as RelicId[], flags: [], shuffles: [], picks: [], enemies: {} });

/** Every slot to give a man something on the second turn, the first on which anybody moves, with nothing played. */
function slots(from: GameState): string[] {
  const out: string[] = [];
  let s = from;
  for (let t = 1, i = 0; t <= 2 && i < 30; i++) {
    const o = t < 2 ? null : observe(noir, s).screen;
    if (o !== null && o.view !== "encounter") break;
    if (o !== null && o.pending === null) for (const e of o.enemies) if (e.answer !== undefined) out.push(`${e.enemy} ${e.answer.symbol ?? `${e.answer.gold} gold`}`);
    const all = legalActions(noir, s);
    const end = all.find((l) => l.key.startsWith("endTurn"));
    const r = step(noir, s, (end ?? all[0]!).action);
    if (!r.ok) throw new Error(`${enc(s).caseId}: ${(end ?? all[0]!).key} is refused`);
    s = r.state;
    if (end !== undefined) t++;
  }
  return out;
}
const limitOf = (s: GameState): number => spendLimit(encSim({ game: noir, state: s, log: createLog(false) }));

describe("whatever you carry", () => {
  // Regression (a whole run on Hard, 2026-12-22): with the Smoked Glasses on nobody at Five at Table could be named, no
  // mourner at the Wake given his symbol, and the man at the Toll's gate took nothing.
  it("a man who can be given a card can be given it with his intent hidden, in every room", () => {
    const wrong = cases.flatMap((c) => {
      const plain = slots(opened(c, [])), hidden = slots(opened(c, ["smoked_glasses"]));
      return JSON.stringify(plain) === JSON.stringify(hidden) ? [] : [`${c}: ${plain.join(", ")} / ${hidden.join(", ")}`];
    });
    expect(wrong).toEqual([]);
    expect(slots(opened("five_at_table" as CaseId, ["smoked_glasses"]))).toHaveLength(5);
  });

  it("a man told dead, or a towel lifted, while he hesitates", () => {
    expect(slots(opened("five_at_table" as CaseId, ["forged_warrant"]))).toHaveLength(5);
    expect(slots(opened("the_toll_on_hill_road" as CaseId, ["forged_warrant"]))).toEqual(["the_man_at_the_gate 12 gold"]);
    // What only stops a move is not asked of a man who makes none.
    const gilded = opened("last_call_at_the_gilded_bell" as CaseId, []), warrant = opened("last_call_at_the_gilded_bell" as CaseId, ["forged_warrant"]);
    expect(slots(warrant).length).toBeLessThan(slots(gilded).length);
  });

  it("hit a man who minds it, and he does his other move, seen or not", () => {
    const intents = (relics: string[]) => {
      const s = start(noir, { case: "coffee_in_the_jungle_act1", deck: Array<string>(12).fill("jab"), relics });
      const foe = enc(s).enemies.find((e) => e.enemy === "the_road_kid")!;
      return [foe.intent!.action, enc(play(noir, s, 1, foe.uid as number)).enemies.find((e) => e.uid === foe.uid)?.intent?.action];
    };
    expect(intents(["smoked_glasses"])).toEqual(intents([]));
    expect(new Set(intents([])).size).toBe(2);
  });

  // Right Back at You and Back Alley Rules hit back at the man at the Toll's gate, who has 1 health: the fight was over on turn 3.
  it("a man who isn't yours to hit is not hurt for hitting you", () => {
    let s = opened("the_toll_on_hill_road" as CaseId, ["shiner"]);
    for (let t = 0; t < 3; t++) s = end(noir, s);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["the_man_at_the_gate"]);
  });

  it("one card can be spent in every room with two off your spend, but where your hands are cuffed", () => {
    const none = cases.filter((c) => limitOf(opened(c, ["retainer", "violin_case", "a_hard_man"])) < 1);
    expect(none).toEqual(["cuffed_to_the_witness"].filter((c) => none.includes(c as CaseId)));
  });
});
