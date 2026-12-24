// The foes that take a carriage off the train or call another, and those whose fall, or whose being left alone, sets
// something off (mechanics/train/foe-words/wreck.ts, foes.ts `kinFell`). Each stands as a foe of the test's own with the
// words GROW gives it, in a real fight, and each turn ended is held to what the page said of it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { block, drag, hit, move, onCar, word } from "../../content/foes/rows.ts";
import type { FoeRow } from "../../content/foes/rows.ts";
import type { Act } from "../../mechanics/types.ts";
import { foeTraitsSay } from "../../mechanics/train/foe-words/table.ts";
import { carsAimed } from "../../mechanics/train/port.ts";
import { renderObservation } from "../../../../packages/protocol/src/text.ts";
import { evaluate } from "../../../../packages/sim/src/index.ts";
import { endsAsSaid, playsAsSaid } from "../helpers/ahead.ts";
import type { Stands } from "../helpers/own-cards.ts";
import { fightWith, gameWith, seen } from "../helpers/own-cards.ts";
import { gameOfFoes } from "../helpers/own-foes.ts";
import { edit, endTurn, flat, read, trainIn } from "../helpers/train-fixture.ts";

type G = ReturnType<typeof gameWith>;
type Cards = Parameters<typeof gameWith>[0];

/** A fight against these foes, in this order, with cards of the test's own. */
function against(foes: Readonly<Record<string, Partial<FoeRow> & Pick<FoeRow, "data" | "cycle">>>, o: Stands, cards: Cards = {}, room?: readonly string[]) {
  const rows = Object.fromEntries(Object.entries(foes).map(([key, f]) => [key, { name: key.split("_").map((w) => w[0]!.toUpperCase() + w.slice(1)).join(" "), role: "regular" as const, hp: 90, ...f }]));
  const game = gameWith({ brace: { coupled: [{ do: "block", n: 0 }] }, ...cards }, {}, gameOfFoes(rows, room));
  return { game, ...fightWith(game, { foes: "second", ...o }) };
}
const foesIn = (game: G, s: GameState) => seen(game, s).enemies.map((e) => ({ uid: e.uid as number, name: e.name, hp: e.hp, strength: e.statuses["grit"] ?? 0 }));
/** The foe of this place in the room stands on this carriage. */
const aboard = (game: G, s: GameState, on: Readonly<Record<number, number>>): GameState => edit(s, (es, t) => void (t.boarders = Object.fromEntries(Object.entries(on).map(([f, i]) => [f, es.enc.enemies[i]!.uid as number]))), game);
/** The carriages coupled, by number, and who stands on them. */
const train = (game: G, s: GameState) => ({ cars: Object.keys(trainIn(s, game).cars).map(Number), boarders: trainIn(s, game).boarders });
/** The carriages the foes' shown moves bracket. */
const bracketed = (game: G, s: GameState): readonly number[] => carsAimed(read(s, game), trainIn(s, game));
const intent = (game: G, s: GameState, i = 0): string => seen(game, s).enemies[i]!.intent!.text;
const told = (r: ReturnType<typeof endTurn>, ...evs: string[]) => flat(r.events).flatMap((e) => (e.e === "mech" && e.by === "train" && evs.includes(e.ev) ? [[e.ev, e.about?.block === undefined ? null : e.about.block + 1, e.n]] : []));
const health = (s: GameState): number => s.run.hp;

const wide = (n: number): Act => ({ do: "hit", n, to: "all" });
const one = (n: number): Act => ({ do: "hit", n });

// ---- a carriage taken ----------------------------------------------------------------------------------------------

describe("the Cow Tipper tips the carriage it stands on", () => {
  const foes = { tipper: { data: { at: "aboard" }, cycle: [move("Tip", "fist", [word("tip"), hit(6)])] } } as const;

  it("it is destroyed and the foe stands on none; the page brackets it and says it goes", () => {
    const { game, s } = against(foes, { hand: [], cars: ["brace", "brace", "brace"] });
    const on = aboard(game, s, { 2: 0 });
    expect(bracketed(game, on)).toEqual([2]);
    expect(intent(game, on)).toContain("destroys the carriage it stands on");
    const { said, state } = endsAsSaid(game, on);
    expect(said.acts[0]!.takes).toBe(2);
    expect(train(game, state)).toEqual({ cars: [1, 3], boarders: {} });
    expect(told(endTurn(on, "", game), "tip")).toEqual([["tip", 2, 0]]);
  });

  it("standing on none, thrown off or before it has climbed on, it tips nothing and only hits", () => {
    const { game, s } = against(foes, { hand: [], cars: ["brace", "brace"] });
    expect(bracketed(game, s)).toEqual([]);
    const { said, state } = endsAsSaid(game, s);
    expect([said.acts[0]!.takes, train(game, state).cars, health(s) - health(state)]).toEqual([null, [1, 2], 6]);
  });
});

