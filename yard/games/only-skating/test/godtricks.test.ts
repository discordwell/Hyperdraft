// The riding god tricks (unit line-ride; synthesis 2.5, 7.3; promises 13 to 16): Last Rail keeps her Block, Dead Hang
// holds the closing-in hit until she comes down, Four Under keeps the bar, and a ride gets one at most, the lead kind's.
// Every example is a function of the game it plays, so each deliberate break runs the same example on a planted copy of
// the line and expects it to fail.
//
// The fights are the fixture game's (test/helpers/fixture.ts) with foes of this file's own, each with one move it makes
// every turn. The bar is planted (`plant`), so the examples read the god tricks alone; 7.3 is played with its own cards.

import { describe, expect, it } from "vitest";
import type { CaseDef, EncSim, EnemyDef, EventBlock, Game, GameState, Json, Mechanic, Op, TurnEnd, WaveDef } from "../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId, indexById, observe } from "../../../packages/core/src/index.ts";
import { STARTER } from "../content/keys.ts";
import { line } from "../mechanics/line/index.ts";
import { landingOf } from "../mechanics/line/landing.ts";
import { landPrice } from "../mechanics/line/observe.ts";
import { lineTurnEnd } from "../mechanics/line/payload.ts";
import { lineKeepsBlock, payHeld } from "../mechanics/line/ride.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { lineOf } from "../mechanics/state.ts";
import type { Bar, CaseLine, FoeLine, LineState, LineView } from "../mechanics/types.ts";
import { LINE, emptyBar } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
import { NO_ADDS, failsAsExample, fixture as packFixture, foesOn, handUid, plantHand, withLine, withTuning } from "./helpers/fixture.ts";

// The page's examples read with the line's additions off (helpers/fixture.ts `NO_ADDS`; T5 r7, LN665).
const fixture = withTuning(NO_ADDS, packFixture);

// ---- the game: this file's foes and fights on the fixture ------------------------------------------------------------

const hit = (n: number): Op => ({ op: "attack", amount: n, times: 1 });

function foeDef(key: string, name: string, effect: readonly Op[], hp = 400, data: FoeLine = { party: "knights" }): EnemyDef {
  const move = { id: actionId(`${key}_move`), name, effect, how: "fist" as const };
  return { id: enemyId(key), name, acts: [1], role: "regular", hp, pattern: { actions: [move], opener: [], then: { kind: "cycle", order: [move.id] }, swaps: [] }, triggers: [], mech: { [LINE]: data as unknown as Json } };
}

function caseDef(game: Game, key: string, foes: readonly string[], spot: CaseLine): CaseDef {
  const template = Object.values(game.content.cases)[0]!;
  return { ...template, id: caseId(key), name: key, tier: "normal", enemies: foes.map((f) => ({ enemy: enemyId(f), cast: null, ownStep: null })), waves: [], beats: [], mech: { [LINE]: spot as unknown as Json } };
}

const FOES: readonly EnemyDef[] = [
  foeDef("god_fx_wall", "Wall", [{ op: "gainBlock", amount: 1, target: { sel: "self" } }]),
  foeDef("god_fx_three", "Three", [hit(3)]),
  foeDef("god_fx_polisher", "Polisher", [{ op: "mech", id: LINE, ev: "polish", n: 1 }], 400, { party: "keepers" }),
  // 7.3's two foes: a sergeant of 70 who hits 9 and a trooper of 30 who hits 6.
  foeDef("god_fx_sergeant", "Sergeant", [hit(9)], 70, { party: "conscripts" }),
  foeDef("god_fx_trooper", "Trooper", [hit(6)], 30, { party: "conscripts" }),
  // A foe who falls to a small landing, in front of a wave still to come.
  foeDef("god_fx_runt", "Runt", [hit(3)], 5),
];
const RAIL: CaseLine = { spot: "rail", kinds: ["grind"] };
/** The wall, as a wave no turn brings: only the cleared room does. */
const WALL_WAVE: WaveDef = { enemies: [{ enemy: enemyId("god_fx_wall"), cast: null, ownStep: null }], turn: null };
const FX = { wall: "god_fx_wall_fight", three: "god_fx_three_fight", polish: "god_fx_polish", floor: "god_fx_floor", waved: "god_fx_waved" } as const;

