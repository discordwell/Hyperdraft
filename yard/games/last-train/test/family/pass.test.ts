// The pass and the train itself (mechanics/train/family/pass.ts, foe-words/move.ts): what makes a carriage miss its turn,
// work as if upgraded or do what another does; what counts the carriages and their repeats; what hears a repeat and a
// turn's start and end; what a pass, the lever and the train's length are changed by. Each word stands on a card of the
// test's own, with the sides GROW gives a card that has it.

import { describe, expect, it } from "vitest";
import type { Game, GameEvent, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { legalAction, legalActions, observe, payloadsOf } from "../../../../packages/core/src/index.ts";
import { narrate } from "../../../../packages/protocol/src/index.ts";
import type { CardKey, FittingKey } from "../../content/keys.ts";
import { card } from "../../content/keys.ts";
import type { FoeRows } from "../../content/foes/rows.ts";
import { hit, move, onCar, word } from "../../content/foes/rows.ts";
import type { TrainView } from "../../mechanics/train/view.ts";
import type { Act, Rule } from "../../mechanics/types.ts";
import { TRAIN, at } from "../../mechanics/types.ts";
import { endsAsSaid, playsAsSaid } from "../helpers/ahead.ts";
import type { Sides, Stands, Stood } from "../helpers/own-cards.ts";
import { gameWith as cardsOf, fightWith, inHand, seen } from "../helpers/own-cards.ts";
import { gameOfFoes } from "../helpers/own-foes.ts";
import { act, edit, endTurn, fightOf, flat, play, read, trainIn } from "../helpers/train-fixture.ts";

const hits = (n: number): Act => ({ do: "hit", n });
const guards = (n: number): Act => ({ do: "block", n });
const heats = (n: number): Act => ({ do: "heat", n });

/** The fixture with one foe that has health to last and taps for 1 each turn, so what a carriage does is all there is to see. */
const quiet = gameOfFoes({ post: { name: "Post", role: "regular", hp: 300, data: { at: "ahead" }, cycle: [move("Tap", "club", [hit(1)])] } } satisfies FoeRows);
const gameWith = (kinds: Parameters<typeof cardsOf>[0], fittings: Parameters<typeof cardsOf>[1] = {}, on: Game = quiet): Game => cardsOf(kinds, fittings, on);

/** A fight on a train of six carriages unless the test says another, with some of its state set. */
function stood(game: Game, o: Stands & { readonly flatcars?: number; readonly heat?: number; readonly drag?: number; readonly alight?: readonly number[]; readonly cows?: Readonly<Record<number, number>>; readonly foeHp?: number }): Stood {
  const f = fightWith(game, { foes: "second", ...o });
  const s = edit(
    f.s,
    (es, t) => {
      t.flatcars = o.flatcars ?? 6;
      t.heat = o.heat ?? 0;
      t.drag = o.drag ?? 0;
      // Two turn ends, as for one lit in the player's own turn; a cow count by the carriage.
      for (const n of o.alight ?? []) t.alight[String(f.cars[n - 1])] = 2;
      for (const [n, cows] of Object.entries(o.cows ?? {})) t.cows[String(f.cars[Number(n) - 1])] = cows;
      if (o.foeHp !== undefined) for (const e of es.enc.enemies) e.hp = o.foeHp;
    },
    game,
  );
  return { ...f, s };
}

type Mech = Extract<GameEvent, { readonly e: "mech" }>;
const told = (events: readonly LogEntry[], ev: string): Mech[] => flat(events).filter((e): e is Mech => e.e === "mech" && e.by === TRAIN && e.ev === ev);
/** The carriages an event is about, in order, by number. */
const cars = (events: readonly LogEntry[], ev: string): (number | null)[] => told(events, ev).map((e) => (e.about?.block === undefined ? null : e.about.block + 1));
/** The carriages that activated, in order. */
const fired = (events: readonly LogEntry[]): (number | null)[] => cars(events, "firing");
/** The end of a turn, held to what the page says of it, with its events. */
function ends(game: Game, s: GameState, payload = "") {
  const { said, state } = endsAsSaid(game, s, payload);
  return { said, state, events: endTurn(s, payload, game).events };
}
const view = (game: Game, s: GameState): TrainView => seen(game, s).mech![TRAIN] as unknown as TrainView;
const chip = (game: Game, s: GameState, flatcar: number): string => view(game, s).flatcars[flatcar - 1]!.chip;
const encOf = (game: Game, s: GameState) => read(s, game).enc;
const handOf = (game: Game, s: GameState): number[] => encOf(game, s).piles.hand.map((h) => h.uid as number);
const foeHp = (game: Game, s: GameState): number => encOf(game, s).enemies[0]!.hp;
const lay = (game: Game, s: GameState, uid: number, on: number): GameState => act(s, `mech:train:lay:${uid}@${on}`, game).state;
const words = (game: Game, s: GameState, uid: number): string => inHand(game, s, uid).text;
/** A game whose fitting `ash_pan` has these rules. */
const bolts = (...rules: Rule[]): Partial<Record<FittingKey, readonly Rule[]>> => ({ ash_pan: rules });
const PAN: { readonly fittings: readonly FittingKey[] } = { fittings: ["ash_pan"] };

// The carriages most of these stand beside: a hitter, a guard and a heater whose sides tell a carriage upgraded.
const PLAIN: Partial<Record<CardKey, Sides>> = { steam_hammer: { coupled: [hits(4)] } };

// ---- a carriage that misses its turn -----------------------------------------------------------------------------------

describe("Emergency Brake: the carriage behind sits out this pass", () => {
  const game = gameWith({ ...PLAIN, brace: { coupled: [guards(6), { do: "sitOut", who: "behind" }] } });

  it("stops the one behind in each pass, a Highball's too, and only for that pass", () => {
    const { s } = stood(game, { hand: [], cars: ["brace", "steam_hammer", "headbutt"], energy: 2 });
    const { said, state, events } = ends(game, s, ":hb");
    expect(fired(events)).toEqual([1, 3, 1, 3]);
    expect([cars(events, "rest"), said.rests, said.sitsOut]).toEqual([[2, 2], [2], []]);
    // Its turn is missed and over: nothing holds it now.
    expect([view(game, state).flatcars[1]!.sits, chip(game, state, 2)]).toEqual([null, "Deal 4 damage."]);
  });

  it("only takes the turn of its own: another card still activates it, and it hears what it listens to", () => {
    const more = gameWith({ brace: { coupled: [guards(6), { do: "sitOut", who: "behind" }] }, steam_hammer: { coupled: [hits(4), { do: "on", hears: "dealt", who: "others", then: [heats(1)] }] }, headbutt: { coupled: [hits(2), { do: "activate", who: "ahead" }] } });
    const { s } = stood(more, { hand: [], cars: ["brace", "steam_hammer", "headbutt"] });
    const { state, events } = ends(more, s);
    expect(fired(events)).toEqual([1, 3, 2]);
    expect(view(more, state).heat).toBe(1);
  });

  it("does nothing to one whose turn has come, and stops it once however often the brake activates", () => {
    // The back carriage sets the brake off again, once the pass is past the one behind it.
    const late = gameWith({ ...PLAIN, brace: { coupled: [guards(6), { do: "sitOut", who: "behind" }] }, headbutt: { coupled: [{ do: "activate", who: "front" }] } });
    const { s } = stood(late, { hand: [], cars: ["brace", "steam_hammer", "headbutt"] });
    const { state, events } = ends(late, s);
    expect(fired(events)).toEqual([1, 3, 1]);
    expect(trainIn(state, late).resting).toEqual([]);
    const alight = stood(game, { hand: [], cars: ["brace", "steam_hammer"], alight: [1] });
    const after = ends(game, alight.s);
    expect(fired(after.events)).toEqual([1, 1]);
    expect(trainIn(after.state, game).resting).toEqual([]);
  });

  it("laid, it stops the next pass's turn, and its chip and the page say so", () => {
    const { s, hand } = stood(game, { hand: ["brace"], cars: ["headbutt", "steam_hammer"], energy: 3 });
    const two = edit(s, (_es, t) => void ((t.cars = { "1": t.cars["1"]!, "3": t.cars["2"]! })), game);
    const { said, events } = ends(game, two, `${hand[0]!}@2:hb`);
    // It couples and activates, then neither the Highball nor the next turn's pass comes to the one behind.
    expect(fired(events)).toEqual([2, 1, 2, 1, 2]);
    expect(said.rests).toEqual([3]);
  });

  it("forgets one that is destroyed before its turn comes", () => {
    const gone = gameWith({ brace: { coupled: [{ do: "sitOut", who: "behind" }, { do: "destroy", who: "behind", to: "hand" }] } });
    const { s } = stood(gone, { hand: [], cars: ["brace", "headbutt", "headbutt"] });
    const { state } = ends(gone, s);
    expect([trainIn(state, gone).resting, Object.keys(trainIn(state, gone).cars)]).toEqual([[], ["1", "3"]]);
  });
});

describe("Buffalo Gun: deal 18 damage; it sits out the next pass", () => {
  const gun: Sides = { coupled: [hits(18), { do: "sitOut", who: "self" }] };
  const game = gameWith({ steam_hammer: gun });

  it("fires in every other pass, and between them its carriage says which one it misses", () => {
    const { s } = stood(game, { hand: [], cars: ["steam_hammer"] });
    const one = ends(game, s);
    expect(fired(one.events)).toEqual([1]);
    expect([view(game, one.state).flatcars[0]!.sits, chip(game, one.state, 1)]).toEqual(["rest", "Sits out: the next pass only."]);
    const two = ends(game, one.state);
    expect([fired(two.events), two.said.rests, chip(game, two.state, 1)]).toEqual([[], [1], "Deal 18 damage. It sits out the next pass."]);
    expect(fired(ends(game, two.state).events)).toEqual([1]);
  });

  it("sits out a Highball as it would the turn's pass, and the Highball's price counts it out", () => {
    const { s } = stood(game, { hand: [], cars: ["steam_hammer", "headbutt", "headbutt"] });
    const next = ends(game, s).state;
    expect(payloadsOf(game).name(":hb", () => "", read(next, game))).toContain("(1 energy, 2 Cinders)");
    const { events } = ends(game, next, ":hb");
    expect(fired(events)).toEqual([2, 3, 1, 2, 3]);
  });

  it("alight, it has both its shots in the pass and then sits out one", () => {
    const { s } = stood(game, { hand: [], cars: ["steam_hammer"], alight: [1] });
    const one = ends(game, s);
    expect([foeHp(game, s) - foeHp(game, one.state), trainIn(one.state, game).resting.length]).toEqual([36, 1]);
    expect(chip(game, one.state, 1)).toBe("Sits out: the next pass only. Alight: it burns up as this turn ends.");
  });

  it("set off before its own turn, it still has that turn, and misses the next pass's", () => {
    const early = gameWith({ steam_hammer: gun, headbutt: { coupled: [hits(1), { do: "activate", who: "behind" }] } });
    const { s } = stood(early, { hand: [], cars: ["headbutt", "steam_hammer"] });
    const one = ends(early, s);
    expect(fired(one.events)).toEqual([1, 2, 2]);
    expect(fired(ends(early, one.state).events)).toEqual([1, 2]);
  });

  it("stops the pass going on where its shot fells the last foe", () => {
    const { s } = stood(game, { hand: [], cars: ["steam_hammer", "headbutt"], foeHp: 5, energy: 2 });
    const { said } = endsAsSaid(game, s, ":hb");
    expect([said.won, said.cars.map((c) => c.flatcar)]).toEqual([true, [1]]);
  });
});

// ---- a carriage that works as if upgraded ----------------------------------------------------------------------------

describe("Tune-Up", () => {
  it("played: your front carriage works as if upgraded for this fight, and it stays so when it couples again", () => {
    const game = gameWith({ coal_shovel: { cost: 0, played: [{ do: "tune", who: "front" }, { do: "draw", n: 1 }] } });
    const { s, hand, cars: on } = stood(game, { hand: ["coal_shovel", "coal_shovel"], cars: ["headbutt", "headbutt"] });
    expect(words(game, s, hand[0]!)).toContain("Play: Your front carriage works as if upgraded for this fight. Draw a card.");
    const tuned = playsAsSaid(game, s, `play:${hand[0]!}`);
    expect([chip(game, tuned, 1), chip(game, tuned, 2)]).toEqual(["Deal 3 damage.", "Deal 2 damage."]);
    expect(told(play(s, hand[0]!, null, game).events, "tuned")).toHaveLength(1);
    // One already so is told nothing new.
    expect(told(play(tuned, hand[1]!, null, game).events, "tuned")).toEqual([]);
    const { state } = ends(game, tuned);
    expect(foeHp(game, tuned) - foeHp(game, state)).toBe(3 + 2);
    // Off the train and laid again: its words there are the upgraded ones before it couples.
    const back = edit(state, (es, t) => {
      delete t.cars["1"];
      es.enc.piles.exhausted = es.enc.piles.exhausted.filter((u) => u !== on[0]);
      es.enc.piles.hand.push({ uid: on[0]!, paired: false });
    }, game);
    expect(chip(game, lay(game, back, on[0]!, 1), 1)).toBe("Deal 3 damage.");
  });

  it("coupled: the carriage ahead works as if upgraded while it rides there, and two of them add nothing more", () => {
    const game = gameWith({ steam_hammer: { coupled: [{ do: "while", what: "tuned", who: "ahead" }] }, buckshot: { coupled: [{ do: "while", what: "tuned", who: "sides" }] } });
    const { s } = stood(game, { hand: [], cars: ["headbutt", "steam_hammer", "headbutt", "buckshot", "headbutt"] });
    expect([1, 2, 3, 4, 5].map((f) => chip(game, s, f))).toEqual(["Deal 3 damage.", "Carriage 1 works as if upgraded.", "Deal 3 damage.", "The carriages on either side work as if upgraded.", "Deal 3 damage."]);
    const { state } = ends(game, s);
    expect(foeHp(game, s) - foeHp(game, state)).toBe(9);
    const off = edit(s, (_es, t) => void delete t.cars["2"], game);
    expect(chip(game, off, 1)).toBe("Deal 2 damage.");
  });
});

// ---- a copy, and a carriage that does what another does --------------------------------------------------------------

describe("Copycow played: a copy of your front carriage's card in your hand this fight", () => {
  const game = gameWith({ coal_shovel: { cost: 0, played: [{ do: "copy", who: "front", n: 2 }] } });

  it("puts them in the hand at the tier printed on it, there for the fight alone", () => {
    const { s, hand } = stood(game, { hand: ["coal_shovel"], cars: ["headbutt", "brace"] });
    expect(words(game, s, hand[0]!)).toContain("Play: Put 2 copies of your front carriage's card in your hand. They last only this fight.");
    const after = playsAsSaid(game, s, `play:${hand[0]!}`);
    const made = handOf(game, after).map((uid) => read(after, game).run.deck[uid as never]!);
    expect(made.map((c) => [c.card, c.tier, c.lifetime])).toEqual([["headbutt", 0, "encounter"], ["headbutt", 0, "encounter"]]);
  });

  it("does nothing on an empty train", () => {
    const { s, hand } = stood(game, { hand: ["coal_shovel"] });
    expect(handOf(game, play(s, hand[0]!, null, game).state)).toEqual([]);
  });
});

describe("Copycow coupled: does what the carriage ahead of it does", () => {
  const mirror: Sides = { coupled: [{ do: "while", what: "mirror", n: 1 }] };

  it("with its own cows, and its chip says what that is now", () => {
    const game = gameWith({ steam_hammer: mirror });
    const { s } = stood(game, { hand: [], cars: ["headbutt", "steam_hammer", "steam_hammer"], cows: { 1: 1, 2: 3 } });
    expect([2, 3].map((f) => chip(game, s, f))).toEqual(["Does what carriage 1 does: Deal 5 damage.", "Does what carriage 1 does: Deal 2 damage."]);
    const { state, events } = ends(game, s);
    expect(told(events, "fire").map((e) => e.n)).toEqual([3, 5, 2]);
    // The one ahead changes, and so does what it does.
    const other = edit(state, (_es, t) => void ([t.cars["1"], t.cars["2"]] = [t.cars["2"]!, t.cars["1"]!]), game);
    expect([1, 2].map((f) => chip(game, other, f))).toEqual(["No carriage ahead of it, so it does nothing.", "Deal 3 damage."]);
    expect(told(ends(game, other).events, "fire").map((e) => e.n)).toEqual([0, 3, 2]);
  });

  it("twice, upgraded: and one behind it does it as often", () => {
    const game = gameWith({ steam_hammer: { coupled: [{ do: "while", what: "mirror", n: 2 }] }, buckshot: mirror });
    const { s } = stood(game, { hand: [], cars: ["headbutt", "steam_hammer", "buckshot"] });
    expect([2, 3].map((f) => chip(game, s, f))).toEqual(["Does what carriage 1 does, twice: Deal 2 damage.", "Does what carriage 1 does, twice: Deal 2 damage."]);
    expect(told(ends(game, s).events, "fire").map((e) => e.n)).toEqual([2, 4, 4]);
  });

  it("hears and holds what the one ahead does, and answers its own loss from where it stood", () => {
    const snaps = gameOfFoes({ snap: { name: "Snap", role: "regular", hp: 300, data: { at: "alongside" }, cycle: [move("Snap", "bite", [onCar(12, "car:rear")])] } });
    const game = gameWith({ steam_hammer: mirror, double_shift: { coupled: [{ do: "on", hears: "lost", who: "self", then: [{ do: "activate", who: "others" }] }, { do: "while", what: "hitsMore", n: 1 }] } }, {}, snaps);
    const { s } = stood(game, { hand: [], cars: ["headbutt", "double_shift", "steam_hammer"] });
    const { said, events } = ends(game, s);
    // The Copycow is destroyed: every other carriage activates, the front one for 2 and 1 more by the hold still standing.
    expect(cars(events, "loose")).toEqual([3]);
    expect(said.cars.filter((c) => c.when === "foes").map((c) => [c.flatcar, c.deals.map((d) => d.n)])).toEqual([[1, [3]], [2, []]]);
  });

  it("behind a Coupling Rod it is one: it sets off no rod a rod set off, and the pass ends", () => {
    const game = gameWith({ steam_hammer: mirror });
    const { s } = stood(game, { hand: [], cars: ["headbutt", "coupling_rod", "steam_hammer", "headbutt"] });
    const { events } = ends(game, s);
    expect(fired(events).length).toBeLessThan(12);
  });

  it("behind a Tune-Up it tunes from its own place", () => {
    const game = gameWith({ steam_hammer: mirror, buckshot: { coupled: [{ do: "while", what: "tuned", who: "sides" }] } });
    const { s } = stood(game, { hand: [], cars: ["headbutt", "buckshot", "steam_hammer", "headbutt"] });
    expect([1, 4].map((f) => chip(game, s, f))).toEqual(["Deal 3 damage.", "Deal 3 damage."]);
  });

  it("behind a dead carriage it does nothing", () => {
    const game = gameWith({ steam_hammer: mirror });
    const { s } = stood(game, { hand: ["cinder"], cars: ["headbutt", "steam_hammer"] });
    const dead = edit(s, (es, t) => {
      const cinder = es.enc.piles.hand.pop()!.uid;
      es.enc.piles.exhausted.push(cinder);
      t.cars["1"] = cinder;
    }, game);
    expect(told(ends(game, dead).events, "fire").map((e) => e.n)).toEqual([0]);
  });
});

// ---- Drag ------------------------------------------------------------------------------------------------------------

describe("Release the Brakes, and a Drag that doesn't stick", () => {
  it("played, it clears every Drag, and says how much came off; with none it says nothing", () => {
    const game = gameWith({ coal_shovel: { cost: 0, played: [{ do: "drag", n: "none" }, guards(4)] } });
    const { s, hand } = stood(game, { hand: ["coal_shovel"], cars: ["headbutt", "headbutt"], drag: 2 });
    expect(words(game, s, hand[0]!)).toContain("Play: Clear your Drag and gain 4 Block.");
    playsAsSaid(game, s, `play:${hand[0]!}`);
    const { state, events } = play(s, hand[0]!, null, game);
    expect([view(game, state).drag, told(events, "eased").map((e) => e.n), encOf(game, state).player.block]).toEqual([0, [2], 4]);
    expect(told(play(edit(s, (_es, t) => void (t.drag = 0), game), hand[0]!, null, game).events, "eased")).toEqual([]);
  });

  it("coupled, it lets the next one of those Drag holds back into the same pass", () => {
    const game = gameWith({ brace: { coupled: [{ do: "drag", n: -1 }, guards(2)] } });
    const { s } = stood(game, { hand: [], cars: ["brace", "headbutt", "headbutt"], drag: 2 });
    const { said, state, events } = ends(game, s);
    expect([fired(events), view(game, state).drag, said.sitsOut]).toEqual([[1, 2], 1, [3]]);
    expect(fired(ends(game, state).events)).toEqual([1, 2, 3]);
  });

  it("Butter Dish: the first 2 Drag each fight don't stick, whoever lays them", () => {
    const debt: Rule = { do: "on", hears: "fight", then: [{ do: "drag", n: 1 }] };
    const drags = gameOfFoes({ drags: { name: "Drags", role: "regular", hp: 300, data: { at: "ahead" }, cycle: [move("Lay", null, [word("drag", 2)])] } });
    const game = gameWith({}, bolts({ do: "while", what: "dragSlips", n: 2 }, debt), drags);
    const { s } = fightWith(game, { hand: [], cars: ["headbutt"], foes: "second", ...PAN });
    expect(view(game, s).drag).toBe(0);
    const one = ends(game, s);
    expect([one.said.drag, one.said.acts[0]!.drag, view(game, one.state).drag]).toEqual([1, 1, 1]);
    expect(view(game, ends(game, one.state).state).drag).toBe(3);
    expect(view(game, fightWith(gameWith({}, bolts(debt), drags), { hand: [], foes: "second", ...PAN }).s).drag).toBe(1);
  });
});

// ---- what counts the carriages and their repeats --------------------------------------------------------------------------

describe("the repeats of one carriage", () => {
  it("Switchback: 2 Block, and 2 more for each time it has repeated this turn, its cows in each number", () => {
    const game = gameWith({ brace: { coupled: [{ do: "block", n: 2, per: "ownRepeats", plus: 2 }] }, headbutt: { coupled: [{ do: "activate", who: "ahead" }] } });
    const { s } = stood(game, { hand: [], cars: ["brace", "headbutt"], energy: 2 });
    const { said } = ends(game, s, ":hb");
    // The Highball: 2, then 4 as the one behind sets it off. The next turn counts from none again.
    expect(said.cars.filter((c) => c.flatcar === 1).map((c) => [c.when, c.block])).toEqual([["highball", 2], ["highball", 4], ["pass", 2], ["pass", 4]]);
    const cow = ends(game, stood(game, { hand: [], cars: ["brace", "headbutt"], cows: { 1: 1 } }).s);
    expect(cow.said.cars.filter((c) => c.flatcar === 1).map((c) => c.block)).toEqual([3, 6]);
  });

  it("Crankshaft: 3 damage, doubled each time it repeats, on its alight second and its Highball too", () => {
    const game = gameWith({ steam_hammer: { coupled: [{ do: "hit", n: 3, doubles: "ownRepeats" }] } });
    const { s } = stood(game, { hand: [], cars: ["steam_hammer"], energy: 3 });
    const { said } = ends(game, s, ":wo");
    expect(said.cars.filter((c) => c.when !== "burnUp").map((c) => c.deals.map((d) => d.n))).toEqual([[3], [6], [3], [6]]);
    // A cow is in the number before it doubles.
    const cow = ends(game, stood(game, { hand: [], cars: ["steam_hammer"], alight: [1], cows: { 1: 2 } }).s);
    expect(cow.said.cars.map((c) => c.deals.map((d) => d.n))).toEqual([[5], [10]]);
  });

  it("Crankshaft played: 4 damage, doubled for each time your front carriage has repeated this turn", () => {
    const game = gameWith({ steam_hammer: { cost: 0, played: [{ do: "hit", n: 4, doubles: "frontRepeats" }] }, coal_shovel: { cost: 0, played: [{ do: "activate", who: "front" }] } });
    const { s, hand } = stood(game, { hand: ["steam_hammer", "coal_shovel", "coal_shovel"], cars: ["brace", "headbutt"] });
    const now = (state: GameState): number => foeHp(game, state) - foeHp(game, playsAsSaid(game, state, `play:${hand[0]!}:e${encOf(game, state).enemies[0]!.uid}`));
    expect(now(s)).toBe(4);
    const once = play(s, hand[1]!, null, game).state;
    expect(now(once)).toBe(4);
    expect(now(play(once, hand[2]!, null, game).state)).toBe(8);
  });

  it("a repeat heard can count the times that carriage has activated this turn, the repeat among them", () => {
    const game = gameWith({ salvage_crew: { coupled: [{ do: "on", hears: "repeat", then: [{ do: "heat", n: 1, per: "itsFires" }] }] }, headbutt: { coupled: [{ do: "activate", who: "front", times: 2 }] } });
    const { s } = stood(game, { hand: [], cars: ["brace", "headbutt", "salvage_crew"] });
    expect(chip(game, s, 3)).toBe("Whenever a carriage repeats, generate 1 Heat for each time it has activated this turn.");
    // The front carriage's second activation makes 2, its third 3.
    expect(ends(game, s).said.heat.n).toBe(5);
  });
});

describe("what counts the carriages", () => {
  it("Perpetual Mootion and Circle the Wagons: for each carriage on your train, one with a card laid this turn too, which then stays laid", () => {
    const game = gameWith({ coal_shovel: { cost: 0, played: [{ do: "block", n: 3, per: "cars" }, { do: "draw", n: 1, per: "cars" }] } });
    const { s, hand } = stood(game, { hand: ["coal_shovel", "headbutt"], cars: ["headbutt", "headbutt"] });
    expect(words(game, s, hand[0]!)).toContain("Play: Gain 3 Block for each loaded carriage. Draw a card for each loaded carriage.");
    const laid = lay(game, s, hand[1]!, 3);
    const after = playsAsSaid(game, laid, `play:${hand[0]!}`);
    expect([encOf(game, after).player.block, handOf(game, after).length]).toEqual([9, 3]);
    expect(legalAction(game, after, `mech:train:lift:${hand[1]!}`)).toBeNull();
    // On an empty train both are nothing.
    const none = stood(game, { hand: ["coal_shovel"] });
    expect(encOf(game, playsAsSaid(game, none.s, `play:${none.hand[0]!}`)).player.block).toBe(0);
  });

  it("Full Freight: 5 damage, or 11 with every carriage loaded, whether coupled or laid this turn", () => {
    const freight = (low: number, high: number): Act => ({ do: "if", when: { count: "full" }, then: [hits(high)], else: [hits(low)] });
    const game = gameWith({ steam_hammer: { cost: 0, played: [freight(12, 22)], coupled: [freight(5, 11)] } });
    const { s, hand } = stood(game, { hand: ["steam_hammer", "headbutt"], cars: ["steam_hammer", "brace"], flatcars: 3 });
    expect(words(game, s, hand[0]!)).toBe("Play: Deal 12 damage; 22 if every carriage is loaded. Couple for 1: Deal 5 damage; 11 if every carriage is loaded.");
    const foe = encOf(game, s).enemies[0]!.uid;
    const at22 = lay(game, s, hand[1]!, 3);
    expect([s, at22].map((x) => foeHp(game, x) - foeHp(game, playsAsSaid(game, x, `play:${hand[0]!}:e${foe}`)))).toEqual([12, 22]);
    expect(ends(game, s).said.cars[0]!.deals.map((d) => d.n)).toEqual([5]);
    expect(ends(game, at22).said.cars.find((c) => c.when === "pass")!.deals.map((d) => d.n)).toEqual([11]);
  });

  it("Buffer Stop: 2 Block, or 5 on your back carriage, as it couples behind the rest or once the one behind is gone", () => {
    const game = gameWith({ brace: { coupled: [{ do: "if", when: { count: "atBack" }, then: [guards(5)], else: [guards(2)] }] } });
    const { s, hand } = stood(game, { hand: ["brace"], cars: ["brace", "headbutt"], energy: 1 });
    expect(chip(game, s, 1)).toBe("Gain 2 Block; 5 if this is your back carriage.");
    const { said } = ends(game, s, `${hand[0]!}@3`);
    expect(said.cars.filter((c) => c.flatcar !== 2).map((c) => [c.when, c.flatcar, c.block])).toEqual([["laid", 3, 5], ["pass", 1, 2], ["pass", 3, 5]]);
  });
});

// ---- what is heard ---------------------------------------------------------------------------------------------------------

describe("a carriage repeats", () => {
  it("Ratchet, Governor, Barn Dance and Time Clock each hear a repeat, whatever makes it, and a first activation is none", () => {
    const game = gameWith(
      {
        steam_hammer: { coupled: [{ do: "on", hears: "repeat", then: [hits(2)] }] },
        dining_car: { coupled: [{ do: "on", hears: "repeat", first: 1, then: [{ do: "energy", n: 1 }, { do: "draw", n: 1 }] }] },
      },
      bolts({ do: "on", hears: "repeat", nth: [4], then: [heats(7)] }),
    );
    const kinds: CardKey[] = ["headbutt", "steam_hammer", "dining_car"];
    const { s } = stood(game, { hand: [], cars: kinds, energy: 3, ...PAN });
    const plain = ends(game, s);
    expect([plain.said.cars.flatMap((c) => c.deals.map((d) => d.n)), plain.said.heat.n]).toEqual([[2], 0]);
    // Wide open: each of the three activates twice in the lever's pass and twice in the next turn's.
    const wide = ends(game, s, ":wo");
    expect(told(wide.events, "fire").length).toBe(12);
    expect(wide.said.next).toMatchObject({ draw: 1, energy: 1 });
    // Its three repeats in the lever's pass, and the three of the next turn, which counts again: neither has a fourth.
    expect(wide.said.heat.n).toBe(0);
  });

  it("the fourth repeat of a turn is the one a Time Clock pays for", () => {
    const game = gameWith({ coal_shovel: { cost: 0, played: [{ do: "activate", who: "front", times: 6 }] } }, bolts({ do: "on", hears: "repeat", nth: [4], then: [{ do: "energy", n: 1 }] }));
    const { s, hand } = stood(game, { hand: ["coal_shovel"], cars: ["brace"], energy: 0, ...PAN });
    const { state, events } = play(s, hand[0]!, null, game);
    expect(encOf(game, state).player.energy).toBe(1);
    // The sixth activation this turn is its fifth repeat, so the energy came before the last one was told.
    expect(flat(events).findIndex((e) => e.e === "energy")).toBeLessThan(flat(events).findLastIndex((e) => e.e === "mech" && e.ev === "firing"));
  });

  it("Barn Dance: a cow climbs aboard the one that repeats, before its next activation", () => {
    const game = gameWith({ salvage_crew: { coupled: [{ do: "on", hears: "repeat", then: [{ do: "cows", who: "heard", n: 1 }] }] } });
    const { s } = stood(game, { hand: [], cars: ["salvage_crew", "headbutt"], alight: [2] });
    const { state } = ends(game, s);
    expect(view(game, state).flatcars.map((f) => f.cows).slice(0, 2)).toEqual([0, 1]);
  });
});

describe("a turn starts and ends", () => {
  it("a fitting that hears each turn start does its work once the hand is drawn and before the pass", () => {
    const game = gameWith({ steam_hammer: { coupled: [{ do: "spend", n: 2, then: [hits(9)] }] } }, bolts({ do: "on", hears: "turnStart", then: [{ do: "multiply", what: "heat", by: 2 }] }));
    const { s } = stood(game, { hand: [], cars: ["steam_hammer"], heat: 1, ...PAN });
    const { said } = ends(game, s);
    expect([said.cars[0]!.deals.map((d) => d.n), said.heat.n]).toEqual([[9], 0]);
  });

  it("one that hears the fight's first turn alone never answers again", () => {
    const game = gameWith({}, bolts({ do: "on", hears: "turnStart", first: 1, inFight: true, then: [heats(3)] }));
    const { s } = fightWith(game, { hand: [], foes: "second", ...PAN });
    expect(view(game, s).heat).toBe(3);
    expect(ends(game, s).said.heat.n).toBe(3);
  });

  it("Overtime: at the end of your turn the carriage ahead activates, Drag or no, and what it draws and gains waits for the next turn", () => {
    const game = gameWith({ steam_hammer: { coupled: [{ do: "on", hears: "turnEnd", then: [{ do: "activate", who: "ahead" }] }] }, salvage_crew: { coupled: [{ do: "draw", n: 1 }, { do: "energy", n: 1 }] } });
    const { s } = stood(game, { hand: [], cars: ["salvage_crew", "steam_hammer"], drag: 2 });
    const { said, state } = ends(game, s);
    expect(said.cars.map((c) => [c.when, c.flatcar])).toEqual([["end", 1]]);
    expect([said.next, encOf(game, state).player.energy, handOf(game, state).length]).toEqual([{ draw: 1, energy: 1, block: 0, back: 0 }, 4, 6]);
  });

  it("two Overtimes each have the one ahead, and a turn's end inside it goes round no more", () => {
    const game = gameWith({ steam_hammer: { coupled: [hits(1), { do: "on", hears: "turnEnd", then: [{ do: "activate", who: "ahead" }] }] } });
    const { s } = stood(game, { hand: [], cars: ["headbutt", "steam_hammer", "steam_hammer"] });
    expect(ends(game, s).said.cars.filter((c) => c.when === "end").map((c) => c.flatcar)).toEqual([1, 2]);
  });
});

// ---- the pass itself -------------------------------------------------------------------------------------------------------

describe("what a fitting makes of the pass", () => {
  it("alight carriages activate three times each pass, and the page says the number", () => {
    const game = gameWith({}, bolts({ do: "while", what: "alightTimes", n: 3 }));
    const { s } = stood(game, { hand: [], cars: ["headbutt", "headbutt"], alight: [2], ...PAN });
    expect(chip(game, s, 2)).toBe("Deal 2 damage. Alight: it activates three times each pass, and burns up as your next turn ends.");
    expect(fired(ends(game, s).events)).toEqual([1, 2, 2, 2]);
  });

  it("a carriage with a foe aboard activates all the same, and its hit can still go to the one aboard", () => {
    const works: Rule = { do: "while", what: "worksBoarded" };
    const kinds: Partial<Record<CardKey, Sides>> = { steam_hammer: { coupled: [{ do: "hit", n: 4, to: "aboard" }] } };
    const aboard = (game: Game) => {
      const { s } = stood(game, { hand: [], cars: ["headbutt", "steam_hammer"], ...PAN });
      const uid = encOf(game, s).enemies[0]!.uid as number;
      return edit(s, (_es, t) => void (t.boarders["2"] = uid), game);
    };
    const without = gameWith(kinds, bolts());
    const held = aboard(without);
    expect([view(without, held).flatcars[1]!.sits, fired(ends(without, held).events)]).toEqual(["boarder", [1]]);
    const game = gameWith(kinds, bolts(works));
    const s = aboard(game);
    const { said, events } = ends(game, s);
    expect([view(game, s).flatcars[1]!.boarded, view(game, s).flatcars[1]!.sits, said.sitsOut]).toEqual([true, null, []]);
    expect([fired(events), said.cars.map((c) => c.deals.map((d) => d.n))]).toEqual([[1, 2], [[2], [4]]]);
  });

  it("a Highball makes one more pass, drops the Cinders of one, and holds Drag off for both", () => {
    const game = gameWith({}, bolts({ do: "while", what: "morePasses", n: 1 }));
    const plain = gameWith({}, bolts());
    const thrown = (g: Game) => {
      const { s } = stood(g, { hand: [], cars: ["headbutt", "headbutt"], energy: 2, drag: 1, ...PAN });
      const { said, events } = ends(g, s, ":hb");
      return [said.cinders, fired(events)];
    };
    const [cinders] = thrown(plain);
    expect(thrown(plain)).toEqual([cinders, [1, 2, 1, 2]]);
    expect(thrown(game)).toEqual([cinders, [1, 2, 1, 2, 1, 2]]);
  });

  it("the pass after stops where the last foe falls, and one carriage's rest is one pass's", () => {
    const game = gameWith({ steam_hammer: { coupled: [hits(18), { do: "sitOut", who: "self" }] } }, bolts({ do: "while", what: "morePasses", n: 1 }));
    const { s } = stood(game, { hand: [], cars: ["steam_hammer", "headbutt"], energy: 2, ...PAN });
    // The Highball's first pass, its second, and the next turn's.
    expect(fired(ends(game, s, ":hb").events)).toEqual([1, 2, 2, 1, 2]);
    const last = stood(game, { hand: [], cars: ["steam_hammer", "headbutt"], energy: 2, foeHp: 21, ...PAN });
    const { said } = endsAsSaid(game, last.s, ":hb");
    expect([said.won, said.cars.map((c) => c.flatcar)]).toEqual([true, [1, 2, 2]]);
  });

  it("with no Wide open, the lever is not offered and is refused if asked for", () => {
    const game = gameWith({}, bolts({ do: "while", what: "noWideOpen" }));
    const levers = (g: Game): string[] => {
      const { s } = stood(g, { hand: [], cars: ["headbutt"], energy: 3, ...PAN });
      return legalActions(g, s).flatMap((a) => (a.action.t === "endTurn" && typeof a.action.payload === "string" ? [a.action.payload] : []));
    };
    expect(levers(gameWith({}, bolts())).some((p) => p.endsWith(":wo"))).toBe(true);
    expect(levers(game).some((p) => p.endsWith(":wo"))).toBe(false);
    expect(levers(game).some((p) => p.endsWith(":hb"))).toBe(true);
    const { s } = stood(game, { hand: [], cars: ["headbutt"], energy: 3, ...PAN });
    expect(legalAction(game, s, "endTurn::wo")).toBeNull();
  });
});

describe("Long Siding: two empty boxcars ride at the back in every fight", () => {
  const siding: Rule = { do: "while", what: "boxcars", n: 2 };
  type Mark = "car:rear" | "car:front";
  const foes = (...does: readonly ReturnType<typeof hit>[]) => gameOfFoes({ post: { name: "Post", role: "regular", hp: 300, data: { at: "ahead" }, cycle: [move("Tap", "club", does)] } });
  /** A fight as it starts, the boxcars where the fight put them, with these cards of hers coupled from the front and these in the hand. */
  function begun(game: Game, on: readonly CardKey[] = [], hand: readonly CardKey[] = [], opts: Parameters<typeof fightOf>[2] = {}) {
    const deck: CardKey[] = [...on, ...hand, ...Array.from({ length: 10 }, (): CardKey => "brace")];
    const out = { hand: [] as number[] };
    const s = edit(
      fightOf("second", deck, { game, fittings: ["ash_pan"], ...opts }),
      (es, t) => {
        const { piles } = es.enc;
        const left = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen];
        const take = (k: CardKey) => left.splice(left.findIndex((u) => es.run.deck[u]!.card === card(k)), 1)[0]!;
        const cars = on.map(take);
        const held = hand.map(take);
        cars.forEach((uid, n) => void (t.cars[String(n + 1)] = uid));
        t.order = [...t.order, ...cars];
        piles.exhausted.push(...cars);
        piles.hand = held.map((uid) => ({ uid, paired: false }));
        piles.unseen = [];
        piles.window = left;
        out.hand = held as number[];
      },
      game,
    );
    return { s, ...out };
  }
  const keys = (game: Game, s: GameState): (string | null)[] => view(game, s).flatcars.map((f) => f.card?.key ?? null);

  it("on two places more than the train has, each a dead carriage from the start", () => {
    const plain = view(quiet, begun(gameWith({}, bolts())).s).flatcars.length;
    const game = gameWith({}, bolts(siding));
    const { s } = begun(game);
    expect(keys(game, s)).toEqual([...Array.from({ length: plain }, () => null), "boxcar", "boxcar"]);
    expect([view(game, s).free, chip(game, s, plain + 2)]).toEqual([plain, "A dead carriage."]);
  });

  it("they have no turn in a pass and add nothing to a Highball's price, and they count as carriages", () => {
    const game = gameWith({ coal_shovel: { cost: 0, played: [{ do: "block", n: 3, per: "cars" }] } }, bolts(siding));
    const { s, hand } = begun(game, ["headbutt"], ["coal_shovel"]);
    const { events, said } = ends(game, s, ":hb");
    expect([fired(events), said.cinders]).toEqual([[1, 1], ends(gameWith({}, bolts()), begun(gameWith({}, bolts()), ["headbutt"]).s, ":hb").said.cinders]);
    expect(encOf(game, playsAsSaid(game, s, `play:${hand[0]!}`)).player.block).toBe(9);
  });

  it("one takes the hit aimed at her back carriage, and is gone for the fight: in no hand, no pile, on no hook", () => {
    const game = gameWith({}, bolts(siding), foes(onCar(8, "car:rear" satisfies Mark), hit(1)));
    const { s } = begun(game, ["headbutt"]);
    const last = keys(game, s).length;
    const box = trainIn(s, game).cars[String(last)]!;
    const { state, events } = ends(game, s);
    expect([cars(events, "loose"), keys(game, state)]).toEqual([[last], keys(game, s).slice(0, -1)]);
    const { hand, discard } = encOf(game, state).piles;
    expect([hand.map((h) => h.uid as number), discard as readonly number[], trainIn(state, game).hook].some((pile) => pile.includes(box))).toBe(false);
    // Said as the carriage it is, never as a card of hers.
    const lines = narrate(events, observe(game, s), observe(game, state));
    expect(lines.filter((l) => /boxcar/i.test(l))).toEqual([]);
    expect(lines.some((l) => l.includes(`Carriage ${last} is destroyed.`))).toBe(true);
    // Both gone, the next hit is for a carriage of hers.
    const two = ends(game, state).state;
    expect([keys(game, two).includes("boxcar"), cars(ends(game, two).events, "loose")]).toEqual([false, [1]]);
  });

  it("one that goes from ahead of the other takes its place with it: the one behind moves up", () => {
    const game = gameWith({}, bolts(siding), foes(onCar(8, "car:front" satisfies Mark), hit(1)));
    const { s } = begun(game);
    const { state, events } = ends(game, s);
    const own = keys(game, s).length - 2;
    expect([cars(events, "loose"), cars(events, "closeUp"), keys(game, state)]).toEqual([[own + 1], [own + 1], [...Array.from({ length: own }, () => null), "boxcar"]]);
  });

  it("her own card can destroy one, and no card is laid or couples where it was, with Swing Coupling neither while it stands", () => {
    const game = gameWith({ coal_shovel: { cost: 0, played: [{ do: "destroy", who: "rear" }, { do: "couple", from: "hand", n: "all" }] } }, bolts(siding, { do: "while", what: "swingLay" }));
    const { s, hand } = begun(game, ["headbutt"], ["coal_shovel", "headbutt", "headbutt", "headbutt"]);
    const own = keys(game, s).length - 2;
    const places = (x: GameState, card: number): number[] => keys(game, x).flatMap((_, i) => (legalAction(game, x, `mech:train:lay:${card}@${i + 1}`) === null ? [] : [i + 1]));
    expect(places(s, hand[1]!)).toEqual(Array.from({ length: own }, (_, i) => i + 1));
    expect(keys(game, playsAsSaid(game, s, `play:${hand[0]!}`))).toEqual([...Array.from({ length: own }, () => "headbutt"), "boxcar"]);
  });

  it("a hook takes one and has no card for it", () => {
    const game = gameWith({}, bolts(siding), foes(word("hook:rear"), hit(1)));
    const { s } = begun(game, ["headbutt"]);
    const { state } = ends(game, s);
    expect([keys(game, state).filter((k) => k === "boxcar").length, view(game, state).hook]).toEqual([1, []]);
  });

  it("no card couples where one stands, and the cows waiting in the cab climb onto the first card of hers", () => {
    const game = gameWith({}, bolts(siding));
    const { s, hand } = begun(game, [], ["headbutt"]);
    const last = keys(game, s).length;
    const cows = edit(s, (_es, t) => void (t.cab = 2), game);
    expect(view(game, cows).flatcars.map((f) => f.cows)).toEqual(view(game, cows).flatcars.map(() => 0));
    const { state } = ends(game, cows, `${hand[0]!}@1`);
    expect(view(game, state).flatcars.map((f) => f.cows)).toEqual([2, ...Array.from({ length: last - 1 }, () => 0)]);
    expect(legalAction(game, s, `mech:train:lay:${hand[0]!}@${last}`)).toBeNull();
  });

  it("a card that destroys carriages can be paid with them, and one that takes a carriage back has none to take", () => {
    const game = gameWith({ coal_shovel: { cost: 0, played: [{ do: "destroy", who: { last: 2 } }, guards(5)] }, brace: { cost: 0, played: [{ do: "copy", who: "rear", n: 1 }] } }, bolts(siding));
    const { s, hand } = begun(game, ["headbutt"], ["coal_shovel", "brace"]);
    expect(encOf(game, playsAsSaid(game, s, `play:${hand[1]!}`)).piles.hand).toHaveLength(1);
    const after = playsAsSaid(game, s, `play:${hand[0]!}`);
    expect([keys(game, after).filter((k) => k !== null), view(game, after).hook]).toEqual([["headbutt"], []]);
  });
});