describe("the Sawyers drop your back carriage into the canyon, if you Highball", () => {
  const foes = { sawyer: { data: { at: "ahead" }, cycle: [move("Saw", null, [word("cut")])] } } as const;

  it("the back one goes, one laid this turn behind it before it", () => {
    const { game, s, hand } = against(foes, { hand: ["brace"], cars: ["brace", "brace"], energy: 9 });
    const gone = endsAsSaid(game, s, ":hb");
    expect([gone.said.acts[0]!.takes, train(game, gone.state).cars]).toEqual([2, [1]]);
    const laid = endsAsSaid(game, s, `${hand[0]!}@3:hb`);
    expect([laid.said.acts[0]!.takes, train(game, laid.state).cars]).toEqual([3, [1, 2]]);
    expect(told(endTurn(s, ":hb", game), "cut")).toEqual([["cut", 2, 0]]);
  });

  it("Wide open is a Highball too, and says so, and a train that ends its turn without one loses nothing", () => {
    const { game, s } = against(foes, { hand: [], cars: ["brace", "brace"], energy: 9 });
    expect(intent(game, s)).toMatch(/Highball.*Wide open/);
    expect(endsAsSaid(game, s, ":wo").said.acts[0]!.takes).toBe(2);
    const slow = endsAsSaid(game, s);
    expect([bracketed(game, s), slow.said.acts[0]!.takes, train(game, slow.state).cars]).toEqual([[], null, [1, 2]]);
  });

  it("one a card throws counts, and brings the bracket as it is played", () => {
    const { game, s, hand } = against(foes, { hand: ["double_shift"], cars: ["brace", "brace"] }, { double_shift: { cost: 0, played: [{ do: "highball", clean: true }] } });
    const thrown = playsAsSaid(game, s, `play:${hand[0]!}`);
    expect([bracketed(game, s), bracketed(game, thrown)]).toEqual([[], [2]]);
    expect(train(game, endsAsSaid(game, thrown).state).cars).toEqual([1]);
  });

  it("with no carriage it drops nothing", () => {
    const { game, s } = against(foes, { hand: [], energy: 9 });
    expect(endsAsSaid(game, s, ":hb").said.acts[0]!.takes).toBeNull();
  });
});

