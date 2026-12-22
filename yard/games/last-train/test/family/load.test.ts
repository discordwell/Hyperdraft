// What a train carries and what becomes of it (mechanics/train/family/load.ts): Heat made and spent, Cinders burned, cows,
// fires, and the carriages that are destroyed. Each word stands on a card of the test's own, with the sides GROW gives a
// card that says it, and each turn ended and card played is held to what the page said of it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { Act } from "../../mechanics/types.ts";
import { faceWords } from "../../mechanics/train/face.ts";
import type { TrainView } from "../../mechanics/train/view.ts";
import { carWords, fittingWords } from "../../mechanics/train/words.ts";
import { endsAsSaid, playsAsSaid } from "../helpers/ahead.ts";
import type { Stood } from "../helpers/own-cards.ts";
import { fightWith, gameWith, seen } from "../helpers/own-cards.ts";
import { edit, endTurn, flat, play, read, trainIn } from "../helpers/train-fixture.ts";

type G = ReturnType<typeof gameWith>;
const playedSays = (...acts: Act[]): string => faceWords(acts, "played");
const coupledSays = (...acts: Act[]): string => faceWords(acts, "coupled");
const foeHp = (game: G, s: GameState): number => read(s, game).enc.enemies[0]!.hp;
const blockIn = (game: G, s: GameState): number => read(s, game).enc.player.block;
/** What the turn's end and the pass after it took of the first foe. */
const dealt = (game: G, s: GameState, payload = ""): number => foeHp(game, s) - foeHp(game, endsAsSaid(game, s, payload).state);
/** The carriages as the player reads them, from the front. */
const chips = (game: G, s: GameState): readonly string[] => (seen(game, s).mech!["train"] as unknown as TrainView).flatcars.map((f) => f.chip);
/** The fight with cows aboard these carriages (by number) and in the cab. */
const herd = (game: G, { s }: Stood, aboard: Readonly<Record<number, number>>, cab = 0): GameState =>
  edit(s, (_es, t) => {
    t.cows = Object.fromEntries(Object.entries(aboard).map(([f, n]) => [String(t.cars[f]), n]));
    t.cab = cab;
  }, game);
/** The cows aboard each carriage, from the front, and in the cab. */
const cowsIn = (game: G, s: GameState): readonly [readonly number[], number] => {
  const t = trainIn(s, game);
  return [Object.values(t.cars).map((uid) => t.cows[String(uid)] ?? 0), t.cab];
};
const heated = (game: G, s: GameState, heat: number): GameState => edit(s, (_es, t) => void (t.heat = heat), game);
/** These carriages (by number) alight, with so many turns' ends left. */
const lit = (game: G, s: GameState, fires: Readonly<Record<number, number>>): GameState => edit(s, (_es, t) => void (t.alight = Object.fromEntries(Object.entries(fires).map(([f, n]) => [String(t.cars[f]), n]))), game);
const evs = (r: ReturnType<typeof endTurn>, ev: string) => flat(r.events).flatMap((e) => (e.e === "mech" && e.by === "train" && e.ev === ev ? [[e.about?.block === undefined ? null : e.about.block + 1, e.n]] : []));

const nothing: readonly Act[] = [];

// ---- the herd ------------------------------------------------------------------------------------------------------

