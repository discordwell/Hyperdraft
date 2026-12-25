// The course module over the fight (T4 unit course): its promises from section 16.2 of
// docs/yard/delve/mechanic/synthesis.md that the module holds (2, 6, 13, 14, 16, 20, 21, 23, and 1 and 7 through the
// engine), the rules it adds around the Work (rime, the draw, the first hand, the dark of each place), and the
// contract's X4b members as the course gives them (the forge between fights, a card's words on every screen, an event's
// words in the narration, frozen blocks). Its value at the search's leaf, and a player that reads it, are in
// value.test.ts (T4 round 3 moved them there, so the unit that owns value.ts owns its examples). T4 round 4 adds the
// three roads through the engine (9.0's mason and smith, promises 28 and 29), the forecast with Temper's lift (promise
// 30), Light the Room keeping its block (promise 33; LN99), a spike first in the first hand (promise 20, round 6), and
// the roads' words and rules. Each deliberate break is run through the same example as the module and shown caught.

import { describe, expect, it } from "vitest";
import type { EventBlock, Game, GameState, Mechanic } from "../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, cloneState, createLog, enemyPattern, hesitate, legalAction, legalActions, newRun, observe, payloadForecast, seed, step } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { course } from "../mechanics/course/index.ts";
import { forgeApply, forgeMenu } from "../mechanics/course/forge.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { forecast, forecastWork } from "../mechanics/course/forecast.ts";
import { rowView } from "../mechanics/course/data.ts";
import type { CourseState } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import type { Entry } from "./helpers/course-fixture.ts";
import { plantedCopy } from "./helpers/planted.ts";
import { COLOUR, FOE, RAVENOUS_STATUS, courseEvents, courseIn, deckOf, edit, fightOf, fixture, flat, foeAt, foeId, handKinds, inHand, raise, read, withCourse, withTuning, work } from "./helpers/course-fixture.ts";

/** The foes a step made lose their next move (core's `hesitate`, rule 56: its intent turned to Hesitate), in order. */
const hesitated = (events: readonly EventBlock[]): number[] => flat(events).flatMap((e) => (e.e === "intent" && e.hesitate === true ? [e.actor as number] : []));

const BRACES: readonly Entry[] = ["brace", "brace", "brace", "brace", "brace"];
const hp = (s: GameState) => s.run.hp;
const view = (s: GameState, game: Game = fixture) => {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error("not a fight");
  return v;
};
const hitsOnWren = (events: Parameters<typeof flat>[0]) => flat(events).filter((e) => e.e === "hit" && e.target.unit === "player");

/** A risk module that brings a Starving Wolf in at turn 2's start, as the noise's arrival comes (X4 ask 5). */
const arrives: Mechanic = {
  id: "arrives",
  role: "risk",
  secondWay: false,
  writes: ["arrivals"],
  tuning: {},
  rules: [],
  check: () => [],
  hooks: {
    turnStart: (es) => {
      if (es.enc.turn === 2) addEnemy(es, foeId("wolf"), { origin: arrivalOrigin(es, foeId("wolf")), cast: null, ownStep: null, from: null });
    },
  },
};

describe("promise 2: a card's width is its only cost", () => {
  it("promise 2: no card is played alone: the course refuses every play, so the only action is to Work", () => {
    const s = fightOf("pack", ["pick", "mattock", "chisel", "wall", "lamp", "brace"]);
    expect(legalActions(fixture, s).filter((l) => l.action.t !== "endTurn")).toEqual([]);
    const es = read(s);
    for (const h of es.enc.piles.hand) expect(course.canPlay!(es, courseIn(s) as never, h.uid, { cost: 1, keywords: [], effect: [] })).toMatch(/laid on a block/);
  });

  it("promise 2: a Mattock is refused where it has no two touching free blocks", () => {
    const s = fightOf("pack", ["mattock", ...BRACES]);
    const [m] = inHand(s, "mattock");
    expect(legalAction(fixture, s, `endTurn:${m}@3`)).toBeNull();
    expect(legalAction(fixture, s, `endTurn:${m}@2`)).not.toBeNull();
  });

  it("promise 2: the fight's screen has no energy, no Drunk and no spend limit, and no card shows a cost in energy", () => {
    const o = observe(fixture, fightOf("pack", ["pick", "mattock", ...BRACES]));
    const v = o.screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    expect(v.unused).toEqual(expect.arrayContaining(["energy", "drunk", "spendLimit"]));
    const text = renderObservation(o);
    expect(text).not.toMatch(/Energy|energy|Spend limit|Drunk/);
  });
});

describe("promise 13: the draw is two more than the course's blocks", () => {
  const twelve: readonly Entry[] = Array.from({ length: 12 }, () => "brace" as const);

  it("promise 13: hands of six, seven and eight on four, five and six blocks", () => {
    expect([fightOf("tor", twelve), fightOf("salttor", twelve), fightOf("halltor", twelve)].map((s) => [courseIn(s).len, read(s).enc.piles.hand.length])).toEqual([
      [4, 6],
      [5, 7],
      [6, 8],
    ]);
  });

  it("promise 13: a prop set on one turn makes the next hand one larger", () => {
    const deck: readonly Entry[] = ["prop", ...twelve.slice(1)];
    const s = [1, 2, 3, 4, 5, 6, 7, 8].map((seed) => fightOf("tor", deck, { seed })).find((x) => inHand(x, "prop").length > 0)!;
    const next = work(s, `${inHand(s, "prop")[0]}@0`).state;
    expect([courseIn(next).len, read(next).enc.piles.hand.length]).toEqual([5, 7]);
  });

  it("6.1's draw: what the chassis adds over its own draw (a relic's, a status's) is kept on top of the course's", () => {
    const s = fightOf("tor", twelve);
    const es = read(s);
    const base = fixture.content.tuning.draw;
    expect([base, base + 2].map((chassis) => course.draw!(es, courseIn(s) as never, chassis))).toEqual([courseIn(s).len + 2, courseIn(s).len + 4]);
  });

  it("F6's other way: a fixed draw of five on any course", () => {
    expect(read(fightOf("tor", twelve, { game: withTuning({ draw: "fixed" }) })).enc.piles.hand).toHaveLength(5);
  });
});

