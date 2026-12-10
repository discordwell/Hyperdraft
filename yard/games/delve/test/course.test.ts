// The course module over the fight (T4 unit course): its promises from section 16.2 of
// docs/yard/delve/mechanic/synthesis.md that the module holds (2, 6, 13, 14, 16, 20, 21, 23, and 1 and 7 through the
// engine), the rules it adds around the Work (rime, the draw, the first hand, the dark of each place), and the
// contract's X4b members as the course gives them (the forge between fights, a card's words on every screen, an event's
// words in the narration, rime as an enemy's word). Its value at the search's leaf, and a player that reads it, are in
// value.test.ts (T4 round 3 moved them there, so the unit that owns value.ts owns its examples). Each deliberate break
// is run through the same example as the module and shown caught.

import { describe, expect, it } from "vitest";
import type { EncSim, EventBlock, Game, GameState, Mechanic, PatternDef } from "../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, cloneState, createLog, enemyPattern, hesitate, legalAction, legalActions, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { FIGHTS, fightId } from "../content/fights.ts";
import { foeId as packFoe } from "../content/foes.ts";
import { course } from "../mechanics/course/index.ts";
import { forgeApply, forgeMenu } from "../mechanics/course/forge.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../mechanics/course/kinds.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { courseText } from "../mechanics/course/words.ts";
import type { CourseState } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import type { Entry } from "./helpers/course-fixture.ts";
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
    // A Fold at health 1 mends 5 and 4 for its number at the Work (10), and two wolves' 7s knock it flat.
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
   * the course, each foe's line is followed by its moves in the content's order. A foe that repeats them has its first
   * marked next once its intent is read, and none marked while it is not; a foe that picks says so. Returns what is
   * wrong, by fight and foe; empty when every line is right.
   */
  function textMoves(g: Game): string[] {
    const wrong: string[] = [];
    for (const f of FIGHTS.filter((x) => x.place === "hall")) {
      const s = opening(g, fightId(f.n));
      const lit = edit(s, (es, c) => raise(es, c, deckOf(s, "lamp")[0]!, -1, { width: 0 }), g);
      for (const [when, x] of [["unlit", s], ["lit", lit]] as const) {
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
              : when === "lit"
                ? line.includes(`${order[0]} (next)`)
                : line.includes("which is next is not seen") && !line.includes("(next)"));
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

  it("promise 27: in the Old Country the text game lists each foe's moves in order, lit or not, and marks the next only while its intent is read", () => {
    expect(textMoves(pack)).toEqual([]);
  });

  it("break: a pack that does not make the order public (no `movesShown`), caught by the text game's half of promise 27", () => {
    const { movesShown: _shown, ...hidden } = pack.content;
    expect(textMoves({ ...pack, content: hidden }).length).toBeGreaterThan(0);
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

describe("promise 20: a fight's first hand holds up to two built things, in the shuffle's order", () => {
  it("promise 20: the starter opens with its wall and its lampstone in every one of twenty shuffles", () => {
    const starter: readonly Entry[] = ["pick", "pick", "mattock", "chisel", "swing", "grain", "brace", "brace", "wall", "lamp"];
    for (let seed = 1; seed <= 20; seed++) expect(handKinds(fightOf("pack", starter, { seed }))).toEqual(expect.arrayContaining(["wall", "lamp"]));
  });

  /**
   * A deck with four built things: over twenty shuffles, the hand is the first two the shuffle gave, then the rest of
   * the pile in the shuffle's order. Returns the seeds where it is not.
   */
  function firstHand(game: Game): number[] {
    const deck: readonly Entry[] = ["wall", "lamp", "hone", "temper", "pick", "pick", "pick", "pick", "pick", "pick"];
    const bad: number[] = [];
    for (let seed = 1; seed <= 20; seed++) {
      const log = createLog(true);
      const s = fightOf("tor", deck, { seed, game, log });
      const order = flat(log.take()).find((e) => e.e === "shuffled")!;
      if (order.e !== "shuffled") throw new Error("no shuffle");
      const built = order.order.filter((u) => ["wall", "lamp", "hone", "temper"].some((k) => s.run.deck[u]!.card === kindId(k as KindKey))).slice(0, 2);
      const expected = [...built, ...order.order.filter((u) => !built.includes(u))].slice(0, 6);
      if (JSON.stringify(read(s, game).enc.piles.hand.map((h) => h.uid)) !== JSON.stringify(expected)) bad.push(seed);
    }
    return bad;
  }

  it("promise 20: a deck with four built things opens with the first two the shuffle gave", () => {
    expect(firstHand(fixture)).toEqual([]);
  });

  it("break: a first hand of three built things, caught by promise 20's example", () => {
    expect(firstHand(withTuning({ firstHand: 3 })).length).toBeGreaterThan(0);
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
  it("fork spike-bill's spike-two-blocks: a spike takes two touching free blocks in the row", () => {
    const deck: readonly Entry[] = ["temper", ...BRACES];
    const two = withTuning({ spikeWidth: 2 });
    const s = fightOf("tor", deck, { game: two });
    const [t] = inHand(s, "temper", two);
    expect([legalAction(two, s, `endTurn:${t}@3`), legalAction(fixture, fightOf("tor", deck), `endTurn:${t}@3`)].map((l) => l !== null)).toEqual([false, true]);
    const { state } = work(s, `${t}@0`, two);
    expect(courseIn(state, two).built.map((b) => [b.at, b.width])).toEqual([[0, 2]]);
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
    const close = (game: Game, c: Partial<CourseState>) => course.run!.close({ game } as EncSim, { ...courseIn(fightOf("wolf", BRACES)), ...c } as never, { ore: { 2: 1 } });
    const whole = withTuning({ seamPays: "whole" });
    expect(close(fixture, { dug: 2, loose: 1 })).toEqual({ ore: { 2: 4 } });
    expect(close(whole, { dug: 2, loose: 1 })).toEqual({ ore: { 2: 2 } });
    expect(close(whole, { dug: 4, loose: 1, seam: { metal: 2, ore: 0, start: 4 } })).toEqual({ ore: { 2: 6 } });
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
    expect(offers[1]).toEqual({ payload: "raise:1", name: "Forge Pick #1 to bluesilver", price: "3 bluesilver ore", gives: "Width 1. Hit 8. Laid on the seam's face, it digs 3 ore instead." });
  });

  it("promise 23: a bluesilver Pick is at bluesilver ore's metal and is not offered, and two bluesilver ore buy nothing", () => {
    expect(forgeMenu(fixture, run(), { ore: { 2: 3 } }).map((o) => o.payload)).not.toContain("raise:3");
    expect(forgeMenu(fixture, run(), { ore: { 2: 2 } })).toEqual([]);
  });

  it("promise 23: on the board of the meadow, three bluesilver ore raise a stone Pick to bluesilver and a second three do nothing to it", () => {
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
    expect(legalActions(fixture, r.state).some((x) => x.key.startsWith("mech:course:"))).toBe(true);
  });

  const names = (offers: readonly { readonly name: string }[]) => offers.map((o) => o.name.replace(/ #\d+/, ""));
  const close = (key: string) => course.run!.close({ game: fixture } as EncSim, { ...courseIn(fightOf(key, BRACES)), dug: 4 } as never, { ore: { 2: 1 } });

  // Regression (T4 r2 verifier, finding 6): the pack held one count of ore and the forge priced and capped by the act, so
  // the meadow's ore bought roots-metal in the Old Country. 4.2: ore keeps its metal; roots-metal comes only from the Old
  // Country.
  it("promise 23 and 4.2: a fight won pays its seam's metal, and the meadow's ore raises no card past bluesilver, in any act", () => {
    expect([close("wolf"), close("salttor"), close("halltor")]).toEqual([{ ore: { 2: 5 } }, { ore: { 2: 1, 3: 4 } }, { ore: { 2: 1, 4: 4 } }]);
    const hall = cloneState(fightOf("halltor", [["pick", 3], ["mattock", 2], ["brace", 1]])).run;
    hall.act = 3 as never;
    expect(names(forgeMenu(fixture, hall, { ore: { 2: 8 } }))).toEqual(["Forge Brace to bluesilver"]);
    expect(names(forgeMenu(fixture, hall, { ore: { 4: 8 } }))).toEqual(["Forge Mattock to lake-iron", "Forge Pick to roots-metal", "Forge Brace to bluesilver"]);
  });

  it("promise 23: a tier costs less than one plain seam of its metal's place: three bluesilver, four lake-iron or six roots-metal ore, paid in the lowest metal that reaches it", () => {
    const r = fightOf("salttor", [["pick", 2], ["brace", 1]]).run;
    expect(forgeMenu(fixture, r, { ore: { 3: 3 } })).toEqual([]);
    expect(forgeMenu(fixture, r, { ore: { 3: 4 } }).map((o) => [o.name.replace(/ #\d+/, ""), o.price])).toEqual([["Forge Pick to lake-iron", "4 lake-iron ore"], ["Forge Brace to bluesilver", "4 lake-iron ore"]]);
    expect(forgeMenu(fixture, r, { ore: { 4: 5 } })).toEqual([]);
    expect(forgeMenu(fixture, r, { ore: { 2: 3, 4: 6 } }).map((o) => o.price)).toEqual(["6 roots-metal ore", "3 bluesilver ore"]);
    const s = cloneState(fightOf("salttor", [["pick", 2], ["brace", 1]]));
    const brace = deckOf(s, "brace")[0]!;
    expect(forgeApply({ game: fixture, state: s, log: createLog(false) }, { ore: { 2: 3, 4: 6 } }, `raise:${brace}`)).toEqual({ ore: { 2: 0, 4: 6 } });
    expect(s.run.deck[brace]!.tier).toBe(2);
  });

  it("promise 23: no card past the top tier is offered, and a payload the menu would not offer is refused", () => {
    const r = fightOf("halltor", [["pick", 4], "brace"]).run;
    expect(names(forgeMenu(fixture, r, { ore: { 4: 99 } }))).toEqual(["Forge Brace to bluesilver"]);
    const s = cloneState(fightOf("halltor", [["pick", 4], "brace"]));
    const sim = { game: fixture, state: s, log: createLog(false) };
    expect(() => forgeApply(sim, { ore: { 4: 99 } }, `raise:${deckOf(s, "pick")[0]}`)).toThrow(/does not take/);
    expect(() => forgeApply(sim, { ore: { 2: 2 } }, `raise:${deckOf(s, "brace")[0]}`)).toThrow(/does not take/);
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
    expect(courseText(KINDS.pick.course, 1, t)).toBe("Hit 5. Laid on the seam's face, it digs 2 ore instead.");
    expect(courseText(KINDS.pick.course, 0, t)).toBe("Hit 3. Laid on the seam's face, it digs 1 ore instead.");
    expect(courseText(KINDS.mattock.course, 1, t)).toBe("Hit 12. Laid on the seam's face, it digs 4 ore instead.");
    expect(courseText(KINDS.chisel.course, 2, t)).toBe("Hit the farthest foe 8. The next card gains a tier.");
    expect(courseText(KINDS.wall.course, 1, t)).toBe("Stays on its block as a wall with 10 health. At each later Work it gains 5 health, even past 10. At 0 health it breaks and goes to the discard pile.");
    // Temper's edges are named by the game's cards (cardText); courseText alone says what they do.
    expect(courseText(KINDS.temper.course, 1, t)).toBe("Stays on its block and fires at every Work. Its number goes up by 1 each time it fires, with no limit; every card that hits to its right fires that many tiers higher. It makes 1 noise at every Work.");
    expect(courseText(KINDS.prop.course, 1, t)).toBe("After this Work the course gains a block for the rest of the fight, and you draw a card more each turn. Once it fires, it is gone for the rest of the fight.");
    expect(course.cardText!(fixture, fixture.content.cards[kindId("pail")]!, 1)).toBe("Width 1. Every night thing stops still, as it would at dawn, for a turn (it loses its next move) and takes 10. Once it fires, it is gone for the rest of the fight.");
  });

  // Regression (T5 r1 finding F9): a card's width, its only cost, was on no screen; every face reads the card's words.
  it("a card's words open with its width, and a spike's follow the tuning's spikeWidth", () => {
    expect(course.cardText!(fixture, fixture.content.cards[kindId("mattock")]!, 1)).toBe("Width 2. Hit 12. Laid on the seam's face, it digs 4 ore instead.");
    expect(course.cardText!(fixture, fixture.content.cards[kindId("sledge")]!, 1)).toMatch(/^Width 3\. /);
    const two = withTuning({ spikeWidth: 2 });
    expect(course.cardText!(two, two.content.cards[kindId("temper")]!, 1)).toMatch(/^Width 2\. Stays on its block /);
  });

  // Regression (T4 r2 verifier, breaks W1 to W6, W11): twelve kinds' words were held by nothing, and the pack's test
  // compares the words with the same function that writes them.
  it("every kind's words at stone say what section 3 says, at the draft numbers (M 5, D 2)", () => {
    const SECTION_3: Readonly<Record<KindKey, string>> = {
      pick: "Hit 5. Laid on the seam's face, it digs 2 ore instead.",
      mattock: "Hit 12. Laid on the seam's face, it digs 4 ore instead.",
      sledge: "Hit every foe 12.",
      chisel: "Hit the farthest foe 5. The next card gains a tier.",
      brace: "Guard 6.",
      swing: "The next card fires twice.",
      grain: "Every card to the right gains a tier.",
      prop: "After this Work the course gains a block for the rest of the fight, and you draw a card more each turn. Once it fires, it is gone for the rest of the fight.",
      wall: "Stays on its block as a wall with 10 health. At each later Work it gains 5 health, even past 10. At 0 health it breaks and goes to the discard pile.",
      lamp: "Stays on its block and fires at every Work. Every foe is lit. On the meadow, a night thing in the dark loses its next move when this light first reaches it. After this Work it moves off the course and keeps shining beside it.",
      hone: "Stays on its block and fires at every Work. The next card gains a tier.",
      cairn: "Stays on its block and fires at every Work. Every card to the right gains a tier.",
      drive: "Hit 5, or 15 with two things standing on the course, 30 with three, 50 with four, and so on.",
      topple: "Throw down every drystone wall to the left: hit the front foe for their health. They go to the discard pile and their blocks are free.",
      dazzle: "Hit every lit foe 6.",
      pail: "Every night thing stops still, as it would at dawn, for a turn (it loses its next move) and takes 10. Once it fires, it is gone for the rest of the fight.",
      muffle: "Digs to the right make no noise this Work.",
      burst: "Hit every foe 1 for each ore dug this fight.",
      temper: "Stays on its block and fires at every Work. Its number goes up by 1 each time it fires, with no limit; every Pick, Mattock, Sledge or Chisel to its right fires that many tiers higher. It makes 1 noise at every Work.",
      fold: "Stays on its block as a wall with 10 health. At each later Work it gains 5 health, even past 10. At 0 health it lies flat and keeps its block. Its number goes up by 1 each time it fires, with no limit; each time a wall gains health, it gains 4 more for each point of this number and hits the front foe for all it gained. It makes 1 noise at every Work.",
      lightroom: "Stays on its block and fires at every Work. Its number goes up by 1 each time it fires, with no limit; every foe takes 5 for each point of its number. Every foe is lit. On the meadow, a night thing in the dark loses its next move when this light first reaches it. It makes 1 noise at every Work.",
      lode: "Stays on its block and fires at every Work. Its number goes up by 1 each time it fires, with no limit; every foe takes 3 for each point of its number; it shakes 1 ore loose, yours when the fight is won. While it stands, every ore dug from the seam also hits every foe for 3. That ore makes 1 noise, as dug ore does.",
    };
    for (const k of Object.keys(KINDS) as KindKey[]) expect([k, course.cardText!(fixture, fixture.content.cards[kindId(k)]!, 1)]).toEqual([k, `Width ${KINDS[k].width}. ${SECTION_3[k]}`]);
  });

  // Regression (T4 r2 verifier, break W15): a card's words must read the game's tuning, so a variant's numbers reach them.
  it("a card's words read the game's own tuning: a variant's magnitude reaches them", () => {
    const g = withTuning({ magnitude: [3, 6, 9, 12, 24] });
    expect(course.cardText!(g, g.content.cards[kindId("pick")]!, 1)).toBe("Width 1. Hit 6. Laid on the seam's face, it digs 2 ore instead.");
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
  it("the rule for things that stand says a Lampstone leaves its block after its Work, and names no place", () => {
    expect(course.rules.find((r) => r.id === "course.stands")?.text).toBe(
      "A card that stands is built when the Work reaches it, keeps its block for the fight and fires at every Work. A Lampstone keeps its block only for the Work it is laid, then stands beside the course and still lights.",
    );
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
    const words = (k: KindKey, tier: number) => `Width ${KINDS[k].width}. ${courseText(KINDS[k].course, tier, t)}`;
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