describe("the Devil, aboard, kicks the carriage he stands on loose and walks up the train", () => {
  const foes = { devil_aboard: { data: { at: "aboard" }, cycle: [move("Kick", "fist", [word("kick", 40)])] } } as const;

  it("he climbs onto the back one, takes a carriage a turn, and from the front one throws the brake", () => {
    const { game, s } = against(foes, { hand: [], cars: ["brace", "brace", "brace"] });
    const uid = foesIn(game, s)[0]!.uid;
    const steps: unknown[] = [];
    let now = s;
    for (let i = 0; i < 4; i++) {
      const brackets = bracketed(game, now);
      const { said, state } = endsAsSaid(game, now);
      steps.push([brackets, said.acts[0]!.takes, said.acts[0]!.boards, train(game, state), health(now) - health(state)]);
      now = state;
    }
    expect(steps).toEqual([
      [[3], null, 3, { cars: [1, 2, 3], boarders: { 3: uid } }, 0],
      [[3], 3, 2, { cars: [1, 2], boarders: { 2: uid } }, 0],
      [[2], 2, 1, { cars: [1], boarders: { 1: uid } }, 0],
      [[], null, null, { cars: [1], boarders: { 1: uid } }, 40],
    ]);
  });

  it("with no carriage left he throws the brake, which your Block meets and his Strength adds to, as his move says", () => {
    const { game, s } = against(foes, { hand: [] });
    const strong = edit(s, (es) => {
      es.enc.enemies[0]!.statuses = { ...es.enc.enemies[0]!.statuses, grit: 6 } as never;
      es.enc.player.block = 10;
    }, game);
    expect(intent(game, s)).toContain("it hits you for 40 instead");
    expect(intent(game, strong)).toContain("it hits you for 46 instead");
    expect(seen(game, strong).enemies[0]!.intent!.parts).toMatchObject([{ part: "hit", hits: 1, perHit: 46 }]);
    const { state } = endsAsSaid(game, strong);
    expect(health(s) - health(state)).toBe(36);
  });

  it("a carriage laid ahead of him is where he steps, and one laid behind him is safe from him", () => {
    const { game, s, hand } = against(foes, { hand: ["brace"], cars: ["brace", "brace"] });
    const gap = edit(aboard(game, s, { 2: 0 }), (_es, t) => void (t.cars = { 2: t.cars["1"]!, 3: t.cars["2"]! }), game);
    expect(bracketed(game, gap)).toEqual([]);
    const { said, state } = endsAsSaid(game, gap, `${hand[0]!}@1`);
    expect([said.acts[0]!.takes, said.acts[0]!.boards, train(game, state).cars]).toEqual([2, 1, [1, 3]]);
  });

  it("the carriage he kicks off answers its own loss, and can fell him: he then steps onto none", () => {
    const { game, s } = against({ devil_aboard: { ...foes.devil_aboard, hp: 8 }, bystander: { data: { at: "alongside" }, cycle: [move("Wait", null, [block(1)])] } }, { hand: [], cars: ["brace", "powder_car"] }, { powder_car: { coupled: [{ do: "on", hears: "lost", who: "self", then: [one(8)] }] } });
    const { said, state } = endsAsSaid(game, aboard(game, s, { 2: 0 }));
    expect(foesIn(game, state).map((f) => f.name)).toEqual(["Bystander"]);
    expect([said.acts[0]!.takes, said.acts[0]!.boards, train(game, state)]).toEqual([2, null, { cars: [1], boarders: {} }]);
  });
});

// Regression (a look at the Devil on Hard, 2026-12-23): a Cowlossus stood for as long as no hit was aimed at it, so his
// Reach took nothing, he never climbed, and his move went on saying that he does both.
describe("a foe's word that destroys a carriage, on one that isn't destroyed until it has taken 30", () => {
  const cards: Cards = { steam_hammer: { coupled: [{ do: "while", what: "decoy" }, { do: "while", what: "holds", n: 30 }] }, brace: { coupled: [{ do: "block", n: 0 }] } };

  it.each(["pull", "kick", "tip", "cut"] as const)("%s: it takes 15 of it each time, says so, and is gone with the second", (ev) => {
    const { game, s } = against({ taker: { data: { at: "aboard" }, cycle: [move("Take", null, [word(ev, 40)])] } }, { hand: [], cars: ["brace", "steam_hammer"], energy: 9 }, cards);
    // The saw is for a train that Highballs; the others take it either way.
    const lever = ev === "cut" ? ":hb" : "";
    const first = endsAsSaid(game, aboard(game, s, { 2: 0 }), lever);
    expect([first.said.acts[0]!.takes, first.said.acts[0]!.wears, train(game, first.state).cars]).toEqual([null, { flatcar: 2, n: 15 }, [1, 2]]);
    expect((seen(game, first.state).mech!["train"] as unknown as { readonly flatcars: readonly { readonly chip: string }[] }).flatcars[1]!.chip).toContain("It has taken 15 damage.");
    const second = endsAsSaid(game, edit(first.state, (es) => void (es.enc.player.energy = 9), game), lever);
    expect([second.said.acts[0]!.takes, train(game, second.state)]).toEqual([2, { cars: [1], boarders: ev === "kick" ? { 1: foesIn(game, s)[0]!.uid } : {} }]);
  });

  it("one kept safe takes none of it, and that is said too", () => {
    const { game, s } = against({ taker: { data: { at: "alongside" }, cycle: [move("Take", null, [word("pull")])] } }, { hand: [], cars: ["brace", "steam_hammer"] }, { ...cards, steam_hammer: { coupled: [{ do: "while", what: "safe", who: "all" }] } });
    const { said, state } = endsAsSaid(game, s);
    expect([said.acts[0]!.takes, said.acts[0]!.wears, train(game, state).cars]).toEqual([null, { flatcar: 1, n: 0 }, [1, 2]]);
  });
});

