// The turn's edges and the ride's boundaries (unit line-ride, round 4; carried from the T4 fixer's round 1 file, each a
// class that still holds on the new rules): the turn's counts start again each turn, a hit her Block takes whole takes
// no health, a long ride lands all it kept, a landing on the grabber carries on, the marks of a turn end with it, the
// Bailiffs' manners the line reads, and the parts and blessings the ride reads (Spare Pads, Toe Caps, Marble Bearings,
// Patchwork Deck, On Guard, Loophole). Dropped with their rules: Ridden on a foe come in late, the bail at the net's
// mark, a polish that took Ridden, the half turns of a spin, the bails Everybody Falls read, Speed, Bailiff's Receipt,
// the fork arms of round 2 and the leaf's prices (line-view's).
//
// The fights are the fixture game's (test/helpers/fixture.ts) with foes of this file's own, each with one move it makes
// every turn. The line and the gods' state are planted.

import { describe, expect, it } from "vitest";
import type { CaseDef, EnemyDef, EventBlock, Game, GameState, Json, LogEntry, Op } from "../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId, indexById, legalActions } from "../../../packages/core/src/index.ts";
import { STARTER } from "../content/keys.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { ridePrice } from "../mechanics/line/observe.ts";
import { closingHit } from "../mechanics/line/ride.ts";
import { LINE_TUNING, lineTuning } from "../mechanics/line/tuning.ts";
import { lineOf } from "../mechanics/state.ts";
import type { Bar, Blessing, CaseLine, DebtRun, FoeLine, LineState } from "../mechanics/types.ts";
import { LINE, dueFlag, emptyBar } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, flat, lineIn, read } from "./helpers/fight.ts";
import { fixture, foesOn } from "./helpers/fixture.ts";

// ---- the game: this file's foes and fights on the fixture ------------------------------------------------------------

const hit = (n: number, flags?: readonly string[]): Op => (flags === undefined ? { op: "attack", amount: n, times: 1 } : { op: "attack", amount: n, times: 1, flags: [...flags] });

function foeDef(key: string, name: string, effect: readonly Op[], hp = 400, data: FoeLine = { party: "knights" }): EnemyDef {
  const move = { id: actionId(`${key}_move`), name, effect, how: "fist" as const };
  return { id: enemyId(key), name, acts: [1], role: "regular", hp, pattern: { actions: [move], opener: [], then: { kind: "cycle", order: [move.id] }, swaps: [] }, triggers: [], mech: { [LINE]: data as unknown as Json } };
}

function caseDef(game: Game, key: string, foes: readonly string[], spot: CaseLine = { spot: "rail", kinds: ["grind"] }): CaseDef {
  const template = Object.values(game.content.cases)[0]!;
  return { ...template, id: caseId(key), name: key, tier: "normal", enemies: foes.map((f) => ({ enemy: enemyId(f), cast: null, ownStep: null })), waves: [], beats: [], mech: { [LINE]: spot as unknown as Json } };
}

const FOES: readonly EnemyDef[] = [
  foeDef("edge_fx_wall", "Wall", [{ op: "gainBlock", amount: 1, target: { sel: "self" } }]),
  foeDef("edge_fx_seven", "Seven", [hit(7)]),
  foeDef("edge_fx_kick", "Kick's Bailiff", [hit(5, [dueFlag("flip")])], 400, { party: "collectors" }),
  foeDef("edge_fx_catch", "Catch's Bailiff", [hit(5, [dueFlag("hands")])], 400, { party: "collectors" }),
];
const FX = { wall: "edge_fx_wall_fight", seven: "edge_fx_seven_fight", pair: "edge_fx_pair", kick: "edge_fx_kick_fight", catch: "edge_fx_catch_fight" } as const;

