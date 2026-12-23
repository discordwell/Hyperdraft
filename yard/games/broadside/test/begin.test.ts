// What was done at a roadside stop shows in how the next fight begins.

import { expect, test } from "vitest";
import { book, fight, tongue } from "../content/index.ts";
import { FOES } from "../content/foes.ts";
import type { Fight, Kind } from "../fight/index.ts";
import type { Begin } from "../../../packages/run/src/types.ts";

const seeds = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1);
const groups = Object.entries(book.groups);
const start = (seed: number, group: string, begins: readonly Begin[], artifacts: readonly string[] = []): Fight => {
  const g = book.groups[group]!;
  return fight.start({ seed, act: g.act, rank: g.rank, group, foes: g.foes, deck: ["gun", "gun", "gun", "blast", "plate", "plate", "pot"].map((id, i) => ({ uid: `c${i}`, id, level: 0 })), artifacts: artifacts.map((id) => ({ id, counts: {} })), hull: 70, hullMax: 70, rules: tongue.rules(book.numbers.rules, artifacts), begins });
};
const near = (s: Fight): number => s.foes.reduce((n, f) => n + Math.hypot(f.x - s.me.x, f.y - s.me.y), 0) / s.foes.length;
const each = (check: (seed: number, group: string, plain: Fight) => void): void => {
  for (const [group] of groups) for (const seed of seeds(6)) check(seed, group, start(seed, group, []));
};

test("each price at the roadside makes the next fight begin as it says", () => {
  let nearer = 0;
  let all = 0;
  each((seed, group, plain) => {
    const tailed = start(seed, group, ["tailed"]);
    expect(tailed.foes.length).toBe(plain.foes.length + 1);
    expect(tailed.foes.at(-1)).toMatchObject({ kind: "tailgater" });
    expect(tailed.foes.at(-1)!.x).toBeLessThan(tailed.me.x);

    const harm = (s: Fight): number => fight.forecast(s).events.reduce((n, e) => n + (e.t === "hurt" && e.from !== undefined && e.card !== "ram" ? e.dmg! + e.stopped! : 0), 0);
    const plainHarm = harm(plain);
    const wrong = harm(start(seed, group, ["wrongWay"]));
    if (plainHarm > 0) expect(wrong / plainHarm).toBeCloseTo(1.5, 0);
    else expect(wrong).toBe(0);

    const reach = (s: Fight): number[] => fight.legal(s).flatMap((a) => (a.kind === "move" && a.len !== undefined ? [a.len] : []));
    expect(Math.max(...reach(start(seed, group, ["cold"])))).toBe(5);
    expect(Math.min(...reach(start(seed, group, ["noBrakes"])))).toBe(8);

    const seen = start(seed, group, ["seen"]);
    expect(seen.due).toEqual([]);
    const hull = (s: Fight): number => [...s.foes, ...s.due].reduce((n, f) => n + f.hp, 0);
    expect(hull(seen)).toBeGreaterThan(hull(plain) * 1.2);
    all++;
    if (near(seen) < near(plain)) nearer++;

    const deaf = start(seed, group, ["deaf"]);
    expect(deaf.foes.map((f) => f.hp)).toEqual(plain.foes.map((f) => Math.ceil(f.hp / 2)));
  });
  expect(nearer / all).toBeGreaterThan(0.8);
});

test("a microphone keeps every driver quiet for one turn, and Gloria late does the same", () => {
  each((seed, group) => {
    for (const s of [start(seed, group, [], ["microphone"]), start(seed, group, ["late"])]) {
      const { events, next } = fight.forecast(s);
      expect(events.filter((e) => e.t === "hurt" && e.from !== undefined && e.side !== undefined && !["ram", "crash"].includes(e.card ?? "") && !s.foes.some((f) => f.id === e.from && (FOES as Readonly<Record<string, Kind>>)[f.kind]!.guns[0]?.side === "touch"))).toEqual([]);
      if (fight.over(next) === null && next.foes.length > 0) expect(next.foes.some((f) => f.mute === 0 || f.kind === "paper")).toBe(true);
    }
  });
});

test("what the roadside gives works in a fight", () => {
  const cone = start(3, "gate", [], ["cone"]);
  expect(cone.mines).toHaveLength(cone.foes.length);

  const bag = start(3, "gate", [], ["otherBag"]);
  expect(bag.hand).toHaveLength(6);
  const guest = bag.cards[bag.hand.at(-1)!]!;
  expect(guest.level).toBe(1);
  expect(["gun", "blast", "plate", "pot"]).not.toContain(guest.id);

  // The cups grow while nothing touches the hull, and one hit empties them: two careful turns, then a careless one, and again.
  let s = start(3, "gate", [], ["cups"]);
  let grown = 0;
  let emptied = 0;
  for (let i = 0; i < 12 && fight.over(s) === null; i++) {
    const [hp, drill] = [s.hp, s.drill];
    const hull = (f: Fight): number => fight.forecast(f).health;
    const drives = fight.legal(s).filter((a) => a.kind === "move").map((a) => fight.step(s, a).state).sort((a, b) => hull(b) - hull(a));
    const drove = (i % 3 === 2 ? drives.at(-1) : drives[0]) as Fight;
    const { state } = fight.step(drove, fight.legal(drove).find((a) => a.kind === "end")!);
    if (fight.over(state) !== null) break;
    if (state.hp === hp) { expect(state.drill).toBe(drill + 1); grown++; }
    else { expect(state.drill).toBe(0); if (drill > 0) emptied++; }
    s = state;
  }
  expect(grown).toBeGreaterThan(0);
  expect(emptied).toBeGreaterThan(0);
});
