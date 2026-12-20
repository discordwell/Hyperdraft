// The end of the turn (unit line-ride; synthesis 2.1, 9.1 `endTurn`; promises 2 and 39): one choice, land on a foe or ride
// on; a landing needs a card in the line, and with none she can only stay on; while the line holds a card she may always
// land it; no end commits a card of the hand. Each promise's example is a function of the game it plays, so a break runs
// the same example on a planted copy and sees it fail.
//
// The fights are the line's fixture game (test/helpers/fixture.ts) with foes of this file's own, each with one move it
// makes every turn. A line is planted (`plantLine`) rather than played, so these examples read the turn's end alone.

import { describe, expect, it } from "vitest";
import type { CaseDef, EnemyDef, Game, GameState, Json, Mechanic, Op } from "../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId, indexById, legalActions, observe } from "../../../packages/core/src/index.ts";
import { STARTER } from "../content/keys.ts";
import { line } from "../mechanics/line/index.ts";
import { landPrice, ridePrice } from "../mechanics/line/observe.ts";
import { lineOf } from "../mechanics/state.ts";
import type { Bar, CaseLine, FoeLine, LineState } from "../mechanics/types.ts";
import { LINE, emptyBar } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, lineIn, read } from "./helpers/fight.ts";
import { failsAsExample, fixture, foesOn, withLine } from "./helpers/fixture.ts";

// ---- the game: this file's foes and fights on the fixture ------------------------------------------------------------

const hit = (n: number): Op => ({ op: "attack", amount: n, times: 1 });

function foeDef(key: string, name: string, effect: readonly Op[], data: FoeLine = { party: "knights" }, hp = 400): EnemyDef {
  const move = { id: actionId(`${key}_move`), name, effect, how: "fist" as const };
  return { id: enemyId(key), name, acts: [1], role: "regular", hp, pattern: { actions: [move], opener: [], then: { kind: "cycle", order: [move.id] }, swaps: [] }, triggers: [], mech: { [LINE]: data as unknown as Json } };
}

function caseDef(game: Game, key: string, foes: readonly string[], spot: CaseLine): CaseDef {
  const template = Object.values(game.content.cases)[0]!;
  return { ...template, id: caseId(key), name: key, tier: "normal", enemies: foes.map((f) => ({ enemy: enemyId(f), cast: null, ownStep: null })), waves: [], beats: [], mech: { [LINE]: spot as unknown as Json } };
}

const FOES: readonly EnemyDef[] = [foeDef("end_fx_seven", "Seven", [hit(7)]), foeDef("end_fx_wall", "Wall", [{ op: "gainBlock", amount: 1, target: { sel: "self" } }])];
const RAIL: CaseLine = { spot: "rail", kinds: ["grind"] };
const FX = { pair: "end_fx_pair", twins: "end_fx_twins" } as const;

/** The fixture with this file's foes and fights beside its own. */
function gameOf(base: Game): Game {
  const cases = [caseDef(base, FX.pair, ["end_fx_seven", "end_fx_wall"], RAIL), caseDef(base, FX.twins, ["end_fx_seven", "end_fx_seven"], RAIL)];
  return { ...base, content: { ...base.content, enemies: { ...base.content.enemies, ...indexById(FOES) }, cases: { ...base.content.cases, ...indexById(cases) } } };
}
const G = gameOf(fixture);

/** A line planted in the state's fight: one card of the deck holding `points` trick points, and the bar given. */
function plantLine(game: Game, s: GameState, points: number, bar: Partial<Bar> = {}, change: (l: LineState) => void = () => {}): GameState {
  return edit(game, s, (es) => {
    const l = lineOf(es)!;
    const uid = Object.values(es.run.deck)[0]!.uid as number;
    l.cards = [{ uid, key: "ollie", tier: 0, points, plain: false, put: emptyBar() }];
    l.trickPoints = points;
    l.plainPoints = 0;
    l.bar = { ...emptyBar(), ...bar };
    change(l);
  });
}

/** The ends of the turn the engine lists now, as payloads. */
const listed = (game: Game, s: GameState): string[] => legalActions(game, s).flatMap((l) => (l.action.t === "endTurn" ? [l.action.payload] : []));
const P = line.endTurn!;
const hpOf = (game: Game, s: GameState, uid: number): number => read(game, s).enc.enemies.find((e) => e.uid === uid)?.hp ?? 0;

// ---- promise 2 -----------------------------------------------------------------------------------------------------------

