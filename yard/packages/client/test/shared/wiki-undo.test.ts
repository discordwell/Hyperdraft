// The questions the wiki answers about UNDO (games/four-dollars/wiki/questions.ts), each proved by what the client's session
// takes back, as wiki-signs.test.ts proves those about a sign. games/four-dollars/test/wiki-questions.test.ts reads the names
// given to `proves` here.

import { describe, expect, it } from "vitest";
import type { Action, BoardLead, DeckEntry, Difficulty, GameState, RunExampleSetup } from "@yard/core";
import { SCHEMA, actionKey, buildRunExampleState, caseId, contentHash, createLog, finishEndedEncounters, initialRun, leadId, seed, spendAction, startEncounter } from "@yard/core";
import { noir } from "@yard/content-noir";
import { QUESTIONS } from "../../../../games/four-dollars/wiki/questions.ts";
import { card, inCase } from "../../../wiki/src/examples/dsl.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import type { Session } from "../../src/shared/session/session.ts";

const answers = new Map(Object.values(QUESTIONS).flatMap((qs) => qs.map((q) => [q.id, q] as const)));
/** One question's proof, under the question and its answer. */
const proves = (id: string, proof: () => void): void => {
  const q = answers.get(id);
  it(`${id}: ${q?.q ?? "no such question"} ${q?.a ?? ""}`, () => {
    expect(q, "a question of the wiki").toBeDefined();
    proof();
  });
};

const deckOf = (...ids: readonly string[]): DeckEntry[] => ids.map((id, i) => card(`${id}${i + 1}`, id));
/** A case with everybody in the room a turn already, the first hand drawn as the deck is listed. */
const inside = (c: string, deck: readonly DeckEntry[], more: Partial<Parameters<typeof inCase>[1]> = {}): GameState => {
  const setup: RunExampleSetup = inCase(c, { deck, shuffles: [deck.map((d) => d.label)], ...more });
  return buildRunExampleState(noir, setup).state;
};
const open = (lead: string, lastDay: number): BoardLead => ({ lead: leadId(lead), lastDay, soured: false });
const LEADS = [open("a1_3_chalk_on_the_water_tower", 9), open("a1_9_big_sal", 8), open("a1_midpoint_the_jungle_under_the_viaduct", 11)];
const LEVELS: readonly Difficulty[] = ["regular", "hard"];

/** Does the first thing of the kind that can be done now. */
function does(s: Session, is: (a: Action) => boolean): void {
  const l = s.obs().legal.find((x) => is(x.action));
  if (l === undefined) throw new Error("nothing of the kind can be done now");
  expect(s.act(l.key).ok).toBe(true);
}
const fightOf = (s: Session) => {
  const { screen } = s.obs();
  if (screen.view !== "encounter") throw new Error(`no fight: ${screen.view}`);
  return screen;
};
const plays = (s: Session, id: string, target: number | null = null): void => {
  const uid = fightOf(s).hand.find((h) => String(h.card) === id)?.uid;
  does(s, (a) => a.t === "play" && a.card === uid && (target === null || a.target === target));
};
const at = (s: Session) => ({ screen: s.obs().screen.view, day: s.obs().run.day, gold: s.obs().run.gold });
/** Takes back all that goes back, and says where he stood after each press. */
function allTheWay(s: Session): ReturnType<typeof at>[] {
  const back: ReturnType<typeof at>[] = [];
  while (s.undo() !== false) back.push(at(s));
  return back;
}

/** A case won on day 5, at the choice of its card. */
function won(difficulty: Difficulty): GameState {
  const run = initialRun(noir, { seed: seed(1), difficulty, forced: {}, hp: 40, gold: 400, relics: [], flags: [] });
  run.day = 5;
  run.actLog = { followed: 2, lastOffDuty: 0 };
  run.leads = LEADS.map((l) => ({ ...l }));
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
  const sim = { game: noir, state, log: createLog(false) };
  startEncounter(sim, { caseId: caseId("ninth_street_shakedown"), soured: false, street: null });
  if ((state.screen as GameState["screen"]).screen !== "encounter") throw new Error("the case did not start");
  (state.screen as unknown as { enc: { outcome: string } }).enc.outcome = "victory";
  finishEndedEncounters(sim);
  return state;
}

