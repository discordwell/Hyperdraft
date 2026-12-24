// The course's value: its fight state in Wren's health at a search's leaf (the contract's `value`, X4b;
// docs/yard/delve/mechanic/synthesis.md 6.1), sized from the rules and checked by behaviour, never by a win rate. The
// unit that owns mechanics/course/value.ts owns these examples: round 3's mend and round 4's term (16.1 item 5; LN64),
// and from T4 round 4 the leaf's terms for the three roads and the wave, each on a position (16.0 item 8; LN89, LN90,
// LN92 (5)), with what stands beside the course. A break is a leaf planted with one term off (a `Leaf`) or one line
// changed (a planted copy of value.ts).

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, EnemyDef, Game, GameState } from "../../../packages/core/src/index.ts";
import { caseId, cloneState, endTurnThroughEnemyTurn, enemyId, enemyMaxHp, legalAction, mechValue, observe, step } from "../../../packages/core/src/index.ts";
import { EVAL_WEIGHTS, encounterState, evaluate, makeBot, publicModel, simOf } from "../../../packages/sim/src/index.ts";
import { fightId } from "../content/fights.ts";
import { game as pack } from "../content/index.ts";
import { course } from "../mechanics/course/index.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../mechanics/course/kinds.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { sizeAt } from "../mechanics/course/tiers.ts";
import type { Leaf } from "../mechanics/course/value.ts";
import { LEAF, courseValue, orePrice } from "../mechanics/course/value.ts";
import type { CourseState } from "../mechanics/types.ts";
import { alone } from "./helpers/alone.ts";
import type { Entry } from "./helpers/course-fixture.ts";
import { courseEvents, courseIn, deckOf, edit, fightOf, fixture, inHand, raise, read, withCourse, withTuning, work } from "./helpers/course-fixture.ts";
import { plantedCopy } from "./helpers/planted.ts";

const BRACES: readonly Entry[] = ["brace", "brace", "brace", "brace", "brace"];

describe("the course's value: its state in HP at a search's leaf", () => {
  const value = (s: GameState, game: Game = fixture) => courseValue(read(s, game), courseIn(s, game));

  it("it reads and writes nothing, and is a finite number", () => {
    const s = edit(fightOf("pack", ["lode", ...BRACES]), (es, c) => raise(es, c, deckOf(fightOf("pack", ["lode", ...BRACES]), "lode")[0]!, 0, { n: 2 }));
    const before = JSON.stringify(s);
    const v = value(s);
    expect(Number.isFinite(v)).toBe(true);
    expect(JSON.stringify(s)).toBe(before);
  });

  it("an ore dug is worth what the forge turns it into; under \"whole\" a seam dug in part is worth less", () => {
    const s = fightOf("tor", BRACES);
    const dug = edit(s, (_es, c) => void ((c.dug = 2), (c.seam.ore = 2)));
    const price = orePrice(fixture, s.run, "fell");
    expect(price).toBeGreaterThan(0);
    expect(value(dug) - value(s)).toBeCloseTo(2 * price, 9);
    const whole = withTuning({ seamPays: "whole" });
    expect(value(dug, whole)).toBeLessThan(value(dug));
  });

  // Struck Lode grows by one a Work (round 5: Temper and the Fold grow by nothing, so the growing spikes are Struck Lode
  // and Light the Room).
  it("what stands is worth what it yields past the leaf: a growing spike more in a long fight; nothing once the fight is won", () => {
    const up = (key: string) => {
      const s = fightOf(key, ["lode", ...BRACES]);
      return edit(s, (es, c) => raise(es, c, deckOf(s, "lode")[0]!, 0, { n: 1 }));
    };
    expect(value(up("tor"))).toBeGreaterThan(value(up("wolf")));
    const won = edit(up("tor"), (es) => void ((es.enc.outcome = "victory"), (es.enc.enemies = [])));
    expect(value(won)).toBe(0);
  });

  it("a block held costs a card's hit: against two wolves a slate Hone is priced below nothing, a slate wall above it", () => {
    const at = (k: KindKey) => {
      const s = fightOf("pack", [k, ...BRACES]);
      return value(edit(s, (es, c) => raise(es, c, deckOf(s, k)[0]!, 0, { health: 10 })));
    };
    expect(at("hone")).toBeLessThan(0);
    expect(at("wall")).toBeGreaterThan(0);
  });

  // Regression (T4 r2 verifier, breaks V6 to V9): the terms of the value no example held.
  it("an ore dug in the Noon Hall is worth the Hall's price, not the Fell's", () => {
    const s = fightOf("halltor", BRACES);
    const dug = edit(s, (_es, c) => void ((c.dug = 2), (c.seam.ore -= 2)));
    expect(orePrice(fixture, s.run, "hall")).not.toBeCloseTo(orePrice(fixture, s.run, "fell"), 3);
    expect(value(dug) - value(s)).toBeCloseTo(2 * orePrice(fixture, s.run, "hall"), 9);
  });

  it("an ore is worth less in a deck that draws its raised card less often", () => {
    const small = fightOf("tor", Array.from({ length: 10 }, () => "pick" as const)).run;
    const big = fightOf("tor", Array.from({ length: 20 }, () => "pick" as const)).run;
    expect(orePrice(fixture, big, "fell")).toBeLessThan(orePrice(fixture, small, "fell"));
  });

  // 2026-12-24: the meadow's dark hides a move and nothing more, so a light there no longer pays for a block by itself.
  it("on the Fell a standing Lampstone is worth the move it shows, of a wolf in the dark and not of the one in front, and less than the block it holds", () => {
    const at = (key: string, lit = false) => {
      const s = edit(fightOf(key, ["lamp", ...BRACES]), (_es, c) => void (lit && Object.assign(c, { litAlways: true })));
      return value(edit(s, (es, c) => raise(es, c, deckOf(s, "lamp")[0]!, 0))) - value(s);
    };
    // Where every foe is lit already it shows nothing.
    expect(at("pack")).toBeGreaterThan(at("pack", true));
    expect(at("wolf")).toBeCloseTo(at("wolf", true), 9);
    expect(at("pack")).toBeLessThan(0);
  });

  it("what stands is priced over six Works at most: a spike against the Great Tor is worth the same at ten times its health", () => {
    const s = fightOf("tor", ["lode", ...BRACES]);
    const up = edit(s, (es, c) => raise(es, c, deckOf(s, "lode")[0]!, 0, { n: 1 }));
    const tougher = edit(up, (es) => void (es.enc.enemies[0]!.hp *= 10));
    expect(value(tougher)).toBeCloseTo(value(up), 9);
  });

  /** The ore the searching player digs in a fixture fight with a starter-like deck, on a run seed. */
  function oreDug(game: Game, key: string, runSeed: number): number {
    const player = makeBot(game, { bot: "t2" });
    player.reset();
    let s = fightOf(key, ["pick", "pick", "mattock", "chisel", "swing", "grain", "brace", "brace", "wall", "lamp"], { game, seed: runSeed });
    let dug = 0;
    for (let i = 0; s.screen.screen === "encounter"; i++) {
      if (i > 300) throw new Error(`${key}: no end`);
      const l = legalAction(game, s, player.decide(observe(game, s), publicModel(game, s)).key);
      if (l === null) throw new Error("the player chose an action that is not legal");
      const r = step(game, s, l.action, { events: true });
      if (!r.ok) throw new Error("a legal action was refused");
      for (const e of courseEvents(r.events)) if (e.startsWith("dug:")) dug += Number(e.slice(4));
      s = r.state;
    }
    return dug;
  }

  // Regression (T4 r2, LN26): the course gave no value at the leaf, so the searching player dug only where a dig was the
  // turn's best play for what it did that turn, and every fork that reads digs read a player that rarely dug.
  it("the searching player digs the seam in every Fell fight once the leaf reads the course's value, and never without it", () => {
    const { value: _priced, ...unpriced } = course;
    const blind = withCourse(unpriced);
    const fights = ["wolf", "pack", "stone"].flatMap((key) => [1, 2].map((runSeed) => ({ key, runSeed })));
    expect(fights.map((f) => oreDug(fixture, f.key, f.runSeed) > 0)).toEqual(fights.map(() => true));
    expect(fights.map((f) => oreDug(blind, f.key, f.runSeed))).toEqual(fights.map(() => 0));
  });
});

