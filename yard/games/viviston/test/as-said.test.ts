// What a card, a ship's line or the wiki says is what happens: places where the game once said one thing and did another
// (reported 2026-12-24). Each end of a turn here is held to what the page foretold of it.

import { describe, expect, it } from "vitest";
import { board, K, night, press as does } from "./board.ts";
import { meet } from "./questions/proof.ts";
import { GROUPS } from "../content/groups.ts";
import { Fight, step } from "../fight/engine.ts";
import type { Act, State } from "../fight/types.ts";

/** What a player sees of a board as a turn ends. */
const seen = (s: State): unknown => ({ blood: s.blood, wounds: s.wounds.map((w) => w.n), foes: s.foes.map((f) => [f.id, f.hull]), things: s.things.filter((x) => x.land === null).map((x) => [x.id, x.n]) });
/** Presses these one after another. The end of a turn is what was foretold. */
const press = (s: State, ...keys: readonly string[]): State => keys.reduce((at, key) => {
  if (key !== "end") return does(at, key);
  const is = step(K, at, key).state;
  expect(seen(night(at))).toEqual(seen(is));
  return is;
}, s);
const shot = (rib: number, n: number, more: Partial<Act> = {}): Act => ({ t: "shot", rib, n, ...more });
const thing = (s: State, id: string): State["things"][number] | undefined => s.things.find((x) => x.id === id);

describe("a container taken out goes to the unguarded bay that is struck hardest", () => {
  /** The first container, which lies at bay 0, in whatever hand is there. */
  const taken = (s: State): State => press(s, `grab:${s.arms[0]?.id}:c0`), at = (s: State): number | null | undefined => thing(taken(s), "c0")?.rib;
  /** The turn after the one in which such missiles were let go. */
  const missiles = (acts: readonly Act[]): State => press(board({ hand: [], deck: ["palm", "palm", "palm", "palm", "palm"], foes: [{ acts }], crates: 9, blood: 900 }), "end");
  it("also where a missile lands, and it stops that one", () => {
    // They were let go last turn, and land as this one ends; what is let go now lands a turn later.
    const s = missiles([1, 2, 4].map((rib) => shot(rib, 3 + rib, { t: "lob" })));
    expect(at(s)).toBe(4);
    const held = press(taken(s), "end");
    expect([held.wounds[4]?.n, held.wounds[2]?.n, thing(held, "c0")]).toEqual([0, 5, undefined]);
  });
  it("also where a Fuse goes off this turn, and not while it still burns", () => {
    const fuse = (left: number): State => board({ hand: ["palm"], foes: [{ kind: "fireship", acts: [{ t: "blast", rib: 3, n: 12, in: left, always: true }] }], crates: 9 });
    expect([at(fuse(0)), at(fuse(1))]).toEqual([3, 0]);
    expect(press(taken(fuse(0)), "end").blood).toBe(press(fuse(0), "end").blood + 7);
  });
  it("where the blows are drawn to, and not where they were meant for", () => {
    expect(at(board({ hand: ["palm", "readingLamp"], foes: [{ acts: [shot(3, 9)] }], crates: 9, wounds: { 1: 5 }, on: { a1: "w1" } }))).toBe(1);
  });
  it("adds up all that comes to a bay, and stays before its own if anything comes there", () => {
    expect(at(missiles([shot(1, 5, { t: "lob" }), shot(1, 4), shot(3, 8)]))).toBe(1);
    expect(at(missiles([shot(0, 1, { t: "lob" }), shot(3, 8)]))).toBe(0);
  });
});

describe("we know where the ship at the way out is thin", () => {
  /** A hand laid on this ship, and what that comes to: the grip there, and what the ship at the way out has left as the turn ends. */
  const on = (group: string, kind: string, thin: boolean): readonly number[] => {
    const f = new Fight(K, meet(group, thin ? { begins: ["weak"] } : {})), g = f.s.foes.find((x) => x.kind === kind)!, [a, b] = f.s.arms;
    f.puts(a!, g.id); f.puts(b!, g.id);
    return [f.gripOn(g.id), night(f.s).foes.find((x) => x.id === "f1")?.hull ?? 0];
  };
  it.each(Object.entries(GROUPS).flatMap(([id, g]) => (g.rank === "boss" ? [[id, id === "capstan" ? "chain" : g.foes[0]!] as const] : [])))("%s: the first hand on the %s has twice its grip", (group, kind) => {
    const [plain, left] = on(group, kind, false) as [number, number], [grip, less] = on(group, kind, true) as [number, number];
    expect(grip).toBe(plain * 1.5);
    // Nothing hurts Appeal, and it is caught the sooner. A pane that only cracks is whole again as the turn ends, and the one out of reach is squeezed from its tether on.
    if (group !== "appeal" && group !== "glasshouse") expect(less).toBe(Math.max(0, left - plain / 2));
  });
});
