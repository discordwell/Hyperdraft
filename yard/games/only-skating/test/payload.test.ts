// The end of the turn (unit line-turn; promise 2): one choice, land on a foe or ride on; an empty line just ends; no
// card of the hand is committed. Each promise's example is a function of the game it plays, so a break runs the same
// example on a planted copy and sees it fail.

import { describe, expect, it } from "vitest";
import type { Game, GameState, Mechanic } from "../../../packages/core/src/index.ts";
import { legalActions, observe } from "../../../packages/core/src/index.ts";
import { STARTER } from "../content/keys.ts";
import { line } from "../mechanics/line/index.ts";
import type { LineState } from "../mechanics/types.ts";
import { LINE } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, lineIn, play, read } from "./helpers/fight.ts";
import { failsAsExample, fixture, foesOn, FX, handUid, plantHand, withLine } from "./helpers/fixture.ts";

const P = line.endTurn!;

/** The ends of the turn the engine lists now, as payloads. */
const listed = (game: Game, s: GameState): string[] => legalActions(game, s).flatMap((l) => (l.action.t === "endTurn" ? [l.action.payload] : []));

/** A fight at the carry spot (two foes) with one Ollie in the line. */
function withOllie(game: Game): GameState {
  const s = plantHand(game, fightOf(game, FX.carry, STARTER), ["ollie", "brace"]);
  return play(game, s, handUid(game, s, "ollie")).state;
}

/** Promise 2: the end of the turn is one choice, a landing on each foe or the ride; with nothing in the line the turn just ends; no end commits a card of the hand. */
function promise2(game: Game): void {
  const empty = plantHand(game, fightOf(game, FX.carry, STARTER), ["ollie", "brace"]);
  const [a, b] = foesOn(game, empty);
  expect(listed(game, empty), "an empty line lists neither a landing nor the ride").toEqual([""]);
  const one = withOllie(game);
  expect(listed(game, one)).toEqual([`land:${a}`, `land:${b}`, "ride"]);
  expect(P.problem(read(game, one), ""), "with a trick in the line the turn does not just end").not.toBeNull();
  for (const s of [empty, one]) for (const payload of listed(game, s)) expect(game.rules.mechanics.defining.endTurn!.cards(payload), `${payload} commits no card`).toEqual([]);
  // Each listed end does what it names: a landing takes the named foe's health, the ride keeps the line open.
  const landed = endTurn(game, one, `land:${a}`).state;
  expect(read(game, landed).enc.enemies.find((e) => e.uid === a)!.hp).toBe(40 - 6);
  // Under cover enough for both hits (8 and 6 with the closing in), so the ride comes through.
  const rode = endTurn(game, edit(game, one, (es) => void (es.enc.player.block = 20)), "ride").state;
  expect(lineIn(game, rode).tricks.length).toBe(1);
  expect(lineIn(game, rode).ridden).toBe(1);
}