// ---- positions, leaves and the player --------------------------------------------------------------------------------

/** The game with the course's value at a planted leaf: a break's copy. The noise, where the game has it, stays. */
const leafed = (leaf: Leaf, game: Game): Game =>
  withCourse({ ...course, value: (es, s) => courseValue(es, s as unknown as CourseState, 1, leaf) }, game, game.rules.mechanics.risk);

const VALUE_TS = new URL("../mechanics/course/value.ts", import.meta.url);

type ValueFn = typeof courseValue;

/** A planted copy of value.ts (helpers/planted.ts): its `courseValue`. */
async function plantedValue(...edits: readonly (readonly [find: string, replace: string])[]): Promise<ValueFn> {
  return (await plantedCopy<{ readonly courseValue: ValueFn }>(VALUE_TS, ...edits)).courseValue;
}

/** The game with a planted copy of value.ts as the course's value: a break's copy. */
async function plantedLeaf(game: Game, ...edits: readonly (readonly [find: string, replace: string])[]): Promise<Game> {
  const v = await plantedValue(...edits);
  return withCourse({ ...course, value: (es, s) => v(es, s as unknown as CourseState) }, game, game.rules.mechanics.risk);
}

/** The leaf as round 2 built it, with every term: no cap on what stands. */
const NO_CAP: Leaf = { ...LEAF, standCap: Infinity };

/** The searching player's row on a position: its payload. */
function chosen(game: Game, s: GameState): string {
  const player = makeBot(game, { bot: "t2" });
  player.reset();
  return player.decide(observe(game, s), publicModel(game, s)).key.replace(/^endTurn:/, "");
}

/** The searching player's row on a position, as the kinds it lays, left to right. */
function laid(game: Game, s: GameState): string[] {
  return chosen(game, s).split(",").filter((p) => p !== "").map((p) => s.run.deck[Number(p.split("@")[0]) as CardUid]!.card.replace(/^delve_/, ""));
}

/** A thing set standing for a position: its kind, a wall's health, a spike's number, or beside the course (a Lampstone, a Temper). */
type Stand = { readonly k: KindKey; readonly health?: number; readonly n?: number; readonly beside?: boolean };

/**
 * Sets `stands` on the course in order from block 0 (one beside the course holds no block), as the Work leaves them:
 * each card leaves its pile for the exhausted pile. The hand becomes `hand` and every other card goes to `rest`. A kind
 * is taken from the deck in uid order, so a deck lists first the copies a position stands or holds.
 */
function position(s: GameState, game: Game, stands: readonly Stand[], hand: readonly KindKey[], rest: "discard" | "unseen"): GameState {
  return edit(
    s,
    (es, c) => {
      const all = (Object.keys(s.run.deck).map(Number) as CardUid[]).sort((a, b) => a - b);
      const used = new Set<CardUid>();
      const take = (k: KindKey): CardUid => {
        const u = all.find((x) => s.run.deck[x]!.card === kindId(k) && !used.has(x));
        if (u === undefined) throw new Error(`no ${k} left in the deck`);
        used.add(u);
        return u;
      };
      const p = es.enc.piles;
      p.hand = [];
      p.window = [];
      p.unseen = [];
      p.discard = [];
      p.exhausted = [];
      c.built = [];
      let at = 0;
      for (const x of stands) {
        const u = take(x.k);
        p.exhausted.push(u);
        const inst = s.run.deck[u]!;
        c.built.push({ uid: u, card: inst.card, tier: inst.tier, at: x.beside === true ? -1 : at++, width: x.beside === true ? 0 : 1, health: x.health ?? 0, flat: false, n: x.n ?? 0 });
      }
      c.built.sort((a, b) => a.at - b.at);
      for (const k of hand) p.hand.push({ uid: take(k), paired: false });
      for (const u of all) if (!used.has(u)) p[rest].push(u);
    },
    game,
  );
}

/** The fixture's Great Tor (999 health, so six Works are left) on a deck, with things standing and a hand; `tor` its health. */
function atTheTor(deck: readonly Entry[], stands: readonly Stand[], hand: readonly KindKey[], tor: number | null = null, game: Game = fixture): GameState {
  const s = position(fightOf("tor", deck, { game }), game, stands, hand, "unseen");
  return tor === null ? s : edit(s, (es) => void (es.enc.enemies[0]!.hp = tor), game);
}

/** Three drystone walls standing on the Great Tor's first three blocks, so a row has one block free. */
const THREE_WALLS: readonly Stand[] = [{ k: "wall", health: 10 }, { k: "wall", health: 10 }, { k: "wall", health: 10 }];

/** A fight of the pack on Hard, its deck at one tier with Hard's Rubble, as the run would open it. */
function packFight(n: number, deck: readonly Entry[], tier: number, hp = 70, seed = 1000017): GameState {
  const cards = [...deck.map((e): readonly [KindKey, number] => (typeof e === "string" ? [e, tier] : e)).map(([k, own]) => ({ card: kindId(k), upgraded: own > 0, tier: own })), { card: pack.content.hardJunk, upgraded: false, tier: 0 }];
  // The positions were taken before Hard brought in one more (2026-12-23, content/second.ts).
  return alone(cloneState(encounterState(pack, { caseId: fightId(n), difficulty: "hard", soured: false, deck: cards, relics: [], flags: [], hp }, seed)));
}

// ---- round 3's mend (synthesis 6.1, 16.1 item 5, 16.3; LN64) ---------------------------------------------------------

/**
 * The starter these positions were taken on (T5 r2 to T5 r8): its Cairn, Drive Home, Swing Through and Read the Grain
 * are in the traces' hands. LN109 made the starter plain hits and guards; the traces keep the deck they were read on.
 */
const TRACE_STARTER: readonly KindKey[] = ["pick", "pick", "mattock", "chisel", "swing", "grain", "cairn", "drive", "wall", "lamp"];

