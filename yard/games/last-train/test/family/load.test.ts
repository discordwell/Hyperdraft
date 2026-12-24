// What a train carries and what becomes of it (mechanics/train/family/load.ts): Heat made and spent, Cinders burned, cows,
// fires, and the carriages that are destroyed. Each word stands on a card of the test's own, with the sides GROW gives a
// card that says it, and each turn ended and card played is held to what the page said of it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { Act } from "../../mechanics/types.ts";
import { faceWords } from "../../mechanics/train/face.ts";
import { trainValue } from "../../mechanics/train/value.ts";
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
    expect(fittingWords([{ do: "while", what: "cowsCount", n: 3 }])).toBe("Every cow counts as three.");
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
    expect(playedSays({ do: "cows", who: { first: 2 }, n: 1 })).toBe("Put a cow aboard each of your two front carriages.");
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
    expect(chips(game, s).slice(0, 3)).toEqual(["Gain 5 Block.", "Every cow counts for every carriage.", "Gain 5 Block."]);
    expect(blockIn(game, endsAsSaid(game, s).state)).toBe(5 + 5);
    // The cows stand where they stood.
    expect(cowsIn(game, s)).toEqual([[1, 0, 2], 0]);
  });

  it("every carriage counts as one with a cow aboard, once there is a cow", () => {
    const f = fightWith(game, { hand: [], cars: ["armour_plate", "stokers_pride", "stokers_pride"] });
    expect(blockIn(game, endsAsSaid(game, herd(game, f, { 3: 1 })).state)).toBe((2 + 1) * 3);
    expect(blockIn(game, endsAsSaid(game, herd(game, f, {})).state)).toBe(0);
  });

  it("a card that activates every carriage with a cow aboard activates them all", () => {
    const own = gameWith({ brace: { coupled: [{ do: "block", n: 2 }] }, stokers_pride: { cost: 0, played: [{ do: "activate", who: "cowed" }], coupled: [shared] } });
    const plain = fightWith(own, { hand: ["stokers_pride"], cars: ["brace", "brace", "brace"] });
    expect(blockIn(own, playsAsSaid(own, herd(own, plain, { 1: 1 }), `play:${plain.hand[0]!}`))).toBe(3);
    const all = fightWith(own, { hand: ["stokers_pride"], cars: ["brace", "stokers_pride", "brace"] });
    expect(blockIn(own, playsAsSaid(own, herd(own, all, { 1: 1 }), `play:${all.hand[0]!}`))).toBe(3 + 3);
    expect(blockIn(own, playsAsSaid(own, all.s, `play:${all.hand[0]!}`))).toBe(0);
  });

  // Regression (random trains, 2026-12-22): what tier a carriage works at asked where the cows count, and that asked again
  // what each carriage does: the fight could not be drawn.
  it("a card that upgrades every carriage with a cow aboard upgrades them all", () => {
    const own = gameWith({ stokers_pride: { coupled: [shared] }, bellows: { coupled: [{ do: "while", what: "tuned", who: "cowed" }] } });
    const f = fightWith(own, { hand: [], cars: ["brace", "bellows", "brace"] });
    // A Brace's own sides: 2 Block, 3 upgraded, and one more for the cow.
    expect(chips(own, herd(own, f, { 1: 1 })).filter((c) => c.startsWith("Gain"))).toEqual(["Gain 4 Block.", "Gain 2 Block."]);
    const all = fightWith(own, { hand: [], cars: ["brace", "bellows", "stokers_pride"] });
    expect(chips(own, herd(own, all, { 3: 1 })).filter((c) => c.startsWith("Gain"))).toEqual(["Gain 4 Block."]);
  });

  it("played, it lasts this turn, a Highball's pass in it, and not the next turn's pass", () => {
    const f = fightWith(game, { hand: ["stokers_pride", "open_her_up"], cars: ["brace", "brace"] });
    const on = playsAsSaid(game, f.s, `play:${f.hand[0]!}`);
    const passed = playsAsSaid(game, on, `play:${f.hand[1]!}`);
    expect(blockIn(game, passed)).toBe(4 + 4);
    expect(blockIn(game, endsAsSaid(game, on).state)).toBe(4 + 2);
  });

  it("says so", () => {
    expect(playedSays({ do: "cows", who: "front", n: 2 }, { do: "while", what: "sharedHerd", till: "turnEnd" })).toBe("Put 2 cows aboard your front carriage. This turn, every cow counts for every carriage.");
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

  // One coupled beside a fire did nothing for it, where its words name every alight carriage.
  it("coupled this turn, a carriage alight already lasts a turn longer, one about to burn up too", () => {
    const f = fightWith(game, { hand: ["ash_blanket"], cars: ["brace", "brace"] });
    let s = endsAsSaid(game, lit(game, f.s, { 1: 1, 2: 2 }), `${f.hand[0]!}@3`).state;
    expect(trainIn(s, game).alight).toEqual({ [f.cars[0]!]: 1, [f.cars[1]!]: 2 });
    s = endsAsSaid(game, s).state;
    expect(Object.keys(trainIn(s, game).cars)).toEqual(["2", "3"]);
  });

  it("two of them add up, one that burns up being too late for the rest", () => {
    const f = fightWith(game, { hand: ["kerosene"], cars: ["brace", "ash_blanket", "ash_blanket"] });
    expect(Object.values(trainIn(playsAsSaid(game, f.s, `play:${f.hand[0]!}`), game).alight)).toEqual([4]);
  });

  it("says so", () => {
    expect(playedSays(...drill)).toBe("Gain 8 Block. Put out every fire on your train.");
    expect([1, 2].map((n) => coupledSays({ do: "while", what: "burnLate", n }))).toEqual(["Alight carriages burn up a turn later.", "Alight carriages burn up two turns later."]);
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
    expect(fittingWords([{ do: "while", what: "fireproof", who: "front" }])).toBe("Your front carriage never burns up. When it would, its fire goes out.");
    expect(fittingWords([{ do: "while", what: "spareFires", n: 2 }])).toBe("Twice a fight, when a carriage would burn up, its fire goes out instead.");
  });
});