describe("Round Up: every cow climbs aboard one carriage", () => {
  const up: Act[] = [{ do: "gather", who: "front" }, { do: "activate", who: "front" }];
  const game = gameWith({
    double_shift: { cost: 0, played: up, coupled: [{ do: "gather", who: "self" }, { do: "hit", n: 3 }] },
    brace: { coupled: [{ do: "block", n: 2 }] },
    hot_box: { coupled: [{ do: "on", hears: "cowAboard", who: "others", then: [{ do: "block", n: 2 }] }] },
  });

  it("played, those of every carriage and the cab climb aboard the front one, which then activates with all of them", () => {
    const f = fightWith(game, { hand: ["double_shift"], cars: ["brace", "brace"] });
    const s = playsAsSaid(game, herd(game, f, { 1: 1, 2: 3 }, 2), `play:${f.hand[0]!}`);
    expect([cowsIn(game, s), blockIn(game, s)]).toEqual([[[6, 0], 0], 8]);
  });

  it("each cow that climbs is heard once, and those that stood there already are not", () => {
    const f = fightWith(game, { hand: ["double_shift"], cars: ["brace", "hot_box"] });
    const s = playsAsSaid(game, herd(game, f, { 1: 2, 2: 1 }, 2), `play:${f.hand[0]!}`);
    // Three climbed: 2 Block for each, and the front carriage's 2 and 5 cows.
    expect(blockIn(game, s)).toBe(3 * 2 + 2 + 5);
  });

  it("coupled, they climb aboard it before it deals its damage; laid, as it couples", () => {
    const f = fightWith(game, { hand: ["double_shift"], cars: ["brace", "double_shift"] });
    expect(dealt(game, herd(game, f, { 1: 2 }, 1))).toBe(3 + 3);
    const alone = fightWith(game, { hand: ["double_shift"], cars: ["brace"] });
    // As the turn ends, and in the next pass.
    expect(dealt(game, herd(game, alone, { 1: 2 }), `${alone.hand[0]!}@2`)).toBe(2 * (3 + 2));
  });

  it("with no carriage coupled they all wait in the cab", () => {
    const f = fightWith(game, { hand: ["double_shift"] });
    expect(cowsIn(game, playsAsSaid(game, herd(game, f, {}, 3), `play:${f.hand[0]!}`))).toEqual([[], 3]);
  });

  it("says so, and where it stands names the carriage", () => {
    expect(coupledSays({ do: "gather", who: "self" }, { do: "hit", n: 3 })).toBe("Every cow climbs aboard this carriage. Deal 3 damage.");
    expect(playedSays({ do: "gather", who: "front" })).toBe("Every cow climbs aboard your front carriage.");
  });
});

describe("Stampede: damage for each cow aboard your train", () => {
  const all = (n: number): Act => ({ do: "hit", n, per: "cows", to: "all" });
  const game = gameWith({ spark_shower: { cost: 0, played: [all(5), { do: "gather", who: "cab" }], coupled: [all(1)] }, brace: { coupled: [{ do: "block", n: 2 }] } }, { ash_pan: [{ do: "while", what: "cowsCount", n: 3 }] });

  it("played, it counts those on every carriage and none in the cab, and then they go back to the cab", () => {
    const f = fightWith(game, { hand: ["spark_shower"], cars: ["brace", "brace"], foes: "pair" });
    const before = herd(game, f, { 1: 1, 2: 2 }, 4);
    const s = playsAsSaid(game, before, `play:${f.hand[0]!}`);
    expect(read(before, game).enc.enemies.map((e, i) => e.hp - (read(s, game).enc.enemies[i]?.hp ?? 0))).toEqual([15, 15]);
    expect(cowsIn(game, s)).toEqual([[0, 0], 7]);
  });

  it("coupled, a cow aboard this carriage makes each of them deal 1 more, as it does any damage it prints", () => {
    const f = fightWith(game, { hand: [], cars: ["spark_shower", "brace"] });
    expect(dealt(game, herd(game, f, { 2: 3 }))).toBe(3);
    expect(dealt(game, herd(game, f, { 1: 1, 2: 2 }))).toBe((1 + 1) * 3);
  });

  it("with Herd Bull a cow counts three times: as many cows, and three times the Block each adds", () => {
    const f = fightWith(game, { hand: ["spark_shower"], cars: ["brace"], fittings: ["ash_pan"] });
    const s = herd(game, f, { 1: 2 });
    expect(chips(game, s)[0]).toBe("Gain 8 Block.");
    expect(blockIn(game, endsAsSaid(game, s).state)).toBe(2 + 3 * 2);
    expect(foeHp(game, s) - foeHp(game, playsAsSaid(game, s, `play:${f.hand[0]!}`))).toBe(5 * 3 * 2);
  });

  it("says so", () => {
    expect(playedSays(all(5), { do: "gather", who: "cab" })).toBe("Deal 5 damage to every foe for each cow aboard your train. The cows go back to the cab.");
    expect(fittingWords([{ do: "while", what: "cowsCount", n: 3 }])).toBe("Every cow counts three times.");
  });
});

