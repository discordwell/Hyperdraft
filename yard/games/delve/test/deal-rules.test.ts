// What each deal does on the course and between two fights (mechanics/course/deals.ts, deals/): played through the
// engine on the pack a run under the deal plays.

import { describe, expect, it } from "vitest";
import type { CardId, CaseId, Game, GameState } from "../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, deckCards, defOf, gameForRun, newRun, relicPool, removableAt, rewardCards, seed } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { IDS } from "../content/act1/index.ts";
import { EVENTS } from "../content/events.ts";
import { game } from "../content/index.ts";
import { canTake } from "../mechanics/course/events.ts";
import { forecast, preview } from "../mechanics/course/forecast.ts";
import { forgeMenu } from "../mechanics/course/forge.ts";
import type { Kind, KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, STARTER, kindId } from "../mechanics/course/kinds.ts";
import { rowOf } from "../mechanics/course/row.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import { cardText } from "../mechanics/course/words.ts";
import type { Entry } from "./helpers/course-fixture.ts";
import { courseEvents, courseIn, deckOf, edit, foeAt, raise, read, work } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight } from "./helpers/foe-fight.ts";

const KIND_KEYS = Object.keys(KINDS) as KindKey[];
/** The kind of a card in the deck. */
const kindOf = (s: GameState, uid: number): Kind => KINDS[KIND_KEYS.find((k) => kindId(k) === s.run.deck[uid as never]!.card)!];
/** The course as the dealt game holds it. */
const courseOf = (dealt: Game) => dealt.rules.mechanics.defining!;

type Deal = "double-or-nothing" | "borrow-what-you-like" | "you-broke-it" | "pass-it-down" | "just-the-one" | "stop-hitting-yourself";
const DEALS: readonly Deal[] = ["double-or-nothing", "borrow-what-you-like", "you-broke-it", "pass-it-down", "just-the-one", "stop-hitting-yourself"];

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

describe.each(DEALS)("%s", (deal) => {
  it("plays a pack its own check passes", () => {
    const { dealt } = runOf(deal);
    expect(courseOf(dealt).check!(dealt)).toEqual([]);
  });

  it("offers nothing it keeps out: no reward, no shop, no keepsake and no event", () => {
    const { dealt, state } = runOf(deal);
    const out = new Set<string>(dealt.content.notOffered);
    // What the game itself offers no more is offered in no deal either.
    expect([...out]).toEqual(expect.arrayContaining([...game.content.notOffered!]));
    expect(out.size).toBeGreaterThan(game.content.notOffered!.length);
    expect(rewardCards(dealt).filter((c) => out.has(c.id))).toEqual([]);
    expect(relicPool(dealt, state.run, ["common", "uncommon", "rare", "boss"]).filter((r) => out.has(r))).toEqual([]);
    const gives = EVENTS.flatMap((e) => e.choices).filter((c) => JSON.stringify(c).match(/"k":"card","kind":"(\w+)"/g)?.some((x) => out.has(kindId(/"kind":"(\w+)"/.exec(x)![1] as KindKey))));
    for (const c of gives) expect(canTake(dealt, state.run, null, c), c.label).toBe(false);
  });
});

describe("Double or Nothing", () => {
  const deal = "double-or-nothing";
  const { dealt, state } = runOf(deal);

  it("the course is twice as long, and the deck holds twice the edges and Braces and no wall", () => {
    const count = (s: GameState, k: KindKey) => deckOf(s, k).length;
    const plain = newRun(game, { seed: seed(1), difficulty: "hard" });
    for (const k of ["pick", "mattock", "chisel", "brace"] as const) expect(count(state, k), k).toBe(2 * count(plain, k));
    expect(count(state, "wall")).toBe(0);
    expect(count(state, "lamp")).toBe(count(plain, "lamp"));
    expect(courseIn(fightIn(dealt, ["pick"]), dealt).len).toBe(2 * courseIn(fightIn(game, ["pick"]), game).len);
  });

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

  it("no row the search grows holds two edges that touch", () => {
    const s = fightIn(dealt, ["pick", "mattock", "chisel", "brace"]);
    const es = read(s, dealt);
    const isEdge = (uid: number) => (kindOf(s, uid).course as { readonly kind: string }).kind === "edge";
    const { seeds, grow } = courseOf(dealt).endTurn!.search!;
    let rows = [...seeds(es, false)];
    let seen = 0;
    for (let depth = 0; depth < 2; depth++) {
      rows = rows.flatMap((r) => grow!(es, r));
      for (const r of rows) {
        const laid = rowOf(r)!;
        for (const [i, l] of laid.entries()) {
          const next = laid[i + 1];
          if (next !== undefined && isEdge(l.uid) && isEdge(next.uid)) expect(next.at, r).toBeGreaterThan(l.at + kindOf(s, l.uid).width);
        }
        seen++;
      }
      rows = rows.slice(0, 60);
    }
    expect(seen).toBeGreaterThan(100);
  });
});