// ---- Heat made and spent -------------------------------------------------------------------------------------------

describe("Handful of Coal: Heat for every other carriage that has generated Heat this pass", () => {
  const coal: Act = { do: "heat", n: 1, per: "otherHeatCars" };
  const game = gameWith({ coal_shovel: { coupled: [{ do: "heat", n: 2 }] }, bellows: { cost: 0, coupled: [coal] }, brace: { coupled: nothing } });
  const makes = (cars: readonly ("coal_shovel" | "bellows" | "brace")[], fires: Readonly<Record<number, number>> = {}): number => trainIn(endsAsSaid(game, lit(game, fightWith(game, { hand: [], cars }).s, fires)).state, game).heat;

  it("counts the carriages before it that made any, not those still to come nor one that made none", () => {
    expect(makes(["brace", "coal_shovel", "bellows"])).toBe(2 + 1);
    expect(makes(["bellows", "coal_shovel", "coal_shovel"])).toBe(4);
    expect(makes(["coal_shovel", "coal_shovel", "bellows"])).toBe(4 + 2);
  });

  it("never counts itself, though it activates again", () => {
    expect(makes(["coal_shovel", "bellows"], { 2: 2 })).toBe(2 + 1 + 1);
  });

  it("two of them count each other once each has made some", () => {
    expect(makes(["coal_shovel", "bellows", "bellows"])).toBe(2 + 1 + 2);
  });

  it("says so", () => expect(coupledSays(coal)).toBe("Generate 1 Heat for every other carriage that generated Heat this pass."));
});

describe("Slow Roast: damage for each Heat generated this turn", () => {
  const roast: Act = { do: "hit", n: 2, per: "heatTurn" };
  const game = gameWith({
    headbutt: { cost: 0, played: [roast] },
    brace: { cost: 0, played: [{ do: "heat", n: 3 }] },
    coal_shovel: { cost: 0, played: [{ do: "multiply", what: "heat", by: 2 }], coupled: [{ do: "heat", n: 4 }] },
    blowdown: { cost: 0, played: [{ do: "spend", n: 2 }, { do: "heat", n: 2, back: true }] },
  });
  const took = (s: GameState, uid: number): number => foeHp(game, s) - foeHp(game, playsAsSaid(game, s, `play:${uid}:e1`));

  it("counts the Heat of the pass that opened the turn and of the hand, spent or not, and none that doubled or came back", () => {
    const f = fightWith(game, { hand: [], cars: ["coal_shovel"], draw: ["headbutt", "brace", "blowdown", "coal_shovel"] });
    let s = endsAsSaid(game, heated(game, f.s, 9)).state;
    expect(took(s, f.draw[0]!)).toBe(2 * 4);
    for (const uid of f.draw.slice(1)) s = play(s, uid, null, game).state;
    expect(trainIn(s, game).heat).toBe((9 + 4 + 3) * 2);
    expect(took(s, f.draw[0]!)).toBe(2 * (4 + 3));
  });

  it("says so", () => expect(playedSays(roast)).toBe("Deal 2 damage for each Heat generated this turn."));
});