describe("promise 6: hits meet Guard first, then walls, the nearest the foes first; batter doubles on walls; reach passes them", () => {
  /** Round 2's way, before T5 r1 closed forks walls (guard-first) and fell-turn (flat-wall-leaves): walls first, a flat wall keeps its block. */
  const ROUND_TWO = withTuning({ wallsFirst: true, wallFlat: "keeps" });

  // The caves, where no foe here is a night thing: a Digger strikes 8, a Mender batters 8, a Stair Watch reaches
  // 6. Two wood walls: block 1 with health 7, block 3 with health 1; each mends 3 at the Work, so 10 and 4. Guard 9.
  const opening = (game: Game = fixture) => {
    const s = fightOf("three", [["wall", 0], ["wall", 0], "brace", "brace", "brace", "brace"], { game });
    const [a, b] = deckOf(s, "wall");
    return edit(s, (es, c) => {
      raise(es, c, a!, 0, { health: 7 });
      raise(es, c, b!, 2, { health: 1 });
      es.enc.player.block = 9;
    }, game);
  };

  it("round 2's way, walls first: three hits, one of each kind, against two walls and Guard, with the forecast matching", () => {
    const s0 = opening(ROUND_TWO);
    const { state, events } = work(s0, "", ROUND_TWO);
    // The plain 8: the wall on block 3 takes 4 and lies flat, the wall on block 1 takes 4. The batter's 8 strikes the
    // standing wall (6 left) for 16: it takes 6 and lies flat, 3 of the 8 spent; 5 meet Guard. The reach's 6 passes
    // the walls: Guard takes its last 4, and 2 land.
    expect(hitsOnWren(events)).toEqual([
      { e: "hit", target: { unit: "player" }, amount: 8, attack: true, absorbed: 0, taken: 8 },
      { e: "hit", target: { unit: "player" }, amount: 8, attack: true, absorbed: 5, taken: 3 },
      { e: "hit", target: { unit: "player" }, amount: 6, attack: true, absorbed: 4 },
    ]);
    expect(courseEvents(events)).toEqual(["mended:3", "mended:3", "walled:4", "flat:1", "walled:4", "walled:6", "flat:1"]);
    expect(hp(s0) - hp(state)).toBe(2);
    expect(view(s0, ROUND_TWO).incoming.afterBlock).toBe(2);
    // Both lie flat and keep their blocks (round 2's flat wall).
    expect(courseIn(state, ROUND_TWO).built.map((b) => [b.at, b.health, b.flat])).toEqual([
      [0, 0, true],
      [2, 0, true],
    ]);
  });

  it("round 2's way: a wall hit to no health lies flat and keeps its block, takes no hit while flat, and what is left meets Guard", () => {
    const s = fightOf("three", [["wall", 0], ...BRACES], { game: ROUND_TWO });
    const [w] = deckOf(s, "wall");
    const s0 = edit(s, (es, c) => {
      raise(es, c, w!, 0, { health: 1 });
      es.enc.player.block = 9;
    }, ROUND_TWO);
    const { state, events } = work(s0, "", ROUND_TWO);
    // The wall mends 3 at the Work (4). The plain 8: the wall takes 4 and lies flat, 4 meet Guard (5 left). The batter's
    // 8 passes the flat wall: Guard takes 5, 3 land. The reach's 6 lands whole.
    expect(courseEvents(events)).toEqual(["mended:3", "walled:4", "flat:1"]);
    expect(hitsOnWren(events).map((e) => (e.e === "hit" ? [e.amount, e.absorbed] : null))).toEqual([
      [8, 4],
      [8, 5],
      [6, 0],
    ]);
    expect(hp(s0) - hp(state)).toBe(9);
    expect(courseIn(state, ROUND_TWO).built.map((b) => [b.at, b.health, b.flat])).toEqual([[0, 0, true]]);
  });

  it("promise 6: a reach hit passes a standing wall: a wall with health to spare takes the plain and the batter, and the reach lands", () => {
    const s = fightOf("three", [["wall", 0], ...BRACES]);
    const s0 = edit(s, (es, c) => raise(es, c, deckOf(s, "wall")[0]!, 0, { health: 50 }));
    const { state, events } = work(s0, "");
    // The wall mends 3 (53): the Digger's 8 and the Mender's batter (8, at twice) strike it; the Stair Watch's 6 passes it.
    expect(courseEvents(events)).toEqual(["mended:3", "walled:8", "walled:16"]);
    expect(courseIn(state).built.map((b) => [b.health, b.flat])).toEqual([[53 - 8 - 16, false]]);
    expect(hp(s0) - hp(state)).toBe(FOE.watch.hit);
  });

  it("promise 6: Guard first, and the walls take only what passes it, with the forecast matching", () => {
    const s0 = opening();
    const { state } = work(s0, "");
    // The plain 8 goes into Guard (1 left). The batter's 8: Guard takes 1, the walls the other 7 (4 and 10 health at
    // twice). The reach's 6 lands whole.
    expect(hp(s0) - hp(state)).toBe(6);
    expect(view(s0).incoming.afterBlock).toBe(6);
  });

  it("promise 18: a drystone wall at no health goes to the discard pile and frees its block", () => {
    const s = fightOf("pack", ["wall", ...BRACES]);
    const [w] = deckOf(s, "wall");
    const s0 = edit(s, (es, c) => raise(es, c, w!, 0, { health: 1 }));
    const { state } = work(s0, "");
    // Off the course and into the discard pile, which the next draw shuffled back: the wall is in the hand again.
    expect(courseIn(state).built).toEqual([]);
    expect(read(state).enc.piles.exhausted).not.toContain(w);
    expect(inHand(state, "wall")).toEqual([w]);
  });

  it("promise 18: a spike that is a wall lies flat and keeps its block", () => {
    const s = fightOf("pack", ["fold", ...BRACES]);
    const [f] = deckOf(s, "fold");
    // A Fold at health 1 with no drystone wall standing mends its own 5 at the Work (6), and two wolves' 7s knock it flat.
    const s0 = edit(s, (es, c) => raise(es, c, f!, 0, { health: 1 }));
    const { state } = work(s0, "");
    expect(courseIn(state).built.map((b) => [b.uid, b.at, b.health, b.flat])).toEqual([[f, 0, 0, true]]);
  });
});

describe("the seam (2.9)", () => {
  it("a fight's seam is its place's plain one, unless its case sets a longer one", () => {
    const t = courseTuning(fixture);
    expect(courseIn(fightOf("tor", BRACES)).seam).toEqual({ metal: t.seamMetal[0], ore: t.seamOre[0], start: t.seamOre[0] });
    expect(courseIn(fightOf("vein", BRACES)).seam).toEqual({ metal: 2, ore: 9, start: 9 });
  });
});

// What the Thaw freezes, and when, is in foe-thaw.test.ts.
describe("frozen blocks (2.8)", () => {
  it("a fight saved before 2026-12-22 holds how many were frozen, not which: they are the rightmost free ones, and they thaw at the start of the turn after", () => {
    const s = edit(fightOf("thaw", BRACES), (_es, c) => void (c.rime = { n: 2, until: 1 }));
    const [b] = inHand(s, "brace");
    expect(legalAction(fixture, s, `endTurn:${b}@3`)).toBeNull();
    expect(legalAction(fixture, s, `endTurn:${b}@1`)).not.toBeNull();
    expect(view(s).mech![COURSE]).toMatchObject({ blocks: [{ rime: false }, { rime: false }, { rime: true }, { rime: true }] });
    const thawed = edit(s, (es, c) => {
      es.enc.turn = 2;
      course.hooks.turnStart!(es, c as never);
    });
    expect(courseIn(thawed).rime).toEqual({ n: 0, until: 0 });
  });
});

