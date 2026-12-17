// What the screen says before the end of the turn on a short cage with the door's hold offered (promise 10; A1's rules
// unit, 2026-12-17). Regressions named by the example units: the text game's end-of-turn line said what a hold costs in
// health and not that its cell takes every bar (examples-door, forecast-hold), and the dare's line said a forfeit lost
// in the middle of the turn lands next turn where the held door would clear the room and leave it owed at the next
// fight (examples-dare). Played on the pack's The Mirror: a dare of two, a door of one in the middle of the turn that
// loses it, and the last thing run into a cage its bars are short of.

import { describe, expect, it } from "vitest";
import type { DeckEntry, ExampleSetup, GameState, Json } from "../../../packages/core/src/index.ts";
import { buildExampleState, createLog, encSim, observeMech, step, wordsOf } from "../../../packages/core/src/index.ts";
import { labelsOf } from "../../../packages/core/src/examples/checks.ts";
import { game } from "../content/index.ts";
import { pieceCaseId } from "../content/fights.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { CAGE, DARE } from "../mechanics/types.ts";

const card = (label: string, k: KindKey): DeckEntry => ({ label, card: kindId(k), upgraded: false });

const setup: ExampleSetup = {
  case: pieceCaseId({ key: "mirror" }),
  difficulty: "regular",
  hp: 70,
  gold: 0,
  relics: [],
  flags: [],
  picks: [],
  enemies: { M1: 1, M2: 2 },
  deck: [card("LtL", "last_to_leave"), card("Found", "found_you"), card("Hundred", "hundred_days"), card("Jump", "jump_scare"), card("Bars", "put_up_bars")],
  shuffles: [["LtL", "Found", "Hundred", "Jump", "Bars"]],
};

/** The fight after Last to Leave, Found You! on M1, A Hundred Days (a door of one: the dare is lost) and Jump Scare on M2. */
function shortWithHold(): GameState {
  const labels = labelsOf(setup);
  let s = buildExampleState(game, setup);
  for (const [label, target] of [["LtL", null], ["Found", "M1"], ["Hundred", null], ["Jump", "M2"]] as const) {
    const r = step(game, s, { t: "play", card: labels.cards.get(label)!, target: target === null ? null : labels.enemies.get(target)! });
    if (!r.ok) throw new Error(`${label} was refused`);
    s = r.state;
  }
  return s;
}

/** The state after an end of the turn the step takes. */
function ended(s: GameState, payload: "hold" | "press"): GameState {
  const r = step(game, s, { t: "endTurn", payload });
  if (!r.ok) throw new Error(`the end of the turn on ${payload} was refused`);
  return r.state;
}

function said(s: GameState, id: typeof CAGE | typeof DARE): readonly string[] {
  const es = encSim({ game, state: s, log: createLog(false) });
  const view = observeMech(es)![id] as Json;
  const m = id === CAGE ? game.rules.mechanics.defining : game.rules.mechanics.risk!;
  return m.narrate!(view, wordsOf(game));
}

describe("what the screen says before the end of the turn, on a short cage he may hold", () => {
  const s = shortWithHold();

  it("the end-of-turn line says the held door's cell takes every bar, as the hold does", () => {
    const end = said(s, CAGE).find((l) => l.includes("End of turn"))!;
    expect(end).toMatch(/hold the door \(take \d+\), and the cell takes every bar, or the cage bursts/);
    // The hold cleared the room: the fight is won.
    expect(ended(s, "hold").screen.screen).toBe("reward");
  });

  it("the dare lost in the middle of the turn says where its forfeit lands on each end: next turn on a burst, owed at the next fight on a hold", () => {
    expect(said(s, DARE)).toEqual([
      "Dare lost: a forfeit of 7 health lands at the start of next turn if the cage bursts, and is owed at the next fight if you hold the door, which clears the room.",
    ]);
    const owed = (x: GameState): unknown => (x.run.mech?.[DARE] as { readonly owed: readonly number[] }).owed;
    expect(owed(ended(s, "hold"))).toEqual([7]);
    const burst = ended(s, "press");
    expect(owed(burst)).toEqual([]);
    expect(burst.screen.screen).toBe("encounter");
  });
});