/**
 * The balance read's stall (yard/notes/delve-balance/solved.md finding 9; synthesis 16.3): Hard, run seed 1000024, the
 * Drystone Wall forged first, the Menders' Yard, Work 21. Behind a roots-metal wall that holds, with Drive Home at
 * lake-iron, Read the Grain, a Chisel and Swing Through in hand and four blocks free, the player laid nothing for 60
 * Works. On this pack that seed's run, played as the read played it, ends at fight 17 (T4 round 3), so the state is
 * built by hand: the wall and the Cairn standing, those four cards in hand, the rest of the deck (the starter and Hard's
 * Rubble) in the discard pile, and the foes worn to where the fight has fewer than six Works left, which is where the
 * leaf as built began to value a hit below no hit (the Mender at 150, each of the King's folk at 60).
 */
/**
 * The game as the read was taken on it, at the trace's fight: A4 (2026-12-18) raised the Old Country's Mender's Hammer
 * (19 to 22) and the King's Miner's Strike and Two Blows (14 to 17, 8 to 10) by about a fifth, and the trace is a
 * position the read recorded, so it is played at the hits it had, and with the Mender in front, where he stood until the
 * foes' round (2026-12-22).
 */
function asRead(game: Game): Game {
  const amounts: Readonly<Record<string, Readonly<Record<string, number>>>> = { delve_tender: { Hammer: 19 }, delve_household: { Strike: 14, "Two Blows": 8 } };
  // 2026-12-22: and without what a foe has gained on Hard since (content/hard.ts).
  const enemies = Object.fromEntries(Object.values(game.content.enemies).map(({ hardBaseHp: _, ...e }) => [e.id, { ...e, pattern: { ...e.pattern, actions: e.pattern.actions.map(({ hardEffect: _h, ...a }) => a) } }])) as unknown as Record<string, EnemyDef>;
  for (const [id, byMove] of Object.entries(amounts)) {
    const e = enemies[id]!;
    const actions = e.pattern.actions.map((a) => (byMove[a.name] === undefined ? a : { ...a, effect: a.effect.map((op) => (op.op === "attack" ? { ...op, amount: byMove[a.name]! } : op)) }));
    enemies[id] = { ...e, pattern: { ...e.pattern, actions: actions as unknown as typeof e.pattern.actions } };
  }
  const { hardWaves: _w, ...yard } = game.content.cases[fightId(18)]!;
  const front = yard.enemies.filter((e) => e.enemy === "delve_tender");
  const cases = { ...game.content.cases, [yard.id]: { ...yard, enemies: [...front, ...yard.enemies.filter((e) => !front.includes(e))] } };
  return { ...game, content: { ...game.content, cases, enemies: enemies as Game["content"]["enemies"] } };
}

/** The pack at the trace, as the read had it. */
const READ = asRead(pack);

function theReadsTrace(game: Game = READ): GameState {
  const tiers: Partial<Record<KindKey, number>> = { wall: 4, drive: 3 };
  const deck = [...TRACE_STARTER.map((k) => ({ card: kindId(k), upgraded: true, tier: tiers[k] ?? 1 })), { card: game.content.hardJunk, upgraded: false, tier: 0 }];
  const s = cloneState(encounterState(game, { caseId: fightId(18), difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 }, 1000024));
  const wall = sizeAt(courseTuning(game), KINDS.wall.course.wall.health, 4);
  // No foe had a rule of its own then: the Mender has got nobody up (2026-12-22).
  return edit(position(s, game, [{ k: "wall", health: wall }, { k: "cairn" }], ["drive", "grain", "chisel", "swing"], "discard"), (_es, c) => void (c.foes = {}), game);
}

/** Worn foes for the trace: the Mender, then each of the King's folk. */
function worn(s: GameState, game: Game): GameState {
  return edit(s, (es) => es.enc.enemies.forEach((e, i) => void (e.hp = i === 0 ? 150 : 60)), game);
}

/** The foes' health and block, summed, after a row is worked on the position (no foe's move sampled). */
function foesAfter(game: Game, s: GameState, payload: string): number {
  const leaf = simOf(game, s);
  endTurnThroughEnemyTurn(leaf, payload);
  return leaf.enc.enemies.reduce((a, e) => a + e.hp + e.block, 0);
}

/** The search's leaf of a row on the position: the row worked and the foes' turn played, on the real state. */
function leafOf(game: Game, s: GameState, payload: string): number {
  const leaf = simOf(game, s);
  endTurnThroughEnemyTurn(leaf, payload);
  return evaluate(leaf, EVAL_WEIGHTS);
}

/**
 * The example for the mend at the trace (16.3), a function of the game's leaf: every row of the trace's hand laid from
 * the first free block, against the same row with one more hit (the Chisel or Drive Home) on the block after it. Returns
 * each pair whose leaf falls. Neither card digs, so the extra card is a hit and nothing else.
 */
function rowsThatFallWithAHit(game: Game): string[] {
  const s = worn(theReadsTrace(game), game);
  const es = read(s, game);
  const hand = es.enc.piles.hand.map((h) => ({ uid: h.uid, k: s.run.deck[h.uid]!.card.replace(/^delve_/, "") }));
  const first = courseIn(s, game).built.length;
  const rows: (typeof hand)[] = [[]];
  for (let i = 0; i < rows.length; i++) for (const h of hand) if (rows[i]!.length < 3 && !rows[i]!.includes(h)) rows.push([...rows[i]!, h]);
  const payload = (row: typeof hand) => row.map((h, j) => `${h.uid}@${first + j}`).join(",");
  const bad: string[] = [];
  for (const row of rows) {
    const before = leafOf(game, s, payload(row));
    for (const hit of hand.filter((h) => (h.k === "chisel" || h.k === "drive") && !row.includes(h))) {
      const after = leafOf(game, s, payload([...row, hit]));
      if (after < before - 1e-9) bad.push(`[${row.map((h) => h.k).join(" ")}] ${before.toFixed(1)}, then ${hit.k}: ${after.toFixed(1)}`);
    }
  }
  return bad;
}

/** The things standing on the grid's positions: a wall, walls with a Cairn, each spike, a Lampstone beside the course. */
const GRID: readonly (readonly Stand[])[] = [
  [{ k: "wall", health: 30 }],
  [{ k: "wall", health: 30 }, { k: "cairn" }],
  [{ k: "wall", health: 30 }, { k: "wall", health: 10 }, { k: "cairn" }],
  [{ k: "temper", n: 12 }],
  [{ k: "fold", n: 12, health: 20 }],
  [{ k: "lode", n: 12 }],
  [{ k: "lightroom", n: 12 }],
  [{ k: "hone" }, { k: "cairn" }, { k: "wall", health: 30 }, { k: "lamp", beside: true }],
];

/**
 * The example for the mend across the pack, a function of the value: each of the twenty fights on Hard, each set of
 * GRID standing (a deck of the starter and one of each spike, a Hone and a second wall, at bluesilver), the foes at a
 * tenth, two fifths, seven tenths and all of their health; each foe struck for 1, 5, 12 and 30 where it still stands.
 * Returns each case where the course's value falls by more than the leaf gains for the hit (its price of a foe's health).
 */