function gameOf(base: Game): Game {
  const cases = [
    caseDef(base, FX.wall, ["god_fx_wall"], RAIL),
    caseDef(base, FX.three, ["god_fx_three"], RAIL),
    caseDef(base, FX.polish, ["god_fx_polisher"], RAIL),
    // 7.3: Act 2, a floor (a spin spot).
    caseDef(base, FX.floor, ["god_fx_sergeant", "god_fx_trooper"], { spot: "floor", kinds: ["spin"] }),
    // The runt, and the wall as a wave that only the cleared room brings in.
    { ...caseDef(base, FX.waved, ["god_fx_runt"], RAIL), waves: [WALL_WAVE] },
  ];
  return { ...base, content: { ...base.content, enemies: { ...base.content.enemies, ...indexById(FOES) }, cases: { ...base.content.cases, ...indexById(cases) } } };
}
const G = gameOf(fixture);

type Plant = { readonly points?: number; readonly bar?: Partial<Bar>; readonly grip?: number; readonly block?: number; readonly cards?: number; readonly line?: (l: LineState) => void };

/** A planted fight: a line of `cards` cards (one by default) holding `points` trick points between them, the bar, Grip and her Block given. */
function plant(game: Game, s: GameState, p: Plant): GameState {
  return edit(game, s, (es) => {
    const l = lineOf(es)!;
    if (p.points !== undefined) {
      const uids = Object.values(es.run.deck).map((c) => c.uid as number);
      const n = p.cards ?? 1;
      l.cards = Array.from({ length: n }, (_, i) => ({ uid: uids[i]!, key: "ollie", tier: 0, points: i === 0 ? p.points! - (n - 1) : 1, plain: false, put: emptyBar() }));
      l.trickPoints = p.points;
      l.plainPoints = 0;
    }
    if (p.bar !== undefined) l.bar = { ...emptyBar(), ...p.bar };
    if (p.grip !== undefined) l.grip = p.grip;
    if (p.block !== undefined) es.enc.player.block = p.block;
    p.line?.(l);
  });
}

const hpOf = (s: GameState): number => s.run.hp;
const blockOf = (game: Game, s: GameState): number => read(game, s).enc.player.block;
const evs = (events: readonly EventBlock[], ev: string): number[] => mechEvents(events).filter((e) => e.by === LINE && e.ev === ev).map((e) => e.n);
const withMember = (change: Partial<Mechanic>): Game => gameOf(withLine({ ...(line as unknown as Mechanic), ...change } as Mechanic));

// ---- Last Rail: promise 13 -------------------------------------------------------------------------------------------------

/** Promise 13: ride with four grinds leading and her Block does not fall at her next turn's start; the closing-in hit still doubles. */
function promise13(game: Game): void {
  const t = lineTuning(game);
  // 10 Block: the closing-in 2 and the foe's 3 take 5 of it, and Last Rail keeps the other 5 through her turn's start.
  const s0 = plant(game, fightOf(game, FX.three, STARTER), { points: 6, bar: { grind: 4, spin: 1 }, grip: 9, block: 10 });
  const r1 = endTurn(game, s0, "ride");
  expect(blockOf(game, r1.state), "Last Rail kept her Block").toBe(10 - t.closing.first - 3);
  expect(evs(r1.events, "rode")).toEqual([t.closing.first]);
  // A tie leads nothing: four grinds and four spins, and her Block falls as it always does.
  const tie = endTurn(game, plant(game, fightOf(game, FX.three, STARTER), { points: 6, bar: { grind: 4, spin: 4 }, grip: 9, block: 10 }), "ride").state;
  expect(blockOf(game, tie), "no lead, no Last Rail").toBe(0);
  // The closing-in hit still doubles under Last Rail.
  const r2 = endTurn(game, plant(game, r1.state, { bar: { grind: 4 } }), "ride");
  expect(evs(r2.events, "rode")).toEqual([t.closing.first * t.closing.times]);
}

