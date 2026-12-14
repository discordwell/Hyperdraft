// Riding, the bail and Hold (unit line-ride; docs/yard/only-skating/mechanic/synthesis.md 2.2 to 2.4; promises 7 to 10,
// 21 and 30's Ridden half; Marble Bearings and Wire Pads). Every example is a function of the game it plays, so each
// deliberate break runs the same example on a planted copy of the line and expects it to fail.
//
// The fights are the fixture game's with four foes of this file's own, each with one move it makes every turn, so a hit
// taken is known before the turn: one that hits 7 (9 once the line has ridden a turn), one that hits 9, one that hits 3,
// and a wall that never hits. Their health is far past anything a test lands.

import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CaseDef, EncounterView, EnemyDef, EventBlock, Game, GameState, LogEntry, Mechanic, Op, TurnEnd } from "../../../packages/core/src/index.ts";
import { actionId, caseId, changeStacks, cloneState, enemyId, indexById, legalAction, observe, statusTableOf } from "../../../packages/core/src/index.ts";
import { STATUS } from "../content/keys.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { line } from "../mechanics/line/index.ts";
import { bail, closingFor, lineBeforeBlock, lineTurnStart } from "../mechanics/line/ride.ts";
import { lineTuning, LINE_TUNING } from "../mechanics/line/tuning.ts";
import type { DebtRun, Gift, LineState } from "../mechanics/types.ts";
import { LINE } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, flat, inHand, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
import { fixture, withLine } from "./helpers/fixture.ts";

// ---- the fights --------------------------------------------------------------------------------------------------------

const FX = { seven: "ride_fx_seven", nine: "ride_fx_nine", pair: "ride_fx_pair", wall: "ride_fx_wall", grab: "ride_fx_grab", loot: "ride_fx_loot", example: "ride_fx_example", cue: "ride_fx_cue" } as const;

function foe(key: string, name: string, effect: Op[]): EnemyDef {
  const move = { id: actionId("ride_fx_move"), name, effect, how: "fist" as const };
  return {
    id: enemyId(key),
    name,
    acts: [1],
    role: "regular",
    hp: 400,
    pattern: { actions: [move], opener: [], then: { kind: "cycle", order: [move.id] }, swaps: [] },
    triggers: [],
    mech: { [LINE]: { party: "knights" } },
  };
}

const hits = (n: number): Op[] => [{ op: "attack", amount: n, times: 1 }];
const FOES: readonly EnemyDef[] = [
  foe("ride_fx_hits7", "Seven", hits(7)),
  foe("ride_fx_hits9", "Nine", hits(9)),
  foe("ride_fx_hits3", "Three", hits(3)),
  foe("ride_fx_wall", "Wall", [{ op: "gainBlock", amount: 1, target: { sel: "self" } }]),
  foe("ride_fx_grabber", "Grabber", [{ op: "mech", id: LINE, ev: "grab", n: 1 }, ...hits(3)]),
  foe("ride_fx_looter", "Looter", [{ op: "attack", amount: 9, times: 1, flags: ["loot"] }]),
  foe("ride_fx_example", "Example", [{ op: "attack", amount: 7, times: 1, flags: ["example"] }]),
  foe("ride_fx_cue", "Cue", [{ op: "attack", amount: 3, times: 1, flags: ["cue"] }]),
];

/** A fight of the fixture's shape on this file's foes, won only by clearing the room, at a flip spot (no trick here is a flip). */
function fxCase(template: CaseDef, key: string, foes: readonly string[]): CaseDef {
  return { ...template, id: caseId(key), name: key, tier: "normal", enemies: foes.map((f) => ({ enemy: enemyId(f), cast: null, ownStep: null })), waves: [], beats: [], mech: { [LINE]: { spot: "stairs" } } };
}