function hitsTheValuePaysLessFor(value: (es: EncSim, c: CourseState) => number): string[] {
  const extra: KindKey[] = ["wall", "hone", "temper", "fold", "lode", "lightroom"];
  const deck = [...TRACE_STARTER, ...extra].map((k) => ({ card: kindId(k), upgraded: true, tier: 2 }));
  const bad: string[] = [];
  for (let n = 1; n <= 20; n++) {
    const s = cloneState(encounterState(pack, { caseId: fightId(n), difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 }, n));
    for (const stands of GRID) {
      const placed = position(s, pack, stands, [], "unseen");
      const es = read(placed, pack);
      const c = courseIn(placed, pack);
      const full = es.enc.enemies.map((e) => e.hp);
      for (const share of [0.1, 0.4, 0.7, 1]) {
        es.enc.enemies.forEach((e, i) => void (e.hp = Math.max(1, Math.round(full[i]! * share))));
        const v0 = value(es, c);
        for (const e of es.enc.enemies) {
          for (const d of [1, 5, 12, 30]) {
            if (d >= e.hp) continue;
            e.hp -= d;
            const v1 = value(es, c);
            e.hp += d;
            if (v0 - v1 > EVAL_WEIGHTS.enemyHp * d + 1e-9) bad.push(`fight ${n}, ${stands.map((x) => x.k).join(" ")}, foes at ${share}, ${e.enemy} hit for ${d}: ${v0.toFixed(1)} to ${v1.toFixed(1)}`);
          }
        }
      }
    }
  }
  return bad;
}

describe("the leaf's mend: a row that hits harder is never worth less (round 3; the balance read's finding 9)", () => {
  it("on the read's trace, behind a wall that holds, the searching player lays a row that hits", () => {
    const s = worn(theReadsTrace(), READ);
    const row = chosen(READ, s);
    expect(row).not.toBe("");
    expect(foesAfter(READ, s, row)).toBeLessThan(foesAfter(READ, s, ""));
  });

  it("on the read's trace the leaf's value of a row never falls when one hit is added to it", () => {
    expect(rowsThatFallWithAHit(READ)).toEqual([]);
  });

  it("across the pack's twenty fights, a hit never lowers the course's value by more than the leaf gains for it", () => {
    expect(hitsTheValuePaysLessFor((es, c) => courseValue(es, c))).toEqual([]);
  });

  it("break: the leaf with no cap on what stands, caught by the trace's row and by a row with a hit added", () => {
    const planted = leafed(NO_CAP, pack);
    const plantedRead = leafed(NO_CAP, READ);
    expect(laid(plantedRead, worn(theReadsTrace(plantedRead), plantedRead))).toEqual([]);
    expect(rowsThatFallWithAHit(plantedRead).length).toBeGreaterThan(0);
    expect(hitsTheValuePaysLessFor((es, c) => courseValue(es, c, 1, NO_CAP)).length).toBeGreaterThan(0);
  });
});

// ---- the cairn road: Drive Home's count (round 4's term on round 5's count; round 6's road term; LN89, LN90) ----------

/** The cairn term's deck: ten cards, one Drive Home, two Cairns. */
const CAIRN_DECK: readonly KindKey[] = ["drive", "wall", "wall", "cairn", "cairn", "chisel", "chisel", "brace", "brace", "brace"];

/**
 * The cairn term's position: the Great Tor on the meadow, a Cairn and a drystone wall standing on the first two blocks,
 * `second` (a Cairn), two Chisels and three Braces in hand, and the deck's Drive Home in the draw pile. With two free
 * blocks the row is `second` built and a hit, or two hits.
 */
const cairnsPosition = (deck: readonly KindKey[] = CAIRN_DECK, second: KindKey = "cairn", tor: number | null = null, game: Game = fixture): GameState =>
  atTheTor(deck, [{ k: "cairn" }, { k: "wall", health: 10 }], [second, "chisel", "chisel", "brace", "brace", "brace"], tor, game);

/** The leaf blind to Drive Home's count: no term for it and no road term for a Cairn standing. */
const BLIND_TO_DRIVE: Leaf = { ...LEAF, driveTerm: 0, roadBonus: { ...LEAF.roadBonus, cairn: 0 } };

/** What the term for Drive Home's count adds to the course's value on a position, with no cap holding it back. */
function driveTermOn(s: GameState, value: ValueFn = courseValue): number {
  const es = read(s);
  const c = courseIn(s);
  return value(es, c, 1, NO_CAP) - value(es, c, 1, { ...NO_CAP, driveTerm: 0 });
}

/** The term's three parts, each a reading of `driveTermOn` that a break of that part changes (T4 r3 verifier, V01 to V07). */
const TERM_DECK: readonly KindKey[] = ["drive", "wall", "cairn", "cairn", "lamp", "chisel", "chisel", "brace", "brace", "brace"];
/** A deck small enough that a hand always holds its Drive Home, so the count is read at the same share whatever stands. */
const SMALL_DECK: readonly KindKey[] = ["drive", "wall", "cairn", "cairn", "lamp", "chisel", "brace"];
/** The count: what the term reads with one Cairn standing, two, and one with a wall and a Lampstone beside the course. */
function termsCount(value?: ValueFn): { readonly one: number; readonly two: number; readonly oneAndMore: number } {
  const on = (stands: readonly Stand[]) => driveTermOn(atTheTor(SMALL_DECK, stands, ["chisel"]), value);
  return { one: on([{ k: "cairn" }]), two: on([{ k: "cairn" }, { k: "cairn" }]), oneAndMore: on([{ k: "cairn" }, { k: "wall", health: 10 }, { k: "lamp", beside: true }]) };
}
/** The share: what the term reads with one Cairn standing in the deck, and in the deck with nine Braces more. */
function termsShare(value?: ValueFn): { readonly base: number; readonly bigger: number } {
  const on = (deck: readonly KindKey[]) => driveTermOn(atTheTor(deck, [{ k: "cairn" }], ["chisel"]), value);
  return { base: on(TERM_DECK), bigger: on([...TERM_DECK, ...Array.from({ length: 9 }, () => "brace" as const)]) };
}
/** The horizon: what the term reads with one Cairn standing against the Great Tor whole and at 40 health. */
function termsHorizon(value?: ValueFn): { readonly whole: number; readonly worn: number } {
  const on = (tor: number | null) => driveTermOn(atTheTor(TERM_DECK, [{ k: "cairn" }], ["chisel"], tor), value);
  return { whole: on(null), worn: on(40) };
}

