// The house the Company Town throws at half its health: when it goes, what it costs, who can hit it and when, what it does
// to the train that runs into it, and that the fight is won only with both gone. A Town of the test's own, 100 health that
// shells for 5 and throws 20, for the edges; the game's Town for its numbers and its words. What the page says of each turn
// is held to what the turn does (`endsAsSaid`, `playsAsSaid`).

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../../packages/core/src/index.ts";
import { legalAction } from "../../../../packages/core/src/index.ts";
import { game as PACK } from "../../content/index.ts";
import { hit, move, word } from "../../content/foes/rows.ts";
import type { CardKey } from "../../content/keys.ts";
import { foeDataOf } from "../../mechanics/train/data.ts";
import { turnAhead } from "../../mechanics/train/forecast.ts";
import { foeTraitsSay } from "../../mechanics/train/foe-words/table.ts";
import { TRAIN_TUNING } from "../../mechanics/train/tuning.ts";
import type { Act } from "../../mechanics/types.ts";
import { endsAsSaid, encOf, flat, playsAsSaid } from "../helpers/ahead.ts";
import { fightWith, gameWith, seen } from "../helpers/own-cards.ts";
import type { Stands, Stood } from "../helpers/own-cards.ts";
import { gameOfFoes } from "../helpers/own-foes.ts";
import { opened } from "../helpers/pack.ts";
import { edit, endTurn, play, trainIn } from "../helpers/train-fixture.ts";

const [TOWN, HOUSE, MODEL] = ["The Company Town", "Company House", "Model T-Bone"];
const strike = (n: number): Act => ({ do: "hit", n });
/** Headbutt hits one foe for 30, Buckshot every foe for 30, the Steam Hammer one for 200; the Rivet Gun coupled hits for 10. */
const game: Game = gameWith(
  {
    headbutt: { cost: 0, played: [strike(30)] },
    buckshot: { cost: 0, played: [{ do: "hit", n: 30, to: "all" }] },
    steam_hammer: { cost: 0, played: [strike(200)] },
    rivet_gun: { cost: 0, coupled: [strike(10)] },
    brace: { cost: 0, played: [{ do: "block", n: 8 }], coupled: [] },
  },
  {},
  gameOfFoes(
    {
      company_town: { name: TOWN, role: "boss", hp: 100, data: { at: "alongside", role: "town", town: { model: "town_model", hp: 10, step: 2, shell: 5 }, mends: true, throws: { foe: "company_house", hp: 20 } }, cycle: [move("Production Line", null, [word("town", 5)])] },
      town_model: { name: MODEL, role: "regular", hp: 10, data: { at: "ahead", role: "model", inWay: true }, cycle: [move("Stamp", "club", [hit(1)])] },
      company_house: { name: HOUSE, role: "regular", hp: 20, data: { at: "ahead", role: "house", inWay: true }, cycle: [move("House Call", null, [word("crash")])] },
    },
    ["company_town"],
  ),
);

/** A fight against the test's Town, at this health. */
const against = (o: Omit<Stands, "foes">, hp = 100): Stood => {
  const f = fightWith(game, { ...o, foes: "second" });
  return { ...f, s: edit(f.s, (es) => void (es.enc.enemies[0]!.hp = hp), game) };
};
/** The foes standing, each with its health. */
const board = (s: GameState): (readonly [string, number])[] => encOf(s)!.enemies.filter((e) => e.hp > 0).map((e) => [game.content.enemies[e.enemy]!.name, e.hp]);
const uid = (s: GameState, name: string): number => encOf(s)!.enemies.find((e) => e.hp > 0 && game.content.enemies[e.enemy]!.name === name)!.uid as number;
const allowed = (s: GameState, key: string): boolean => legalAction(game, s, key) !== null;
const ends = (s: GameState): GameState => endsAsSaid(game, s).state;
const over = (s: GameState): boolean => encOf(s) === null;
/** The Town at 45 and its house up, thrown by a card: 95 less 30, and 20 for the house. */
const thrown = (hand: readonly CardKey[] = [], o: Omit<Stands, "foes" | "hand"> = {}): Stood => {
  const f = against({ ...o, hand: ["headbutt", ...hand] }, 75);
  return { ...f, s: play(f.s, f.hand[0]!, 1, game).state, hand: f.hand.slice(1) };
};