/** The game with this file's foes and fights beside its own. */
function withFights(game: Game): Game {
  const template = Object.values(game.content.cases)[0]!;
  const cases = [fxCase(template, FX.seven, ["ride_fx_hits7"]), fxCase(template, FX.nine, ["ride_fx_hits9"]), fxCase(template, FX.pair, ["ride_fx_hits7", "ride_fx_hits3"]), fxCase(template, FX.wall, ["ride_fx_wall"]), fxCase(template, FX.grab, ["ride_fx_grabber"]), fxCase(template, FX.loot, ["ride_fx_looter"]), fxCase(template, FX.example, ["ride_fx_example"]), fxCase(template, FX.cue, ["ride_fx_cue"])];
  return { ...game, content: { ...game.content, enemies: { ...game.content.enemies, ...indexById(FOES) }, cases: { ...game.content.cases, ...indexById(cases) } } };
}

const GAME = withFights(fixture);

/** The game with its line swapped for a planted copy. */
const planted = (m: Mechanic<LineState>): Game => withLine(m as unknown as Mechanic, GAME);

const OLLIES = Array.from({ length: 10 }, () => "ollie");
const deckOf = (key: string): string[] => Array.from({ length: 10 }, () => key);
/** The run's debt state owing one debt with this gift, as a Rest would leave it. */
const owing = (gift: Gift) => (r: DebtRun): DebtRun => ({ ...r, owed: [{ id: r.nextId, gift, from: "rest" }], nextId: r.nextId + 1 });

// ---- reading a step ----------------------------------------------------------------------------------------------------

/** The hits on her in a step, each as it came before the line's step and Block. */
const hitsOnHer = (events: readonly EventBlock[]): number[] => flat(events as unknown as LogEntry[]).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
/** The line's events of one kind in a step. */
const lineEvs = (events: readonly EventBlock[], ev: string) => mechEvents(events).filter((e) => e.by === LINE && e.ev === ev);
const foeUids = (game: Game, s: GameState): number[] => read(game, s).enc.enemies.map((e) => e.uid as number);
/** Plays the first card of a kind in the hand. */
const playOne = (game: Game, s: GameState, key: string): GameState => play(game, s, inHand(game, s, key)[0]!).state;
const withBlock = (game: Game, s: GameState, n: number): GameState =>
  edit(game, s, (es) => {
    es.enc.player.block = n;
  });
/** Each foe's shown hit now, as the observation draws it (rule 47: as it would land if the turn ended now). */
function shownHits(game: Game, s: GameState): number[] {
  const view = observe(game, cloneState(s)).screen as EncounterView;
  return view.enemies.map((e) => (e.intent?.parts ?? []).reduce((n, p) => (p.part === "hit" ? n + p.perHit : n), 0));
}

// ---- the examples ------------------------------------------------------------------------------------------------------

/** Promise 7: a 540 ridden lands at 360 next turn, its tricks kept; with Air working, at 540. */
function riddenUnwinds(game: Game): void {
  for (const [debt, half] of [[undefined, 2], [owing("air"), 3]] as const) {
    let s = fightOf(game, FX.wall, deckOf("five_forty"), debt === undefined ? {} : { debt });
    s = playOne(game, s, "five_forty");
    const before = lineIn(game, s);
    expect(before.half).toBe(3);
    s = endTurn(game, s, "ride").state;
    const after = lineIn(game, s);
    expect(after.tricks).toEqual(before.tricks);
    expect(after.cameThrough).toBe(true);
    expect(after.half).toBe(half);
    const landed = endTurn(game, s, `land:${foeUids(game, s)[0]}`);
    expect(lineEvs(landed.events, "spun").map((e) => e.n)).toEqual([half]);
  }
}

/**
 * Promise 8: every hit on her is 2 more for each turn the line has ridden, and the hit taken is the hit the intent
 * showed. The intents a screen shows are the turn ended on the line's `none`, which for an open line is a ride, so as
 * she ends a turn with a line open each intent already counts the ride she is about to make.
 */