/** Promise 2: one choice, a landing on each foe or the ride; with nothing in the line only the ride (staying on); no end commits a card; a landing takes the named foe's health, the ride keeps the line. */
function promise2(game: Game): void {
  const empty = fightOf(game, FX.pair, STARTER);
  const [a, b] = foesOn(game, empty) as [number, number];
  expect(listed(game, empty), "an empty line can only stay on").toEqual(["ride"]);
  expect(game.rules.mechanics.defining.endTurn!.problem(read(game, empty), `land:${a}`), "a landing needs a card in the line").not.toBeNull();
  const one = plantLine(game, empty, 6, { grind: 1 });
  expect(listed(game, one)).toEqual([`land:${a}`, `land:${b}`, "ride"]);
  for (const s of [empty, one]) for (const payload of listed(game, s)) expect(game.rules.mechanics.defining.endTurn!.cards(payload), `${payload} commits no card`).toEqual([]);
  const landed = endTurn(game, one, `land:${a}`).state;
  expect(hpOf(game, landed, a), "a landing takes the named foe's health").toBeLessThan(hpOf(game, one, a));
  expect(lineIn(game, landed).cards, "a landing empties the line").toEqual([]);
  const rode = endTurn(game, one, "ride").state;
  expect(hpOf(game, rode, a), "a ride deals nothing").toBe(hpOf(game, one, a));
  expect(lineIn(game, rode).cards.map((c) => c.points), "a ride keeps the line").toEqual([6]);
  expect(lineIn(game, rode).trickPoints).toBe(6);
}

describe("the end of the turn", () => {
  it("promise 2: the end of the turn is one choice: land the line on a foe, or ride on; with nothing in the line she can only stay on", () => {
    promise2(G);
  });

  it("break: a payload whose cards lists a card, caught by promise 2", () => {
    const commits: Mechanic = { ...(line as unknown as Mechanic), endTurn: { ...P, cards: (payload: string) => (payload === "ride" ? [] : [1 as never]) } };
    failsAsExample(() => promise2(gameOf(withLine(commits))));
  });

  it("break: a menu that lists a landing on an empty line, caught by promise 2", () => {
    const lands: Mechanic = { ...(line as unknown as Mechanic), endTurn: { ...P, menu: (es) => [...es.enc.enemies.map((e) => `land:${e.uid}`), "ride"] } };
    failsAsExample(() => promise2(gameOf(withLine(lands))));
  });

  it("refuses what the line does not take, in its own words", () => {
    const empty = fightOf(G, FX.pair, STARTER);
    const one = read(G, plantLine(G, empty, 6));
    expect(P.problem(one, "land:99")).toBe("No foe 99 stands to land on.");
    expect(P.problem(one, "jump")).toMatch(/does not end the turn/);
    expect(P.problem(one, "")).toMatch(/does not end the turn/);
    expect(P.problem(one, "skate:1")).toMatch(/8x4/);
    expect(P.problem(read(G, empty), `land:${foesOn(G, empty)[0]}`)).toMatch(/Your line is empty/);
    expect(P.problem(read(G, empty), "ride")).toBeNull();
  });

  it("while Grabbed lists a landing on the grabber alone and no ride; while Whistled no ride; with an empty line she stays on either way", () => {
    const empty = fightOf(G, FX.pair, STARTER);
    const [a, b] = foesOn(G, empty) as [number, number];
    const grabbed = plantLine(G, empty, 6, {}, (l) => void (l.grabbedBy = b));
    expect(listed(G, grabbed)).toEqual([`land:${b}`]);
    expect(P.problem(read(G, grabbed), `land:${a}`)).toBe("Wall has you Grabbed: you can land only on Wall.");
    expect(P.problem(read(G, grabbed), "ride")).toMatch(/^Wall has you Grabbed: you cannot ride on/);
    const whistled = plantLine(G, empty, 6, {}, (l) => void (l.whistled = true));
    expect(listed(G, whistled)).toEqual([`land:${a}`, `land:${b}`]);
    expect(P.problem(read(G, whistled), "ride")).toBe("You are Whistled: you cannot ride on this turn.");
    const stays = edit(G, empty, (es) => Object.assign(lineOf(es)!, { whistled: true, grabbedBy: b }));
    expect(listed(G, stays), "an empty line stays on whistled or grabbed").toEqual(["ride"]);
  });

  it("a grab by a foe no longer standing does not hold her", () => {
    const s = plantLine(G, fightOf(G, FX.pair, STARTER), 6, {}, (l) => void (l.grabbedBy = 99));
    const [a, b] = foesOn(G, s);
    expect(listed(G, s)).toEqual([`land:${a}`, `land:${b}`, "ride"]);
  });

  it("names each end with its price as the buttons say it, and reads the names back", () => {
    const one = plantLine(G, fightOf(G, FX.pair, STARTER), 6, { grind: 1 });
    const es = read(G, one);
    const l = lineOf(es)!;
    const [a] = foesOn(G, one) as [number];
    expect(P.name("ride", () => "", es)).toBe(ridePrice(es, l).words);
    expect(P.name(`land:${a}`, () => "", es)).toBe(`Land on Seven: ${landPrice(es, l, a).words}`);
    expect(observe(G, one).endTurnNames?.[`endTurn:land:${a}`]).toBe(`Land on Seven: ${landPrice(es, l, a).words}`);
    expect([P.name("ride", () => ""), P.name("land:3", () => ""), P.name("skate:4", () => "")]).toEqual(["Ride on", "Land on foe 3", "Skate with her"]);
    // Twins are named with their numbers.
    const twins = plantLine(G, fightOf(G, FX.twins, STARTER), 6);
    const [t1, t2] = foesOn(G, twins) as [number, number];
    const tes = read(G, twins);
    expect(P.name(`land:${t1}`, () => "", tes).startsWith(`Land on Seven ${t1}: `)).toBe(true);
    expect(P.name(`land:${t2}`, () => "", tes).startsWith(`Land on Seven ${t2}: `)).toBe(true);
    const r = (typed: string) => P.read!(typed, () => null);
    expect([r("Ride on"), r("ride"), r("End turn"), r("land:3"), r("Land on #2"), r(`Land on Seven ${t2}: 6 = 6`), r("Land on foe 3"), r("skate:4"), r("kickflip")]).toEqual(["ride", "ride", "ride", "land:3", "land:2", `land:${t2}`, "land:3", "skate:4", null]);
    // A price's number is not a foe's: "Land on Seven: 7 = 7" names no foe by number.
    expect(r("Land on Seven: 7 = 7")).toBeNull();
  });

  it("states no forecast and no growth, reorders the turn's plays, and seeds the search with the menu", () => {
    expect(P.forecast).toBeUndefined();
    expect(P.search.grow).toBeUndefined();
    expect(P.search.reorder).toBe(true);
    const one = plantLine(G, fightOf(G, FX.pair, STARTER), 6);
    expect(P.search.seeds(read(G, one), true)).toEqual(P.menu(read(G, one)));
  });
});