describe("promise 14: each place's dark does one thing, and a lampstone lights every foe", () => {
  const lampDeck: readonly Entry[] = ["lamp", ...BRACES];
  const hidden = (s: GameState, game: Game = fixture) => view(s, game).enemies.map((e) => e.intentHidden === true);
  const lampUp = (s: GameState) => edit(s, (es, c) => raise(es, c, deckOf(s, "lamp")[0]!, 0));

  it("promise 14: on the meadow the foe behind the front is unread until a light stands", () => {
    const s = fightOf("pack", lampDeck);
    expect(hidden(s)).toEqual([false, true]);
    expect(hidden(lampUp(s))).toEqual([false, false]);
  });

  it("promise 14: in the caves an unlit night thing is Ravenous, and a light laid settles it before it acts", () => {
    const s = fightOf("salt", lampDeck);
    const stacks = (x: GameState) => read(x).enc.enemies.map((e) => (e.statuses as Record<string, number>)[RAVENOUS_STATUS] ?? 0);
    expect(stacks(s)).toEqual([courseTuning(fixture).ravenous, 0]);
    // The Lake Eel snaps 6, Ravenous 3 more; the Stair Watch reaches 6.
    expect(hp(s) - hp(work(s, "").state)).toBe(FOE.eel.hit + courseTuning(fixture).ravenous + FOE.watch.hit);
    const lit = work(s, `${inHand(s, "lamp")[0]}@0`).state;
    expect(hp(s) - hp(lit)).toBe(FOE.eel.hit + FOE.watch.hit);
    expect(stacks(lit)).toEqual([0, 0]);
  });

  it("promise 14: in the Old Country the starlight hides every intent until a light stands", () => {
    const s = fightOf("hall", lampDeck);
    expect(hidden(s)).toEqual([true, true]);
    expect(hidden(lampUp(s))).toEqual([false, false]);
  });

  it("the kit's colour (section 12): a fight whose flag the run holds is lit for the fight", () => {
    expect(hidden(fightOf("lit", lampDeck, { flags: [COLOUR] }))).toEqual([false]);
    expect(hidden(fightOf("lit", lampDeck))).toEqual([true]);
  });

  /**
   * The twins test (6.4 item 6): a Risen Stone behind the front picks its move unseen. Two states that differ only in
   * that pick read the same; once a light stands each shows the pick it already had, so lighting reveals and never
   * picks again. Returns whether the unlit twins read the same, and the moves each shows once lit. The light stands as
   * after the Work that set it down: it has fallen on each foe (a Risen Stone that shied then shows Hesitate, its own
   * pick at the Work after).
   */
  function twins(game: Game): { readonly same: boolean; readonly shown: readonly (string | undefined)[] } {
    const s = fightOf("stone", lampDeck, { game });
    const stone = read(s, game).enc.enemies[1]!;
    const other = stone.intent!.action === "grind" ? "crush" : "grind";
    const twin = cloneState(s);
    const te = read(twin, game).enc.enemies[1]!;
    te.intent = { ...te.intent!, action: other as never };
    te.cursor = { ...te.cursor, lastPick: other as never };
    const same = JSON.stringify(observe(game, s)) === JSON.stringify(observe(game, twin));
    const lit = (x: GameState) => view(edit(x, (es, c) => (raise(es, c, deckOf(x, "lamp")[0]!, 0), void (c.shied = es.enc.enemies.map((e) => e.uid))), game), game).enemies[1]!.intent?.action;
    return { same, shown: [lit(s), lit(twin), stone.intent!.action, other] };
  }

  it("promise 14: the twins test: an unread intent is the same hidden pick before and after it is lit", () => {
    const { same, shown } = twins(fixture);
    expect(same).toBe(true);
    expect(shown.slice(0, 2)).toEqual(shown.slice(2));
  });
});

describe("promise 27: the dark hides a foe's next move and never the order of its moves (rule light.order)", () => {
  // The module's part (T3 round 3, LN53; 2.11) and the text game's (LN67): the content sets `movesShown`, so each foe's
  // line in the text game is followed by its moves in order (harness unit HO closed ask T3-text-moves). The plate that
  // lists them on the fight screen is the graphics lane's (ask T3-moves-order).
  const PICKS = [...Array.from({ length: 9 }, () => ({ card: kindId("pick"), upgraded: true, tier: 1 })), { card: kindId("lamp"), upgraded: true, tier: 1 }];
  /** A fight of the pack at its start, with nine Picks and a Lampstone in hand: nothing is built, so no light stands. */
  const opening = (g: Game, caseId: string): GameState => encounterState(g, { caseId: caseId as never, difficulty: "regular", soured: false, deck: PICKS, relics: [], flags: [], hp: 70 }, 1000027);
  /** The Old Country's fights, as the pack holds them. */
  const hallFights = () => Object.values(pack.content.cases).filter((c) => c.act === 3);

  // 2026-12-22, the foes' round: the Lamp-eater and the Stone Hound picked theirs before it.
  it("promise 27: every foe of the Old Country keeps an order, and none picks its moves at random", () => {
    const picks = new Set<string>();
    for (const f of hallFights()) {
      const s = opening(pack, f.id);
      for (const e of read(s, pack).enc.enemies) if (enemyPattern(pack, s, e.uid)?.then.kind === "pick") picks.add(e.enemy);
    }
    expect([...picks]).toEqual([]);
  });
});

describe("promise 16: progress never falls", () => {
  /**
   * The meadow, two ore of four dug, a stone wall on block 3 at health 1 (6 once it mends). The front wolf knocks it off
   * the course, the back wolf's hit lands out of the dark, and at turn 2's start a wolf comes in. Returns the module's
   * progress before and after.
   */
  function across(m: Mechanic): { readonly before: number; readonly after: number; readonly foes: number } {
    const game = withCourse(m, fixture, arrives);
    const s = fightOf("pack", ["wall", ...BRACES], { game });
    const s0 = edit(s, (es, c) => {
      raise(es, c, deckOf(s, "wall")[0]!, 2, { health: 1 });
      c.dug = 2;
      c.seam.ore = 2;
    }, game);
    const at = (x: GameState) => m.progress!(read(x, game), courseIn(x, game) as never);
    const { state } = work(s0, "", game);
    expect(courseIn(state, game).built.some((b) => !b.flat)).toBe(false);
    return { before: at(s0), after: at(state), foes: read(state, game).enc.enemies.length };
  }

  it("promise 16: a wall knocked off the course and an arrival leave progress where it was", () => {
    expect(across(course)).toEqual({ before: 0.5, after: 0.5, foes: 3 });
  });

  it("section 3 and promise 22: Struck Lode's loose ore is ore dug, and the seam's progress does not read it", () => {
    const s = fightOf("tor", ["lode", ...BRACES]);
    const { state } = work(s, `${inHand(s, "lode")[0]}@0`);
    const c = courseIn(state);
    expect([c.loose, c.dug, course.progress!(read(state), c as never)]).toEqual([1, 0, 0]);
  });
});