function closingIn(game: Game): void {
  expect(statusTableOf(game).find((d) => d.id === STATUS.closing)).toMatchObject({ behaviour: "hitBonus", ticks: "never" });
  const t = lineTuning(game);
  let s = fightOf(game, FX.pair, OLLIES);
  // With no line open, the intents are the foes' plain hits.
  expect(shownHits(game, s)).toEqual([7, 3]);
  const shown: number[][] = [];
  const taken: number[][] = [];
  for (let n = 0; n < 2; n++) {
    // Read under cover: uncovered, the first foe's hit would bail the line and the second's would show its plain number.
    s = withBlock(game, playOne(game, s, "ollie"), 99);
    shown.push(shownHits(game, s));
    const r = endTurn(game, s, "ride");
    taken.push(hitsOnHer(r.events));
    s = r.state;
  }
  const after = (ridden: number): number[] => [7 + closingFor(t, ridden), 3 + closingFor(t, ridden)];
  expect(shown).toEqual([after(1), after(2)]);
  expect(taken).toEqual(shown);
  // After two rides every foe stands 4 closer.
  expect(closingFor(LINE_TUNING, 2)).toBe(4);
  expect(read(game, s).enc.enemies.map((e) => (e.statuses as Record<string, number>)[STATUS.closing] ?? 0)).toEqual([4, 4]);
}

/** Promise 9: riding with 5 Block into a hit of 9 loses the line and 4 health; a line she landed takes a hit of 9 and loses nothing but health. */
function bailLosesTheLine(game: Game): void {
  let s = withBlock(game, playOne(game, fightOf(game, FX.seven, OLLIES), "ollie"), 5);
  const hp = s.run.hp;
  const rode = endTurn(game, s, "ride");
  expect(hitsOnHer(rode.events)).toEqual([9]);
  expect(hp - rode.state.run.hp).toBe(4);
  expect(lineEvs(rode.events, "bailed").map((e) => e.n)).toEqual([6]);
  const lost = lineIn(game, rode.state);
  expect(lost.tricks).toEqual([]);
  expect(lost.bails).toBe(1);
  expect(lost.ridden).toBe(0);

  const l = withBlock(game, playOne(game, fightOf(game, FX.nine, OLLIES), "ollie"), 5);
  const hp2 = l.run.hp;
  const landed = endTurn(game, l, `land:${foeUids(game, l)[0]}`);
  expect(hitsOnHer(landed.events)).toEqual([9]);
  expect(hp2 - landed.state.run.hp).toBe(4);
  expect(lineEvs(landed.events, "bailed")).toEqual([]);
  expect(lineIn(game, landed.state).bails).toBe(0);
}

/** Promise 10: a grab gives the line Hold; the same ride spends it, keeps the line, takes 4 health and shows one spent pip; with Grip 6 of the 9 pass; Hold ends with the line. */
function holdKeepsTheLine(game: Game): void {
  let s = playOne(game, fightOf(game, FX.seven, deckOf("tail_grab")), "tail_grab");
  expect(lineIn(game, s).hold).toBe(1);
  s = withBlock(game, s, 5);
  const hp = s.run.hp;
  const rode = endTurn(game, s, "ride");
  expect(hitsOnHer(rode.events)).toEqual([9]);
  expect(hp - rode.state.run.hp).toBe(4);
  expect(lineEvs(rode.events, "held").map((e) => e.n)).toEqual([0]);
  expect(lineEvs(rode.events, "bailed")).toEqual([]);
  const kept = lineIn(game, rode.state);
  expect(kept.tricks.map((x) => x.key)).toEqual(["tail_grab"]);
  expect([kept.hold, kept.held, kept.bails]).toEqual([0, 1, 0]);

  // Grip: the new line's Hold is Grip's, and the hit that spends it is a third less.
  let g = fightOf(game, FX.seven, OLLIES, { debt: owing("grip") });
  expect(lineIn(game, g).hold).toBe(DEBT_TUNING.sizes.small.grip.hold);
  g = withBlock(game, playOne(game, g, "ollie"), 5);
  const hpg = g.run.hp;
  const gripped = endTurn(game, g, "ride");
  expect(hitsOnHer(gripped.events)).toEqual([9]);
  expect(hpg - gripped.state.run.hp).toBe(1);
  expect(lineIn(game, gripped.state).held).toBe(1);

  // Hold ends with the line: a line landed with its Hold unspent leaves none to the next.
  let h = playOne(game, fightOf(game, FX.wall, deckOf("tail_grab")), "tail_grab");
  h = endTurn(game, h, `land:${foeUids(game, h)[0]}`).state;
  const next = lineIn(game, h);
  expect([next.tricks.length, next.hold, next.held]).toEqual([0, 0, 0]);
}

