// The course's value: its fight state in Wren's health at a search's leaf (the contract's `value`, X4b;
// docs/yard/delve/mechanic/synthesis.md 6.1), sized from the rules and checked by behaviour, never by a win rate. T4 round
// 3 moved these examples here from course.test.ts unchanged, so the unit that owns mechanics/course/value.ts owns them;
// round 3's mend and round 4's term for Drive Home's count (16.1 item 5; the breaks in 16.3; LN64) are written here.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, Game, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, endTurnThroughEnemyTurn, legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { EVAL_WEIGHTS, encounterState, evaluate, makeBot, publicModel, simOf } from "../../../packages/sim/src/index.ts";
import { fightId } from "../content/fights.ts";
import { game as pack } from "../content/index.ts";
import { course } from "../mechanics/course/index.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, STARTER, kindId } from "../mechanics/course/kinds.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { sizeAt } from "../mechanics/course/tiers.ts";
import type { Leaf } from "../mechanics/course/value.ts";
import { LEAF, courseValue, orePrice } from "../mechanics/course/value.ts";
import type { CourseState } from "../mechanics/types.ts";
import type { Entry } from "./helpers/course-fixture.ts";
import { courseEvents, courseIn, deckOf, edit, fightOf, fixture, raise, read, withCourse, withTuning } from "./helpers/course-fixture.ts";
import { plantedCopy } from "./helpers/planted.ts";

const BRACES: readonly Entry[] = ["brace", "brace", "brace", "brace", "brace"];