function gameOf(base: Game): Game {
  const cases = [
    caseDef(base, FX.wall, ["edge_fx_wall"]),
    caseDef(base, FX.seven, ["edge_fx_seven"]),
    caseDef(base, FX.pair, ["edge_fx_seven", "edge_fx_wall"]),
    caseDef(base, FX.kick, ["edge_fx_kick"]),
    caseDef(base, FX.catch, ["edge_fx_catch"]),
  ];
  return { ...base, content: { ...base.content, enemies: { ...base.content.enemies, ...indexById(FOES) }, cases: { ...base.content.cases, ...indexById(cases) } } };
}
const G = gameOf(fixture);

type Plant = { readonly points?: number; readonly bar?: Partial<Bar>; readonly grip?: number; readonly block?: number; readonly line?: (l: LineState) => void };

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
const blockOf = (game: Game, s: GameState): number => read(game, s).enc.player.block;
const listed = (game: Game, s: GameState): string[] => legalActions(game, s).flatMap((l) => (l.action.t === "endTurn" ? [l.action.payload] : []));

/** Her gods' run state: these blessings, their debts let go. */
const paid =
  (...ids: Blessing["id"][]) =>
  (r: DebtRun): DebtRun => ({ ...r, blessings: ids.map((id, i) => ({ id, god: "hands", act: 1, debt: i + 1 })), letGo: ids.map((_, i) => i + 1), nextId: ids.length + 1 });

// ---- the turn's counts start again each turn ---------------------------------------------------------------------------------

describe("each turn starts its own counts", () => {
  it("the kinds played, the tricks played, the Wind Ups waiting and the foes landed on start again at her turn's start, after a ride or a landing", () => {
    const counts = (l: LineState) => [l.printed, l.tricksThisTurn, l.windUps, l.landedOn];
    const fresh = [emptyBar(), 0, 0, []];
    const s0 = plant(G, fightOf(G, FX.wall, STARTER), { points: 6, grip: 9, line: (l) => Object.assign(l, { printed: { ...emptyBar(), spin: 2 }, tricksThisTurn: 3, windUps: 1 }) });
    expect(counts(lineIn(G, endTurn(G, s0, "ride").state))).toEqual(fresh);
    const [wall] = foesOn(G, s0) as [number];
    const landed = endTurn(G, s0, `land:${wall}`);
    expect(counts(lineIn(G, landed.state))).toEqual(fresh);
  });

  it("Whistled and Roped end with her turn", () => {
    const s0 = plant(G, fightOf(G, FX.wall, STARTER), { points: 6, grip: 9, line: (l) => Object.assign(l, { whistled: true, roped: true }) });
    const [wall] = foesOn(G, s0) as [number];
    const next = endTurn(G, s0, `land:${wall}`).state;
    expect([lineIn(G, next).whistled, lineIn(G, next).roped]).toEqual([false, false]);
  });
});

// ---- the ride at its edges -----------------------------------------------------------------------------------------------------