// ---- the foes' two words ----------------------------------------------------------------------------------------------------

describe("a foe freezes a carriage", () => {
  const cold = gameOfFoes({ cold: { name: "Cold", role: "regular", hp: 300, data: { at: "ahead" }, cycle: [move("Freeze", "club", [word("freeze:newest"), hit(1)]), move("Tap", "club", [hit(1)])] } });

  it("the one coupled last, wherever it stands: it misses the pass after that foe's act, and no other", () => {
    const game = gameWith({}, {}, cold);
    const { s, hand } = stood(game, { hand: ["headbutt"], cars: ["headbutt", "headbutt"], energy: 1 });
    const room = edit(s, (_es, t) => void (t.cars = { "2": t.cars["1"]!, "3": t.cars["2"]! }), game);
    const one = ends(game, room, `${hand[0]!}@1`);
    // It activates as it couples, is frozen, and rests: the two behind it activate.
    expect([cars(one.events, "freeze"), fired(one.events), one.said.rests]).toEqual([[1], [1, 2, 3], [1]]);
    const two = ends(game, one.state);
    expect([view(game, one.state).flatcars[0]!.sits, fired(two.events), two.said.rests]).toEqual([null, [1, 2, 3], []]);
  });

  it("its intent names the carriage as the train will stand once the turn ends", () => {
    const game = gameWith({}, {}, cold);
    const { s, hand } = stood(game, { hand: ["headbutt"], cars: ["headbutt"], energy: 1 });
    expect([view(game, s).named, view(game, lay(game, s, hand[0]!, 2)).named]).toEqual([[1], [2]]);
    expect(seen(game, s).enemies[0]!.intent).toMatchObject({ text: expect.stringContaining("sit out the next pass") });
  });

  it("an empty train has none to freeze", () => {
    const game = gameWith({}, {}, cold);
    const { events, said } = ends(game, stood(game, { hand: [] }).s);
    expect([told(events, "freeze"), said.rests]).toEqual([[], []]);
  });

  it("one that rests already for its own gun misses that one pass and no second", () => {
    const game = gameWith({ steam_hammer: { coupled: [hits(18), { do: "sitOut", who: "self" }] } }, {}, cold);
    const { s } = stood(game, { hand: [], cars: ["steam_hammer"], energy: 2 });
    // The gun shoots in the Highball and is to rest; the foe freezes it too; the turn's pass is the one it misses.
    const one = ends(game, s, ":hb");
    expect([fired(one.events), trainIn(one.state, game).resting]).toEqual([[1], []]);
    expect(fired(ends(game, one.state).events)).toEqual([1]);
  });
});

