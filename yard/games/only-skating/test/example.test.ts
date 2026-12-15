// Section 9's fight, turn by turn (docs/yard/only-skating/mechanic/synthesis.md 9; T4 unit pack, round 1): the
// simulation's searching player's deck of seed 3038 (the starter, 360, Frontside 180, Kick Turn, Wind Up, Pop Out,
// 50-50, Boardslide, Stalefish), Slate Grip Tape, one debt owed for Speed, at Act 1's boss, the Pay Wagon. Each turn's
// hand is the section's, planted (the engine's shuffle is not the simulation's); every play and every landing is the
// engine's. The turns show promise 3 (the landing the screen shows is the landing dealt), promise 4 (Pop Out set down
// late counts every grind of the line), promise 8 (each turn ridden is 2 more on every hit), promise 10 (Hold keeps the
// line through a hit bigger than Block, a spent pip each) and promise 12 (a 720 lets the debt go, the gods' line once,
// the Bailiff gone and Speed hers).
//
// Where the built pack plays it otherwise than the page, and why: the Bailiff comes in as her first turn starts, so he
// sits out the wagon's first act (core rule 54: a foe that comes in on her turn acts from the next enemy turn) and turn
// 1 takes only the shot of 4; and the strongbox raises every hit of the wagon, not its cannon alone (line/foes.ts
// `STRONGBOX_STATUS`), so turn 6's shot of 4 is 8 with the box's 2 and a turn ridden, one more than her Block, and Hold
// takes it there too. She ends on 53 health where the page reads 48. Since T5 r4 the wagon pays the Trooper it calls
// 13 of its own health (line/foes.ts `wages`), so it stands at 51 after turn 5 where the page reads 64.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/seeds.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STARTER, fight, foe } from "../content/keys.ts";
import { OWNER_LINE, debtTell } from "../mechanics/debt/observe.ts";
import type { LineView } from "../mechanics/line/observe.ts";
import type { DebtRun } from "../mechanics/types.ts";
import { DEBT, LINE } from "../mechanics/types.ts";
import { debtIn, endTurn, fightOf, flat, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
import { handUid, plantHand } from "./helpers/fixture.ts";

/** The deck of seed 3038, as section 9 lists it. */
const DECK: readonly CardKey[] = [...STARTER, "three_sixty", "frontside_180", "kick_turn", "wind_up", "pop_out", "fifty_fifty", "boardslide", "stalefish"];

/** The fight as it opens: the deck, the tape, the debt for Speed, Act 1. */
function opening(): GameState {
  return fightOf(game, fight("a1-boss"), DECK, {
    seed: seedsOf("dev", 1)[0]!,
    parts: ["slate_grip_tape"],
    act: 1,
    debt: (r: DebtRun): DebtRun => ({ ...r, owed: [{ id: 1, gift: "speed", from: "stash" }], nextId: 2 }),
  });
}

/** What a turn did: the cards the engine dealt and the energy it gave, the landing the screen showed, and the step's events. */
type Turn = {
  readonly dealt: number;
  readonly energy: number;
  readonly shown: Readonly<Record<string, number>>;
  readonly line: number;
  readonly mech: ReturnType<typeof mechEvents>;
  readonly hitsTaken: readonly number[];
  readonly state: GameState;
};

/** One turn: the hand planted as the section has it, the cards played in its order, the turn ended on the payload. */
function turn(s0: GameState, hand: readonly CardKey[], plays: readonly CardKey[], payload: (s: GameState) => string): Turn {
  const es0 = read(game, s0);
  const dealt = es0.enc.piles.hand.length;
  const energy = es0.enc.player.energy;
  let s = plantHand(game, s0, hand, energy);
  for (const k of plays) s = play(game, s, handUid(game, s, k)).state;
  const view = observe(game, s).screen as unknown as { readonly mech: Readonly<Record<string, unknown>> };
  const lv = view.mech[LINE] as LineView;
  const line = lineIn(game, s).tricks.length;
  const r = endTurn(game, s, payload(s));
  const hitsTaken = flat(r.events as never).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
  return { dealt, energy, shown: lv.lands, line, mech: mechEvents(r.events), hitsTaken, state: r.state };
}

const wagonOf = (s: GameState) => read(game, s).enc.enemies.find((e) => e.enemy === foe("pay_wagon"))!;
const bailiffOf = (s: GameState) => read(game, s).enc.enemies.find((e) => e.enemy === foe("bailiff"));
const trooperOf = (s: GameState) => read(game, s).enc.enemies.find((e) => e.enemy === foe("trooper"));
const land = (on: (s: GameState) => { readonly uid: number } | undefined) => (s: GameState) => `land:${on(s)!.uid}`;
const ride = () => "ride";
const hp = (s: GameState) => s.run.hp;

/** The fight, played turn by turn as section 9 has it. */
function section9(): readonly Turn[] {
  const turns: Turn[] = [];
  let s = opening();
  const go = (hand: readonly CardKey[], plays: readonly CardKey[], payload: (s: GameState) => string) => {
    const t = turn(s, hand, plays, payload);
    turns.push(t);
    s = t.state;
  };
  go(["ollie", "ollie", "ollie", "pop_out"], ["ollie", "ollie", "ollie"], land(wagonOf));
  go(["brace", "brace", "boardslide", "stalefish"], ["boardslide", "brace", "brace"], land(bailiffOf));
  go(["three_sixty", "kick_turn", "wind_up", "boneless"], ["wind_up", "kick_turn", "three_sixty"], land(wagonOf));
  go(["fifty_fifty", "brace", "ollie", "ollie", "brace"], ["fifty_fifty", "brace", "ollie"], ride);
  go(["frontside_180", "brace", "brace", "ollie", "boneless"], ["frontside_180", "brace", "brace", "ollie"], land(trooperOf));
  go(["fifty_fifty", "kick_turn", "stalefish", "ollie", "brace"], ["fifty_fifty", "kick_turn", "stalefish"], ride);
  go(["boardslide", "pop_out", "boneless", "ollie", "brace"], ["boardslide", "pop_out", "boneless", "ollie"], ride);
  go(["three_sixty", "ollie", "ollie", "brace", "brace"], ["three_sixty", "ollie"], land(wagonOf));
  return turns;
}

describe("section 9's fight on the probe pack, turn by turn", () => {
  const turns = section9();
  const t = (n: number) => turns[n - 1]!;

  it("opens with the Bailiff for Speed beside the wagon, and she is Winded while he stands: four cards, three energy", () => {
    const s = opening();
    expect(bailiffOf(s)?.hp).toBe(20);
    expect([t(1).dealt, t(2).dealt, t(3).dealt]).toEqual([4, 4, 4]);
    expect([t(1).energy, t(2).energy, t(3).energy]).toEqual([3, 3, 3]);
  });

  it("promise 3: turn 1, three Ollies show 18 on the wagon and land 18; the shot takes 4, and the Bailiff, just in, waits", () => {
    const w = String(wagonOf(opening()).uid);
    expect(t(1).shown[w]).toBe(18);
    expect(t(1).mech.filter((e) => e.by === LINE && e.ev === "landed").map((e) => e.n)).toEqual([18]);
    expect(wagonOf(t(1).state).hp).toBe(102);
    expect(t(1).hitsTaken).toEqual([4]);
    expect(hp(t(1).state)).toBe(66);
  });

  it("turn 2: all cover, 16 Block for 16 coming, and the 3 in the line landed on the Bailiff", () => {
    expect(t(2).mech.filter((e) => e.ev === "landed").map((e) => e.n)).toEqual([3]);
    expect(bailiffOf(t(2).state)?.hp).toBe(17);
    expect(t(2).hitsTaken).toEqual([10, 6]);
    expect(hp(t(2).state)).toBe(66);
  });

  it("promise 12: turn 3, a 720 lands 28 and lets her debt go with the gods' line, once; the Bailiff walks off and Speed is hers", () => {
    const w = String(wagonOf(t(2).state).uid);
    expect(t(3).shown[w]).toBe(28);
    const heard = t(3).mech.filter((e) => e.ev === "landed" || e.ev === "spun" || e.ev === "letOff");
    expect(heard).toEqual([
      { by: LINE, ev: "landed", n: 28 },
      { by: LINE, ev: "spun", n: 4 },
      { by: DEBT, ev: "letOff", n: 1 },
    ]);
    const said = t(3).mech.filter((e) => e.by === DEBT).map((e) => debtTell({ by: e.by, ev: e.ev, n: e.n } as never, game.words as never)).filter((x) => x?.includes(OWNER_LINE));
    expect(said).toHaveLength(1);
    expect(bailiffOf(t(3).state)).toBeUndefined();
    expect(debtIn(game, t(3).state).owed).toEqual([]);
    expect(debtIn(game, t(3).state).free).toEqual(["speed"]);
    expect(wagonOf(t(3).state).hp).toBe(74);
    // The strongbox takes 10 of her coin and hits for 5; Kick Turn's 3 Block takes 3 of it.
    expect(hp(t(3).state)).toBe(64);
    expect(t(3).state.run.gold).toBe(opening().run.gold - 10);
  });

  it("turn 4: owing nothing, she draws five; she rides 10 behind 9 Block, and the shot is covered", () => {
    expect([t(4).dealt, t(4).energy]).toEqual([5, 3]);
    expect(lineIn(game, t(4).state).tricks.map((x) => x.key)).toEqual(["fifty_fifty", "ollie"]);
    expect(hp(t(4).state)).toBe(64);
  });

  it("turn 4's call: the wagon pays the Trooper it calls 13 of its own health (T5 r4, line/foes.ts `wages`)", () => {
    expect(trooperOf(t(4).state)?.hp).toBe(13);
    expect(t(4).mech.filter((e) => e.ev === "wages").map((e) => e.n)).toEqual([13]);
    expect(wagonOf(t(4).state).hp).toBe(wagonOf(t(3).state).hp - 13);
  });

  it("turn 5: the line came through, so Speed gives a fourth energy; 19 at a half turn lands 23 on the trooper and carries 10 on to the wagon", () => {
    expect(t(5).energy).toBe(4);
    const trooper = trooperOf(t(4).state)!;
    expect(t(5).shown[String(trooper.uid)]).toBe(23);
    expect(trooperOf(t(5).state)).toBeUndefined();
    // T5 r4: 51 where the page reads 64, the 13 the wagon paid for the Trooper at turn 4's call.
    expect(wagonOf(t(5).state).hp).toBe(51);
    expect(hp(t(5).state)).toBe(62);
  });

  it("promise 8 and promise 10: turn 6, a riding line of 9 with three Hold; the shot is 2 more for the turn ridden and gets past Block, and a Hold keeps the line", () => {
    const s = t(6).state;
    expect(lineIn(game, s).tricks.length).toBe(3);
    // The shot of 4, the strongbox's 2, the turn ridden's 2.
    expect(t(6).hitsTaken).toEqual([8]);
    expect(lineIn(game, s).hold).toBe(2);
    expect(hp(s)).toBe(61);
  });

  it("promise 4: turn 7, Pop Out set down after the Boardslide reads it and last turn's 50-50 too: the line reads 37", () => {
    expect(t(7).energy).toBe(4);
    const s = t(7).state;
    // The landing it would make on the wagon: 37, its spin unwound.
    expect(t(7).shown[String(wagonOf(t(6).state).uid)]).toBe(37);
    // The cannon at 12, the strongbox's 2, and 4 for two turns ridden (promise 8): bigger than 10 Block, and a Hold takes it.
    expect(t(7).hitsTaken).toEqual([18]);
    expect(lineIn(game, s).hold).toBe(1);
    expect(lineIn(game, s).tricks.length).toBe(7);
    expect(hp(s)).toBe(53);
  });

  it("promise 3: turn 8, 47 at two half turns shows 70 on the wagon and lands 70: the fight is won", () => {
    const w = String(wagonOf(t(7).state).uid);
    expect(t(8).shown[w]).toBe(70);
    expect(t(8).mech.filter((e) => e.ev === "landed").map((e) => e.n)).toEqual([70]);
    expect(t(8).state.run.lastEncounter?.result).toBe("victory");
    expect(hp(t(8).state)).toBe(53);
  });
});
