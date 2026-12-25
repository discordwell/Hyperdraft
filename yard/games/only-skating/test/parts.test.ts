// The board parts at work, each through the engine by the steps a player takes: what it changes, that it is seen to
// (the line's `fired` naming it), and the place it comes from.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState, Json, RelicId, RunState } from "../../../packages/core/src/index.ts";
import { SCHEMA, cardTextAt, closeCase, contentHash, initialRun, legalActions, makeMap, observe, relicId, rollFenceStock, rowOf, seed } from "../../../packages/core/src/index.ts";
import { PRIOR_RATES, scoreRunActions } from "../../../packages/sim/src/index.ts";
import { RUN_PARTS, PARTS } from "../content/parts.ts";
import type { CardKey, PartKey } from "../content/keys.ts";
import { FIGHTS, PART_KEYS, STARTER, card, fight, part } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { POOL } from "../mechanics/line/cards.ts";
import { chipperActs } from "../mechanics/line/chipper.ts";
import { lineWonValue } from "../mechanics/line/value.ts";
import { lineOf } from "../mechanics/state.ts";
import type { FightOpts } from "./helpers/fight.ts";
import { kindOf, lineOffersRelic, mostKind } from "../mechanics/line/data.ts";
import { fitOf, heldBy, heldOf, lineSuits } from "../mechanics/line/fit.ts";
import { payOf } from "../mechanics/line/spot-verbs.ts";
import { LINE_TUNING, lineTuning } from "../mechanics/line/tuning.ts";
import { landingOf } from "../mechanics/line/landing.ts";
import type { Bar, Company, DebtRun, Landing, LineRun, LineState, LineView, SpotPay } from "../mechanics/types.ts";
import { barSize, emptyBar } from "../mechanics/types.ts";
import { godOf } from "../mechanics/debt/bailiff.ts";
import { debtRunInit } from "../mechanics/debt/run.ts";
import { act, edit, endTurn, fightOf, flat, inHand, lineIn, nextFight, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";

const RAIL = "a1-first-boots";
/** The parts' numbers, which their words read too. */
const P = LINE_TUNING.parts;
const DECK = ["ollie", "ollie", "ollie", "kickflip", "five_forty", "fifty_fifty", "brace", "brace"];

/** A fight with these parts and this hand. */
const at = (parts: readonly PartKey[], hand: readonly string[], opts: Omit<FightOpts, "parts"> = {}, where = RAIL, deck: readonly string[] = DECK): GameState => plantHand(game, fightOf(game, fight(where), deck, { ...opts, parts }), [...hand]);
const firstFoe = (s: GameState): number => read(game, s).enc.enemies[0]!.uid as number;
const landing = (s: GameState): Landing => landingOf(read(game, s), lineIn(game, s), firstFoe(s));
/** The fight as the page is given it. */
const combatOf = (s: GameState) => {
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error("no fight stands");
  return o.screen;
};
const lineView = (s: GameState): LineView => combatOf(s).mech!["line"] as unknown as LineView;
/** One debt owed, so its Bailiff comes into every fight. */
const owing = (r: DebtRun): DebtRun => ({ ...r, blessings: [{ id: "callus", god: "grind", act: 1, debt: 1 }], owed: [{ id: 1, god: "grind", blessing: "callus", act: 1, from: "stash" }], nextId: 2 });
/** A run standing on its map's first stop of `kind` (the first row where none is asked), with these parts. */
function onMap(parts: readonly PartKey[], kind?: string): GameState {
  const run: RunState = { ...initialRun(game, { seed: seed(3), difficulty: "regular" }), relics: parts.map(part) };
  const map = makeMap(game, run, 1);
  const at = map.stops.find((s) => (kind === undefined ? s.row === 1 : s.kind === kind))!;
  run.map = { ...map, at: at.id, taken: [at.id] };
  run.day = at.row + (kind === undefined ? 2 : 1);
  return { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
}
const one = (s: GameState, key: string): number => inHand(game, s, key)[0]!;
/** The parts a step showed at work, with how much. */
const seen = (events: Parameters<typeof flat>[0] | readonly unknown[]): readonly (readonly [string, number])[] =>
  flat(events as Parameters<typeof flat>[0]).flatMap((e) => (e.e === "mech" && e.ev === "fired" && e.about?.relic !== undefined ? [[e.about.relic as string, e.n] as const] : []));

describe("the parts at work", () => {
  it("Flat Bar: a card of 0 and a card of 2 both cost 1", () => {
    const s = at(["flat_bar"], ["five_forty", "ollie"]);
    const r = play(game, s, one(s, "five_forty"));
    expect(read(game, r.state).enc.player.energy).toBe(read(game, s).enc.player.energy - 1);
  });

  it("Razor Tail: a plain card is free and out of the fight once played", () => {
    const s = at(["razor_tail"], ["ollie"]);
    const uid = one(s, "ollie");
    const r = play(game, s, uid);
    const es = read(game, r.state);
    expect(es.enc.player.energy).toBe(read(game, s).enc.player.energy);
    expect(es.enc.piles.exhausted.map(Number)).toContain(uid);
    expect(seen(r.events)).toContainEqual(["razor_tail", 1]);
  });

  it("Razor Tail: on a fight's first turn every other card costs 1 less, and says so, and on no later one", () => {
    const energy = (s: GameState): number => read(game, s).enc.player.energy;
    const spent = (parts: readonly PartKey[], turn: number, k: string): number => {
      const s = edit(game, at(parts, [k]), (es) => void (es.enc.turn = turn));
      expect(combatOf(s).hand[0]!.cost).toBe(energy(s) - energy(play(game, s, one(s, k)).state));
      return energy(s) - energy(play(game, s, one(s, k)).state);
    };
    for (const k of ["five_forty", "kickflip"]) {
      expect(spent(["razor_tail"], 1, k), k).toBe(spent([], 1, k) - P.razorOff);
      expect(spent(["razor_tail"], 2, k), k).toBe(spent([], 2, k));
    }
  });

  it("The Strongbox: the landing that wins a fight pays it coin, and a landing deals 1 more for each so many", () => {
    const land = (parts: readonly PartKey[], gold: number): number => {
      const s = edit(game, at(parts, ["ollie"], { gold }), (es) => void (es.enc.enemies[0]!.hp = 500));
      const p = play(game, s, one(s, "ollie")).state;
      return 500 - read(game, endTurn(game, p, `land:${firstFoe(p)}`).state).enc.enemies[0]!.hp;
    };
    expect(land(["strongbox"], P.strongboxOver)).toBe(land([], P.strongboxOver));
    expect(land(["strongbox"], P.strongboxOver + 64)).toBe(land([], P.strongboxOver + 64) + Math.floor(64 / P.strongboxPer));
    const won = (parts: readonly PartKey[]) => {
      let s = edit(game, at(parts, ["ollie"], { gold: 0 }), (es) => es.enc.enemies.splice(1));
      s = edit(game, s, (es) => void (es.enc.enemies[0]!.hp = 1));
      const p = play(game, s, one(s, "ollie")).state;
      const r = endTurn(game, p, `land:${firstFoe(p)}`);
      return { coin: r.state.run.gold, seen: seen(r.events) };
    };
    const [without, box] = [won([]), won(["strongbox"])];
    expect(box.coin - without.coin).toBe(P.strongboxPays);
    expect(box.seen).toEqual([["strongbox", P.strongboxPays]]);
  });

  describe("Wood Chipper", () => {
    const feed = (s: GameState, key: string) => act(game, s, `mech:line:feed:${one(s, key)}`);
    const feeds = (s: GameState): string[] => legalActions(game, s).map((l) => l.key as string).filter((k) => k.startsWith("mech:line:feed:"));
    const deckOf = (s: GameState): number[] => Object.keys(s.run.deck).map(Number);
    const energy = (s: GameState): number => read(game, s).enc.player.energy;

    it("takes nothing by itself: a fight fought without feeding it leaves the deck as it was", () => {
      let s = at(["wood_chipper"], ["ollie", "brace"]);
      const before = deckOf(s);
      s = play(game, s, one(s, "ollie")).state;
      s = edit(game, s, (es) => es.enc.enemies.forEach((e) => (e.hp = 1)));
      while (s.screen.screen === "encounter") s = endTurn(game, s, `land:${firstFoe(s)}`).state;
      expect(deckOf(s)).toEqual(before);
    });

    it("gives three free plays of the card it is fed, once each, and the card is gone once the fight is won", () => {
      const s = at(["wood_chipper"], ["five_forty", "brace"]);
      const fed = one(s, "five_forty");
      const r = feed(s, "five_forty");
      expect(seen(r.events)).toContainEqual(["wood_chipper", P.chips]);
      let now = r.state;
      const copies = inHand(game, now, "five_forty");
      expect(copies).toHaveLength(P.chips);
      expect(copies).not.toContain(fed);
      for (const uid of copies) now = play(game, now, uid).state;
      expect(energy(now)).toBe(energy(s));
      expect(lineView(now).bar.spin).toBe(3 * P.chips);
      expect(read(game, now).enc.piles.exhausted.map(Number)).toEqual(expect.arrayContaining(copies));
      now = edit(game, now, (es) => es.enc.enemies.forEach((e) => (e.hp = 1)));
      while (now.screen.screen === "encounter") now = endTurn(game, now, `land:${firstFoe(now)}`).state;
      expect(deckOf(now)).toEqual(deckOf(s).filter((u) => u !== fed));
    });

    it("is fed once a fight, and has its place again in the next", () => {
      const s = at(["wood_chipper"], ["five_forty", "smith"], {}, RAIL, [...DECK, "five_forty", "smith"]);
      expect(feeds(s)).toHaveLength(2);
      const once = feed(s, "five_forty").state;
      expect(feeds(once)).toEqual([]);
      expect(feeds(plantHand(game, nextFight(game, once, fight(RAIL)), ["smith"]))).toHaveLength(1);
    });

    // 2026-12-24: it ate the cards a run starts with, so what it asked for was a gain, from the first fight on.
    it("takes no card she started with, fixed or not", () => {
      const s = fightOf(game, fight(RAIL), [...STARTER, "five_forty"], { parts: ["wood_chipper"], fixed: STARTER.map((_, i) => i).slice(5) });
      const all = edit(game, s, (es) => {
        const p = es.enc.piles;
        for (const uid of [...p.window.splice(0), ...p.unseen.splice(0)]) p.hand.push({ uid, paired: false });
      });
      expect(feeds(all)).toEqual([`mech:line:feed:${one(all, "five_forty")}`]);
      expect(chipperActs.problem(read(game, all), lineIn(game, all), `feed:${inHand(game, all, "ollie")[0]!}`)).toBe("It doesn't eat the cards you started with.");
    });

    it("never takes the Pebble, the last card that scores, or a card that is hers for this fight alone", () => {
      const s = at(["wood_chipper"], ["pebble", "five_forty", "wax"], {}, RAIL, ["pebble", "five_forty", "wax"]);
      expect(feeds(s)).toEqual([`mech:line:feed:${one(s, "wax")}`]);
      const lent = edit(game, at(["wood_chipper"], ["five_forty"], {}, RAIL, ["five_forty", "kickflip"]), (es) => void (es.run.deck[es.enc.piles.hand[0]!.uid] = { ...es.run.deck[es.enc.piles.hand[0]!.uid]!, lifetime: "encounter" }));
      expect(feeds(lent)).toEqual([]);
    });

    it("a Style fed to it comes out as three, all in play", () => {
      const s = at(["wood_chipper"], ["quick_feet"], {}, RAIL, [...DECK, "quick_feet"]);
      let now = feed(s, "quick_feet").state;
      for (const uid of inHand(game, now, "quick_feet")) now = play(game, now, uid).state;
      expect(read(game, now).enc.piles.habits).toHaveLength(P.chips);
    });

    it("the test player counts what it takes: a card that wins fights is a loss", () => {
      const after = (first: string): number => {
        const es = read(game, feed(at(["wood_chipper"], ["smith", "white_knuckles"], {}, RAIL, [...DECK, "smith", "white_knuckles"]), first).state);
        return lineWonValue(es, lineOf(es)!);
      };
      expect(after("smith")).toBeLessThan(0);
      expect(after("white_knuckles")).toBeLessThan(0);
    });
  });

  describe("The Provost's Whistle", () => {
    const big = (hand: readonly CardKey[] = ["ollie"]) => edit(game, at(["provosts_whistle"], hand, { hp: 900 }), (es) => es.enc.enemies.forEach((e) => ((e.hp = 500), (e.maxHp = 500))));
    const bare = (s: GameState) => edit(game, s, (es) => void ((es.enc.player.block = 0), ((es.enc.mech!["line"] as unknown as LineState).grip = 0)));
    const blown = (r: { readonly events: readonly unknown[] }) => seen(r.events as never).filter(([k]) => k === "provosts_whistle").length;
    const ollied = (s: GameState) => play(game, s, one(s, "ollie")).state;

    it("as a line rides on a second time every foe loses its turn, and nobody closes in; its first ride and its third cost what they cost", () => {
      let on = ollied(big());
      const heard: number[] = [];
      const lost: number[] = [];
      for (let i = 0; i < 3; i++) {
        on = bare(on);
        const price = lineView(on).ride;
        const r = endTurn(game, on, "ride");
        heard.push(blown(r));
        lost.push(on.run.hp - r.state.run.hp);
        // The button says what the ride does, and why.
        expect(price.takes).toBe(lost[i]);
        expect(price.words.includes("Every foe loses its turn, and nobody closes in.")).toBe(heard[i] === 1);
        on = r.state;
      }
      expect(heard).toEqual([0, 1, 0]);
      expect(lost[0]).toBeGreaterThan(0);
      expect(lost[1]).toBe(0);
      expect(lost[2]).toBeGreaterThan(0);
    });

    it("asks for the turn: a landing leaves every foe its own, and the next line's first ride is not free either", () => {
      const s = bare(ollied(big(["ollie", "ollie"])));
      expect(read(game, s).enc.enemies.some((e) => e.intent!.hesitate)).toBe(false);
      const landed = endTurn(game, s, `land:${firstFoe(s)}`);
      expect(blown(landed)).toBe(0);
      expect(landed.state.run.hp).toBeLessThan(s.run.hp);
      const rode = endTurn(game, bare(landed.state), "ride");
      expect(blown(rode)).toBe(0);
      expect(rode.state.run.hp).toBeLessThan(landed.state.run.hp);
    });

    it("an empty line's ride never blows it", () => {
      const once = endTurn(game, bare(big()), "ride");
      expect([blown(once), blown(endTurn(game, once.state, "ride"))]).toEqual([0, 0]);
    });
  });

  it("Bail Money: at 0 health it takes all her coin and she has a health for every three; with none to pay she is out", () => {
    const hurt = (gold: number): GameState => {
      let s = edit(game, at(["bail_money"], [], { gold, hp: 1 }), (es) => void (es.enc.enemies[0]!.hp = 500));
      for (let i = 0; i < 12 && s.screen.screen === "encounter" && s.run.gold === gold; i++) s = endTurn(game, s, "ride").state;
      return s;
    };
    const kept = hurt(75);
    expect([kept.screen.screen, kept.run.gold, kept.run.hp]).toEqual(["encounter", 0, 75 / P.bailPer]);
    expect(hurt(P.bailPer - 1).screen.screen).toBe("over");
  });

  it("Locals Only: a plain card is a trick of the kind the spot favours first, and says so", () => {
    const s = at(["locals_only"], ["ollie"]);
    const kind = lineIn(game, s).spot.kinds[0]!;
    const r = play(game, s, one(s, "ollie"));
    expect(lineIn(game, r.state).bar[kind]).toBe(1);
    expect(lineIn(game, r.state).trickPoints).toBeGreaterThan(0);
    expect(seen(r.events).map(([k]) => k)).toEqual(["locals_only"]);
    const hand = observe(game, s).screen;
    expect(hand.view === "encounter" ? hand.hand[0]!.text : "").toContain("A ");
  });

  it("Locals Only: a trick of the kind the spot favours first has 5 more points, on its face and in the line, and no other", () => {
    const points = (parts: readonly PartKey[], k: string): readonly [number, string] => {
      const s = at(parts, [k], {}, RAIL, [...DECK, "hang_on"]);
      expect(lineIn(game, s).spot.kinds[0]).toBe("hands");
      return [lineIn(game, play(game, s, one(s, k)).state).trickPoints, combatOf(s).hand[0]!.text];
    };
    const [own, other] = ["hang_on", "kickflip"];
    expect(points(["locals_only"], own)[0]).toBe(points([], own)[0] + P.localsPoints);
    expect(points(["locals_only"], own)[1]).toContain(`${points([], own)[0] + P.localsPoints} to the line`);
    expect(points(["locals_only"], other)).toEqual(points([], other));
  });

  /** Two tricks and the landing that wins, on turn `turn`, then the next fight: the bar that won, and the one she starts with. */
  const wonOn = (s: GameState, turn: number): { readonly won: Bar; readonly state: GameState } => {
    for (let t = 1; t < turn; t++) s = endTurn(game, s, "ride").state;
    s = plantHand(game, s, ["kickflip", "fifty_fifty"]);
    for (const k of ["kickflip", "fifty_fifty"]) s = play(game, s, one(s, k)).state;
    const won = { ...lineIn(game, s).bar };
    s = endTurn(game, edit(game, s, (es) => es.enc.enemies.forEach((e) => (e.hp = 1))), `land:${firstFoe(s)}`).state;
    expect(s.screen.screen).not.toBe("encounter");
    return { won, state: nextFight(game, s, fight(RAIL)) };
  };

  it("Long Ride Home: the bar that wins a fight after its first turn starts the next one, whatever it began with", () => {
    const first = wonOn(at(["long_ride_home"], []), 2);
    expect(lineIn(game, first.state).bar).toEqual(first.won);
    // Kept through a ride and won with again, it has grown.
    const second = wonOn(first.state, 2);
    expect(lineIn(game, second.state).bar).toEqual(second.won);
    expect(barSize(second.won)).toBeGreaterThan(barSize(first.won));
  });

  // Regression (2026-12-24): it kept the bar of a win on turn 1 too, which grew from fight to fight and won most of Act 1 on turn 1 for no health.
  it("Long Ride Home: a fight won on its first turn leaves nothing for the next", () => {
    const first = wonOn(at(["long_ride_home"], []), 2);
    const second = wonOn(first.state, 1);
    expect(barSize(second.won)).toBeGreaterThan(barSize(first.won));
    expect(barSize(lineIn(game, second.state).bar)).toBe(0);
  });

  it("Cargo Shorts: the hand stays, and she draws a card fewer", () => {
    const s = at(["cargo_shorts"], ["ollie", "brace"]);
    const r = endTurn(game, s, "ride");
    const hand = read(game, r.state).enc.piles.hand.map((h) => Number(h.uid));
    expect(hand).toEqual(expect.arrayContaining([one(s, "ollie"), one(s, "brace")]));
    expect(hand.length).toBe(2 + 5 - P.cargoFewer);
    expect(seen(r.events)).toContainEqual(["cargo_shorts", 2]);
  });

  it("Cargo Shorts: a fight opens with three cards more, and every later turn with one fewer", () => {
    const hand = (parts: readonly PartKey[]): GameState => fightOf(game, fight(RAIL), [...DECK, ...DECK], { parts });
    const size = (s: GameState): number => read(game, s).enc.piles.hand.length;
    expect(size(hand(["cargo_shorts"]))).toBe(size(hand([])) + P.cargoFirst);
  });

  it("Unbending Plate: a fight opens with 10 Block, and it is there still after a turn nobody hit her in", () => {
    const s = fightOf(game, fight(RAIL), DECK, { parts: ["unbending_plate"] });
    expect(read(game, s).enc.player.block).toBe(P.plateBlock);
    const calm = edit(game, s, (es) => es.enc.enemies.forEach((e) => void (e.justIn = true)));
    expect(read(game, endTurn(game, calm, "ride").state).enc.player.block).toBe(P.plateBlock);
  });

  it("Blood Tape: a card she is short for is paid with health for each energy, never her last", () => {
    const s = edit(game, at(["blood_tape", "knee_pads"], ["five_forty"], { hp: 20 }), (es) => void (es.enc.player.energy = 1));
    const cost = 2;
    const r = play(game, s, one(s, "five_forty"));
    expect([r.state.run.hp, read(game, r.state).enc.player.energy]).toEqual([20 - P.bloodPer * (cost - 1), 0]);
    // Knee Pads hears it: what it took is hers twice over as Block.
    expect(read(game, r.state).enc.player.block).toBeGreaterThanOrEqual(2 * P.bloodPer);
    expect(seen(r.events)).toEqual(expect.arrayContaining([["blood_tape", P.bloodPer], ["knee_pads", 2 * P.bloodPer]]));
    const last = edit(game, s, (es) => void (es.run.hp = P.bloodPer));
    expect(legalActions(game, last).some((a) => a.action.t === "play")).toBe(false);
  });

  describe("Dumpster Key", () => {
    /** The page after a fight won with the Key, with so much coin, and a card of hers skipped there. */
    const skipped = (coin: number): GameState => {
      let s = at(["dumpster_key"], ["ollie"]);
      s = play(game, s, one(s, "ollie")).state;
      s = edit(game, s, (es) => es.enc.enemies.forEach((e) => (e.hp = 1)));
      while (s.screen.screen === "encounter") s = endTurn(game, s, `land:${firstFoe(s)}`).state;
      s = { ...s, run: { ...s.run, gold: coin } };
      return act(game, s, legalActions(game, s).find((a) => a.action.t === "skipCard")!.key).state;
    };
    const can = (s: GameState): readonly string[] => legalActions(game, s).map((a) => a.key as string);
    const has = (s: GameState): readonly number[] => [Object.keys(s.run.deck).length, s.run.gold];

    // 2026-12-24: it was free, and one of the first three parts a run is offered: a deck of ten was one of three before Act 1 was over.
    it("a card skipped lets her throw one of hers away, for coin", () => {
      const s = skipped(P.keyCoin + 5);
      const [cards, coin] = has(s);
      expect([cards, coin]).toEqual([DECK.length, P.keyCoin + 5]);
      expect(observe(game, s).screen).toMatchObject({ view: "study", does: "remove", costs: P.keyCoin });
      const out = act(game, s, can(s).find((k) => k.startsWith("removeCard:"))!).state;
      expect(has(out)).toEqual([cards! - 1, 5]);
      expect(out.screen.screen).not.toBe("study");
    });

    it("or keep them all and pay nothing; and without the coin nothing is asked", () => {
      const s = skipped(P.keyCoin);
      const kept = act(game, s, "finishStudy").state;
      expect(has(kept)).toEqual(has(s));
      expect(kept.screen.screen).not.toBe("study");
      const poor = skipped(P.keyCoin - 1);
      expect(poor.screen.screen).not.toBe("study");
      expect(has(poor)).toEqual([DECK.length, P.keyCoin - 1]);
    });
  });

  // 2026-12-22: the test player read a card passed as the Pebble gone, which never leaves, so with the Dumpster Key it
  // passed every card and its deck ran out: such runs were won least of any part's.
  it("Dumpster Key: the test player prices a card passed by a card that can go, never by the Pebble", () => {
    const s = at(["dumpster_key"], ["ollie"], {}, RAIL, [...DECK, "pebble"]);
    expect(game.content.cards["pebble" as never]).toMatchObject({ type: "junk", leaves: "never" });
    const won = edit(game, play(game, s, one(s, "ollie")).state, (es) => es.enc.enemies.forEach((e) => (e.hp = 1)));
    let r = won;
    while (r.screen.screen === "encounter") r = endTurn(game, r, `land:${firstFoe(r)}`).state;
    const obs = observe(game, r);
    // A table that knows one thing: a Junk card in the deck is bad.
    const junk = { weights: { junk: -20 }, rates: PRIOR_RATES };
    expect(obs.run.deck.some((c) => (c.card as string) === "pebble")).toBe(true);
    expect(scoreRunActions(game, obs, junk).find((x) => x.legal.action.t === "skipCard")!.score).toBeCloseTo(0);
  });

  it("Pay to Play: coin for energy every turn; short of the coin it takes none and gives none", () => {
    const turns = (gold: number): readonly number[] => {
      const s = fightOf(game, fight(RAIL), DECK, { gold, parts: ["sponsors_sticker"] });
      const next = endTurn(game, s, "ride").state;
      return [s.run.gold, read(game, s).enc.player.energy, read(game, next).enc.player.energy];
    };
    expect(turns(40)).toEqual([40 - P.stickerCoin, 3 + P.stickerEnergy, 3 + P.stickerEnergy]);
    expect(turns(P.stickerCoin - 1)).toEqual([P.stickerCoin - 1, 3, 3]);
  });

  it("Double Set: the first landing of a turn leaves it going on, the second ends it, and they do not close in on such a turn", () => {
    let s = edit(game, at(["double_set"], ["ollie", "brace", "kickflip"]), (es) => es.enc.enemies.forEach((e) => (e.hp = 500)));
    s = play(game, s, one(s, "ollie")).state;
    const first = endTurn(game, s, `land:${firstFoe(s)}`);
    expect(read(game, first.state).enc.turn).toBe(1);
    expect(read(game, first.state).enc.enemies[0]!.hp).toBeLessThan(500);
    expect(inHand(game, first.state, "kickflip").length).toBe(1);
    expect(seen(first.events)).toContainEqual(["double_set", 1]);
    const ridden = endTurn(game, first.state, "ride");
    expect(lineIn(game, ridden.state).closing).toBe(0);
    const again = play(game, first.state, one(first.state, "kickflip")).state;
    expect(read(game, endTurn(game, again, `land:${firstFoe(again)}`).state).enc.turn).toBe(2);
  });

  it("Bolts: the last trick stays in the line with twice its points as she lands, a plain card after it does not", () => {
    let s = edit(game, at(["bolts"], ["kickflip", "fifty_fifty", "ollie"]), (es) => es.enc.enemies.forEach((e) => (e.hp = 500)));
    for (const k of ["kickflip", "fifty_fifty", "ollie"]) s = play(game, s, one(s, k)).state;
    const { points } = lineIn(game, s).cards[1]!;
    const r = endTurn(game, s, `land:${firstFoe(s)}`);
    expect(lineIn(game, r.state).cards.map((c) => [c.key, c.points])).toEqual([["fifty_fifty", P.boltsTimes * points]]);
    expect(lineIn(game, r.state).trickPoints).toBe(P.boltsTimes * points);
    // Landed again behind one plain card, it is worth twice as much again.
    const next = plantHand(game, r.state, ["ollie"], 1);
    const again = endTurn(game, play(game, next, one(next, "ollie")).state, `land:${firstFoe(next)}`);
    expect(lineIn(game, again.state).trickPoints).toBe(P.boltsTimes ** 2 * points);
    expect(lineIn(game, r.state).bar).toEqual({ spin: 0, grind: 1, hands: 0, flip: 0 });
    expect(seen(r.events)).toContainEqual(["bolts", P.boltsTimes * points]);
  });

  it("Training Wheels: she never wipes out, each ride on the line adds 1 to the multiplier, and it stops at 6 and 5 more for each ride", () => {
    let s = edit(game, at(["training_wheels"], ["kickflip"], { hp: 900 }), (es) => es.enc.enemies.forEach((e) => (e.hp = 500)));
    s = play(game, s, one(s, "kickflip")).state;
    const big = edit(game, s, (es) => void ((es.enc.mech!["line"] as unknown as LineState).bar.spin = 9));
    const deals = 500 - read(game, endTurn(game, big, `land:${firstFoe(big)}`).state).enc.enemies[0]!.hp;
    expect(deals).toBe(P.timesMost * lineIn(game, big).trickPoints);
    const ridden = edit(game, s, (es) => void ((es.enc.mech!["line"] as unknown as LineState).ridden = 2));
    const plain = lineView(s).times.n;
    expect(lineView(ridden).times.n).toBe(plain + 2 * P.wheelsRide);
    expect(landing(ridden).parts).toContainEqual({ what: "rides", n: 2, adds: 2 * P.wheelsRide, from: [{ key: "training_wheels", name: "Training Wheels", adds: 2 * P.wheelsRide }] });
    const long = edit(game, s, (es) => {
      const line = es.enc.mech!["line"] as unknown as LineState;
      line.bar.spin = 60;
      line.ridden = 3;
      es.enc.enemies.forEach((e) => (e.hp = 5000));
    });
    expect(5000 - read(game, endTurn(game, long, `land:${firstFoe(long)}`).state).enc.enemies[0]!.hp).toBe((P.timesMost + 3 * P.timesRide) * lineIn(game, long).trickPoints);
    const hurt = edit(game, s, (es) => void (es.enc.player.block = 0));
    const rides = [endTurn(game, hurt, "ride")];
    while (rides.length < 4) rides.push(endTurn(game, rides.at(-1)!.state, "ride"));
    expect(rides.flatMap((r) => flat(r.events as never)).filter((e) => e.e === "mech" && e.ev === "wipedOut")).toEqual([]);
    expect(rides.flatMap((r) => seen(r.events)).map(([k]) => k)).toContain("training_wheels");
  });

  it("The Cleaver: the first landing of a fight deals nothing more, the second what it says, the third twice that", () => {
    const dealt = (parts: readonly PartKey[]): number[] => {
      let s = edit(game, at(parts, ["ollie", "ollie", "ollie"], { hp: 900 }), (es) => es.enc.enemies.forEach((e) => (e.hp = 500)));
      const out: number[] = [];
      for (let i = 0; i < 3; i++) {
        s = plantHand(game, s, ["ollie"]);
        s = play(game, s, one(s, "ollie")).state;
        const hp = read(game, s).enc.enemies[0]!.hp;
        const r = endTurn(game, s, `land:${firstFoe(s)}`);
        s = edit(game, r.state, (es) => es.enc.enemies.forEach((e) => (e.block = 0)));
        out.push(hp - read(game, s).enc.enemies[0]!.hp);
      }
      return out;
    };
    const [without, held] = [dealt([]), dealt(["cleaver"])];
    expect(held.map((n, i) => n - without[i]!)).toEqual([0, P.cleaver, 2 * P.cleaver]);
  });

  it("Grip Tape Halo: three spins land as a 720, and the bar itself holds three", () => {
    const ready = (parts: readonly PartKey[]): GameState => {
      let s = edit(game, at(parts, ["ollie", "kickflip"]), (es) => es.enc.enemies.forEach((e) => (e.hp = 500)));
      s = play(game, s, one(s, "ollie")).state;
      return edit(game, s, (es) => void ((es.enc.mech!["line"] as unknown as LineState).bar.spin = 3));
    };
    const s = ready(["grip_tape_halo"]);
    expect(landing(s).seven20).toBe(true);
    expect(landing(ready([])).seven20).toBe(false);
    expect(lineIn(game, s).bar.spin).toBe(3);
    expect(seen(endTurn(game, s, `land:${firstFoe(s)}`).events)).toContainEqual(["grip_tape_halo", 1]);
  });

  // Regression (2026-12-24): its words are for the bar wherever it is counted, and only a landing counted the one more:
  // three grinds rode as three, and a Carve on two spins had the points of two.
  it("Grip Tape Halo: a ride and a card count each kind as one more too; decay, Grip and what a card spends go by the bar itself", () => {
    const barred = (parts: readonly PartKey[], hand: readonly CardKey[], bar: Partial<Bar>): GameState =>
      edit(game, at(parts, hand, {}, RAIL, [...DECK, ...hand]), (es) => {
        const l = es.enc.mech!["line"] as unknown as LineState;
        es.enc.player.block = 900;
        Object.assign(l.bar, bar);
        l.grip = 1;
      });
    const HALO = ["grip_tape_halo"] as const;
    const rode = (parts: readonly PartKey[], bar: Partial<Bar>) => {
      const s = play(game, barred(parts, ["ollie"], bar), one(barred(parts, ["ollie"], bar), "ollie")).state;
      const r = endTurn(game, s, "ride");
      const view = lineView(s);
      return { lead: view.lead, says: view.ride.godTrick, block: read(game, r.state).enc.player.block > 0, grinds: lineIn(game, r.state).bar.grind, seen: seen(r.events).some(([k]) => k === "grip_tape_halo") };
    };
    expect(rode(HALO, { grind: 3 })).toEqual({ lead: "grind", says: "lastRail", block: true, grinds: 2, seen: true });
    expect(rode([], { grind: 3 })).toEqual({ lead: null, says: null, block: false, grinds: 2, seen: false });
    expect(rode(HALO, { grind: 2 }).says).toBeNull();
    // A card that counts the bar: points, Block and all; the one that spends the bar gets no more off it than is there.
    const points = (parts: readonly PartKey[], k: CardKey, bar: Partial<Bar>): number => { const s = barred(parts, [k], bar); return lineIn(game, play(game, s, one(s, k)).state).trickPoints; };
    expect([points([], "carve", { spin: 2 }), points(HALO, "carve", { spin: 2 }), points(HALO, "carve", { grind: 2 })]).toEqual([9, 12, 3]);
    expect([points([], "bank_it", { spin: 2, grind: 1 }), points(HALO, "bank_it", { spin: 2, grind: 1 })]).toEqual([15, 25]);
    // A hand trick with a Grip for it: the one more has none.
    expect([points([], "hold_tight", { hands: 1 }), points(HALO, "hold_tight", { hands: 1 })]).toEqual([12, 12]);
    const grips = (parts: readonly PartKey[]): number => { const s = barred(parts, ["nose_grab"], {}); return lineIn(game, play(game, s, one(s, "nose_grab")).state).grip; };
    expect([grips([]), grips(HALO)]).toEqual([2, 2]);
  });

  it("Bald Grip Tape: a ride nobody hurt her on takes a Grip and draws two cards, and with no Grip health in its place, never her last", () => {
    const ride = (grip: number, parts: readonly PartKey[] = ["bald_grip_tape"], hp = 40): { readonly grip: number; readonly hand: number; readonly falls: number; readonly hp: number } => {
      const s = edit(game, at(parts, ["ollie"], { hp }), (es) => {
        (es.enc.mech!["line"] as unknown as LineState).grip = grip;
        es.enc.player.block = 900;
      });
      const r = endTurn(game, play(game, s, one(s, "ollie")).state, "ride");
      return { grip: lineIn(game, r.state).grip, hand: read(game, r.state).enc.piles.hand.length, falls: flat(r.events as never).filter((e) => e.e === "mech" && e.ev === "wipedOut").length, hp: r.state.run.hp };
    };
    const [without, none, two] = [ride(0, []), ride(0), ride(2)];
    expect([none.grip, two.grip, none.falls]).toEqual([0, 1, 0]);
    expect([none.hand, two.hand]).toEqual([without.hand + 2, without.hand + 2]);
    expect([none.hp, two.hp]).toEqual([without.hp - P.baldHealth, without.hp]);
    const last = ride(0, ["bald_grip_tape"], P.baldHealth);
    expect([last.hp, last.hand]).toEqual([P.baldHealth, without.hand]);
  });

  it("Bald Grip Tape: the health it takes in place of a Grip holds her up as the Grip would, and the ride's price says it", () => {
    const s = edit(game, at(["bald_grip_tape"], ["ollie"], { hp: 60 }), (es) => void (es.enc.player.block = 0));
    const p = play(game, s, one(s, "ollie")).state;
    const says = lineView(p).ride;
    const r = endTurn(game, p, "ride");
    expect(r.state.run.hp).toBe(60 - says.takes);
    expect(says.words).toContain(`you take ${says.takes}`);
    expect(flat(r.events as never).some((e) => e.e === "mech" && e.ev === "wipedOut")).toBe(false);
  });

  it("Bald Grip Tape: a Grip spent in the middle of her turn draws its cards at once", () => {
    const s = edit(game, at(["bald_grip_tape"], ["white_knuckles"], {}, RAIL, [...DECK, "white_knuckles"]), (es) => void ((es.enc.mech!["line"] as unknown as LineState).grip = 1));
    const held = read(game, s).enc.piles.hand.length;
    const r = play(game, s, one(s, "white_knuckles"));
    expect(seen(r.events)).toContainEqual(["bald_grip_tape", 2]);
    expect(read(game, r.state).enc.piles.hand.length).toBeGreaterThanOrEqual(held);
  });

  it("Best Trick Medal: a card that speaks of the trick before it means the one with the most points", () => {
    const after = (parts: readonly PartKey[]): readonly number[] => {
      let s = edit(game, at(parts, ["five_forty", "kickflip", "backspin"], {}, RAIL, [...DECK, "backspin"]), (es) => void (es.enc.player.energy = 9));
      for (const k of ["five_forty", "kickflip"]) s = play(game, s, one(s, k)).state;
      s = edit(game, s, (es) => void ((es.enc.mech!["line"] as unknown as LineState).cards[0]!.points = 40));
      return lineIn(game, play(game, s, one(s, "backspin")).state).cards.map((c) => c.points);
    };
    const plain = after([]);
    expect(plain[2]).toBe(plain[1]);
    expect(after(["best_trick_medal"])[2]).toBe(40);
  });
  // Regression (2026-12-24, somebody's whole evening): with the Medal, Stunt Double did her biggest trick and said "the last trick in your line".
  it("Best Trick Medal: every card that means another trick by it says so, a Style too", () => {
    const says = (k: CardKey, held: readonly string[]): string => cardTextAt({ game, combat: null, relics: held }, game.content.cards[card(k)]!, 0);
    for (const k of Object.keys(POOL) as CardKey[]) expect(says(k, ["best_trick_medal"]), k).not.toMatch(/the trick before it|the last trick in your line/);
    expect(says("stunt_double", ["best_trick_medal"])).toBe("Style. When a foe hits you, the biggest trick in your line happens again.");
  });

  // Regression (dealt fights, 2026-12-25): under the Medal the words are others, and what a card counts to now was not found in them: a Bluntslide said 5 Block and gave 101.
  it("Best Trick Medal: a card in the hand still says what it counts to now", () => {
    const text = (held: readonly PartKey[]): string => {
      let s = edit(game, at(held, ["five_forty", "bluntslide"], {}, RAIL, [...DECK, "bluntslide"]), (es) => void (es.enc.player.energy = 9));
      s = edit(game, play(game, s, one(s, "five_forty")).state, (es) => void ((es.enc.mech!["line"] as unknown as LineState).cards[0]!.points = 40));
      const { screen } = observe(game, s);
      return screen.view === "encounter" ? screen.hand.find((h) => h.uid === one(s, "bluntslide"))!.text : "";
    };
    expect(text([])).toMatch(/\(\d+ now\)/);
    expect(/\((\d+) now\)/.exec(text(["best_trick_medal"]))?.[1]).toBe(/\((\d+) now\)/.exec(text([]))![1]);
  });

  it("Best Trick Medal: her biggest trick counts twice as she lands, times and all, and the page says so before", () => {
    const land = (parts: readonly PartKey[]): readonly [number, number, number] => {
      let s = edit(game, at(parts, ["five_forty", "kickflip"]), (es) => void ((es.enc.player.energy = 9), es.enc.enemies.forEach((e) => (e.hp = 900))));
      for (const k of ["five_forty", "kickflip"]) s = play(game, s, one(s, k)).state;
      const said = landing(s);
      return [said.deals, said.times, Math.max(...lineIn(game, s).cards.map((c) => c.points))];
    };
    const [[plain, times, best], [medal]] = [land([]), land(["best_trick_medal"])];
    expect(medal - plain).toBe(Math.floor(best * times));
  });

  it("Spare Pads: a turn ended with no Block is given some before they move, and a turn with any is not", () => {
    const after = (block: number): readonly (readonly [string, number])[] => {
      const s = edit(game, at(["wire_pads"], []), (es) => void (es.enc.player.block = block));
      return seen(endTurn(game, s, "ride").events);
    };
    expect(after(0)).toContainEqual(["wire_pads", P.wirePads]);
    expect(after(3).map(([k]) => k)).not.toContain("wire_pads");
  });

  it("Toe Caps and Slate Tape: what they give goes by the deck she has, and the offer says the same number", () => {
    for (const [k, deck] of [["toe_caps", DECK], ["slate_tape", [...DECK, "nose_grab", "nose_grab", "nose_grab", "stalefish"]]] as const) {
      const s = fightOf(game, fight(RAIL), deck, { parts: [k] });
      const now = fitOf(part(k), heldBy(s.run), lineTuning(game))!.now!;
      const { player } = read(game, s).enc;
      expect(now).toMatchObject(k === "toe_caps" ? { mark: "guard", shown: `+${player.block}` } : { mark: "grip", shown: `+${lineIn(game, s).grip}` });
      expect(k === "toe_caps" ? player.block : lineIn(game, s).grip).toBe(k === "toe_caps" ? P.toeCaps - deck.length : P.slateGrip + 1);
    }
    // Any deck has some of it.
    expect(lineIn(game, fightOf(game, fight(RAIL), DECK, { parts: ["slate_tape"] })).grip).toBe(P.slateGrip);
  });

  it("an offer counts only the cards a part's own words name, and says what it is worth as she stands", () => {
    const fit = (k: PartKey, held: Parameters<typeof heldOf>[1] = {}, deck: readonly string[] = DECK) => fitOf(part(k), heldOf(deck.map((card) => ({ card, upgraded: false })), held), lineTuning(game));
    // A part that asks nothing of any one card counts none: "1 of 15" would say it does nothing for the rest.
    for (const k of ["double_set", "wire_pads", "two_tone_deck", "long_ride_home", "best_trick_medal", "provosts_whistle", "thin_soles", "kicker", "heavy_wheels"] as const) expect(fit(k), k).toBeNull();
    const tricks = ["fifty_fifty", "fifty_fifty", "five_forty", "blur"];
    expect(fit("shrine_nose", {}, [...tricks, "brace"])!.lit).toBe(3);
    // Regression (2026-12-24, somebody new, on Hard): "4/11" stood on a page whose corner said 12. The Pebble was left out.
    expect(fit("shrine_nose", {}, [...tricks, "brace", "pebble"])!.each.map((c) => c.lit)).toEqual([true, true, true, false, false, false]);
    // What she holds already changes what a part would do.
    expect(fit("twin_tail", {}, tricks)!.lit).toBe(1);
    expect(fit("twin_tail", { blessings: ["upTheSleeve"] }, tricks)!.lit).toBe(3);
    // It goes by what she pays: under the Flat Bar nothing is free, and with something Up the Sleeve every first trick is.
    expect(fit("twin_tail", { parts: ["flat_bar"] }, tricks)!.lit).toBe(0);
    expect(fit("twin_tail", { parts: ["flat_bar"], blessings: ["upTheSleeve"] }, tricks)!.lit).toBe(tricks.length);
    // Regression (2026-12-24, somebody's whole evening): the Inspector's free copies happen twice, and the count left them out.
    const run = edit(game, fightOf(game, fight(RAIL), [...STARTER, "triple_flip", "triple_flip"], { parts: ["stamp_of_approval"] }), (es) => {
      const copies = Object.entries(es.run.deck).filter(([, c]) => c.card === card("triple_flip")).map(([uid]) => Number(uid));
      const company: Company = { meals: [], before: 0, stamped: copies };
      Object.assign(es.run.mech!, { line: { bar: null, notches: {}, company } });
    }).run;
    const lit = (r: typeof run): number => fitOf(part("twin_tail"), heldBy(r), lineTuning(game))!.lit;
    expect(lit(run) - lit(fightOf(game, fight(RAIL), [...STARTER, "triple_flip", "triple_flip"]).run)).toBe(2);
    expect(fit("bell_metal_bearings", { parts: ["locals_only"] }, ["ollie", "ollie", "fifty_fifty"])!.lit).toBe(3);
    // A share is said as a share, and nothing as nothing.
    expect(fit("gods_wheels", { blessings: ["edge", "again"] })!.now).toMatchObject({ mark: "land", shown: `+${200 * P.wheelsShare}%`, says: `With your blessings, every landing deals ${200 * P.wheelsShare}% more.` });
    expect(fit("toe_caps", {}, Array.from({ length: 30 }, () => "ollie"))!.now).toMatchObject({ mark: "guard", shown: "0" });
    // Neither suits somebody whose board or bar has made it idle.
    const suits = (parts: readonly PartKey[], more: Partial<LineRun>, deck: readonly string[], of: PartKey): boolean => {
      const { run } = at(parts, [], {}, RAIL, deck);
      return lineSuits(game, { ...run, mech: { ...run.mech, line: { bar: null, notches: {}, ...more } as never } })(part(of));
    };
    const noBlock = Array.from({ length: 10 }, () => "ollie");
    expect([suits([], {}, noBlock, "wire_pads"), suits(["unbending_plate"], {}, noBlock, "wire_pads")]).toEqual([true, false]);
    const twoKinds = [...Array.from({ length: 5 }, () => "fifty_fifty"), ...Array.from({ length: 5 }, () => "five_forty")];
    expect([suits([], {}, twoKinds, "two_tone_deck"), suits([], { bar: { spin: 2, grind: 2, flip: 2, hands: 2 } }, twoKinds, "two_tone_deck")]).toEqual([true, false]);
  });

  it("Mosh Pit Pass: every foe takes four times the hit they close in with, and none where nobody closes in", () => {
    const s = edit(game, at(["pit_pass"], ["ollie"]), (es) => es.enc.enemies.forEach((e) => ((e.hp = 100), (e.block = 0))));
    const next = lineView(s).closing.next;
    expect(next).toBeGreaterThan(0);
    const r = endTurn(game, s, "ride");
    expect(seen(r.events)).toContainEqual(["pit_pass", P.pitTimes * next]);
    for (const e of read(game, r.state).enc.enemies) expect(e.hp).toBeLessThanOrEqual(100 - P.pitTimes * next);
  });

  it("Mosh Pit Pass: a foe that hits her takes 4 for each hit, her Block or not", () => {
    const s = edit(game, at(["pit_pass"], ["ollie"]), (es) => (es.enc.enemies.forEach((e) => ((e.hp = 100), (e.block = 0))), void (es.enc.player.block = 900)));
    const p = play(game, s, one(s, "ollie")).state;
    const r = endTurn(game, p, `land:${firstFoe(p)}`);
    const hits = flat(r.events as never).filter((e) => e.e === "hit" && e.target.unit === "player" && e.attack).length;
    expect(hits).toBeGreaterThan(0);
    const took = (from: GameState): number => read(game, from).enc.enemies.reduce((n, e) => n + 100 - e.hp, 0);
    expect(took(r.state) - landing(p).deals).toBe(4 * hits);
  });

  it("the Velvet Rope: on her first ride of a fight nobody closes in and the foe in front does nothing; the second is as any", () => {
    const S = edit(game, at(["velvet_rope"], ["ollie"], { hp: 900 }), (es) => es.enc.enemies.forEach((e) => (e.hp = 100)));
    expect(lineView(S).closing.next).toBe(0);
    const once = endTurn(game, S, "ride");
    expect(seen(once.events).filter(([k]) => k === "velvet_rope")).toHaveLength(1);
    const without = endTurn(game, edit(game, S, (es) => void (es.run.relics = [])), "ride");
    expect(once.state.run.hp).toBeGreaterThan(without.state.run.hp);
    expect(lineView(once.state).closing.next).toBeGreaterThan(0);
    expect(seen(endTurn(game, once.state, "ride").events).some(([k]) => k === "velvet_rope")).toBe(false);
  });

  it("Swellbow: a wipe-out leaves her 20 Block to start the turn with", () => {
    const s = edit(game, at(["swellbow"], ["ollie"], { hp: 60 }), (es) => void (es.enc.player.block = 0));
    const r = endTurn(game, play(game, s, one(s, "ollie")).state, "ride");
    expect(flat(r.events as never).some((e) => e.e === "mech" && e.ev === "wipedOut")).toBe(true);
    // The fall, and the first hurt of the fight.
    expect(read(game, r.state).enc.player.block).toBe(2 * P.swellbow);
  });

  it("Swellbow: the turn after she is first hurt in a fight opens with its Block, and no later one does", () => {
    let s = edit(game, at(["swellbow"], ["ollie", "ollie", "ollie"], { hp: 900 }), (es) => es.enc.enemies.forEach((e) => (e.hp = 900)));
    const opens: number[] = [];
    for (let i = 0; i < 3; i++) {
      s = edit(game, s, (es) => void (es.enc.player.block = 0));
      s = plantHand(game, s, ["ollie"]);
      s = play(game, s, one(s, "ollie")).state;
      const r = endTurn(game, s, `land:${firstFoe(s)}`);
      expect(r.state.run.hp).toBeLessThan(s.run.hp);
      s = r.state;
      opens.push(read(game, s).enc.player.block);
    }
    expect(opens).toEqual([P.swellbow, 0, 0]);
  });

  it("No Skating Sign: no reward and no shop offers a kind but the one she holds most of", () => {
    const run = { ...at([], []).run, relics: [part("no_skating_sign")] };
    const held = Object.values(run.deck).map((c) => game.content.cards[c.card]!);
    const most = mostKind(held);
    for (let visit = 0; visit < 12; visit++) for (const c of rollFenceStock(game, { ...run, fenceVisits: visit }).cards) expect([most, null]).toContain(kindOf(game.content.cards[c.offer.card]!));
  });

  it("Heavy Wheels: every trick adds more than it says without them and says so on its face, far more at 2 or more", () => {
    const points = (parts: readonly PartKey[], k: CardKey): readonly [number, string] => {
      const s = edit(game, at(parts, [k], {}, RAIL, [...DECK, k]), (es) => void (es.enc.player.energy = 9));
      return [lineIn(game, play(game, s, one(s, k)).state).trickPoints, combatOf(s).hand.find((c) => c.uid === one(s, k))!.text];
    };
    const [light, heavy] = [points([], "indy"), points(["heavy_wheels"], "indy")];
    expect(heavy[0]).toBe(light[0] + P.heavyPoints);
    expect(heavy[1]).toContain(`+${heavy[0]} to the line`);
    expect(points(["heavy_wheels"], "kickflip")[0]).toBe(points([], "kickflip")[0] + P.heavyLight);
    expect(points(["heavy_wheels"], "kickflip")[1]).toContain(`+${points([], "kickflip")[0] + P.heavyLight} to the line`);
  });

  it("Kicker: what goes on past a foe she fells is three times what it was, and the button says so before", () => {
    const land = (parts: readonly PartKey[]): readonly [number, number] => {
      let s = edit(game, at(parts, ["ollie", "ollie"]), (es) => es.enc.enemies.forEach((e, i) => ((e.hp = i === 0 ? 1 : 500), (e.block = 0))));
      for (let i = 0; i < 2; i++) s = play(game, s, one(s, "ollie")).state;
      const r = endTurn(game, s, `land:${firstFoe(s)}`);
      return [landing(s).deals - 1, 500 - Math.min(...read(game, r.state).enc.enemies.map((e) => e.hp))];
    };
    const [on, took] = land(["kicker"]);
    expect(land([])[1]).toBe(on);
    expect(took).toBe(P.kicker * on);
  });

  it("Thin Soles: 25 of her most health goes as she gets it, and she draws two more every turn", () => {
    const s = at(["thin_soles"], []);
    expect(game.content.relics[part("thin_soles")]!.maxHp).toBe(-25);
    const hand = (x: GameState): number => read(game, endTurn(game, x, "ride").state).enc.piles.hand.length;
    expect(hand(s)).toBe(Math.min(10, hand(at([], [])) + 2));
  });

  it("Stencil: a card fixed at a stop takes its copies along", () => {
    const s: GameState = { ...at(["stencil"], []), screen: { screen: "study", left: 1 } };
    const ollies = Object.values(s.run.deck).filter((c) => c.card === card("ollie"));
    const r = act(game, s, `upgrade:${ollies[0]!.uid}`);
    expect(ollies.map((c) => r.state.run.deck[c.uid]!.tier)).toEqual([1, 1, 1]);
  });

  it("Shopping Cart: a reward's cards all come, or none", () => {
    const won = (parts: readonly PartKey[]): GameState => {
      let s = edit(game, at(parts, ["ollie"]), (es) => es.enc.enemies.forEach((e) => (e.hp = 1)));
      s = play(game, s, one(s, "ollie")).state;
      while (s.screen.screen === "encounter") s = endTurn(game, s, `land:${firstFoe(s)}`).state;
      return s;
    };
    const s = won(["shopping_cart"]);
    const head = s.screen.screen === "reward" ? s.screen.queue[0]! : null;
    if (head?.choice !== "card") throw new Error("no card reward");
    const after = act(game, s, legalActions(game, s).find((l) => l.action.t === "takeCard")!.key).state;
    expect(Object.keys(after.run.deck)).toHaveLength(Object.keys(s.run.deck).length + head.options.length);
  });

  it("Sawdust: each symbol the bar loses adds 8 to the line, its own card or not", () => {
    const rode = (parts: readonly PartKey[]): readonly [number, number, number] => {
      let s = edit(game, at(parts, ["five_forty", "kickflip"]), (es) => void ((es.enc.player.energy = 9), (es.enc.player.block = 99)));
      for (const k of ["five_forty", "kickflip"]) s = play(game, s, one(s, k)).state;
      const r = endTurn(game, s, "ride");
      return [barSize(lineIn(game, s).bar) - barSize(lineIn(game, r.state).bar), lineIn(game, r.state).trickPoints, seen(r.events).filter(([k]) => k === "sawdust").length];
    };
    const [none, dust] = [rode([]), rode(["sawdust"])];
    expect(none[0]).toBeGreaterThan(0);
    expect(dust).toEqual([none[0], none[1] + 8 * none[0], none[0]]);
  });

  it("Sawdust: a landing leaves 2 points on the next line for each symbol that was on the bar", () => {
    let s = edit(game, at(["sawdust"], ["five_forty", "kickflip"]), (es) => (es.enc.enemies.forEach((e) => (e.hp = 900)), void (es.enc.player.energy = 9)));
    for (const k of ["five_forty", "kickflip"]) s = play(game, s, one(s, k)).state;
    const r = endTurn(game, s, `land:${firstFoe(s)}`);
    expect(lineIn(game, r.state).trickPoints).toBe(2 * barSize(lineIn(game, s).bar));
  });

  it("Loose Trucks: she falls before the first turn, which has its usual energy, and has one more every turn after", () => {
    const [firm, loose] = [at([], []), at(["loose_trucks"], [])];
    const energy = (s: GameState): number => read(game, s).enc.player.energy;
    expect(energy(loose)).toBe(energy(firm));
    expect(loose.run.hp).toBeLessThan(firm.run.hp);
    expect(energy(endTurn(game, loose, "ride").state)).toBe(energy(endTurn(game, firm, "ride").state) + 1);
  });

  it("Twin Tail: a trick that cost her nothing happens twice, by her parts' costs too, and one she paid for once", () => {
    const after = (parts: readonly PartKey[], k: CardKey): Pick<LineState, "trickPoints" | "bar"> & { readonly shown: number } => {
      const s = edit(game, at(parts, [k], {}, RAIL, [...DECK, k]), (es) => void (es.enc.player.energy = 9));
      const r = play(game, s, one(s, k));
      const { trickPoints, bar } = lineIn(game, r.state);
      return { trickPoints, bar, shown: seen(r.events).filter(([x]) => x === "twin_tail").length };
    };
    const [once, twice] = [after([], "one_foot"), after(["twin_tail"], "one_foot")];
    expect(twice).toEqual({ trickPoints: 2 * once.trickPoints, bar: { ...once.bar, hands: 2 * once.bar.hands }, shown: 1 });
    expect(after(["twin_tail"], "kickflip")).toEqual({ ...after([], "kickflip"), shown: 0 });
    // Flat Bar puts a price on it.
    expect(after(["twin_tail", "flat_bar"], "one_foot").shown).toBe(0);
  });

  it("Pro Model: her Styles are out before the first turn, and her hand is as full as ever", () => {
    const style = Object.values(game.content.cards).find((c) => c.type === "habit")!.id as string;
    const s = fightOf(game, fight(RAIL), [...DECK, style, style], { parts: ["pro_model"] });
    const { piles } = read(game, s).enc;
    expect(piles.habits.map((u) => s.run.deck[u]!.card as string)).toEqual([style, style]);
    expect(piles.hand).toHaveLength(read(game, fightOf(game, fight(RAIL), DECK)).enc.piles.hand.length);
  });

  it("Hit List: what a foe hits her for, Block or none, goes on her next landing on it and on no other's, and is crossed out by it", () => {
    let s = edit(game, at(["crossed_ledger"], ["five_o"], {}, RAIL, [...DECK, "five_o"]), (es) => {
      es.enc.player.block = 5;
      es.enc.enemies.forEach((e) => ((e.hp = e.maxHp = 500), (e.block = 0), (e.justIn = false)));
    });
    expect(lineView(s).owes).toEqual([]);
    s = play(game, s, one(s, "five_o")).state;
    const rode = endTurn(game, s, "ride");
    /** All they hit her for in a step, what her Block stopped of it with it. */
    const hits = (r: { readonly events: Parameters<typeof flat>[0] }): number => flat(r.events).reduce((n, e) => n + (e.e === "hit" && e.attack && e.target.unit === "player" ? e.amount : 0), 0);
    const owed = (x: GameState): number => lineView(x).owes.reduce((n, o) => n + o.n, 0);
    expect(owed(rode.state)).toBeGreaterThan(0);
    expect(owed(rode.state)).toBe(hits(rode));
    const by = new Map(lineView(rode.state).owes.map((x) => [x.foe, x.n]));
    const deals = (x: GameState): Map<number, number> => new Map(lineView(x).lands.map((l) => [l.foe, l.landing.deals]));
    const without = deals(edit(game, rode.state, (es) => void (es.run.relics = [])));
    for (const [foe, n] of deals(rode.state)) expect(n - without.get(foe)!, `foe ${foe}`).toBe(by.get(foe) ?? 0);
    const [foe, n] = [...by][0]!;
    const landed = endTurn(game, rode.state, `land:${foe}`);
    expect(seen(landed.events)).toContainEqual(["crossed_ledger", n]);
    // Crossed out, and what they hit her for since is written down anew.
    expect(owed(landed.state)).toBe(owed(rode.state) - n + hits(landed));
  });

  it("Hit List is offered to anybody", () => {
    expect(lineOffersRelic(game, fightOf(game, fight(RAIL), DECK).run, part("crossed_ledger"))).toBe(true);
  });

  it("Night Wheels: three more cards on a fight's first turn, and after a ride", () => {
    const hand = (s: GameState): number => read(game, s).enc.piles.hand.length;
    const [plain, night] = [fightOf(game, fight(RAIL), [...DECK, ...DECK]), fightOf(game, fight(RAIL), [...DECK, ...DECK], { parts: ["night_wheels"] })];
    expect(hand(night)).toBe(hand(plain) + P.nightWheels);
    const [after, rode] = [endTurn(game, plain, "ride").state, endTurn(game, night, "ride").state];
    expect(hand(rode)).toBe(hand(after) + P.nightWheels);
  });

  it("Folded Deck: a landing leaves one of what the bar had most of", () => {
    let s = edit(game, at(["folded_deck"], ["five_forty", "kickflip"]), (es) => (es.enc.enemies.forEach((e) => (e.hp = 900)), void (es.enc.player.energy = 9)));
    for (const k of ["five_forty", "kickflip"]) s = play(game, s, one(s, k)).state;
    const r = endTurn(game, s, `land:${firstFoe(s)}`);
    expect(lineIn(game, r.state).bar).toEqual({ ...emptyBar(), spin: P.foldStays });
    expect(seen(r.events)).toContainEqual(["folded_deck", P.foldStays]);
  });

  it("Trench Wheels: any landing deals 10 more, and 20 more for each ride on its line", () => {
    const deals = (parts: readonly PartKey[], ridden: number): number => {
      const s = at(parts, ["ollie"]);
      return landing(edit(game, play(game, s, one(s, "ollie")).state, (es) => void ((es.enc.mech!["line"] as unknown as LineState).ridden = ridden))).deals;
    };
    for (const n of [0, 2]) expect(deals(["trench_wheels"], n)).toBe(deals([], n) + P.trenchFlat + n * P.trenchWheels);
  });

  it("Worn-In Deck: a reshuffle of the draw pile puts two of each kind on the bar, held or not", () => {
    const s = edit(game, at(["worn_in_deck"], ["ollie"]), (es) => {
      es.enc.piles.discard.push(...es.enc.piles.window, ...es.enc.piles.unseen);
      es.enc.piles.window = [];
      es.enc.piles.unseen = [];
    });
    const r = endTurn(game, s, "ride");
    expect(seen(r.events)).toContainEqual(["worn_in_deck", 8]);
  });

  it("Two-Tone Deck: two kinds on the bar add as much more as it says, one or three add what they did", () => {
    const times = (parts: readonly PartKey[], keys: readonly string[]): number => {
      let s = edit(game, at(parts, keys), (es) => void (es.enc.player.energy = 9));
      for (const k of keys) s = play(game, s, one(s, k)).state;
      return landing(s).times;
    };
    const more = (...keys: readonly string[]): number => times(["two_tone_deck"], keys) - times([], keys);
    expect(more("ollie", "ollie")).toBe(0);
    expect(more("five_forty", "kickflip")).toBe(P.twoTone);
    expect(more("five_forty", "kickflip", "fifty_fifty")).toBe(0);
  });

  it("Notched Deck: the last trick of a landing that fells a foe has a point more from then on, on its face and in the next fight", () => {
    let s = edit(game, at(["notched_deck"], ["ollie", "kickflip"]), (es) => es.enc.enemies.forEach((e) => (e.hp = 1)));
    const uid = one(s, "kickflip");
    const text = (x: GameState): string => (combatOf(x).hand.find((c) => c.uid === uid)!).text;
    const before = text(s);
    s = play(game, s, one(s, "ollie")).state;
    s = play(game, s, uid).state;
    const points = lineIn(game, s).cards.at(-1)!.points;
    while (s.screen.screen === "encounter") s = endTurn(game, s, `land:${firstFoe(s)}`).state;
    const next = plantHand(game, nextFight(game, s, fight(RAIL)), ["ollie", "kickflip"]);
    const now = lineIn(game, play(game, next, uid).state).cards.at(-1)!.points;
    expect(now).toBeGreaterThan(points);
    expect(text(next)).toBe(before.replace(`+${points} to the line`, `+${now} to the line`));
    expect(text(next)).not.toBe(before);
  });

  it("Hat on the Ground: a fight pays no coin of its own, and the winning landing pays by how many times it could have won the whole fight", () => {
    // Two foes of 20 came. One has fallen, the other has 1 left: what is left to take off him is not what the landing is measured by.
    const won = (parts: readonly PartKey[], times: number) => {
      let s = edit(game, at(parts, ["ollie"], { gold: 0 }), (es) => es.enc.enemies.splice(2));
      const whole = read(game, s).enc.enemies.reduce((n, e) => n + e.maxHp, 0);
      s = edit(game, s, (es) => {
        es.enc.enemies.splice(1);
        es.enc.arrived.splice(2);
        es.enc.enemies[0]!.hp = 1;
        es.enc.enemies[0]!.block = 0;
      });
      s = play(game, s, one(s, "ollie")).state;
      s = edit(game, s, (es) => void ((lineOf(es)!.plainPoints = 0), (lineOf(es)!.trickPoints = 0), (lineOf(es)!.plainPoints = Math.ceil(times * whole))));
      expect(Math.floor(landing(s).deals / whole)).toBe(Math.floor(times));
      const r = endTurn(game, s, `land:${firstFoe(s)}`);
      return { run: r.state.run, fired: seen(r.events), words: lineView(s).lands[0]!.words };
    };
    for (const [times, over] of [[0.4, 0], [1, 1], [25.5, 25]] as const) {
      const { run, fired, words } = won(["hat_on_the_ground"], times);
      const coin = P.hatWin + P.hatPer * over;
      expect(run.gold, `${times} times`).toBe(coin);
      expect(fired).toContainEqual(["hat_on_the_ground", coin]);
      expect(words).toContain(`${coin} coin in the hat.`);
    }
    // Without it the fight pays, and an offer of it says what that landing would have been worth.
    const { run } = won([], 25.5);
    expect(run.gold).toBeGreaterThan(0);
    expect(run.gold).toBeLessThan(P.hatPer * 25);
    const says = (of: typeof run) => fitOf(part("hat_on_the_ground"), heldBy(of), lineTuning(game))!.now;
    expect(says(run)).toMatchObject({ mark: "gold", shown: `+${P.hatWin + P.hatPer * 25}` });
    expect(says(at([], []).run)).toBeNull();
  });

  it("Unbending Plate: all the Block they left her is there at the start of her next turn", () => {
    const s = edit(game, at(["unbending_plate"], []), (es) => {
      es.enc.enemies.forEach((e) => (e.hp = 100));
      es.enc.player.block = 61;
    });
    const r = endTurn(game, s, "ride");
    const left = seen(r.events).find(([k]) => k === "unbending_plate")![1];
    expect(read(game, r.state).enc.player.block).toBe(left);
    const lost = lineView(s).closing.next;
    expect(left).toBeGreaterThan(0);
    expect(left).toBeLessThanOrEqual(61 - lost);
    expect(left).toBeGreaterThan((61 - lost) / 2);
  });

  it("Bolt Cutters: every stop of the next row is a way on, drawn as one", () => {
    const ways = (s: GameState): readonly string[] => legalActions(game, s).flatMap((l) => (l.action.t === "travel" ? [l.action.stop as string] : []));
    const [shut, open] = [onMap([]), onMap(["bolt_cutters"])];
    const row = rowOf(open.run.map!, 2).map((s) => s.id as string);
    expect(ways(shut).length).toBeLessThan(row.length);
    expect([...ways(open)].sort()).toEqual([...row].sort());
    const drawn = observe(game, open).run.map!.paths.filter(([a]) => a === open.run.map!.at).map(([, b]) => b as string);
    expect([...drawn].sort()).toEqual([...row].sort());
  });

  it("All-Nighter: a Rest is for fixing, two cards of it", () => {
    const [sleeps, wakes] = [onMap([], "rest"), onMap(["all_nighter"], "rest")];
    const keys = (s: GameState): readonly string[] => legalActions(game, s).map((l) => l.key);
    expect(keys(sleeps).some((k) => k.includes("rest"))).toBe(true);
    expect(keys(wakes).some((k) => k.includes("rest"))).toBe(false);
    let s = act(game, wakes, keys(wakes).find((k) => k.includes("study"))!).state;
    expect(s.screen).toMatchObject({ screen: "study", left: 2 });
    for (let i = 0; i < 2; i++) s = act(game, s, keys(s).find((k) => k.startsWith("upgrade"))!).state;
    expect(Object.values(s.run.deck).filter((c) => c.tier > 0)).toHaveLength(2);
    expect(legalActions(game, s).some((l) => l.action.t === "travel")).toBe(true);
    // The gods have nothing more for her this act, so fixing is all there is: finishing goes on, not back to the one choice.
    const alone: GameState = { ...wakes, run: { ...wakes.run, mech: { ...wakes.run.mech, debt: { ...debtRunInit(game, wakes.run), blessings: ["callus", "more"].map((id, i) => ({ id, god: "grind", act: 1, debt: i + 1 })), owed: [], letGo: [1, 2], nextId: 3 } as unknown as Json } } };
    expect(keys(alone)).toHaveLength(1);
    expect(legalActions(game, act(game, act(game, alone, keys(alone)[0]!).state, "finishStudy").state).some((l) => l.action.t === "travel")).toBe(true);
  });
});

describe("where the parts come from", () => {
  const shopOf = (n: number): readonly RelicId[] => {
    const s = fightOf(game, fight(RAIL), DECK, { seed: n });
    s.run.fenceVisits = 1;
    return rollFenceStock(game, s.run).relics.map((r) => r.relic);
  };
  const listed = (from: string): readonly string[] => PART_KEYS.filter((k) => PARTS[k].from === from).map(part);

  it("one of a shop's three is always the shop's own, and nothing it sells is another place's", () => {
    for (let n = 1; n <= 20; n++) {
      const sold = shopOf(n);
      expect(sold).toHaveLength(3);
      expect(sold.filter((r) => listed("shop").includes(r)), `seed ${n}`).toHaveLength(1);
      for (const r of sold) expect(PART_KEYS.filter((k) => { const from = PARTS[k].from; return typeof from === "object" && ("trick" in from || from.too !== true); }).map(part)).not.toContain(r);
    }
  });

  it("a hard foe and a boss always offer their own part, until she holds it", () => {
    for (const k of PART_KEYS) {
      const from = PARTS[k].from;
      if (typeof from !== "object" || "trick" in from) continue;
      const offered = (held: readonly PartKey[]): readonly string[] => {
        const s = fightOf(game, fight(from.fight), DECK, { parts: held, debt: owing, act: FIGHTS[from.fight]!.act });
        closeCase({ ...read(game, s), closed: true });
        const head = s.screen.screen === "reward" ? s.screen.queue[0] : undefined;
        return head === undefined || head.choice === "card" ? [] : head.options.map(String);
      };
      expect(offered([]), k).toContain(k);
      expect(offered([k]), k).not.toContain(k);
    }
  });

  it("a hard fight, a boss and a shop always offer one part that suits the deck she holds", () => {
    const hard = Object.values(PARTS).flatMap((p) => (typeof p.from === "object" && "fight" in p.from ? [p.from.fight] : []));
    expect(hard.length).toBeGreaterThan(5);
    for (const deck of [DECK, ["brace", "brace", "brace", "brace", "nose_grab", "nose_grab", "ollie", "ollie"]])
      for (let n = 1; n <= 12; n++) {
        const s = fightOf(game, fight(hard[n % hard.length]!), deck, { seed: n });
        s.run.fenceVisits = 1;
        expect(rollFenceStock(game, s.run).relics.map((r) => r.relic).some(lineSuits(game, s.run)), `shop, seed ${n}`).toBe(true);
        closeCase({ ...read(game, s), closed: true });
        const head = s.screen.screen === "reward" ? s.screen.queue[0] : undefined;
        expect(head?.choice, `seed ${n}`).toMatch(/^(elite|boss)Relic$/);
        expect(head!.options, `seed ${n}`).toHaveLength(3);
        expect((head!.options as readonly RelicId[]).some(lineSuits(game, s.run)), `seed ${n}`).toBe(true);
      }
  });

  // Regression (2026-12-24, somebody's whole evening): three rides under the Attendants for the bigger prize, and it was one part, take it or leave it.
  it("a part a place pays is a choice of as many, one of them for her deck; the one it has shown her all along is that one", () => {
    const given = (deck: readonly string[], n: number, pay: SpotPay): readonly RelicId[] => {
      const es = read(game, fightOf(game, fight("a2-bowl"), deck, { seed: n }));
      payOf(pay).gives!(es, lineOf(es)!);
      const got = es.enc.bonusRewards.at(-1);
      return got?.grant === "relicOf" ? got.relics : [];
    };
    for (const deck of [DECK, ["brace", "brace", "brace", "brace", "nose_grab", "nose_grab", "ollie", "ollie"]])
      for (let n = 1; n <= 12; n++) {
        const relics = given(deck, n, { pays: "part" });
        expect(new Set(relics).size, `seed ${n}`).toBe(game.content.economy.eliteRelicOffer);
        expect(relics.some(lineSuits(game, fightOf(game, fight("a2-bowl"), deck, { seed: n }).run)), `seed ${n}`).toBe(true);
      }
    expect(given(DECK, 1, { pays: "part", part: "velvet_rope" })).toEqual([part("velvet_rope")]);
  });

  // Regression (2026-12-22): All-Nighter "suited" every deck with a card still to fix, so nine runs in ten were offered it.
  it("a part that only throws cards away or fixes them never stands as the one that suits", () => {
    for (const deck of [DECK, ["brace", "brace", "ollie", "ollie"]]) {
      const { run } = fightOf(game, fight(RAIL), deck);
      expect((["all_nighter", "dumpster_key", "wood_chipper"] as const).filter((k) => lineSuits(game, run)(part(k)))).toEqual([]);
    }
  });

  it("a part that only does something beside something else is not offered without it", () => {
    const run = (deck: readonly string[], debt?: FightOpts["debt"]): RunState => fightOf(game, fight(RAIL), deck, debt === undefined ? {} : { debt }).run;
    const [bare, all] = [run(DECK), run([...DECK, "hangtime", "backspin"], owing)];
    for (const k of ["pro_model", "cracked_deck", "gods_wheels"] as const) {
      expect(lineOffersRelic(game, bare, part(k)), k).toBe(false);
      expect(lineOffersRelic(game, all, part(k)), k).toBe(true);
    }
  });

  it("the parts a run starts from are the run list's", () => {
    for (const r of RUN_PARTS) expect(PARTS[r as unknown as PartKey].from).toBe("run");
    expect(game.content.cases[fight("a1-example") as CaseId]?.tier).toBe("elite");
  });
});