describe("a foe turns the train end for end", () => {
  const turns = gameOfFoes({ table: { name: "Table", role: "regular", hp: 300, data: { at: "ahead" }, cycle: [move("Turn", "club", [word("turn"), hit(1)]), move("Tap", "club", [hit(1)])] } });

  it("each carriage with its boarder and cows, and the empty places between and behind them", () => {
    const game = gameWith({}, {}, turns);
    const { s, cars: on } = stood(game, { hand: [], cars: ["headbutt", "brace", "steam_hammer"], cows: { 1: 2 }, flatcars: 5 });
    const foe = encOf(game, s).enemies[0]!.uid as number;
    const gap = edit(s, (_es, t) => {
      t.cars = { "1": on[0]!, "2": on[1]!, "4": on[2]! };
      t.boarders["4"] = foe;
    }, game);
    const { state, events } = ends(game, gap);
    const v = view(game, state).flatcars;
    expect(v.map((f) => f.card?.key ?? null)).toEqual([null, "steam_hammer", null, "brace", "headbutt"]);
    expect([v.map((f) => f.boarded), v.map((f) => f.cows)]).toEqual([[false, true, false, false, false], [0, 0, 0, 0, 2]]);
    expect(told(events, "turned").map((e) => e.n)).toEqual([3]);
  });

  it("the pass that follows comes from the other end, and so does what a carriage counts of its place", () => {
    const game = gameWith({ ...PLAIN, dining_car: { coupled: [{ do: "if", when: { count: "atBack" }, then: [guards(5)], else: [guards(2)] }] } }, {}, turns);
    const { s } = stood(game, { hand: [], cars: ["headbutt", "steam_hammer", "dining_car"], flatcars: 3 });
    const { said, state } = ends(game, s);
    expect(said.cars.map((c) => [c.flatcar, c.block, c.deals.map((d) => d.n)])).toEqual([[1, 2, []], [2, 0, [4]], [3, 0, [2]]]);
    expect(chip(game, state, 3)).toBe("Deal 2 damage.");
  });

  it("an empty train stays as it is", () => {
    const game = gameWith({}, {}, turns);
    const { state } = ends(game, stood(game, { hand: [] }).s);
    expect(view(game, state).flatcars.every((f) => f.card === null)).toBe(true);
  });

  it("a card laid as the turn ends couples where it was laid, and turns with the rest", () => {
    const game = gameWith({}, {}, turns);
    const { s, hand } = stood(game, { hand: ["brace"], cars: ["headbutt", "steam_hammer"], energy: 1, flatcars: 3 });
    const { state } = ends(game, s, `${hand[0]!}@3`);
    expect(view(game, state).flatcars.map((f) => f.card?.key)).toEqual(["brace", "steam_hammer", "headbutt"]);
  });

  it("Drag after it holds back the ones that stand at the back now", () => {
    const both = gameOfFoes({ table: { name: "Table", role: "regular", hp: 300, data: { at: "ahead" }, cycle: [move("Turn", null, [word("turn"), word("drag", 1)])] } });
    const game = gameWith(PLAIN, {}, both);
    const { s } = stood(game, { hand: [], cars: ["headbutt", "steam_hammer"], flatcars: 2 });
    const { said, state } = ends(game, s);
    expect([said.cars.map((c) => c.deals.map((d) => d.n)), said.sitsOut, view(game, state).flatcars[1]!.card?.key]).toEqual([[[4]], [2], "headbutt"]);
  });
});

