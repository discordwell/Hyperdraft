// What a room's own rule does as the turn ends is said while the cards lie there: where the crane's hook will hang, which
// card the fire takes, and that Mrs. Abernathy's hatchet closes the case. Each was said wrong to a player once.

import { beforeAll, expect, it } from "vitest";
import type { EncounterView, GameState } from "@yard/core";
import { endTurnPlan, legalActions, observe, spendPayload, step } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import { noir } from "@yard/content-noir";
import { start } from "../../../content-noir/test/verify/helpers.ts";
import { edit, enc as stateOf, end } from "../../../protocol/test/truth/helpers.ts";
import { fireAsEnds, hookAsEnds, receiptRows } from "../../src/encounter/plan.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { testStore } from "../shared/store-runs.ts";
import { sessionAt } from "../truth/held.ts";
import { assets, render } from "./helpers.ts";

beforeAll(assets);

const seen = (s: GameState): EncounterView => observe(noir, s).screen as EncounterView;
const act = (s: GameState, key: string): GameState => {
  const r = step(noir, s, legalActions(noir, s).find((l) => l.key.startsWith(key))!.action);
  if (!r.ok) throw new Error(key);
  return r.state;
};

// Regression (a player, 2026-12-23): "The hook is over you" stood until the case was closed, and the crate fell on a Torpedo.
it("the hook is over the next man once a step will fill, on the sign and on him alone", () => {
  const s = edit(start(noir, { case: "crates_off_the_molly_b", deck: Array<string>(12).fill("jab") }), (c) => {
    const first = stateOf(c).progress.beats[0]!.steps[0]! as { placed: number; def: { goals: readonly { goal: string; count?: number }[] } };
    first.placed = first.def.goals[0]!.count! - 1;
  });
  const v = seen(s), [, second] = v.enemies;
  const says = (e: EncounterView) => [(e.mech!["case"] as unknown as CaseView).says!.sign.who, e.enemies.filter((x) => x.traits?.some((t) => t.id === "under_the_hook")).map((x) => x.uid)];
  expect(says(hookAsEnds(v, endTurnPlan(noir, s, "")!))).toEqual(says(v));
  expect(says(v)).not.toEqual([second!.uid, [second!.uid]]);
  expect(says(hookAsEnds(v, endTurnPlan(noir, s, spendPayload([v.hand[0]!.uid], false))!))).toEqual([second!.uid, [second!.uid]]);
});

// Regression (played on the page, 2026-12-24): the flame stood on On the Payroll, both Lamplighters fell as the turn ended, and nothing burned.
it("the fire is on the card that burns, the list says what the rest hit you for, and it is on none once nobody is left to feed it", () => {
  const room = start(noir, { case: "the_reading_room", deck: [{ card: "last_man_standing", upgraded: true }, "duck", "jab", "bluff", ...Array<string>(8).fill("jab")], difficulty: "hard", hp: 80 });
  const told = (s: GameState) => {
    const v = seen(s), plan = endTurnPlan(noir, s, "")!;
    const { wants } = (fireAsEnds(v, plan).mech!["case"] as unknown as { now: { wants: { cards: number[] } | null } }).now;
    return { burns: wants?.cards ?? [], then: new Map(receiptRows(plan, v, [], [], (u) => `Enemy ${u}`)).get("THEN") };
  };
  const next = act(room, "endTurn:");
  expect(told(room).burns).toEqual(seen(next).exhausted.map((c) => c.uid));
  expect(told(room).then).toContain(`as your turn ends: ${room.run.hp - next.run.hp} damage`);
  const last = edit(act(room, `play:${seen(room).hand.find((c) => c.card === "last_man_standing")!.uid}`), (c) => {
    for (const e of stateOf(c).enemies) if (e.enemy === "lamplighter") Object.assign(e, { hp: 1, block: 0 });
  });
  expect(told(last).burns).toEqual([]);
  expect(seen(act(last, "endTurn:")).exhausted).toEqual(seen(last).exhausted);
});

// Regression (a player's five cases on Hard, 2026-12-24): her hatchet was about to take the last man and the case with him, and the button said END TURN.
it("the button says CLOSE THE CASE when Mrs. Abernathy's hatchet is about to take the last man, and END TURN while he would stand", () => {
  const second = end(noir, firstTurnState(noir, "mrs_abernathy_goes_in", { hard: true, day: 2, cards: Array<string>(12).fill("duck") }));
  const glass = legalActions(noir, second).flatMap((l) => (l.action.t === "answer" && stateOf(second).enemies.find((e) => l.action.t === "answer" && e.uid === l.action.enemy)?.enemy !== "mrs_abernathy" ? [{ key: l.key, his: l.action.enemy }] : []))[0]!;
  const said = [1, 200].map((hp) => {
    const { store, clock } = testStore();
    store.load(sessionAt(noir, edit(act(second, glass.key), (c) => {
      const e = stateOf(c);
      e.enemies = e.enemies.filter((x) => x.uid === glass.his || x.enemy === "mrs_abernathy");
      for (const x of e.enemies) if (x.uid === glass.his) x.hp = hp;
    })));
    clock.advance(400);
    return />(END TURN|CLOSE THE CASE)</.exec(render(store))?.[1];
  });
  expect(said).toEqual(["CLOSE THE CASE", "END TURN"]);
});