describe("the questions the wiki answers about UNDO", () => {
  proves("undo-why", () => {
    const at = (c = "ninth_street_shakedown"): Session => saveSession(noir, inside(c, [card("Jab", "jab"), card("CaseFile", "case_file"), card("Snoop", "snoop"), card("Haymaker", "haymaker", true), card("Shot", "shot_of_rye"), ...deckOf("jab", "jab", "jab", "jab", "jab", "jab", "jab", "jab", "jab")]));
    // A card played goes back to the hand.
    const jab = at();
    const before = jab.obs();
    plays(jab, "jab", 1);
    expect(jab.undoDepth()).toBe(1);
    expect(jab.undo()).not.toBe(false);
    expect(jab.obs()).toEqual(before);
    // A card drawn, a scry and a new turn end that, for the cards before them too.
    for (const shows of ["case_file", "snoop", null]) {
      const s = at();
      plays(s, "jab", 1);
      if (shows === null) expect(s.act(actionKey(spendAction([]))).ok).toBe(true);
      else plays(s, shows);
      expect([s.undoDepth(), s.undo()], String(shows)).toEqual([0, false]);
    }
    // What is done after a draw goes back, and no further.
    const drew = at();
    plays(drew, "case_file");
    const drawn = drew.obs();
    plays(drew, "jab", 1);
    expect([drew.undoDepth(), drew.undo() !== false, drew.undoDepth()]).toEqual([1, true, 0]);
    expect(drew.obs()).toEqual(drawn);
    // The Pickpocket beaten where the Mugger still stands goes back; on Fulton Street his fall brings one in.
    const [stays, brings] = [at(), at("fulton_street_at_dawn")];
    plays(stays, "haymaker", 2);
    plays(brings, "haymaker", 1);
    expect([stays.undoDepth(), brings.undoDepth()]).toEqual([1, 0]);
  });

  proves("undo-far", () => {
    for (const difficulty of LEVELS) {
      // Two plays go back one by one; a drawn card, a scry and a new turn stand.
      const s = saveSession(noir, inside("ninth_street_shakedown", deckOf("duck", "jab", "shot_of_rye", "case_file", "snoop", "jab", "jab", "jab", "jab", "jab"), { difficulty }));
      plays(s, "shot_of_rye");
      plays(s, "duck");
      plays(s, "jab");
      expect(s.undoDepth()).toBe(3);
      expect(allTheWay(s)).toHaveLength(3);
      expect(fightOf(s).hand).toHaveLength(5);
      plays(s, "case_file");
      expect(s.undoDepth()).toBe(0);
      plays(s, "snoop");
      does(s, (a) => a.t === "scryPlace");
      expect(s.undoDepth()).toBe(0);
      plays(s, "jab");
      expect(s.undoDepth()).toBe(1);
      expect(s.act(actionKey(spendAction([]))).ok).toBe(true);
      expect([fightOf(s).turn, s.undoDepth()]).toEqual([2, 0]);
    }
    // The room cleared brings a man in, and the blow that did it stands.
    const dawn = saveSession(noir, inside("fulton_street_at_dawn", deckOf("burned_bridges", "jab", "jab", "jab", "jab")));
    plays(dawn, "burned_bridges");
    expect([fightOf(dawn).enemies.map((e) => String(e.enemy)), dawn.undoDepth()]).toEqual([["mugger"], 0]);
    // Between two cases: a card picked, then a rest. Back past both, to the choice.
    const s = saveSession(noir, won("regular"));
    does(s, (a) => a.t === "takeCard");
    does(s, (a) => a.t === "offDuty" && a.what === "rest");
    expect(s.obs().run.day).toBe(7);
    expect(allTheWay(s).map((x) => [x.screen, x.day])).toEqual([["board", 6], ["reward", 5]]);
    // Who owes you one for the Friday money is luck, and stands. The money itself is not.
    const visited = (way: string): number => {
      const state = structuredClone(buildRunExampleState(noir, { difficulty: "regular", seed: 1, start: { at: "board", day: 3 }, board: [open("a1_7_tar_street", 9)] }).state);
      state.run.called = noir.content.callers!.list.filter((c) => c.id !== "friday_money").map((c) => ({ id: c.id, way: "", act: 1, day: 0 }));
      const v = saveSession(noir, state);
      does(v, (a) => a.t === "mech" && a.payload === `caller:friday_money:${way}`);
      return v.undoDepth();
    };
    expect([visited("take"), visited("give")]).toEqual([1, 0]);
    // Something done on the new day: on Hard the day before stands, on Regular it still goes back.
    const back = LEVELS.map((difficulty) => {
      const s = saveSession(noir, won(difficulty));
      does(s, (a) => a.t === "takeCard");
      expect(s.undoDepth(), "the day has turned, and nothing is done on the new one").toBe(1);
      does(s, (a) => a.t === "offDuty" && a.what === "rest");
      return allTheWay(s).map((x) => x.screen);
    });
    expect(back).toEqual([["board", "reward"], ["board"]]);
  });

  proves("undo-card", () => {
    // A card picked goes back to the choice on both levels, until he goes out to a case.
    for (const difficulty of LEVELS) {
      const s = saveSession(noir, won(difficulty));
      const choice = s.obs();
      does(s, (a) => a.t === "takeCard");
      expect(at(s).screen).toBe("board");
      expect(s.undo()).not.toBe(false);
      expect(s.obs()).toEqual(choice);
      does(s, (a) => a.t === "takeCard");
      does(s, (a) => a.t === "follow");
      expect([at(s).screen, s.undoDepth()]).toEqual(["encounter", 0]);
    }
    // The shop.
    for (const difficulty of LEVELS) {
      const shop = (): Session => {
        const s = saveSession(noir, buildRunExampleState(noir, { difficulty, seed: 1, start: { at: "board", day: 5 }, hp: 40, gold: 400, board: LEADS }).state);
        does(s, (a) => a.t === "offDuty" && a.what === "fence");
        return s;
      };
      const s = shop();
      const gold: number[] = [at(s).gold];
      for (const t of ["buyCard", "buyRelic", "removeCard"] as const) {
        does(s, (a) => a.t === t);
        gold.push(at(s).gold);
      }
      expect(new Set(gold).size).toBe(4);
      does(s, (a) => a.t === "leaveFence");
      expect(at(s)).toEqual({ screen: "board", day: 6, gold: gold[3] });
      // The way out of the shop first, then the three, the last bought first.
      expect(allTheWay(s).map((x) => [x.screen, x.gold])).toEqual([["fence", gold[3]], ["fence", gold[2]], ["fence", gold[1]], ["fence", 400], ["board", 400]]);
      const out = shop();
      does(out, (a) => a.t === "buyCard");
      does(out, (a) => a.t === "leaveFence");
      does(out, (a) => a.t === "follow");
      expect([out.obs().screen.view, out.undoDepth()]).toEqual(["encounter", 0]);
    }
    // Something done the next day: on Hard the shop stands, on Regular it still goes back.
    const next = LEVELS.map((difficulty) => {
      const state = structuredClone(buildRunExampleState(noir, { difficulty, seed: 1, start: { at: "board", day: 7 }, hp: 40, gold: 400, board: [open("a1_3_chalk_on_the_water_tower", 11), open("a1_midpoint_the_jungle_under_the_viaduct", 11)] }).state);
      // Rosa is in the chair on the morning of day 8.
      state.run.called = noir.content.callers!.list.filter((c) => c.id !== "rosa_wants_a_partner").map((c) => ({ id: c.id, way: "", act: 1, day: 0 }));
      const s = saveSession(noir, state);
      does(s, (a) => a.t === "offDuty" && a.what === "fence");
      does(s, (a) => a.t === "buyCard");
      does(s, (a) => a.t === "leaveFence");
      expect(s.undoDepth()).toBe(3);
      does(s, (a) => a.t === "mech" && a.payload === "caller:rosa_wants_a_partner:supper");
      return s.undoDepth();
    });
    expect(next).toEqual([4, 1]);
  });
});