describe("riding at its edges", () => {
  it("promise 8: a turn whose hits her Block takes whole, to the last point, takes no health: no Grip spent and no wipe-out", () => {
    // The Seven's 7 and the closing-in 2 against 9 Block.
    const s0 = plant(G, fightOf(G, FX.seven, STARTER), { points: 6, grip: 0, block: 9 });
    const s1 = endTurn(G, s0, "ride").state;
    expect([hpOf(s0) - hpOf(s1), lineIn(G, s1).wipedOut, read(G, s1).enc.player.energy]).toEqual([0, false, G.content.economy.energy]);
  });

  it("promise 6: a line rides three turns, keeps every card, and lands it all on the fourth", () => {
    let s = plant(G, fightOf(G, FX.wall, STARTER), { points: 6, grip: 9 });
    for (let turn = 1; turn <= 3; turn++) {
      s = endTurn(G, s, "ride").state;
      expect([lineIn(G, s).cards.length, lineIn(G, s).closing]).toEqual([1, turn]);
    }
    // The wall's Block it raised each turn taken off, so all of the landing goes to its health.
    s = edit(G, s, (es) => void (es.enc.enemies[0]!.block = 0));
    const [wall] = foesOn(G, s) as [number];
    const before = read(G, s).enc.enemies[0]!.hp;
    expect(before - read(G, endTurn(G, s, `land:${wall}`).state).enc.enemies[0]!.hp).toBe(6);
  });

  it("promise 5: grabbed, she may land on the grabber alone, and a landing that fells him carries on to the next foe", () => {
    const s0 = fightOf(G, FX.pair, STARTER);
    const [grab, wall] = foesOn(G, s0) as [number, number];
    const weak = edit(G, s0, (es) => {
      es.enc.enemies.find((e) => e.uid === grab)!.hp = 5;
      for (const e of es.enc.enemies) e.block = 0;
    });
    const s = plant(G, weak, { points: 12, line: (l) => void (l.grabbedBy = grab) });
    expect(listed(G, s)).toEqual([`land:${grab}`, "ride"]);
    const wallBefore = read(G, s).enc.enemies.find((e) => e.uid === wall)!.hp;
    const after = endTurn(G, s, `land:${grab}`).state;
    expect(read(G, after).enc.enemies.find((e) => e.uid === grab)).toBeUndefined();
    expect(wallBefore - read(G, after).enc.enemies.find((e) => e.uid === wall)!.hp).toBe(12 - 5);
  });

  it("a landing on the grabber that leaves him standing does not free her: the next turn she lands on him alone again", () => {
    const s0 = fightOf(G, FX.pair, STARTER);
    const [grab] = foesOn(G, s0) as [number, number];
    const s = plant(G, s0, { points: 6, line: (l) => void (l.grabbedBy = grab) });
    const next = plant(G, endTurn(G, s, `land:${grab}`).state, { points: 6 });
    expect(listed(G, next)).toEqual([`land:${grab}`, "ride"]);
  });

  it("riding on out of a grab costs 2 Grip and nothing else; without them she wipes out; either way she is loose, and the price says it", () => {
    const s0 = fightOf(G, FX.pair, STARTER);
    const [grab] = foesOn(G, s0) as [number, number];
    const held = (grip: number) => plant(G, s0, { points: 6, grip, block: 99, line: (l) => void (l.grabbedBy = grab) });
    const words = (s: GameState): string => { const es = read(G, s); return ridePrice(es, lineOf(es)!).words; };
    const pays = endTurn(G, held(3), "ride").state;
    expect([lineIn(G, pays).grabbedBy, lineIn(G, pays).grip, read(G, held(3)).run.hp - read(G, pays).run.hp]).toEqual([null, 1, 0]);
    expect(words(held(3))).toContain("You tear loose for 2 Grip.");
    const { hp, energy } = LINE_TUNING.wipeOut;
    const falls = endTurn(G, held(1), "ride").state;
    expect([lineIn(G, falls).grabbedBy, lineIn(G, falls).grip, read(G, held(1)).run.hp - read(G, falls).run.hp]).toEqual([null, 1, hp]);
    expect(read(G, pays).enc.player.energy - read(G, falls).enc.player.energy).toBe(energy);
    expect(words(held(1))).toContain(`Tearing loose takes 2 Grip and you have 1, so you wipe out.`);
    expect(lineIn(G, falls).cards.length).toBeGreaterThan(0);
  });
});

// ---- the manners the line reads (promise 26's line half; its test is debt-fight's) ----------------------------------------

describe("a Bailiff's manner the line reads", () => {
  it("the Catch's hit that gets through takes 1 Grip; one her Block takes whole takes none", () => {
    const through = endTurn(G, plant(G, fightOf(G, FX.catch, STARTER), { points: 6, grip: 3 }), `land:${foesOn(G, fightOf(G, FX.catch, STARTER))[0]}`).state;
    expect(lineIn(G, through).grip).toBe(3 - DEBT_TUNING.manners.grip);
    const stopped = endTurn(G, plant(G, fightOf(G, FX.catch, STARTER), { points: 6, grip: 3, block: 5 }), `land:${foesOn(G, fightOf(G, FX.catch, STARTER))[0]}`).state;
    expect(lineIn(G, stopped).grip).toBe(3);
  });

  it("the Kick's hit that gets through stops her flips saving at that turn's decay; the bar keeps its flip and loses what it would have saved", () => {
    const ridden = (fight: string) => lineIn(G, endTurn(G, plant(G, fightOf(G, fight, STARTER), { points: 6, bar: { spin: 1, flip: 1 }, grip: 9 }), "ride").state).bar;
    expect(ridden(FX.kick)).toEqual({ ...emptyBar(), flip: 1 });
    expect(ridden(FX.seven)).toEqual({ ...emptyBar(), spin: 1 });
  });
});

