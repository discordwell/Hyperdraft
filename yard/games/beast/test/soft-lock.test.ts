// LN152 to LN156 (T7 r4): the owner's soft lock, on the owner's own run. In The Tenant (Hard, seed 3919102971, the
// round-2 build) the owner put up 8 bars and frightened the Hall Moth 3 past its nerve; the pen burst, and under the
// burst arm "stays" the moth kept that Fright, ran back in at every press and burst the pen again while each hand's Loud
// bars frightened it more. The run is rebuilt here from the owner's own keys, so these tests hold the rules on the board
// a person reached, not on one built by hand.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { createLog, encSim, gameForRun, legalAction, newRun, seed, step } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import type { PenState, PenTuning } from "../mechanics/types.ts";
import { PEN } from "../mechanics/types.ts";
import { beastTunings } from "../variants/index.ts";

/** The owner's keys from the run's start to The Tenant's first hand (the client's door keys left out: a press names its door). */
const TO_TENANT = [
  "play:8", "play:7", "play:5", "play:6", "play:2:e3", "endTurn:hold", "play:9", "play:3:e2", "endTurn:hold", "play:8", "play:5",
  "play:9", "endTurn:hold", "play:6", "play:7", "endTurn:hold", "play:8", "endTurn:shut", "skipCard", "travel:2a",
];
/** The owner's first turn in The Tenant: Put Up Bars, Lean on It, Surprise! on the moth, Hello, Everybody!, the press. */
const OVER_SCARE = ["play:6", "play:8", "play:3:e1", "play:10", "endTurn:hold"];

/** The pack with the pen's burst set to an arm, its named tunings read over the changed content (so a run keeps it). */
function withBurst(burst: PenTuning["burst"]): Game {
  const t = pack.content.tuning as unknown as { mech: { pen: PenTuning } };
  const content = { ...pack.content, tuning: { ...t, mech: { ...t.mech, pen: { ...t.mech.pen, burst } } } } as unknown as Game["content"];
  return { ...pack, content, tunings: beastTunings(content) };
}

function act(game: Game, s: GameState, key: string): GameState {
  const g = gameForRun(game, s.run);
  const l = legalAction(g, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(g, s, l.action);
  if (!r.ok) throw new Error(`${key} was refused`);
  return r.state;
}

const keys = (game: Game, s: GameState, ks: readonly string[]): GameState => ks.reduce((x, k) => act(game, x, k), s);

function ownerRun(game: Game): GameState {
  const s0 = newRun(game, { seed: seed(3919102971), difficulty: "hard", profile: { runsPlayed: 0, coldOpensSeen: [] }, tuning: "as-decided" });
  return keys(game, s0, TO_TENANT);
}

const penOf = (game: Game, s: GameState): PenState => encSim({ game: gameForRun(game, s.run), state: s, log: createLog(false) }).enc.mech![PEN] as unknown as PenState;
const moth = (game: Game, s: GameState) => {
  const es = encSim({ game: gameForRun(game, s.run), state: s, log: createLog(false) });
  const e = es.enc.enemies[0]!;
  const p = es.enc.mech![PEN] as unknown as PenState;
  return { fright: e.maxHp - e.hp + (p.past[String(e.uid)] ?? 0), nerve: e.maxHp, inside: p.inside.includes(e.uid) };
};

describe("LN152: the owner's soft lock in The Tenant", () => {
  it("the owner's keys reach The Tenant, and the owner's first turn bursts the pen with the moth 3 past its nerve", () => {
    const game = withBurst("half");
    const s = ownerRun(game);
    expect(s.screen.screen).toBe("encounter");
    expect(moth(game, s)).toEqual({ fright: 0, nerve: 8, inside: false });
    const before = keys(game, s, OVER_SCARE.slice(0, -1));
    expect(moth(game, before).fright).toBe(11);
    expect(penOf(game, keys(game, s, OVER_SCARE)).bursts).toBe(1);
  });

  it("the pack's burst calms the moth to half its nerve, so the next press, with nothing played, does not burst again", () => {
    const burstAgain = (game: Game): boolean => {
      const after = keys(game, ownerRun(game), OVER_SCARE);
      return penOf(game, act(game, after, "endTurn:hold")).bursts > 1;
    };
    // The pack (half): out at Fright 4 of 8, its panic gone, it does not run back in.
    const after = keys(pack, ownerRun(pack), OVER_SCARE);
    expect(moth(pack, after)).toEqual({ fright: 4, nerve: 8, inside: false });
    expect(burstAgain(pack)).toBe(false);
    // The arm the owner played (stays): it runs straight back in, pushing 9 against no bars, and bursts the pen again.
    expect(burstAgain(withBurst("stays"))).toBe(true);
  });
});

describe("LN153: Duck, in every starter, calms a thing past its nerve back down to it", () => {
  it("on the owner's second hand under the owner's rules (stays), Duck first lets Lean on It and Put Up Bars hold the moth", () => {
    // The owner's second hand: Duck (9), Put Up Bars (5), Lean on It (7) and two Surprise!. Lean on It and Put Up Bars
    // alone make 8 bars against a push of 10, and the pen bursts again (Duck was then Block alone, and so it went).
    // Duck takes the moth's 3 of panic, wherever it is played in the turn.
    const game = withBurst("stays");
    const after = keys(game, ownerRun(game), OVER_SCARE);
    expect(moth(game, after).fright).toBe(11);
    const without = keys(game, after, ["play:7", "play:5", "endTurn:hold"]);
    expect(penOf(game, without).bursts).toBe(2);
    expect(moth(game, keys(game, after, ["play:7", "play:5", "play:9"])).fright).toBe(8);
    const ducked = keys(game, after, ["play:9", "play:7", "play:5"]);
    expect(moth(game, ducked).fright).toBe(9);
    const pressed = act(game, ducked, "endTurn:hold");
    expect(penOf(game, pressed).bursts).toBe(1);
    expect(moth(game, pressed).inside).toBe(true);
  });
});