describe("promise 20: a fight's first hand holds up to two built things, in the shuffle's order", () => {
  it("promise 20: the starter opens with its wall and its lampstone in every one of twenty shuffles where there is a foe behind the front", () => {
    const starter: readonly Entry[] = ["pick", "pick", "mattock", "chisel", "swing", "grain", "brace", "brace", "wall", "lamp"];
    for (let seed = 1; seed <= 20; seed++) expect(handKinds(fightOf("pack", starter, { seed }))).toEqual(expect.arrayContaining(["wall", "lamp"]));
  });

  // A3 r1: the pool's Hone is a move, so the built things these decks hold are walls, the Fold among them, Lampstones and Cairns.
  const BUILT = new Set<string>(["fold", "wall", "lamp", "cairn"].map((k) => kindId(k as KindKey)));
  const [WALL, LAMP] = (["wall", "lamp"] as const).map((k) => kindId(k) as string);

  /**
   * Over twenty shuffles of `deck` in the fixture's fight `key` (a hand of six on the meadow), the seeds whose hand is not the one the
   * rule deals (2.12, promise 20): the first two built things the shuffle gave, no light where it lights nothing, then the rest of the
   * pile in the shuffle's order.
   */
  function badHands(game: Game, deck: readonly Entry[], key = "pack", lightsNothing = false): number[] {
    const bad: number[] = [];
    for (let seed = 1; seed <= 20; seed++) {
      const log = createLog(true);
      const s = fightOf(key, deck, { seed, game, log });
      const order = flat(log.take()).find((e) => e.e === "shuffled")!;
      if (order.e !== "shuffled") throw new Error("no shuffle");
      const card = (u: number) => s.run.deck[u as never]!.card as string;
      const first = order.order.filter((u) => BUILT.has(card(u)) && !(lightsNothing && card(u) === LAMP)).slice(0, 2);
      const expected = [...first, ...order.order.filter((u) => !first.includes(u))].slice(0, 6);
      if (JSON.stringify(read(s, game).enc.piles.hand.map((h) => h.uid)) !== JSON.stringify(expected)) bad.push(seed);
    }
    return bad;
  }

  const FOLD_DECK: readonly Entry[] = ["fold", "wall", "lamp", "cairn", "cairn", "pick", "pick", "pick", "pick", "pick"];
  const NO_SPIKE: readonly Entry[] = ["wall", "lamp", "cairn", "cairn", "pick", "pick", "pick", "pick", "pick", "pick"];
  const TEMPERS: readonly Entry[] = ["temper", "wall", "lamp", "cairn", ["pick", 2], ["pick", 2], "pick", "pick", "brace", "brace"];
  // LN98 (2026-12-11, the maintainer): dealt first, Light the Room cost the starter 14.5 and 18.0 points of Hard runs won
  // on two seed sets, and Struck Lode 11.5; dealt as any other card, 0.0 and 5.0.
  const GROWERS: readonly Entry[] = ["lightroom", "lode", "wall", "lamp", "cairn", "pick", "pick", "pick", "pick", "pick"];

  // Regression (a stranger, 2026-12-23): a deck with Temper "opened every fight with nearly the same four cards", for Temper, and the Fold
  // with a wall, were dealt first in each.
  it("promise 20: the first two built things the shuffle gave open every fight, whatever spike the deck holds", () => {
    for (const deck of [NO_SPIKE, FOLD_DECK, TEMPERS, GROWERS]) expect([deck[0], badHands(fixture, deck)]).toEqual([deck[0], []]);
    for (const [k, deck] of [["fold", FOLD_DECK], ["temper", TEMPERS]] as const)
      expect(Array.from({ length: 20 }, (_, i) => handKinds(fightOf("pack", deck, { seed: i + 1 }))).filter((h) => !h.includes(k)).length, k).toBeGreaterThan(3);
  });

  // Regression (T5 r9 looker-first-timer F3; LN88): on the meadow the front foe stands in Wren's lamp, so in a one-foe
  // fight a light dealt first held a place in the hand and lit nothing; the King's fight with the sack is lit already.
  it("F3: a first hand on the meadow against one foe, or in a fight the sack lights, deals no light first", () => {
    expect(badHands(fixture, NO_SPIKE, "tor", true)).toEqual([]);
    expect(badHands(withTuning({ firstHand: 6 }), NO_SPIKE, "tor", true).length).toBeGreaterThan(0);
    const lampless = (key: string, flags: readonly string[] = []) => {
      let n = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const s = fightOf(key, ["lamp", "wall", "pick", "pick", "pick", "pick", "pick", "pick", "brace", "brace", "brace", "brace"], { seed, flags });
        const card = (u: number) => s.run.deck[u as never]!.card as string;
        const pile = read(s).enc.piles;
        if (pile.hand.some((h) => card(h.uid) === LAMP) && !pile.hand.some((h) => card(h.uid) === WALL)) n++;
      }
      return n;
    };
    // The wall, dealt first, is in every hand; the Lampstone in place of it in none.
    expect([lampless("tor"), lampless("lit", [COLOUR])]).toEqual([0, 0]);
  });
});

describe("promise 21: on the meadow an unlit foe hides its move, and Guard meets its hits; a night thing in the dark shies once", () => {
  /** Two Starving Wolves and Guard for the front one's bite, with a stone wall on block 1 (health 10, 15 once it mends) when `walled`: HP lost. */
  function darkHits(game: Game, walled: boolean): number {
    const s = fightOf("pack", ["wall", ...BRACES], { game });
    const s0 = edit(s, (es, c) => {
      if (walled) raise(es, c, deckOf(s, "wall")[0]!, 0, { health: 10 });
      es.enc.player.block = FOE.wolf.hit;
    }, game);
    return hp(s0) - hp(work(s0, "", game).state);
  }

  it("promise 21: the front wolf's hit takes the Guard, and the back wolf's lands on her, or on a wall when one stands", () => {
    expect(darkHits(fixture, false)).toBe(FOE.wolf.hit);
    expect(darkHits(fixture, true)).toBe(0);
  });

  // Regression (2026-12-22): who sleeps by the seam steps in front as the Work that woke it ends, so the front foe, whose
  // blow Wren had read, was in the dark as it struck.
  it("promise 21: a foe that another steps in front of stays in the light for that turn, and is in the dark from the next; Guard meets each", () => {
    const guarded = (s: GameState): GameState => edit(s, (es) => void (es.enc.player.block = 3 * FOE.wolf.hit));
    const stepped = edit(guarded(fightOf("pack", BRACES)), (es) => void addEnemy(es, foeId("wolf"), { origin: arrivalOrigin(es, foeId("wolf")), cast: null, ownStep: null, from: null, at: 0 }));
    const read = (s: GameState): boolean[] => view(s).enemies.map((e) => e.intent !== null);
    const met = (t: { readonly events: readonly EventBlock[] }): number[] => hitsOnWren(t.events).map((e) => (e.e === "hit" ? e.absorbed : 0));
    const one = work(stepped, "");
    expect([read(stepped), met(one)]).toEqual([[true, true, false], [FOE.wolf.hit, FOE.wolf.hit]]);
    const next = guarded(one.state);
    expect([read(next), met(work(next, ""))]).toEqual([[true, false, false], [FOE.wolf.hit, FOE.wolf.hit, FOE.wolf.hit]]);
  });

  it("promise 21: a Lampstone laid: the back wolf shies, and its next hit meets Guard; a second light shies nothing", () => {
    const s = fightOf("pack", ["lamp", "lamp", "brace", "brace", "brace", "brace"]);
    const back = foeAt(s, 1);
    const [first] = inHand(s, "lamp");
    const one = work(s, `${first}@0`);
    expect(hesitated(one.events)).toEqual([back]);
    expect(courseEvents(one.events)).toContain("shied:1");
    const s1 = edit(one.state, (es) => void (es.enc.player.block = 9));
    const two = work(s1, `${inHand(s1, "lamp")[0]}@1`);
    expect(hesitated(two.events)).toEqual([]);
    const backHit = flat(two.events).filter((e) => e.e === "hit" && e.target.unit === "player")[1];
    expect(backHit).toMatchObject({ absorbed: 2 });
  });

  /** A Lampstone laid against a wolf, a Digger and a wolf: the foes that shied. */
  function whoShies(game: Game): number[] {
    const s = fightOf("noon", ["lamp", ...BRACES], { game });
    return hesitated(work(s, `${inHand(s, "lamp", game)[0]}@0`, game).events);
  }

  it("promise 21: a Digger does not shy, nor the front foe: only the night thing behind", () => {
    const s = fightOf("noon", ["lamp", ...BRACES]);
    expect(whoShies(fixture)).toEqual([foeAt(s, 2)]);
  });

  it("2.11: outside the meadow no night thing shies: a Lampstone laid against two Lake Eels asks nothing", () => {
    const s = fightOf("eels", ["lamp", ...BRACES]);
    expect(hesitated(work(s, `${inHand(s, "lamp")[0]}@0`).events)).toEqual([]);
  });

  it("promise 21: a night thing that comes in to a standing light shies as it comes", () => {
    const game = withCourse(course, fixture, arrives);
    const s = fightOf("pack", ["lamp", ...BRACES], { game });
    const { state, events } = work(s, `${inHand(s, "lamp", game)[0]}@0`, game);
    const arrival = read(state, game).enc.enemies[2]!.uid;
    expect(hesitated(events)).toEqual([foeAt(s, 1, game), arrival]);
  });

  /** A Lampstone laid against two Starving Wolves with no Guard: the hits on Wren in that foes' turn. */
  function hitsAfterLamp(game: Game): number {
    const s = fightOf("pack", ["lamp", ...BRACES], { game });
    return hitsOnWren(work(s, `${inHand(s, "lamp", game)[0]}@0`, game).events).length;
  }

  it("promise 21: a night thing that shies loses its next move: the back wolf does not bite that foes' turn", () => {
    expect(hitsAfterLamp(fixture)).toBe(1);
  });

  // The light falls as it is built, left to right (T5 r1 finding F4): the wolf behind shies first, and the False Dawn after it
  // turns only the front wolf to stone, since the one behind has already lost its move.
  it("promise 21: a Lampstone and then a False Dawn in one Work: the wolf behind shies as the light falls, and the False Dawn stops the front wolf", () => {
    const s = fightOf("pack", ["lamp", "pail", ...BRACES]);
    const ev = courseEvents(work(s, `${inHand(s, "lamp")[0]}@0,${inHand(s, "pail")[0]}@1`).events);
    expect([ev.filter((e) => e === "stoned:1").length, ev.filter((e) => e.startsWith("shied")).length]).toEqual([1, 1]);
  });
});