describe("the cairn road at the leaf: a Cairn standing is worth what a later Drive Home gets from it (rounds 4 to 6)", () => {
  it("with a Drive Home in the deck and a Cairn standing, the player builds a second Cairn in a fight with turns left", () => {
    expect(laid(fixture, cairnsPosition())).toEqual(["cairn", "chisel"]);
  });

  it("and does not in a fight its row ends this Work: the Great Tor at 20 health falls to two Chisels", () => {
    expect(laid(fixture, cairnsPosition(CAIRN_DECK, "cairn", 20))).toEqual(["chisel", "chisel"]);
  });

  it("the leaf reads the deck: with a Brace where the Drive Home was, the player lays two hits", () => {
    expect(laid(fixture, cairnsPosition(CAIRN_DECK.map((k) => (k === "drive" ? "brace" : k))))).toEqual(["chisel", "chisel"]);
  });

  it("the leaf counts only Cairns: with a Lampstone in hand where the second Cairn was, the player lays two hits", () => {
    const deck = CAIRN_DECK.map((k, i) => (k === "cairn" && i === CAIRN_DECK.lastIndexOf("cairn") ? "lamp" : k));
    expect(laid(fixture, cairnsPosition(deck, "lamp"))).toEqual(["chisel", "chisel"]);
  });

  it("break: the leaf blind to Drive Home's count, caught by the second Cairn not built in the fight with turns left", () => {
    expect(laid(leafed(BLIND_TO_DRIVE, fixture), cairnsPosition())).toEqual(["chisel", "chisel"]);
  });

  it("the term counts the Cairns standing on the course by their rise: two pay three times one, and a wall or a Lampstone beside adds nothing", () => {
    const n = termsCount();
    expect(n.one).toBeGreaterThan(0);
    expect(n.two).toBeCloseTo(3 * n.one, 9);
    expect(n.oneAndMore).toBeCloseTo(n.one, 9);
  });

  it("the term reads how often the deck draws a Drive Home: nine Braces more pay less for the same Cairn", () => {
    const n = termsShare();
    expect(n.bigger).toBeGreaterThan(0);
    expect(n.bigger).toBeLessThan(n.base);
  });

  it("the term reads the Works the fight has left: the same Cairn is worth less against the Great Tor at 40 health", () => {
    const n = termsHorizon();
    expect(n.worn).toBeGreaterThan(0);
    expect(n.worn).toBeLessThan(n.whole);
  });

  const COUNT = 'const cairns = rise(fedCount(c, data, "cairn"));';

  it("break: the term counting every thing built, a Lampstone beside the course included, caught by the count's example", async () => {
    const n = termsCount(await plantedValue([COUNT, "const cairns = rise(c.built.length);"]));
    expect(n.oneAndMore).toBeGreaterThan(n.one + 1e-9);
  });

  it("break: the deck's share read as whole whenever it holds a Drive Home, caught by the share's example", async () => {
    const n = termsShare(await plantedValue(["boolean): number => Math.min(1, drawn(es, c, t, pick));", "boolean): number => (drawn(es, c, t, pick) > 0 ? 1 : 0);"]));
    expect(n.bigger).toBeCloseTo(n.base, 9);
  });

  it("break: the term paid over six Works whatever the fight has left, caught by the horizon's example", async () => {
    const n = termsHorizon(await plantedValue(["stands += horizon * leaf.driveTerm", "stands += HORIZON * leaf.driveTerm"]));
    expect(n.worn).toBeCloseTo(n.whole, 9);
  });

  it("each planted copy of value.ts is the real leaf with its one line put back: every example of the term passes on an unchanged copy", async () => {
    const copy = await plantedValue([COUNT, COUNT]);
    const n = termsCount(copy);
    expect(n.two).toBeCloseTo(3 * n.one, 9);
    expect(n.oneAndMore).toBeCloseTo(n.one, 9);
    expect(termsShare(copy).bigger).toBeLessThan(termsShare(copy).base);
    expect(termsHorizon(copy).worn).toBeLessThan(termsHorizon(copy).whole);
  });

  // LN89 and LN92 (5): the owner, on the Cairn, "that had better be in the very first position". LN90: a measure of a
  // player that misses such a play is not trusted until it is mended.
  it("LN89: with two Cairns and a Drive Home in hand and three blocks free, the row is Cairn, Cairn, Drive Home", () => {
    const s = atTheTor(["drive", "cairn", "cairn", "wall", "pick", "chisel", "brace", "brace"], [{ k: "wall", health: 10 }], ["drive", "cairn", "cairn"]);
    expect(laid(fixture, s)).toEqual(["cairn", "cairn", "drive"]);
  });

  /**
   * LN89's second case (the T3 r6 referee's finding 4: "Work 2 lays Drive Home on the fourth block and a Cairn on the
   * fifth"): two Cairns standing, Drive Home and a Cairn in hand, two blocks free, two wolves. Drive Home fells the
   * front wolf from either block, so this Work's hits are the same; the Cairn laid first stands where it lifts a block.
   */
  const secondCase = (game: Game): GameState =>
    position(fightOf("pack", ["drive", "cairn", "cairn", "cairn", "pick", "chisel", "brace", "brace", "wall"], { game }), game, [{ k: "cairn" }, { k: "cairn" }], ["drive", "cairn"], "unseen");

  it("LN89: with two Cairns standing and Drive Home felling the front foe from either block, the Cairn still goes first", () => {
    expect(laid(fixture, secondCase(fixture))).toEqual(["cairn", "drive"]);
  });

  // A3 r1 (bold B2): Drive Home's hits are separate, so the Cairn laid first gives it a hit more this Work, which goes on
  // to the second wolf: the leaf orders this row by the Work's own hits, and the Cairn's place term is not what decides
  // it. The break that was caught here (a leaf blind to where a Cairn stands) has no case left in this example.
  it("B2: the leaf blind to where a Cairn stands still lays the Cairn first in LN89's second case, by this Work's own hits", () => {
    const blind = leafed({ ...LEAF, cairnPlace: 0 }, fixture);
    expect(laid(blind, secondCase(blind))).toEqual(["cairn", "drive"]);
  });
});

// ---- the mason's road: the Fold's count (round 5's term; round 6's road term; finding 7) ------------------------------

/** The leaf blind to the Fold's count: no term for walls before a Fold stands and no road term for the mason. */
const BLIND_TO_FOLD: Leaf = { ...LEAF, foldTerm: 0, roadBonus: { ...LEAF.roadBonus, mason: 0 } };

/** 16.0 item 8's first: the Great Tor, a Fold in the draw pile, one drystone wall standing, a wall, a Pick and a Chisel in hand. */
const secondWall = (tor: number | null = null, game: Game = fixture): GameState =>
  atTheTor(["fold", "wall", "wall", "pick", "chisel", "chisel", "mattock", "brace", "brace", "brace"], [{ k: "wall", health: 10 }], ["wall", "pick", "chisel"], tor, game);

/**
 * Round 6's: the Lamp-eaters (fight 17, the Old Country, whose hits pass walls) on Hard, on the first Work, the mason's
 * deck (the starter, the Fold and two walls more) at lake-iron, on the README's seed. In hand: the Fold, two walls, a
 * Cairn, a Mattock, a Pick, Drive Home and Swing Through. Round 5's player dug and hit, and left the Fold and its walls
 * in hand (synthesis 13.15; dev seed 1000017). The Cairn and Swing Through are at stone since 2026-12-22: a raise gives
 * the card beside them tiers more, and at lake-iron a row of hits is the better one.
 */
const lampEaters = (game: Game = pack): GameState =>
  position(packFight(17, [...TRACE_STARTER.map((k): Entry => (k === "cairn" || k === "swing" ? [k, 1] : k)), "fold", "wall", "wall"], 3), game, [], ["fold", "wall", "wall", "cairn", "mattock", "pick", "drive", "swing"], "discard");

