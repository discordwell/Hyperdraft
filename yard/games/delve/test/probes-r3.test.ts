// The defects T5 round 3's lookers found that the fixer fixed at their causes (the run's results/T5/r3/p0/looker-*.md;
// LN32), one example each, each failing without its fix. Each title names its finding.

import { describe, expect, it } from "vitest";
import type { EncSim, GameState } from "../../../packages/core/src/index.ts";
import { changeStacks, cloneState, createLog, encSim, legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { encounterState, flat } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { inHand } from "./helpers/course-fixture.ts";
import { intoFirstFight } from "./helpers/first-fight.ts";

describe("looker-rules R5 and R7: a snap is its number, and it meets Guard", () => {
  /** Wolves at the Door with only these cards in the deck. */
  const fold = (keys: readonly KindKey[]): GameState =>
    encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: keys.map((k) => ({ card: kindId(k), upgraded: true })), relics: [], flags: [], hp: 70 }, 3);
  const uid = (s: GameState, k: KindKey): number => inHand(s, k, game)[0]!;
  /** The hits on Wren in the Work alone (the end turn's block, before the foes' turn). */
  const workHits = (s: GameState, payload: string) => {
    const l = legalAction(game, s, `endTurn:${payload}`)!;
    const r = step(game, cloneState(s), l.action, { events: true });
    if (!r.ok) throw new Error("refused");
    const end = r.events.find((b) => b.block === "endTurn")!;
    return flat([end]).filter((e): e is Extract<typeof e, { e: "hit" }> => e.e === "hit" && e.target.unit === "player");
  };

  // Regression (R5): the snap of a wolf in the meadow's dark passed Guard, as the dark's own hits do; rule course.snaps
  // says a snap meets her Guard.
  it("R5: a wolf in the dark, struck while no wall stands, snaps back into Wren's Guard", () => {
    const s = fold(["brace", "chisel", "brace", "chisel", "brace", "chisel"]);
    // Brace first (Guard 6), then a Chisel on the farthest wolf, the one in the dark.
    const hits = workHits(s, `${uid(s, "brace")}@0,${uid(s, "chisel")}@1`);
    expect(hits).toHaveLength(1);
    expect(hits[0]!.amount).toBe(6);
    expect(hits[0]!.absorbed).toBe(6);
  });

  // Regression (R7): a wolf with Rise snapped for its number and its Rise; the foes line said its number alone.
  it("R7: a wolf with Rise snaps for its number, as its line says", () => {
    const s = fold(["pick", "pick", "pick", "pick", "pick", "pick"]);
    const risen = cloneState(s);
    const es: EncSim = encSim({ game, state: risen, log: createLog(false) });
    changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, "rise" as never, 2);
    const hits = workHits(risen, `${uid(risen, "pick")}@0`);
    expect(hits.map((h) => h.amount)).toEqual([6]);
    expect(renderObservation(observe(game, risen))).toMatch(/snaps back 6 when a card you lay hits it and no wall stands/);
  });
});

describe("LN32 (4); looker-rules R8, looker-first-timer F2, looker-screen S3: the text g forecasts a row before it is paid for", () => {
  /**
   * The starter the looker played (T5 r3, before LN109 made the starter plain hits and guards), so Wolves at the Door on
   * Regular dev seed 1000437 deals looker-screen's hand: wall, Cairn, Drive Home, two Picks, a Mattock.
   */
  const g = { ...game, content: { ...game.content, starterDeck: (["pick", "pick", "mattock", "chisel", "swing", "grain", "cairn", "drive", "wall", "lamp"] as const).map(kindId) } };
  /**
   * Wolves at the Door on Regular dev seed 1000437, the first choice left (looker-screen's hand: wall, Cairn, Drive Home,
   * two Picks, a Mattock, and both wolves' first moves). The looker's seed was 1000290 on the lead board; the run's map
   * opens its first fight under its own roll, which deals that hand on this seed.
   */
  // A4 (2026-12-18): the meadow has three cold opens, so the run names Wolves at the Door, as a replay names its own.
  const start = () => intoFirstFight(g, newRun(g, { seed: seed(1000437), difficulty: "regular", coldOpen: fightId(1) }));

  // Regression (found writing the forecast): "Pick #9" read Drystone Wall #9, as a number alone reads a card.
  it("a card named with another card's number is not that card", () => {
    const s = start();
    const obs = observe(g, s);
    const r = parseCommand("Work: Mattock on 1, Pick #9 on 3", actionNames(obs), obs, g);
    expect(r.ok ? r.legal.key : r.error).toMatch(/Pick #9 is not a card in your hand/);
    const bare = parseCommand("Work: Mattock on 1, #9 on 3", actionNames(obs), obs, g);
    expect(bare.ok).toBe(true);
  });
});
