// The design's worked fight (docs/yard/last-train/mechanic/synthesis.md section 9), played card for card through the
// engine at the pack's numbers: The Rail Gang against Daisy at 80 with four flatcars and the starter with the owner's
// three (content/keys.ts `EXAMPLE`). The deck's order is stated as a worked example states it (core `forced` shuffles),
// so each hand is section 9's; the cards' numbers are the train's, and the Gang's health and hits are read off the fight.
//
// | Turn | The pass | The hand | The turn's end |
// |---|---|---|---|
// | 1 | bare | lays Coal Shovel on 1 and Steam Hammer on 2, plays a Brace | 3 Heat, then the Hammer's 16; the Gang lays Drag 1 |
// | 2 | Shovel: Heat 4; the Hammer sits out | lays Salvage Crew on 4, plays two Headbutts | the crew has nothing to hear |
// | 3 | Heat 7, the Hammer 16, Heat 5; the crew sits out | two Headbutts, highballs | the whole train: the Hammer 16, and the card the crew draws is kept for turn 4; Drag gone, then 1 |
// | 4 | the card the crew kept shuffles, and is one of the Highball's three Cinders; the Hammer 16 | two Headbutts, highballs | the Hammer fells the Gang |

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, Game, GameEvent, GameState, LogEntry, RngKey } from "../../../packages/core/src/index.ts";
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
/** The discard pile shuffled at turn 3's draw (turn 1's Brace, Headbutt and Brace; turn 2's three Headbutts and Brace): two Headbutts for turn 3, then turn 4's, the crew's card among them. */
const SECOND: readonly number[] = [HB[0], HB[1], BR[0], BR[1], HB[2], HB[3], BR[2]];
/** The three Cinders of turn 3's Highball, the next uids, as they leave the ash pan. */
const CINDERS = [14, 15, 16] as const;
/** The discard pile shuffled at turn 4's sixth card, turn 3's hand, and the Cinders of the pan with it. */
const THIRD: readonly number[] = [CINDERS[0], CINDERS[1], HB[4], BR[3], BR[4], HB[0], HB[1], CINDERS[2]];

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

/** The replay: each turn's reading after its pass, the fight as turn 4 starts, and the state it ends in. */
function replay(g: Game): { readonly turns: readonly Reading[]; readonly atFour: GameState; readonly end: GameState } {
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
  (s.run.forced as Record<string, unknown>)[shuffle(3)] = { forced: "order", uids: THIRD };
  s = act(g, s, `endTurn:${CREW}@4`);
  // Turn 3: two Headbutts, then a highball with the last energy.
  turns.push(reading(g, s));
  s = play(g, s, HB[4], true);
  s = play(g, s, HB[0], true);
  s = act(g, s, "endTurn::hb");
  // Turn 4: two Headbutts, then a highball that fells the Gang.
  turns.push(reading(g, s));
  const atFour = s;
  s = play(g, s, HB[2], true);
  s = play(g, s, HB[3], true);
  s = act(g, s, "endTurn::hb");
  return { turns, atFour, end: s };
}

/** Every event of a step, out of its blocks. */
const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

const kinds = (...ks: readonly (CardKey | "cinder")[]): string[] => [...ks].sort();

/** Daisy's health as a won fight ends, before the heal its close pays (the pack's `healAfterCase`). */
const wonAt = (s: GameState): number => s.run.hp - game.content.economy.healAfterCase.regular;

describe("section 9's fight, card for card", () => {
  const { turns, atFour, end } = replay(game);
  const [t1, t2, t3, t4] = turns as [Reading, Reading, Reading, Reading];

  it("deals section 9's hands from the stated order, with the Gang's hits growing a cycle", () => {
    expect(t1.hand).toEqual(kinds("coal_shovel", "steam_hammer", "headbutt", "brace", "brace"));
    expect(t2.hand).toEqual(kinds("salvage_crew", "headbutt", "headbutt", "headbutt", "brace"));
    expect(t3.hand).toEqual(kinds("headbutt", "headbutt", "headbutt", "brace", "brace"));
    expect([t1.strength, t2.strength, t3.strength, t4.strength]).toEqual([0, 0, 2, 2]);
  });

  it("promise 3: at the whistle the laid cards couple and each activates once in carriage order: the Shovel's 3 Heat, then the Hammer spends 2 for 16", () => {
    expect(t1.gang - t2.gang).toBe(16);
    expect(t2.cars).toEqual({ "1": "coal_shovel", "2": "steam_hammer" });
    // The 1 Heat left, and turn 2's Shovel; the Hammer sits out under the Gang's Drag.
    expect([t2.drag, t2.heat]).toEqual([1, 4]);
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

  it("promise 8: Heat stays between turns: turn 3's Shovel adds to the 4 kept from turn 2 and the Hammer spends 2; turn 3's highball and turn 4's pass each do the same", () => {
    expect([t2.heat, t3.heat, t4.heat]).toEqual([4, 5, 7]);
    // Two Headbutts from the hand, then turn 3's Hammer.
    expect(t2.gang - t3.gang).toBe(6 + 6 + 16);
  });

  it("promise 9: turn 3's highball costs 1 energy, activates the whole train past Drag 1 and clears it, and the Gang's next Drag starts from none", () => {
    expect([t3.drag, t3.energy]).toEqual([1, 3]);
    // Two Headbutts, the highball's Hammer, and turn 4's under the one Drag the Gang laid after it.
    expect([t4.drag, t3.gang - t4.gang]).toEqual([1, 6 + 6 + 16 + 16]);
    // With no energy the highball is refused.
    const poor = cloneState(exampleStart(game));
    read(game, poor).enc.player.energy = 0;
    expect(legalAction(game, poor, "endTurn::hb")).toBeNull();
  });

  it("a card the crew draws as turn 3 ends is in turn 4's hand, over its five", () => {
    expect(t4.hand.filter((k) => k !== "cinder")).toEqual(kinds("brace", "brace", "brace", "headbutt", "headbutt"));
    expect(t4.hand).toHaveLength(5 + 1);
  });

  it("promise 10: the highball's three carriages drop three Cinders into the ash pan; turn 4's sixth card shuffles them in and is one of them; the fight ends at the whistle and none burns; none is left after it", () => {
    expect(t4.hand.filter((k) => k === "cinder")).toHaveLength(1);
    expect(wonAt(end)).toBe(t4.hp);
    expect(Object.values(end.run.deck).some((c) => c.card === CINDER)).toBe(false);
  });

  it("promise 10: the Cinder held at a plain whistle on turn 4 burns for 2 as the turn ends, before the Gang hits", () => {
    const plain = legalAction(game, atFour, "endTurn:")!;
    const r = step(game, atFour, plain.action, { events: true });
    if (!r.ok) throw new Error("the plain end was refused");
    const lost = flat(r.events).flatMap((e) => (e.e === "hp" && e.unit.unit === "player" ? [e] : []));
    expect(lost[0]).toMatchObject({ delta: -2, by: { src: "card" } });
    expect(lost.slice(1).every((e) => e.by?.src !== "card")).toBe(true);
    expect(lost.length).toBeGreaterThan(1);
  });

  it("is won on turn 4", () => {
    expect([t4.turn, end.run.lastEncounter?.result, end.run.lastEncounter?.turns]).toEqual([4, "victory", 4]);
  });
});