// ---- Dead Hang: promise 14 -------------------------------------------------------------------------------------------------

/** Promise 14: ride with four Hands leading and the closing-in hit is held, its count still doubling; what is held lands when she rides without Hands leading or lands with a foe standing; a landing that ends the fight pays none of it. */
function promise14(game: Game): void {
  const t = lineTuning(game);
  const first = t.closing.first;
  const second = first * t.closing.times;
  const hang = plant(game, fightOf(game, FX.wall, STARTER), { points: 6, bar: { hands: 4 }, grip: 9 });
  const r1 = endTurn(game, hang, "ride");
  expect(hpOf(hang) - hpOf(r1.state), "the closing-in hit is held, not taken").toBe(0);
  expect([lineIn(game, r1.state).held, evs(r1.events, "held")]).toEqual([first, [first]]);
  // Hands lead again: held more, its count doubling.
  const r2 = endTurn(game, plant(game, r1.state, { bar: { hands: 5 } }), "ride");
  expect(lineIn(game, r2.state).held).toBe(first + second);
  expect(hpOf(hang) - hpOf(r2.state)).toBe(0);
  // She lands with the wall still standing: everything held lands on her at once.
  const [wall] = foesOn(game, r2.state) as [number];
  const landed = endTurn(game, plant(game, r2.state, { points: 6 }), `land:${wall}`);
  expect(hpOf(r2.state) - hpOf(landed.state), "the held lands with a foe standing").toBe(first + second);
  expect([lineIn(game, landed.state).held, evs(landed.events, "heldLanded")]).toEqual([0, [first + second]]);
  // She rides without Hands leading (decay left three): the held lands, and they close in as well.
  const comeDown = endTurn(game, r1.state, "ride");
  expect(hpOf(r1.state) - hpOf(comeDown.state), "the held and the closing-in hit").toBe(first + second);
  expect(lineIn(game, comeDown.state).held).toBe(0);
  // A landing that ends the fight pays none of it.
  const weak = edit(game, plant(game, r2.state, { points: 6 }), (es) => {
    es.enc.enemies[0]!.hp = 1;
    es.enc.enemies[0]!.block = 0;
  });
  const won = endTurn(game, weak, `land:${wall}`);
  expect(evs(won.events, "heldLanded"), "a winning landing pays nothing held").toEqual([]);
}

// ---- Four Under: promise 15 ------------------------------------------------------------------------------------------------

/** Promise 15: ride with four flips leading and nothing comes off the bar that turn, by decay or by a foe. */
function promise15(game: Game): void {
  const under = endTurn(game, plant(game, fightOf(game, FX.wall, STARTER), { points: 6, bar: { flip: 4, spin: 2, grind: 1 }, grip: 9 }), "ride").state;
  expect(lineIn(game, under).bar, "no decay, no flip spent").toEqual({ ...emptyBar(), flip: 4, spin: 2, grind: 1 });
  const tie = endTurn(game, plant(game, fightOf(game, FX.wall, STARTER), { points: 6, bar: { flip: 4, spin: 4 }, grip: 9 }), "ride").state;
  expect(lineIn(game, tie).bar, "a tie leads nothing, and the bar decays").not.toEqual({ ...emptyBar(), flip: 4, spin: 4 });
  // The Attendants' polish takes a riding line's last trick, but not under Four Under.
  const polished = endTurn(game, plant(game, fightOf(game, FX.polish, STARTER), { points: 8, cards: 2, bar: { flip: 3 }, grip: 9 }), "ride").state;
  expect(lineIn(game, polished).cards.length, "polish takes the last trick").toBe(1);
  const kept = endTurn(game, plant(game, fightOf(game, FX.polish, STARTER), { points: 8, cards: 2, bar: { flip: 4 }, grip: 9 }), "ride").state;
  expect(lineIn(game, kept).cards.length, "nothing comes off under Four Under").toBe(2);
}