describe("the forks' switches reach the module's rows (bible/forks.json)", () => {
  // A switch the module does not read would play every arm as the rule as decided, and T5 would read a null difference.
  // Struck Lode keeps its block for the fight; Temper, set beside the course after its Work from T4 round 4, takes two
  // blocks only in the Work it is set.
  it("fork spike-bill's spike-two-blocks: a spike takes two touching free blocks in the row", () => {
    const deck: readonly Entry[] = ["lode", "temper", ...BRACES];
    const two = withTuning({ spikeWidth: 2 });
    const s = fightOf("tor", deck, { game: two });
    const [l] = inHand(s, "lode", two);
    const [t] = inHand(s, "temper", two);
    expect([legalAction(two, s, `endTurn:${l}@3`), legalAction(fixture, fightOf("tor", deck), `endTurn:${l}@3`)].map((x) => x !== null)).toEqual([false, true]);
    expect(legalAction(two, s, `endTurn:${l}@0,${t}@1`)).toBeNull();
    const { state } = work(s, `${l}@0,${t}@2`, two);
    // A3 r1 (bold B1): Temper keeps its two blocks too.
    expect(courseIn(state, two).built.map((b) => [b.card, b.at, b.width])).toEqual([[kindId("lode"), 0, 2], [kindId("temper"), 2, 2]]);
  });
});

describe("where the course's cards go, through the engine", () => {
  it("2.6: a used-up Set a Prop leaves the fight for the exhausted pile, not the discard pile", () => {
    const s = fightOf("tor", ["prop", ...BRACES]);
    const prop = inHand(s, "prop")[0]!;
    const piles = read(work(s, `${prop}@0`).state).enc.piles;
    expect([piles.exhausted.includes(prop), piles.discard.includes(prop), piles.unseen.includes(prop)]).toEqual([true, false, false]);
  });

  it("section 3: a toppled wall goes to the discard pile and comes round again", () => {
    const s = fightOf("tor", [["wall", 1], "topple", ...BRACES]);
    const [w] = deckOf(s, "wall");
    const s0 = edit(s, (es, c) => raise(es, c, w!, 0, { health: 10 }));
    const piles = read(work(s0, `${inHand(s0, "topple")[0]}@1`).state).enc.piles;
    expect(piles.exhausted.includes(w!)).toBe(false);
    expect([...piles.discard, ...piles.unseen, ...piles.hand.map((h) => h.uid)]).toContain(w);
  });
});

describe("promises 1 and 7 through the engine", () => {
  const order = (events: Parameters<typeof flat>[0]) => flat(events).flatMap((e) => (e.e === "hit" && e.target.unit === "enemy" ? ["hit"] : e.e === "mech" && e.by === COURSE && e.ev === "built" ? ["built"] : []));

  it("promise 1: a turn end's events come in block order, and two orders of one hand give different numbers", () => {
    const s = fightOf("tor", ["pick", "wall", "brace", "brace", "brace", "brace"]);
    const [p] = inHand(s, "pick");
    const [w] = inHand(s, "wall");
    expect(order(work(s, `${p}@0,${w}@1`).events)).toEqual(["hit", "built"]);
    expect(order(work(s, `${w}@0,${p}@1`).events)).toEqual(["built", "hit"]);
    const t = fightOf("tor", ["chisel", "pick", "brace", "brace", "brace", "brace"]);
    const [c] = inHand(t, "chisel");
    const [q] = inHand(t, "pick");
    const dealt = (row: string) => flat(work(t, row).events).flatMap((e) => (e.e === "hit" && e.target.unit === "enemy" ? [e.amount] : []));
    expect([dealt(`${c}@0,${q}@1`), dealt(`${q}@0,${c}@1`)]).toEqual([
      [5, 8],
      [5, 5],
    ]);
  });

  it("promise 7: ore dug on the face goes to the pack as the fight is won", () => {
    const s = fightOf("wolf", ["mattock", "pick", "chisel", "brace", "brace", "brace"]);
    const uid = (x: GameState, k: KindKey) => inHand(x, k)[0]!;
    // Turn 1: the Mattock hits the wolf for 12; the stone Pick on the face (block 4) digs 2 of the seam's 4.
    const one = work(s, `${uid(s, "mattock")}@0,${uid(s, "pick")}@3`);
    expect(courseEvents(one.events)).toContain("dug:2");
    // Turn 2: Mattock 12, Pick 5 and Chisel 5 take the wolf's last 18.
    const two = work(one.state, `${uid(one.state, "mattock")}@0,${uid(one.state, "pick")}@2,${uid(one.state, "chisel")}@3`);
    expect(two.state.run.lastEncounter?.result).toBe("victory");
    expect(two.state.run.mech?.[COURSE]).toEqual({ ore: { 2: 2 } });
  });

  it("F4's other way: under `seamPays` \"whole\" a seam dug in part pays nothing; loose ore always pays", () => {
    // The close reads the fight it closes (a fight chosen on the map pays more), so it is given the fight's own sim.
    const close = (game: Game, c: Partial<CourseState>) => {
      const s = fightOf("wolf", BRACES, { game });
      return course.run!.close(read(s, game), { ...courseIn(s, game), ...c } as never, { ore: { 2: 1 } });
    };
    const whole = withTuning({ seamPays: "whole" });
    expect(close(fixture, { dug: 2, loose: 1 })).toEqual({ ore: { 2: 4 } });
    // 2026-12-22: what went up in Burst the Vein's blast is not paid.
    expect(close(fixture, { dug: 2, loose: 1, burnt: 3 })).toEqual({ ore: { 2: 1 } });
    expect(close(whole, { dug: 2, loose: 1 })).toEqual({ ore: { 2: 2 } });
    expect(close(whole, { dug: 4, loose: 1, seam: { metal: 2, ore: 0, start: 4 } })).toEqual({ ore: { 2: 6 } });
  });
});

/** The hits a step dealt to foes, in order. */
const foeHits = (events: readonly EventBlock[]): number[] => flat(events).flatMap((e) => (e.e === "hit" && e.target.unit === "enemy" ? [e.amount] : []));

/**
 * 9.0's mason (seed 2's rows; three drystone walls under a bluesilver Fold: a card laid next to a wall mends it, or has it
 * hit, for 6 times 8, 48), on the fixture's caves fight against the Great Tor, whose 999 health keeps
 * the fight going. The deck is what the rows lay: three bluesilver walls, a bluesilver Fold, Mattock and Chisel, and a
 * Once More, seven cards on a five-block course, so every one is in hand. Turn 1 lays two walls, the Mattock and
 * the Chisel; turn 2 the Fold, a Once More and the third wall under it; turn 3 a Once More before that wall.
 */