describe("a carriage a foe's word takes, in company", () => {
  const tipper = { data: { at: "aboard" }, cycle: [move("Tip", "fist", [word("tip")])] } as const;

  it("its cows climb onto the one behind, and its fire goes with it", () => {
    const { game, s } = against({ tipper }, { hand: [], cars: ["brace", "brace", "brace"] });
    const on = edit(aboard(game, s, { 2: 0 }), (_es, t) => {
      t.cows = { [String(t.cars["2"])]: 3 };
      t.alight = { [String(t.cars["2"])]: 2 };
    }, game);
    const { said, state } = endsAsSaid(game, on);
    const t = trainIn(state, game);
    expect([said.acts[0]!.takes, t.cows, t.alight]).toEqual([2, { [String(t.cars["3"])]: 3 }, {}]);
    expect(told(endTurn(on, "", game), "burnUp", "tip")).toEqual([["tip", 2, 0]]);
  });

  it("another foe that stood on it stands on none", () => {
    const { game, s } = against({ sawyer: { data: { at: "ahead" }, cycle: [move("Saw", null, [word("cut")])] }, rustler: { data: { at: "aboard" }, cycle: [move("Wait", null, [block(1)])] } }, { hand: [], cars: ["brace", "brace"], energy: 9 });
    expect(train(game, endsAsSaid(game, aboard(game, s, { 2: 1 }), ":hb").state)).toEqual({ cars: [1], boarders: {} });
  });

  it("what its loss sets off can win the fight in the foes' own turn", () => {
    const { game, s } = against({ tipper: { ...tipper, hp: 8 } }, { hand: [], cars: ["powder_car", "brace"] }, { powder_car: { coupled: [{ do: "on", hears: "lost", who: "self", then: [one(8)] }] } });
    const { said } = endsAsSaid(game, aboard(game, s, { 1: 0 }));
    expect([said.acts[0]!.takes, said.won]).toEqual([1, true]);
  });
});

// ---- another foe called --------------------------------------------------------------------------------------------

describe("the Ramrod calls in a Fence Rider, one at a time", () => {
  const foes = {
    ramrod: { data: { at: "alongside", calls: { foe: "rider", hp: 17 } }, cycle: [move("Whistle", "fist", [word("call", 14)], 2)] },
    rider: { hp: 1, data: { at: "alongside" }, cycle: [move("Ride", null, [block(5)])] },
  } as const;

  it("with none there one comes, at the health his badge says; with one there he hits, as his move says", () => {
    const { game, s } = against(foes, { hand: [] }, {}, ["ramrod"]);
    expect(intent(game, s)).toContain("calls in a helper, or hits for 14 if one is already here");
    const first = endsAsSaid(game, s);
    expect(foesIn(game, first.state).map((f) => [f.name, f.hp])).toEqual([["Ramrod", 90], ["Rider", 17]]);
    expect(first.said.arrives).toMatchObject([{ key: "rider", hp: 17 }]);
    expect(health(s) - health(first.state)).toBe(0);
    // He has gained 2 Strength since.
    expect(intent(game, first.state)).toContain("hits for 16");
    const second = endsAsSaid(game, first.state);
    expect([foesIn(game, second.state).length, health(first.state) - health(second.state)]).toEqual([2, 16]);
  });

  it("felled, another can come", () => {
    const { game, s } = against(foes, { hand: [] }, {}, ["ramrod"]);
    const one = endTurn(s, "", game).state;
    const gone = edit(one, (es) => void (es.enc.enemies = es.enc.enemies.slice(0, 1)), game);
    expect(foesIn(game, endTurn(gone, "", game).state).map((f) => f.hp)).toEqual([90, 17]);
  });
});

// ---- what a fall sets off ------------------------------------------------------------------------------------------