/** Promise 30, the Ridden half: Ridden is the one thing the line raises a hit by, and a landing takes it off. */
function riddenOnly(game: Game): void {
  let s = fightOf(game, FX.seven, OLLIES);
  const taken: number[] = [];
  for (const end of ["ride", "ride", "land"]) {
    s = withBlock(game, playOne(game, s, "ollie"), 99);
    const r = endTurn(game, s, end === "land" ? `land:${foeUids(game, s)[0]}` : end);
    taken.push(...hitsOnHer(r.events));
    s = r.state;
  }
  const t = lineTuning(game);
  expect(taken).toEqual([7 + closingFor(t, 1), 7 + closingFor(t, 2), 7]);
  expect(read(game, s).enc.enemies.map((e) => (e.statuses as Record<string, number>)[STATUS.closing] ?? 0)).toEqual([0]);
}

/** Promise 21: no status counts down a number of turns, and no rule of either module reads the turn's number. */
function nothingCountsDown(game: Game): void {
  const table = statusTableOf(game);
  for (const d of table) expect(["never", "sideEnd"], `${d.id} ticks ${d.ticks}`).toContain(d.ticks);
  // A status that drops at the side's end is put on one stack at a time, so it lasts the turn and no number of turns.
  const sideEnd = new Set(table.filter((d) => d.ticks === "sideEnd").map((d) => d.id as string));
  const stacks: { readonly status: string; readonly stacks: unknown }[] = [];
  const walk = (x: unknown): void => {
    if (Array.isArray(x)) x.forEach(walk);
    else if (x !== null && typeof x === "object") {
      const o = x as Record<string, unknown>;
      if (o["op"] === "applyStatus" && sideEnd.has(o["status"] as string)) stacks.push({ status: o["status"] as string, stacks: o["stacks"] });
      Object.values(o).forEach(walk);
    }
  };
  walk([Object.values(game.content.cards), Object.values(game.content.enemies)]);
  for (const x of stacks) expect(x.stacks, `${x.status}`).toBe(1);
  // No number of either module's tuning is a count of turns, and no module file reads the encounter's turn.
  for (const k of [...Object.keys(lineTuning(game)), ...Object.keys(DEBT_TUNING)]) expect(k).not.toMatch(/turns?$/i);
  const dir = new URL("../mechanics/", import.meta.url);
  const files = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".ts"));
  expect(files.length).toBeGreaterThan(10);
  for (const f of files) expect(readFileSync(new URL(f, dir), "utf8"), f).not.toMatch(/\benc\??\.turn\b/);
}

/** Marble Bearings: the first bail of a fight does not happen; the second does. */
function marbleSavesOne(game: Game): void {
  let s = withBlock(game, playOne(game, fightOf(game, FX.seven, OLLIES, { parts: ["marble_bearings"] }), "ollie"), 5);
  const first = endTurn(game, s, "ride");
  expect(lineEvs(first.events, "bailed")).toEqual([]);
  // The save is said, so the screen and the text game can tell it.
  expect(lineEvs(first.events, "saved").map((e) => e.n)).toEqual([6]);
  const saved = lineIn(game, first.state);
  expect([saved.tricks.length, saved.bails, saved.marbleSpent]).toEqual([1, 0, true]);
  s = withBlock(game, playOne(game, first.state, "ollie"), 5);
  const second = endTurn(game, s, "ride");
  expect(lineEvs(second.events, "bailed").map((e) => e.n)).toEqual([12]);
  expect(lineIn(game, second.state).bails).toBe(1);
}

/** Wire Pads: a bail keeps a third of the line's count, as one plain trick that starts a new line. */
function wirePadsKeepsAThird(game: Game): void {
  let s = fightOf(game, FX.seven, OLLIES, { parts: ["wire_pads"] });
  for (let i = 0; i < 3; i++) s = playOne(game, s, "ollie");
  const r = endTurn(game, s, "ride");
  const kept = Math.floor(18 * LINE_TUNING.parts.wirePadsKeeps + 1e-9);
  expect(kept).toBe(6);
  expect(lineEvs(r.events, "bailed").map((e) => e.n)).toEqual([18 - kept]);
  const l = lineIn(game, r.state);
  expect(l.tricks.map((x) => [x.kind, x.adds])).toEqual([[null, kept]]);
  expect([l.bails, l.ridden, l.half, l.cameThrough]).toEqual([1, 0, 0, false]);
  // The screen offers the kept third as a landing of its own number.
  expect(observe(game, cloneState(r.state)).endTurnNames?.[`endTurn:land:${foeUids(game, r.state)[0]}`]).toMatch(new RegExp(`for ${kept}$`));
}

