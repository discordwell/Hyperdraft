// Whoever aboard does something is named with where it is seen. Four new players had somebody aboard for a whole run and never saw what they did: a third of every ship's hull
// was thought to be a hand's own doing, and one of them was never noticed at all (2026-12-27).
import { expect, test } from "vitest";
import { PEOPLE } from "../content/people.ts";
import { step } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { begun, doings } from "../fight/whose.ts";
import { board, K, press } from "./board.ts";

const does = (s: State, key: string): readonly string[] => doings(K, s, key, step(K, s, key).events as never).map((d) => `${d.who} ${d.by} ${d.at.join()}`);
const at = (who: string, o: object = {}): State => board({ hand: ["palm:5", "palm:4", "sling"], deck: ["palm", "palm", "palm", "palm", "palm", "palm"], foes: [{ kind: "picket", hull: 60, pull: 5, acts: [] }], crates: 2, people: [who], ...o });

test("what somebody aboard does is seen at the ship, the wound or the hand that has it, also where it is only another number", () => {
  // She is inside the first ship that is caught.
  expect(does(at("moira"), "grab:a0:f1")).toEqual(["moira event f1"]);
  // Two more grip for the first hand there: only the hull says so, as the turn ends.
  expect(does(at("lunt", { on: { a0: "f1" } }), "end")).toEqual(["lunt number f1"]);
  // A wound that a hand holds does not bleed; and nobody is named where none bleeds.
  expect(does(at("agnieszka", { wounds: { 2: 9 }, on: { a0: "w2" }, hand: ["palm:1", "palm"] }), "end")).toEqual(["agnieszka number w2"]);
  expect(does(at("agnieszka"), "end")).toEqual([]);
  // By whose leave it can be thrown at once is said as it is taken, and not of a hand that could do it by itself.
  expect([does(at("pim"), "grab:a0:c0"), does(at("pim"), "grab:a2:c0")]).toEqual([["pim flies c0"], []]);
  // A hand more comes, on the first turn too.
  expect(does(at("fatoumata"), "end")[0]).toMatch(/^fatoumata number a\d+$/);
  expect(begun(K, at("fatoumata", { turn: 1 })).map((d) => d.who)).toEqual(["fatoumata"]);
});

test("nobody is said to have done what comes about without them", () => {
  for (const who of Object.keys(PEOPLE)) { const s = press(at(who, { crates: 0, foes: [{ kind: "picket", hull: 60, pull: 40, acts: [] }] }), "grab:a0:f1"); expect(does(s, "drop:a0").filter((x) => !/ event /.test(x)), who).toEqual([]); }
});