function mason(game: Game = fixture): { readonly hits: readonly number[][]; readonly events: readonly string[][] } {
  const deck: readonly Entry[] = [["wall", 2], ["wall", 2], ["wall", 2], ["fold", 2], ["mattock", 2], ["chisel", 2], "swing"];
  const s0 = fightOf("salttor", deck, { game });
  const [w1, w2, w3] = deckOf(s0, "wall");
  const one = work(s0, `${w1}@0,${w2}@1,${inHand(s0, "mattock", game)[0]}@2,${inHand(s0, "chisel", game)[0]}@4`, game);
  const two = work(one.state, `${deckOf(s0, "fold")[0]}@2,${inHand(one.state, "swing", game)[0]}@3,${w3}@4`, game);
  const three = work(two.state, `${inHand(two.state, "swing", game)[0]}@3`, game);
  return { hits: [one, two, three].map((x) => foeHits(x.events)), events: [one, two, three].map((x) => courseEvents(x.events)) };
}

/** 9.0's smith: its deck, its first state, and the rows of its two turns (Temper set on block 1 on turn 1, where it stays: A3 r1, bold B1). */
function smithRows(game: Game = fixture) {
  const deck: readonly Entry[] = ["temper", "grain", ["chisel", 2], ["pick", 2], ["mattock", 2], "swing", ["pick", 2]];
  const s0 = fightOf("salttor", deck, { game });
  const [p1, p2] = deckOf(s0, "pick");
  const temper = deckOf(s0, "temper")[0]!;
  const row1 = `${temper}@0,${inHand(s0, "grain", game)[0]}@1,${inHand(s0, "chisel", game)[0]}@2,${p1}@3`;
  const one = work(s0, row1, game);
  const mattock = inHand(one.state, "mattock", game)[0]!;
  const row2 = `${mattock}@1,${inHand(one.state, "swing", game)[0]}@3,${p2}@4`;
  return { s0, temper, row1, one, mattock, row2 };
}

/**
 * 9.0's smith (seed 1's rows), on the same fight: the starter's edges raised, so Temper on block 1 reads the Chisel and
 * the Pick to its right. Turn 1 lays Temper, Staircase, a bluesilver Chisel and a bluesilver Pick; turn 2 a
 * bluesilver Mattock on blocks 2 and 3 (Temper keeps block 1: A3 r1, bold B1), a Once More and the other bluesilver
 * Pick on the face.
 */
function smith(game: Game = fixture) {
  const { temper, one, row2 } = smithRows(game);
  const two = work(one.state, row2, game);
  const c = courseIn(one.state, game);
  return {
    hits: [foeHits(one.events), foeHits(two.events)],
    events: [courseEvents(one.events), courseEvents(two.events)],
    temper: c.built.filter((b) => b.uid === temper).map((b) => [b.at, b.width]),
    free: rowView(read(one.state, game), c).free[0],
  };
}

describe("promises 28 and 29 through the engine: 9.0's mason and smith, under round 6 and LN92", () => {
  // The Fold laid on block 3 has the wall to its left hit for 24 (two other walls), and the Once More to the Fold's
  // right has the Fold hit for 24. On turn 3 the Once More stands between the Fold and the third wall: the Fold hits for
  // 48 and the wall is mended 48.
  it("promise 28: the mason's turns: the Fold laid has the wall to its left hit, the Once More the Fold; with three walls the Once More between two has one hit for 48 and mends the other 48", () => {
    const { hits, events } = mason();
    expect(hits).toEqual([[18, 8], [24, 24], [48]]);
    // Each wall mends its own 8 at each fire, and strikes for none of it: the third fires twice after the Once More.
    expect(events[1]!.filter((e) => /^(built|rang|mended)/.test(e))).toEqual(["mended:8", "mended:8", "built:1", "rang:1", "built:1", "mended:8"]);
    expect(events[2]!.filter((e) => e.startsWith("mended"))).toEqual(["mended:8", "mended:8", "mended:8", "mended:48", "mended:8", "mended:8"]);
  });

  // LN92 (4) (2026-12-11): Temper's Work of setting is a fork between never and often. As decided since A3 r1 ("whole";
  // bold B1, LN167 R1: no wait) it lifts the two edges it counts to its right their whole three tiers (`temperPer` 1, the A3
  // r1 fixer's step): the Chisel and the Pick hit 36 and 60 (Staircase gives its first card none since 2026-12-22, its second a
  // tier). "fewer" (the rule before) 12 and 36, round 6's "waits" 8 and 24. Turn 2 is the same on each: two edges it counts laid to its right, 3 tiers, the Mattock 74, the Pick digs the
  // seam's 6 ore and then hits 36. Past roots-metal a tier adds 12 M (promise 4; A1 r1 verifier finding 7).
  it("promise 29: the smith's turns on each of temper-step's settings of the Work it is set: 36 and 60 as decided (whole), 12 and 36 one step fewer, 8 and 24 waiting; then 74, 6 ore and 36", () => {
    const run = (temperSet: "fewer" | "waits" | "whole") => smith(withTuning({ temperSet }));
    expect(run("fewer").hits).toEqual([[12, 36], [74, 36]]);
    expect(run("waits").hits).toEqual([[8, 24], [74, 36]]);
    expect(run("whole").hits).toEqual([[36, 60], [74, 36]]);
    const r = smith();
    expect(r.hits).toEqual(run("whole").hits);
    // Set, it rings, and it keeps block 1 for the fight (A3 r1, bold B1): no beside event, and the block is held at turn 2.
    expect(r.events[0]!.filter((e) => /^(built|rang|beside)/.test(e))).toEqual(["built:1", "rang:1"]);
    expect([r.temper, r.free]).toEqual([[[0, 1]], false]);
    // On its block it rings in a Work it lifts an edge.
    expect(r.events[1]!.filter((e) => /^(rang|dug)/.test(e))).toEqual(["rang:1", "dug:6"]);
  });

  // The T4 r4 verifier's break D6: the Work in play reads the game's starter tier (data.ts `workRules`), and an edge at
  // that tier is not counted. work.test's port sets its own, so this holds the one the engine passes.
  it("promise 29: Temper on its block lifts a bluesilver Pick to its right and rings, and leaves a stone Pick, at the starter's tier, at its own tier and silent", () => {
    const secondWork = (pick: Entry) => {
      const s0 = fightOf("salttor", ["temper", pick, "brace", "brace", "brace"]);
      const one = work(s0, `${deckOf(s0, "temper")[0]}@0`);
      const two = work(one.state, `${inHand(one.state, "pick")[0]}@1`);
      const fired = flat(two.events).flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "fired" ? [e.n] : []));
      return { fired, rang: courseEvents(two.events).filter((e) => e.startsWith("rang")) };
    };
    expect(secondWork(["pick", 2])).toEqual({ fired: [1, 3], rang: ["rang:1"] });
    expect(secondWork("pick")).toEqual({ fired: [1, 1], rang: [] });
  });
});

/**
 * Promise 30's example on a forecast `fc`: for each of 9.0's rows above (the smith's two turns, the mason's second), the
 * forecast's events are the Work's own, in order: each fire with its tier, each hit, dig, ring and wall; and the smith's
 * Mattock fires higher when a second edge it counts is laid to its right. Returns what differs; empty when the forecast
 * holds.
 */
