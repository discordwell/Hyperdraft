// The questions the wiki answers about UNDO (games/four-dollars/wiki/questions.ts), each proved by how many of the things he has
// just done go back, on Regular and on Hard. games/four-dollars/test/wiki-questions.test.ts reads the names given to `proves`
// here. That a whole run goes back to its start or to where the last boss fell: there-and-back.test.ts.

import { describe, expect } from "vitest";
import type { Difficulty, GameState } from "@yard/core";
import { SCHEMA, buildRunExampleState, caseId, contentHash, createLog, finishEndedEncounters, initialRun, seed, startEncounter } from "@yard/core";
import { noir } from "@yard/content-noir";
import { inCase } from "../../../wiki/src/examples/dsl.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import type { Session } from "../../src/shared/session/session.ts";
import { deckOf, does, fightOf, labels, open, proves } from "./proves.ts";

type Deed = (s: Session) => void;
const play = (id: string, target: number | null = null): Deed => (s) => {
  const uid = fightOf(s).hand.find((h) => String(h.card) === id)?.uid;
  does(s, (a) => a.t === "play" && a.card === uid && (target === null || a.target === target));
};
const doing = (t: string, what?: string): Deed => (s) => does(s, (a) => a.t === t && (what === undefined || (a.t === "offDuty" ? a.what === what : a.t === "mech" && a.payload === what)));
const [ends, takes, follows, rests] = [doing("endTurn"), doing("takeCard"), doing("follow"), doing("offDuty", "rest")];

/** Of these deeds, done one after another from there, so many go back on Regular and so many on Hard; all of them, and he stands where he stood. */
function goBack(from: (on: Difficulty) => GameState, deeds: readonly Deed[], regular: number, hard: number): void {
  for (const [on, n] of [["regular", regular], ["hard", hard]] as const) {
    const s = saveSession(noir, from(on)), was = s.obs();
    for (const deed of deeds) deed(s);
    expect(s.undoDepth(), on).toBe(n);
    for (let i = 0; i < n; i++) expect(s.undo()).not.toBe(false);
    expect(s.undo(), on).toBe(false);
    if (n === deeds.length) expect(s.obs(), on).toEqual(was);
  }
}

const LEADS = [open("a1_3_chalk_on_the_water_tower", 11), open("a1_9_big_sal", 10), open("a1_midpoint_the_jungle_under_the_viaduct", 11)];
/** A case with everybody in the room a turn already. */
const inside = (c: string, ...ids: readonly string[]) => (difficulty: Difficulty): GameState => {
  const deck = deckOf(...ids, ...Array<string>(6).fill("jab"));
  return buildRunExampleState(noir, inCase(c, { deck, shuffles: [labels(deck)], difficulty })).state;
};
/** The office on that day, and nobody has called yet but who comes with nothing new, or this one. */
const morning = (day: number, who: string) => (difficulty: Difficulty): GameState => {
  const s = structuredClone(buildRunExampleState(noir, { difficulty, seed: 1, start: { at: "board", day }, hp: 40, gold: 400, board: LEADS }).state);
  s.run.called = noir.content.callers!.list.filter((c) => c.id !== who).map((c) => ({ id: c.id, way: "", act: 1, day: 0 }));
  return s;
};
/** A case won on day 5, at the choice of its card. */
const won = (difficulty: Difficulty): GameState => {
  const run = { ...initialRun(noir, { seed: seed(1), difficulty, forced: {}, hp: 40, gold: 400, relics: [], flags: [] }), day: 5, actLog: { followed: 2, lastOffDuty: 0 }, leads: LEADS };
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } }, sim = { game: noir, state, log: createLog(false) };
  startEncounter(sim, { caseId: caseId("ninth_street_shakedown"), soured: false, street: null });
  Object.assign((state.screen as unknown as { enc: object }).enc, { outcome: "victory" });
  finishEndedEncounters(sim);
  return state;
};

describe("the questions the wiki answers about UNDO", () => {
  proves("undo-why", () => {
    const ninth = inside("ninth_street_shakedown", "case_file", "jab", "snoop", "haymaker");
    goBack(ninth, [], 0, 0);
    goBack(ninth, [play("jab", 1)], 1, 1);
    // A card drawn, a scry and a new turn end it on Hard, for the cards before them too, and what is done after them goes back.
    for (const shows of [play("case_file"), play("snoop"), ends]) goBack(ninth, [play("jab", 1), shows], 2, 0);
    goBack(ninth, [play("case_file"), play("jab", 1)], 2, 1);
    // The Pickpocket beaten where the Mugger still stands goes back; on Fulton Street his fall brings one in.
    goBack(ninth, [play("jab", 2), (s) => { play("haymaker", 2)(s); expect(fightOf(s).enemies.filter((e) => e.hp > 0)).toHaveLength(1); }], 2, 2);
    goBack(inside("fulton_street_at_dawn", "burned_bridges"), [play("burned_bridges")], 1, 0);
  });

  proves("undo-far", () => {
    const ninth = inside("ninth_street_shakedown", "duck", "jab", "shot_of_rye", "case_file", "snoop"), [rye, duck, jab] = [play("shot_of_rye"), play("duck"), play("jab")];
    goBack(ninth, [rye, duck, jab], 3, 3);
    goBack(ninth, [play("case_file"), play("snoop"), doing("scryPlace"), jab], 4, 1);
    goBack(ninth, [jab, ends], 2, 0);
    // The day has turned, and nothing is done on the new one; then something is, and on Hard the day before stands.
    goBack(won, [takes], 1, 1);
    goBack(won, [takes, rests], 2, 1);
    // Who owes you one for the Friday money is new to you, and stands on Hard. The money itself is not.
    const friday = morning(3, "friday_money");
    goBack(friday, [doing("mech", "caller:friday_money:take")], 1, 1);
    goBack(friday, [doing("mech", "caller:friday_money:give")], 1, 0);
  });

  proves("undo-card", () => {
    // A card picked, until he has gone out to a case.
    goBack(won, [takes, follows], 2, 0);
    // The shop: all he bought and took out goes back with the way out of it, until he goes out or does something the next day.
    const shop = [doing("offDuty", "fence"), doing("buyCard"), doing("buyRelic"), doing("removeCard"), doing("leaveFence")];
    goBack(morning(5, ""), shop, 5, 5);
    goBack(morning(5, ""), [...shop, follows], 6, 0);
    goBack(morning(7, "rosa_wants_a_partner"), [...shop, doing("mech", "caller:rosa_wants_a_partner:supper")], 6, 1);
  });
});