describe("the end of the turn", () => {
  it("promise 2: the end of the turn is one choice: land the line on a foe, or ride on; with nothing in the line the turn just ends", () => {
    promise2(fixture);
  });

  it("break: a payload whose cards lists a card, caught by promise 2", () => {
    const commits: Mechanic = { ...(line as unknown as Mechanic), endTurn: { ...P, cards: (payload: string) => (payload === "" ? [] : [1 as never]) } };
    failsAsExample(() => promise2(withLine(commits)));
  });

  it("refuses what the line does not take, in its own words", () => {
    const one = withOllie(fixture);
    const es = read(fixture, one);
    expect(P.problem(es, "")).toBe("Your line holds 6: land it on a foe, or ride on.");
    expect(P.problem(es, "land:9")).toBe("No foe 9 stands to land on.");
    expect(P.problem(es, "jump")).toMatch(/does not end the turn/);
    const empty = read(fixture, fightOf(fixture, FX.carry, STARTER));
    expect(P.problem(empty, "ride")).toMatch(/Your line is empty/);
    expect(P.problem(empty, "")).toBeNull();
  });

  it("while Grabbed lists a landing on the grabber alone and no ride; while Whistled no ride", () => {
    const one = withOllie(fixture);
    const [a, b] = foesOn(fixture, one);
    const grabbed = edit(fixture, one, (es) => void ((es.enc.mech![LINE] as unknown as LineState).grabbedBy = b!));
    expect(listed(fixture, grabbed)).toEqual([`land:${b}`]);
    expect(P.problem(read(fixture, grabbed), `land:${a}`)).toBe(`Fixture Shield has you Grabbed: you can land only on Fixture Shield.`);
    expect(P.problem(read(fixture, grabbed), "ride")).toBe("Fixture Shield has you Grabbed: you cannot ride on.");
    const whistled = edit(fixture, one, (es) => void ((es.enc.mech![LINE] as unknown as LineState).whistled = true));
    expect(listed(fixture, whistled)).toEqual([`land:${a}`, `land:${b}`]);
    expect(P.problem(read(fixture, whistled), "ride")).toBe("You are Whistled: you cannot ride on this turn.");
  });

  it("a grab by a foe no longer standing does not hold her", () => {
    const one = withOllie(fixture);
    const [a, b] = foesOn(fixture, one);
    const gone = edit(fixture, one, (es) => void ((es.enc.mech![LINE] as unknown as LineState).grabbedBy = 99));
    expect(listed(fixture, gone)).toEqual([`land:${a}`, `land:${b}`, "ride"]);
  });

  it("names each end as the screens do, with what a landing deals, and reads the names back", () => {
    const one = withOllie(fixture);
    const obs = observe(fixture, one);
    const [a, b] = foesOn(fixture, one);
    expect(obs.endTurnNames).toEqual({ [`endTurn:land:${a}`]: "Land on Fixture Trooper for 6", [`endTurn:land:${b}`]: "Land on Fixture Shield for 6", "endTurn:ride": "Ride on" });
    const twins = plantHand(fixture, fightOf(fixture, FX.twins, STARTER), ["ollie"]);
    const [t1, t2] = foesOn(fixture, twins);
    const es = read(fixture, play(fixture, twins, handUid(fixture, twins, "ollie")).state);
    expect([P.name(`land:${t1}`, () => "", es), P.name(`land:${t2}`, () => "", es)]).toEqual([`Land on Fixture Trooper ${t1} for 6`, `Land on Fixture Trooper ${t2} for 6`]);
    expect(P.name("", () => "")).toBe("End turn");
    expect(P.name("land:3", () => "")).toBe("Land on foe 3");
    const r = (typed: string) => P.read!(typed, () => null);
    expect([r("Ride on"), r("ride"), r("End turn"), r("land:3"), r("Land on #2"), r(`Land on Fixture Trooper ${t2} for 6`), r("Land on foe 3"), r("kickflip")]).toEqual(["ride", "ride", "", "land:3", "land:2", `land:${t2}`, "land:3", null]);
  });

  it("ends Whistled and Roped with her turn, and a Wind Up with no line under it", () => {
    let s = plantHand(fixture, fightOf(fixture, FX.carry, [...STARTER, "wind_up"]), ["wind_up"]);
    s = play(fixture, s, handUid(fixture, s, "wind_up")).state;
    s = edit(fixture, s, (es) => Object.assign(es.enc.mech![LINE] as unknown as LineState, { whistled: true, roped: true }));
    expect(lineIn(fixture, s).windUps).toBe(1);
    const next = endTurn(fixture, s, "").state;
    expect([lineIn(fixture, next).whistled, lineIn(fixture, next).roped, lineIn(fixture, next).windUps]).toEqual([false, false, 0]);
  });

  it("takes its end that does least in every state: the turn's end with an empty line, the ride with a line, a landing where she cannot ride", () => {
    // Core ends a turn on `none` where it shows what comes (the Incoming forecast) and where the gate's probe holds.
    const empty = fightOf(fixture, FX.carry, STARTER);
    const one = withOllie(fixture);
    const [, b] = foesOn(fixture, one);
    const grabbed = edit(fixture, one, (es) => void ((es.enc.mech![LINE] as unknown as LineState).grabbedBy = b!));
    const whistled = edit(fixture, one, (es) => void ((es.enc.mech![LINE] as unknown as LineState).whistled = true));
    const nones = [empty, one, grabbed, whistled].map((s) => P.none(read(fixture, s)));
    expect(nones).toEqual(["", "ride", `land:${b}`, `land:${foesOn(fixture, one)[0]}`]);
    [empty, one, grabbed, whistled].forEach((s, i) => expect(P.problem(read(fixture, s), nones[i]!)).toBeNull());
  });

  it("states no forecast and no growth: the payload holds no card, and the search scores every seed", () => {
    expect(P.forecast).toBeUndefined();
    expect(P.search.grow).toBeUndefined();
    const one = withOllie(fixture);
    expect(P.search.seeds(read(fixture, one), true)).toEqual(P.menu(read(fixture, one)));
  });
});
