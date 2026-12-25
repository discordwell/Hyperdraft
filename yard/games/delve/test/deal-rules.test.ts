// What each deal does on the course and between two fights (mechanics/course/deals.ts, deals/): played through the
// engine on the pack a run under the deal plays.

import { describe, expect, it } from "vitest";
import type { CardId, CaseId, Game, GameState } from "../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, deckCards, gameForRun, newRun, seed } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { IDS } from "../content/act1/index.ts";
import { game } from "../content/index.ts";
import { forecast } from "../mechanics/course/forecast.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import type { Entry } from "./helpers/course-fixture.ts";
import { courseEvents, courseIn, deckOf, edit, foeAt, read, work } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight } from "./helpers/foe-fight.ts";

/** The course as the dealt game holds it. */
const courseOf = (dealt: Game) => dealt.rules.mechanics.defining!;

type Deal = "double-or-nothing" | "borrow-what-you-like" | "you-broke-it" | "pass-it-down" | "just-the-one" | "stop-hitting-yourself";

/** A new run under a deal, and the game it plays. */
function runOf(deal: Deal): { readonly dealt: Game; readonly state: GameState } {
  const state = newRun(game, { seed: seed(1), difficulty: "hard", tuning: `deal-${deal}` });
  return { dealt: gameForRun(game, state.run), state };
}

/** A fight under a deal with a deck small enough to be the first hand. */
function fightIn(dealt: Game, deck: readonly Entry[], at: CaseId = IDS.flock): GameState {
  const entries = deck.map((e) => (typeof e === "string" ? ([e, 1] as const) : e));
  const s = encounterState(dealt, { caseId: at, difficulty: "hard", soured: false, deck: entries.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 1, tier })), relics: [], flags: [], hp: 70 }, 3);
  expect(s.run.tuning ?? null).toBe(dealt.tuningName ?? null);
  expect(read(s, dealt).enc.piles.hand.length, "the whole deck is in the hand").toBeGreaterThanOrEqual(deck.length);
  return s;
}

/** A row's payload: a kind at a block, each card of the deck laid once. */
function row(s: GameState, ...laid: readonly (readonly [KindKey, number])[]): string {
  const used = new Set<number>();
  return laid
    .map(([k, at]) => {
      const uid = deckOf(s, k).find((u) => !used.has(u))!;
      used.add(uid);
      return `${uid}@${at}`;
    })
    .join(",");
}

const tierOf = (s: GameState, k: KindKey): number => s.run.deck[deckOf(s, k)[0]!]!.tier;
/** Every foe's health up to `n`, so the fight is over or is not. */
const foesAt = (s: GameState, n: number, dealt: Game): GameState => edit(s, (es) => es.enc.enemies.forEach((e) => (e.hp = n)), dealt);
const won = (s: GameState): boolean => s.screen.screen !== "encounter";

describe("Double or Nothing", () => {
  const deal = "double-or-nothing";
  const { dealt, state } = runOf(deal);

  it("an edge beside an edge is refused; an empty block or a card that is no edge parts them", () => {
    const s = fightIn(dealt, ["pick", "mattock", "chisel", "brace"]);
    const refused = (payload: string) => expect(() => work(s, payload, dealt), payload).toThrow(/not legal/);
    refused(row(s, ["pick", 0], ["chisel", 1]));
    refused(row(s, ["mattock", 0], ["pick", 2]));
    work(s, row(s, ["pick", 0], ["chisel", 2]), dealt);
    work(s, row(s, ["mattock", 0], ["brace", 2], ["pick", 3]), dealt);
    expect(courseOf(dealt).endTurn!.problem(read(s, dealt), row(s, ["mattock", 0], ["pick", 2]))).toMatch(/Pick would touch Mattock, and no tool can touch another tool/);
    // A plain run lays them side by side as ever.
    const p = fightIn(game, ["pick", "chisel"]);
    work(p, row(p, ["pick", 0], ["chisel", 1]), game);
  });
});

describe("Borrow What You Like", () => {
  const deal = "borrow-what-you-like";
  const { dealt, state } = runOf(deal);

  it("the card laid after a lent one gains a tier for good, and fires at it in the same Work", () => {
    const s = foesAt(fightIn(dealt, ["guide", "pick", "brace"]), 40, dealt);
    const payload = row(s, ["brace", 0], ["guide", 1], ["pick", 2]);
    const pick = deckOf(s, "pick")[0]!;
    expect(forecast(dealt, s, payload)!.find((f) => f.uid === pick)!.tier).toBe(2);
    const r = work(s, payload, dealt);
    expect(courseEvents(r.events)).toContain("raised:1");
    expect([tierOf(r.state, "pick"), tierOf(r.state, "brace")]).toEqual([2, 1]);
    // The Twin Cairn fires it twice, at its new tier's 8 and not the old one's 5.
    expect(40 - read(r.state, dealt).enc.enemies.find((e) => e.uid === foeAt(s, 0, dealt))!.hp).toBe(16);
  });
});

