// Section 9's fight, replayed card for card through the engine (T4 unit pack; docs/yard/last-train/mechanic/synthesis.md
// section 9): The Rail Gang, 75 health, against Daisy at 80 with four flatcars and the starter with the owner's three
// (content/keys.ts `EXAMPLE`). The deck's order is stated as a worked example states it (core `forced` shuffles), so
// each hand is section 9's; every other number is the pack's and the modules'. The replay is a function of the game, so
// a planted copy of the game runs the same script.
//
// | Turn | The run | The hand | The whistle, then the Gang |
// |---|---|---|---|
// | 1 | bare | lays Coal Shovel on 1 and Steam Hammer on 2, plays a Brace | 2 Heat, then 12 (63); Drag 1; Daisy blocks 5 of 6 (79) |
// | 2 | Shovel: Heat 2; the Hammer sits out | lays Salvage Crew on 4, plays two Headbutts (51) | Daisy takes 9 (70) |
// | 3 | Heat 4, the Hammer 12 (39), Heat 2; the crew sits out | a Headbutt (33), highballs | the whole train: 12 (21), the crew draws; Drag gone, then 1; Daisy takes 7 (63) |
// | 4 | three Cinders in the hand; Heat 4, 12 (9) | a Headbutt (3), highballs | the Hammer fells the Gang: won at 63 |

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, Game, GameState, RngKey } from "../../../packages/core/src/index.ts";
import { SCHEMA, cloneState, contentHash, createLog, encSim, encounterKey, initialRun, legalAction, rngKeys, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CINDER, EXAMPLE, card, fight } from "../content/keys.ts";
import type { TrainRun, TrainState } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";

const DEV = seedsOf("dev", 1)[0]!;
const CASE = fight(EXAMPLE.fight);

/** The deck's cards by uid, as the run makes them in `EXAMPLE.deck`'s order: Headbutts 1 to 5, Braces 6 to 10, the Shovel 11, the Hammer 12, the crew 13. */
const HB = [1, 2, 3, 4, 5] as const;
const BR = [6, 7, 8, 9, 10] as const;
const [SHOVEL, HAMMER, CREW] = [11, 12, 13] as const;

/** The first draw pile, top first: turn 1's hand, turn 2's, then the three left for turn 3. */
const FIRST: readonly number[] = [SHOVEL, HAMMER, HB[0], BR[0], BR[1], CREW, HB[1], HB[2], HB[3], BR[2], HB[4], BR[3], BR[4]];
/** The discard pile shuffled at turn 3's draw (turn 1's Brace, Headbutt and Brace; turn 2's three Headbutts and Brace): two Headbutts for turn 3, the Brace the crew draws in the highball, then turn 4's Brace and Headbutt. */
const SECOND: readonly number[] = [HB[0], HB[1], BR[0], BR[1], HB[2], HB[3], BR[2]];

const shuffle = (n: number): RngKey => rngKeys.shuffle(encounterKey(CASE, null), n);
const read = (g: Game, s: GameState): EncSim => encSim({ game: g, state: s, log: createLog(false) });
const trainOf = (g: Game, s: GameState): TrainState => read(g, s).enc.mech![TRAIN] as unknown as TrainState;

/** Section 9's fight as it starts: the run with four flatcars, the first draw pile stated. */
function exampleStart(g: Game): GameState {
  const deck = EXAMPLE.deck.map((k) => ({ card: card(k), upgraded: false, tier: 0 }));
  const run = initialRun(g, { seed: seed(DEV), difficulty: "regular", deck, hp: EXAMPLE.hp, forced: { [shuffle(1)]: { forced: "order", uids: FIRST as CardUid[] } } });
  const r = run.mech?.[TRAIN] as unknown as TrainRun;
  run.mech = { ...run.mech, [TRAIN]: { ...r, flatcars: EXAMPLE.flatcars } };
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(g.content), run, screen: { screen: "board" } };
  startEncounter({ game: g, state, log: createLog(false) }, { caseId: CASE, soured: false, street: null });
  return state;
}