describe("Steam Curtain, Condenser and Steam Dome: the Heat you spend", () => {
  const curtain: Act = { do: "if", when: { count: "spentTurn" }, then: [{ do: "block", n: 14 }], else: [{ do: "block", n: 7 }] };
  const half: Act = { do: "on", hears: "spent", then: [{ do: "heat", n: 1, per: "heard", every: 2, up: true, back: true }] };
  const thirds: Act = { do: "on", hears: "spent", then: [{ do: "heat", n: 2, per: "heard", every: 3, up: true, back: true }] };
  const guard: Act = { do: "on", hears: "spent", then: [{ do: "block", n: 3 }] };
  const game = gameWith(
    {
      brace: { cost: 0, played: [curtain], coupled: [guard] },
      steam_hammer: { cost: 0, played: [{ do: "spend", n: 5, then: [{ do: "hit", n: 1 }] }], coupled: [{ do: "spend", n: 5, then: [{ do: "hit", n: 1 }], else: [{ do: "hit", n: 9 }] }] },
      firebox_blast: { cost: 0, played: [{ do: "spend", n: "all", then: [{ do: "hit", n: 1 }] }] },
      bellows: { cost: 0, played: [{ do: "heat", n: 1, per: "spentTurn", back: true }], coupled: [half] },
      hot_box: { cost: 0, played: [{ do: "heat", n: 2, per: "spentTurn", back: true }], coupled: [thirds] },
    },
    { ash_pan: [{ do: "on", hears: "spent", atLeast: 6, then: [{ do: "energy", n: 1 }] }] },
  );
  const energy = (s: GameState): number => read(s, game).enc.player.energy;

  it("Steam Curtain gains 7 Block, and 14 once Heat has been spent this turn", () => {
    const f = fightWith(game, { hand: ["brace", "steam_hammer", "brace"] });
    const s = heated(game, f.s, 5);
    expect(blockIn(game, playsAsSaid(game, s, `play:${f.hand[0]!}`))).toBe(7);
    // A spender that finds too little spends none.
    expect(blockIn(game, playsAsSaid(game, playsAsSaid(game, heated(game, s, 4), `play:${f.hand[1]!}:e1`), `play:${f.hand[0]!}`))).toBe(7);
    const spent = playsAsSaid(game, s, `play:${f.hand[1]!}:e1`);
    expect(blockIn(game, playsAsSaid(game, spent, `play:${f.hand[0]!}`))).toBe(14);
    // A new turn has spent none.
    const next = edit(endsAsSaid(game, spent).state, (es) => void es.enc.piles.hand.push({ uid: f.hand[2]!, paired: false }), game);
    expect(trainIn(next, game).turn.spent).toBe(0);
  });

  it("Condenser, played, gains back all of it, or twice, and that Heat was not made", () => {
    const f = fightWith(game, { hand: ["steam_hammer", "bellows", "hot_box"] });
    const spent = playsAsSaid(game, heated(game, f.s, 6), `play:${f.hand[0]!}:e1`);
    const back = playsAsSaid(game, spent, `play:${f.hand[1]!}`);
    expect([trainIn(back, game).heat, trainIn(back, game).turn.heat]).toEqual([1 + 5, 0]);
    expect(trainIn(playsAsSaid(game, spent, `play:${f.hand[2]!}`), game).heat).toBe(1 + 10);
  });

  it("Condenser, coupled, gives back half or two thirds of each spend, rounded up, and hears nothing in what it gives", () => {
    const f = fightWith(game, { hand: ["steam_hammer"], cars: ["bellows"] });
    expect(trainIn(playsAsSaid(game, heated(game, f.s, 5), `play:${f.hand[0]!}:e1`), game).heat).toBe(3);
    const g = fightWith(game, { hand: ["steam_hammer"], cars: ["hot_box"] });
    expect(trainIn(playsAsSaid(game, heated(game, g.s, 5), `play:${g.hand[0]!}:e1`), game).heat).toBe(4);
    // Two carriages that each answer the one spend.
    const both = fightWith(game, { hand: ["steam_hammer"], cars: ["bellows", "hot_box"] });
    expect(trainIn(playsAsSaid(game, heated(game, both.s, 5), `play:${both.hand[0]!}:e1`), game).heat).toBe(3 + 4);
  });

  it("a carriage's spend in the pass is heard as a card's is, and what comes back is there for the next that spends", () => {
    const f = fightWith(game, { hand: [], cars: ["bellows", "steam_hammer", "steam_hammer"] });
    // 7: 5 spent, 3 back, 5 spent again, 3 back. Without the Condenser the second would have had 2.
    const { state } = endsAsSaid(game, heated(game, f.s, 7));
    expect([trainIn(state, game).heat, foeHp(game, f.s) - foeHp(game, state)]).toEqual([3, 2]);
    const curtained = fightWith(game, { hand: [], cars: ["brace", "steam_hammer"] });
    expect(blockIn(game, endsAsSaid(game, heated(game, curtained.s, 5)).state)).toBe(3);
  });

  it("one that Drag holds hears nothing in the pass", () => {
    const f = fightWith(game, { hand: [], cars: ["steam_hammer", "brace"] });
    expect(blockIn(game, endsAsSaid(game, edit(heated(game, f.s, 5), (_es, t) => void (t.drag = 1), game)).state)).toBe(0);
  });

  it("Steam Dome gives an energy for 6 at once, and none for 5, nor for 5 and then 5", () => {
    const f = fightWith(game, { hand: ["steam_hammer", "steam_hammer", "firebox_blast"], energy: 1, fittings: ["ash_pan"] });
    const s = heated(game, f.s, 16);
    const twice = playsAsSaid(game, playsAsSaid(game, s, `play:${f.hand[0]!}:e1`), `play:${f.hand[1]!}:e1`);
    expect(energy(twice)).toBe(1);
    expect(energy(playsAsSaid(game, twice, `play:${f.hand[2]!}:e1`))).toBe(2);
  });

  it("say so", () => {
    expect(playedSays(curtain)).toBe("Gain 7 Block; 14 if you've spent Heat this turn.");
    expect(coupledSays(guard)).toBe("Whenever you spend Heat, gain 3 Block.");
    expect([1, 2].map((n) => playedSays({ do: "heat", n, per: "spentTurn", back: true }))).toEqual(["Gain back all the Heat you've spent this turn.", "Gain back twice the Heat you've spent this turn."]);
    expect([coupledSays(half), coupledSays(thirds)]).toEqual(["Whenever you spend Heat, half of it comes back, rounded up.", "Whenever you spend Heat, two thirds of it comes back, rounded up."]);
    expect(fittingWords([{ do: "on", hears: "spent", atLeast: 6, then: [{ do: "energy", n: 1 }] }])).toBe("Whenever you spend 6 Heat or more at once, gain 1 energy.");
  });
});