// ---- the words in company ---------------------------------------------------------------------------------------------------

describe("in company", () => {
  it("a carriage that sets off a Brake inside a chain stops the one behind it, whose turn is still to come", () => {
    const game = gameWith({ ...PLAIN, brace: { coupled: [{ do: "sitOut", who: "behind" }] }, buckshot: { coupled: [{ do: "activate", who: "behind" }] } });
    const { s } = stood(game, { hand: [], cars: ["buckshot", "brace", "steam_hammer", "headbutt"] });
    expect(fired(ends(game, s).events)).toEqual([1, 2, 2, 4]);
  });

  it("a card played activates a Brake with no pass under way: it is the next pass's turn that is missed", () => {
    const game = gameWith({ ...PLAIN, brace: { coupled: [{ do: "sitOut", who: "behind" }] }, coal_shovel: { cost: 0, played: [{ do: "activate", who: "front" }] } });
    const { s, hand } = stood(game, { hand: ["coal_shovel"], cars: ["brace", "steam_hammer", "headbutt"] });
    const after = playsAsSaid(game, s, `play:${hand[0]!}`);
    expect(view(game, after).flatcars.map((f) => f.sits).slice(0, 3)).toEqual([null, "rest", null]);
    const { events, state } = ends(game, after);
    expect([fired(events), trainIn(state, game).resting]).toEqual([[1, 3], []]);
  });

  it("a Buffalo Gun destroyed by its own chain is not told to rest, and coupled again it has its turn", () => {
    const game = gameWith({ steam_hammer: { coupled: [hits(1), { do: "sitOut", who: "self" }, { do: "destroy", who: "self" }] } });
    const { s } = stood(game, { hand: [], cars: ["steam_hammer", "headbutt"] });
    const { state, events } = ends(game, s);
    expect([fired(events), trainIn(state, game).resting]).toEqual([[1, 2], []]);
  });

  it("a carriage under a foe or held back by Drag keeps its rest for a turn it would have had", () => {
    const game = gameWith({ ...PLAIN });
    const { s, cars: on } = stood(game, { hand: [], cars: ["headbutt", "steam_hammer"], drag: 1 });
    const cold = edit(s, (_es, t) => void t.resting.push(on[1]!), game);
    const one = ends(game, cold);
    const two = ends(game, edit(one.state, (_es, t) => void (t.drag = 0), game));
    expect([fired(one.events), one.said.rests.length + two.said.rests.length]).toEqual([[1], 1]);
  });

  it("a Copycow has its own cows, rests with its own card and, alight, does the act twice", () => {
    const game = gameWith({ steam_hammer: { coupled: [hits(18), { do: "sitOut", who: "self" }] }, buckshot: { coupled: [{ do: "while", what: "mirror", n: 1 }] } });
    const { s, cars: on } = stood(game, { hand: [], cars: ["steam_hammer", "buckshot"], alight: [2], cows: { 2: 1 } });
    const { said, state } = ends(game, s);
    expect(said.cars.filter((c) => c.when === "pass").map((c) => [c.flatcar, c.deals.map((d) => d.n)])).toEqual([[1, [18]], [2, [19]], [2, [19]]]);
    expect([...trainIn(state, game).resting].sort()).toEqual([...on].map(Number).sort());
  });

  it("a Copycow laid as the turn ends does what the carriage ahead does as it couples, and its laid words say it", () => {
    const game = gameWith({ buckshot: { coupled: [{ do: "while", what: "mirror", n: 1 }] } });
    const { s, hand } = stood(game, { hand: ["buckshot"], cars: ["headbutt"], energy: 2 });
    expect(chip(game, lay(game, s, hand[0]!, 2), 2)).toBe("Does what carriage 1 does: Deal 2 damage.");
    expect(ends(game, s, `${hand[0]!}@2`).said.cars.map((c) => [c.when, c.flatcar, c.deals.map((d) => d.n)])).toEqual([["laid", 2, [2]], ["pass", 1, [2]], ["pass", 2, [2]]]);
  });

  it("a Tune-Up laid as the turn ends works on the one ahead from the pass, and a destroyed one works no more", () => {
    const game = gameWith({ steam_hammer: { coupled: [{ do: "while", what: "tuned", who: "ahead" }] }, coal_shovel: { cost: 0, played: [{ do: "destroy", who: "rear" }] } });
    const { s, hand } = stood(game, { hand: ["steam_hammer", "coal_shovel"], cars: ["headbutt"], energy: 2 });
    const { said, state } = ends(game, s, `${hand[0]!}@2`);
    expect([said.cars.find((c) => c.flatcar === 1)!.deals.map((d) => d.n), chip(game, state, 1)]).toEqual([[3], "Deal 3 damage."]);
    const two = stood(game, { hand: ["coal_shovel"], cars: ["headbutt", "steam_hammer"] });
    expect(chip(game, playsAsSaid(game, two.s, `play:${two.hand[0]!}`), 1)).toBe("Deal 2 damage.");
  });

  it("the burn-up counts as a repeat to what hears one, and to its own Crankshaft", () => {
    const game = gameWith({ steam_hammer: { coupled: [{ do: "hit", n: 3, doubles: "ownRepeats" }] }, salvage_crew: { coupled: [{ do: "on", hears: "repeat", then: [heats(1)] }] } });
    const { s, cars: on } = stood(game, { hand: [], cars: ["steam_hammer", "salvage_crew"] });
    const last = edit(s, (_es, t) => void (t.alight[String(on[0])] = 1), game);
    const { said, state } = ends(game, last);
    expect([said.cars.map((c) => [c.when, c.flatcar]), view(game, state).flatcars[0]!.card]).toEqual([[["burnUp", 1], ["pass", 2]], null]);
  });

  it("two Ratchets hear one repeat each, and neither hears its own answer go round", () => {
    const game = gameWith({ steam_hammer: { coupled: [{ do: "on", hears: "repeat", then: [hits(2), { do: "activate", who: "front" }] }] } });
    const { s } = stood(game, { hand: [], cars: ["headbutt", "steam_hammer", "steam_hammer"], alight: [1] });
    const { events } = ends(game, s);
    expect(fired(events).length).toBeLessThan(20);
  });

  it("the last foe falling to a card's first word leaves the rest of it undone, with nothing thrown", () => {
    const game = gameWith({ steam_hammer: { cost: 0, played: [hits(40), { do: "tune", who: "front" }, { do: "copy", who: "front", n: 1 }, { do: "sitOut", who: "front" }, { do: "drag", n: "none" }] } });
    const { s, hand } = stood(game, { hand: ["steam_hammer"], cars: ["headbutt"], foeHp: 10, drag: 1 });
    const { events } = play(s, hand[0]!, encOf(game, s).enemies[0]!.uid, game);
    expect(["tuned", "eased", "rest"].flatMap((ev) => told(events, ev))).toEqual([]);
  });

  it("on an empty train every word of a card played finds nothing to do and says so by doing nothing", () => {
    const game = gameWith({ coal_shovel: { cost: 0, played: [{ do: "sitOut", who: "front" }, { do: "tune", who: "all" }, { do: "copy", who: "rear", n: 1 }, { do: "drag", n: -1 }, guards(1)] } });
    const { s, hand } = stood(game, { hand: ["coal_shovel"] });
    const after = playsAsSaid(game, s, `play:${hand[0]!}`);
    expect([encOf(game, after).player.block, handOf(game, after), trainIn(after, game).resting]).toEqual([1, [], []]);
  });
});