function promise30(fc: typeof forecastWork): string[] {
  const wrong: string[] = [];
  const said = (events: readonly EventBlock[]) => flat(events).flatMap((e) => (e.e === "mech" && e.by === COURSE ? [`${e.ev}:${e.n}`] : e.e === "hit" && e.target.unit === "enemy" ? [`hit:${e.amount}`] : []));
  const check = (name: string, s: GameState, row: string, game: Game = fixture) => {
    const f = fc(game, s, row);
    if (f === null) return void wrong.push(`${name}: no forecast`);
    const forecast = said(f.events);
    if (!forecast.some((e) => e.startsWith("hit:"))) wrong.push(`${name}: the forecast hits nothing`);
    const did = said(work(s, row, game).events).slice(0, forecast.length);
    if (JSON.stringify(forecast) !== JSON.stringify(did)) wrong.push(`${name}: forecast ${forecast.join(" ")} | Work ${did.join(" ")}`);
  };
  const smithed = smithRows();
  check("the smith's turn 1", smithed.s0, smithed.row1);
  check("the smith's turn 2", smithed.one.state, smithed.row2);
  const deck: readonly Entry[] = [["wall", 2], ["wall", 2], ["wall", 2], ["fold", 2], ["mattock", 2], ["chisel", 2], "swing"];
  const m0 = fightOf("salttor", deck);
  const [w1, w2, w3] = deckOf(m0, "wall");
  const m1 = work(m0, `${w1}@0,${w2}@1,${inHand(m0, "mattock")[0]}@2,${inHand(m0, "chisel")[0]}@4`).state;
  check("the mason's turn 2", m1, `${deckOf(m0, "fold")[0]}@2,${inHand(m1, "swing")[0]}@3,${w3}@4`);
  // A prefix of a row is not final for its edges while Temper stands on its block: the Mattock alone is one edge it counts
  // to its right, a tier; with the Pick laid to its right too, two, 3 tiers (`temperPer` 1).
  const tierOf = (row: string) => {
    const f = fc(fixture, smithed.one.state, row);
    const uid = (u: number) => `${u}@`;
    // The Mattock's fire is the second (Temper's, on block 1, comes before it).
    return f === null || !row.startsWith(uid(smithed.mattock)) ? null : (flat(f.events).flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "fired" ? [e.n] : []))[1] ?? null);
  };
  const alone = tierOf(`${smithed.mattock}@1`);
  const withPick = tierOf(smithed.row2);
  if (alone !== 3 || withPick !== 5) wrong.push(`the Mattock activates at ${alone} alone and ${withPick} with a bluesilver Pick to its right, not 3 and 5`);
  return wrong;
}

describe("promise 30: the forecast shows each edge at the tier it will fire, Temper's lift in it", () => {
  it("promise 30: for 9.0's rows the forecast is the Work's own events, and an edge it counts added to the right lifts the edges before it", () => {
    expect(promise30(forecastWork)).toEqual([]);
  });
});

describe("the turn's end as the course lists and names it", () => {
  it("the menu is the empty Work and every one-card row; a longer row the menu leaves out is taken, and grows from it", () => {
    const s = fightOf("pack", ["pick", "mattock", "chisel", "brace", "brace", "brace"]);
    const es = read(s);
    const menu = course.endTurn!.menu(es);
    expect(menu[0]).toBe("");
    for (const p of menu) expect(course.endTurn!.problem(es, p)).toBeNull();
    const [m] = inHand(s, "mattock");
    const [c] = inHand(s, "chisel");
    const two = `${c}@0,${m}@1`;
    expect(menu).not.toContain(two);
    expect(course.endTurn!.problem(es, two)).toBeNull();
    expect(course.endTurn!.search.grow!(es, `${c}@0`)).toContain(two);
    expect(course.endTurn!.search.grow!(es, "")).toEqual([]);
    expect(course.endTurn!.problem(es, "pick")).toMatch(/is not a row/);
    expect(course.endTurn!.name(two, (u) => `card ${u}`)).toBe(`Work: card ${c} on 1, card ${m} on 2`);
    expect(course.endTurn!.cards(two)).toEqual([c, m]);
  });

  it("the text game prints the course, the seam, the dark and how to Work", () => {
    const text = renderObservation(observe(fixture, fightOf("pack", ["pick", ...BRACES])));
    expect(text).toContain("Blocks (the meadow, 4): 1 free | 2 free | 3 free | 4 free (the last block, where ore is dug)");
    expect(text).toMatch(/Seam: 4 bluesilver ore left; 0 dug this fight; dig it with Pick on block 4\./);
    expect(text).toContain("The foes behind the front are in the dark.");
  });
});

