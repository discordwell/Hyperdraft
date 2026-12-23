// The parties on the line (unit line-foes, T4 round 4, 2026-12-20; synthesis 2.12, 2.13, 4.3; LN651): each word a foe
// says to the line and each hit word the line reads, played through the engine on a test foe that says it every turn
// (`helpers/foes.ts`, over the fixture), the plan's promises 39 and 42, and the break promise 39's example catches.
//
// Round 2's file tested the bail, the heave, the squeeze, the Provost's example and the spot a rope closed; those rules
// are gone (synthesis 17), and so are their tests. Carried, refit to a line that is never lost: polish on a riding line
// only, the fee, sand, the whistle, the grab and its fall, the seize and its fall, penance, the load and its place in the
// act, wages, loot, the Forewarned, the words' clauses, and promise 39's driven states (round 2's promise 22).

import { beforeAll, describe, expect, it } from "vitest";
import type { EncSim, EnemyUid, EventBlock, Game, GameState, LogEntry, Mechanic } from "../../../packages/core/src/index.ts";
import { cardId, changeStacks, cloneState, defOf, hesitate, intentHidden, legalAction, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { line } from "../mechanics/line/index.ts";
import { FOE_STATUS, FOE_STATUSES, foesBeforeBlock, foesCheck, LANTERN_PER, lineEnemyOp, lineHitWords, OATH_PER, STRONGBOX } from "../mechanics/line/foes.ts";
import { lineDraw } from "../mechanics/line/cardop.ts";
import { lineOf } from "../mechanics/state.ts";
import type { Blessing, BlessingId, Debt, DebtRun, LineCard, LineState } from "../mechanics/types.ts";
import { HIT_FLAGS, LINE, LINE_FOE_EVS, emptyBar } from "../mechanics/types.ts";
import { cardLineOf, symbolsAt } from "../mechanics/line/data.ts";
import { landingOf } from "../mechanics/line/landing.ts";
import type { FightOpts } from "./helpers/fight.ts";
import { edit, endTurn, fightOf, lineIn, play, read } from "./helpers/fight.ts";
import type { TestCard, TestFoe } from "./helpers/foes.ts";
import { deckOf, fightDef, GUARD_BLOCK, PLAIN_POINTS, testCard, testFight, testFoe, TRICK_POINTS, withFights, withTestFoes } from "./helpers/foes.ts";

/** A game the words are read against with no fight: the tunings' defaults. */
const BARE = { content: { tuning: {} } } as unknown as Game;

/**
 * The fixture with the test foes, read in each block of the engine's tests before its first test, so the words' tests
 * run while the line is being joined.
 */
let G: Game;
const useGame = (): void =>
  beforeAll(async () => {
    G ??= withTestFoes((await import("./helpers/fixture.ts")).fixture);
  });

/** The tests' deck: two of each test trick, two plain cards, two guards. */
const DECK: readonly string[] = deckOf(["spin", 2], ["grind", 2], ["hands", 2], ["flip", 2], ["plain", 2], ["guard", 2]);

/** A fresh fight against a test foe (or a pair: `grab_pair`). */
const start = (name: string, deck: readonly string[] = DECK, opts: FightOpts = {}, game: Game = G): GameState => fightOf(game, testFight(name), deck, { gold: 99, ...opts });

/** A copy of the state whose hand holds exactly these test cards (each the first of its key not already taken), the rest put back on the draw pile, and energy to play them. */
function plantHand(game: Game, s: GameState, keys: readonly TestCard[], energy = 9): GameState {
  const c = cloneState(s);
  const es = read(game, c);
  const piles = es.enc.piles;
  const taken = new Set<number>();
  const uids = keys.map((k) => {
    const uid = Object.values(es.run.deck)
      .filter((x) => x.card === cardId(testCard(k)) && !taken.has(x.uid))
      .map((x) => x.uid as number)
      .sort((a, b) => a - b)[0];
    if (uid === undefined) throw new Error(`plantHand: the deck holds no more ${k}`);
    taken.add(uid);
    return uid;
  });
  const out = (u: number): boolean => !taken.has(u);
  piles.unseen = [...piles.hand.map((h) => h.uid).filter(out), ...piles.unseen.filter(out)];
  piles.window = piles.window.filter(out);
  piles.discard = piles.discard.filter(out);
  piles.exhausted = piles.exhausted.filter(out);
  piles.hand = uids.map((uid) => ({ uid: uid as never, paired: false }));
  es.enc.player.energy = energy;
  return c;
}

/** Plays these test cards in order from a planted hand. */
function plays(s: GameState, keys: readonly TestCard[], game: Game = G): GameState {
  let out = plantHand(game, s, keys);
  for (const k of keys) {
    const es = read(game, out);
    const h = es.enc.piles.hand.find((x) => es.run.deck[x.uid]?.card === cardId(testCard(k)));
    if (h === undefined) throw new Error(`no ${k} in the hand`);
    out = play(game, out, h.uid as number).state;
  }
  return out;
}

/** The uids of the foes on the board, left to right. */
const foesOn = (s: GameState, game: Game = G): number[] => read(game, s).enc.enemies.map((e) => e.uid as number);

/** A foe's stacks of a status. */
const stacks = (s: GameState, foe: number, status: string, game: Game = G): number => ((read(game, s).enc.enemies.find((e) => e.uid === foe)?.statuses as Record<string, number> | undefined)?.[status] ?? 0);

/** The foes' hits on her in a step's events, in order: the hits inside their acts (the closing-in hit is the line's own). */
function foeHits(events: readonly EventBlock[]): number[] {
  const out: number[] = [];
  const walk = (xs: readonly LogEntry[], inAct: boolean): void => {
    for (const x of xs) {
      if ("block" in x) walk(x.children, inAct || x.block === "enemyAct");
      else if (inAct && x.e === "hit" && x.target.unit === "player") out.push(x.amount);
    }
  };
  walk(events as unknown as LogEntry[], false);
  return out;
}

/** A copy of the state with its line planted as their turn finds it, for a word said straight to the line. */
function planted(s: GameState, plant: (l: LineState, es: EncSim) => void, game: Game = G): { readonly es: EncSim; readonly l: LineState } {
  const es = read(game, cloneState(s));
  es.enc.phase = "enemy";
  const l = lineOf(es)!;
  plant(l, es);
  return { es, l };
}

/** A line card of the run's deck by its test key (the first not in `skip`), as it joined the line: its print put on the bar. */
function lineCard(es: EncSim, k: TestCard, points: number, skip: readonly number[] = []): LineCard {
  const c = Object.values(es.run.deck).find((x) => x.card === cardId(testCard(k)) && !skip.includes(x.uid as number));
  if (c === undefined) throw new Error(`no ${k} in the deck`);
  const d = cardLineOf(es.game, defOf(es.game, es.run, c.uid));
  return { uid: c.uid as number, key: testCard(k), tier: 0, points, plain: k === "plain", put: d === null ? emptyBar() : symbolsAt(d, 0) };
}

const keysOf = (l: LineState): string[] => l.cards.map((c) => c.key);

const blessing = (id: BlessingId, n: number): Blessing => ({ id, god: "spin", act: 1, debt: n });
const debtOf = (id: number): Debt => ({ id, god: "spin", blessing: null, act: 1, from: "card" });

// ---- the words ------------------------------------------------------------------------------------------------------------

describe("the parties' words to the line", () => {
  it("every word has a clause of its own that does not say its move's verb again, and a word the line does not know is refused", () => {
    for (const ev of LINE_FOE_EVS) {
      for (const n of [1, 3]) {
        const t = lineEnemyOp.text(ev, n);
        expect(t, ev).toMatch(/^[a-z]/);
        expect(t, ev).not.toMatch(/undefined|NaN|[,.:;]$/);
        // T7-foe-words: "Polish: polishes", "Whistle: whistles", "Seize: seizes", "Rope Off: ropes off".
        expect(t.split(" ")[0], ev).not.toMatch(new RegExp(`^${ev.slice(0, 4)}`));
      }
    }
    expect(new Set(LINE_FOE_EVS.map((ev) => lineEnemyOp.text(ev, 2))).size).toBe(LINE_FOE_EVS.length);
    expect(lineEnemyOp.text("penance", 1)).toBe("hits you 1 for each trick you played this turn");
    expect(() => lineEnemyOp.text("dance", 1)).toThrow(/no words/);
    expect(() => lineEnemyOp.apply({} as EncSim, {} as LineState, "dance", 1, null)).toThrow(/no foe's word/);
  });

  it("every hit word the line reads has a clause, and the Carver's and the Scab's are the debt's to word", () => {
    const line_ = HIT_FLAGS.filter((f) => f !== "due-spin" && f !== "due-grind");
    for (const f of line_) expect(lineHitWords(BARE, f), f).toMatch(/^[a-z0-9]/);
    expect(new Set(line_.map((f) => lineHitWords(BARE, f))).size).toBe(line_.length);
    expect(lineHitWords(BARE, "due-spin")).toBeNull();
    expect(lineHitWords(BARE, "due-grind")).toBeNull();
    expect(lineHitWords(BARE, "reach")).toBeNull();
    expect(lineHitWords(BARE, "lantern")).toBe(`${LANTERN_PER} more for each blessing you hold`);
    expect(lineHitWords(BARE, "oath")).toBe(`${OATH_PER} more for each debt you owe`);
    expect(lineHitWords(BARE, "due-hands")).toBe("if it gets through, it takes 1 Grip");
    expect(lineHitWords(BARE, "loot")).toBe("whatever your Block doesn't stop, you also lose in coin");
  });

  it("the foes' statuses each change a hit and last until the line takes them off", () => {
    expect(FOE_STATUSES.map((d) => [d.id, d.behaviour, d.ticks])).toEqual([
      [FOE_STATUS.strongbox, "hitBonus", "never"],
      [FOE_STATUS.lantern, "hitBonus", "never"],
      [FOE_STATUS.oath, "hitBonus", "never"],
      [FOE_STATUS.cue, "hitBonus", "never"],
      [FOE_STATUS.upLate, "hitBonus", "never"],
      [FOE_STATUS.interest, "hitBonus", "never"],
      [FOE_STATUS.yanked, "dealsLess", "never"],
    ]);
  });
});

// ---- each word through the engine -------------------------------------------------------------------------------------------

describe("each word does what its clause says", () => {
  useGame();

  it("polish takes the last trick off a riding line, its points and its print; a plain card stays", () => {
    const s = endTurn(G, plays(start("polish"), ["spin", "grind", "plain"]), "ride").state;
    const l = lineIn(G, s);
    expect(keysOf(l)).toEqual([testCard("spin"), testCard("plain")]);
    expect([l.trickPoints, l.plainPoints, l.bar.grind]).toEqual([TRICK_POINTS, PLAIN_POINTS, 0]);
  });

  it("polish takes back all a trick put on the bar, a Wind Up's extra spin with it, so no symbol stays with no card that put it", async () => {
    // T4 r4 verifier, finding 5: polish took the card's own print, so the spin a Wind Up (or a part, a blessing, a spot)
    // added with it stayed on the bar with no card in the line, counting for the multiplier and the feats.
    const { handUid, plantHand: plantKeys } = await import("./helpers/fixture.ts");
    let s = plantKeys(G, start("polish", [...DECK, "wind_up"]), ["wind_up", testCard("spin")]);
    for (const k of ["wind_up", testCard("spin")]) s = play(G, s, handUid(G, s, k)).state;
    expect(lineIn(G, s).bar.spin, "the Wind Up's own spin, and the spin trick's two").toBe(3);
    const l = lineIn(G, endTurn(G, s, "ride").state);
    expect(keysOf(l)).toEqual(["wind_up"]);
    // Polish takes the spin trick's two; decay takes the Wind Up's one.
    expect(l.bar.spin).toBe(0);
  });

  /** Polish's example on a game: on a line of two tricks, it takes one off a riding line and none off a line that did not ride or rides under Four Under. */
  function polishRidesOnly(game: Game): boolean {
    const fresh = start("polish", DECK, {}, game);
    const left = (rode: boolean, riding: LineState["riding"]): number => {
      const { es, l } = planted(
        fresh,
        (x, e) => {
          x.cards = [lineCard(e, "spin", TRICK_POINTS), lineCard(e, "flip", TRICK_POINTS)];
          x.trickPoints = 2 * TRICK_POINTS;
          x.bar = { spin: 1, grind: 0, hands: 0, flip: 1 };
          x.rode = rode;
          x.riding = riding;
        },
        game,
      );
      game.rules.mechanics.defining.enemyOp!.apply(es, l as never, "polish", 1, es.enc.enemies[0]!.uid);
      return l.cards.length;
    };
    return left(true, null) === 1 && left(false, null) === 2 && left(true, "fourUnder") === 2;
  }

  it("polish takes nothing off a line that did not ride, nor under Four Under (promise 15, the foe's half)", () => {
    expect(polishRidesOnly(G)).toBe(true);
  });

  it("break: polish on a line that did not ride, caught by polish's example", () => {
    const takesAny: typeof line = {
      ...line,
      enemyOp: { ...line.enemyOp!, apply: (es, s, ev, n, by) => (ev === "polish" ? void s.cards.splice(-n) : line.enemyOp!.apply(es, s, ev, n, by)) },
    };
    expect(polishRidesOnly({ ...G, rules: { ...G.rules, mechanics: { ...G.rules.mechanics, defining: takesAny as unknown as Mechanic } } })).toBe(false);
  });

  it("a rope: no grinds on her next turn, and it ends with that turn", () => {
    const s = endTurn(G, start("rope"), "ride").state;
    expect(lineIn(G, s).roped).toBe(true);
    const roped = plantHand(G, s, ["grind", "spin"]);
    const es = read(G, roped);
    const [grind, spin] = es.enc.piles.hand.map((h) => h.uid as number);
    expect(legalAction(G, roped, `play:${grind}`)).toBeNull();
    expect(legalAction(G, roped, `play:${spin}`)).not.toBeNull();
    // Planted on a fight with no rope: the turn after ends it.
    const once = edit(G, start("dummy"), (x) => void (lineOf(x)!.roped = true));
    expect(lineIn(G, endTurn(G, once, "ride").state).roped).toBe(false);
  });

  it("a whistle: no riding with a card in the line next turn, a landing still listed, and an empty line still stays on", () => {
    const s = endTurn(G, start("whistle"), "ride").state;
    expect(lineIn(G, s).whistled).toBe(true);
    expect(legalAction(G, s, "endTurn:ride")).not.toBeNull();
    const up = plays(s, ["spin"]);
    const [foe] = foesOn(up);
    expect(legalAction(G, up, "endTurn:ride")).toBeNull();
    expect(legalAction(G, up, `endTurn:land:${foe}`)).not.toBeNull();
    const once = edit(G, start("dummy"), (x) => void (lineOf(x)!.whistled = true));
    expect(lineIn(G, endTurn(G, once, "ride").state).whistled).toBe(false);
  });

  it("a grab: a landing only on the grabber, and his fall frees her", () => {
    const s = endTurn(G, start("grab_pair"), "ride").state;
    const [grabber, other] = foesOn(s) as [number, number];
    expect(lineIn(G, s).grabbedBy).toBe(grabber);
    expect(legalAction(G, s, "endTurn:ride")).not.toBeNull();
    const up = plays(s, ["plain"]);
    expect(legalAction(G, up, "endTurn:ride")).not.toBeNull();
    expect(legalAction(G, up, `endTurn:land:${other}`)).toBeNull();
    expect(legalAction(G, up, `endTurn:land:${grabber}`)).not.toBeNull();
    const low = edit(G, up, (es) => void (es.enc.enemies.find((e) => e.uid === grabber)!.hp = 1));
    const after = endTurn(G, low, `land:${grabber}`).state;
    expect(foesOn(after)).not.toContain(grabber);
    expect(lineIn(G, after).grabbedBy).toBeNull();
  });

  it("the net takes 1 Grip off a riding line of its mark or more, and none off a line under it", () => {
    const covered = (s: GameState) => edit(G, s, (es) => {
      es.enc.player.block = 50;
      lineOf(es)!.grip = 2;
    });
    const over = endTurn(G, covered(plays(start("net"), ["spin", "grind"])), "ride").state;
    expect(lineIn(G, over).grip).toBe(1);
    const under = endTurn(G, covered(plays(start("net"), ["spin"])), "ride").state;
    expect(lineIn(G, under).grip).toBe(2);
  });

  it("the fee takes coin for a riding line only, and never more than she has", () => {
    expect(endTurn(G, plays(start("fee"), ["plain"]), "ride").state.run.gold).toBe(99 - 8);
    const s = plays(start("fee"), ["plain"]);
    expect(endTurn(G, s, `land:${foesOn(s)[0]}`).state.run.gold).toBe(99);
    expect(endTurn(G, start("fee"), "ride").state.run.gold).toBe(99);
    expect(endTurn(G, plays(start("fee", DECK, { gold: 3 }), ["plain"]), "ride").state.run.gold).toBe(0);
  });

  it("sand takes from her next landing", () => {
    let s = endTurn(G, start("sand"), "ride").state;
    expect(lineIn(G, s).sand).toBe(6);
    s = plays(s, ["plain", "plain"]);
    const [foe] = foesOn(s) as [number];
    const before = read(G, s).enc.enemies[0]!.hp;
    const after = endTurn(G, s, `land:${foe}`).state;
    expect(before - read(G, after).enc.enemies[0]!.hp).toBe(2 * PLAIN_POINTS - 6);
  });

  it("a landing spends the sand and the mark", () => {
    const s = plays(edit(G, start("dummy"), (es) => void Object.assign(lineOf(es)!, { sand: 1, marked: true })), ["plain"]);
    const l = lineIn(G, endTurn(G, s, `land:${foesOn(s)[0]}`).state);
    expect([l.sand, l.marked]).toEqual([0, false]);
  });

  it("the mark: her next landing is a fifth smaller", () => {
    let s = endTurn(G, start("mark"), "ride").state;
    expect(lineIn(G, s).marked).toBe(true);
    s = plays(s, ["plain", "plain"]);
    const before = read(G, s).enc.enemies[0]!.hp;
    const after = endTurn(G, s, `land:${foesOn(s)[0]}`).state;
    const fifthLess = (2 * PLAIN_POINTS * 4) / 5;
    expect([Math.floor(fifthLess), Math.ceil(fifthLess)]).toContain(before - read(G, after).enc.enemies[0]!.hp);
  });

  it("a heckle: next turn a trick of the same kind as the one before it scores nothing, its symbols still on the bar, and it ends with that turn", () => {
    const s = endTurn(G, start("heckle"), "ride").state;
    expect(lineIn(G, s).heckled).toBe(true);
    const l = lineIn(G, plays(s, ["spin", "plain", "spin", "grind", "grind"]));
    expect(l.cards.map((c) => c.points)).toEqual([TRICK_POINTS, PLAIN_POINTS, 0, TRICK_POINTS, 0]);
    expect([l.trickPoints, l.bar.grind]).toEqual([2 * TRICK_POINTS, 2 * symbolsAt(cardLineOf(G, G.content.cards[cardId(testCard("grind"))]!)!, 0).grind]);
    // The last trick of the turn before counts too.
    const rode = edit(G, endTurn(G, plays(start("dummy"), ["flip"]), "ride").state, (x) => void (lineOf(x)!.heckled = true));
    expect(lineIn(G, plays(rode, ["flip"])).cards.at(-1)!.points).toBe(0);
    expect(lineIn(G, endTurn(G, rode, "ride").state).heckled).toBe(false);
  });

  it("a lift: her next hand is a card short by whoever took it, never of its last, and whole again the turn after", () => {
    const hand = (s: GameState): number => read(G, s).enc.piles.hand.length;
    const whole = hand(start("dummy"));
    const s = endTurn(G, start("lift", DECK, { hp: 999 }), "ride").state;
    expect([hand(s), lineIn(G, s).lifted]).toEqual([whole - 1, foesOn(s)]);
    // He takes one each turn, so the next is short by one and not by two; and a foe who loses his turn takes none.
    expect(hand(endTurn(G, s, "ride").state)).toBe(whole - 1);
    const lost = edit(G, s, (es) => void hesitate(es, es.enc.enemies[0]!.uid));
    expect([hand(endTurn(G, lost, "ride").state), lineIn(G, endTurn(G, lost, "ride").state).lifted]).toEqual([whole, []]);
    const greedy = edit(G, s, (es) => lineEnemyOp.apply(es, lineOf(es)!, "lift", 20, es.enc.enemies[0]!.uid));
    const es = read(G, greedy);
    expect(lineDraw(es, lineOf(es)!, whole)).toBe(1);
  });

  it("a frame: a riding line's best trick scores only on the foe who has it, or once he is gone", () => {
    const fight = start("frame_pair");
    const [framer, other] = foesOn(fight) as [number, number];
    const none = endTurn(G, fight, "ride").state;
    expect(lineIn(G, none).cards).toEqual([]);
    const s = endTurn(G, plays(fight, ["spin", "plain"]), "ride").state;
    expect(lineIn(G, s).cards.map((c) => c.framed)).toEqual([framer, undefined]);
    const landsOn = (x: GameState, foe: number): number => {
      const es = read(G, x);
      return landingOf(es, lineOf(es)!, foe).deals;
    };
    expect(landsOn(s, other)).toBe(PLAIN_POINTS);
    expect(landsOn(s, framer)).toBeGreaterThan(PLAIN_POINTS);
    const fell = edit(G, s, (x) => void (x.enc.enemies.find((e) => (e.uid as number) === framer)!.hp = 0));
    expect(landsOn(fell, other)).toBeGreaterThan(PLAIN_POINTS);
  });

  it("an aim: enough of its health taken in her turn and it loses its move; less, or none, and it strikes", () => {
    const hurt = (n: number): GameState => edit(G, start("aim"), (es) => void (es.enc.enemies[0]!.hp -= n));
    const lost = (s: GameState): number => s.run.hp - endTurn(G, s, "ride").state.run.hp;
    const closing = lost(hurt(15));
    expect(lost(start("aim")) - closing).toBe(9);
    expect(lost(hurt(14)) - closing).toBe(9);
    // It is broken for the turn only: the next is its own.
    const next = endTurn(G, hurt(15), "ride").state;
    expect(next.screen.screen === "encounter" && next.screen.enc.enemies[0]!.intent?.hesitate).toBe(false);
  });

  it("LN651: the Teeming eat the spot's bonus by a move their intent shows, and no turn count eats it", () => {
    expect(lineIn(G, start("eat")).spot.bonus).toBe(true);
    expect(lineIn(G, endTurn(G, start("eat"), "ride").state).spot.bonus).toBe(false);
    let s = start("dummy", DECK, { hp: 999 });
    for (let i = 0; i < 4; i++) s = endTurn(G, edit(G, s, (es) => void (es.enc.player.block = 99)), "ride").state;
    expect(lineIn(G, s).spot.bonus).toBe(true);
  });

  it("a seize holds the top trick of her discard pile until its Wright falls, then gives it back", () => {
    let s = plays(start("seize_pair"), ["spin"]);
    const [wright, dummy] = foesOn(s) as [number, number];
    s = endTurn(G, s, `land:${dummy}`).state;
    const l = lineIn(G, s);
    expect(l.seized).toHaveLength(1);
    const held = l.seized[0]!;
    expect(held.by).toBe(wright);
    expect(read(G, s).enc.piles.exhausted).toContain(held.uid);
    s = plays(edit(G, s, (es) => void (es.enc.enemies.find((e) => e.uid === wright)!.hp = 1)), ["plain"]);
    s = endTurn(G, s, `land:${wright}`).state;
    expect(foesOn(s)).not.toContain(wright);
    expect(lineIn(G, s).seized).toEqual([]);
    expect(read(G, s).enc.piles.exhausted).not.toContain(held.uid);
  });

  it("penance hits 1 more for each trick of the turn she just ended, a hit of its own", () => {
    const s = plays(start("penance"), ["spin", "grind", "plain"]);
    const r = endTurn(G, s, `land:${foesOn(s)[0]}`);
    expect(foeHits(r.events)).toEqual([3, 2]);
  });

  it("a load takes up to 10 coin into the strongbox, and its hits grow 1 for each 5", () => {
    const s = endTurn(G, start("load"), "ride").state;
    expect([s.run.gold, stacks(s, foesOn(s)[0]!, STRONGBOX)]).toEqual([89, 2]);
    const poor = endTurn(G, start("load", DECK, { gold: 7 }), "ride").state;
    expect([poor.run.gold, stacks(poor, foesOn(poor)[0]!, STRONGBOX)]).toEqual([0, 1]);
  });

  it("wages: the Pay Wagon loses health for each foe its act called in", () => {
    const s = endTurn(G, start("wages", DECK, { hp: 999 }), "ride").state;
    const es = read(G, s);
    expect(es.enc.enemies.map((e) => String(e.enemy))).toEqual([String(testFoe("wages")), String(testFoe("dummy"))]);
    expect(es.enc.enemies[0]!.hp).toBe(60 - 20);
  });

  it("the cue doubles a hit on a riding line, and only that turn", () => {
    const ride = endTurn(G, plays(start("cue", DECK, { hp: 999 }), ["plain"]), "ride");
    expect(foeHits(ride.events)).toEqual([8]);
    expect(stacks(ride.state, foesOn(ride.state)[0]!, FOE_STATUS.cue)).toBe(0);
    const s = plays(start("cue"), ["plain"]);
    expect(foeHits(endTurn(G, s, `land:${foesOn(s)[0]}`).events)).toEqual([4]);
    // An empty line that stays on is no riding line.
    expect(foeHits(endTurn(G, start("cue", DECK, { hp: 999 }), "ride").events)).toEqual([4]);
  });

  it("loot takes as much coin as passes her Block", () => {
    const { es, l } = planted(start("loot"), () => {});
    es.enc.player.block = 2;
    const by = es.enc.enemies[0]!.uid;
    foesBeforeBlock(es, l, { amount: 5, attack: true, flags: ["loot"], source: { src: "enemy", enemy: by } }, { pass: 5, block: true });
    expect(es.run.gold).toBe(99 - 3);
    foesBeforeBlock(es, l, { amount: 5, attack: true, flags: [], source: { src: "enemy", enemy: by } }, { pass: 5, block: true });
    expect(es.run.gold).toBe(99 - 3);
  });

  // Waits on ride.ts `lineBeforeBlock` calling `foesBeforeBlock` with its answer (the integrator's wiring; this unit's result).
  it("loot through the engine: a hit past her Block takes that much coin", () => {
    const s = plays(edit(G, start("loot"), (es) => void (es.enc.player.block = 2)), ["plain"]);
    expect(endTurn(G, s, `land:${foesOn(s)[0]}`).state.run.gold).toBe(99 - 3);
  });

  it("the Lantern Men hit 2 harder for each blessing she holds, and the Oathless 3 for each debt she owes, as the intent shows", () => {
    const holding = (r: DebtRun): DebtRun => ({ ...r, blessings: [blessing("frenzy", 1), blessing("edge", 2), blessing("bloodIn", 3)] });
    const lit = start("lantern", DECK, { debt: holding });
    expect(stacks(lit, foesOn(lit)[0]!, FOE_STATUS.lantern)).toBe(3 * LANTERN_PER);
    expect(foeHits(endTurn(G, plays(lit, ["plain"]), `land:${foesOn(lit)[0]}`).events)).toEqual([4 + 3 * LANTERN_PER]);
    const owing = (r: DebtRun): DebtRun => ({ ...r, owed: [debtOf(r.nextId), debtOf(r.nextId + 1)], nextId: r.nextId + 2 });
    const sworn = start("oath", DECK, { debt: owing });
    const knight = read(G, sworn).enc.enemies.find((e) => e.enemy === testFoe("oath"))!;
    expect(stacks(sworn, knight.uid as number, FOE_STATUS.oath)).toBe(2 * OATH_PER);
    expect(stacks(start("oath"), foesOn(start("oath"))[0]!, FOE_STATUS.oath)).toBe(0);
  });
});

// ---- promise 42: what is hidden ---------------------------------------------------------------------------------------------

describe("promise 42: nothing is hidden but the Forewarned's intent while her line rides", () => {
  useGame();

  it("promise 42: the Forewarned's intent is hidden on a turn her line rode into, and a landing shows it again", () => {
    let s = start("seer_pair");
    const [seer, dummy] = foesOn(s) as [EnemyUid, EnemyUid];
    expect(intentHidden(read(G, s), seer)).toBe(false);
    s = endTurn(G, plays(s, ["plain"]), "ride").state;
    expect(intentHidden(read(G, s), seer)).toBe(true);
    expect(intentHidden(read(G, s), dummy)).toBe(false);
    s = endTurn(G, s, `land:${dummy}`).state;
    expect(intentHidden(read(G, s), seer)).toBe(false);
  });

  it("promise 42: no other test foe's intent is ever hidden, a ride or not", () => {
    for (const k of ["polish", "rope", "grab", "whistle", "net", "fee", "sand", "eat", "seize", "penance", "mark", "load", "cue", "loot", "lantern", "oath", "bite", "dummy"] as const satisfies readonly TestFoe[]) {
      const s = endTurn(G, plays(start(k, DECK, { hp: 999 }), ["plain"]), "ride").state;
      if (s.screen.screen !== "encounter") continue;
      const es = read(G, s);
      for (const e of es.enc.enemies) expect(intentHidden(es, e.uid), k).toBe(false);
    }
  });
});

// ---- promise 39: every fight ends ------------------------------------------------------------------------------------------------

/** A fight that goes on past this many turns of hers has not ended. */
const TURN_LIMIT = 40;

type End = { readonly end: "victory" | "loss" | "not ended" | "stuck"; readonly noLanding: number[] };

/**
 * Plays a fight to its end, or to the turn limit, by the searching player, and notes each turn of hers on which the line
 * held a card and no landing was listed (promise 39).
 */
function playOut(game: Game, start0: GameState): End {
  const bot = makeBot(game, { bot: "t2" });
  bot.reset();
  const noLanding: number[] = [];
  let s = start0;
  while (s.screen.screen === "encounter" && s.screen.enc.turn <= TURN_LIMIT) {
    const enc = s.screen.enc;
    const l = lineIn(game, s);
    if (enc.phase === "player" && enc.pending === null && l.cards.length > 0 && !legalActions(game, s).some((a) => a.key.startsWith("endTurn:land:"))) {
      if (!noLanding.includes(enc.turn)) noLanding.push(enc.turn);
    }
    const key = bot.decide(observe(game, s), publicModel(game, s)).key;
    const legal = legalAction(game, s, key);
    if (legal === null) return { end: "stuck", noLanding };
    const r = step(game, s, legal.action);
    if (!r.ok) return { end: "stuck", noLanding };
    s = r.state;
  }
  if (s.screen.screen === "encounter") return { end: "not ended", noLanding };
  return { end: s.run.lastEncounter?.result === "victory" ? "victory" : "loss", noLanding };
}

/** The deck the plants are played with: tricks of every kind, plain cards and guards. */
const PLANT_DECK: readonly string[] = deckOf(["spin", 2], ["grind", 2], ["hands", 1], ["flip", 1], ["plain", 2], ["guard", 2]);

/**
 * 4.3's plants (draft-codex) and the line's other driven states, each a fight and what is planted in it from the first
 * turn: her last scoring card seized; polish every turn; no Grip and a full brood; Grabbed, Roped and Whistled every
 * turn; the net; a mending bite; the sand.
 */
function plants(game: Game): Record<string, GameState> {
  const fight = (name: string, deck: readonly string[] = PLANT_DECK) => fightOf(game, testFight(name), deck, { gold: 99 });
  const lastScoring = edit(game, fight("seize", deckOf(["spin", 1], ["guard", 9])), (es) => {
    const spin = Object.values(es.run.deck).find((c) => c.card === cardId(testCard("spin")))!.uid;
    const piles = es.enc.piles;
    piles.hand = piles.hand.filter((h) => h.uid !== spin);
    piles.unseen = piles.unseen.filter((u) => u !== spin);
    piles.discard = piles.discard.filter((u) => u !== spin);
    piles.exhausted.push(spin);
    lineOf(es)!.seized = [{ by: es.enc.enemies[0]!.uid as number, uid: spin as number }];
  });
  const at = (name: string, plant: (l: LineState, foe: number) => void) => edit(game, fight(name), (es) => plant(lineOf(es)!, es.enc.enemies[0]!.uid as number));
  return {
    "her last scoring card seized": lastScoring,
    "polish every turn": fight("polish"),
    "no Grip and a full brood": at("brood_full", (l) => void (l.grip = 0)),
    "Grabbed every turn": at("grab", (l, f) => void (l.grabbedBy = f)),
    "Roped every turn": at("rope", (l) => void (l.roped = true)),
    "Whistled every turn": at("whistle", (l) => void (l.whistled = true)),
    "the net": fight("net"),
    "a mending bite": fight("bite"),
    "the sand": at("sand", (l) => void (l.sand = 6)),
  };
}

/** Whether a landing is listed once a plain card is in the line (a plant whose deck holds none has nothing to land). */
function landingListed(game: Game, s: GameState): boolean {
  if (!Object.values(read(game, s).run.deck).some((c) => c.card === cardId(testCard("plain")))) return true;
  const up = plays(s, ["plain"], game);
  return legalActions(game, up).some((a) => a.key.startsWith("endTurn:land:"));
}

/**
 * Promise 39's example on a game: each plant, with a card in the line, lists a landing; and with `play`, each played out
 * by the searching player ends in a win or a loss inside the turn limit, a landing listed on every turn the line holds
 * a card. Returns what breaks the promise.
 */
function everyFightEnds(game: Game, play: boolean): string[] {
  const faults: string[] = [];
  for (const [state, s] of Object.entries(plants(game))) {
    if (!landingListed(game, s)) faults.push(`${state}: no landing listed with a card in the line`);
    if (!play) continue;
    const r = playOut(game, s);
    if (r.end !== "victory" && r.end !== "loss") faults.push(`${state}: ${r.end}`);
    if (r.noLanding.length > 0) faults.push(`${state}: no landing listed on turns ${r.noLanding.join(", ")}`);
  }
  return faults;
}

describe("promise 39: no fight is left that she can neither win nor lose", () => {
  useGame();

  it("promise 39: each of 4.3's plants (her last scoring card seized, polish every turn, no Grip and a full brood) and each driven state of the foes ends in a win or a loss inside the turn limit, with a landing listed whenever the line holds a card", () => {
    expect(everyFightEnds(G, true)).toEqual([]);
  }, 600_000);

  it("break: a grab that forbids the landing too, caught by promise 39's example (and `fights.every-fight-ends`)", () => {
    const pay = line.endTurn!;
    const grabbed = (es: EncSim): boolean => (lineOf(es)?.grabbedBy ?? null) !== null;
    const noLand = (ps: readonly string[]): string[] => ps.filter((p) => !p.startsWith("land:"));
    const forbids: typeof line = {
      ...line,
      endTurn: {
        ...pay,
        menu: (es) => (grabbed(es) ? noLand(pay.menu(es)) : pay.menu(es)),
        problem: (es, p) => (grabbed(es) && p.startsWith("land:") ? "Grabbed: no landing." : pay.problem(es, p)),
        search: { ...pay.search, seeds: (es, all) => (grabbed(es) ? noLand(pay.search.seeds(es, all)) : pay.search.seeds(es, all)) },
      },
    };
    const game: Game = { ...G, rules: { ...G.rules, mechanics: { ...G.rules.mechanics, defining: forbids as unknown as Mechanic } } };
    expect(everyFightEnds(game, false)).toContain("Grabbed every turn: no landing listed with a card in the line");
  });
});

// ---- what an intent shows is what lands ---------------------------------------------------------------------------------------

/** The first foe's act in an enemy turn's events: the health she lost to it. */
function firstActLoss(events: readonly EventBlock[]): number {
  const act = (xs: readonly LogEntry[]): EventBlock | null => {
    for (const x of xs) {
      if (!("block" in x)) continue;
      if (x.block === "enemyAct") return x;
      const inner = act(x.children);
      if (inner !== null) return inner;
    }
    return null;
  };
  const flatIn = (xs: readonly LogEntry[]): LogEntry[] => xs.flatMap((x) => ("block" in x ? flatIn(x.children) : [x]));
  return flatIn(act(events as unknown as LogEntry[])?.children ?? []).reduce((sum, e) => sum + (!("block" in e) && e.e === "hp" && e.unit.unit === "player" && e.delta < 0 ? -e.delta : 0), 0);
}

/**
 * The example on a game (carried from round 2's promise 30, whose class still holds: every foe's hit is shown before she
 * ends her turn, 2.13): each foe but a Bailiff alone, with no line, plays twelve acts; for each, the hit its intent shows
 * against the health its act takes, and, but for a boss, each act's hit each time it comes round. Returns what breaks it.
 */
function hitsAsSaid(game: Game): string[] {
  const enemies = Object.values(game.content.enemies).filter((e) => e !== undefined && (e.mech?.[LINE] as { party?: string } | undefined)?.party !== "collectors");
  const g = withFights(withTestFoes(game), enemies.map((e) => fightDef(game, `said_${e!.id}`, [e!.id], "floor")));
  const faults: string[] = [];
  for (const e of enemies) {
    const id = e!.id;
    let s = fightOf(g, testFight(`said_${id}`), DECK, { gold: 99, hp: 999 });
    const byAct = new Map<string, number[]>();
    for (let turn = 0; turn < 12 && s.screen.screen === "encounter"; turn++) {
      // Each turn as the first: the closing-in hit that doubles (promise 7) would end the fight by itself.
      s = edit(g, s, (es) => {
        es.run.hp = 999;
        es.run.gold = 99;
        es.enc.player.block = 0;
        lineOf(es)!.closing = 0;
      });
      const o = observe(g, s);
      const foe = o.screen.view === "encounter" ? o.screen.enemies[0] : undefined;
      if (foe === undefined || foe.intent === null) break;
      const shown = foe.intent.parts.reduce((n, p) => n + (p.part === "hit" ? p.hits * p.perHit : 0), 0);
      const r = endTurn(g, s, "ride");
      const lost = firstActLoss(r.events);
      if (shown !== lost) faults.push(`${id} ${foe.intent.action}: shows ${shown}, takes ${lost}`);
      byAct.set(foe.intent.action, [...(byAct.get(foe.intent.action) ?? []), lost]);
      s = r.state;
    }
    if (e!.role === "boss" || (e!.mech?.[LINE] as { role?: string } | undefined)?.role === "boss") continue;
    // Bedtime's hits grow by its habit, which its trait says and its plate counts (line/habits.ts `upLate`).
    if ((e!.mech?.[LINE] as { habit?: { does: string } } | undefined)?.habit?.does === "upLate") continue;
    for (const [a, hits] of byAct) if (new Set(hits).size > 1) faults.push(`${id} ${a} grows with no words: ${hits.join(", ")}`);
  }
  return faults;
}

describe("what an intent shows is what lands", () => {
  useGame();

  it("with no line riding, every test foe but a boss deals the same each time its act comes round, and every intent shows the hit it deals", () => {
    expect(hitsAsSaid(G)).toEqual([]);
  }, 120_000);

  it("the same on every foe of the pack", async () => {
    const { game: pack } = await import("../content/index.ts");
    expect(hitsAsSaid(pack)).toEqual([]);
  }, 240_000);

  it("break: a size that grows each turn with no words (an oath stack more every turn), caught by the example", () => {
    const turnStart = line.hooks.turnStart!;
    const ramps: typeof line = {
      ...line,
      hooks: {
        ...line.hooks,
        turnStart: (es, s) => {
          turnStart(es, s);
          for (const e of es.enc.enemies) changeStacks(es, { unit: "enemy", uid: e.uid }, FOE_STATUS.oath, 1);
        },
      },
    };
    const game: Game = { ...G, rules: { ...G.rules, mechanics: { ...G.rules.mechanics, defining: ramps as unknown as Mechanic } } };
    expect(hitsAsSaid(game).some((f) => f.includes("grows with no words"))).toBe(true);
  }, 120_000);
});

// ---- the foes' check ----------------------------------------------------------------------------------------------------------

describe("the foes' check", () => {
  useGame();

  /** The game with one test foe's act changed. */
  const changed = (game: Game, k: TestFoe, effect: (e: readonly unknown[]) => readonly unknown[]): Game => {
    const foe = game.content.enemies[testFoe(k)]!;
    const a = foe.pattern.actions[0]!;
    const turned = { ...foe, pattern: { ...foe.pattern, actions: [{ ...a, effect: effect(a.effect) as typeof a.effect }] } };
    return { ...game, content: { ...game.content, enemies: { ...game.content.enemies, [foe.id]: turned } } };
  };
  const codes = (game: Game): string[] => foesCheck(game).map((f) => f.code);

  it("the test foes need nothing the game lacks", () => {
    expect(foesCheck(G)).toEqual([]);
  });

  it("a foe whose words raise a status the game does not state is named", () => {
    const bare = { ...G, statuses: (G.statuses ?? []).filter((d) => !FOE_STATUSES.some((x) => x.id === d.id)) };
    expect(foesCheck(bare).filter((f) => f.code === "line.foe-status").map((f) => f.path).sort()).toEqual(
      (["load", "lantern", "oath", "cue"] as const).map((k) => `enemies.${testFoe(k)}`).sort(),
    );
  });

  it("a load said before its act's hit, wages with no call, a word or a hit word of no module, and a word of another party are named", () => {
    expect(codes(changed(G, "load", (e) => [...e].reverse()))).toContain("line.load-before-hit");
    expect(codes(changed(G, "wages", (e) => e.filter((o) => (o as { op: string }).op !== "summon")))).toContain("line.wages-no-call");
    expect(codes(changed(G, "polish", (e) => [...e, { op: "mech", id: LINE, ev: "heave", n: 2 }]))).toContain("line.foe-word");
    expect(codes(changed(G, "cue", () => [{ op: "attack", amount: 4, times: 1, flags: ["example"] }]))).toContain("line.hit-flag");
    expect(codes(changed(G, "dummy", (e) => [...e, { op: "mech", id: LINE, ev: "polish", n: 1 }]))).toContain("line.foe-word-party");
  });

  it("a word sized on every hit of a foe and a cue on a whole move are said on all of them", () => {
    const half = changed(G, "oath", (e) => [...e, { op: "attack", amount: 6, times: 1 }]);
    expect(codes(half)).toContain("line.size-partial");
    const mixed = changed(G, "cue", (e) => [...e, { op: "attack", amount: 6, times: 1 }]);
    expect(codes(mixed)).toContain("line.cue-partial");
  });

  it("every foe of the pack passes", async () => {
    const { game: pack } = await import("../content/index.ts");
    expect(foesCheck(pack)).toEqual([]);
  });
});

// ---- the plants' fights stand ----------------------------------------------------------------------------------------------------

describe("the test fights", () => {
  useGame();

  it("every test fight opens with its foes, and a guard joins no line", () => {
    const g = withFights(G, [fightDef(G, "one_more", [testFoe("dummy")])]);
    const s = fightOf(g, testFight("one_more"), DECK);
    expect(foesOn(s, g)).toHaveLength(1);
    const guarded = plays(start("dummy"), ["guard"]);
    expect([lineIn(G, guarded).cards.length, read(G, guarded).enc.player.block >= GUARD_BLOCK]).toEqual([0, true]);
  });
});