/** Whether a row lays the Fold and a wall on a block to its right. */
const foldThenWall = (row: readonly string[]): boolean => row.includes("fold") && row.indexOf("wall", row.indexOf("fold")) > row.indexOf("fold");

/**
 * Finding 7's (the T3 r6 referee: "the term pays the pilot to lay walls that no Fold reads"): the Lamp-eaters on Hard,
 * the starter and a second wall at stone, no Fold in the deck; two walls, a Pick and a Chisel in hand.
 */
const noFold = (game: Game = pack): GameState => position(packFight(17, [...TRACE_STARTER, "wall"], 1), game, [], ["wall", "wall", "pick", "chisel"], "discard");

/**
 * What the Fold's term pays past its road's bonus (the T4 r4 verifier's finding 2, break V6): the Great Tor, two
 * drystone walls standing and two blocks free, a wall and a Mattock in hand, which holds both; `fold` puts a Fold in the
 * draw pile, else a Brace. Once the Fold stands, a third wall takes what it gives from 3 to 6. The bonus alone pays a
 * wall less than the Mattock.
 */
const thirdWall = (fold: boolean, game: Game = fixture): GameState =>
  atTheTor([fold ? "fold" : "brace", "wall", "wall", "wall", "wall", "pick", "pick", "mattock", "chisel", "brace", "brace", "brace"], THREE_WALLS.slice(1), ["wall", "mattock"], null, game);

/** The same with three walls standing and one block free, a wall and a Pick in hand: the one block a card can lift walls from. */
const lastBlock = (game: Game = fixture): GameState =>
  atTheTor(["fold", "wall", "wall", "wall", "wall", "pick", "pick", "chisel", "mattock", "brace", "brace", "brace"], THREE_WALLS, ["wall", "pick"], null, game);

/**
 * The Fold's road bonus is paid only while the deck holds a drystone wall (break V8): the Great Tor, two Hones standing
 * and two blocks free, the Fold and a wooden Mattock in hand, which holds both; `wall` puts a drystone wall in the draw pile,
 * else a Brace.
 */
const foldAlone = (wall: boolean, game: Game = fixture): GameState =>
  atTheTor(["fold", wall ? "wall" : "brace", "hone", "hone", "hone", "pick", "pick", ["mattock", 0], "chisel", "brace", "brace", "brace"], [{ k: "hone" }, { k: "hone" }], ["fold", "mattock"], null, game);

describe("the mason's road at the leaf: a wall standing is worth what cards laid next to it will give it under a Fold", () => {
  it("16.0 item 8: with a Fold in the deck and one wall standing, the player builds a second wall in a fight with turns left", () => {
    expect(laid(fixture, secondWall())).toContain("wall");
  });

  it("and does not in a fight its row ends this Work: the Great Tor at 13 health falls to the Chisel and the Pick", () => {
    expect(laid(fixture, secondWall(13))).toEqual(["chisel", "pick"]);
  });

  it("round 6: at the Lamp-eaters on the first Work, with the Fold and two walls in hand, the player lays the Fold and a wall to its right", () => {
    expect(foldThenWall(laid(pack, lampEaters()))).toBe(true);
  });

  it("finding 7: at the Lamp-eaters with no Fold in the deck, the player lays no wall for the road", () => {
    expect(laid(pack, noFold())).not.toContain("wall");
  });

  // T5 r9 (looker-rules R1): a wall built a tier up holds health past its own tier's (value.ts WALL_HOLD), so the blind
  // leaf may lay the Fold last, right of a Cairn, as a wall; it still builds no wall to the Fold's right.
  it("break: the leaf blind to the Fold's count, caught by the second wall not built and by no wall laid right of the Fold at the Lamp-eaters", () => {
    const fx = leafed(BLIND_TO_FOLD, fixture);
    expect(laid(fx, secondWall(null, fx))).not.toContain("wall");
    const p = leafed(BLIND_TO_FOLD, pack);
    expect(foldThenWall(laid(p, lampEaters(p)))).toBe(false);
  });

  it("break: the road term paid for a wall whatever the deck holds (the probe's), caught by finding 7's walls", async () => {
    const planted = await plantedLeaf(pack, ["if (counts && onCourse(thing) && deckHolds(es, (cd) => countsKind(cd, kind))) road +=", "if (counts && onCourse(thing)) road +="]);
    expect(laid(planted, noFold(planted))).toContain("wall");
  });

  it("with a Fold in the deck and two walls standing, the player builds a third wall over a Mattock, a block kept free beside it; with no Fold, it lays the Mattock", () => {
    expect(laid(fixture, thirdWall(true))).toEqual(["wall"]);
    expect(chosen(fixture, thirdWall(true))).toMatch(/@3$/);
    expect(laid(fixture, thirdWall(false))).toEqual(["mattock"]);
  });

  it("break: the leaf with no term for the Fold's count and its road bonus kept, caught by the Mattock laid where the third wall goes", () => {
    const planted = leafed({ ...LEAF, foldTerm: 0 }, fixture);
    expect(laid(planted, thirdWall(true, planted))).toEqual(["mattock"]);
  });

  // 2026-12-22: under the Fold a wall hits only for what a card laid next to it gives it. The player filled the course
  // with walls, and they hit for nothing.
  it("with three walls standing, the player keeps the last free block for the hand: it lays the Pick there, not a fourth wall", () => {
    expect(laid(fixture, lastBlock())).toEqual(["pick"]);
  });

  it("break: walls paid as if a card could always be laid beside them, caught by the fourth wall on the last block", async () => {
    const planted = await plantedLeaf(fixture, ["mends: FOLD_LAID * walls.filter((w) => freeLeft(r.c, w)).length, hits: FOLD_LAID * walls.filter((w) => freeRight(r.c, w)).length", "mends: FOLD_LAID * walls.length, hits: FOLD_LAID * walls.length"], ["isOtherWall(d) && freeBeside(c, thing) > 0", "isOtherWall(d)"]);
    expect(laid(planted, lastBlock(planted))).toEqual(["wall"]);
  });

  it("with no drystone wall in the deck, the player does not set the Fold: it lays the Mattock; with a wall in the draw pile, it sets the Fold", () => {
    expect(laid(fixture, foldAlone(false))).toEqual(["mattock"]);
    expect(laid(fixture, foldAlone(true))).toEqual(["fold"]);
  });

  it("break: the Fold's road bonus paid with no wall in the deck, caught by the Fold set where the Mattock goes", async () => {
    const planted = await plantedLeaf(fixture, ["onCourse(thing) && deckHolds(es, isOtherWall) && c.built.some(", "onCourse(thing) && c.built.some("]);
    expect(laid(planted, foldAlone(false, planted))).toEqual(["fold"]);
  });
});

// ---- the smith's road: Temper beside the course (round 5's term; round 6's road term) ---------------------------------

/** An edge at bluesilver: above the starter's stone, so one Temper counts under the fixture's bar "raised" (standing.ts `counted`). */
const raised = (k: KindKey): Entry => [k, 2];