// ---- promise 39 ----------------------------------------------------------------------------------------------------------

/** Promise 39: on every turn the line holds a card she may land it, whatever marks she wears; and the end that does least is always one the line takes. */
function promise39(game: Game): void {
  const base = fightOf(game, FX.pair, STARTER);
  const [a, b] = foesOn(game, base) as [number, number];
  const marks: readonly ((l: LineState) => void)[] = [
    () => {},
    (l) => void (l.whistled = true),
    (l) => void (l.grabbedBy = b),
    (l) => Object.assign(l, { whistled: true, roped: true, grabbedBy: a, sand: 99, marked: true }),
  ];
  for (const mark of marks) {
    const s = plantLine(game, base, 6, { spin: 1 }, mark);
    const ends = listed(game, s);
    expect(
      ends.some((p) => p.startsWith("land:")),
      `a landing is listed under ${JSON.stringify(lineIn(game, s))}`,
    ).toBe(true);
    const none = game.rules.mechanics.defining.endTurn!.none(read(game, s));
    expect(game.rules.mechanics.defining.endTurn!.problem(read(game, s), none), `the end that does least (${none}) is taken`).toBeNull();
  }
  const empty = fightOf(game, FX.pair, STARTER);
  expect(game.rules.mechanics.defining.endTurn!.problem(read(game, empty), game.rules.mechanics.defining.endTurn!.none(read(game, empty)))).toBeNull();
}

describe("no turn without a landing", () => {
  it("promise 39: on every turn the line holds a card she may land it, grabbed, whistled or roped, and the end that does least is always taken", () => {
    promise39(G);
  });

  it("break: a grab that forbids the landing too, caught by promise 39", () => {
    const forbids: Mechanic = {
      ...(line as unknown as Mechanic),
      endTurn: { ...P, menu: (es) => (lineOf(es)?.grabbedBy !== null ? P.menu(es).filter((p) => !p.startsWith("land:")) : P.menu(es)) },
    };
    failsAsExample(() => promise39(gameOf(withLine(forbids))));
  });
});
