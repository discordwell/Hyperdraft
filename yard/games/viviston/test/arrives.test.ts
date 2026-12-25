// Not all of them at once, asked for so on 2026-12-23: one of the ships of a fight can come on turn 3 or 4.

import { describe, expect, it } from "vitest";
import { forecast, RULES, start } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { tell } from "../fight/words.ts";
import { ask, end, events, K } from "./board.ts";

const meet = (foes: readonly string[], turn: number, hull = 1, ready?: true): State => start(K, {
  seed: 5, group: "", act: 1, rank: "fight", foes, arrives: [{ foe: foes.length - 1, turn, ...(ready && { ready }) }], deck: Array.from({ length: 12 }, (_, i) => ({ uid: `c${i}`, id: "palm", way: null })), people: [], places: ["plain", "plain", "plain", "plain", "plain"],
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

it("it comes to the place that was kept for it, also where a ship before it is broken by then", () => {
  const s = meet(["picket", "greaser", "wrecker"], 3), two = end({ ...s, foes: s.foes.slice(1) }), three = end(two);
  expect(three.foes.map((f) => [f.kind, f.slot])).toEqual([["greaser", 1], ["wrecker", 2]]);
});

it("whoever is still to come says who it is, what it will do and when", () => {
  const s = meet(["greaser", "tagalong"], 3), of = (x: State): string => { const { title, words, now } = tell(K, x, "late1"); return [title, words, now].join(" | "); };
  expect(of(s)).toMatch(/^tagalong \| Lets three missiles go.* \| Comes in 2 turns\. /);
  expect(of(end(s))).toContain("Comes next turn.");
});

// Asked for so, 2026-12-24: whoever has spent everything on the first ships has nothing left for the next one.
describe("a ship that comes with its blow ready", () => {
  const blow = (s: State) => s.foes.find((f) => f.kind === "ram")?.acts.map((a) => [a.t, a.in ?? 0]);

  it("strikes in the turn it comes, and takes its turns from then on", () => {
    const s = meet(["picket", "ram"], 2, 1, true), two = end(s), three = end(two);
    expect(blow(two)).toEqual([["shot", 0]]);
    expect(events(two, "end")).toContainEqual(expect.objectContaining({ t: "batter", by: two.foes[1]!.id }));
    expect(blow(three)).toEqual(blow(end(meet(["picket", "ram"], 2))));
    expect(blow(three)).not.toEqual([["shot", 0]]);
  });

  it("does so too where she broke the others and it comes sooner", () => {
    expect(blow(end({ ...meet(["picket", "ram"], 4, 1, true), foes: [] }))).toEqual([["shot", 0]]);
  });

  it("says so while it is still an outline", () => {
    const now = (ready?: true): string => tell(K, meet(["picket", "ram"], 2, 1, ready), "late1").now as string;
    expect(now(true)).toMatch(/^Comes next turn\. Strikes for \d+, nobody knows where\./);
    expect(now()).toMatch(/^Comes next turn\. Strikes for \d+, nobody knows where in 2 turns\./);
  });
});

// Asked for so, 2026-12-24: a Barrier comes later in some rows. It need not be broken where it stands, and so not where it doesn't yet.
it("a ship that need not be broken does not keep her waiting for it", () => {
  const bare: State = { ...meet(["picket", "blockship"], 3), foes: [] };
  expect(end(bare).over).toBe("won");
  expect(end({ ...meet(["picket", "wrecker"], 3), foes: [] }).over).toBeNull();
});