describe("the Company Town throws its front house at half its health", () => {
  it("the hit that takes it to half or under counts in full, and the house's health comes off the Town's own", () => {
    const { s, hand } = against({ hand: ["headbutt", "headbutt"] }, 81);
    const over = playsAsSaid(game, s, `play:${hand[0]!}:e1`);
    expect(board(over)).toEqual([[TOWN, 51]]);
    expect(board(play(over, hand[1]!, 1, game).state)).toEqual([[TOWN, 1], [HOUSE, 20]]);
    // At half to the point, too.
    const at = against({ hand: ["headbutt"] }, 80);
    expect(board(playsAsSaid(game, at.s, `play:${at.hand[0]!}:e1`))).toEqual([[TOWN, 30], [HOUSE, 20]]);
  });

  it("the rest of the pass goes on into the Town", () => {
    const { s } = against({ hand: [], cars: ["rivet_gun", "rivet_gun", "rivet_gun"] }, 65);
    // 65, 55, 45 and 20 of it for the house, 15; the two its shell leaves fell it in the pass that opens the next turn.
    const { state } = endsAsSaid(game, s, ":hb");
    const cars = flat(endTurn(s, ":hb", game).events).flatMap((e) => (e.e === "hp" && e.unit.unit === "enemy" ? [e.after] : []));
    expect(cars.slice(0, 4)).toEqual([55, 45, 25, 15]);
    expect(board(state)).toEqual([[HOUSE, 20]]);
  });

  it("throws one house a fight, however often it is hit under half", () => {
    const { s, hand } = thrown(["headbutt"]);
    const hurt = edit(s, (es) => void (es.enc.enemies[0]!.hp = 40), game);
    expect(board(play(hurt, hand[0]!, 1, game).state)).toEqual([[TOWN, 10], [HOUSE, 20]]);
  });

  it("a carriage that burns up can set it off", () => {
    const f = against({ hand: [], cars: ["brace"] }, 51);
    const s = edit(f.s, (_es, t) => void (t.alight = { [String(f.cars[0]!)]: 1 }), game);
    const after = ends(s);
    expect(TRAIN_TUNING.burnUp).toBeGreaterThan(0);
    expect(board(after)).toEqual([[TOWN, 51 - TRAIN_TUNING.burnUp - 20], [HOUSE, 20]]);
  });

  it("throws it instead of building, where paying for a model would take it to half", () => {
    const { s } = against({ hand: [] }, 60);
    const after = ends(s);
    expect(board(after)).toEqual([[TOWN, 40], [HOUSE, 20]]);
    // It came in as the foes moved: it comes down once the next turn's pass has run, and is run into as that turn ends.
    expect(trainIn(after, game).thrown).toMatchObject({ down: true });
    expect(board(ends(after))).toEqual([[TOWN, 40]]);
    // One over, and it builds.
    expect(board(ends(against({ hand: [] }, 61).s))).toEqual([[TOWN, 51], [MODEL, 10]]);
  });

  it("builds no model in a turn the house is up or stands, and goes on shelling, and builds again in the next", () => {
    const up = thrown().s;
    const stands = ends(up);
    expect(board(stands)).toEqual([[TOWN, 25], [HOUSE, 20]]);
    expect(stands.run.hp).toBe(up.run.hp - 10);
    const gone = ends(stands);
    // Both shells, and the 20 of the house.
    expect(gone.run.hp).toBe(stands.run.hp - 30);
    expect(board(gone)).toEqual([[TOWN, 25]]);
    expect(board(ends(gone))).toEqual([[TOWN, 15], [MODEL, 10]]);
  });

  it("mends its models, never the house", () => {
    // It moves before the train runs into the house: mended, the house would have 20 again.
    const stands = ends(thrown().s);
    const hurt = edit(stands, (es) => void (es.enc.enemies.find((e) => e.uid === uid(stands, HOUSE))!.hp = 7), game);
    const lost = flat(endTurn(hurt, "", game).events).flatMap((e) => (e.e === "mech" && e.ev === "crash" ? [e.n] : []));
    expect(lost).toEqual([7]);
  });
});