// ---- what is destroyed, and what burns -----------------------------------------------------------------------------

describe("Scrap Heap, Ghost Car and Straw Cow: carriages destroyed", () => {
  const heap: Act = { do: "hit", n: 5, per: "lostFight", plus: 5 };
  const ghost: Act = { do: "hit", n: 5, per: "lostSelf", plus: 5 };
  const straw: Act = { do: "if", when: { count: "lostLately" }, then: [{ do: "block", n: 13 }], else: [{ do: "block", n: 7 }] };
  const game = gameWith({
    headbutt: { cost: 0, played: [heap], coupled: [{ do: "hit", n: 2, per: "lostFight" }] },
    trip_hammer: { cost: 0, coupled: [ghost] },
    armour_plate: { cost: 0, played: [straw] },
    cut_loose: { cost: 0, played: [{ do: "destroy", who: "rear", to: "hand" }] },
    kerosene: { cost: 0, played: [{ do: "destroy", who: "rear" }] },
    brace: { cost: 0, coupled: nothing },
    dead_mans_switch: { coupled: [heap, { do: "destroy", who: "self" }] },
    hot_box: { coupled: [{ do: "on", hears: "lost", who: "self", then: [heap] }] },
  });
  const took = (s: GameState, key: string): number => foeHp(game, s) - foeHp(game, playsAsSaid(game, s, key));

  it("Scrap Heap deals 5, and 5 more for each destroyed this fight, whichever way it went", () => {
    const f = fightWith(game, { hand: ["headbutt", "kerosene", "cut_loose"], cars: ["brace", "brace", "headbutt"] });
    expect(took(f.s, `play:${f.hand[0]!}:e1`)).toBe(5);
    const one = playsAsSaid(game, f.s, `play:${f.hand[1]!}`);
    const two = playsAsSaid(game, one, `play:${f.hand[2]!}`);
    expect([one, two].map((s) => took(s, `play:${f.hand[0]!}:e1`))).toEqual([10, 15]);
    // It still counts them in the turns after.
    const back = edit(endsAsSaid(game, two).state, (es) => void es.enc.piles.hand.push({ uid: f.hand[0]!, paired: false }), game);
    expect(trainIn(back, game).fight.count.lost).toBe(2);
  });

  it("coupled, it counts them as it activates; one destroyed as it acts has its own loss counted as it answers it", () => {
    const f = fightWith(game, { hand: ["kerosene"], cars: ["headbutt", "brace"] });
    expect(dealt(game, f.s)).toBe(0);
    expect(dealt(game, playsAsSaid(game, f.s, `play:${f.hand[0]!}`))).toBe(2);
    // Two that each deal and are destroyed: the second counts the first.
    const pair = fightWith(game, { hand: [], cars: ["dead_mans_switch", "dead_mans_switch"] });
    expect(dealt(game, pair.s)).toBe(5 + 10);
    const own = fightWith(game, { hand: ["kerosene"], cars: ["hot_box"] });
    expect(took(own.s, `play:${own.hand[0]!}`)).toBe(10);
  });

  it("Ghost Car counts only the times it was destroyed itself, and still does once it is back on the train", () => {
    const f = fightWith(game, { hand: ["cut_loose", "kerosene"], cars: ["brace", "trip_hammer"] });
    const off = playsAsSaid(game, f.s, `play:${f.hand[0]!}`);
    // Laid again it activates as the turn ends and in the next pass, for 10 each time; the Brace that went is nothing to it.
    expect(dealt(game, playsAsSaid(game, off, `play:${f.hand[1]!}`), `${f.cars[1]!}@2`)).toBe(10 + 10);
    expect(dealt(game, f.s)).toBe(5);
  });

  it("Straw Cow gains 13 Block for one destroyed this turn or in the foes' turn before it, and 7 once a turn has passed", () => {
    const f = fightWith(game, { hand: ["armour_plate", "kerosene"], cars: ["brace", "brace"] });
    expect(blockIn(game, playsAsSaid(game, f.s, `play:${f.hand[0]!}`))).toBe(7);
    expect(blockIn(game, playsAsSaid(game, playsAsSaid(game, f.s, `play:${f.hand[1]!}`), `play:${f.hand[0]!}`))).toBe(13);
    // One that burns up as the turn ends went since that turn.
    const burnt = endsAsSaid(game, lit(game, f.s, { 1: 1 })).state;
    const hold = (s: GameState): GameState => edit(s, (es) => void (es.enc.piles.hand = [{ uid: f.hand[0]!, paired: false }]), game);
    expect(blockIn(game, playsAsSaid(game, hold(burnt), `play:${f.hand[0]!}`))).toBe(13);
    expect(blockIn(game, playsAsSaid(game, hold(endsAsSaid(game, burnt).state), `play:${f.hand[0]!}`))).toBe(7);
  });

  it("say so", () => {
    expect(playedSays(heap)).toBe("Deal 5 damage, plus 5 for each carriage destroyed this fight.");
    expect(coupledSays({ do: "hit", n: 2, per: "lostFight" })).toBe("Deal 2 damage for each carriage destroyed this fight.");
    expect(coupledSays(ghost)).toBe("Deal 5 damage, plus 5 for each time it has been destroyed this fight.");
    expect(playedSays(straw)).toBe("Gain 7 Block; 13 if a carriage was destroyed since your last turn.");
  });
});