describe("Coyotes: when one falls the other goes mad", () => {
  const foes = { coyote: { hp: 10, data: { at: "aboard", mad: 4 }, cycle: [move("Bite", "fist", [hit(5)])] } } as const;
  const cards: Cards = { headbutt: { cost: 0, played: [one(10)] }, spark_shower: { cost: 0, played: [wide(10)] }, hot_box: { coupled: [one(10)] } };
  const mads = (game: G, s: GameState) => foesIn(game, s).map((f) => f.strength);

  it("felled by a card it is mad at once, and its next hit says so", () => {
    const { game, s, hand } = against(foes, { hand: ["headbutt"] }, cards, ["coyote", "coyote"]);
    const left = playsAsSaid(game, s, `play:${hand[0]!}:e1`);
    expect(mads(game, left)).toEqual([4]);
    const { state } = endsAsSaid(game, left);
    expect(health(left) - health(state)).toBe(9);
  });

  it("of three, each left gains 4 for each that falls, in the same hit or another", () => {
    const room = ["coyote", "coyote", "coyote"];
    const { game, s, hand } = against(foes, { hand: ["headbutt", "headbutt"] }, cards, room);
    const two = playsAsSaid(game, s, `play:${hand[0]!}:e1`);
    expect(mads(game, two)).toEqual([4, 4]);
    expect(mads(game, playsAsSaid(game, two, `play:${hand[1]!}:e2`))).toEqual([8]);
    const all = against(foes, { hand: ["spark_shower"] }, cards, room);
    const spared = edit(all.s, (es) => void (es.enc.enemies[2]!.hp = 30), all.game);
    expect(mads(all.game, playsAsSaid(all.game, spared, `play:${all.hand[0]!}`))).toEqual([8]);
  });

  it("both down to one hit, nobody is left to go mad and the fight is won", () => {
    const { game, s } = against(foes, { hand: [], cars: ["hot_box"] }, { ...cards, hot_box: { coupled: [wide(10)] } }, ["coyote", "coyote"]);
    expect(endsAsSaid(game, s).said.won).toBe(true);
  });

  it("another kind's fall is nothing to it", () => {
    const { game, s, hand } = against({ ...foes, clown: { hp: 10, data: { at: "alongside" }, cycle: [move("Honk", null, [block(1)])] } }, { hand: ["headbutt"] }, cards, ["clown", "coyote"]);
    expect(mads(game, playsAsSaid(game, s, `play:${hand[0]!}:e1`))).toEqual([0]);
  });
});