/** A grab put on her in their turn holds through her next turn, though she landed on the grabber the turn before. */
function grabHolds(game: Game): void {
  let s = fightOf(game, FX.grab, OLLIES);
  for (let turn = 0; turn < 2; turn++) {
    const grabber = foeUids(game, s)[0]!;
    s = endTurn(game, playOne(game, s, "ollie"), `land:${grabber}`).state;
    expect(lineIn(game, s).grabbedBy).toBe(grabber);
    s = playOne(game, s, "ollie");
    expect(legalAction(game, s, "endTurn:ride")).toBeNull();
  }
}

/** A hit flagged loot takes the coin of what passes her Block, read after the line's step: a landed line's whole hit, a held line's hit less Grip's third. */
function lootAfterTheStep(game: Game): void {
  const landed = withBlock(game, playOne(game, fightOf(game, FX.loot, OLLIES), "ollie"), 5);
  const gold = landed.run.gold;
  expect(gold - endTurn(game, landed, `land:${foeUids(game, landed)[0]}`).state.run.gold).toBe(4);
  const held = withBlock(game, playOne(game, fightOf(game, FX.loot, OLLIES, { debt: owing("grip") }), "ollie"), 5);
  const r = endTurn(game, held, "ride");
  expect(lineEvs(r.events, "held").length).toBe(1);
  const hit = 9 + closingFor(lineTuning(game), 1);
  expect(hitsOnHer(r.events)).toEqual([hit]);
  expect(held.run.gold - r.state.run.gold).toBe(hit - Math.floor(hit / 3) - 5);
}

/** A bail on a hit flagged example costs the tuning's `exampleCost` more health; the same hit held costs nothing more. */
function exampleCostsMore(game: Game): void {
  const t = lineTuning(game);
  const s = withBlock(game, playOne(game, fightOf(game, FX.example, OLLIES), "ollie"), 5);
  const bailed = endTurn(game, s, "ride");
  expect(lineEvs(bailed.events, "bailed").length).toBe(1);
  expect(s.run.hp - bailed.state.run.hp).toBe(7 + closingFor(t, 1) - 5 + t.exampleCost);
  const h = withBlock(game, playOne(game, fightOf(game, FX.example, deckOf("tail_grab")), "tail_grab"), 5);
  const held = endTurn(game, h, "ride");
  expect(lineEvs(held.events, "bailed")).toEqual([]);
  expect(h.run.hp - held.state.run.hp).toBe(7 + closingFor(t, 1) - 5);
}

/** A hit flagged cue bails a riding line through any Block, and a Hold saves it. */
function cueBailsThroughBlock(game: Game): void {
  const s = withBlock(game, playOne(game, fightOf(game, FX.cue, OLLIES), "ollie"), 99);
  const bailed = endTurn(game, s, "ride");
  expect(lineEvs(bailed.events, "bailed").length).toBe(1);
  expect(bailed.state.run.hp).toBe(s.run.hp);
  const h = withBlock(game, playOne(game, fightOf(game, FX.cue, deckOf("tail_grab")), "tail_grab"), 99);
  const held = endTurn(game, h, "ride");
  expect(lineEvs(held.events, "held").length).toBe(1);
  expect(lineIn(game, held.state).tricks.length).toBe(1);
}

// ---- the planted lines -------------------------------------------------------------------------------------------------

/** A line whose step before Block bails any line a hit gets through, ridden or not. */
const bailsALandedLine: Mechanic<LineState> = {
  ...line,
  beforeBlock: (es, s, hit) => {
    if (s.ridden === 0 && hit.amount > es.enc.player.block) {
      bail(es, s);
      return { pass: hit.amount, block: true };
    }
    return lineBeforeBlock(es, s, hit);
  },
};