describe("Hot Hooves: more for each Cinder that has burned this fight", () => {
  const hooves: Act = { do: "hit", n: 1, per: "burnedFight", plus: 3 };
  const game = gameWith({ headbutt: { coupled: [hooves] }, clinkers_rake: { cost: 0, played: [{ do: "burn", n: 1, each: [{ do: "block", n: 1 }] }] } });

  it("counts those a card burned and those that burned in the hand as the turn ended", () => {
    const f = fightWith(game, { hand: ["clinkers_rake", "cinder", "cinder", "cinder"], cars: ["headbutt"] });
    expect(dealt(game, playsAsSaid(game, f.s, `play:${f.hand[0]!}`))).toBe(3 + 3);
    const none = fightWith(game, { hand: [], cars: ["headbutt"] });
    expect(dealt(game, none.s)).toBe(3);
  });

  it("a cow aboard adds 1 to each number it prints", () => {
    const f = fightWith(game, { hand: ["cinder", "cinder"], cars: ["headbutt"] });
    expect(dealt(game, herd(game, f, { 1: 2 }))).toBe(3 + 2 + (1 + 2) * 2);
  });

  it("says so", () => expect(coupledSays(hooves)).toBe("Deal 3 damage, plus 1 for each Cinder burned this fight."));
});