describe("Stock Pen and Hay Wagon: carriages with a cow aboard, and cows that climb aboard", () => {
  const game = gameWith({
    brace: { coupled: nothing },
    armour_plate: { coupled: [{ do: "block", n: 2, per: "cowCars" }] },
    hot_box: { coupled: [{ do: "on", hears: "cowAboard", who: "others", then: [{ do: "block", n: 2 }] }] },
    cut_loose: { cost: 0, played: [{ do: "cows", who: { first: 2 }, n: 1 }] },
    stokers_pride: { cost: 0, played: [{ do: "destroy", who: "front" }] },
  });

  it("Stock Pen gains its Block for each carriage with one, itself among them, however many are aboard", () => {
    const f = fightWith(game, { hand: [], cars: ["brace", "armour_plate", "brace"] });
    expect(blockIn(game, endsAsSaid(game, herd(game, f, { 1: 3 })).state)).toBe(2);
    // Its own cow adds 1 to the 2 it prints.
    expect(blockIn(game, endsAsSaid(game, herd(game, f, { 1: 3, 2: 1 })).state)).toBe(3 * 2);
  });

  it("Hay Wagon hears each cow that climbs aboard another carriage and none aboard its own, nor one into the cab", () => {
    const f = fightWith(game, { hand: ["cut_loose"], cars: ["brace", "hot_box"] });
    expect(blockIn(game, playsAsSaid(game, f.s, `play:${f.hand[0]!}`))).toBe(2);
    const alone = fightWith(game, { hand: ["cut_loose"] });
    expect(blockIn(game, playsAsSaid(game, alone.s, `play:${alone.hand[0]!}`))).toBe(0);
  });

  it("Hay Wagon hears those of a destroyed carriage climb onto the next, but not onto itself", () => {
    const f = fightWith(game, { hand: ["stokers_pride"], cars: ["brace", "brace", "hot_box"] });
    expect(blockIn(game, playsAsSaid(game, herd(game, f, { 1: 3 }), `play:${f.hand[0]!}`))).toBe(3 * 2);
    const near = fightWith(game, { hand: ["stokers_pride"], cars: ["brace", "hot_box"] });
    expect(blockIn(game, playsAsSaid(game, herd(game, near, { 1: 3 }), `play:${near.hand[0]!}`))).toBe(0);
  });

  it("two of them each hear it", () => {
    const f = fightWith(game, { hand: ["cut_loose"], cars: ["brace", "hot_box", "hot_box"] });
    // The front one's cow is heard by both, the second's by the third.
    expect(blockIn(game, playsAsSaid(game, f.s, `play:${f.hand[0]!}`))).toBe(3 * 2);
  });

  it("say so", () => {
    expect(coupledSays({ do: "block", n: 2, per: "cowCars" })).toBe("Gain 2 Block for each carriage with a cow aboard.");
    expect(coupledSays({ do: "on", hears: "cowAboard", who: "others", then: [{ do: "block", n: 2 }] })).toBe("Whenever a cow climbs aboard another carriage, gain 2 Block.");
    expect(playedSays({ do: "cows", who: { first: 2 }, n: 1 })).toBe("Put a cow aboard each of your front two carriages.");
  });
});