// ---- one at most: promise 16 -----------------------------------------------------------------------------------------------

/** Promise 16: a ride gets one riding god trick at most, the lead kind's: four or more of a kind and more of it than any other. */
function promise16(game: Game): void {
  const t = lineTuning(game);
  const ride = (bar: Partial<Bar>) => endTurn(game, plant(game, fightOf(game, FX.three, STARTER), { points: 6, bar, grip: 9, block: 20 }), "ride");
  // Hands lead grinds: Dead Hang alone. The hit is held, and her Block falls at her turn's start.
  const hands = ride({ hands: 5, grind: 4 });
  expect([lineIn(game, hands.state).held, blockOf(game, hands.state)], "Dead Hang alone").toEqual([t.closing.first, 0]);
  // Grinds lead Hands: Last Rail alone. The hit is taken (by Block), and her Block stays.
  const grinds = ride({ grind: 5, hands: 4 });
  expect([lineIn(game, grinds.state).held, blockOf(game, grinds.state)], "Last Rail alone").toEqual([0, 20 - t.closing.first - 3]);
  // A tie: none.
  const tie = ride({ grind: 4, hands: 4 });
  expect([lineIn(game, tie.state).held, blockOf(game, tie.state)], "a tie leads nothing").toEqual([0, 0]);
}

describe("the riding god tricks", () => {
  it("promise 13: ride with four grinds leading and her Block does not fall at her next turn's start: Last Rail", () => {
    promise13(G);
  });

  it("promise 14: ride with four Hands leading and the closing-in hit is held, its count still doubling: Dead Hang; it lands when she comes down or lands with a foe standing, and a landing that ends the fight pays none of it", () => {
    promise14(G);
  });

  // Regression (2026-12-23, a fresh player): a line that could end the fight was ridden on past two last troopers for as
  // long as she liked, 248 hanging over 47 health, since what hung never fell on the landing that would have ended it.
  it("promise 14: what hangs lands once it is more than her health, and the button said so", () => {
    let s = edit(G, fightOf(G, FX.wall, STARTER), (es) => void (es.run.hp = 40));
    const ends = Array.from({ length: 5 }, () => {
      const at = plant(G, s, { points: 600, bar: { hands: 6 }, grip: 9 });
      const { ride, held } = (observe(G, at).screen as unknown as { mech: { line: LineView } }).mech.line;
      s = endTurn(G, at, "ride").state;
      return [held, ride.takes, s.screen.screen];
    });
    expect(ends).toEqual([[0, 0, "encounter"], [2, 0, "encounter"], [6, 0, "encounter"], [14, 0, "encounter"], [30, 62, "over"]]);
  });

  it("break: a held hit paid at a winning landing, caught by promise 14", () => {
    const paysFirst = withMember({
      hooks: {
        ...line.hooks,
        turnEnd: (es: EncSim, s: LineState, end: TurnEnd) => {
          if (end.payload.startsWith("land:")) payHeld(es, s);
          lineTurnEnd(es, s, end);
        },
      },
    } as Partial<Mechanic>);
    failsAsExample(() => promise14(paysFirst));
  });

  it("promise 14: a landing that fells every foe on the board with a wave still to come does not end the fight, so the held lands, and the Land button says so", () => {
    // T4 r4 verifier, finding 8: dropping the waves from `landing.ts` `reckon` passed every test.
    const s = plant(G, fightOf(G, FX.waved, STARTER), { points: 40, line: (l) => void (l.held = 6) });
    const es = read(G, s);
    const [runt] = foesOn(G, s) as [number];
    const landing = landingOf(es, lineOf(es)!, runt);
    expect([landing.fells, landing.heldLands]).toEqual([[runt], 6]);
    expect(landPrice(es, lineOf(es)!, runt).words).toContain("The 6 hanging lands on you.");
    const r = endTurn(G, s, `land:${runt}`);
    expect(r.state.screen.screen, "the wave comes in").toBe("encounter");
    expect([evs(r.events, "heldLanded"), hpOf(s) - hpOf(r.state) >= 6]).toEqual([[6], true]);
  });

  it("promise 15: ride with four flips leading and nothing comes off the bar that turn, by decay or by a foe: Four Under", () => {
    promise15(G);
  });

  it("promise 16: a ride gets one riding god trick at most, the lead kind's: four or more of a kind and more of it than of any other", () => {
    promise16(G);
  });

  it("break: two riding god tricks at once, caught by promise 16", () => {
    const both = withMember({ keepsBlock: (es: EncSim, s: LineState) => (s.bar.grind >= 4 && s.rode ? es.enc.player.block : lineKeepsBlock(es, s)) } as Partial<Mechanic>);
    failsAsExample(() => promise16(both));
  });
});