// ---- the parts and blessings the ride reads -------------------------------------------------------------------------------

describe("the parts and blessings the ride reads", () => {
  it("Toe Caps gives a small deck Block every turn", () => {
    const t = lineTuning(G);
    const caps = fightOf(G, FX.wall, STARTER, { parts: ["toe_caps"] });
    const each = t.parts.toeCaps - STARTER.length;
    expect(each).toBeGreaterThan(0);
    expect(blockOf(G, caps)).toBe(each);
    expect(blockOf(G, endTurn(G, plant(G, caps, { points: 6, grip: 9 }), "ride").state)).toBe(each);
  });

  it("Marble Bearings gives Block for each Ultimate she lands, and Patchwork Deck for a landing of three kinds", () => {
    const t = lineTuning(G);
    // Block given at her turn's end stands through their turn: what the landing's step gave her.
    const blockAtEnd = (parts: readonly string[], bar: Partial<Bar>): number => {
      const s = plant(G, fightOf(G, FX.wall, STARTER, { parts }), { points: 6, bar });
      return blockGiven(endTurn(G, s, `land:${foesOn(G, s)[0]}`).events);
    };
    expect(blockAtEnd(["marble_bearings"], { spin: 4, grind: 1 })).toBe(t.parts.marbleBearings);
    expect(blockAtEnd(["marble_bearings"], { spin: 4, grind: 4 })).toBe(2 * t.parts.marbleBearings);
    expect(blockAtEnd(["marble_bearings"], { spin: 3 })).toBe(0);
    expect(blockAtEnd(["patchwork_deck"], { spin: 1, grind: 1, hands: 1 })).toBe(t.parts.patchworkDeck);
    expect(blockAtEnd(["patchwork_deck"], { spin: 1, grind: 1 })).toBe(0);
  });

  it("On Guard gives a Grip at every turn's start and Block for each at its end, and under Loophole they close in two turns late", () => {
    const sight = fightOf(G, FX.wall, STARTER, { debt: paid("foresight") });
    const grip = lineIn(G, sight).grip;
    expect(lineIn(G, endTurn(G, sight, "ride").state).grip).toBe(grip + (DEBT_TUNING.blessings.foresight?.["grip"] ?? 0));
    const bare = fightOf(G, FX.wall, STARTER);
    const heard = (s: GameState): number => flat(endTurn(G, s, "ride").events as never).reduce((n, e) => n + (e.e === "block" && e.unit.unit === "player" && e.delta > 0 ? e.delta : 0), 0);
    expect(heard(sight) - heard(bare)).toBe(grip * (DEBT_TUNING.blessings.foresight?.["block"] ?? 0));
    const late = DEBT_TUNING.blessings.loophole?.["late"] ?? 0;
    const t = lineTuning(G);
    let s = fightOf(G, FX.wall, STARTER, { debt: paid("loophole") });
    const hits: number[] = [];
    for (let i = 0; i < late + 2; i++) {
      hits.push(closingHit(read(G, s), lineIn(G, s)));
      s = endTurn(G, s, "ride").state;
    }
    expect(hits).toEqual([...Array.from({ length: late }, () => 0), t.closing.first, t.closing.first * t.closing.times]);
  });
});

/** The Block the player was given in a step: the rises of her `block` events. */
function blockGiven(events: readonly EventBlock[]): number {
  return flat(events as unknown as LogEntry[]).reduce((n, e) => (e.e === "block" && e.unit.unit === "player" && e.delta > 0 ? n + e.delta : n), 0);
}