/** A line whose landing leaves its Hold to the next line. */
const keepsHold: Mechanic<LineState> = {
  ...line,
  hooks: {
    ...line.hooks,
    turnEnd: (es, s, end: TurnEnd) => {
      const hold = s.hold;
      line.hooks.turnEnd!(es, s, end);
      if (end.payload.startsWith("land:")) s.hold = hold;
    },
  },
};

/** A line whose spin keeps every half turn through a ride. */
const neverUnwinds: Mechanic<LineState> = {
  ...line,
  hooks: {
    ...line.hooks,
    turnStart: (es, s) => {
      const half = s.half;
      lineTurnStart(es, s);
      s.half = half;
    },
  },
};

/** A line whose ride raises Ridden but puts no closing in on the foes. */
const noClosing: Mechanic<LineState> = {
  ...line,
  hooks: {
    ...line.hooks,
    turnEnd: (es, s, end: TurnEnd) => {
      line.hooks.turnEnd!(es, s, end);
      for (const e of es.enc.enemies) {
        const now = (e.statuses as Record<string, number>)[STATUS.closing] ?? 0;
        if (now > 0) changeStacks(es, { unit: "enemy", uid: e.uid }, STATUS.closing, -now);
      }
    },
  },
};

/** A line whose turn start frees a grab by last turn's landings, as foes.ts did before the landing freed it itself. */
const staleLandings: Mechanic<LineState> = {
  ...line,
  hooks: {
    ...line.hooks,
    turnStart: (es, s) => {
      if (s.grabbedBy !== null && s.landedOn.includes(s.grabbedBy)) s.grabbedBy = null;
      lineTurnStart(es, s);
    },
  },
};

// ---- the tests ---------------------------------------------------------------------------------------------------------

describe("riding, the bail and Hold", () => {
  it("promise 7: a riding line keeps its tricks and its spin unwinds a half turn each time it comes through (Air keeps it)", () => riddenUnwinds(GAME));
  it("promise 8: while the line rides every hit is 2 more for each turn it has ridden, and the intent shows that number", () => closingIn(GAME));
  it("promise 9: a hit bigger than her Block left bails a riding line and lands as any hit; a landed line is never at risk", () => bailLosesTheLine(GAME));
  it("promise 10: a grab gives the line Hold, a hit that would bail spends one instead, and Hold ends with the line", () => holdKeepsTheLine(GAME));
  it("promise 21: no status lasts a number of turns and no rule reads the turn's number", () => nothingCountsDown(GAME));
  it("promise 30: Ridden is the only thing the line raises a hit by, and a landing takes it off", () => riddenOnly(GAME));
  it("Marble Bearings: the first bail of a fight does not happen, the second does", () => marbleSavesOne(GAME));
  it("Wire Pads: a bail keeps a third of the line", () => wirePadsKeepsAThird(GAME));
  it("a grab put on her in their turn holds her next turn, though she landed on the grabber the turn before", () => grabHolds(GAME));
  it("a loot hit takes the coin of what passes her Block after the line's step", () => lootAfterTheStep(GAME));
  it("a bail on a hit flagged example costs more health; the same hit held does not", () => exampleCostsMore(GAME));
  it("a hit flagged cue bails a riding line through any Block, and a Hold saves it", () => cueBailsThroughBlock(GAME));
});

describe("the breaks", () => {
  it("break: a bail on a landed line, caught by promise 9", () => expect(() => bailLosesTheLine(planted(bailsALandedLine))).toThrow(/expected /));
  it("break: Hold kept past the line's end, caught by promise 10", () => expect(() => holdKeepsTheLine(planted(keepsHold))).toThrow(/expected /));
  it("break: a ride that does not unwind, caught by promise 7", () => expect(() => riddenUnwinds(planted(neverUnwinds))).toThrow(/expected /));
  it("break: closing in missing from the intent, caught by promise 8", () => expect(() => closingIn(planted(noClosing))).toThrow(/expected /));
  it("break: a turn start that frees a grab by last turn's landing, caught by the grab example", () => expect(() => grabHolds(planted(staleLandings))).toThrow(/expected /));
});