describe("Herd Instinct: every cow counts as aboard every carriage", () => {
  const shared: Act = { do: "while", what: "sharedHerd" };
  const game = gameWith({
    brace: { coupled: [{ do: "block", n: 2 }] },
    armour_plate: { coupled: [{ do: "block", n: 2, per: "cowCars" }] },
    stokers_pride: { cost: 0, played: [{ do: "cows", who: "front", n: 2 }, { do: "while", what: "sharedHerd", till: "turnEnd" }], coupled: [shared] },
    open_her_up: { cost: 0, played: [{ do: "highball" }] },
  });

  it("coupled, every carriage's numbers count every cow, and each says so where it stands", () => {
    const f = fightWith(game, { hand: [], cars: ["brace", "stokers_pride", "brace"] });
    const s = herd(game, f, { 1: 1, 3: 2 });
    expect(chips(game, s).slice(0, 3)).toEqual(["Gain 5 Block.", "Every cow counts as aboard every carriage.", "Gain 5 Block."]);
    expect(blockIn(game, endsAsSaid(game, s).state)).toBe(5 + 5);
    // The cows stand where they stood.
    expect(cowsIn(game, s)).toEqual([[1, 0, 2], 0]);
  });

  it("every carriage counts as one with a cow aboard, once there is a cow", () => {
    const f = fightWith(game, { hand: [], cars: ["armour_plate", "stokers_pride", "stokers_pride"] });
    expect(blockIn(game, endsAsSaid(game, herd(game, f, { 3: 1 })).state)).toBe((2 + 1) * 3);
    expect(blockIn(game, endsAsSaid(game, herd(game, f, {})).state)).toBe(0);
  });

  it("played, it lasts this turn, a Highball's pass in it, and not the next turn's pass", () => {
    const f = fightWith(game, { hand: ["stokers_pride", "open_her_up"], cars: ["brace", "brace"] });
    const on = playsAsSaid(game, f.s, `play:${f.hand[0]!}`);
    const passed = playsAsSaid(game, on, `play:${f.hand[1]!}`);
    expect(blockIn(game, passed)).toBe(4 + 4);
    expect(blockIn(game, endsAsSaid(game, on).state)).toBe(4 + 2);
  });

  it("says so", () => {
    expect(playedSays({ do: "cows", who: "front", n: 2 }, { do: "while", what: "sharedHerd", till: "turnEnd" })).toBe("Put 2 cows aboard your front carriage. This turn, every cow counts as aboard every carriage.");
  });
});