describe("nothing reaches the house before it is down", () => {
  it("no card is aimed at it, the sight does not go to it, and a hit on every foe misses it", () => {
    const { s, hand } = thrown(["headbutt", "buckshot"], { cars: ["rivet_gun"] });
    const house = uid(s, HOUSE);
    expect(allowed(s, `play:${hand[0]!}:e1`)).toBe(true);
    expect(allowed(s, `play:${hand[0]!}:e${house}`)).toBe(false);
    expect(allowed(s, `mech:train:aim:${house}`)).toBe(false);
    const hurt = edit(s, (es) => void (es.enc.enemies[0]!.hp = 45), game);
    expect(board(play(hurt, hand[1]!, null, game).state)).toEqual([[TOWN, 15], [HOUSE, 20]]);
  });

  it("the carriages hit the Town past it, and a carriage that burns up burns only the Town", () => {
    const f = thrown([], { cars: ["rivet_gun"] });
    const s = edit(f.s, (es, t) => { es.enc.enemies[0]!.hp = 45; t.alight = { [String(f.cars[0]!)]: 1 }; }, game);
    // The burn-up, then no pass is left to run; the house is down after it, whole.
    expect(board(ends(s))).toEqual([[TOWN, 45 - TRAIN_TUNING.burnUp], [HOUSE, 20]]);
  });

  // The design's own case: Wide open sets the whole train alight, and it is the NEXT turn's end that burns it up, so a house
  // that was down as the turn began would fall to the pass that opens it before its player had done a thing.
  it("a train alight from Wide open does not fell it before the player's turn: the pass that opens it goes by, then it comes down", () => {
    const cars: CardKey[] = Array.from({ length: 5 }, () => "rivet_gun");
    const { s } = against({ hand: [], cars, energy: 9 }, 300);
    const big = edit(s, (es) => { es.enc.enemies[0]!.maxHp = 500; es.enc.enemies[0]!.hp = 290; }, game);
    const { state, said } = endsAsSaid(game, big, ":wo");
    expect(said.arrives.map((a) => [a.key, a.came, a.hp])).toEqual([["company_house", 20, 20]]);
    expect(Object.keys(trainIn(state, game).alight).length).toBeGreaterThan(0);
    expect(board(state).find(([n]) => n === HOUSE)).toEqual([HOUSE, 20]);
    expect(trainIn(state, game).thrown).toMatchObject({ down: true });
  });

  it("then it stands in the way with the sight on it, and cards and carriages hit it as they hit any foe", () => {
    // The Town shells the back carriage off each turn: the Braces stand there for it.
    const f = thrown([], { cars: ["rivet_gun", "brace", "brace"], draw: ["headbutt", "buckshot", "headbutt", "headbutt", "headbutt"] });
    const s = ends(edit(f.s, (es) => void (es.enc.enemies[0]!.hp = 48), game));
    expect(board(s)).toEqual([[TOWN, 38], [HOUSE, 20]]);
    const house = uid(s, HOUSE);
    expect(trainIn(s, game).aim).toBe(house);
    expect(seen(game, s).enemies.find((e) => e.uid === house)!.intent!.parts).toMatchObject([{ part: "hit", perHit: 20, hits: 1 }]);
    // The Town stands behind it: the sight does not go past, a card does.
    expect(allowed(s, "mech:train:aim:1")).toBe(false);
    // A Highball: 10 on the house, and as the turn ends the train runs into the 10 left. The Town's other shell is the carriage's.
    const { said, state } = endsAsSaid(game, s, ":hb");
    expect(said.foes[String(house)]).toMatchObject({ n: 0 });
    expect(state.run.hp).toBe(s.run.hp - 5 - 10);
  });
});

