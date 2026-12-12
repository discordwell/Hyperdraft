// LN152 to LN156 (T7 r4): the owner's soft lock, on the owner's own fight. In The Tenant (Hard, seed 3919102971, the
// round-2 build) the owner put up 8 bars and frightened the Hall Moth 3 past its nerve; the pen burst, and under the
// burst arm "stays" the moth kept that Fright, ran back in at every press and burst the pen again while each hand's Loud
// bars frightened it more. T7 r4 rebuilt it from the owner's keys; the trunk's merge (T7 r5) changed the run's draw, so
// his keys no longer reach The Tenant. The fight is dealt here from the pack with his deck (the Hard starter: he took no
// card after the first fight) on the seed whose two hands are his: Put Up Bars, Lean on It, Surprise! and Hello,
// Everybody!; then Duck, Put Up Bars, Lean on It and two Surprise!.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { caseId, cardId, createLog, encSim, gameForRun, legalAction, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { STARTER, kindId } from "../mechanics/pen/cards.ts";
import type { PenState, PenTuning } from "../mechanics/types.ts";
import { PEN } from "../mechanics/types.ts";
import { beastTunings } from "../variants/index.ts";

/** The seed of the pack's Tenant whose first two hands are the owner's (found by reading seeds 1 to 3,000 in order). */
const OWNER_HANDS = 22;
const DEAD_AIR = "beast_dead_air";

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

/** The Tenant on Hard with the owner's deck, its first hand dealt. */
function ownerRun(game: Game): GameState {
  const deck = [...STARTER.map((k) => kindId(k) as string), DEAD_AIR].map((c) => ({ card: cardId(c), upgraded: false, tier: 0 }));
  return encounterState(game, { caseId: caseId("beast_tenant"), difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 52 }, OWNER_HANDS);
}

/** The key that plays the first card of a name in hand, on the moth where it is aimed. */
function play(game: Game, s: GameState, name: string): string {
  const es = encSim({ game: gameForRun(game, s.run), state: s, log: createLog(false) });
  const h = es.enc.piles.hand.find((x) => game.content.cards[s.run.deck[x.uid]!.card]!.name === name);
  if (h === undefined) throw new Error(`no ${name} in hand`);
  const plain = `play:${h.uid as unknown as number}`;
  const g = gameForRun(game, s.run);
  return legalAction(g, s, plain) !== null ? plain : `${plain}:e${es.enc.enemies[0]!.uid as unknown as number}`;
}

/** Plays cards by name, in order. */
const plays = (game: Game, s: GameState, names: readonly string[]): GameState => names.reduce((x, n) => act(game, x, play(game, x, n)), s);

/** The owner's first turn in The Tenant: Put Up Bars, Lean on It, Surprise! on the moth, Hello, Everybody!, the press. */
const OVER_SCARE = ["Put Up Bars", "Lean on It", "Surprise!", "Hello, Everybody!"];
const overScare = (game: Game, s: GameState): GameState => act(game, plays(game, s, OVER_SCARE), "endTurn:hold");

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
    const before = plays(game, s, OVER_SCARE);
    expect(moth(game, before).fright).toBe(11);
    expect(penOf(game, overScare(game, s)).bursts).toBe(1);
  });

  it("the pack's burst calms the moth to half its nerve, so the next press, with nothing played, does not burst again", () => {
    const burstAgain = (game: Game): boolean => {
      const after = overScare(game, ownerRun(game));
      return penOf(game, act(game, after, "endTurn:hold")).bursts > 1;
    };
    // The pack (half): out at Fright 4 of 8, its panic gone, it does not run back in.
    const after = overScare(pack, ownerRun(pack));
    expect(moth(pack, after)).toEqual({ fright: 4, nerve: 8, inside: false });
    expect(burstAgain(pack)).toBe(false);
    // The arm the owner played (stays): it runs straight back in, pushing 9 against no bars, and bursts the pen again.
    expect(burstAgain(withBurst("stays"))).toBe(true);
  });
});

describe("the burst, as it is told", () => {
  // Regression (the looker-screen, T7 r5, 2026-12-12): "Hall Moth mends 4, to 4." was told before "The pen bursts", and
  // the moth's plate held a number that was neither before nor after.
  it("tells the pen bursting before what it does to the moth: its calm, then its riled hit", () => {
    const s = plays(pack, ownerRun(pack), OVER_SCARE);
    const g = gameForRun(pack, s.run);
    const r = step(g, s, legalAction(g, s, "endTurn:hold")!.action);
    if (!r.ok) throw new Error("the press was refused");
    const end = (r.events as unknown as readonly { readonly block?: string; readonly children?: readonly { readonly e: string; readonly ev?: string }[] }[]).find((b) => b.block === "endTurn")!;
    const order = end.children!.map((e) => (e.e === "mech" ? `mech:${e.ev}` : e.e));
    expect(order.indexOf("mech:burst")).toBeGreaterThanOrEqual(0);
    expect(order.indexOf("mech:burst")).toBeLessThan(order.indexOf("hp"));
  });
});

describe("LN153: Duck, in every starter, calms a thing past its nerve back down to it", () => {
  it("on the owner's second hand under the owner's rules (stays), Duck first lets Lean on It and Put Up Bars hold the moth", () => {
    // The owner's second hand: Duck, Put Up Bars, Lean on It and two Surprise!. Lean on It and Put Up Bars alone make 8
    // bars against a push of 10, and the pen bursts again (Duck was then Block alone, and so it went). Duck takes the
    // moth's 3 of panic, wherever it is played in the turn.
    const game = withBurst("stays");
    const after = overScare(game, ownerRun(game));
    expect(moth(game, after).fright).toBe(11);
    const without = act(game, plays(game, after, ["Lean on It", "Put Up Bars"]), "endTurn:hold");
    expect(penOf(game, without).bursts).toBe(2);
    expect(moth(game, plays(game, after, ["Lean on It", "Put Up Bars", "Duck"])).fright).toBe(8);
    const ducked = plays(game, after, ["Duck", "Lean on It", "Put Up Bars"]);
    expect(moth(game, ducked).fright).toBe(9);
    const pressed = act(game, ducked, "endTurn:hold");
    expect(penOf(game, pressed).bursts).toBe(1);
    expect(moth(game, pressed).inside).toBe(true);
  });
});