describe("Calving Season: cows for the cows aboard", () => {
  const ahead: Act = { do: "cows", who: "ahead", n: 1, per: "cowsThere", every: 2, least: 1 };
  const each: Act = { do: "cows", who: "cowed", n: 1, per: "cowsThere" };
  const game = gameWith(
    { brace: { coupled: nothing }, stokers_pride: { cost: 0, played: [each], coupled: [ahead] }, hot_box: { coupled: [{ do: "on", hears: "cowAboard", who: "others", first: 1, then: [{ do: "cows", who: "rear", n: 1 }] }] } },
    { ash_pan: [{ do: "while", what: "cowsCount", n: 3 }, { do: "while", what: "sharedHerd" }] },
  );

  it("played, each carriage gains as many as it has, and one with none gains none", () => {
    const f = fightWith(game, { hand: ["stokers_pride"], cars: ["brace", "brace", "brace"] });
    expect(cowsIn(game, playsAsSaid(game, herd(game, f, { 1: 2, 3: 3 }, 1), `play:${f.hand[0]!}`))).toEqual([[4, 0, 6], 1]);
    expect(cowsIn(game, playsAsSaid(game, herd(game, f, {}, 1), `play:${f.hand[0]!}`))).toEqual([[0, 0, 0], 1]);
  });

  it("each counts its own as the card is played, whatever climbs aboard as the first of them gains", () => {
    const f = fightWith(game, { hand: ["stokers_pride"], cars: ["brace", "hot_box", "brace"] });
    // The first cow aboard the front carriage puts one more aboard the back one, which still gains only the 1 it had.
    expect(cowsIn(game, playsAsSaid(game, herd(game, f, { 1: 1, 3: 1 }), `play:${f.hand[0]!}`))).toEqual([[2, 0, 3], 0]);
  });

  it("coupled, the carriage ahead gains one for every two it has and never less than one, and with none ahead it waits in the cab", () => {
    const f = fightWith(game, { hand: [], cars: ["brace", "stokers_pride"] });
    expect([0, 1, 3, 4].map((n) => cowsIn(game, endsAsSaid(game, herd(game, f, { 1: n })).state)[0][0]! - n)).toEqual([1, 1, 1, 2]);
    const front = fightWith(game, { hand: [], cars: ["stokers_pride"] });
    expect(cowsIn(game, endsAsSaid(game, front.s).state)).toEqual([[0], 1]);
  });

  it("counts them by the head, where they stand, however much each counts for", () => {
    const f = fightWith(game, { hand: ["stokers_pride"], cars: ["brace", "brace"], fittings: ["ash_pan"] });
    expect(cowsIn(game, playsAsSaid(game, herd(game, f, { 1: 2 }), `play:${f.hand[0]!}`))).toEqual([[4, 0], 0]);
  });

  it("says so, and where it stands names the carriage or the cab", () => {
    expect(playedSays(each)).toBe("Each carriage gains a cow for every cow aboard it.");
    expect(coupledSays(ahead)).toBe("The carriage ahead gains a cow for every two cows aboard it, and at least one.");
    const f = fightWith(game, { hand: [], cars: ["stokers_pride", "stokers_pride"] });
    expect(chips(game, f.s).slice(0, 2)).toEqual(["Put a cow in the cab.", "Carriage 1 gains a cow for every two cows aboard it, and at least one."]);
  });
});

// ---- fires ---------------------------------------------------------------------------------------------------------

describe("Fire Drill: fires put out, or longer lived", () => {
  const drill: Act[] = [{ do: "block", n: 8 }, { do: "putOut" }];
  const game = gameWith({
    brace: { coupled: [{ do: "block", n: 2 }] },
    ash_blanket: { cost: 0, played: drill, coupled: [{ do: "while", what: "burnLate", n: 1 }] },
    hot_box: { coupled: [{ do: "block", n: 1 }, { do: "putOut" }] },
    kerosene: { cost: 0, played: [{ do: "light", who: "front" }] },
  });

  it("played, every fire goes out, front to back, and nothing burns up", () => {
    const f = fightWith(game, { hand: ["ash_blanket"], cars: ["brace", "brace", "brace"] });
    const s = lit(game, f.s, { 1: 1, 3: 2 });
    expect(evs(play(s, f.hand[0]!, null, game), "out")).toEqual([[1, 0], [3, 0]]);
    const out = playsAsSaid(game, s, `play:${f.hand[0]!}`);
    expect([trainIn(out, game).alight, blockIn(game, out)]).toEqual([{}, 8]);
    expect(Object.keys(trainIn(endsAsSaid(game, out).state, game).cars)).toHaveLength(3);
  });

  it("a carriage that puts its own fire out in its turn does not activate again", () => {
    const f = fightWith(game, { hand: [], cars: ["hot_box", "brace"] });
    // Alight still, each would have activated twice.
    expect(blockIn(game, endsAsSaid(game, lit(game, f.s, { 1: 2, 2: 2 })).state)).toBe(1 + 2);
  });

  it("coupled, a carriage set alight lasts a turn longer, and says when it burns up", () => {
    const f = fightWith(game, { hand: ["kerosene"], cars: ["brace", "ash_blanket"] });
    let s = playsAsSaid(game, f.s, `play:${f.hand[0]!}`);
    expect(chips(game, s)[0]).toBe("Gain 2 Block. Alight: it activates twice each pass, and burns up two turns from now.");
    s = endsAsSaid(game, s).state;
    s = endsAsSaid(game, s).state;
    expect(chips(game, s)[0]).toBe("Gain 2 Block. Alight: it activates twice each pass, and burns up as this turn ends.");
    expect(Object.keys(trainIn(endsAsSaid(game, s).state, game).cars)).toEqual(["2"]);
  });

  it("two of them add up, one that burns up being too late for the rest", () => {
    const f = fightWith(game, { hand: ["kerosene"], cars: ["brace", "ash_blanket", "ash_blanket"] });
    expect(Object.values(trainIn(playsAsSaid(game, f.s, `play:${f.hand[0]!}`), game).alight)).toEqual([4]);
  });

  it("says so", () => {
    expect(playedSays(...drill)).toBe("Gain 8 Block. Put out every fire on your train.");
    expect([1, 2].map((n) => coupledSays({ do: "while", what: "burnLate", n }))).toEqual(["Alight carriages last a turn longer.", "Alight carriages last two turns longer."]);
  });
});

