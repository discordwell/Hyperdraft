// Riding on (unit line-ride; synthesis 2.4, 2.9, 3; promises 6, 7, 8, 10, 29's flip and Hands spots, 48 and 53): the
// line is never lost, they close in 2, 4, 8, 16 from her last landing, a Grip covers a turn that takes health or she
// wipes out, and the bar decays after a ride. Every example is a function of the game it plays, so each deliberate break
// runs the same example on a planted copy of the line and expects it to fail.
//
// The fights are the fixture game's (test/helpers/fixture.ts) with foes of this file's own, each with one move it makes
// every turn, so a hit taken is known before the turn. The line is planted (`plantLine`), so these read the ride alone.

import { describe, expect, it } from "vitest";
import type { CaseDef, EncSim, EnemyDef, EventBlock, Game, GameState, IncomingHit, Json, Mechanic, Op } from "../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId, indexById } from "../../../packages/core/src/index.ts";
import { STARTER } from "../content/keys.ts";
import { line } from "../mechanics/line/index.ts";
import { lineAfterHit, lineTurnStart } from "../mechanics/line/ride.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { lineOf } from "../mechanics/state.ts";
import type { Bar, CaseLine, FoeLine, LineState } from "../mechanics/types.ts";
import { LINE, emptyBar } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
import { failsAsExample, fixture, foesOn, handUid, plantHand, withLine, withTuning } from "./helpers/fixture.ts";

// ---- the game: this file's foes and fights on the fixture ------------------------------------------------------------

const hit = (n: number): Op => ({ op: "attack", amount: n, times: 1 });

function foeDef(key: string, name: string, effect: readonly Op[], data: FoeLine = { party: "knights" }, hp = 400): EnemyDef {
  const move = { id: actionId(`${key}_move`), name, effect, how: "fist" as const };
  return { id: enemyId(key), name, acts: [1], role: "regular", hp, pattern: { actions: [move], opener: [], then: { kind: "cycle", order: [move.id] }, swaps: [] }, triggers: [], mech: { [LINE]: data as unknown as Json } };
}

function caseDef(game: Game, key: string, foes: readonly string[], spot: CaseLine): CaseDef {
  const template = Object.values(game.content.cases)[0]!;
  return { ...template, id: caseId(key), name: key, tier: "normal", enemies: foes.map((f) => ({ enemy: enemyId(f), cast: null, ownStep: null })), waves: [], beats: [], mech: { [LINE]: spot as unknown as Json } };
}

const FOES: readonly EnemyDef[] = [
  foeDef("ride_fx_wall", "Wall", [{ op: "gainBlock", amount: 1, target: { sel: "self" } }]),
  foeDef("ride_fx_seven", "Seven", [hit(7)]),
  foeDef("ride_fx_three", "Three", [hit(3)]),
];
const RAIL: CaseLine = { spot: "rail", kinds: ["grind"] };
const FX = { wall: "ride_fx_wall_fight", seven: "ride_fx_seven_fight", pair: "ride_fx_pair", hands: "ride_fx_hands", ramp: "ride_fx_ramp" } as const;

/** The fixture with this file's foes and fights beside its own. */
function gameOf(base: Game): Game {
  const cases = [
    caseDef(base, FX.wall, ["ride_fx_wall"], RAIL),
    caseDef(base, FX.seven, ["ride_fx_seven"], RAIL),
    caseDef(base, FX.pair, ["ride_fx_seven", "ride_fx_three"], RAIL),
    caseDef(base, FX.hands, ["ride_fx_wall"], { spot: "stairs", kinds: ["hands"] }),
    caseDef(base, FX.ramp, ["ride_fx_wall"], { spot: "ramp", kinds: ["flip"] }),
  ];
  return { ...base, content: { ...base.content, enemies: { ...base.content.enemies, ...indexById(FOES) }, cases: { ...base.content.cases, ...indexById(cases) } } };
}
const G = gameOf(fixture);
const CODEX = gameOf(withTuning({ bargain: "codex" }, fixture, { bargain: "codex" }));

type Plant = { readonly points?: number; readonly bar?: Partial<Bar>; readonly grip?: number; readonly block?: number; readonly line?: (l: LineState) => void };