describe("You Broke It, You Keep It", () => {
  const { dealt, state } = runOf("you-broke-it");
  /** The bodies in the run's deck, by name and health. */
  const bodies = (s: GameState) => deckCards(s.run).flatMap((c) => bodyIn(dealt, c.card) ?? []);
  const bodyIn = (g: Game, card: string) => {
    const def = g.content.cards[card as CardId]!;
    const d = ((def.type === "junk" ? undefined : def.mech?.["course"]) ?? {}) as { readonly body?: string; readonly wall?: { readonly health: { readonly plus: number } } };
    return d.body === undefined ? null : [{ foe: d.body, health: d.wall!.health.plus }];
  };
  /** What stands on the course: its block and its health. */
  const standing = (s: GameState) => courseIn(s, dealt).built.map((b) => [b.at, b.health]);
  const names = (s: GameState) => read(s, dealt).enc.enemies.map((e) => [e.enemy, e.hp, e.maxHp]);
  /** So many wolves, the front one on its last health. */
  const wolves = (deck: readonly Entry[], n: number) =>
    edit(
      fightIn(dealt, deck),
      (es, c) => {
        c.stood = [];
        es.enc.enemies.splice(n);
        es.enc.enemies[0]!.hp = 1;
      },
      dealt,
    );

  it("a foe he fells lies on the first free block with its full health, and Topple throws it", () => {
    const s = wolves(["pick", "topple"], 2);
    const full = read(s, dealt).enc.enemies[0]!.maxHp;
    // The Pick is on the first block and leaves it, so the wolf lies there, and the other one bites it.
    const r = work(s, row(s, ["pick", 0]), dealt);
    expect(courseEvents(r.events)).toContain(`landed:${full}`);
    expect(bodies(r.state)).toEqual([{ foe: foeIdOf(dealt, "wolf"), health: full }]);
    const [at, health] = standing(r.state)[0] ?? [];
    expect(at).toBe(0);
    expect(health).toBeLessThan(full);
    const t = foesAt(r.state, 100, dealt);
    const front = foeAt(t, 0, dealt);
    const thrown = work(t, row(t, ["topple", 1]), dealt).state;
    expect(100 - read(thrown, dealt).enc.enemies.find((e) => e.uid === front)!.hp).toBe(health! + 5);
    expect(standing(thrown)).toEqual([]);
    expect(bodies(thrown), "thrown, it is his still").toHaveLength(1);
  });

  // As asked, 2026-12-24: a horn blown every other turn gave the deck a wall every other turn.
  it("a foe that another called joins no deck, on a block or as the fight closes; a body that got up and is felled again does", () => {
    const wolf = foeIdOf(dealt, "wolf") as never;
    const called = edit(
      wolves(["sledge", "topple"], 1),
      (es) => void (es.enc.enemies[0]!.hp = 200, addEnemy(es, wolf, { origin: arrivalOrigin(es, wolf), cast: null, ownStep: null, from: null, left: 1, at: 0 })),
      dealt,
    );
    const felled = work(called, row(called, ["sledge", 1]), dealt).state;
    expect([names(felled).length, bodies(felled), standing(felled)]).toEqual([1, [], []]);
    const last = edit(called, (es) => void es.enc.enemies.splice(1), dealt);
    const over = work(last, row(last, ["sledge", 1]), dealt).state;
    expect([won(over), bodies(over)]).toEqual([true, []]);
    // Two wolves break the one that fell, and it gets up; struck down again it is his again.
    const s = wolves(["pick", "topple"], 3);
    const up = edit(work(s, row(s, ["pick", 0]), dealt).state, (es, c) => void (es.enc.enemies.splice(0, 2), (es.enc.enemies[0]!.hp = 1), (c.stood = c.stood!.filter((k) => k.uid === es.enc.enemies[0]!.uid))), dealt);
    const his = (x: GameState) => deckCards(x.run).filter((c) => c.lifetime === "run" && bodyIn(dealt, c.card) !== null).length;
    expect([names(up).length, his(up)]).toEqual([1, 0]);
    const again = work(up, deckOf(up, "pick").some((u) => read(up, dealt).enc.piles.hand.some((h) => h.uid === u)) ? row(up, ["pick", 0]) : "", dealt).state;
    expect([won(again), his(again)]).toEqual([true, 1]);
  });
});