describe("the times this carriage has activated", () => {
  const game = gameWith({ coal_shovel: { coupled: [{ do: "heat", n: 1, per: "worked", plus: 2 }] }, brace: { coupled: [] }, rivet_gun: { cost: 0, played: [{ do: "activate", who: "rear", times: 2 }] } });
  const heat = (s: GameState): number => trainIn(s, game).heat;

  it("are its own, over the whole fight and by whatever made it, the one it is in among them", () => {
    const { s, draw } = stood(game, { hand: [], cars: ["brace", "coal_shovel"], draw: ["rivet_gun"] });
    const once = endsAsSaid(game, s).state;
    const again = playsAsSaid(game, once, `play:${draw[0]!}`);
    // 3, then 4 and 5, then 6 in the pass after.
    expect([heat(once), heat(again), heat(endsAsSaid(game, again).state)]).toEqual([3, 3 + 4 + 5, 3 + 4 + 5 + 6]);
  });

  it("are kept by the card: taken off and coupled again, it goes on from where it was", () => {
    const off = gameWith({ coal_shovel: { cost: 1, coupled: [{ do: "heat", n: 1, per: "worked", plus: 2 }] }, rivet_gun: { cost: 0, played: [{ do: "destroy", who: "rear", to: "hand" }] } });
    const { s, draw, cars } = stood(off, { hand: [], cars: ["coal_shovel"], draw: ["rivet_gun"] });
    const first = endsAsSaid(off, s).state;
    const back = playsAsSaid(off, first, `play:${draw[0]!}`);
    const { state } = endsAsSaid(off, back, `${cars[0]!}@1`);
    expect([trainIn(first, off).heat, trainIn(state, off).heat]).toEqual([3, 3 + 4 + 5]);
  });
});
