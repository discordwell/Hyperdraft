// The course module over the fight (T4 unit course): its promises from section 16.2 of
// docs/yard/delve/mechanic/synthesis.md that the module holds (2, 6, 13, 14, 16, 20, 21, 23, and 1 and 7 through the
// engine), the rules it adds around the Work (rime, the draw, the first hand, the dark of each place), and the
// contract's X4b members as the course gives them (the forge between fights, a card's words on every screen, an event's
// words in the narration, rime as an enemy's word). Its value at the search's leaf, and a player that reads it, are in
// value.test.ts (T4 round 3 moved them there, so the unit that owns value.ts owns its examples). T4 round 4 adds the
// three roads through the engine (9.0's mason and smith, promises 28 and 29), the forecast with Temper's lift (promise
// 30), Light the Room keeping its block (promise 33; LN99), a spike first in the first hand (promise 20, round 6), and
// the roads' words and rules. Each deliberate break is run through the same example as the module and shown caught.

import { describe, expect, it } from "vitest";
import type { CardUid, EventBlock, Game, GameState, Mechanic, PatternDef } from "../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, cloneState, createLog, enemyPattern, hesitate, legalAction, legalActions, newRun, observe, payloadForecast, seed, step } from "../../../packages/core/src/index.ts";
import { narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { FIGHTS, PLACE_NAMES, fightId } from "../content/fights.ts";
import { foeId as packFoe } from "../content/foes.ts";
import { course } from "../mechanics/course/index.ts";
import { forgeApply, forgeMenu } from "../mechanics/course/forge.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../mechanics/course/kinds.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { courseText } from "../mechanics/course/words.ts";
import { forecast, forecastWork } from "../mechanics/course/forecast.ts";
import { rowView } from "../mechanics/course/data.ts";
import type { CourseState } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import type { Entry } from "./helpers/course-fixture.ts";
import { STARTER_TIER } from "./helpers/fake-port.ts";
import { plantedCopy } from "./helpers/planted.ts";
import { COLOUR, FOE, RAVENOUS_STATUS, courseEvents, courseIn, deckOf, edit, fightOf, fixture, flat, foeAt, foeId, handKinds, inHand, raise, read, withCard, withCourse, withTuning, work } from "./helpers/course-fixture.ts";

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
    for (const h of es.enc.piles.hand) expect(course.canPlay!(es, courseIn(s) as never, h.uid, { cost: 1, keywords: [], effect: [] })).toMatch(/laid on the course/);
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

describe("rime (2.8): a foe's rime freezes the rightmost free blocks through Wren's next turn", () => {
  it("the Thaw's Frost Breath freezes blocks 3 and 4 for the next turn", () => {
    const s = fightOf("thaw", ["pick", ...BRACES]);
    const { state, events } = work(s, "");
    expect(courseEvents(events)).toContain("rimed:2");
    expect(courseIn(state).rime).toEqual({ n: 2, until: 2 });
    const [b] = inHand(state, "brace");
    expect(legalAction(fixture, state, `endTurn:${b}@3`)).toBeNull();
    expect(legalAction(fixture, state, `endTurn:${b}@1`)).not.toBeNull();
    expect(view(state).mech![COURSE]).toMatchObject({ blocks: [{ rime: false }, { rime: false }, { rime: true }, { rime: true }] });
  });

  it("rime thaws at the start of the turn after, and two rimes in one foes' turn add up", () => {
    const s = edit(fightOf("thaw", BRACES), (es, c) => {
      const hit = { amount: 5, attack: true, flags: ["rime:2"], source: { src: "enemy" as const, enemy: foeAt(fightOf("thaw", BRACES), 0) } };
      course.beforeBlock!(es, c as never, hit);
      course.beforeBlock!(es, c as never, hit);
    });
    expect(courseIn(s).rime).toEqual({ n: 4, until: 2 });
    const thawed = edit(s, (es, c) => {
      es.enc.turn = 3;
      course.hooks.turnStart!(es, c as never);
    });
    expect(courseIn(thawed).rime).toEqual({ n: 0, until: 0 });
  });

  it("X4b's enemy word: { op: \"mech\", id: \"course\", ev: \"rime\" } freezes as the hit word does, and says so", () => {
    const s = edit(fightOf("thaw", BRACES), (es, c) => course.enemyOp!.apply(es, c as never, "rime", 2, null));
    expect(courseIn(s).rime).toEqual({ n: 2, until: 2 });
    expect(course.enemyOp!.text("rime", 2)).toBe("freezes the 2 rightmost blocks of the course with nothing built on them for your next turn");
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

  it("break: `observe` showing an unlit foe's intent, caught by the twins test", () => {
    const planted: Mechanic = { ...course, observe: (es, s) => ({ ...(course.observe!(es, s) as object), intents: es.enc.enemies.map((e) => e.intent?.action ?? null) }) };
    expect(twins(withCourse(planted)).same).toBe(false);
  });
});

describe("promise 27: the dark hides a foe's next move and never the order of its moves (rule light.order)", () => {
  // The module's part (T3 round 3, LN53; 2.11) and the text game's (LN67): the content sets `movesShown`, so each foe's
  // line in the text game is followed by its moves in order (harness unit HO closed ask T3-text-moves). The plate that
  // lists them on the fight screen is the graphics lane's (ask T3-moves-order).
  const PICKS = [...Array.from({ length: 9 }, () => ({ card: kindId("pick"), upgraded: true, tier: 1 })), { card: kindId("lamp"), upgraded: true, tier: 1 }];
  /** A fight of the pack at its start, with nine Picks and a Lampstone in hand: nothing is built, so no light stands. */
  const opening = (g: Game, caseId: string): GameState => encounterState(g, { caseId: caseId as never, difficulty: "regular", soured: false, deck: PICKS, relics: [], flags: [], hp: 70 }, 1000027);
  /** The move a foe's plate lists first: its opener's first, then its cycle's. */
  const firstMove = (p: PatternDef) => p.opener[0] ?? (p.then.kind === "cycle" ? p.then.order[0] : null);

  /**
   * Every foe of the game's fights, at each fight's start, whose pattern repeats (a cycle): the ones that do not open on
   * the first move their plate lists, by fight and kind. Empty when every one opens on its first.
   */
  function offFirst(g: Game): string[] {
    const off: string[] = [];
    for (const id of Object.keys(g.content.cases)) {
      const s = opening(g, id);
      for (const e of read(s, g).enc.enemies) {
        const p = g.content.enemies[e.enemy]!.pattern;
        if (p.then.kind === "cycle" && e.intent?.action !== firstMove(p)) off.push(`${id}: ${e.enemy} opens on ${e.intent?.action}`);
      }
    }
    return off;
  }

  /** Whether `names` appear in `line` in that order. */
  const inOrder = (line: string, names: readonly string[]): boolean => {
    let from = 0;
    for (const n of names) {
      const at = line.indexOf(n, from);
      if (at < 0) return false;
      from = at + n.length;
    }
    return true;
  };

  /**
   * The text game's half: in each of the Old Country's fights at its start, unlit and with a Lampstone standing beside
   * the course, each foe's line is followed by its moves in the content's order. LN94 (2026-12-11, the maintainer; ask
   * T5-moves-first-turn): a foe that repeats its moves has its first marked next before it has moved, unread or not,
   * since it opens on that move whatever the dark hides (the content's `firstMoveShown`); once it has moved unread,
   * none is marked. A foe that picks says so and has none marked. Returns what is wrong, by fight and foe; empty when
   * every line is right.
   */
  function textMoves(g: Game): string[] {
    const wrong: string[] = [];
    for (const f of FIGHTS.filter((x) => x.place === "hall")) {
      const s = opening(g, fightId(f.n));
      const lit = edit(s, (es, c) => raise(es, c, deckOf(s, "lamp")[0]!, -1, { width: 0 }), g);
      // After one Work with nothing laid and no light: every foe has moved, unread.
      const moved = work(s, "", g).state;
      for (const [when, x] of [["unlit", s], ["lit", lit], ["unlit, moved", moved]] as const) {
        if (x.screen.screen !== "encounter") continue;
        const lines = renderObservation(observe(g, x)).split("\n").filter((l) => l.startsWith("    Moves: "));
        const foes = read(x, g).enc.enemies;
        if (lines.length !== foes.length) wrong.push(`${f.name}, ${when}: ${lines.length} lines of moves for ${foes.length} foes`);
        foes.forEach((e, i) => {
          const line = lines[i] ?? "";
          const p = g.content.enemies[e.enemy]!.pattern;
          const name = (id: string) => p.actions.find((a) => a.id === id)!.name;
          const order = [...p.opener, ...(p.then.kind === "cycle" ? p.then.order : p.then.options.map((o) => o.action))].map(name);
          const right =
            inOrder(line, order) &&
            (p.then.kind === "pick"
              ? line.includes("picks at random") && !line.includes("(next)")
              : when === "unlit, moved"
                ? line.includes("which is next is not seen") && !line.includes("(next)")
                : line.includes(`${order[0]} (next)`) && !line.includes("which is next is not seen"));
          if (!right) wrong.push(`${f.name}, ${when}, ${e.enemy}: "${line}"`);
        });
      }
    }
    return wrong;
  }

  // Regression (T4 r3 verifier, break W06): only the rule's first sentence was held, so it could lose the random pick and
  // the lost move.
  it("promise 27: the rule is the course's, in 2.11's words", () => {
    expect(course.rules.find((r) => r.id === "light.order")?.text).toBe(
      "The dark hides the move a foe will make next, never the order of the moves it repeats: a foe that repeats its moves opens every fight on the first of them, and a foe that picks its moves at random says so. A foe that loses a move skips it, and its order runs on from the move after.",
    );
  });

  it("promise 27: in the Old Country the text game lists each foe's moves in order, lit or not, marks the first next before a foe has moved, and after that only while its intent is read (LN94)", () => {
    expect(textMoves(pack)).toEqual([]);
  });

  it("break: a pack that does not make the order public (no `movesShown`), caught by the text game's half of promise 27", () => {
    const { movesShown: _shown, ...hidden } = pack.content;
    expect(textMoves({ ...pack, content: hidden }).length).toBeGreaterThan(0);
  });

  // LN94: the opening turn's unlit line said "which is next is not seen" while the rule says the foe opens on its first.
  it("break: a pack that does not mark a foe's first move before it moves (no `firstMoveShown`), caught by the text game's half of promise 27", () => {
    const { firstMoveShown: _first, ...unmarked } = pack.content as typeof pack.content & { readonly firstMoveShown?: true };
    expect(textMoves({ ...pack, content: unmarked }).length).toBeGreaterThan(0);
  });

  it("promise 27: every foe of the pack whose moves repeat opens on the first move its plate lists, in each of the twenty fights", () => {
    expect(Object.keys(pack.content.cases)).toHaveLength(20);
    expect(offFirst(pack)).toEqual([]);
  });

  it("promise 27: in the Old Country with no light every intent is unread, and each foe's pattern lists its moves in the content's order, lit or not", () => {
    const hall = FIGHTS.filter((f) => f.place === "hall");
    expect(hall.length).toBeGreaterThan(0);
    for (const f of hall) {
      const s = opening(pack, fightId(f.n));
      // The Lampstone stands beside the course, as after the Work it is laid.
      const lit = edit(s, (es, c) => raise(es, c, deckOf(s, "lamp")[0]!, -1, { width: 0 }), pack);
      const shown = (x: GameState) => view(x, pack).enemies.map((e) => e.intentHidden === true);
      expect([f.name, shown(s)]).toEqual([f.name, shown(s).map(() => true)]);
      expect([f.name, shown(lit)]).toEqual([f.name, shown(s).map(() => false)]);
      for (const e of read(s, pack).enc.enemies) {
        const p = pack.content.enemies[e.enemy]!.pattern;
        const order = [...p.opener, ...(p.then.kind === "cycle" ? p.then.order : p.then.options.map((o) => o.action))];
        const listed = (x: GameState) => {
          const v = enemyPattern(pack, x, e.uid);
          return v === null ? null : [...v.opener, ...v.then.moves].map((m) => m.action);
        };
        expect([f.name, e.enemy, listed(s)]).toEqual([f.name, e.enemy, order]);
        expect(listed(lit)).toEqual(listed(s));
      }
    }
  });

  it("promise 27: the lamp-eater is the one foe of the Old Country whose plate says it picks its moves at random", () => {
    const hall = FIGHTS.filter((f) => f.place === "hall");
    const picks = new Set<string>();
    for (const f of hall) {
      const s = opening(pack, fightId(f.n));
      for (const e of read(s, pack).enc.enemies) if (enemyPattern(pack, s, e.uid)?.then.kind === "pick") picks.add(e.enemy);
    }
    expect([...picks]).toEqual([packFoe("hungry")]);
  });

  it("break: a dark that rolls a foe's moves on before the first is shown, caught by promise 27's example", () => {
    const rolls: Mechanic = {
      ...course,
      init: (...a: Parameters<NonNullable<Mechanic["init"]>>) => {
        const s = course.init!(...a);
        for (const e of a[0].enc.enemies) e.cursor.taken += 1;
        return s;
      },
    };
    const planted: Game = { ...pack, rules: { ...pack.rules, mechanics: { ...pack.rules.mechanics, defining: rolls } } };
    expect(offFirst(planted).length).toBeGreaterThan(0);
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

  it("break: `progress` counting built things standing, caught by promise 16's example as it falls when a foe knocks a wall down", () => {
    const planted: Mechanic = { ...course, progress: (_es, s) => ((s as unknown as CourseState).dug + (s as unknown as CourseState).built.filter((b) => !b.flat).length) / ((s as unknown as CourseState).seam.start + 1) };
    const r = across(planted);
    expect(r.after).toBeLessThan(r.before);
  });
});

describe("promise 20: a fight's first hand holds up to two built things: a spike first, then the shuffle's order", () => {
  it("promise 20: the starter opens with its wall and its lampstone in every one of twenty shuffles where there is a foe behind the front", () => {
    const starter: readonly Entry[] = ["pick", "pick", "mattock", "chisel", "swing", "grain", "brace", "brace", "wall", "lamp"];
    for (let seed = 1; seed <= 20; seed++) expect(handKinds(fightOf("pack", starter, { seed }))).toEqual(expect.arrayContaining(["wall", "lamp"]));
  });

  // The spikes dealt first are the ones that count; LN98 deals the two that grow (Light the Room, Struck Lode) as any card.
  const SPIKES = new Set<string>(["temper", "fold"].map((k) => kindId(k as KindKey)));
  const GROWING = new Set<string>(["lightroom", "lode"].map((k) => kindId(k as KindKey)));
  const BUILT = new Set<string>([...SPIKES, ...["wall", "lamp", "hone", "cairn"].map((k) => kindId(k as KindKey))]);
  const [FOLD, TEMPER, WALL, LAMP] = (["fold", "temper", "wall", "lamp"] as const).map((k) => kindId(k) as string);

  /**
   * Over twenty shuffles of `deck` in the fixture's fight `key` (a hand of six on the meadow), the hand as the rule deals
   * it (2.12, promise 20; LN98; T5 r9 looker-rules R2, looker-first-timer F3): a counting spike whose kind the deck holds
   * (a Fold: a drystone wall; Temper: an edge above the starter's tier), the one whose kind the deck holds more of, then
   * the higher tier, then the shuffle's first; for a Fold, the first wall the shuffle gave; then the other built things in the shuffle's
   * order (a Fold with no wall to count among them, as a wall), no second of the spike's road, no Temper with nothing to
   * count and no light where it lights nothing; two in all; then the rest of the pile in the shuffle's order. Returns the seeds where the hand is not that, and the seeds whose hand holds no spike that counts.
   */
  function firstHand(game: Game, deck: readonly Entry[], key = "pack", lightsNothing = false): { readonly bad: number[]; readonly noSpike: number[] } {
    const bad: number[] = [];
    const noSpike: number[] = [];
    for (let seed = 1; seed <= 20; seed++) {
      const log = createLog(true);
      const s = fightOf(key, deck, { seed, game, log });
      const order = flat(log.take()).find((e) => e.e === "shuffled")!;
      if (order.e !== "shuffled") throw new Error("no shuffle");
      const card = (u: number) => s.run.deck[u as never]!.card as string;
      const all = Object.values(s.run.deck);
      const walls = all.filter((d) => d.card === WALL).length;
      const worked = all.filter((d) => ["pick", "mattock", "sledge", "chisel"].some((k) => kindId(k as KindKey) === d.card) && d.tier > STARTER_TIER).length;
      const feeds = (u: number) => (card(u) === FOLD ? walls : card(u) === TEMPER ? worked : 0);
      // A Fold with no wall to count stands as a wall; a Temper with no worked edge is dealt as any card.
      const built = order.order.filter((u) => BUILT.has(card(u)) && !(card(u) === TEMPER && feeds(u) === 0) && !(lightsNothing && card(u) === LAMP));
      const tier = (u: number) => s.run.deck[u as never]!.tier;
      const spike = built.filter((u) => SPIKES.has(card(u)) && feeds(u) > 0).reduce<number | undefined>((b, u) => (b === undefined || feeds(u) > feeds(b) || (feeds(u) === feeds(b) && tier(u) > tier(b)) ? u : b), undefined);
      const partner = spike !== undefined && card(spike) === FOLD ? built.find((u) => card(u) === WALL) : undefined;
      const rest = built.filter((u) => u !== spike && u !== partner && !(spike !== undefined && card(u) === card(spike)));
      const first = [...(spike === undefined ? [] : [spike]), ...(partner === undefined ? [] : [partner]), ...rest].slice(0, 2);
      const expected = [...first, ...order.order.filter((u) => !first.includes(u))].slice(0, 6);
      const hand = read(s, game).enc.piles.hand.map((h) => h.uid);
      if (JSON.stringify(hand) !== JSON.stringify(expected)) bad.push(seed);
      if (!hand.some((u) => SPIKES.has(card(u)))) noSpike.push(seed);
    }
    return { bad, noSpike };
  }

  const FOLD_DECK: readonly Entry[] = ["fold", "wall", "lamp", "hone", "cairn", "pick", "pick", "pick", "pick", "pick"];
  const NO_SPIKE: readonly Entry[] = ["wall", "lamp", "hone", "cairn", "pick", "pick", "pick", "pick", "pick", "pick"];

  it("promise 20: a deck with a Fold and four other built things opens with the Fold and the wall it counts in every one of twenty shuffles", () => {
    expect(firstHand(fixture, FOLD_DECK)).toEqual({ bad: [], noSpike: [] });
    for (let seed = 1; seed <= 20; seed++) expect(handKinds(fightOf("pack", FOLD_DECK, { seed }))).toEqual(expect.arrayContaining(["fold", "wall"]));
  });

  it("promise 20: a deck with no spike opens as before, with the first two built things the shuffle gave", () => {
    expect(firstHand(fixture, NO_SPIKE).bad).toEqual([]);
  });

  it("break: a first hand of three built things, caught by promise 20's example", () => {
    expect(firstHand(withTuning({ firstHand: 3 }), FOLD_DECK).bad.length).toBeGreaterThan(0);
  });

  // Round 5's first hand (2.12): the shuffle's order alone, so a deck with more walls saw its Fold later.
  it("break: a first hand in the shuffle's order alone (round 5's), caught by promise 20's example", () => {
    const shuffleOnly: Mechanic = {
      ...course,
      init: (...a: Parameters<NonNullable<Mechanic["init"]>>) => {
        const es = a[0];
        const before = [...es.enc.piles.unseen];
        const st = course.init!(...a);
        const first = before.filter((u) => BUILT.has(es.run.deck[u]!.card)).slice(0, 2);
        es.enc.piles.unseen = [...first, ...before.filter((u) => !first.includes(u))];
        return st;
      },
    };
    const r = firstHand(withCourse(shuffleOnly), FOLD_DECK);
    expect(r.bad.length).toBeGreaterThan(0);
    expect(r.noSpike.length).toBeGreaterThan(0);
  });

  // The T4 r4 verifier's break I2: with two spikes in the deck, each counting as many, the one dealt first is the first the
  // shuffle gave. Temper counts a worked edge: one Pick at bluesilver.
  const TWO_SPIKES: readonly Entry[] = ["fold", "temper", "wall", "lamp", "hone", ["pick", 2], "pick", "pick", "pick", "pick"];

  it("promise 20: a deck with two spikes that count as many opens with the first spike the shuffle gave", () => {
    expect(firstHand(fixture, TWO_SPIKES)).toEqual({ bad: [], noSpike: [] });
  });

  it("break: the last spike the shuffle gave dealt first, caught by the two-spike example", () => {
    const lastSpike: Mechanic = {
      ...course,
      init: (...a: Parameters<NonNullable<Mechanic["init"]>>) => {
        const es = a[0];
        const before = [...es.enc.piles.unseen];
        const st = course.init!(...a);
        const built = before.filter((u) => BUILT.has(es.run.deck[u]!.card));
        const spike = built.findLast((u) => SPIKES.has(es.run.deck[u]!.card))!;
        const first = [spike, ...built.filter((u) => u !== spike)].slice(0, 2);
        es.enc.piles.unseen = [...first, ...before.filter((u) => !first.includes(u))];
        return st;
      },
    };
    expect(firstHand(withCourse(lastSpike), TWO_SPIKES).bad.length).toBeGreaterThan(0);
  });

  // Regression (T5 r9 looker-rules R2): the first spike the shuffle gave was dealt whatever the deck was built on, so a
  // mason that took Temper opened without its Fold in 451 of 1,444 fights and fell 23 points of Hard runs won; and a
  // second Fold was dealt beside the first in place of the wall both count (the mason from 80% to 3%).
  const MASON_TEMPER: readonly Entry[] = ["fold", "temper", "wall", "wall", "wall", "lamp", ["mattock", 2], "pick", "pick", "brace"];
  const TWO_FOLDS: readonly Entry[] = ["fold", "fold", "wall", "lamp", "hone", "pick", "pick", "pick", "brace", "brace"];

  it("R2: a mason's deck that took Temper opens with its Fold and a wall in every one of twenty shuffles", () => {
    expect(firstHand(fixture, MASON_TEMPER)).toEqual({ bad: [], noSpike: [] });
    for (let seed = 1; seed <= 20; seed++) expect([seed, handKinds(fightOf("pack", MASON_TEMPER, { seed }))]).toEqual([seed, expect.arrayContaining(["fold", "wall"])]);
  });

  it("R2: a deck with two Folds opens with one Fold and the wall, never the second Fold in the wall's place", () => {
    expect(firstHand(fixture, TWO_FOLDS)).toEqual({ bad: [], noSpike: [] });
    for (let seed = 1; seed <= 20; seed++) expect([seed, handKinds(fightOf("pack", TWO_FOLDS, { seed })).includes("wall")]).toEqual([seed, true]);
  });

  // Regression (T5 r10 looker-rules R3; LN111): of two Folds, which count the same walls, the shuffle's first was dealt,
  // so a mason that forged one Fold opened about half its fights with the stone one, and the larger counted only once it
  // was laid on a second block ("Two Folds do not add up: the larger counts").
  const RAISED_AND_STONE: readonly Entry[] = ["fold", ["fold", 3], "wall", "lamp", "hone", "pick", "pick", "pick", "brace", "brace"];

  it("R3: a deck with a Fold at tier 3 and a stone Fold opens with the tier-3 Fold in every one of twenty shuffles", () => {
    expect(firstHand(fixture, RAISED_AND_STONE)).toEqual({ bad: [], noSpike: [] });
    const FOLD3 = (s: ReturnType<typeof fightOf>) => read(s).enc.piles.hand.filter((h) => s.run.deck[h.uid as never]!.card === FOLD).map((h) => s.run.deck[h.uid as never]!.tier);
    for (let seed = 1; seed <= 20; seed++) expect([seed, FOLD3(fightOf("pack", RAISED_AND_STONE, { seed })).includes(3)]).toEqual([seed, true]);
  });

  // Regression (A1 r1 verifier break B23): with "no second of the first's kind" removed, a deck with two Tempers opened
  // with both, so the second held the hand's place of a wall or a light; no test failed. Two Tempers do not add up.
  const TWO_TEMPERS: readonly Entry[] = ["temper", "temper", "wall", "lamp", ["pick", 2], ["pick", 2], "pick", "pick", "brace", "brace"];

  it("B23: a deck with two Tempers opens with one Temper and another built thing, never the second Temper beside it", () => {
    expect(firstHand(fixture, TWO_TEMPERS)).toEqual({ bad: [], noSpike: [] });
    for (let seed = 1; seed <= 20; seed++) {
      const s = fightOf("pack", TWO_TEMPERS, { seed });
      const two = read(s).enc.piles.hand.slice(0, 2).map((h) => s.run.deck[h.uid as never]!.card as string);
      expect([seed, two[0], two.filter((c) => c === TEMPER).length]).toEqual([seed, TEMPER, 1]);
    }
  });

  it("R2: Temper with no worked edge in the deck counts nothing, and is dealt as any other card", () => {
    const DEAD_TEMPER: readonly Entry[] = ["temper", "wall", "lamp", "hone", "pick", "pick", "pick", "pick", "brace", "brace"];
    expect(firstHand(fixture, DEAD_TEMPER).bad).toEqual([]);
  });

  // Regression (T5 r9 looker-first-timer F3; LN88): on the meadow the front foe stands in Wren's lamp, so in a one-foe
  // fight a light dealt first held a place in the hand and lit nothing; the King's fight with the sack is lit already.
  it("F3: a first hand on the meadow against one foe, or in a fight the sack lights, deals no light first", () => {
    expect(firstHand(fixture, NO_SPIKE, "tor", true).bad).toEqual([]);
    expect(firstHand(withTuning({ firstHand: 6 }), NO_SPIKE, "tor", true).bad.length).toBeGreaterThan(0);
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

  // LN98 (2026-12-11, the maintainer): dealt first, Light the Room cost the starter 14.5 and 18.0 points of Hard runs won
  // on two seed sets, and Struck Lode 11.5; dealt as any other card, 0.0 and 5.0.
  const GROWERS: readonly Entry[] = ["lightroom", "lode", "wall", "lamp", "hone", "pick", "pick", "pick", "pick", "pick"];

  it("promise 20: Light the Room and Struck Lode come as any other card: a deck with both opens with the first two other built things the shuffle gave", () => {
    expect(firstHand(fixture, GROWERS).bad).toEqual([]);
  });
  it("break: the spikes that grow dealt first (round 6's rule before LN98), caught by the growing spikes' example", () => {
    const growersFirst: Mechanic = {
      ...course,
      init: (...a: Parameters<NonNullable<Mechanic["init"]>>) => {
        const es = a[0];
        const before = [...es.enc.piles.unseen];
        const st = course.init!(...a);
        const card = (u: CardUid) => es.run.deck[u]!.card as string;
        const built = before.filter((u) => BUILT.has(card(u)) || GROWING.has(card(u)));
        const spike = built.find((u) => SPIKES.has(card(u)) || GROWING.has(card(u)));
        const first = (spike === undefined ? built : [spike, ...built.filter((u) => u !== spike)]).slice(0, 2);
        es.enc.piles.unseen = [...first, ...before.filter((u) => !first.includes(u))];
        return st;
      },
    };
    expect(firstHand(withCourse(growersFirst), GROWERS).bad.length).toBeGreaterThan(0);
  });
});

describe("promise 21: on the meadow an unlit foe strikes past Guard, not past walls; a night thing in the dark shies once", () => {
  /** Two Starving Wolves and Guard 9, with a stone wall on block 1 (health 10, 15 once it mends) when `walled`: HP lost. */
  function darkHits(game: Game, walled: boolean): number {
    const s = fightOf("pack", ["wall", ...BRACES], { game });
    const s0 = edit(s, (es, c) => {
      if (walled) raise(es, c, deckOf(s, "wall")[0]!, 0, { health: 10 });
      es.enc.player.block = 9;
    }, game);
    return hp(s0) - hp(work(s0, "", game).state);
  }

  it("promise 21: the back wolf's hit lands whole past Guard 9, and lands on a wall when one stands", () => {
    expect(darkHits(fixture, false)).toBe(FOE.wolf.hit);
    expect(darkHits(fixture, true)).toBe(0);
  });

  it("break: a hit out of the dark that passes a wall, caught by promise 21's example", () => {
    const planted: Mechanic = {
      ...course,
      beforeBlock: (es, s, hit) => {
        const a = course.beforeBlock!(es, s, hit);
        return a.block ? a : { pass: hit.amount, block: false };
      },
    };
    expect(darkHits(withCourse(planted), true)).toBe(FOE.wolf.hit);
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

  it("break: a Digger that shies, caught by promise 21's example", () => {
    const planted: Mechanic = {
      ...course,
      hooks: {
        ...course.hooks,
        turnEnd: (es, s, end) => {
          course.hooks.turnEnd!(es, s, end);
          for (const e of es.enc.enemies.slice(1)) hesitate(es, e.uid);
        },
      },
    };
    expect(whoShies(withCourse(planted))).toContain(read(fightOf("noon", ["lamp", ...BRACES])).enc.enemies[1]!.uid);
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

  // Regression (T4 r2, LN26): `hesitate` was a stand-in that did nothing, so a night thing that shied still acted.
  it("break: a shy that the chassis never hears (the stand-in hesitate), caught by promise 21's example", () => {
    const planted: Mechanic = {
      ...course,
      hooks: {
        ...course.hooks,
        turnEnd: (es, s, end) => {
          course.hooks.turnEnd!(es, s, end);
          for (const e of es.enc.enemies) if (e.intent !== null && e.intent !== undefined) e.intent.hesitate = false;
        },
      },
    };
    expect(hitsAfterLamp(withCourse(planted))).toBe(2);
  });

  // Regression (T4 r2 verifier, break S6): "shied" is said only when the chassis takes the foe's move, as "stoned" is.
  it("promise 21: a False Dawn and then a Lampstone in one Work: both wolves stop still, and none is said to shy, for none lost a move to the light", () => {
    const s = fightOf("pack", ["lamp", "pail", ...BRACES]);
    const ev = courseEvents(work(s, `${inHand(s, "pail")[0]}@0,${inHand(s, "lamp")[0]}@1`).events);
    expect([ev.filter((e) => e === "stoned:1").length, ev.filter((e) => e.startsWith("shied")).length]).toEqual([2, 0]);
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
    expect(courseIn(state, two).built.map((b) => [b.card, b.at, b.width])).toEqual([[kindId("temper"), -1, 0], [kindId("lode"), 0, 2]]);
  });

  it("fork fell-light's control: a card the tuning names dead is in no row", () => {
    const dead = withTuning({ dead: [kindId("lamp")] });
    const s = fightOf("pack", ["lamp", ...BRACES], { game: dead });
    const [lamp] = inHand(s, "lamp", dead);
    expect([legalAction(dead, s, `endTurn:${lamp}@0`), legalAction(fixture, s, `endTurn:${lamp}@0`)].map((l) => l !== null)).toEqual([false, true]);
    expect(course.endTurn!.menu(read(s, dead)).some((p) => course.endTurn!.cards(p).includes(lamp!))).toBe(false);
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
    // The close reads the fight it closes (LN117: a harder fight pays more), so it is given the fight's own sim.
    const close = (game: Game, c: Partial<CourseState>) => {
      const s = fightOf("wolf", BRACES, { game });
      return course.run!.close(read(s, game), { ...courseIn(s, game), ...c } as never, { ore: { 2: 1 } });
    };
    const whole = withTuning({ seamPays: "whole" });
    expect(close(fixture, { dug: 2, loose: 1 })).toEqual({ ore: { 2: 4 } });
    expect(close(whole, { dug: 2, loose: 1 })).toEqual({ ore: { 2: 2 } });
    expect(close(whole, { dug: 4, loose: 1, seam: { metal: 2, ore: 0, start: 4 } })).toEqual({ ore: { 2: 6 } });
  });
});

/** The hits a step dealt to foes, in order. */
const foeHits = (events: readonly EventBlock[]): number[] => flat(events).flatMap((e) => (e.e === "hit" && e.target.unit === "enemy" ? [e.amount] : []));

/**
 * 9.0's mason (seed 2's rows; round 6's numbers: three drystone walls under a bluesilver Fold are two steps past the
 * first, so a mend is 8 and 3 times 8, 32), on the fixture's caves fight against the Great Tor, whose 999 health keeps
 * the fight going. The deck is what the rows lay: three bluesilver walls, a bluesilver Fold, Mattock and Chisel, and a
 * Swing Through, seven cards on a five-block course, so every one is in hand. Turn 1 lays two walls, the Mattock and
 * the Chisel; turn 2 the Fold, a Swing Through and the third wall under it; turn 3 a Swing Through before that wall.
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

/** 9.0's smith: its deck, its first state, and the rows of its two turns (Temper set on block 1 on turn 1). */
function smithRows(game: Game = fixture) {
  const deck: readonly Entry[] = ["temper", "grain", ["chisel", 2], ["pick", 2], ["mattock", 2], "swing", ["pick", 2]];
  const s0 = fightOf("salttor", deck, { game });
  const [p1, p2] = deckOf(s0, "pick");
  const temper = deckOf(s0, "temper")[0]!;
  const row1 = `${temper}@0,${inHand(s0, "grain", game)[0]}@1,${inHand(s0, "chisel", game)[0]}@2,${p1}@3`;
  const one = work(s0, row1, game);
  const mattock = inHand(one.state, "mattock", game)[0]!;
  const row2 = `${mattock}@0,${inHand(one.state, "swing", game)[0]}@3,${p2}@4`;
  return { s0, temper, row1, one, mattock, row2 };
}

/**
 * 9.0's smith (seed 1's rows), on the same fight: the starter's edges worked, so Temper on block 1 reads the Chisel and
 * the Pick to its right. Turn 1 lays Temper, Read the Grain, a bluesilver Chisel and a bluesilver Pick; turn 2 a
 * bluesilver Mattock, a Swing Through and the other bluesilver Pick on the face.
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
  // Round 6 (16.0 item 3): the Fold pays from the second drystone wall. The wall laid under the standing Fold strikes its
  // whole 32 as it stands (T5 r8 wrote back strike-base, its own 8; T5 r9 strike-whole again) and 32 as Swing Through
  // fires it again;
  // turn 3's five fires strike 32 each, 160.
  it("promise 28: the mason's turns: two walls stand; the third, built under the Fold, strikes 32 and 32; then every wall strikes 32, the Fold among them", () => {
    const { hits, events } = mason();
    expect(hits).toEqual([[18, 8], [32, 32], [32, 32, 32, 32, 32]]);
    // Turn 2: the two walls mend 8 each before the Fold stands (no strike), the Fold stands and rings, the third wall
    // stands, and mends 32 on its second fire.
    expect(events[1]!.filter((e) => /^(built|rang|mended)/.test(e))).toEqual(["mended:8", "mended:8", "built:1", "rang:1", "built:1", "mended:32"]);
    expect(events[2]!.filter((e) => e.startsWith("mended"))).toEqual(["mended:32", "mended:32", "mended:32", "mended:32", "mended:32"]);
  });

  // LN92 (4) (2026-12-11): Temper's Work of setting is a fork between never and often. As decided ("fewer") it lifts the
  // two worked edges to its right one step fewer, 2 tiers since T5 r8 wrote back two-a-step (3 before): the Chisel and
  // the Pick hit 34 and 44. Round 6's "waits" hits 12 and 24, round 5's "whole" 74 and 84. Turn 2 is the same on each:
  // two worked edges laid, 6 tiers, the Mattock 130, the Pick digs the seam's 6 ore and then hits 64.
  // Past roots-metal a tier adds 12 M (promise 4; A1 r1 verifier finding 7).
  it("promise 29: the smith's turns on each of temper-step's settings of the Work it is set: 36 and 48 as decided, 12 and 24 waiting, 84 and 96 whole; then 146, 6 ore and 72", () => {
    const run = (temperSet: "fewer" | "waits" | "whole") => smith(withTuning({ temperSet }));
    expect(run("fewer").hits).toEqual([[36, 48], [146, 72]]);
    expect(run("waits").hits).toEqual([[12, 24], [146, 72]]);
    expect(run("whole").hits).toEqual([[84, 96], [146, 72]]);
    const r = smith();
    // Set, it rings, and after the Work it leaves block 1 for beside the course; the block is free at turn 2.
    expect(r.events[0]!.filter((e) => /^(built|rang|beside)/.test(e))).toEqual(["built:1", "rang:1", "beside:1"]);
    expect([r.temper, r.free]).toEqual([[[-1, 0]], true]);
    // From beside the course it rings in a Work it lifts an edge.
    expect(r.events[1]!.filter((e) => /^(rang|dug)/.test(e))).toEqual(["rang:1", "dug:6"]);
  });

  // The T4 r4 verifier's break D6: the Work in play reads the game's starter tier (data.ts `workRules`), and an edge at
  // that tier is not worked. work.test's port sets its own, so this holds the one the engine passes.
  it("promise 29: Temper beside the course lifts a bluesilver Pick and rings, and leaves a stone Pick, at the starter's tier, at its own tier and silent", () => {
    const secondWork = (pick: Entry) => {
      const s0 = fightOf("salttor", ["temper", pick, "brace", "brace", "brace"]);
      const one = work(s0, `${deckOf(s0, "temper")[0]}@0`);
      const two = work(one.state, `${inHand(one.state, "pick")[0]}@0`);
      const fired = flat(two.events).flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "fired" ? [e.n] : []));
      return { fired, rang: courseEvents(two.events).filter((e) => e.startsWith("rang")) };
    };
    expect(secondWork(["pick", 2])).toEqual({ fired: [1, 4], rang: ["rang:1"] });
    expect(secondWork("pick")).toEqual({ fired: [1, 1], rang: [] });
  });
});

/**
 * Promise 30's example on a forecast `fc`: for each of 9.0's rows above (the smith's two turns, the mason's second), the
 * forecast's events are the Work's own, in order: each fire with its tier, each hit, dig, ring and wall; and the smith's
 * Mattock fires higher when a second worked edge is laid to its right. Returns what differs; empty when the forecast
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
  // A prefix of a row is not final for its edges while Temper stands beside the course: the Mattock alone is one worked
  // edge, 2 tiers; with the Pick laid to its right, two, 6 tiers.
  const tierOf = (row: string) => {
    const f = fc(fixture, smithed.one.state, row);
    const uid = (u: number) => `${u}@`;
    // The Mattock's fire is the first on a block (Temper's, beside the course, comes before it).
    return f === null || !row.startsWith(uid(smithed.mattock)) ? null : (flat(f.events).flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "fired" ? [e.n] : []))[1] ?? null);
  };
  const alone = tierOf(`${smithed.mattock}@0`);
  const withPick = tierOf(smithed.row2);
  if (alone !== 4 || withPick !== 8) wrong.push(`the Mattock fires at ${alone} alone and ${withPick} with a worked Pick to its right, not 4 and 8`);
  return wrong;
}

describe("promise 30: the forecast shows each edge at the tier it will fire, Temper's lift in it", () => {
  it("promise 30: for 9.0's rows the forecast is the Work's own events, and a worked edge added to the right lifts the edges before it", () => {
    expect(promise30(forecastWork)).toEqual([]);
  });

  it("break: a forecast that shows an edge before Temper's lift (blind to what stands beside the course), caught by promise 30's example", () => {
    const blind: typeof forecastWork = (game, state, payload) => forecastWork(game, edit(state, (_es, c) => void (c.built = c.built.filter((b) => b.at >= 0)), game), payload);
    expect(promise30(blind).length).toBeGreaterThan(0);
  });
});

/**
 * Promise 33's Light the Room (LN99, 2026-12-11, settling LN92 (2) against LN88): set on block 1 of `key`'s fight
 * against two foes, with Braces, it strikes every foe for 5, keeps its block (no `beside` event, and the text game says
 * it goes nowhere), lights every foe, and strikes every foe for 10 from its block at the next Work. Returns what each
 * step showed.
 */
function lightRoom(key: string, game: Game = fixture) {
  const s0 = fightOf(key, ["lightroom", ...BRACES], { game });
  const lr = inHand(s0, "lightroom", game)[0]!;
  const one = work(s0, `${lr}@0`, game);
  const two = work(one.state, "", game);
  const c = courseIn(one.state, game);
  const lines = [...narrate(one.events, observe(game, s0), observe(game, one.state)), ...narrate(two.events, observe(game, one.state), observe(game, two.state))];
  return {
    beside: courseEvents(one.events).filter((e) => e.startsWith("beside")),
    stands: c.built.filter((b) => b.uid === lr).map((b) => [b.at, b.width]),
    free: rowView(read(one.state, game), c).free[0],
    hidden: view(one.state, game).enemies.map((e) => e.intentHidden === true),
    hits: [foeHits(one.events), foeHits(two.events)],
    said: [lines.some((l) => /Light the Room (leaves|moves off)/.test(l)), renderObservation(observe(game, one.state)).includes("Beside the course: Light the Room")],
  };
}

describe("promise 33 (T5 r8; LN87, LN88, LN102): Light the Room holds its block only for the Work it is set", () => {
  // T5 r8 (the fixer, on LN109's starter): keeping its block for the fight (LN99) it lowered every road, its block being
  // what each road wants for its own partners; it now stands beside the course after the Work it is set, as Temper does,
  // and says so, in every place.
  for (const [key, place] of [["pack", "the meadow"], ["eels", "the caves"], ["hall", "the Old Country"]] as const)
    it(`promise 33: on ${place}, set on block 1 it strikes every foe 5, leaves its block and says so, lights every foe, and strikes every foe 10 from beside the course at the next Work`, () => {
      expect(lightRoom(key)).toEqual({ beside: ["beside:1"], stands: [[-1, 0]], free: true, hidden: [false, false], hits: [[5, 5], [10, 10]], said: [true, true] });
    });

  it("break: Light the Room that keeps its block for the fight (LN99's rule), caught by promise 33's example", () => {
    const keeps = withCard("lightroom", { ...(JSON.parse(JSON.stringify(KINDS.lightroom.course)) as Record<string, unknown>), beside: false } as never);
    const r = lightRoom("pack", keeps);
    expect([r.beside, r.stands, r.free]).toEqual([[], [[0, 1]], false]);
  });

  it("a thing beside the course fires first, from no block: the forecast shows Temper's fire at -1 before block 1's, and the narration and the forecast's lines say so", () => {
    const s0 = fightOf("tor", ["temper", ...BRACES]);
    const tp = inHand(s0, "temper")[0]!;
    const one = work(s0, `${tp}@0`).state;
    const brace = inHand(one, "brace")[0]!;
    expect(forecast(fixture, one, `${brace}@0`)!.map((f) => [f.at, f.uid])).toEqual([[-1, tp], [0, brace]]);
    const f = forecastWork(fixture, one, `${brace}@0`)!;
    expect(narrate(f.events, observe(fixture, one), observe(fixture, f.after))).toContain("Beside the course: Temper fires.");
    const two = work(one, `${brace}@0`);
    expect(narrate(two.events, observe(fixture, one), observe(fixture, two.state))).toContain("Beside the course: Temper fires.");
    // Each fire names its card and its block (-1 beside the course), so a reader credits its hits without its words.
    expect(flat(two.events).flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "fired" ? [e.about] : []))).toEqual([{ card: tp, block: -1 }, { card: brace, block: 0 }]);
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
    expect(text).toContain("Course (the meadow, 4 blocks): 1 free | 2 free | 3 free | 4 free (the face)");
    expect(text).toMatch(/Seam: 4 bluesilver ore left; 0 dug this fight; dig it with Pick on block 4\./);
    expect(text).toContain("The foes behind the front are in the dark.");
  });
});

describe("promise 23: Keld's forge (the course's hub)", () => {
  // Two stone Picks, a bluesilver Pick, a stone Mattock, a stone Lampstone and a wood Brace, on the meadow (its seams bluesilver).
  const run = () => fightOf("pack", ["pick", "pick", ["pick", 2], "mattock", "lamp", ["brace", 0]]).run;

  // The Lampstone reads no tier, so no ore raises it (T5 r1 finding F5); each offer says the card's words a tier up.
  it("promise 23: three bluesilver ore offer one tier on each card under bluesilver whose words change, best first, one offer a card and tier", () => {
    const offers = forgeMenu(fixture, run(), { ore: { 2: 3 } });
    expect(offers.map((o) => o.payload)).toEqual(["raise:4", "raise:1", "raise:6"]);
    // LN36 (1): the offer names its card as every screen does, its tier by the game's word.
    expect(offers[1]).toEqual({ payload: "raise:1", name: "Forge Pick (stone) #1 to bluesilver", price: "3 bluesilver ore", gives: "Hit the front foe for 8. Laid on the seam's face, it digs 3 ore instead if it is no more than one metal softer than the seam. Width 1." });
  });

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
  // The close reads the fight it closes (LN117: a harder fight pays more), so it is given the fight's own sim.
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
    expect(names(forgeMenu(fixture, hall, { ore: { 2: 8 } }))).toEqual(["Forge Brace (stone) to bluesilver"]);
    expect(names(forgeMenu(fixture, hall, { ore: { 4: 8 } }))).toEqual(["Forge Mattock (bluesilver) to lake-iron", "Forge Pick (lake-iron) to roots-metal", "Forge Brace (stone) to bluesilver"]);
  });

  it("promise 23: a tier costs less than one plain seam of its metal's place: three bluesilver, four lake-iron or six roots-metal ore, paid in the lowest metal that reaches it", () => {
    const r = fightOf("salttor", [["pick", 2], ["brace", 1]]).run;
    expect(forgeMenu(fixture, r, { ore: { 3: 3 } })).toEqual([]);
    expect(forgeMenu(fixture, r, { ore: { 3: 4 } }).map((o) => [o.name.replace(/ #\d+/, ""), o.price])).toEqual([["Forge Pick (bluesilver) to lake-iron", "4 lake-iron ore"], ["Forge Brace (stone) to bluesilver", "4 lake-iron ore"]]);
    expect(forgeMenu(fixture, r, { ore: { 4: 5 } })).toEqual([]);
    expect(forgeMenu(fixture, r, { ore: { 2: 3, 4: 6 } }).map((o) => o.price)).toEqual(["6 roots-metal ore", "3 bluesilver ore"]);
    const s = cloneState(fightOf("salttor", [["pick", 2], ["brace", 1]]));
    const brace = deckOf(s, "brace")[0]!;
    expect(forgeApply({ game: fixture, state: s, log: createLog(false) }, { ore: { 2: 3, 4: 6 } }, `raise:${brace}`)).toEqual({ ore: { 2: 0, 4: 6 } });
    expect(s.run.deck[brace]!.tier).toBe(2);
  });

  it("promise 23: no card past the top tier is offered, and a payload the menu would not offer is refused", () => {
    const r = fightOf("halltor", [["pick", 4], "brace"]).run;
    expect(names(forgeMenu(fixture, r, { ore: { 4: 99 } }))).toEqual(["Forge Brace (stone) to bluesilver"]);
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

  it("every kind has words at every tier, wood to past roots-metal", () => {
    for (const k of Object.keys(KINDS) as KindKey[])
      for (let tier = 0; tier <= 5; tier++) {
        const words = courseText(KINDS[k].course, tier, t);
        expect(words).toMatch(/^[A-Z].*\.$/);
        expect(words).not.toMatch(/NaN|undefined|null/);
      }
  });

  it("the words follow section 3 at the card's tier", () => {
    expect(courseText(KINDS.pick.course, 1, t)).toBe("Hit the front foe for 5. Laid on the seam's face, it digs 2 ore instead if it is no more than one metal softer than the seam.");
    expect(courseText(KINDS.pick.course, 0, t)).toBe("Hit the front foe for 3. Laid on the seam's face, it digs 1 ore instead if it is no more than one metal softer than the seam.");
    expect(courseText(KINDS.mattock.course, 1, t)).toBe("Hit the front foe for 12. Laid on the seam's face, it digs 4 ore instead if it is no more than one metal softer than the seam.");
    expect(courseText(KINDS.chisel.course, 2, t)).toBe("Hit the farthest foe for 8. The next card gains a tier.");
    expect(courseText(KINDS.wall.course, 1, t)).toBe("A wall with 10 health that gains 5 each time it fires after it is built. At 0 health it breaks and goes to the discard pile.");
    // Temper's edges are named by the game's cards and its bar by the game's starter tier (cardText).
    expect(course.cardText!(fixture, fixture.content.cards[kindId("temper")]!, 1)).toBe(
      "After the Work you lay it in, it leaves its block and stands beside the course. From then on, each Pick, Mattock, Sledge or Chisel you lay fires 2 tiers up if one laid that Work is bluesilver or better, 6 if two are, 12 if three are, and more with each one after, digging on the face counted too. In the Work you lay it, it counts and lifts only those to its right, one step fewer. It makes 1 noise as you lay it, and 1 more each Work it lifts one. Width 1.",
    );
    expect(courseText(KINDS.prop.course, 1, t)).toBe("After this Work the course gains a block for the rest of the fight, and you draw a card more each turn. Once it fires, it is gone for the rest of the fight.");
    expect(course.cardText!(fixture, fixture.content.cards[kindId("pail")]!, 1)).toBe("Every night thing stops still, as it would at dawn, for a turn (it loses its next move) and takes 10. Once it fires, it is gone for the rest of the fight. Width 1.");
  });

  // Regression (T5 r1 finding F9): a card's width, its only cost, was on no screen; every face reads the card's words,
  // and LN28 keeps it there. Ask T7-width-opening (page.look-alike: 187 pairs, every card opening "Width N."): the words
  // open on what the card does and end on its width.
  it("a card's words open on what it does and end on its width, and a spike's follow the tuning's spikeWidth", () => {
    expect(course.cardText!(fixture, fixture.content.cards[kindId("mattock")]!, 1)).toBe("Hit the front foe for 12. Laid on the seam's face, it digs 4 ore instead if it is no more than one metal softer than the seam. Width 2.");
    expect(course.cardText!(fixture, fixture.content.cards[kindId("sledge")]!, 1)).toMatch(/ Width 3\.$/);
    const two = withTuning({ spikeWidth: 2 });
    expect(course.cardText!(two, two.content.cards[kindId("fold")]!, 1)).toMatch(/^A wall with .* Width 2\.$/);
    expect(course.cardText!(two, two.content.cards[kindId("temper")]!, 1)).toMatch(/^After the Work you lay it in, it leaves its block.* Width 2\.$/);
    for (const k of Object.keys(KINDS) as KindKey[]) expect([k, course.cardText!(fixture, fixture.content.cards[kindId(k)]!, 1)]).toEqual([k, expect.not.stringMatching(/^Width/)]);
  });

  // Regression (T4 r2 verifier, breaks W1 to W6, W11): twelve kinds' words were held by nothing, and the pack's test
  // compares the words with the same function that writes them.
  it("every kind's words at stone say what section 3 says, at the draft numbers (M 5, D 2)", () => {
    const SECTION_3: Readonly<Record<KindKey, string>> = {
      pick: "Hit the front foe for 5. Laid on the seam's face, it digs 2 ore instead if it is no more than one metal softer than the seam.",
      mattock: "Hit the front foe for 12. Laid on the seam's face, it digs 4 ore instead if it is no more than one metal softer than the seam.",
      sledge: "Hit every foe for 12.",
      chisel: "Hit the farthest foe for 5. The next card gains a tier.",
      brace: "Guard 6.",
      swing: "The next card fires twice.",
      grain: "Every card to the right gains a tier.",
      prop: "After this Work the course gains a block for the rest of the fight, and you draw a card more each turn. Once it fires, it is gone for the rest of the fight.",
      wall: "A wall with 10 health that gains 5 each time it fires after it is built. At 0 health it breaks and goes to the discard pile.",
      lamp: "Every foe is lit. On the meadow, a night thing still in the dark when this light reaches it loses its next move. After the Work you lay it in, it leaves its block and stands beside the course, still shining.",
      hone: "Stays on its block and fires at every Work. The next card gains a tier.",
      cairn: "Stays on its block and fires at every Work. Every card to the right gains a tier.",
      drive: "Hit the front foe for 5, harder with each Cairn standing on the course: 10 with one, 20 with two, 35 with three, 55 with four, and more with each one after. You find Cairns among the rewards.",
      topple: "Throw down every drystone wall to the left: hit the front foe for their health. They go to the discard pile and their blocks are free.",
      dazzle: "Hit every lit foe for 6.",
      pail: "Every night thing stops still, as it would at dawn, for a turn (it loses its next move) and takes 10. Once it fires, it is gone for the rest of the fight.",
      muffle: "Digs to the right make no noise this Work.",
      burst: "For each ore dug this fight, hit every foe for 1.",
      // A1 (ask T7-card-words-long: 112 and 140 words): Temper's Work it is laid in, the Fold's strike as a wall is built
      // under it, and a second of either are their rules' (course.temper-row, course.fold-strike).
      temper: "After the Work you lay it in, it leaves its block and stands beside the course. From then on, each Pick, Mattock, Sledge or Chisel you lay fires 2 tiers up if one laid that Work is bluesilver or better, 6 if two are, 12 if three are, and more with each one after, digging on the face counted too. In the Work you lay it, it counts and lifts only those to its right, one step fewer. It makes 1 noise as you lay it, and 1 more each Work it lifts one.",
      fold: "A wall with 10 health that gains 5 each time it fires after it is built. At 0 health it lies flat and keeps its block, and stands again only when it next fires. While it stands, every wall hits the front foe for the health it gains, and gains 5 more with two other drystone walls, 15 with three, 30 with four, and more with each one after. A drystone wall you lay while it stands hits at once, for what it will gain. It makes 1 noise each time it fires.",
      // T5 r8 (the fixer; LN88, LN102): Light the Room leaves its block after the Work it is set, as the Lampstone does,
      // LN101's two lights still read apart by what they do.
      lightroom: "Every foe is lit. On the meadow, a night thing still in the dark when this light reaches it loses its next move. It hits every foe for 5, then 10, then 15, 5 more each time it fires. After the Work you lay it in, it leaves its block and stands beside the course, still shining. It makes 1 noise each time it fires.",
      lode: "Stays on its block and fires at every Work. It hits every foe for 3, then 6, then 9, 3 more each time it fires. It shakes 1 ore loose each time it fires. While it stands, every ore dug from the seam also hits every foe for 3. The ore it shakes loose makes 1 noise, as dug ore does.",
    };
    for (const k of Object.keys(KINDS) as KindKey[]) expect([k, course.cardText!(fixture, fixture.content.cards[kindId(k)]!, 1)]).toEqual([k, `${SECTION_3[k]} Width ${KINDS[k].width}.`]);
  });

  // LN101 (2026-12-11, the maintainer): the two lights read as one card when their words opened alike. Since T5 r8 both
  // leave their block after the Work they are laid (LN88, LN102); each card's words say so, and Light the Room's say what
  // it does from beside the course at every Work, which the Lampstone does not.
  it("LN101: the Lampstone's words and Light the Room's each say it leaves its block, and only Light the Room's say it strikes each time it fires", () => {
    const words = (k: KindKey) => course.cardText!(fixture, fixture.content.cards[kindId(k)]!, 1)!;
    for (const k of ["lamp", "lightroom"] as const) expect([k, words(k).includes("Stays on its block"), words(k).includes("After the Work you lay it in, it leaves its block and stands beside the course")]).toEqual([k, false, true]);
    expect(words("lightroom")).toMatch(/It hits every foe for 5.*each time it fires/);
    expect(words("lamp")).not.toMatch(/hits|Guard|each time it fires/);
  });

  // 16.0 item 7: section 3's table at stone and at bluesilver. A road's numbers grow with its own tier (Drive Home's M,
  // the Fold's M), and Temper's and the two spikes' do not.
  it("the roads' and the spikes' words at bluesilver (M 8): Drive Home and the Fold say their counts at their tier", () => {
    const AT_BLUESILVER: Readonly<Partial<Record<KindKey, string>>> = {
      drive: "Hit the front foe for 8, harder with each Cairn standing on the course: 16 with one, 32 with two, 56 with three, 88 with four, and more with each one after. You find Cairns among the rewards.",
      wall: "A wall with 16 health that gains 8 each time it fires after it is built. At 0 health it breaks and goes to the discard pile.",
      fold: "A wall with 16 health that gains 8 each time it fires after it is built. At 0 health it lies flat and keeps its block, and stands again only when it next fires. While it stands, every wall hits the front foe for the health it gains, and gains 8 more with two other drystone walls, 24 with three, 48 with four, and more with each one after. A drystone wall you lay while it stands hits at once, for what it will gain. It makes 1 noise each time it fires.",
    };
    for (const [k, words] of Object.entries(AT_BLUESILVER)) expect([k, course.cardText!(fixture, fixture.content.cards[kindId(k as KindKey)]!, 2)]).toEqual([k, `${words} Width 1.`]);
    for (const k of ["temper", "lightroom", "lode", "cairn", "lamp"] as const) expect([k, course.cardText!(fixture, fixture.content.cards[kindId(k)]!, 2)]).toEqual([k, course.cardText!(fixture, fixture.content.cards[kindId(k)]!, 1)]);
  });

  // The forks' arms reach a card's words as they reach the Work (bible/forks.json mason-blow, temper-step, fell-light),
  // and Temper's bar is the game's starter tier: a variant's player reads the rule the variant plays.
  it("the roads' words follow the forks' switches and the game's starter tier", () => {
    const words = (game: Game, k: KindKey) => course.cardText!(game, game.content.cards[kindId(k)]!, 1)!;
    // A1 r1 verifier finding 11: what Temper does in the Work it is laid follows fork temper-step's arm.
    expect((["waits", "whole", "fewer"] as const).map((set) => /\. (It lifts nothing in the Work you lay it|In the Work you lay it, [^.]*)\./.exec(words(withTuning({ temperSet: set }), "temper"))?.[1])).toEqual([
      "It lifts nothing in the Work you lay it",
      "In the Work you lay it, it counts and lifts only those to its right",
      "In the Work you lay it, it counts and lifts only those to its right, one step fewer",
    ]);
    expect(words(withTuning({ temperPer: 3 }), "temper")).toContain("fires 3 tiers up if one laid that Work is bluesilver or better, 9 if two are, 18 if three are, and more with each one after, digging on the face counted too.");
    expect(words(withTuning({ temperRings: false }), "temper")).toMatch(/ It makes 1 noise as you lay it\. Width 1\.$/);
    expect(words(withTuning({ temperBar: "place" }), "temper")).toContain("fires 2 tiers up if one laid that Work is as hard as the seam here or harder,");
    const lakeIron: Game = { ...fixture, content: { ...fixture.content, tuning: { ...fixture.content.tuning, starterTier: 2 } } };
    expect(words(lakeIron, "temper")).toContain("if one laid that Work is lake-iron or better");
    expect(words(withTuning({ foldShape: "square" }), "fold")).toContain("5 more with two other drystone walls, 20 with three, 45 with four, and more with each one after.");
    // The strike of a wall laid under the Fold follows fork mason-blow's arm (A1 r1 verifier finding 11).
    expect((["whole", "base", "none"] as const).map((fresh) => /A drystone wall you lay while it stands hits at once, [^.]*\./.exec(words(withTuning({ foldFresh: fresh }), "fold"))?.[0] ?? null)).toEqual([
      "A drystone wall you lay while it stands hits at once, for what it will gain.",
      "A drystone wall you lay while it stands hits at once, for its own gain.",
      null,
    ]);
    expect(words(withTuning({ toppleFold: 1 }), "fold")).toContain("While it stands, Topple hits for the walls' health once more for each wall it throws down.");
    expect(words(withTuning({ lampFree: false }), "lamp")).toBe("Stays on its block and fires at every Work. Every foe is lit. On the meadow, a night thing still in the dark when this light reaches it loses its next move. Width 1.");
    // Temper's `beside` is its card's, not the Lampstone's switch (standing.ts goesBeside).
    expect(words(withTuning({ lampFree: false }), "temper")).toBe(words(fixture, "temper"));
  });

  // Asks T7-spike-words and T7-wall-mend-words (T4 round 4): a spike's words never say "its number", which no card shows
  // as a thing, and a wall gains its mend at each fire after it is built, as the client's wall chip says.
  it("no card says \"its number\" or \"at each later Work\": a spike says what it does each time it fires, and a wall gains at every fire after it is built", () => {
    for (const k of Object.keys(KINDS) as KindKey[])
      for (let tier = 0; tier <= 5; tier++) expect([k, tier, course.cardText!(fixture, fixture.content.cards[kindId(k)]!, tier)]).not.toEqual([k, tier, expect.stringMatching(/its number|this number|at each later Work|for each point/i)]);
  });

  // Regression (T4 r2 verifier, break W15): a card's words must read the game's tuning, so a variant's numbers reach them.
  it("a card's words read the game's own tuning: a variant's magnitude reaches them", () => {
    const g = withTuning({ magnitude: [3, 6, 9, 12, 24] });
    expect(course.cardText!(g, g.content.cards[kindId("pick")]!, 1)).toBe("Hit the front foe for 6. Laid on the seam's face, it digs 2 ore instead if it is no more than one metal softer than the seam. Width 1.");
  });

  // T3 round 3 (LN48, LN50; synthesis "What round 3 changed"): a player reads this world's names. Keys keep the last
  // story's words (LN12), and no player reads a key.
  it("no card at any tier, no rule and no course line says the last world's words", () => {
    const OLD = /\b(Fell|Salt|Noon Hall|glare|splinter|slate|salt-iron|bare|Pail|Stowe|Household|sleep)\b/;
    for (const k of Object.keys(KINDS) as KindKey[]) for (let tier = 0; tier <= 5; tier++) expect([k, tier, course.cardText!(fixture, fixture.content.cards[kindId(k)]!, tier)]).not.toEqual([k, tier, expect.stringMatching(OLD)]);
    for (const r of course.rules) expect([r.id, r.text]).not.toEqual([r.id, expect.stringMatching(OLD)]);
    for (const key of ["pack", "salt", "hall"]) {
      const lines = course.narrate!(view(fightOf(key, BRACES)).mech![COURSE]!, fixture.words as never);
      for (const l of lines) expect([key, l]).not.toEqual([key, expect.stringMatching(OLD)]);
    }
  });

  // Ask T7-sleep-words (its text half): "back to sleep" read as a foe that does nothing; a light only ends Ravenous.
  it("the caves' dark line and rule say a light settles a night thing, so it is no longer Ravenous", () => {
    expect(renderObservation(observe(fixture, fightOf("salt", BRACES)))).toContain("A light you set down settles them, so they are no longer Ravenous.");
    expect(course.rules.find((r) => r.id === "light.salt")?.text).toMatch(/A light settles it, and it is no longer Ravenous\.$/);
  });

  // Regression (T4 r3 verifier, break W07): the rule a rules page and the wiki read for promise 5 was held by no test, so
  // it could say the Lampstone leaves its block on the meadow only. Round 3 made that every place's rule (LN53; 2.5).
  // T4 round 4: Temper stands beside the course as the Lampstone does; T5 r8: Light the Room too (LN88, LN102).
  it("the rule for things that stand says a Lampstone, a Temper and Light the Room leave their block after their Work, and names no place", () => {
    expect(course.rules.find((r) => r.id === "course.stands")?.text).toBe(
      "A card that stands is built when the Work reaches it, keeps its block for the fight and fires at every Work. A Lampstone, a Temper and Light the Room keep their block only for the Work they are laid, then stand beside the course: they hold no block, they fire there as each later Work starts, and a light there still lights.",
    );
  });

  // 16.0 item 7: `course.spike` rewritten, and `course.count`, `course.fold-strike` and `course.temper-row` added, each
  // held whole so a rules page and the wiki read the rule the Work plays.
  it("the roads' rules, the spike's and the first hand's are the course's, in sections 2 and 3's words", () => {
    const RULES: Readonly<Record<string, string>> = {
      "course.spike": "A spike stands, on its block or beside the course, and fires at every Work with no further act. It either adds to its own number each time it fires, as Light the Room and Struck Lode do, or reads a count, as Raise the Fold and Temper do; never both, and neither has a top. It rings, and its noise goes on to the act's count.",
      "course.count": "Each road counts its own kind, and the count rises: one is 1, two is 3, three is 6, four is 10. Drive Home counts the Cairns standing, Raise the Fold the drystone walls standing from the second, and Temper the worked edges laid in the Work. A card that counts what stands reads the course as it fires: a thing built to its left this Work counts, one laid to its right does not yet, and a thing beside the course, lying flat or gone is no road's.",
      "course.fold-strike": "While Raise the Fold stands and is not flat, each wall, the Fold among them, gains more each time it fires after it is built. It gains the Fold's own size once for each step of the drystone walls standing, counted from the second: nothing with one, 1 with two, 3 with three and 6 with four. Each wall hits the front foe for all it gains. A drystone wall built while the Fold stands hits at once, for what it will gain. Two Folds do not add up: the larger counts, and the other is a wall that rings no noise.",
      "course.temper-row": "Temper keeps its block for the Work it is laid, then stands beside the course. As each later Work starts it reads the row: every edge laid (a Pick, Mattock, Sledge or Chisel) fires 2 tiers higher for each step of the worked edges laid, so 2, 6 and 12 for one to three. A worked edge is one of bluesilver or better, and one laid on the seam's face to dig counts. In the Work it is laid it lifts only the edges to its right, one step fewer: 2 for two, 6 for three. Two Tempers do not add up. It rings as it is laid and in each Work it lifts an edge.",
      "course.first-hand": "A fight's first hand holds Wren's built things first: up to two of the cards that stand. Raise the Fold comes first where the deck holds a drystone wall, and Temper where it holds an edge above the starter's tier. Of the two, the one whose kind the deck holds more of comes first, and of two alike the higher tier. The Fold comes with a wall, then the rest in the shuffle's order, with no second of the first's kind. No light comes where it would light nothing: on the meadow with one foe, in the caves with no night thing, or in a fight already lit. Light the Room and Struck Lode come as any other card.",
      // Raises while the ore lasts (LN43), in the tuning's prices.
      "course.forge": "After each fight won, the forge raises cards one tier at a time while the ore lasts, each no higher than the metal of the ore it is paid in: 3 bluesilver, 4 lake-iron or 6 roots-metal ore a tier.",
    };
    for (const [id, text] of Object.entries(RULES)) expect([id, course.rules.find((r) => r.id === id)?.text]).toEqual([id, text]);
    expect(new Set(course.rules.map((r) => r.id)).size).toBe(course.rules.length);
  });

  // Regression (A1 r1 verifier finding 16): course.draw, course.guard-first and course.face wrote "two", "twice" and "one
  // below" by hand, so a tuning that changed them left the rules saying the old numbers. The module rebuilt on other
  // numbers says the new ones.
  it("the rules' numbers are the tuning's: the draw, the batter and the dig's reach", async () => {
    const { course: other } = await plantedCopy<{ readonly course: Mechanic }>(new URL("../mechanics/course/index.ts", import.meta.url), [
      `import { COURSE_TUNING, courseTuning } from "./tuning.ts";`,
      `import { COURSE_TUNING as REAL, courseTuning } from "./tuning.ts";\nconst COURSE_TUNING = { ...REAL, drawOver: 3, batter: 3, digReach: 2 };`,
    ]);
    const text = (id: string) => other.rules.find((r) => r.id === id)!.text;
    expect(text("course.draw")).toBe("Each turn Wren draws three more cards than the course has blocks.");
    expect(text("course.guard-first")).toContain("Batter strikes walls 3 times as hard");
    expect(text("course.face")).toContain("no more than two below the seam's metal");
  });

  it("the narration's words for the course's events, and none for another module's", () => {
    const words = fixture.words as never;
    expect(course.tell!({ by: COURSE, ev: "dug", n: 3 }, words)).toBe("Dug 3 ore from the seam.");
    expect(course.tell!({ by: COURSE, ev: "flat", n: 1 }, words)).toBe("A wall lies flat.");
    expect(course.tell!({ by: "noise", ev: "told", n: 1 }, words)).toBeNull();
  });

  it("the hand, the piles and the next tier's peek show each card's words at its tier, and so does the text game", () => {
    const s = fightOf("pack", ["pick", ["mattock", 2], ["chisel", 0], "wall", "brace", "lamp"]);
    const v = observe(fixture, s).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    expect(v.hand.length).toBeGreaterThan(0);
    const words = (k: KindKey, tier: number) => `${courseText(KINDS[k].course, tier, t)} Width ${KINDS[k].width}.`;
    for (const c of v.hand) {
      const k = c.card.replace(/^delve_/, "") as KindKey;
      expect([c.card, c.text, c.upgrade?.to.text]).toEqual([c.card, words(k, c.tier), words(k, c.tier + 1)]);
    }
    const text = renderObservation(observe(fixture, s));
    expect(text).toContain(`#${inHand(s, "mattock")[0]}: ${words("mattock", 2)}`);
    // A Brace beside the wall takes the front wolf's bite first, so the wall still stands after the foes' turn.
    const built = work(s, `${inHand(s, "wall")[0]}@0,${inHand(s, "brace")[0]}@1`).state;
    const d = observe(fixture, built).screen;
    if (d.view !== "encounter") throw new Error("not a fight");
    expect(d.exhausted.map((c) => [c.card, c.text])).toEqual([[kindId("wall"), words("wall", 1)]]);
  });

  it("the text game prints the course's events in its own words", () => {
    const s = fightOf("wolf", ["pick", ...BRACES]);
    const { state, events } = work(s, `${inHand(s, "pick")[0]}@3`);
    const lines = narrate(events, observe(fixture, s), observe(fixture, state));
    // The Work's lines name the card and its block (T5 r3 looker-screen S17).
    expect(lines).toContain("Block 4: Pick fires at stone.");
    expect(lines).toContain("Pick digs 2 ore from the seam.");
    expect(lines.some((l) => l.startsWith("course:"))).toBe(false);
  });
});


// ---- A1: the contract's members the course states (LN38, LN40) -------------------------------------------------------

describe("A1: the course states the contract's forecast, an event's about and what stands (LN38, LN40)", () => {
  // LN38 (harness HG-B item 1): the forecast is the contract's member, which core's payloadForecast reads on a public copy
  // of the fight; the course's own `forecast` reads it there.
  it("LN38: core's payloadForecast reads the course's forecast: the fires the step then makes, by card, block and tier, and null for a refused row", () => {
    const s = fightOf("tor", ["grain", "pick", "swing", ...BRACES]);
    const [grain, pick, swing] = [inHand(s, "grain")[0]!, inHand(s, "pick")[0]!, inHand(s, "swing")[0]!];
    const row = `${grain}@0,${swing}@1,${pick}@2`;
    const said = payloadForecast(read(s), row);
    if (said === null || said === undefined) throw new Error("the course gave no forecast");
    const fired = flat(work(s, row).events).flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "fired" ? [{ at: e.about?.block, card: e.about?.card, tier: e.n }] : []));
    expect(said.map((f) => ({ at: f.at, card: f.card, tier: f.tier }))).toEqual(fired);
    expect(said.filter((f) => f.card === pick).map((f) => f.times)).toEqual([1, 2]);
    expect(forecast(fixture, s, row)).toEqual(said.map((f) => ({ at: f.at, uid: f.card, tier: f.tier, times: f.times })));
    expect(payloadForecast(read(s), `${pick}@0,${grain}@0`)).toBeNull();
  });

  // The contract's fire has a place from 0 (`mechanic.forecast`); a thing beside the course fires from none. The member
  // lists the fires on the course, and the module's own forecast keeps Temper's at -1 for the page's marks beside it
  // (ask A1-forecast-bounds asks the contract for a fire from no place).
  it("LN38: a fire beside the course is the module's own forecast's, at -1, and the member's fires on the course are the same", () => {
    const s0 = fightOf("tor", ["temper", ...BRACES]);
    const tp = inHand(s0, "temper")[0]!;
    const one = work(s0, `${tp}@0`).state;
    const brace = inHand(one, "brace")[0]!;
    const said = payloadForecast(read(one), `${brace}@0`)!;
    expect(said.map((f) => [f.at, f.card])).toEqual([[0, brace]]);
    expect(forecast(fixture, one, `${brace}@0`)!.filter((f) => f.at >= 0)).toEqual(said.map((f) => ({ at: f.at, uid: f.card, tier: f.tier, times: f.times })));
    expect(forecast(fixture, one, `${brace}@0`)!.filter((f) => f.at < 0).map((f) => f.uid)).toEqual([tp]);
  });

  // LN38 (harness HG-B item 2): a course event says what it is about as data, so a screen stamps it on its own cue.
  it("LN38: a course event carries the card, the block and the foe it is about", () => {
    const s = fightOf("pack", ["wall", ...BRACES]);
    const wall = inHand(s, "wall")[0]!;
    const built = flat(work(s, `${wall}@0`).events).find((e) => e.e === "mech" && e.by === COURSE && e.ev === "built");
    expect(built).toMatchObject({ about: { card: wall, block: 0 } });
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

describe("A1: a card's words say what the slice's players found missing (asks T7-lamp-words, T7-dig-words, T7-lamp-place, T7-card-words-long)", () => {
  const words = (k: KindKey, game: Game = fixture) => course.cardText!(game, game.content.cards[kindId(k)]!, 1)!;

  // Regression (ask T7-lamp-words; T7 r4 looker-first-timer F1): laid after the blow that fells the front foe, a light
  // reaches the foe behind once it stands in front, in Wren's own lamp, and it loses nothing; the words promised it would.
  it("ask T7-lamp-words: a light's words say a night thing loses its next move only if it is still in the dark when the light reaches it, as the Work does", () => {
    for (const k of ["lamp", "lightroom"] as const) expect([k, words(k)]).toEqual([k, expect.stringContaining("On the meadow, a night thing still in the dark when this light reaches it loses its next move.")]);
    expect(renderObservation(observe(fixture, fightOf("pack", BRACES)))).toContain("a night thing still in the dark when the light reaches it loses its next move.");
    const s0 = fightOf("pack", ["pick", "lamp", ...BRACES]);
    const s = edit(s0, (es) => void (es.enc.enemies[0]!.hp = 1));
    const [pick, lamp] = [inHand(s, "pick")[0]!, inHand(s, "lamp")[0]!];
    const back = foeAt(s, 1);
    expect(hesitated(work(s, `${lamp}@0,${pick}@1`).events)).toEqual([back]);
    expect(hesitated(work(s, `${pick}@0,${lamp}@1`).events)).toEqual([]);
  });

  // Regression (ask T7-dig-words; T7 r5 looker-rules finding 2): in the caves a stone Pick laid on the lake-iron face hit
  // instead, and its words said it digs.
  it("ask T7-dig-words: a digger's words say when it digs, in the rule's own reach, and the face agrees", () => {
    expect(words("pick")).toContain("Laid on the seam's face, it digs 2 ore instead if it is no more than one metal softer than the seam.");
    expect(words("pick", withTuning({ digReach: 0 }))).toContain("it digs 2 ore instead if it is as hard as the seam or harder.");
    expect(words("pick", withTuning({ digReach: 2 }))).toContain("it digs 2 ore instead if it is no more than two metals softer than the seam.");
    // The caves' seam is lake-iron: a bluesilver Pick on the face is one metal softer and digs; a stone one hits instead.
    const dug = (tier: number): boolean => {
      const s = fightOf("salt", [["pick", tier], ...BRACES]);
      return courseEvents(work(s, `${inHand(s, "pick")[0]}@${courseIn(s).len - 1}`).events).some((e) => e.startsWith("dug:"));
    };
    expect([dug(2), dug(1)]).toEqual([true, false]);
  });

  // Ask T7-lamp-place (T7 r5 looker-first-timer F8): the Lampstone named "the Fell" before any page had. The place its
  // words name is the one the first act's title and every one of its fights show before a card is dealt.
  it("ask T7-lamp-place: the place a light's words name is the first act's, by the word its title and its fights show", () => {
    expect(words("lamp")).toMatch(/\bmeadow\b/);
    const act1 = Object.values(pack.content.cases).filter((c) => c.act === 1);
    expect(act1.length).toBeGreaterThan(0);
    for (const c of act1) expect([c.id, c.scene.name]).toEqual([c.id, PLACE_NAMES.fell]);
    expect(PLACE_NAMES.fell.toLowerCase()).toContain("meadow");
  });

  // Ask T7-card-words-long (T7 r9 looker-first-timer F5): Raise the Fold's words were 140, Temper's 112, Light the Room's
  // 75. What a card does on its first Work, a second copy and a wall built under the Fold are their rules' (course.temper-row,
  // course.fold-strike) and the page's; each card's words keep what the slice's players needed (the Fold's flat stand,
  // Temper's dig, each road past its last number).
  it("ask T7-card-words-long: the long cards leave their rules' edge cases to the rules, and keep what players needed", () => {
    const n = (k: KindKey) => words(k).split(/\s+/).length;
    expect([n("fold") < 140, n("temper") < 112, n("lightroom") < 75]).toEqual([true, true, true]);
    for (const k of ["fold", "temper", "lightroom"] as const) expect([k, words(k)]).toEqual([k, expect.not.stringMatching(/If two|only one counts|built while it stands|one step less/)]);
    // Regression (A1 r1 verifier finding 11): the cut left out what Temper does in the Work it is laid in and that a wall
    // laid under the Fold hits at once, each of which decides where a card goes in the row.
    expect(words("temper")).toContain("In the Work you lay it, it counts and lifts only those to its right, one step fewer.");
    expect(words("fold")).toContain("A drystone wall you lay while it stands hits at once, for what it will gain.");
    expect(words("fold")).toContain("stands again only when it next fires");
    expect(words("temper")).toContain("digging on the face counted too");
    for (const k of ["drive", "fold", "temper"] as const) expect([k, words(k)]).toEqual([k, expect.stringContaining("and more with each one after")]);
  });
});