// ---- in company ----------------------------------------------------------------------------------------------------

describe("the load in company", () => {
  const game = gameWith({
    brace: { coupled: [{ do: "block", n: 2 }] },
    double_shift: { coupled: [{ do: "activate", who: "ahead" }] },
    bellows: { coupled: [{ do: "gather", who: "self" }, { do: "hit", n: 3 }] },
    powder_car: { coupled: [{ do: "hit", n: 2 }, { do: "destroy", who: "self" }, { do: "gather", who: "self" }, { do: "hit", n: 2, per: "cows" }] },
    spark_shower: { coupled: [{ do: "hit", n: 40, to: "all" }, { do: "gather", who: "self" }, { do: "cows", who: "all", n: 1 }] },
    stokers_pride: { coupled: [{ do: "cows", who: "ahead", n: 1, per: "cowsThere", every: 2, least: 1 }] },
  });

  it("set off again by the next carriage, it breeds again from what is there by then", () => {
    const f = fightWith(game, { hand: [], cars: ["brace", "stokers_pride", "double_shift"] });
    expect(cowsIn(game, endsAsSaid(game, herd(game, f, { 1: 4 })).state)[0]).toEqual([4 + 2 + 3, 0, 0]);
  });

  // Regression: a herd that doubles with every activation was heard cow by cow in each of the twelve turns the measuring
  // players price, some sixteen million of them on this train, and the player never took its turn.
  it("a carriage has room for 99 cows and the rest wait in the cab, so a herd that doubles stops there", () => {
    const doubling: Act = { do: "cows", who: "ahead", n: 1, per: "cowsThere", least: 1 };
    const breeds = gameWith({ brace: { coupled: [] }, stokers_pride: { coupled: [doubling] }, double_shift: { coupled: [{ do: "activate", who: "ahead" }] } }, { ash_pan: [{ do: "on", hears: "cowAboard", then: [{ do: "block", n: 1 }] }] });
    const f = fightWith(breeds, { hand: [], cars: ["brace", "stokers_pride", "double_shift"], fittings: ["ash_pan"] });
    expect(Number.isFinite(trainValue(read(f.s, breeds), trainIn(f.s, breeds)))).toBe(true);
    const nearly = endsAsSaid(breeds, herd(breeds, f, { 1: 40 })).state;
    // 40 more, and then 19 of the 80 there were room for: 59 heard as they climbed.
    expect([cowsIn(breeds, nearly), blockIn(breeds, nearly)]).toEqual([[[99, 0, 0], 80 - 19], 59]);
    // What is there is counted still, and none climbs: once in the next pass, for the foe lays Drag and the back carriage sits out.
    const { state } = endsAsSaid(breeds, nearly);
    expect([trainIn(state, breeds).drag, cowsIn(breeds, state)]).toEqual([1, [[99, 0, 0], 61 + 99]]);
  });

  it("one that is gone while it acts gathers no cow aboard itself: they wait in the cab, and count for nothing there", () => {
    const f = fightWith(game, { hand: [], cars: ["powder_car"] });
    const s = herd(game, f, { 1: 2 });
    expect(dealt(game, s)).toBe(4);
    expect(cowsIn(game, endsAsSaid(game, s).state)).toEqual([[], 2]);
  });

  it("alight, it gathers on both its activations, and its cows climb on as it burns up", () => {
    const f = fightWith(game, { hand: [], cars: ["bellows", "brace"] });
    const s = lit(game, herd(game, f, { 1: 1, 2: 2 }), { 1: 2 });
    expect(dealt(game, s)).toBe(2 * (3 + 3));
    const burnt = endsAsSaid(game, endsAsSaid(game, s).state).state;
    expect(cowsIn(game, burnt)).toEqual([[3], 0]);
  });

  it("with a foe aboard it gathers none, and its cows are gathered from it all the same", () => {
    const f = fightWith(game, { hand: [], cars: ["bellows", "bellows"] });
    const s = edit(herd(game, f, { 1: 1, 2: 1 }), (es, t) => void (t.boarders = { "2": es.enc.enemies[0]!.uid as number }), game);
    expect(cowsIn(game, endsAsSaid(game, s).state)).toEqual([[2, 0], 0]);
  });

  it("nothing more climbs once the last foe has fallen", () => {
    const f = fightWith(game, { hand: [], cars: ["spark_shower", "brace"] });
    const s = edit(herd(game, f, { 2: 2 }), (es) => void (es.enc.enemies[0]!.hp = 40), game);
    const { said } = endsAsSaid(game, s);
    expect([said.won, said.cows]).toEqual([true, []]);
  });
});

