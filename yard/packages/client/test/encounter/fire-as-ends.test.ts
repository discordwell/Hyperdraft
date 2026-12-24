// The Reading Room's fire as END TURN leaves it (plan.ts `fireAsEnds`, `receiptRows`): the marks on the hand and the list say what then burns and what it takes.

import { describe, expect, it } from "vitest";
import type { EncounterView, GameState } from "@yard/core";
import { endTurnPlan, legalActions, observe, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { start } from "../../../content-noir/test/verify/helpers.ts";
import { fireAsEnds, receiptRows } from "../../src/encounter/plan.ts";

const room = (difficulty: "regular" | "hard"): GameState => start(noir, { case: "the_reading_room", deck: [{ card: "last_man_standing", upgraded: true }, "duck", "jab", "bluff", ...Array<string>(8).fill("jab")], difficulty, hp: 80 });
const seen = (s: GameState): EncounterView => observe(noir, s).screen as EncounterView;
const act = (s: GameState, key: string): GameState => {
  const a = legalActions(noir, s).find((l) => l.key.startsWith(key));
  if (a === undefined) throw new Error(`no ${key}`);
  const r = step(noir, s, a.action);
  if (!r.ok) throw new Error(key);
  return r.state;
};
/** The marks' card and price, and the list's rows, by their heads. */
const told = (s: GameState) => {
  const v = seen(s);
  const plan = endTurnPlan(noir, s, "")!;
  const { wants } = (fireAsEnds(v, plan).mech!["case"] as unknown as { now: { wants: { cards: number[]; hits: number } | null } }).now;
  return { wants, rows: new Map(receiptRows(plan, v, [], [], (u) => `Enemy ${u}`)) };
};
/** What the fire has had by then: it is out of the fight at once, and out of the deck as the case closes. */
const burntBy = (s: GameState): number[] => seen(s).exhausted.map((c) => c.uid);

describe("the fire, with the turn as it stands", () => {
  it("is on the card that burns, which the list does not send to the discard pile, and the list has what the rest hits you for", () => {
    const s = room("hard");
    const { wants, rows } = told(s);
    const next = act(s, "endTurn:");
    const gone = burntBy(next);
    expect(wants!.cards).toEqual(gone);
    expect(wants!.hits * (seen(s).hand.length - 1)).toBe(s.run.hp - next.run.hp);
    const name = seen(s).hand.find((c) => c.uid === gone[0])!.name;
    expect(rows.get("FIRE")).toBe(`${name}, gone for good`);
    expect(rows.get("HAND")!.split(", ").length).toBe(seen(s).hand.length - 1);
    expect(rows.get("THEN")).toContain(`as your turn ends: ${s.run.hp - next.run.hp} damage`);
    expect(told(room("regular")).wants!.hits).toBe(0);
  });

  // Regression (played on the page, 2026-12-24): the flame stood on On the Payroll, both Lamplighters fell as the turn ended, and nothing burned.
  it("is on no card when nobody is left up to feed it by then", () => {
    let s = act(room("hard"), `play:${seen(room("hard")).hand.find((c) => c.card === "last_man_standing")!.uid}`);
    s = structuredClone(s);
    for (const e of (s.screen as unknown as { enc: { enemies: { enemy: string; hp: number; block: number }[] } }).enc.enemies) if (e.enemy === "lamplighter") Object.assign(e, { hp: 1, block: 0 });
    const { wants, rows } = told(s);
    expect([wants, rows.get("FIRE")]).toEqual([null, undefined]);
    expect(burntBy(act(s, "endTurn:"))).toEqual(burntBy(s));
  });
});