describe("the Night Herd", () => {
  const foes = {
    night_rider: { hp: 20, data: { at: "alongside" }, cycle: [move("Shoot", "fist", [hit(11)])] },
    night_herd: { hp: 15, data: { at: "ahead", role: "herd", herd: { stampede: 15, spared: 2 } }, cycle: [move("Mill About", null, [drag(1)])] },
  } as const;
  const room = ["night_rider", "night_herd"];
  const cards: Cards = { headbutt: { cost: 0, played: [one(15)] }, spark_shower: { cost: 0, played: [wide(20)] }, hot_box: { coupled: [one(20)] }, bellows: { coupled: [one(15)] } };
  // The herd's Drag holds the back carriage in every pass, and the rider hits for 11 before it.
  const cowsHome = (s: GameState): number => (s.run.mech?.["train"] as { readonly cows?: number } | undefined)?.cows ?? 0;

  it("felled while a rider stands, it stampedes: she loses 15 health, her Block no help", () => {
    const { game, s, hand } = against(foes, { hand: ["headbutt"] }, cards, room);
    const guarded = edit(s, (es) => void (es.enc.player.block = 30), game);
    const after = playsAsSaid(game, guarded, `play:${hand[0]!}:e2`);
    expect([health(guarded) - health(after), foesIn(game, after).map((f) => f.name)]).toEqual([15, ["Night Rider"]]);
  });

  it("your carriages leave it alone while a rider stands, though it is the weaker, unless your sight is on it", () => {
    const { game, s } = against(foes, { hand: [], cars: ["bellows", "brace"] }, cards, room);
    const { state } = endsAsSaid(game, s);
    expect(foesIn(game, state).map((f) => f.hp)).toEqual([5, 15]);
    const aimed = edit(s, (es, t) => void (t.aim = es.enc.enemies[1]!.uid as number), game);
    const { state: hurt } = endsAsSaid(game, aimed);
    expect(foesIn(game, hurt).map((f) => f.name)).toEqual(["Night Rider"]);
  });

  it("the last rider down, the fight is won, the rest of the pass spares it, and two cows ride into the next fight", () => {
    const { game, s } = against(foes, { hand: [], cars: ["hot_box", "hot_box", "brace"] }, cards, room);
    const r = endTurn(s, "", game);
    const { said } = endsAsSaid(game, s);
    expect([said.won, health(s) - said.daisy.n]).toEqual([true, 11]);
    expect(told(r, "spared", "stampede", "sendOff")).toEqual([["spared", null, 2]]);
    expect(cowsHome(r.state)).toBe(2);
  });

  it("felled by the hit that fells the last rider, it stampedes first, and no cow rides", () => {
    const { game, s } = against(foes, { hand: [], cars: ["hot_box", "brace"] }, { ...cards, hot_box: { coupled: [wide(20)] } }, room);
    const { said, state } = endsAsSaid(game, s);
    expect([said.won, health(s) - said.daisy.n, cowsHome(state)]).toEqual([true, 11 + 15, 0]);
  });

  it("whichever of them stands first in the row", () => {
    const { game, s } = against(foes, { hand: [], cars: ["hot_box", "brace"] }, { ...cards, hot_box: { coupled: [wide(20)] } }, ["night_herd", "night_rider"]);
    const { said } = endsAsSaid(game, s);
    expect([said.won, health(s) - said.daisy.n]).toEqual([true, 11 + 15]);
  });

  it("with no more health than it costs, that stampede is the end of her, and the fight is lost", () => {
    const { game, s } = against(foes, { hand: [], cars: ["hot_box", "brace"] }, { ...cards, hot_box: { coupled: [wide(20)] } }, room);
    const low = edit(s, (es) => void (es.run.hp = 11 + 15), game);
    const { said, state } = endsAsSaid(game, low);
    expect([said.won, said.daisy.falls, state.screen.screen]).toEqual([false, true, "over"]);
  });

  it("the goal line names the riders and not the herd, at any health", () => {
    const { game, s } = against(foes, { hand: [] }, cards, ["night_rider", "night_rider", "night_herd"]);
    for (const hp of [80, 10]) {
      const text = renderObservation(observe(game, edit(s, (es) => void (es.run.hp = hp), game)));
      expect(text).toMatch(/Beat .*Night Rider.* and .*Night Rider.* to win the fight\./);
    }
  });
});

describe("the measuring players and a herd", () => {
  it("the leaf reads the same with the herd hurt or whole, and gone but for the health it cost, so nothing is won by hitting it", () => {
    const { game, s } = against(
      {
        night_rider: { hp: 200, data: { at: "alongside" }, cycle: [move("Shoot", "fist", [hit(11)])] },
        night_herd: { hp: 40, data: { at: "ahead", role: "herd", herd: { stampede: 15, spared: 2 } }, cycle: [move("Mill About", null, [block(1)])] },
      },
      { hand: [], cars: ["hot_box"] },
      { hot_box: { coupled: [one(6)] } },
    );
    const leaf = (rider: number, herd: number): number =>
      evaluate(read(edit(s, (es, t) => {
        es.enc.enemies[0]!.hp = rider;
        es.enc.enemies[1]!.hp = herd;
        if (herd > 0) return;
        // Long gone, its stampede taken.
        es.enc.enemies = es.enc.enemies.slice(0, 1);
        t.fight.notes = {};
      }, game), game));
    expect(leaf(200, 10)).toBeCloseTo(leaf(200, 40), 6);
    expect(leaf(200, 0)).toBeCloseTo(leaf(200, 40), 6);
    expect(leaf(190, 40)).toBeGreaterThan(leaf(200, 40));
  });
});

describe("the badges say the rules", () => {
  const says = (data: Parameters<typeof foeTraitsSay>[0]) => foeTraitsSay(data, () => "a Fence Rider");
  it("each in its own words", () => {
    expect(says({ at: "aboard", mad: 4 })).toEqual(["When another of its kind falls it goes mad, and gains 4 Strength."]);
    expect(says({ at: "alongside", calls: { foe: "rider", hp: 17 } })).toEqual(["It can call in a Fence Rider with 17 health, one at a time."]);
    expect(says({ at: "ahead", role: "herd", herd: { stampede: 15, spared: 2 } })[0]).toMatch(/you lose 15 health.*2 cows ride with you for the rest of the run/);
  });
});