describe("the train runs into the house as the turn ends", () => {
  it("for the health it has left, Block first, and then it is gone", () => {
    const s = ends(thrown().s);
    const block = edit(s, (es) => void (es.enc.player.block = 12), game);
    const whole = ends(s);
    expect(s.run.hp - whole.run.hp).toBe(30);
    // 5, 5 and 20 less the 12 of Block.
    expect(s.run.hp - ends(block).run.hp).toBe(18);
    expect(board(whole).some(([n]) => n === HOUSE)).toBe(false);
  });

  it("not at all, where it was shot to bits first", () => {
    const f = thrown([], { draw: ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"] });
    const s = ends(f.s);
    const card = encOf(s)!.piles.hand[0]!.uid;
    const shot = playsAsSaid(game, s, `play:${card}:e${uid(s, HOUSE)}`);
    expect(board(shot)).toEqual([[TOWN, 25]]);
    expect(s.run.hp - ends(shot).run.hp).toBe(10);
  });
});

describe("the fight is won only with the Town and its house both gone", () => {
  // The design's first required case: a train that goes from over half to nothing in one hit still has to do with the house.
  it("a hit that fells the Town from over half its health throws the house all the same, and the fight goes on", () => {
    const { s, hand } = against({ hand: ["steam_hammer"] });
    const after = playsAsSaid(game, s, `play:${hand[0]!}:e1`);
    expect(board(after)).toEqual([[HOUSE, 20]]);
    const landed = ends(after);
    expect(board(landed)).toEqual([[HOUSE, 20]]);
    const { said, state } = endsAsSaid(game, landed);
    // It hits her for 20 and is gone, and so the fight is won.
    expect([said.won, said.daisy.n, over(state)]).toEqual([true, landed.run.hp - 20, true]);
  });

  it("a hit that leaves it less than the house costs fells it, and the house comes at its full health", () => {
    const { s, hand } = against({ hand: ["headbutt"] }, 45);
    expect(board(playsAsSaid(game, s, `play:${hand[0]!}:e1`))).toEqual([[HOUSE, 20]]);
  });

  it("the page of a turn that fells the Town shows the house to come, and never a fight won", () => {
    // 45 of 80: 35, and 20 of it for the house, 15, 5, and it falls to the third.
    const { s } = against({ hand: [], cars: ["rivet_gun", "rivet_gun", "rivet_gun"] }, 45);
    const said = turnAhead(game, edit(s, (es) => void (es.enc.enemies[0]!.maxHp = 80), game), ":hb")!;
    expect(said.foes["1"]!.falls).not.toBeNull();
    expect([said.won, said.arrives.map((a) => [a.key, a.came, a.hp])]).toEqual([false, [["company_house", 20, 20]]]);
    expect(seen(game, s).ifCleared).toMatchObject({ then: "next", comes: [{ enemy: expect.stringContaining("company_house") }] });
  });

  it("the house shot before the Town is, the Town's fall wins; the Town felled first, the house's does", () => {
    const deck: CardKey[] = ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"];
    const s = ends(thrown([], { draw: deck }).s);
    const [a, b] = encOf(s)!.piles.hand.map((h) => h.uid as number);
    const [town, house] = [uid(s, TOWN), uid(s, HOUSE)];
    for (const [first, second] of [[house, town], [town, house]] as const) {
      const one = playsAsSaid(game, s, `play:${a}:e${first}`);
      expect(over(one)).toBe(false);
      expect(over(play(one, b!, second, game).state)).toBe(true);
    }
  });

  it("the models leave with the Town, and the house comes down alone", () => {
    const built = ends(against({ hand: [], draw: ["steam_hammer", "steam_hammer", "steam_hammer", "steam_hammer", "steam_hammer"] }).s);
    expect(board(built).map(([n]) => n)).toEqual([TOWN, MODEL]);
    const after = playsAsSaid(game, built, `play:${encOf(built)!.piles.hand[0]!.uid}:e1`);
    expect(board(after)).toEqual([[HOUSE, 20]]);
  });
});

describe("room for the house on the line", () => {
  /** Two models built and the Town at 81, a Headbutt from throwing. */
  const crowded = (hand: CardKey): GameState => {
    const two = ends(ends(against({ hand: [], draw: Array.from({ length: 10 }, () => hand) }).s));
    return edit(two, (es) => void (es.enc.enemies[0]!.hp = 80), game);
  };

  it("with a model on both places, the front one drives off", () => {
    const s = crowded("headbutt");
    expect(board(s)).toEqual([[TOWN, 80], [MODEL, 10], [MODEL, 12]]);
    const after = playsAsSaid(game, s, `play:${encOf(s)!.piles.hand[0]!.uid}:e1`);
    expect(board(after)).toEqual([[TOWN, 30], [MODEL, 12], [HOUSE, 20]]);
  });

  it("with one of them felled by the same card, the other stays", () => {
    const s = crowded("buckshot");
    // 30 on each: both models fall, and none had to leave.
    const events = flat(play(s, encOf(s)!.piles.hand[0]!.uid as number, null, game).events);
    expect(events.some((e) => e.e === "mech" && e.ev === "makeWay")).toBe(false);
    const tough = edit(s, (es) => void (es.enc.enemies[2]!.hp = 90), game);
    expect(board(play(tough, encOf(s)!.piles.hand[0]!.uid as number, null, game).state)).toEqual([[TOWN, 30], [MODEL, 60], [HOUSE, 20]]);
  });
});

describe("the game's own Town", () => {
  it("pays 50 on Hard and 44 on Regular for its house, whose numbers are the page's words", () => {
    for (const [difficulty, half, house] of [["hard", 280, 50], ["regular", 245, 44]] as const) {
      const s = opened("a2_town", difficulty);
      expect(encOf(s)!.enemies[0]!.hp).toBe(2 * half);
      const near = edit(s, (es) => void (es.enc.enemies[0]!.hp = half + 1), PACK);
      const card = encOf(near)!.piles.hand.find((h) => near.run.deck[h.uid]!.card.endsWith("headbutt"))!.uid as number;
      const after = play(near, card, encOf(near)!.enemies[0]!.uid as number, PACK).state;
      const [town, came] = encOf(after)!.enemies;
      expect([came!.enemy, came!.hp, town!.hp]).toMatchObject([expect.stringContaining("company_house"), house, half + 1 - 6 - house]);
      // The sentence under its mark at half.
      expect(foeTraitsSay(foeDataOf(PACK, "company_town" as never, difficulty)!, () => "").join(" ")).toContain(`At half its health it throws one of its houses in front of your train, with ${house} of its own health in it. When your next turn ends you run into it, and it hits you for the health it has left.`);
    }
  });
});
