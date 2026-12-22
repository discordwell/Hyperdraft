// What the screen says before the end of the turn on a short cage with the door's hold offered (promise 10; A1's rules
// unit, 2026-12-17). Regressions named by the example units: the text game's end-of-turn line said what a hold costs in
// health and not that its cell takes every bar (examples-door, forecast-hold), and the dare's line said a forfeit lost
// in the middle of the turn lands next turn where the held door would clear the room and leave it owed at the next
// fight (examples-dare). Played on the pack's The Mirror: a dare of two, a door of one in the middle of the turn that
// loses it, and the last thing run into a cage its bars are short of. A3 r1: the dare is Double Dare, which puts up no
// bars (Last to Leave's 14 bars, the pool's number, held the cage).

import { describe, expect, it } from "vitest";
import type { DeckEntry, ExampleSetup, GameState, Json } from "../../../packages/core/src/index.ts";
import { buildExampleState, cloneState, createLog, encSim, observeMech, step, wordsOf } from "../../../packages/core/src/index.ts";
import { labelsOf } from "../../../packages/core/src/examples/checks.ts";
import { game } from "../content/index.ts";
import { pieceCaseId } from "../content/fights.ts";
import { fightId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import type { CageState, DareState } from "../mechanics/types.ts";
import { CAGE, DARE } from "../mechanics/types.ts";
import { dareTuning } from "../mechanics/dare/tuning.ts";

const card = (label: string, k: KindKey): DeckEntry => ({ label, card: kindId(k), upgraded: false });
/** A lost dare's forfeit with none open beside it: the dare's tuning (P-dares' numbers). */
const FORFEIT = dareTuning(game).forfeit;

const setup: ExampleSetup = {
  case: pieceCaseId({ key: "mirror" }),
  difficulty: "regular",
  hp: 70,
  gold: 0,
  relics: [],
  flags: [],
  picks: [],
  enemies: { M1: 1, M2: 2 },
  deck: [card("LtL", "double_dare"), card("JumpA", "jump_scare"), card("Hundred", "hundred_days"), card("JumpB", "jump_scare"), card("Bars", "put_up_bars")],
  shuffles: [["LtL", "JumpA", "Hundred", "JumpB", "Bars"]],
};

/** The fight after Double Dare, Jump Scare on M1, A Hundred Days (a door of one: the dare is lost), Jump Scare on M2 and Put Up Bars, short of its push. */
function shortWithHold(): GameState {
  const labels = labelsOf(setup);
  let s = buildExampleState(game, setup);
  for (const [label, target] of [["LtL", null], ["JumpA", "M1"], ["Hundred", null], ["JumpB", "M2"], ["Bars", null]] as const) {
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
      `Dare lost: a forfeit of ${FORFEIT} health lands at the start of next turn if the cage bursts, and is owed at the next fight if you hold the door, which clears the room.`,
    ]);
    const owed = (x: GameState): unknown => (x.run.mech?.[DARE] as { readonly owed: readonly number[] }).owed;
    expect(owed(ended(s, "hold"))).toEqual([FORFEIT]);
    const burst = ended(s, "press");
    expect(owed(burst)).toEqual([]);
    expect(burst.screen.screen).toBe("encounter");
  });
});

// A1 r1, the verifier's finding 4: half of each mend above had no test. A break that named `heldFight` where the hold
// clears the run's last room, and one that said "the cell takes every bar" over a cage with no bars up, both passed.
describe("what the screen says before the end of the turn, at the edges of the two mends", () => {
  /** The state after `change`, made on a copy of the fight's state (an opening position). */
  function edited(s0: GameState, change: (es: ReturnType<typeof encSim>, c: CageState, d: DareState) => void): GameState {
    const s = cloneState(s0);
    const es = encSim({ game, state: s, log: createLog(false) });
    change(es, es.enc.mech![CAGE] as unknown as CageState, es.enc.mech![DARE] as unknown as DareState);
    return s;
  }

  it("a forfeit due in the run's last fight, on a short cage whose held door clears its room: next turn on a burst, as the fight closes on a hold", () => {
    // A boss of the last act is the run's last fight (dare/index.ts `lastFight`): the run in Act 3, at Act 1's boss room
    // for its numbers (A4 r1, the integrator: with one act, Act 1's boss was the last fight). The Counting Man (push 23)
    // and two Hall Moths (4 each) all in the cage against 28 bars, 3 short, so the hold costs 6; a forfeit of 7 booked
    // this turn.
    const boss: ExampleSetup = { ...setup, act: 3, case: fightId("boss"), enemies: { C: 1, M1: 2, M2: 3 }, deck: [card("Bars", "put_up_bars"), card("Duck", "duck")], shuffles: [["Bars", "Duck"]] };
    const s = edited(buildExampleState(game, boss), (es, c, d) => {
      for (const e of es.enc.enemies) {
        e.hp = 0;
        c.inCage.push(e.uid);
      }
      c.bars = 28;
      d.due.push(7);
    });
    expect(said(s, CAGE).find((l) => l.includes("End of turn"))).toMatch(/^ {2}End of turn: hold the door \(take 6\), and the cell takes every bar, or the cage bursts/);
    expect(said(s, DARE)).toEqual(["A forfeit of 7 health lands at the start of next turn if the cage bursts, and as the fight closes if you hold the door, which clears the last room."]);
    // Held, the room clears and the run is won: the door's 6 and the forfeit's 7 both land now.
    const held = ended(s, "hold");
    expect(held.run.lastEncounter?.result).toBe("victory");
    expect(held.run.hp).toBe(70 - 6 - 7);
  });

  it("a held door over a cage with no bars up says nothing of the bars", () => {
    // The Mirror: Jump Scare runs M1 in (12, then its own Loud 3: panic 7), so it pushes 11 against no bars.
    const labels = labelsOf(setup);
    const r = step(game, buildExampleState(game, setup), { t: "play", card: labels.cards.get("JumpA")!, target: labels.enemies.get("M1")! });
    if (!r.ok) throw new Error("Jump Scare was refused");
    expect(said(r.state, CAGE).find((l) => l.includes("End of turn"))).toBe("  End of turn: hold the door (take 22), or the cage bursts: 1 gets out at half its nerve, Cornered.");
  });
});