/** One action by its key, which must be legal. */
function act(g: Game, s: GameState, key: string): GameState {
  const l = legalAction(g, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(g, s, l.action);
  if (!r.ok) throw new Error(`${key} was rejected: ${r.rejected.reason}`);
  return r.state;
}

/** What a turn shows once its run is done, before Daisy acts. */
type Reading = {
  readonly turn: number;
  readonly hp: number;
  readonly gang: number;
  readonly strength: number;
  readonly heat: number;
  readonly drag: number;
  /** The hand by kind, sorted; a Cinder is "cinder". */
  readonly hand: readonly string[];
  /** Cards in the draw pile, the hand and the discard pile, the Cinders left out: the deck the fight draws from. */
  readonly drawing: number;
  /** The cars on the train, by flatcar. */
  readonly cars: Readonly<Record<string, string>>;
  readonly energy: number;
};

function reading(g: Game, s: GameState): Reading {
  const es = read(g, s);
  const t = trainOf(g, s);
  const kind = (uid: CardUid): string => (s.run.deck[uid]!.card === CINDER ? "cinder" : String(s.run.deck[uid]!.card));
  const gang = es.enc.enemies[0];
  const p = es.enc.piles;
  const drawing = [...p.window, ...p.unseen, ...p.hand.map((h) => h.uid), ...p.discard].filter((u) => s.run.deck[u]!.card !== CINDER).length;
  return {
    turn: es.enc.turn,
    hp: s.run.hp,
    gang: gang?.hp ?? 0,
    strength: (gang?.statuses as unknown as Readonly<Record<string, number>> | undefined)?.["grit"] ?? 0,
    heat: t.heat,
    drag: t.drag,
    hand: p.hand.map((h) => kind(h.uid)).sort(),
    drawing,
    cars: Object.fromEntries(Object.entries(t.cars).map(([at, uid]) => [at, kind(uid as CardUid)])),
    energy: es.enc.player.energy,
  };
}

const gangUid = (g: Game, s: GameState): number => read(g, s).enc.enemies[0]!.uid;
const play = (g: Game, s: GameState, uid: number, aimed: boolean): GameState => act(g, s, aimed ? `play:${uid}:e${gangUid(g, s)}` : `play:${uid}`);

/** The replay: each turn's reading after its run, and the state the fight ends in. */
function replay(g: Game): { readonly turns: readonly Reading[]; readonly end: GameState } {
  const turns: Reading[] = [];
  let s = exampleStart(g);
  // Turn 1: lay the Shovel on flatcar 1 and the Hammer on 2, play a Brace.
  turns.push(reading(g, s));
  s = play(g, s, BR[0], false);
  s = act(g, s, `endTurn:${SHOVEL}@1,${HAMMER}@2`);
  // Turn 2: two Headbutts, the crew laid at the back, flatcar 3 left free. The discard pile is shuffled at turn 3's draw.
  turns.push(reading(g, s));
  s = play(g, s, HB[1], true);
  s = play(g, s, HB[2], true);
  s = cloneState(s);
  (s.run.forced as Record<string, unknown>)[shuffle(2)] = { forced: "order", uids: SECOND };
  s = act(g, s, `endTurn:${CREW}@4`);
  // Turn 3: a Headbutt, then a highball with the last 2 energy.
  turns.push(reading(g, s));
  s = play(g, s, HB[4], true);
  s = act(g, s, "endTurn::hb");
  // Turn 4: a Headbutt, then a highball that fells the Gang.
  turns.push(reading(g, s));
  s = play(g, s, HB[2], true);
  s = act(g, s, "endTurn::hb");
  return { turns, end: s };
}

const kinds = (...ks: readonly (CardKey | "cinder")[]): string[] => [...ks].sort();

/** Daisy's health as a won fight ends, before the heal its close pays (the pack's `healAfterCase`). */
const wonAt = (s: GameState): number => s.run.hp - game.content.economy.healAfterCase.regular;

describe("section 9's fight, card for card", () => {
  const { turns, end } = replay(game);
  const [t1, t2, t3, t4] = turns as [Reading, Reading, Reading, Reading];

  it("deals section 9's hands from the stated order, with the Gang's hits growing a cycle", () => {
    expect(t1.hand).toEqual(kinds("coal_shovel", "steam_hammer", "headbutt", "brace", "brace"));
    expect(t2.hand).toEqual(kinds("salvage_crew", "headbutt", "headbutt", "headbutt", "brace"));
    expect(t3.hand).toEqual(kinds("headbutt", "headbutt", "headbutt", "brace", "brace"));
    expect([t1.strength, t2.strength, t3.strength, t4.strength]).toEqual([0, 0, 1, 1]);
  });

  it("promise 3: at the whistle the laid cards couple and each activates once in carriage order: the Shovel's 2 Heat, then the Hammer spends it for 12", () => {
    // Turn 1's whistle: the Gang falls from 75 to 63; turn 2's run then adds the Shovel's 2 and the Hammer sits out.
    expect([t1.gang, t2.gang]).toEqual([EXAMPLE.foeHp, 63]);
    expect(t2.cars).toEqual({ "1": "coal_shovel", "2": "steam_hammer" });
    expect(t2.heat).toBe(2);
    expect(t1.hp - t2.hp).toBe(1);
  });

  it("promise 4: a deck of thirteen draws as ten while three are coupled, and the next fight starts with thirteen", () => {
    expect(EXAMPLE.deck).toHaveLength(13);
    expect([t1.drawing, t2.drawing, t3.drawing, t4.drawing]).toEqual([13, 11, 10, 10]);
    expect(t3.cars).toEqual({ "1": "coal_shovel", "2": "steam_hammer", "4": "salvage_crew" });
    // The next fight, on the run the example left: all thirteen in its draw pile and hand, and no Cinder in the deck.
    expect(end.run.lastEncounter?.result).toBe("victory");
    expect(Object.values(end.run.deck).filter((c) => c.card === CINDER)).toEqual([]);
    const next = cloneState(end);
    next.screen = { screen: "board" };
    startEncounter({ game, state: next, log: createLog(false) }, { caseId: fight("a1_gate"), soured: false, street: null });
    const p = read(game, next).enc.piles;
    expect(p.hand.length + p.unseen.length + p.window.length).toBe(13);
    expect(trainOf(game, next).cars).toEqual({});
  });

  it("promise 8: Heat stays between turns: turn 3's Shovel adds to the 2 kept from turn 2, the Hammer spends 2, and 2 are kept again", () => {
    expect([t2.heat, t3.heat, t4.heat]).toEqual([2, 2, 2]);
    expect([t2.gang, t3.gang]).toEqual([63, 39]);
  });

  it("promise 9: turn 3's highball costs 2 energy, runs the whole train past Drag 1 and clears it: the crew runs and draws, and the Gang's next Drag starts from none", () => {
    expect(t3.drag).toBe(1);
    expect(t3.energy).toBe(3);
    // The highball's Hammer: 33 to 21; turn 4's run, under the one Drag the Gang laid after it, fires the Hammer again.
    expect([t4.drag, t4.gang]).toEqual([1, 9]);
    // The crew drew the Brace the shuffle put first after turn 3's two Headbutts: it went to the discard pile with the hand.
    expect(t4.hand).toEqual(kinds("cinder", "cinder", "cinder", "brace", "headbutt"));
    // With 1 energy the highball is refused.
    const poor = cloneState(exampleStart(game));
    read(game, poor).enc.player.energy = 1;
    expect(legalAction(game, poor, "endTurn::hb")).toBeNull();
  });

  it("promise 10: the highball's three carriages throw three Cinders, on top of turn 4's draw; the fight ends at the whistle and none burns; none is left after it", () => {
    expect(t4.hand.filter((k) => k === "cinder")).toHaveLength(3);
    expect([t3.hp, t4.hp, wonAt(end)]).toEqual([70, 63, 63]);
    expect(Object.values(end.run.deck).some((c) => c.card === CINDER)).toBe(false);
  });

  it("promise 10: three Cinders held at a plain whistle on turn 4 burn at turn 5's start for 2 each, before the train's run fells the Gang", () => {
    // Turn 4 again, ended with nothing played and no highball: the Gang hits for 10, then the three held Cinders burn.
    let s = exampleStart(game);
    s = play(game, s, BR[0], false);
    s = act(game, s, `endTurn:${SHOVEL}@1,${HAMMER}@2`);
    s = play(game, s, HB[1], true);
    s = play(game, s, HB[2], true);
    s = cloneState(s);
    (s.run.forced as Record<string, unknown>)[shuffle(2)] = { forced: "order", uids: SECOND };
    s = act(game, s, `endTurn:${CREW}@4`);
    s = play(game, s, HB[4], true);
    s = act(game, s, "endTurn::hb");
    expect(reading(game, s).hp).toBe(63);
    s = act(game, s, "endTurn:");
    // Turn 5's run: Heat 2 and 2 more, the Hammer's 12 fells the Gang at 9.
    expect(s.run.lastEncounter?.result).toBe("victory");
    expect(wonAt(s)).toBe(63 - 10 - 3 * 2);
  });

  it("is won on turn 4 at 63 health", () => {
    expect([t4.turn, wonAt(end), end.run.lastEncounter?.result, end.run.lastEncounter?.turns]).toEqual([4, 63, "victory", 4]);
  });
});
