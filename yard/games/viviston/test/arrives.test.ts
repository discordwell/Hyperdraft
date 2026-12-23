// Not all of them at once, asked for so on 2026-12-23: in about every third fight one of the ships comes on turn 3 or 4.

import { expect, it } from "vitest";
import { GROUPS } from "../content/groups.ts";
import { forecast, RULES, start } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { ask, end, events, K } from "./board.ts";

const meet = (foes: readonly string[], turn: number, hull = 1): State => start(K, {
  seed: 5, group: "", act: 1, rank: "fight", foes, arrives: { foe: foes.length - 1, turn }, deck: Array.from({ length: 12 }, (_, i) => ({ uid: `c${i}`, id: "palm", way: null })), people: [], places: ["plain", "plain", "plain", "plain", "plain"],
  blood: 70, max: 70, containers: 3, lights: 40, city: 0, hits: 1, hulls: hull, begins: [], carry: {},
});
const kinds = (s: State): string[] => s.foes.map((f) => f.kind);

it("the last ship is known from the start, is there with its turn, and strikes in that turn as the others do", () => {
  const s = meet(["greaser", "picket", "wrecker"], 3), second = end(s), third = end(second);
  expect([kinds(s), s.comes]).toEqual([["greaser", "picket"], [{ kind: "wrecker", in: 2, slot: 2 }]]);
  expect([second.turn, kinds(second), second.comes?.[0]?.in]).toEqual([2, ["greaser", "picket"], 1]);
  expect([third.turn, kinds(third), third.comes]).toEqual([3, ["greaser", "picket", "wrecker"], []]);
  const it = third.foes[2]!;
  expect([it.slot, it.acts.some((a) => a.t === "shot" && (a.n ?? 0) > 0)]).toEqual([2, true]);
  expect(events(second, "end")).toContainEqual({ t: "enter", id: it.id, kind: "wrecker" });
});

it("where nobody else is left it does not keep her waiting, and the fight is not won before it is broken too", () => {
  const s = meet(["picket", "wrecker"], 4), bare: State = { ...s, foes: [] };
  expect(forecast(K, bare).state.over).toBeNull();
  const next = end(bare);
  expect([next.turn, kinds(next), next.over]).toEqual([2, ["wrecker"], null]);
  expect(end({ ...next, foes: [] }).over).toBe("won");
});

it("its place is kept: what another ship calls fills the others only", () => {
  let s = meet(["loft", "wrecker"], 4);
  s = end(end(s));
  expect(s.foes.some((f) => f.slot === 1)).toBe(false);
  expect(s.foes.length).toBeLessThan(RULES.foes);
  expect(ask(end(s)).foe(s.foes[0]!.id)?.kind).toBe("loft");
  expect(kinds(end(s))).toContain("wrecker");
});

it("in about every third fight of an act, never with who stands there alone, on turn 3 or 4", () => {
  for (const act of [1, 2, 3]) {
    const all = Object.values(GROUPS).filter((g) => g.act === act && g.rank === "fight"), late = all.filter((g) => g.arrives !== undefined);
    expect(late.length / all.length, `act ${act}`).toBeGreaterThanOrEqual(0.25);
    expect(late.length / all.length, `act ${act}`).toBeLessThanOrEqual(0.4);
    for (const g of late) expect([g.foes.length > 2, g.arrives?.turn === 3 || g.arrives?.turn === 4, (g.arrives?.foe ?? 9) < g.foes.length]).toEqual([true, true, true]);
  }
  expect(Object.values(GROUPS).filter((g) => g.rank !== "fight" && g.arrives !== undefined)).toEqual([]);
});