/** A foe's id in the pack. */
const foeIdOf = (g: Game, key: string): string => Object.keys(g.content.enemies).find((k) => k === `delve_${key}`)!;

describe("Pass It Down", () => {
  const { dealt } = runOf("pass-it-down");
  /** Two foes that wait, both lit, with health enough to stand through any row: so a hit is the row's own number. */
  const WAITS: readonly FoePut[] = [{ key: "bear", stilled: true, full: 900 }, { key: "bear", stilled: true, full: 900 }];
  const laid = (r: Row, g: Game = dealt, foes = WAITS): FoeFight => foeFight(foes, r, { game: g, meadow: true, lit: true, len: 8 });
  /** Each card of the row as [tier, times], left to right, once the turn has gone as it was shown. */
  const fires = (r: Row, g: Game = dealt): (readonly [number, number])[] => {
    const f = laid(r, g);
    asShown(f);
    const all = forecast(g, f.s, f.payload)!;
    return f.uids.flatMap((uid) => all.filter((x) => x.uid === uid).slice(-1).map((x) => [x.tier, x.times] as const));
  };
  const hits = (r: Row, g: Game = dealt) => asShown(laid(r, g)).hits;

  it("what lifted the next card lifts the row, and what lifted the row lifts the next card alone", () => {
    expect(fires(["shim", "pick", "pick", "pick"])).toEqual([[1, 1], [3, 1], [3, 1], [3, 1]]);
    expect(fires(["shim", "pick", "pick", "pick"], game)).toEqual([[1, 1], [3, 1], [1, 1], [1, 1]]);
    expect(fires([{ stands: "cairn" }, "pick", "pick", "pick"])).toEqual([[1, 1], [2, 1], [1, 1], [1, 1]]);
    expect(fires([{ stands: "cairn" }, "pick", "pick", "pick"], game)).toEqual([[1, 1], [2, 1], [2, 1], [2, 1]]);
  });
});

describe("Just the One", () => {
  const { dealt, state } = runOf("just-the-one");
  const FOE: readonly FoePut[] = [{ key: "bear", stilled: true, full: 900 }];
  /** The cards of `hand`, the first of them laid at block `at` over what stands. */
  const first = (hand: Row, at: number): FoeFight & { readonly uid: number } => {
    const f = foeFight(FOE, hand, { game: dealt, meadow: true, lit: true, len: 8 });
    const uid = f.uids.find((u) => u !== null && read(f.s, dealt).enc.piles.hand.some((h) => h.uid === u))!;
    return { ...f, uid, payload: `${uid}@${at}` };
  };
  const damage = (f: FoeFight) => asShown(f).hits.map(([, n]) => n);

  it("the card fires once for each card left in the hand, and what stands fires once", () => {
    expect(damage(first(["mattock", "brace", "brace", "brace"], 0))).toEqual([12, 12, 12]);
    expect(damage(first(["pick", "brace"], 0))).toEqual([5]);
    // A Twin Cairn standing before it is one more, and its own fire is one.
    expect(damage(first([{ stands: "guide" }, "pick", "brace", "brace"], 1))).toEqual([5, 5, 5]);
    // The last card of a hand has none behind it, so it does nothing.
    expect(damage(first(["pick"], 0))).toEqual([]);
  });
});

describe("Stop Hitting Yourself", () => {
  const { dealt } = runOf("stop-hitting-yourself");
  /** A bear that swipes once for 17, with health enough to stand through it, and the course's dark lit. */
  const SWIPES: readonly FoePut[] = [{ key: "bear", move: "Swipe", full: 900 }];
  const laid = (r: Row, foes: readonly FoePut[] = SWIPES): FoeFight => foeFight(foes, r, { game: dealt, meadow: true, lit: true, len: 8 });
  const back = (r: Row, foes?: readonly FoePut[]) => {
    const t = asShown(laid(r, foes));
    return { hits: t.hits.map(([, n]) => n), lost: t.lost };
  };
  const wall = (health: number) => ({ stands: { kind: "wall", health } }) as const;

  it("what her Guard stops goes back once, and what gets past it is not sent", () => {
    // Two Braces are 12 Guard under a 17.
    expect(back(["brace", "brace"])).toEqual({ hits: [12], lost: 5 });
    expect(back([null])).toEqual({ hits: [], lost: 17 });
  });
});