describe("promise 23: Keld's forge (the course's hub)", () => {
  // Two stone Picks, a bluesilver Pick, a stone Mattock, a stone Lampstone and a wood Brace, on the meadow (its seams bluesilver).
  const run = () => fightOf("pack", ["pick", "pick", ["pick", 2], "mattock", "lamp", ["brace", 0]]).run;

  it("promise 23: a bluesilver Pick is at bluesilver ore's metal and is not offered, and two bluesilver ore buy nothing", () => {
    expect(forgeMenu(fixture, run(), { ore: { 2: 3 } }).map((o) => o.payload)).not.toContain("raise:3");
    expect(forgeMenu(fixture, run(), { ore: { 2: 2 } })).toEqual([]);
  });

  it("promise 23: on the board of the meadow, three bluesilver ore raise a stone Pick to bluesilver, and the ore left raises again", () => {
    const board = cloneState(newRun(fixture, { seed: seed(3), difficulty: "regular" }));
    board.screen = { screen: "board" };
    board.run.day = 2;
    board.run.mech = { ...board.run.mech, [COURSE]: { ore: { 2: 6 } } };
    const [pick] = (Object.keys(board.run.deck).map(Number) as number[]).filter((u) => board.run.deck[u as never]!.card === kindId("pick"));
    expect(board.run.deck[pick as never]!.tier).toBe(1);
    const key = `mech:course:raise:${pick}`;
    const l = legalAction(fixture, board, key);
    if (l === null) throw new Error(`${key} is not offered`);
    const r = step(fixture, board, l.action, { events: true });
    if (!r.ok) throw new Error(`${key} was refused`);
    expect([r.state.run.deck[pick as never]!.tier, r.state.run.mech?.[COURSE], r.state.screen.screen]).toEqual([2, { ore: { 2: 3 } }, "board"]);
    expect(flat(r.events).filter((e) => e.e === "cardUpgraded")).toEqual([{ e: "cardUpgraded", card: pick }]);
    expect(legalAction(fixture, r.state, key)).toBeNull();
    // LN43: the visit raises while the ore lasts, so the three bluesilver ore left raise another card.
    expect(legalActions(fixture, r.state).some((x) => x.key.startsWith("mech:course:"))).toBe(true);
  });

  const names = (offers: readonly { readonly name: string }[]) => offers.map((o) => o.name.replace(/ #\d+/, ""));
  // The close reads the fight it closes (a fight chosen on the map pays more), so it is given the fight's own sim.
  const close = (key: string) => {
    const s = fightOf(key, BRACES);
    return course.run!.close(read(s), { ...courseIn(s), dug: 4 } as never, { ore: { 2: 1 } });
  };

  // Regression (T4 r2 verifier, finding 6): the pack held one count of ore and the forge priced and capped by the act, so
  // the meadow's ore bought roots-metal in the Old Country. 4.2: ore keeps its metal; roots-metal comes only from the Old
  // Country.
  it("promise 23 and 4.2: a fight won pays its seam's metal, and the meadow's ore raises no card past bluesilver, in any act", () => {
    expect([close("wolf"), close("salttor"), close("halltor")]).toEqual([{ ore: { 2: 5 } }, { ore: { 2: 1, 3: 4 } }, { ore: { 2: 1, 4: 4 } }]);
    const hall = cloneState(fightOf("halltor", [["pick", 3], ["mattock", 2], ["brace", 1]])).run;
    hall.act = 3 as never;
    expect(names(forgeMenu(fixture, hall, { ore: { 2: 8 } }))).toEqual(["Raise Brace to level 2"]);
    expect(names(forgeMenu(fixture, hall, { ore: { 4: 8 } }))).toEqual(["Raise Mattock+ to level 3", "Raise Pick++ to level 4", "Raise Brace to level 2"]);
  });

  it("promise 23: a tier costs less than one plain seam of its metal's place: three bluesilver, four lake-iron or six roots-metal ore, paid in the lowest metal that reaches it", () => {
    const r = fightOf("salttor", [["pick", 2], ["brace", 1]]).run;
    expect(forgeMenu(fixture, r, { ore: { 3: 3 } })).toEqual([]);
    expect(forgeMenu(fixture, r, { ore: { 3: 4 } }).map((o) => [o.name.replace(/ #\d+/, ""), o.price])).toEqual([["Raise Pick+ to level 3", "4 lake-iron ore"], ["Raise Brace to level 2", "4 lake-iron ore"]]);
    expect(forgeMenu(fixture, r, { ore: { 4: 5 } })).toEqual([]);
    expect(forgeMenu(fixture, r, { ore: { 2: 3, 4: 6 } }).map((o) => o.price)).toEqual(["6 roots-metal ore", "3 bluesilver ore"]);
    const s = cloneState(fightOf("salttor", [["pick", 2], ["brace", 1]]));
    const brace = deckOf(s, "brace")[0]!;
    expect(forgeApply({ game: fixture, state: s, log: createLog(false) }, { ore: { 2: 3, 4: 6 } }, `raise:${brace}`)).toEqual({ ore: { 2: 0, 4: 6 } });
    expect(s.run.deck[brace]!.tier).toBe(2);
  });

  it("promise 23: no card past the top tier is offered, and a payload the menu would not offer is refused", () => {
    const r = fightOf("halltor", [["pick", 4], "brace"]).run;
    expect(names(forgeMenu(fixture, r, { ore: { 4: 99 } }))).toEqual(["Raise Brace to level 2"]);
    const s = cloneState(fightOf("halltor", [["pick", 4], "brace"]));
    const sim = { game: fixture, state: s, log: createLog(false) };
    expect(() => forgeApply(sim, { ore: { 4: 99 } }, `raise:${deckOf(s, "pick")[0]}`)).toThrow(/does not take/);
    expect(() => forgeApply(sim, { ore: { 2: 2 } }, `raise:${deckOf(s, "brace")[0]}`)).toThrow(/does not take/);
  });

  // Regression (A1 r1 verifier finding 2; LN43, the owner: "no stage hardens Act 1 for the expert"): A1's one raise a
  // visit (ask T7-forge-one-piece) cut the owner-line player's Great Tor from 80 of 191 to 43 of 184 on Hard. A visit
  // raises while the ore lasts, as the run grows at the forge (LN95).
  it("LN43: a visit raises while the ore lasts, each raise at its own price, and stops when the ore cannot pay a tier", () => {
    const s = cloneState(fightOf("pack", ["pick", "pick", "mattock", "brace"]));
    const sim = { game: fixture, state: s, log: createLog(false) };
    const [a, b] = deckOf(s, "pick");
    const first = forgeApply(sim, { ore: { 2: 8 } }, `raise:${a}`);
    expect(first).toEqual({ ore: { 2: 5 } });
    expect(forgeMenu(fixture, s.run, first).map((o) => o.payload)).toContain(`raise:${b}`);
    const second = forgeApply(sim, first, `raise:${b}`);
    expect([second, s.run.deck[a!]!.tier, s.run.deck[b!]!.tier]).toEqual([{ ore: { 2: 2 } }, 2, 2]);
    expect(forgeMenu(fixture, s.run, second)).toEqual([]);
  });
});

describe("the course's words: a card's text from its course data, and the course's events", () => {
  const t = courseTuning(fixture);

  // Regression (A1 r1 verifier finding 16): course.draw, course.guard-first and course.face wrote "two", "twice" and "one
  // below" by hand, so a tuning that changed them left the rules saying the old numbers. The module rebuilt on other
  // numbers says the new ones.
  it("the rules' numbers are the tuning's: the draw, the batter and the dig's reach", async () => {
    const { course: other } = await plantedCopy<{ readonly course: Mechanic }>(new URL("../mechanics/course/index.ts", import.meta.url), [
      `import { COURSE_TUNING, courseTuning } from "./tuning.ts";`,
      `import { COURSE_TUNING as REAL, courseTuning } from "./tuning.ts";\nconst COURSE_TUNING = { ...REAL, drawOver: 3, batter: 3, digReach: 2 };`,
    ]);
    const text = (id: string) => other.rules.find((r) => r.id === id)!.text;
    expect(text("course.draw")).toContain("Each turn Wren draws three more cards than there are blocks.");
    expect(text("course.guard-first")).toContain("Batter strikes walls 3 times as hard");
    expect(text("course.face")).toContain("bluesilver ore takes level 0, lake-iron level 1 and roots-metal level 2");
  });
});

// ---- A1: the contract's members the course states (LN38, LN40) -------------------------------------------------------

describe("A1: the course states the contract's forecast, an event's about and what stands (LN38, LN40)", () => {

  // The contract's fire has a place from 0 (`mechanic.forecast`); a thing beside the course fires from none. The member
  // lists the fires on the course, and the module's own forecast keeps Temper's at -1 for the page's marks beside it
  // (ask A1-forecast-bounds asks the contract for a fire from no place).
  it("LN38: a fire beside the course is the module's own forecast's, at -1, and the member's fires on the course are the same", () => {
    // A3 r1 (bold B1): what stands beside the course is the Lampstone's.
    const s0 = fightOf("tor", ["lamp", ...BRACES]);
    const tp = inHand(s0, "lamp")[0]!;
    const one = work(s0, `${tp}@0`).state;
    const brace = inHand(one, "brace")[0]!;
    const said = payloadForecast(read(one), `${brace}@0`)!;
    expect(said.map((f) => [f.at, f.card])).toEqual([[0, brace]]);
    expect(forecast(fixture, one, `${brace}@0`)!.filter((f) => f.at >= 0)).toEqual(said.map((f) => ({ at: f.at, uid: f.card, tier: f.tier, times: f.times })));
    expect(forecast(fixture, one, `${brace}@0`)!.filter((f) => f.at < 0).map((f) => f.uid)).toEqual([tp]);
  });

  // LN40 (harness HH): the course keeps what stands in the exhausted pile, and the screen read a Cairn standing as
  // "Exhausted: 1"; a used-up card is spent.
  it("LN40: what stands on the course and beside it is counted apart from the spent, and a used-up card is spent", () => {
    const s = fightOf("pack", ["wall", "prop", "lamp", "brace", "brace", "brace"]);
    const [wall, prop, lamp] = [inHand(s, "wall")[0]!, inHand(s, "prop")[0]!, inHand(s, "lamp")[0]!];
    const after = work(s, `${wall}@0,${prop}@1,${lamp}@2`).state;
    const c = courseIn(after);
    const v = view(after);
    const exhausted = v.exhausted.map((x) => x.uid);
    expect(exhausted).toContain(prop);
    expect(v.standing).toEqual(exhausted.filter((u) => c.built.some((b) => b.uid === u)));
    expect(v.standing).toContain(lamp);
    expect(v.standing).not.toContain(prop);
    expect(renderObservation(observe(fixture, after))).toContain(`Exhausted: ${exhausted.length - v.standing!.length}. Standing: ${v.standing!.length}.`);
  });
});

// ---- A1: the card words the slice's asks wanted ------------------------------------------------------------------