describe("Fireproof Paint and Fire Bucket: carriages that don't burn up", () => {
  const game = gameWith({ brace: { coupled: nothing } }, { ash_pan: [{ do: "while", what: "fireproof", who: "front" }], brass_bell: [{ do: "while", what: "spareFires", n: 2 }] });
  const cars = ["brace", "brace", "brace"] as const;

  it("the front carriage's fire goes out when its time is up, turn after turn, and the others burn up", () => {
    const f = fightWith(game, { hand: [], cars, fittings: ["ash_pan"] });
    const s = lit(game, f.s, { 1: 1, 2: 1 });
    expect(chips(game, s).slice(0, 2)).toEqual(["Nothing. Alight: it activates twice each pass, and its fire goes out as this turn ends.", "Nothing. Alight: it activates twice each pass, and burns up as this turn ends."]);
    const { said, state } = endsAsSaid(game, s);
    expect(said.fire?.gone.map((g) => g.flatcar)).toEqual([2]);
    expect([Object.keys(trainIn(state, game).cars), trainIn(state, game).alight]).toEqual([["1", "3"], {}]);
    expect(Object.keys(trainIn(endsAsSaid(game, lit(game, state, { 1: 1 })).state, game).cars)).toEqual(["1", "3"]);
  });

  it("the front one is whichever is at the front as the turn ends", () => {
    const f = fightWith(game, { hand: [], cars, fittings: ["ash_pan"] });
    const s = edit(lit(game, f.s, { 2: 1 }), (_es, t) => void delete t.cars["1"], game);
    expect(Object.keys(trainIn(endsAsSaid(game, s).state, game).cars)).toEqual(["2", "3"]);
  });

  it("the first two that would burn up each fight don't, counted front to back and over the turns", () => {
    const f = fightWith(game, { hand: [], cars, fittings: ["brass_bell"] });
    const spared = (s: GameState): boolean[] => chips(game, s).map((c) => c.includes("its fire goes out"));
    let s = lit(game, f.s, { 1: 2, 2: 1, 3: 2 });
    // The second burns first, so its is the first fire to go out, and the front one's the second.
    expect(spared(s)).toEqual([true, true, false]);
    s = endsAsSaid(game, s).state;
    expect([Object.keys(trainIn(s, game).cars), spared(s)]).toEqual([["1", "2", "3"], [true, false, false]]);
    expect(Object.keys(trainIn(endsAsSaid(game, s).state, game).cars)).toEqual(["1", "2"]);
  });

  it("say so", () => {
    expect(fittingWords([{ do: "while", what: "fireproof", who: "front" }])).toBe("Your front carriage never burns up.");
    expect(fittingWords([{ do: "while", what: "spareFires", n: 2 }])).toBe("The first two carriages that would burn up each fight don't: their fires go out.");
  });
});