describe("the course's value: its state in HP at a search's leaf", () => {
  const value = (s: GameState, game: Game = fixture) => courseValue(read(s, game), courseIn(s, game));

  it("it reads and writes nothing, and is a finite number", () => {
    const s = edit(fightOf("pack", ["temper", ...BRACES]), (es, c) => raise(es, c, deckOf(fightOf("pack", ["temper", ...BRACES]), "temper")[0]!, 0, { n: 2 }));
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

  it("what stands is worth what it yields past the leaf: a spike more in a long fight; nothing once the fight is won", () => {
    const up = (key: string) => {
      const s = fightOf(key, ["temper", ...BRACES]);
      return edit(s, (es, c) => raise(es, c, deckOf(s, "temper")[0]!, 0, { n: 1 }));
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

  it("on the Fell a standing Lampstone is worth more than the block it holds, against a wolf in the dark", () => {
    const s = fightOf("pack", ["lamp", ...BRACES]);
    expect(value(edit(s, (es, c) => raise(es, c, deckOf(s, "lamp")[0]!, 0)))).toBeGreaterThan(0);
  });

  it("what stands is priced over six Works at most: a spike against the Great Tor is worth the same at ten times its health", () => {
    const s = fightOf("tor", ["temper", ...BRACES]);
    const up = edit(s, (es, c) => raise(es, c, deckOf(s, "temper")[0]!, 0, { n: 1 }));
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
  }, 120_000);
});

// ---- round 3's mend and round 4's term (synthesis 6.1, 16.1 item 5, 16.3; LN64) ----------------------------------------

/** The game with the course's value at a planted leaf: a break's copy. The noise, where the game has it, stays. */
const leafed = (leaf: Leaf, game: Game): Game =>
  withCourse({ ...course, value: (es, s) => courseValue(es, s as unknown as CourseState, 1, leaf) }, game, game.rules.mechanics.risk);

const VALUE_TS = new URL("../mechanics/course/value.ts", import.meta.url);

/** The game with a planted copy of value.ts as the course's value (helpers/planted.ts): a break's copy. */
async function plantedLeaf(game: Game, ...edits: readonly (readonly [find: string, replace: string])[]): Promise<Game> {
  const m = await plantedCopy<{ readonly courseValue: typeof courseValue }>(VALUE_TS, ...edits);
  return withCourse({ ...course, value: (es, s) => m.courseValue(es, s as unknown as CourseState) }, game, game.rules.mechanics.risk);
}

/** The leaf as round 2 built it, with round 4's term: no cap on what stands. */
const NO_CAP: Leaf = { ...LEAF, standCap: Infinity };
/** The leaf with no term for Drive Home's count. */
const NO_TERM: Leaf = { ...LEAF, driveTerm: 0 };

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

/** A thing set standing for a position: its kind, a wall's health, a spike's number, or beside the course (a Lampstone). */
type Stand = { readonly k: KindKey; readonly health?: number; readonly n?: number; readonly beside?: boolean };

/**
 * Sets `stands` on the course in order from block 0 (one beside the course holds no block), as the Work leaves them:
 * each card leaves its pile for the exhausted pile. The hand becomes `hand` and every other card goes to `rest`.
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

/**
 * The balance read's stall (yard/notes/delve-balance/solved.md finding 9; synthesis 16.3): Hard, run seed 1000024, the
 * Drystone Wall forged first, the Menders' Yard, Work 21. Behind a roots-metal wall that holds, with Drive Home at
 * lake-iron, Read the Grain, a Chisel and Swing Through in hand and four blocks free, the player laid nothing for 60
 * Works. On this pack that seed's run, played as the read played it, ends at fight 17 (T4 round 3), so the state is
 * built by hand: the wall and the Cairn standing, those four cards in hand, the rest of the deck (the starter and Hard's
 * Rubble) in the discard pile, and the foes worn to where the fight has fewer than six Works left, which is where the
 * leaf as built began to value a hit below no hit (the Mender at 150, each of the King's folk at 60).
 */
function theReadsTrace(game: Game = pack): GameState {
  const tiers: Partial<Record<KindKey, number>> = { wall: 4, drive: 3 };
  const deck = [...STARTER.map((k) => ({ card: kindId(k), upgraded: true, tier: tiers[k] ?? 1 })), { card: game.content.hardJunk, upgraded: false, tier: 0 }];
  const s = cloneState(encounterState(game, { caseId: fightId(18), difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 }, 1000024));
  const wall = sizeAt(courseTuning(game), KINDS.wall.course.wall.health, 4);
  return position(s, game, [{ k: "wall", health: wall }, { k: "cairn" }], ["drive", "grain", "chisel", "swing"], "discard");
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
  const deck = [...STARTER, ...extra].map((k) => ({ card: kindId(k), upgraded: true, tier: 2 }));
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

/** The term's position's deck: nine cards, one Drive Home. */
const TERM_DECK: readonly KindKey[] = ["drive", "wall", "wall", "cairn", "chisel", "chisel", "brace", "brace", "brace"];

/**
 * The term's position (16.1 item 5): the course's fixture, the Great Tor on the meadow (at `tor` health, or whole), two
 * drystone walls standing on the first two blocks, `third` (a Cairn), two Chisels and three Braces in hand, and the
 * deck's Drive Home in the draw pile. With two free blocks the row is `third` built and a hit, or two hits. Two Chisels
 * deal 13; a Chisel after a Cairn deals 8.
 */
function theTermsPosition(game: Game, tor: number | null, deck: readonly KindKey[] = TERM_DECK, third: KindKey = "cairn"): GameState {
  const s = position(fightOf("tor", deck, { game }), game, [{ k: "wall", health: 10 }, { k: "wall", health: 10 }], [third, "chisel", "chisel", "brace", "brace", "brace"], "unseen");
  return tor === null ? s : edit(s, (es) => void (es.enc.enemies[0]!.hp = tor), game);
}

// The term's four parts, each an example on the term's position that a break of that part changes (T4 r3 verifier,
// breaks V01, V02, V03, V06 and V07: each passed every test). Each returns the row the searching player lays.

/** The count: a Lampstone in hand where the Cairn was. It stands beside the course after its Work, so it adds nothing. */
const termsCount = (g: Game): string[] => laid(g, theTermsPosition(g, null, TERM_DECK.map((k) => (k === "cairn" ? "lamp" : k)), "lamp"));
/** The share: the deck holds nine Braces more, so it draws its one Drive Home less than half as often. */
const termsShare = (g: Game): string[] => laid(g, theTermsPosition(g, null, [...TERM_DECK, ...Array.from({ length: 9 }, () => "brace" as const)]));
/** The horizon: the Great Tor at 40 health, so the leaf prices the term over fewer than three Works (the cap is six). */
const termsHorizon = (g: Game): string[] => laid(g, theTermsPosition(g, 40));
/** The weight: the Great Tor at 28 health, where a term at a half or at the whole pays for the Cairn and a quarter does not. */
const termsWeight = (g: Game): string[] => laid(g, theTermsPosition(g, 28));

describe("the leaf's mend: a row that hits harder is never worth less (round 3; the balance read's finding 9)", () => {
  it("on the read's trace, behind a wall that holds, the searching player lays a row that hits", () => {
    const s = worn(theReadsTrace(), pack);
    const row = chosen(pack, s);
    expect(row).not.toBe("");
    expect(foesAfter(pack, s, row)).toBeLessThan(foesAfter(pack, s, ""));
  }, 60_000);

  it("on the read's trace the leaf's value of a row never falls when one hit is added to it", () => {
    expect(rowsThatFallWithAHit(pack)).toEqual([]);
  }, 60_000);

  it("across the pack's twenty fights, a hit never lowers the course's value by more than the leaf gains for it", () => {
    expect(hitsTheValuePaysLessFor((es, c) => courseValue(es, c))).toEqual([]);
  }, 60_000);

  it("break: the leaf with no cap on what stands, caught by the trace's row and by a row with a hit added", () => {
    const planted = leafed(NO_CAP, pack);
    expect(laid(planted, worn(theReadsTrace(planted), planted))).toEqual([]);
    expect(rowsThatFallWithAHit(planted).length).toBeGreaterThan(0);
    expect(hitsTheValuePaysLessFor((es, c) => courseValue(es, c, 1, NO_CAP)).length).toBeGreaterThan(0);
  }, 60_000);
});

describe("the leaf's term for Drive Home's count: a thing built is worth what a later Drive Home gets from it (round 4)", () => {
  it("with a Drive Home in the deck and two things standing, the player builds a third in a fight with turns left", () => {
    expect(laid(fixture, theTermsPosition(fixture, null))).toEqual(["cairn", "chisel"]);
  }, 60_000);

  it("and does not in a fight its row ends this Work: the Great Tor at 10 health falls to two Chisels", () => {
    const s = theTermsPosition(fixture, 10);
    expect(laid(fixture, s)).toEqual(["chisel", "chisel"]);
  }, 60_000);

  it("the term reads the deck: with a Brace where the Drive Home was, the player lays two hits", () => {
    const deck: KindKey[] = ["brace", "wall", "wall", "cairn", "chisel", "chisel", "brace", "brace", "brace"];
    expect(laid(fixture, theTermsPosition(fixture, null, deck))).toEqual(["chisel", "chisel"]);
  }, 60_000);

  it("break: the leaf with the term at 0, caught by the third thing not built in the fight with turns left", () => {
    const planted = leafed(NO_TERM, fixture);
    expect(laid(planted, theTermsPosition(planted, null))).toEqual(["chisel", "chisel"]);
  }, 60_000);

  it("the term counts only what stands on the course: with a Lampstone in hand where the Cairn was, the player lays two hits", () => {
    expect(termsCount(fixture)).toEqual(["chisel", "chisel"]);
  }, 60_000);

  it("the term reads how often the deck draws a Drive Home: in a deck of eighteen, the player lays two hits", () => {
    expect(termsShare(fixture)).toEqual(["chisel", "chisel"]);
  }, 60_000);

  it("the term reads the Works the fight has left: with the Great Tor at 40 health, the player lays two hits", () => {
    expect(termsHorizon(fixture)).toEqual(["chisel", "chisel"]);
  }, 60_000);

  it("the term is paid at a quarter weight: with the Great Tor at 28 health, the player lays two hits", () => {
    expect(termsWeight(fixture)).toEqual(["chisel", "chisel"]);
  }, 60_000);

  const ADDS = "const adds = risingTimes(standingCount(c)) - risingTimes(0);";

  it("break: the term counting every thing built, a Lampstone beside the course included, caught by the count's example", async () => {
    const planted = await plantedLeaf(fixture, [ADDS, "const adds = risingTimes(c.built.length) - risingTimes(0);"]);
    expect(termsCount(planted)).toEqual(["lamp", "chisel"]);
  }, 60_000);

  it("break: the deck's share read as whole whenever it holds a Drive Home, caught by the share's example", async () => {
    const planted = await plantedLeaf(fixture, ["  return Math.min(1, (drives * hand) / cycle);", "  return 1;"]);
    expect(termsShare(planted)).toEqual(["cairn", "chisel"]);
  }, 60_000);

  it("break: the term paid over six Works whatever the fight has left, caught by the horizon's example", async () => {
    const planted = await plantedLeaf(fixture, ["stands += horizon * leaf.driveTerm", "stands += HORIZON * leaf.driveTerm"]);
    expect(termsHorizon(planted)).toEqual(["cairn", "chisel"]);
  }, 60_000);

  it("break: the term at a half, and at the whole, each caught by the weight's example", () => {
    for (const driveTerm of [0.5, 1]) expect([driveTerm, termsWeight(leafed({ ...LEAF, driveTerm }, fixture))]).toEqual([driveTerm, ["cairn", "chisel"]]);
  }, 60_000);

  it("each planted copy of value.ts is the real leaf with its one line put back: every example of the term passes on an unchanged copy", async () => {
    const copy = await plantedLeaf(fixture, [ADDS, ADDS]);
    expect(laid(copy, theTermsPosition(copy, null))).toEqual(["cairn", "chisel"]);
    for (const example of [termsCount, termsShare, termsHorizon, termsWeight]) expect(example(copy)).toEqual(["chisel", "chisel"]);
  }, 60_000);
});