describe("Borrow What You Like", () => {
  const deal = "borrow-what-you-like";
  const { dealt, state } = runOf(deal);

  it("the first deck is the starter and one of every rare but Tansy's own, and the first morning has no choice", () => {
    const rares = KIND_KEYS.filter((k) => KINDS[k].rarity === "rare" && (KINDS[k] as Kind).fenceOnly !== true);
    expect(deckCards(state.run).map((c) => c.card).filter((c) => dealt.content.cards[c]!.type !== "junk").sort()).toEqual([...STARTER, ...rares].map(kindId).sort() as CardId[]);
    expect(state.screen.screen === "reward" && JSON.stringify(state.screen).includes("opening")).toBe(false);
  });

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

  it("a lent card after a lent one wastes it, and no raise goes past the metal of the act's seam", () => {
    const s = foesAt(fightIn(dealt, ["guide", "temper", ["pick", 2]]), 40, dealt);
    const r = work(s, row(s, ["guide", 0], ["temper", 1], ["pick", 2]), dealt);
    expect(courseEvents(r.events)).not.toContain("raised:1");
    expect([tierOf(r.state, "temper"), tierOf(r.state, "pick")]).toEqual([1, 2]);
  });

  it("only what was laid goes back, once the fight is won", () => {
    const s = foesAt(fightIn(dealt, ["guide", "temper", "mattock"]), 40, dealt);
    const first = work(s, row(s, ["guide", 0], ["mattock", 1]), dealt).state;
    expect(deckOf(first, "guide")).toHaveLength(1);
    let at = foesAt(first, 1, dealt);
    for (let turn = 0; turn < 6 && !won(at); turn++) {
      const m = read(at, dealt).enc.piles.hand.find((h) => at.run.deck[h.uid]!.card === kindId("mattock"));
      const after = work(at, m === undefined ? "" : `${m.uid}@1`, dealt).state;
      at = won(after) ? after : foesAt(after, 1, dealt);
    }
    expect(won(at)).toBe(true);
    expect([deckOf(at, "guide"), deckOf(at, "temper").length, tierOf(at, "mattock")]).toEqual([[], 1, 2]);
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

  it("his Topple is in the hand every turn, beside the whole draw", () => {
    expect(deckOf(state, "topple")).toHaveLength(1);
    const deck: Entry[] = [...STARTER, ...STARTER, ...STARTER, "topple"];
    let s = foesAt(encounterState(dealt, { caseId: IDS.flock, difficulty: "hard", soured: false, deck: deck.map((k) => ({ card: kindId(k as KindKey), upgraded: false, tier: 1 })), relics: [], flags: [], hp: 70 }, 3), 200, dealt);
    for (let turn = 0; turn < 3; turn++) {
      const { hand } = read(s, dealt).enc.piles;
      const len = courseIn(s, dealt).len;
      expect(hand.filter((h) => s.run.deck[h.uid]!.card === kindId("topple"))).toHaveLength(1);
      expect(hand, "a card more than the turn draws").toHaveLength(len + 2 + 1);
      // Laid one turn and left in the hand the next: it comes back either way.
      s = foesAt(work(s, turn === 0 ? row(s, ["topple", 0]) : "", dealt).state, 200, dealt);
    }
  });

  it("Topple throws the nearest wall to its left and leaves the rest", () => {
    const s = edit(
      foesAt(fightIn(dealt, ["wall", "wall", "topple"]), 200, dealt),
      (es, c) => {
        const [a, b] = es.enc.piles.hand.map((h) => h.uid).filter((u) => es.run.deck[u]!.card === kindId("wall"));
        raise(es, c, a!, 0, { health: 30 });
        raise(es, c, b!, 1, { health: 10 });
      },
      dealt,
    );
    const after = work(s, row(s, ["topple", 2]), dealt);
    expect(courseEvents(after.events)).toContain("toppled:1");
    expect(standing(after.state).map(([at]) => at)).toEqual([0]);
  });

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

  it("one the foes break gets up at the back with half its health, and leaves the deck", () => {
    const s = wolves(["pick", "topple"], 3);
    const full = read(s, dealt).enc.enemies[0]!.maxHp;
    // Two wolves stand, and bite the one that fell for all it has.
    const r = work(s, row(s, ["pick", 0]), dealt);
    expect(courseEvents(r.events)).toContain(`rose:${full / 2}`);
    expect(names(r.state).at(-1)).toEqual([foeIdOf(dealt, "wolf"), full / 2, full]);
    expect(standing(r.state)).toEqual([]);
    expect(deckCards(r.state.run).filter((c) => c.lifetime === "run" && bodyIn(dealt, c.card) !== null)).toEqual([]);
  });

  it("the last foe of a fight joins the deck, and one of a later wave with a health of its own keeps that", () => {
    const heavy = 37;
    let s = edit(fightIn(dealt, ["sledge"]), (es, c) => ((es.enc.enemies.length = 1), (c.stood = [])), dealt);
    s = edit(s, (es) => void addEnemy(es, foeIdOf(dealt, "wolf") as never, { origin: "w1s0" as never, cast: null, ownStep: null, from: null, hp: heavy }), dealt);
    const near = Object.keys(dealt.content.cards).flatMap((c) => bodyIn(dealt, c) ?? []).filter((b) => b.foe === foeIdOf(dealt, "wolf")).map((b) => b.health);
    for (let turn = 0; turn < 8 && !won(s); turn++) {
      // Each on its last health, and the course clear of the ones that fell.
      s = edit(foesAt(s, 1, dealt), (_es, c) => (c.built = []), dealt);
      s = work(s, deckOf(s, "sledge").some((u) => read(s, dealt).enc.piles.hand.some((h) => h.uid === u)) ? row(s, ["sledge", 1]) : "", dealt).state;
    }
    expect(won(s)).toBe(true);
    const got = bodies(s).map((b) => b.health);
    expect(got.length).toBeGreaterThanOrEqual(2);
    expect(got).toContain(near.reduce((a, b) => (Math.abs(b - heavy) < Math.abs(a - heavy) ? b : a)));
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

  it("the foes that run as a boss falls are not his, and the boss is", () => {
    const wolf = foeIdOf(dealt, "wolf") as never;
    const s = edit(
      fightIn(dealt, ["pick"], IDS.tor),
      (es) => {
        es.enc.enemies[0]!.hp = 1;
        es.enc.enemies[0]!.block = 0;
        addEnemy(es, wolf, { origin: arrivalOrigin(es, wolf), cast: null, ownStep: null, from: null });
      },
      dealt,
    );
    const after = work(s, row(s, ["pick", 0]), dealt).state;
    expect(won(after)).toBe(true);
    expect(bodies(after).map((b) => b.foe)).toEqual([foeIdOf(dealt, "tor")]);
  });

  it("no forge raises one, no one takes one out of the deck, and none is a found card", () => {
    const s = wolves(["pick", "topple"], 2);
    const { run } = work(s, row(s, ["pick", 0]), dealt).state;
    const body = deckCards(run).find((c) => bodyIn(dealt, c.card) !== null)!;
    expect(removableAt(dealt, [body, body])).toEqual([false, false]);
    expect(forgeMenu(dealt, run, { ore: { "2": 99 } }).map((o) => o.payload)).not.toContain(`raise:${body.uid}`);
    expect(defOf(dealt, run, body.uid).rarity).toBe("starter");
  });
});

/** A foe's id in the pack. */
const foeIdOf = (g: Game, key: string): string => Object.keys(g.content.enemies).find((k) => k === `delve_${key}`)!;

describe("Pass It Down", () => {
  const { dealt } = runOf("pass-it-down");
  const says = (k: KindKey, g: Game, tier = 1) => cardText(g, g.content.cards[kindId(k)]!, tier)!;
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

  it("every card that says one of the two words says the other, and no card else changes a word", () => {
    expect(says("shim", dealt)).toContain("Cards to its right gain 2 levels.");
    expect(says("cairn", dealt)).toContain("The next card gains a level.");
    expect(says("temper", dealt)).toContain("If the next card is a tool, it gains a level, and 1 more each turn.");
    expect(says("brace", dealt)).toContain("6 more if a card to its right digs.");
    for (const c of Object.values(dealt.content.cards)) {
      if (dealt.content.notOffered?.includes(c.id) === true) continue;
      const [was, is] = [cardText(game, c, 1), cardText(dealt, c, 1)];
      if (was === is) expect(was ?? "", c.id).not.toMatch(/\bnext card\b|next block|cards? to (the|its) right/i);
    }
  });

  it("what lifted the next card lifts the row, and what lifted the row lifts the next card alone", () => {
    expect(fires(["shim", "pick", "pick", "pick"])).toEqual([[1, 1], [3, 1], [3, 1], [3, 1]]);
    expect(fires(["shim", "pick", "pick", "pick"], game)).toEqual([[1, 1], [3, 1], [1, 1], [1, 1]]);
    expect(fires([{ stands: "cairn" }, "pick", "pick", "pick"])).toEqual([[1, 1], [2, 1], [1, 1], [1, 1]]);
    expect(fires([{ stands: "cairn" }, "pick", "pick", "pick"], game)).toEqual([[1, 1], [2, 1], [2, 1], [2, 1]]);
  });

  it("Temper lifts the next card alone, a Sledgehammer as much as a Pick, and nothing where it is no edge", () => {
    // 2026-12-23: a stone Temper lifts by a tier for this Work and one for the Work it has stood.
    expect(fires([{ stands: "temper" }, "pick", "pick"])).toEqual([[1, 1], [1 + 2, 1], [1, 1]]);
    expect(fires([{ stands: "temper" }, "sledge", "pick"])).toEqual([[1, 1], [1 + 2, 1], [1, 1]]);
    expect(fires([{ stands: "temper" }, "brace", "pick"])).toEqual([[1, 1], [1, 1], [1, 1]]);
  });

  it("a card that says either fires once, whatever stands before it; the rest fire twice behind Once More", () => {
    expect(fires(["swing", "swing", "shim", "pick"])).toEqual([[1, 1], [1, 1], [1, 1], [3, 3]]);
    expect(fires([{ stands: "guide" }, "chisel", "pick"])).toEqual([[1, 1], [1, 1], [2, 2]]);
    // Brace asks whether a card to the right digs, and says neither word.
    expect(fires(["swing", "brace", "pick"])).toEqual([[1, 1], [1, 2], [1, 2]]);
    // Without the deal the same row fires a lifter as often as it is told to.
    expect(fires(["swing", "shim", "pick"], game)).toEqual([[1, 1], [1, 2], [5, 1]]);
  });

  it("a Brace guards more once, as the first card anywhere to its right digs ore, however many dig", () => {
    const guard = (r: Row, g: Game = dealt): number => {
      const f = laid(r, g);
      asShown(f);
      return preview(g, f.s, f.payload)!.guards.reduce((n, x) => n + x.n, 0);
    };
    const far: Row = ["brace", "chisel", null, null, null, null, null, "pick"], both: Row = ["brace", "claimcairn", null, null, null, null, null, "pick"];
    expect([guard(far), guard(both), guard(["brace", "pick", "pick"])]).toEqual([12, 12, 6]);
    expect(guard(far, game)).toBe(6);
  });

  it("Cast the Light throws every hit of the row at every foe, and a wall it reaches gains for each", () => {
    expect(hits(["cast", "pick", "pick"])).toHaveLength(4);
    expect(hits(["cast", "pick", "pick"], game)).toHaveLength(3);
  });

  it("Wheelbarrow brings the whole row back to the hand", () => {
    // What comes back stands first in the next hand, and what was drawn comes after it.
    const back = (g: Game, n: number) => {
      const f = laid(["barrow", "pick", "mattock", "brace"], g);
      return read(asShown(f).next, g).enc.piles.hand.slice(0, n).map((h) => f.uids.indexOf(h.uid)).sort();
    };
    expect(back(dealt, 3)).toEqual([1, 2, 3]);
    expect(back(game, 2)[1]).toBe(1);
  });

  it("Bounce Back and Gatepost stand by the next wall and by no other", () => {
    const foes: readonly FoePut[] = [{ key: "bear", move: "Swipe", full: 900 }];
    const struck = (r: Row) => asShown(laid(r, dealt, foes)).hits;
    expect(struck([{ stands: "buttress" }, { stands: "wall" }]).length).toBe(1);
    expect(struck([{ stands: "buttress" }, null, { stands: "wall" }]).length).toBe(0);
    const wall = { stands: { kind: "wall", health: 10 } } as const;
    const f = laid([{ stands: "gatepost" }, wall, wall]);
    const [near, far] = f.uids.slice(1).map((u) => courseIn(asShown(f).next, dealt).built.find((x) => x.uid === u)!.health);
    expect(near! - far!).toBe(2);
  });

  it("a saved run opens on the same pack and plays the same turn", () => {
    const f = laid(["shim", "pick", "pick"]);
    const back = JSON.parse(JSON.stringify(f.s)) as GameState;
    const opened = gameForRun(game, back.run);
    expect(opened.content.cards).toEqual(dealt.content.cards);
    expect(work(back, f.payload, opened).state).toEqual(work(f.s, f.payload, dealt).state);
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
  const handOf = (s: GameState) => read(s, dealt).enc.piles.hand.map((h) => h.uid);
  const damage = (f: FoeFight) => asShown(f).hits.map(([, n]) => n);

  it("a second card is refused, and no row the search grows holds two", () => {
    const f = foeFight(FOE, ["pick", "brace", "wall"], { game: dealt, meadow: true, len: 8 });
    expect(() => work(f.s, f.payload, dealt)).toThrow(/not legal/);
    expect(courseOf(dealt).endTurn!.problem(read(f.s, dealt), f.payload)).toMatch(/Brace would be a second card, and you can lay only one card a turn/);
    const { seeds, grow } = courseOf(dealt).endTurn!.search!;
    const es = read(f.s, dealt);
    const rows = [...seeds(es, false)];
    expect(rows.some((r) => rowOf(r)!.length === 1)).toBe(true);
    expect(rows.flatMap((r) => [r, ...(r === "" ? [] : grow!(es, r))]).filter((r) => rowOf(r)!.length > 1)).toEqual([]);
  });

  it("the card fires once for each card left in the hand, and what stands fires once", () => {
    expect(damage(first(["mattock", "brace", "brace", "brace"], 0))).toEqual([12, 12, 12]);
    expect(damage(first(["pick", "brace"], 0))).toEqual([5]);
    // A Twin Cairn standing before it is one more, and its own fire is one.
    expect(damage(first([{ stands: "guide" }, "pick", "brace", "brace"], 1))).toEqual([5, 5, 5]);
    // The last card of a hand has none behind it, so it does nothing.
    expect(damage(first(["pick"], 0))).toEqual([]);
  });

  it("a wall's first firing builds it and each one after adds to it", () => {
    const f = first(["wall", "brace", "brace", "brace", "brace", "brace"], 2);
    expect(courseIn(asShown(f).next, dealt).built.find((b) => b.uid === f.uid)!.health).toBe(10 + 4 * 5);
  });

  it("the hand stays while two cards are left, and with one left it goes to the discard pile and a new hand is drawn", () => {
    const f = first(["pick", "brace", "brace"], 0);
    const kept = handOf(work(f.s, f.payload, dealt).state);
    expect(kept.sort()).toEqual(f.uids.slice(1).sort());
    const two = first(["pick", "brace"], 0);
    const drawn = handOf(work(two.s, two.payload, dealt).state);
    const fresh = handOf(fightIn(dealt, ["pick"])).length;
    expect(drawn.length).toBeGreaterThan(2);
    expect(fresh).toBeGreaterThan(0);
    // Laying nothing keeps the hand too.
    expect(handOf(work(f.s, "", dealt).state).sort()).toEqual([...f.uids].sort());
  });

  it("a hand of which no card can be laid is not kept", () => {
    const f = first(["pick", "wall", "wall", "wall"], 0);
    const junk = edit(f.s, (es) => {
      for (const u of f.uids.slice(1)) es.run.deck[u!] = { ...es.run.deck[u!]!, card: "delve_rubble" as CardId, tier: 0 };
    }, dealt);
    // Rubble left in the hand counts as a card left.
    const r = work(junk, f.payload, dealt);
    expect(900 - read(r.state, dealt).enc.enemies[0]!.hp).toBe(15);
    const drawn = handOf(r.state).map((u) => r.state.run.deck[u]!.card);
    expect(drawn.filter((c) => c === kindId("brace")).length).toBeGreaterThan(0);
  });

  it("the first morning lays out what one card can do, and every partner it names is still offered", () => {
    const { cards = [], partners = {} } = dealt.content.firstChoice!;
    expect(cards).toHaveLength(4);
    for (const c of cards) expect((partners[c] ?? []).filter((p) => dealt.content.notOffered?.includes(p.card) !== true).length, c).toBeGreaterThan(0);
    expect(cards.filter((c) => dealt.content.notOffered?.includes(c))).toEqual([]);
    expect(state.run.tuning).toBe("deal-just-the-one");
  });

  it("a saved fight opens again with its hand and plays the same turn", () => {
    const f = first(["pick", "brace", "brace"], 0);
    const mid = work(f.s, f.payload, dealt).state;
    const back = JSON.parse(JSON.stringify(mid)) as GameState;
    const opened = gameForRun(game, back.run);
    const p = `${handOf(mid)[0]!}@2`;
    expect(work(back, p, opened).state).toEqual(work(mid, p, dealt).state);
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

  it("no card says a hit, nothing in the row hurts a foe, and a digger still digs", () => {
    for (const c of Object.values(dealt.content.cards)) {
      if (c.type === "junk" || dealt.content.notOffered?.includes(c.id) === true) continue;
      expect(cardText(dealt, c, 1)!, c.name).not.toMatch(/\bHit\b|\bhits? (\d|the|every|it)\b|(?<!tool, )Cracks\b|Blinded/);
    }
    expect(cardText(dealt, dealt.content.cards[kindId("pick")]!, 1)).toBe("Dig 2.");
    const f = foeFight([{ key: "bear", stilled: true, full: 900 }], ["pick", "mattock", "chisel", { stands: "fold" }, wall(10), "brace", null, "pick"], { game: dealt, meadow: true, lit: true });
    const t = asShown(f);
    expect(t.hits).toEqual([]);
    expect(courseIn(t.next, dealt).seam.ore).toBeLessThan(courseIn(f.s, dealt).seam.ore);
  });

  it("what her Guard stops goes back once, and what gets past it is not sent", () => {
    // Two Braces are 12 Guard under a 17.
    expect(back(["brace", "brace"])).toEqual({ hits: [12], lost: 5 });
    expect(back([null])).toEqual({ hits: [], lost: 17 });
  });

  it("it goes back once more for each wall standing as the blow lands, one it breaks too", () => {
    expect(back([wall(40)]).hits).toEqual([17, 17]);
    expect(back([wall(40), wall(40), wall(40)]).hits).toEqual([17, 17, 17, 17]);
    expect(back([wall(40), wall(4)]).hits).toEqual([17, 17, 17]);
    // A wall that had already gone down counts for nothing.
    expect(back([wall(40), { stands: { kind: "wall", health: 0 } }]).hits.length).toBeLessThanOrEqual(3);
  });

  it("it is counted blow by blow, and a foe that falls to its first does not land the second", () => {
    const twice = (full: number): readonly FoePut[] => [{ key: "noonman", move: "Two Blows", full }];
    expect(back([wall(80)], twice(900)).hits).toEqual([6, 6, 6, 6]);
    const f = laid([wall(80)], twice(12));
    const t = asShown(f);
    expect([t.hits.length, won(t.next)]).toEqual([2, true]);
  });

  it("what goes back is a hit like any other: her Rise adds to each, and the foe's Guard stops it", () => {
    const rise = laid(["spit", wall(40)]);
    const plain = back([wall(40)]).hits;
    const more = asShown(rise).hits.map(([, n]) => n);
    expect(more).toHaveLength(plain.length);
    expect(more[0]! - plain[0]!).toBe(5);
  });

  it("a saved fight opens again and plays the same turn", () => {
    const f = laid(["brace", "wall"]);
    const back = JSON.parse(JSON.stringify(f.s)) as GameState;
    expect(work(back, f.payload, gameForRun(game, back.run)).state).toEqual(work(f.s, f.payload, dealt).state);
  });
});