// ---- what grows of itself ------------------------------------------------------------------------------------------

describe("what makes more of itself", () => {
  // Regression (random trains, 2026-12-22): Heat for each Heat, on every activation of a pass for each Heat, ran past every
  // number there is, and the fight was no longer one that could be saved.
  // Regression (random trains, 2026-12-22): it coupled, activated, destroyed itself and coupled again without end.
  it("a card that destroys itself as it couples and couples again activates the once", () => {
    const game = gameWith({ brace: { coupled: [{ do: "block", n: 2 }, { do: "destroy", who: "self", then: [{ do: "couple", from: "lost", n: 1, times: 2 }] }] } });
    const f = fightWith(game, { hand: ["brace"], energy: 3 });
    const { said, state } = endsAsSaid(game, f.s, `${f.hand[0]!}@1`);
    // Two as it couples, before the foes act; and the next pass finds it there, coupled once more.
    expect(said.daisy.blocked + read(state, game).enc.player.block).toBeGreaterThanOrEqual(2);
    expect(trainIn(state, game).cars).toEqual({ "1": f.hand[0] });
  });

  it("stops where a number still says something, however often it is done", () => {
    const game = gameWith({
      stokers_pride: { cost: 0, played: [{ do: "highball", per: "heat" }] },
      brace: { coupled: [{ do: "heat", n: 4, per: "heat" }] },
      bellows: { coupled: [{ do: "multiply", what: "heat", by: 2 }] },
      headbutt: { cost: 0, played: [{ do: "hit", n: 1, doubles: "heat" }] },
      powder_car: { cost: 0, played: [{ do: "hit", n: 3, per: "laid", doubles: "heat", to: "all" }] },
    });
    const f = fightWith(game, { hand: ["stokers_pride", "headbutt", "powder_car"], cars: ["brace", "bellows"], energy: 3 });
    const grown = playsAsSaid(game, heated(game, f.s, 500), `play:${f.hand[0]!}`);
    // Once for each Heat is 99 passes at the most, each adding 9,999 twice at the most.
    expect(trainIn(grown, game).heat).toBeLessThanOrEqual(500 + 99 * 2 * 9_999);
    const foe = read(grown, game).enc.enemies[0]!.uid as number;
    const hits = flat(play(grown, f.hand[1]!, foe, game).events).flatMap((e) => (e.e === "hit" ? [e.amount] : []));
    expect(hits).toEqual([9_999]);
    // Nothing, doubled as often, is still nothing.
    const none = play(grown, f.hand[2]!, null, game).state;
    expect(read(none, game).enc.enemies[0]!.hp).toBe(read(grown, game).enc.enemies[0]!.hp);
  });
});

describe("the cows aboard this carriage", () => {
  it("are counted where it stands, and no other carriage's, and one that climbs aboard counts from then on", () => {
    const game = gameWith({ cowhand: { coupled: [{ do: "heat", n: 1, per: "ownCows", plus: 2 }] }, brace: { coupled: [] } });
    const f = fightWith(game, { hand: [], cars: ["brace", "cowhand"] });
    const heat = (s: GameState): number => trainIn(endsAsSaid(game, s).state, game).heat;
    expect([heat(f.s), heat(herd(game, f, { 1: 3 })), heat(herd(game, f, { 1: 3, 2: 2 }))]).toEqual([2, 2, 4]);
    expect(coupledSays({ do: "heat", n: 1, per: "ownCows", plus: 2 })).toBe("Generate 2 Heat, plus 1 for each cow aboard this carriage.");
  });
});