/** A planted fight: a line of one card holding `points` trick points (none when 0), the bar, Grip and her Block given. */
function plant(game: Game, s: GameState, p: Plant): GameState {
  return edit(game, s, (es) => {
    const l = lineOf(es)!;
    if (p.points !== undefined) {
      const uid = Object.values(es.run.deck)[0]!.uid as number;
      l.cards = p.points > 0 ? [{ uid, key: "ollie", tier: 0, points: p.points, plain: false, put: emptyBar() }] : [];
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
const closingIn = (events: readonly EventBlock[]): number[] => mechEvents(events).filter((e) => e.by === LINE && e.ev === "rode").map((e) => e.n);
const energyOf = (game: Game, s: GameState): number => read(game, s).enc.player.energy;

/** Rides on `turns` times from `s`, each turn with the line as it stands, and returns the closing-in hits and the state. */
function rides(game: Game, s: GameState, turns: number, each: Plant = {}): { readonly hits: number[]; readonly state: GameState } {
  const hits: number[] = [];
  let at = s;
  for (let i = 0; i < turns; i++) {
    const r = endTurn(game, plant(game, at, each), "ride");
    hits.push(...closingIn(r.events));
    at = r.state;
  }
  return { hits, state: at };
}

/** A copy of the line whose turn start runs `after` once its own has run. */
function withTurnStart(after: (es: EncSim, s: LineState) => void): Game {
  const m = { ...(line as unknown as Mechanic), hooks: { ...line.hooks, turnStart: (es: EncSim, s: LineState) => (lineTurnStart(es, s), after(es, s)) } } as unknown as Mechanic;
  return gameOf(withLine(m));
}

// ---- promise 6 -----------------------------------------------------------------------------------------------------------

/** Promise 6: a line rides three turns, wiping out each time, and keeps every card and point; only decay takes symbols; then it lands them all. */
function promise6(game: Game): void {
  let s = plant(game, fightOf(game, FX.seven, STARTER), { points: 6, bar: { spin: 3, grind: 2 }, grip: 0 });
  const first = lineIn(game, s);
  s = rides(game, s, 3).state;
  const l = lineIn(game, s);
  expect(l.cards.map((c) => c.points), "every card stays").toEqual(first.cards.map((c) => c.points));
  expect(l.trickPoints, "points never decay").toBe(first.trickPoints);
  expect(l.bar, "decay took one of each kind a turn").toEqual({ ...emptyBar(), spin: 0, grind: 0 });
  const [foe] = foesOn(game, s) as [number];
  const before = read(game, s).enc.enemies[0]!.hp;
  s = endTurn(game, s, `land:${foe}`).state;
  expect(before - read(game, s).enc.enemies[0]!.hp, "the landing deals what the line kept").toBe(first.trickPoints);
}

describe("riding never loses the line", () => {
  it("promise 6: riding never loses the line: every card's points stay through three rides and three wipe-outs, and only decay takes symbols", () => {
    promise6(G);
  });

  it("break: a ride that loses the line, caught by promise 6", () => {
    const loses = withTurnStart((_es, s) => {
      if (s.wipedOut) Object.assign(s, { cards: [], trickPoints: 0, plainPoints: 0 });
    });
    failsAsExample(() => promise6(loses));
  });
});

// ---- promise 7 -----------------------------------------------------------------------------------------------------------

/** Promise 7: they close in 2, 4, 8, 16 for each turn since her last landing; a landing sets it back; an empty turn counts; a wipe-out does not reset it. */
function promise7(game: Game): void {
  const t = lineTuning(game);
  const want = (n: number) => Array.from({ length: n }, (_, i) => t.closing.first * t.closing.times ** i);
  // Four rides with Grip enough, at a wall that never hits: each turn's hit is the closing-in hit alone.
  const fresh = plant(game, fightOf(game, FX.wall, STARTER), { points: 6, grip: 9 });
  const four = rides(game, fresh, 4);
  expect(four.hits, "2, 4, 8, 16").toEqual(want(4));
  expect(hpOf(fresh) - hpOf(four.state), "each hit lands on her").toBe(want(4).reduce((a, b) => a + b, 0));
  // A landing sets it back.
  const [foe] = foesOn(game, four.state) as [number];
  const landed = endTurn(game, four.state, `land:${foe}`).state;
  expect(rides(game, landed, 2, { points: 6 }).hits, "a landing sets it back").toEqual(want(2));
  // An empty turn counts (LN652): nothing in the line, and they close in all the same.
  expect(rides(game, fightOf(game, FX.wall, STARTER), 3).hits, "an empty turn counts").toEqual(want(3));
  // A wipe-out does not reset it: no Grip, and the count goes on.
  const wipes = rides(game, plant(game, fightOf(game, FX.wall, STARTER), { points: 6, grip: 0 }), 3);
  expect(wipes.hits, "a wipe-out does not reset it").toEqual(want(3));
}

describe("they close in", () => {
  it("promise 7: every turn she ends without landing, an empty turn included, they close in: 2, then 4, 8, 16; only a landing sets it back", () => {
    promise7(G);
  });

  it("break: a closing-in count that a wipe-out resets, caught by promise 7", () => {
    const resets = withTurnStart((_es, s) => {
      if (s.wipedOut) s.closing = 0;
    });
    failsAsExample(() => promise7(resets));
  });
});

// ---- promise 8 -----------------------------------------------------------------------------------------------------------

/** Promise 8: a ridden turn that takes health spends 1 Grip, one for the whole turn; with none she wipes out, 4 more and one energy less, and keeps the line; a turn her Block covers spends nothing. */
function promise8(game: Game): void {
  const t = lineTuning(game);
  const energy = game.content.economy.energy;
  // Two foes hit, 7 and 3, and they close in for 2: one Grip covers the whole turn.
  const s0 = plant(game, fightOf(game, FX.pair, STARTER), { points: 6, grip: 2 });
  const one = endTurn(game, s0, "ride").state;
  expect(lineIn(game, one).grip, "one Grip for the whole turn").toBe(1);
  expect(hpOf(s0) - hpOf(one), "no wipe-out").toBe(2 + 7 + 3);
  expect(energyOf(game, one)).toBe(energy);
  const two = endTurn(game, one, "ride").state;
  expect(lineIn(game, two).grip).toBe(0);
  // No Grip: she wipes out, 4 more, one energy less this turn, and the line is kept.
  const three = endTurn(game, two, "ride").state;
  expect(hpOf(two) - hpOf(three), "the wipe-out's 4 more").toBe(8 + 7 + 3 + t.wipeOut.hp);
  expect(energyOf(game, three), "one energy less").toBe(energy - t.wipeOut.energy);
  expect(lineIn(game, three).trickPoints, "the line is kept").toBe(6);
  // Block that covers their whole turn: no health taken, no Grip spent.
  const covered = plant(game, fightOf(game, FX.pair, STARTER), { points: 6, grip: 1, block: 2 + 7 + 3 });
  const kept = endTurn(game, covered, "ride").state;
  expect([lineIn(game, kept).grip, hpOf(covered) - hpOf(kept)], "Block covered the turn").toEqual([1, 0]);
  // Every ride on the line is counted, under cover or not (Long Way Round, Trench Wheels).
  expect([lineIn(game, one).ridden, lineIn(game, kept).ridden, lineIn(game, three).ridden]).toEqual([1, 1, 3]);
}

describe("Grip and the wipe-out", () => {
  it("promise 8: while a line rides, a turn of theirs that takes her health spends 1 Grip, one for the whole turn; with no Grip she wipes out: 4 more health and one energy less next turn, and the line is kept", () => {
    promise8(G);
  });

  it("break: a Grip spent for each hit, caught by promise 8", () => {
    const m = {
      ...(line as unknown as Mechanic),
      afterHit: (es: EncSim, s: LineState, h: IncomingHit) => {
        lineAfterHit(es, s, h);
        if (s.rode) s.grip = Math.max(0, s.grip - 1);
      },
    } as unknown as Mechanic;
    failsAsExample(() => promise8(gameOf(withLine(m))));
  });

  it("Death Grip's first wipe-out of the fight costs nothing", () => {
    const energy = G.content.economy.energy;
    const s0 = plant(G, fightOf(G, FX.wall, STARTER), { points: 6, grip: 0, line: (l) => void (l.deathGrip = { armed: true, spent: false }) });
    const one = endTurn(G, s0, "ride").state;
    expect([hpOf(s0) - hpOf(one), energyOf(G, one), lineIn(G, one).deathGrip.spent]).toEqual([2, energy, true]);
    const two = endTurn(G, one, "ride").state;
    expect(hpOf(one) - hpOf(two)).toBe(4 + lineTuning(G).wipeOut.hp);
  });
});

// ---- promise 10, and the spots' bonuses of promise 29 the ride reads ------------------------------------------------------

/** The bar after one ride from this bar, at a fight, with Grip enough. */
function afterRide(game: Game, fight: string, bar: Partial<Bar>): Bar {
  const s = endTurn(game, plant(game, fightOf(game, fight, STARTER), { points: 6, bar, grip: 9 }), "ride").state;
  return { ...lineIn(game, s).bar };
}

describe("decay", () => {
  it("promise 10: after a turn she rides, the bar loses one symbol of each kind it holds, less what her flips save; points never decay", () => {
    expect(afterRide(G, FX.wall, { spin: 2, grind: 1, hands: 1 })).toEqual({ ...emptyBar(), spin: 1 });
    // A flip spent saves a symbol (session: spin first).
    expect(afterRide(G, FX.wall, { spin: 2, grind: 1, flip: 1 })).toEqual({ ...emptyBar(), spin: 2 });
    const s = endTurn(G, plant(G, fightOf(G, FX.wall, STARTER), { points: 9, bar: { spin: 1 }, grip: 9 }), "ride").state;
    expect(lineIn(G, s).trickPoints).toBe(9);
    // A turn she lands has no decay: the line is empty after it.
    const [foe] = foesOn(G, s) as [number];
    expect(lineIn(G, endTurn(G, s, `land:${foe}`).state).bar).toEqual(emptyBar());
  });

  it("promise 29: at a flip spot each flip saves one more; at a Hands spot each Grip she holds takes 1 off the closing-in hit, while the spot's bonus stands", () => {
    expect(afterRide(G, FX.ramp, { spin: 1, grind: 1, flip: 1 })).toEqual({ ...emptyBar(), spin: 1, grind: 1 });
    expect(afterRide(G, FX.wall, { spin: 1, grind: 1, flip: 1 })).toEqual({ ...emptyBar(), spin: 1 });
    const t = lineTuning(G);
    const at = (fight: string, grip: number, bonus = true) =>
      closingIn(endTurn(G, plant(G, fightOf(G, fight, STARTER), { points: 6, grip, line: (l) => void (l.spot.bonus = bonus) }), "ride").events)[0];
    expect(at(FX.hands, 1)).toBe(t.closing.first - t.spot.handsOff);
    expect(at(FX.hands, 2)).toBe(0);
    expect(at(FX.hands, 2, false), "the Teeming ate the bonus").toBe(t.closing.first);
    expect(at(FX.wall, 2), "no Hands spot").toBe(t.closing.first);
  });
});

// ---- each arm's rules of the ride: promises 48 and 53 ---------------------------------------------------------------------

describe("each arm's ride", () => {
  it("promise 48: in the session arm a flip is spent in place of the symbol it saves and goes no other way; Block stops the closing-in hit; Grip lasts the whole fight", () => {
    expect(afterRide(G, FX.wall, { flip: 2 }), "flips go no other way").toEqual({ ...emptyBar(), flip: 2 });
    expect(afterRide(G, FX.wall, { spin: 1, flip: 2 }), "one flip spent for the spin").toEqual({ ...emptyBar(), spin: 1, flip: 1 });
    const s0 = plant(G, fightOf(G, FX.wall, STARTER), { points: 6, grip: 3, block: 10 });
    const s1 = endTurn(G, s0, "ride").state;
    expect(hpOf(s0) - hpOf(s1), "Block stopped the closing-in hit").toBe(0);
    expect(lineIn(G, s1).grip, "no health taken, no Grip spent").toBe(3);
    const [foe] = foesOn(G, s1) as [number];
    const landed = endTurn(G, plant(G, s1, { points: 6 }), `land:${foe}`).state;
    expect(lineIn(G, landed).grip, "Grip lasts through a landing").toBe(3);
  });

  it("promise 53: in the codex arm the closing-in hit passes Block; Grip lasts until she lands; every kind decays, flips too, and each flip held saves one kind and stays; played tricks stay out of the deck until she lands", () => {
    const s0 = plant(CODEX, fightOf(CODEX, FX.wall, STARTER), { points: 6, grip: 3, block: 10 });
    const s1 = endTurn(CODEX, s0, "ride").state;
    expect(hpOf(s0) - hpOf(s1), "the closing-in hit passed her Block").toBe(lineTuning(CODEX).closing.first);
    expect(afterRide(CODEX, FX.wall, { spin: 1, flip: 2 }), "two flips save both kinds and stay").toEqual({ ...emptyBar(), spin: 1, flip: 2 });
    const [foe] = foesOn(CODEX, s1) as [number];
    const landed = endTurn(CODEX, plant(CODEX, s1, { points: 6 }), `land:${foe}`).state;
    expect(lineIn(CODEX, landed).grip, "Grip goes at a landing").toBe(0);
    // A played trick stays out of the deck until she lands: a ride keeps it out, a landing gives it back.
    let s = plantHand(CODEX, fightOf(CODEX, FX.wall, ["kickflip", ...STARTER]), ["kickflip"]);
    const kick = handUid(CODEX, s, "kickflip");
    s = play(CODEX, s, kick).state;
    const out = (x: GameState): boolean => {
      const p = read(CODEX, x).enc.piles;
      return ![...p.discard, ...p.window, ...p.unseen, ...p.hand.map((h) => h.uid)].includes(kick as never);
    };
    s = endTurn(CODEX, plant(CODEX, s, { grip: 9 }), "ride").state;
    expect([lineIn(CODEX, s).locked, out(s)], "out of the deck while the line rides").toEqual([[kick], true]);
    s = endTurn(CODEX, s, `land:${foesOn(CODEX, s)[0]}`).state;
    expect([lineIn(CODEX, s).locked, out(s)], "back once she lands").toEqual([[], false]);
  });
});
