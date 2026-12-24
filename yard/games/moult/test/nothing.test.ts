// "Costs nothing" wins over whatever makes a thing dearer. A player who won Act 1 paid 1 for Crusher+ after a moult, with
// Oil for New Joints and the Sledgehammer on her (2026-12-23). Every relic, jar and card that says it is met here with
// everything that adds to a cost; one that is new and says it goes into WAYS or MOULTS.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { begin, game } from "../players/things.ts";
import { viewOf } from "../mechanics/moult.ts";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
/** With energy for anything: what is asked is the cost. */
function act(state: GameState, does: string): GameState {
  enc(state).player.energy = 9;
  const [verb, what] = does.split(" ");
  const found = legalActions(game, state).find(({ action: a }) => (verb === "moult" ? a.t === "mech" : verb === "end" ? a.t === "endTurn" : a.t === "play" && state.run.deck[a.card]?.card === (what as never)));
  if (found === undefined) throw new Error(`cannot ${does}`);
  const done = step(game, state, found.action);
  if (!done.ok) throw new Error(`refused: ${does}`);
  return done.state;
}
const costOf = (state: GameState, card: string): number | null => {
  const obs = observe(game, state);
  if (obs.screen.view !== "encounter") throw new Error("no fight");
  const at = obs.screen.hand.find((h) => state.run.deck[h.uid]?.card === (card as never));
  if (at === undefined) throw new Error(`no ${card} in the hand`);
  return at.cost;
};

type Way = { readonly relics?: readonly string[]; readonly jars?: readonly string[]; readonly hand?: string; readonly rest?: string; readonly does: readonly string[] };
/** Each way a card comes to cost nothing. `it` is the card. */
const WAYS: Readonly<Record<string, (it: string) => Way>> = {
  "Oil for New Joints": (it) => ({ relics: ["oil"], hand: it, does: ["moult"] }),
  "Nothing in the Way+": (it) => ({ hand: `${it} teneral+`, does: ["play teneral", "moult"] }),
  "Wake-Up Rag": (it) => ({ jars: ["ammonia"], hand: "plate", rest: `${it} ${it} ${it} ${it} ${it} ${it}`, does: ["play jar_ammonia"] }),
  "Claw That Won't Let Go": (it) => ({ relics: ["thumb"], hand: `${it} plate`, rest: "plate plate plate plate plate plate plate plate", does: [`play ${it}`, "end"] }),
};
/** Each thing that makes a card dearer: the card, what it costs then, and how it comes to it. */
const DEARER = [
  { by: "the Sledgehammer", card: "crusher", relics: ["sledge"], first: [], costs: 3 },
  { by: "having been played this turn", card: "rap", relics: [], first: ["play rap"], costs: 1 },
];
const CUTS = "cut cut plate plate cut cut plate plate";

describe("a card that costs nothing", () => {
  for (const d of DEARER) {
    it(`${d.card} is dearer by ${d.by}`, () => {
      const state = d.first.reduce(act, begin("t_post", `${d.card} plate`, d.relics, [], 70));
      expect(costOf(state, d.card)).toBe(d.costs);
    });
    for (const [name, way] of Object.entries(WAYS)) {
      it(`${name} wins over ${d.by}`, () => {
        const w = way(d.card);
        // The Thumb's card is back on a new turn, and a jar's comes from the pile: a card played before that is not dearer any more.
        const first = w.hand?.includes(d.card) === true && !w.does.includes("end") ? d.first : [];
        const state = [...first, ...w.does].reduce(act, begin("t_post", w.hand!, [...d.relics, ...(w.relics ?? [])], w.jars ?? [], 70, w.rest ?? CUTS));
        expect(costOf(state, d.card)).toBe(0);
      });
    }
  }
});

/** Each way a moult comes to cost nothing. */
const MOULTS: Readonly<Record<string, Way>> = {
  "Shell Puller": { relics: ["jack"], does: [] },
  "Changing Room Key": { relics: ["key"], does: [] },
  "Stag-Horn Shell Puller": { relics: ["horn"], does: [] },
  "Stag-Horn Shell Puller and Shell Puller": { relics: ["horn", "jack"], does: [] },
  "One After Another": { hand: "paper", does: ["play paper"] },
  "Comes Off Easy": { hand: "already", does: [] },
};
describe("a moult that costs nothing", () => {
  for (const [name, way] of Object.entries(MOULTS)) {
    for (const dear of [false, true]) {
      it(`${name}${dear ? " wins over Made for a Bigger Woman" : ""}`, () => {
        const state = [...(dear ? ["play bigger"] : []), ...way.does].reduce(act, begin("t_post", `${way.hand ?? "cut"}${dear ? " bigger" : ""} plate`, way.relics ?? [], [], 70));
        // Little enough for the Shell Puller.
        enc(state).player.block = 10;
        const obs = observe(game, state);
        expect(viewOf(obs.screen as never)!.moult.cost).toBe(0);
        enc(state).player.energy = 0;
        const moult = legalActions(game, state).find(({ action: a }) => a.t === "mech");
        expect(moult).toBeDefined();
        const done = step(game, state, moult!.action);
        expect(done.ok && enc(done.state).player.energy).toBe(0);
      });
    }
  }
});