// ---- 7.3: Dead Hang, and its bill ------------------------------------------------------------------------------------------

describe("the example fight", () => {
  /** Plays these cards of the fixture from a planted hand, in order. */
  function plays(s: GameState, keys: readonly string[]): GameState {
    let out = plantHand(G, s, keys);
    for (const k of keys) out = play(G, out, handUid(G, out, k)).state;
    return out;
  }

  it("promise 14: 7.3's Dead Hang, held and paid: Hang On and Indy ride for 15 and hold 2; Tail Grab and Madonna ride for 11 and hold 6, or land 31 on the sergeant and pay the 2", () => {
    const t = lineTuning(G);
    const deck = ["hang_on", "indy", "tail_grab", "madonna", ...STARTER];
    // Turn 1: Hang On (3, two Hands) and Indy (10, two Hands): the line is 13, Hands 4, Grip 4. Four Hands lead.
    const t1 = plays(fightOf(G, FX.floor, deck, { act: 2 }), ["hang_on", "indy"]);
    expect([lineIn(G, t1).trickPoints, lineIn(G, t1).bar.hands, lineIn(G, t1).grip]).toEqual([13, 4, 4]);
    const r1 = endTurn(G, t1, "ride");
    // "Ride on: you take 15 and spend 1 Grip. Your hand tricks hold off the closing-in hit: Dead Hang, 2 hanging. Decay takes a Hands."
    expect(hpOf(t1) - hpOf(r1.state)).toBe(9 + 6);
    expect(lineIn(G, r1.state).grip).toBe(3);
    expect(lineIn(G, r1.state).held).toBe(t.closing.first);
    expect(lineIn(G, r1.state).bar).toEqual({ ...emptyBar(), hands: 3 });
    // Turn 2: Tail Grab (5, one Hands) and Madonna (8, a grind and a Hands, 4 Block): the line is 26; Hands 5, grind 1;
    // Grip 5.
    const t2 = plays(r1.state, ["tail_grab", "madonna"]);
    expect([lineIn(G, t2).trickPoints, lineIn(G, t2).bar, lineIn(G, t2).grip, blockOf(G, t2)]).toEqual([26, { ...emptyBar(), hands: 5, grind: 1 }, 5, 4]);
    // "Ride on: you take 11 and spend 1 Grip. Your hand tricks hold off the closing-in hit: Dead Hang, 4 more hanging, 6 in all."
    const rode = endTurn(G, t2, "ride");
    expect([hpOf(t2) - hpOf(rode.state), lineIn(G, rode.state).grip, lineIn(G, rode.state).held]).toEqual([15 - 4, 4, t.closing.first * 3]);
    // "Land: 26. The sergeant stands at 44. The 2 hanging lands on you."
    const [sergeant] = foesOn(G, t2) as [number];
    expect(landingOf(read(G, t2), lineIn(G, t2), sergeant).deals).toBe(26);
    const landed = endTurn(G, t2, `land:${sergeant}`);
    expect(read(G, landed.state).enc.enemies.find((e) => e.uid === sergeant)!.hp).toBe(44);
    expect(evs(landed.events, "heldLanded")).toEqual([t.closing.first]);
  });
});