/** The leaf blind to Temper beside the course: no term for it and no road term for the smith. */
const BLIND_TO_TEMPER: Leaf = { ...LEAF, temperTerm: 0, roadBonus: { ...LEAF.roadBonus, edge: 0 } };

/** 16.0 item 8's third: the Great Tor, Temper in hand, no edge it counts in the deck. */
const noneCounted = (game: Game = fixture): GameState =>
  atTheTor(["temper", "pick", "chisel", "wall", "brace", "brace", "mattock", "pick", "swing"], [], ["temper", "pick", "chisel", "brace", "swing", "mattock"], null, game);

/** Its pair: the Great Tor, Temper, a stone Pick and two Braces in hand, and three edges it counts in the draw pile. */
const countedInDeck = (game: Game = fixture): GameState =>
  atTheTor(["temper", "pick", "chisel", "brace", "brace", "swing", "wall", raised("pick"), raised("chisel"), raised("mattock")], [], ["temper", "pick", "brace", "brace"], null, game);

/**
 * Temper on the last free block (A3 r1, bold B1): the Great Tor, three walls standing on its first three blocks and one
 * block free, Temper and Struck Lode in hand, three edges it counts in the draw pile. Temper there would have no block to
 * its right, so it lifts nothing, and Struck Lode goes there.
 */
const temperOrLode = (game: Game = fixture): GameState =>
  atTheTor(["temper", "lode", "wall", "wall", "wall", raised("pick"), raised("chisel"), raised("mattock"), "pick", "brace", "brace"], THREE_WALLS, ["temper", "lode"], null, game);

/**
 * What Temper's term pays past its road's bonus (the T4 r4 verifier's finding 2, break V11), on its block (A3 r1, bold
 * B1): the Great Tor with nothing standing, Temper and Struck Lode in hand, three edges it counts in the draw pile. Temper
 * goes on the first block, where every block is to its right; the bonus alone sets Struck Lode there.
 */
const temperFirst = (game: Game = fixture): GameState =>
  atTheTor(["temper", "lode", "wall", raised("pick"), raised("chisel"), raised("mattock"), "pick", "brace", "brace"], [], ["temper", "lode"], null, game);

describe("the smith's road at the leaf: a Temper standing is worth the edges it counts the deck will lay (rounds 5 and 6)", () => {
  it("16.0 item 8: with Temper beside the course, two edges it counts and a wall in hand on two free blocks, the player lays the two edges", () => {
    const s = atTheTor(["temper", raised("pick"), raised("chisel"), "wall", "wall", "wall", "brace", "brace", "mattock", "pick"], [{ k: "temper", beside: true }, { k: "wall", health: 10 }, { k: "wall", health: 10 }], ["pick", "chisel", "wall"]);
    expect(laid(fixture, s).sort()).toEqual(["chisel", "pick"]);
  });

  it("16.0 item 8: with Temper in hand and no edge it counts in the deck, the player does not set it", () => {
    expect(laid(fixture, noneCounted())).not.toContain("temper");
  });

  it("with Temper in hand and edges it counts in the deck, none in hand, the player sets it for the Works to come", () => {
    expect(laid(fixture, countedInDeck())[0]).toBe("temper");
  });

  it("break: the leaf blind to Temper beside the course, caught by Temper left in hand with edges it counts in the deck", () => {
    const blind = leafed(BLIND_TO_TEMPER, fixture);
    expect(laid(blind, countedInDeck(blind))).not.toContain("temper");
  });

  it("break: Temper paid for whatever the deck holds, caught by Temper set with no edge it counts in the deck", async () => {
    const planted = await plantedLeaf(
      fixture,
      ["const draws = drawShare(es, c, t, temperCounts);", "const draws = 1;"],
      ['if (!temperPaid && d.ops.some((o) => o.op === "edgeTier") && deckHolds(es, temperCounts) && temperRoom(thing, c, nextAlone(thing)) > 0)', 'if (!temperPaid && d.ops.some((o) => o.op === "edgeTier") && temperRoom(thing, c, nextAlone(thing)) > 0)'],
    );
    expect(laid(planted, noneCounted(planted))).toContain("temper");
  });

  it("B1: with three edges it counts in the deck and only the last block free, Temper would lift nothing there, and the player sets Struck Lode", () => {
    expect(laid(fixture, temperOrLode())).toEqual(["lode"]);
  });

  // The A3 r1 fixer (2026-12-12): at `temperPer` 2 the search set Struck Lode on the second block beside it; at 1 it keeps
  // that block for the edges Temper lifts and Struck Lode in hand. What the term holds is Temper on the first block.
  it("with three edges it counts in the deck and the course open, the player sets Temper on the first block", () => {
    expect(chosen(fixture, temperFirst()).split(",")[0]).toBe(`${inHand(temperFirst(), "temper")[0]}@0`);
  });

  // A3 r2 fixer (F1): the turn search now seeds every two staying things side by side (row.ts `standPairs`), so with the
  // road bonus kept the search finds Temper first even without the term; the break takes both away.
  it("break: the leaf with no Temper term and no road bonus for the edge, caught by Struck Lode set on the first block where Temper goes", () => {
    const planted = leafed({ ...LEAF, temperTerm: 0, roadBonus: { ...LEAF.roadBonus, edge: 0 } }, fixture);
    expect(laid(planted, temperFirst(planted))[0]).toBe("lode");
  });
});

// ---- what stands beside the course: it holds no block and yields at every Work (T4 round 4; LN87, LN88) ---------------

/**
 * The T4 r4 verifier's finding 1, on the Lampstone (Light the Room keeps its block since LN99): on the meadow against a
 * wolf, a Digger and a wolf in the dark, three walls standing and one block free, the Lampstone and a stone Chisel in
 * hand. The Lampstone holds the block for this Work only, then lights from beside the course at every Work after.
 */
const lampOrChisel = (game: Game = fixture): GameState =>
  position(fightOf("noon", ["lamp", "chisel", "wall", "wall", "wall", "pick", "mattock", "chisel", "brace", "brace", "grain"], { game }), game, THREE_WALLS, ["lamp", "chisel"], "unseen");

/** The course's value against two wolves on the meadow with a Lampstone standing beside the course or on block 1. */
function lampStanding(beside: boolean, value: ValueFn = courseValue): number {
  const s = position(fightOf("pack", ["lamp", "pick", "chisel", "brace", "brace", "wall"]), fixture, [{ k: "lamp", beside }], ["pick"], "unseen");
  return value(read(s), courseIn(s));
}

/** Break V16: the leaf prices nothing that stands beside the course. */
const BESIDE_WORTH_NOTHING: readonly [string, string] = [
  "  for (const thing of c.built) {\n    const d = data(thing.card);\n    const grows",
  "  for (const thing of c.built.filter((x) => x.at >= 0)) {\n    const d = data(thing.card);\n    const grows",
];
/** Break V16's light: since A2 (2026-12-12) a light is priced once, foe by foe (`lightWorth`); beside the course, nothing. */
const BESIDE_LIGHT_NOTHING: readonly [string, string] = [
  "if (!c.litAlways && c.built.some((x) => isLight(data(x.card)) && x.dark !== true))",
  "if (!c.litAlways && c.built.some((x) => x.at >= 0 && isLight(data(x.card)) && x.dark !== true))",
];
/** Break V15: the leaf bills a thing beside the course for a block it does not hold. */
const BESIDE_BILLED: readonly [string, string] = ["return y - thing.width * FOE_HP * r.b.m;", "return y - Math.max(1, thing.width) * FOE_HP * r.b.m;"];

