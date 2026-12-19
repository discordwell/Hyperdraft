// The fall between fights (T4 unit fall-run): nothing of a fight is carried and nothing pays for its length (promise
// 18); a fight's deeds pay when done; the kit gains its fixed piece and a won fight's find; the run line names the kit.

import { describe, expect, it } from "vitest";
import type { CaseDef, EncSim, Game, GameState, Json } from "../../../packages/core/src/index.ts";
import { caseId, legalAction, step } from "../../../packages/core/src/index.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { initFall } from "../mechanics/fall/state.ts";
import { CROWD_AT_WIN, KIT_FIXED, deedDone, fallCarried, fallRunClose, kitName } from "../mechanics/fall/run.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { fall } from "../mechanics/fall/index.ts";
import { fallRunOf, inkOf } from "../mechanics/state.ts";
import type { FallCase, FallRun, FallState, Follower } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { edit, endTurn, fallIn, inHand, inkIn, nextFight, read } from "./helpers/fight.ts";
import { HUNT, deal, failsItsCheck, game, withFall, withFallModule } from "./helpers/fixture.ts";

/** Takes an action by its key with the log off (the run's rules, not its words, are what these tests read). */
function quietly(g: Game, s: GameState, key: string): GameState {
  const l = legalAction(g, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(g, s, l.action, { events: false });
  if (!r.ok) throw new Error(`${key} was refused: ${r.rejected.reason}`);
  return r.state;
}

/** A follower planted on her side (no card), already ready. */
function body(f: FallState, kind: string, bites = 0): Follower {
  const one: Follower = { id: f.nextId, card: null, kind, tier: 0, joined: f.joins, isNew: false, rested: false, bites, damage: 0, pump: { power: 0, toughness: 0 }, eatsIfLives: 0 };
  f.nextId += 1;
  f.joins += 1;
  f.followers.push(one);
  return one;
}

const DECK = ["nip", "source-drift", "rockfish", "grouper", "goatfish"];

/** The hunter at 1 health and a mana to pay Nip, so Nip at the hunter wins the fight. */
function oneFromWinning(g: Game, s: GameState, plant: (f: FallState, es: EncSim) => void = () => {}): GameState {
  return withFall(g, s, (f, es) => {
    f.mana = { glow: 0, drift: 1, heat: 0, any: 0 };
    es.enc.enemies[0]!.hp = 1;
    plant(f, es);
  });
}

/** Wins the planted fight with Nip at the hunter. */
function win(g: Game, s: GameState): GameState {
  const [nip] = inHand(g, s, idOf("nip"));
  if (nip === undefined) throw new Error("no Nip in the hand");
  const hunter = read(g, s).enc.enemies[0]!.uid;
  const after = quietly(g, s, `play:${nip}:e${hunter}`);
  expect(after.screen.screen).not.toBe("encounter");
  return after;
}

/** A game whose case of this key carries this `mech.fall` (deeds, the kit). */
function withCase(g: Game, key: string, data: FallCase, as?: string): Game {
  const c = g.content.cases[caseId(key)]!;
  const id = caseId(as ?? key);
  const changed: CaseDef = { ...c, id, mech: { [FALL]: data as unknown as Json } };
  return { ...g, content: { ...g.content, cases: { ...g.content.cases, [id]: changed } } };
}

/**
 * Promise 18's example, for any game: a fight won with food in the fall, a grown follower, a grown hunter, Bold risen
 * and two inks leaves the run nothing of them, the next fight opens clean, and a fight won on turn 25 pays what one won
 * on turn 5 pays.
 */
function nothingCarried(g: Game): void {
  const planted = (turn: number) =>
    oneFromWinning(g, deal(g, HUNT.alone, DECK), (f, es) => {
      f.fall = 5;
      body(f, "fry", 3);
      f.grown[String(es.enc.enemies[0]!.uid)] = 2;
      f.bold = 2;
      f.boldSum = 3;
      const ink = inkOf(es);
      if (ink !== null) ink.inks = 2;
      es.enc.turn = turn;
    });
  const early = planted(5);
  const goldBefore = early.run.gold;
  const wonEarly = win(g, early);
  const wonLate = win(g, planted(25));
  // The run state is the kit alone: no fall, no grown body, no Bold, no ink.
  expect(wonEarly.run.mech?.[FALL]).toEqual({ kit: [] });
  // Nothing pays for a fight's length.
  expect(wonLate.run.gold - goldBefore).toBe(wonEarly.run.gold - goldBefore);
  // The next fight opens on its own fall, with no follower, no Bold and no ink.
  const next = nextFight(g, wonEarly, HUNT.alone);
  const f = fallIn(g, next);
  expect(f.fall).toBe(0);
  expect(f.followers).toEqual([]);
  expect(f.bold).toBe(0);
  expect(f.boldSum).toBe(0);
  expect(Object.values(f.grown).every((n) => n === 0)).toBe(true);
  expect(inkIn(g, next).inks).toBe(0);
}

describe("the fall between fights", () => {
  it("promise 18: the fall, every grown body, Bold and the inks are gone when the fight ends, and nothing pays for a fight's length", () => {
    nothingCarried(game);
  });

  it("break: food carried between fights, caught by promise 18's example", () => {
    // A planted fall whose run state keeps the fight's food and whose next fight opens on it.
    type Carrying = FallRun & { food?: number };
    const planted = withFallModule(game, {
      run: { ...fall.run!, close: (es, s, r) => ({ ...fallRunClose(es, s, r), food: s?.fall ?? 0 }) as Carrying },
      init: (es, r) => ({ ...initFall(es, r), fall: (r as Carrying | null)?.food ?? 0 }),
    });
    failsItsCheck(() => nothingCarried(planted));
  });

  it("a deed done pays the tuning's catch as the fight is won, and one not done pays nothing", () => {
    const pays = fallTuning(game).deedPays;
    const g = withCase(game, HUNT.alone, { deeds: ["together", "crowd"] });
    const gold = (plant: (f: FallState) => void) => win(g, oneFromWinning(g, deal(g, HUNT.alone, DECK), plant)).run.gold;
    // Nobody at the win: no deed.
    const none = gold(() => {});
    // Bosun and Whisk stand at the win: Bring everyone through is done; two followers are no crowd.
    expect(gold((f) => {
      body(f, "grouper");
      body(f, "goatfish");
    })).toBe(none + pays);
    // Three followers, no Whisk: the crowd is done and Bring everyone through is not.
    expect(gold((f) => {
      for (let i = 0; i < CROWD_AT_WIN; i++) body(f, "grouper");
    })).toBe(none + pays);
    // Both.
    expect(gold((f) => {
      body(f, "grouper");
      body(f, "goatfish");
      body(f, "fry");
    })).toBe(none + 2 * pays);
    // The same floor in a fight with no deeds pays nothing more.
    const plain = (plant: (f: FallState) => void) => win(game, oneFromWinning(game, deal(game, HUNT.alone, DECK), plant)).run.gold;
    expect(plain((f) => {
      body(f, "grouper");
      body(f, "goatfish");
      body(f, "fry");
    })).toBe(plain(() => {}));
  });

  it("Don't get touched is done only where the fall's state says no hit reached her", () => {
    const s = fallIn(game, deal(game, HUNT.alone, DECK));
    expect(deedDone({ ...s, touched: false } as FallState, "untouched")).toBe(true);
    expect(deedDone({ ...s, touched: true } as FallState, "untouched")).toBe(false);
    expect(deedDone(s, "untouched")).toBe(true);
  });

  // Regression (integrator, round 1): the fall kept no `touched`, so Don't get touched was never paid in any fight.
  it("Don't get touched is paid for a fight won with no hit taking her health, and not for one a hit reached", () => {
    const pays = fallTuning(game).deedPays;
    const g = withCase(game, HUNT.alone, { deeds: ["untouched"] });
    const opened = deal(g, HUNT.alone, DECK);
    // The hunter's turn-1 strike, halved by the given first ink, still takes her health.
    const hit = endTurn(g, opened, "").state;
    expect(read(g, hit).run.hp).toBeLessThan(read(g, opened).run.hp);
    expect(fallIn(g, hit).touched).toBe(true);
    // Away stops it, and the Bite's price is no hit: she is not touched.
    const away = endTurn(g, withFall(g, opened, (f) => (f.away = true)), ";bite").state;
    expect(read(g, away).run.hp).toBeLessThan(read(g, opened).run.hp);
    expect(fallIn(g, away).touched).toBe(false);
    const catchOf = (s: GameState) => win(g, oneFromWinning(g, s)).run.gold;
    expect(catchOf(away) - catchOf(hit)).toBe(pays);
    expect(catchOf(opened) - catchOf(hit)).toBe(pays);
  });

  it("the kit gains the first ones there once a fight of the kit's act is won, once", () => {
    const won = (act: 1 | 2 | 3, kit: readonly string[] = []) => win(game, oneFromWinning(game, deal(game, HUNT.alone, DECK, { act, kit })));
    expect(fallRunOf(won(2).run).kit).toEqual([]);
    expect(fallRunOf(won(3, ["kit-freed"]).run).kit).toEqual(["kit-freed", KIT_FIXED]);
    expect(fallRunOf(won(3, [KIT_FIXED]).run).kit).toEqual([KIT_FIXED]);
  });

  it("a won fight's find goes into the kit: an elite's always, another's only while the kit lacks its kind", () => {
    const g = withCase(withCase(game, HUNT.alone, {}, idOf("a3-unfed")), HUNT.alone, {}, idOf("a3-first-frozen"));
    const won = (key: string, kit: readonly string[]) => fallRunOf(win(g, oneFromWinning(g, deal(g, idOf(key), DECK, { act: 3, kit }))).run).kit;
    expect(won("a3-unfed", [KIT_FIXED])).toEqual([KIT_FIXED, "kit-unfed"]);
    expect(won("a3-first-frozen", [KIT_FIXED])).toEqual([KIT_FIXED, "kit-deserter-late"]);
    // The squid fed in Act 2 came already: the one left behind in Act 3 does not come too.
    expect(won("a3-first-frozen", [KIT_FIXED, "kit-deserter"])).toEqual([KIT_FIXED, "kit-deserter"]);
  });

  it("a lost fight pays no deed and brings nothing", () => {
    const g = withCase(game, HUNT.alone, { deeds: ["crowd"] });
    const s = edit(g, deal(g, HUNT.alone, DECK, { act: 3 }), (es) => {
      es.enc.outcome = "loss";
    });
    const es = read(g, s);
    const f = fallIn(g, s);
    for (let i = 0; i < CROWD_AT_WIN; i++) body(f, "grouper");
    const gold = es.run.gold;
    expect(fallRunClose(es, f, { kit: [] })).toEqual({ kit: [] });
    expect(es.run.gold).toBe(gold);
  });

  it("the run line names who comes to the whale, and says nothing with no kit or in the fight the kit stands in", () => {
    expect(fallCarried(game, { kit: [] })).toBeNull();
    const line = fallCarried(game, { kit: ["kit-freed", "kit-sparks", KIT_FIXED] });
    expect(line).toBe(`Coming to the whale: ${kitName(game, "kit-freed")}, ${kitName(game, "kit-sparks")} and ${kitName(game, KIT_FIXED)}`);
    expect(kitName(game, "kit-sparks")).toBe("the firefly squid");
    const g = withCase(game, HUNT.alone, { kit: true });
    // (The fixture holds no kit piece's card, so this fight opens with no kit to stand; the line reads the case.)
    const s = deal(g, HUNT.alone, DECK);
    expect(fallCarried(g, { kit: ["kit-freed"] }, { es: read(g, s), s: null })).toBeNull();
    expect(fallCarried(game, { kit: ["kit-freed"] }, { es: read(game, deal(game, HUNT.alone, DECK)), s: null })).toBe(`Coming to the whale: ${kitName(game, "kit-freed")}`);
  });
});