describe("what stands beside the course at the leaf: it yields at every Work and holds no block (T4 round 4)", () => {
  it("with three walls standing and one free block in the meadow's dark, the player sets the Lampstone over a stone Chisel", () => {
    expect(laid(fixture, lampOrChisel())).toEqual(["lamp"]);
  });

  it("a Lampstone beside the course is worth more than the same Lampstone on a block: it lights the same and holds no block", () => {
    expect(lampStanding(true)).toBeGreaterThan(lampStanding(false));
  });

  it("break: what stands beside the course worth nothing, caught by the Chisel laid where the Lampstone goes and by its value beside", async () => {
    const planted = await plantedLeaf(fixture, BESIDE_WORTH_NOTHING, BESIDE_LIGHT_NOTHING);
    expect(laid(planted, lampOrChisel(planted))).toEqual(["chisel"]);
    const v = await plantedValue(BESIDE_WORTH_NOTHING, BESIDE_LIGHT_NOTHING);
    expect(lampStanding(true, v)).toBeLessThan(lampStanding(true));
  });

  it("break: a thing beside the course billed a block it does not hold, caught by its value beside no more than on a block", async () => {
    const v = await plantedValue(BESIDE_BILLED);
    expect(lampStanding(true, v)).toBeCloseTo(lampStanding(false, v), 9);
  });
});

// ---- the wave: a written wave still to come is priced as foes in the room (round 6) -----------------------------------

/**
 * Out of the Lake (fight 8, the caves), whose third eel comes in when the room is cleared (rule 180), on Hard with the
 * starter at bluesilver: the last eel at 6 health, a wall of 60 that holds, a Pick and Read the Grain in hand. Without
 * the term the player, safe behind the wall, laid nothing for sixty Works (synthesis 13.15).
 */
const lastEel = (game: Game = pack): GameState =>
  position(
    edit(packFight(8, TRACE_STARTER, 2, 50), (es) => void ((es.enc.enemies = es.enc.enemies.slice(0, 1)), (es.enc.enemies[0]!.hp = 6), (es.enc.enemies[0]!.block = 0)), game),
    game,
    [{ k: "wall", health: 60 }],
    ["pick", "grain"],
    "discard",
  );

describe("the wave at the leaf: a written wave still to come is priced as its foes in the room (round 6)", () => {
  // The term is read with ore at the leaf's own price (runWorth 1). At the pack's price of 3 (LN112) the player leaves
  // the eel standing this Work, so the row there is not the term's alone.
  const atLeaf: Game = { ...pack, content: { ...pack.content, tuning: { ...pack.content.tuning, runWorth: 1 } } };

  it("at the leaf's own price of ore, with a written wave still to come and the last foe of the room in reach, the player fells it and the wave comes in", () => {
    const s = lastEel(atLeaf);
    const row = chosen(atLeaf, s);
    expect(row).not.toBe("");
    const after = read(work(s, row, atLeaf).state, atLeaf);
    expect(after.enc.waves[0]!.came).toBe(1);
  });

  // 2026-12-22: priced at Regular's health on Hard, the wave cost more in the room than to come once Hard's foes held
  // twice as much, and the player stood twelve turns with Picks in hand before a Crawler at 4 health.
  it("a wave to come is priced at the health its foes will have on the run's own difficulty", () => {
    // The room with its own second wave alone, none of those who come on Hard.
    const id = caseId("delve_a2_lamp"), { hardWaves: _, ...room } = pack.content.cases[id]!;
    const alone: Game = { ...pack, content: { ...pack.content, cases: { ...pack.content.cases, [id]: room } } };
    for (const difficulty of ["regular", "hard"] as const) {
      const s = encounterState(alone, { caseId: id, difficulty, soured: false, deck: [{ card: kindId("brace"), upgraded: true }], relics: [], flags: [], hp: 70 }, 1);
      const [es, c] = [read(s, alone), courseIn(s, alone)];
      const crawler = enemyMaxHp(pack, s.run, pack.content.enemies[enemyId("delve_crawler")]!);
      const one = courseValue(es, c, 1, { ...LEAF, waveTerm: 0 }) - courseValue(es, c);
      expect(one, difficulty).toBeCloseTo(EVAL_WEIGHTS.enemyHp * crawler + EVAL_WEIGHTS.enemyAlive, 9);
    }
  });

  // A4 r1 (the integrator, 2026-12-18): the pack states the chassis's roomWaves as well (test/room-waves.test.ts), which
  // prices the same wave at the chassis's leaf; the leaf blind to the wave has neither.
  it("break: the leaf blind to the wave, caught by the last eel left standing behind the wall", () => {
    const { roomWaves: _waves, ...tuning } = pack.content.tuning;
    const blind = leafed({ ...LEAF, waveTerm: 0 }, { ...pack, content: { ...pack.content, tuning } });
    expect(chosen(blind, lastEel(blind))).toBe("");
  });
});

// ---- LN112: the run's price of ore ------------------------------------------------------------------------------------

describe("LN112: the course's value prices the ore a fight carries at the game's runWorth", () => {
  /** The Great Tor with a drystone wall standing on block 1 and, with `dug`, two ore dug. */
  const walled = (dug: boolean): GameState => {
    const s0 = fightOf("tor", ["wall", ...BRACES]);
    return edit(s0, (es, c) => {
      raise(es, c, deckOf(s0, "wall")[0]!, 0, { health: 10 });
      if (dug) void ((c.dug = 2), (c.seam.ore -= 2));
    });
  };

  it("LN112: runWorth multiplies the ore the fight carries into the run, and nothing else the course holds", () => {
    const s = walled(true);
    const [es, c] = [read(s), courseIn(s)];
    const at = (w?: number) => course.value!(es, c as never, w);
    expect(at()).toBe(at(1));
    expect(at(1)).toBe(courseValue(es, c));
    expect(at(3) - at(1)).toBeCloseTo(2 * 2 * orePrice(fixture, s.run, "fell"), 9);
    const none = walled(false);
    expect(course.value!(read(none), courseIn(none) as never, 3)).toBe(course.value!(read(none), courseIn(none) as never, 1));
  });

  it("LN112: the leaf's worth of the modules reads the pack's own runWorth for the course's ore", () => {
    const runWorth = pack.content.tuning.runWorth ?? 1;
    const atOne: Game = { ...pack, content: { ...pack.content, tuning: { ...pack.content.tuning, runWorth: 1 } } };
    const s = edit(packFight(1, ["pick", "wall", "brace"], 1), (_es, c) => void ((c.dug = 2), (c.seam.ore -= 2)), pack);
    const es = read(s, pack);
    const price = orePrice(pack, s.run, courseIn(s, pack).place);
    expect(mechValue(es) - mechValue(read(s, atOne))).toBeCloseTo((runWorth - 1) * 2 * price, 6);
  });
});
