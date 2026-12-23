// Two kinds of blow, asked for so on 2026-12-23: an edge opens a wound, and a hammer, a ram or a missile takes the blood at once.

import { expect, test } from "vitest";
import { rain } from "../content/foes/common.ts";
import { tell } from "../fight/words.ts";
import type { Act } from "../fight/types.ts";
import { loose } from "../rules/dice.ts";
import { board, end, events, K } from "./board.ts";

const shot = (rib: number, n: number, more: Partial<Act> = {}): Act => ({ t: "shot", rib, n, ...more });
const wounds = (s: { readonly wounds: readonly { readonly n: number }[] }): number[] => s.wounds.map((w) => w.n);

test("a blunt blow takes the blood as it lands and leaves no wound, an edge opens one that bleeds the turn after", () => {
  const by = (blunt: boolean) => board({ hand: [], foes: [{ acts: [shot(2, 9, { blunt })] }], blood: 50 });
  expect([end(by(true)).blood, wounds(end(by(true)))]).toEqual([41, [0, 0, 0, 0, 0]]);
  expect([end(by(false)).blood, wounds(end(by(false)))]).toEqual([50, [0, 0, 9, 0, 0]]);
  expect(events(by(true), "end")).toContainEqual({ t: "batter", by: "f1", rib: 2, n: 9 });
});

test("what stands before the bay stops as much of the one as of the other", () => {
  const s = board({ hand: ["palm"], foes: [{ acts: [shot(2, 9, { blunt: true })] }], things: [{ kind: "crate", n: 7, rib: 2, in: "a0" }], blood: 50 });
  expect(end(s).blood).toBe(48);
});

test("a missile and what goes off are blunt, whoever sends them", () => {
  for (const acts of [[{ t: "lob", rib: 1, n: 6 }], [{ t: "blast", rib: 1, n: 6, always: true }]] as Act[][]) {
    let s = board({ hand: [], foes: [{ acts }, { hull: 50, acts: [] }], blood: 50 });
    for (let i = 0; i < 2 && s.blood === 50; i++) s = end(s);
    expect([s.blood, wounds(s)], acts[0]!.t).toEqual([44, [0, 0, 0, 0, 0]]);
  }
});

test("a ship says which its blow is, and several blows at once never go for one bay twice", () => {
  const says = (blunt: boolean): string => tell(K, board({ hand: [], foes: [{ acts: [shot(2, 9, { blunt })] }], turn: 1 }), "f1").now ?? "";
  expect([says(true), says(false)]).toEqual([expect.stringContaining("takes the blood at once and leaves no wound"), expect.stringContaining("opens a wound")]);
  for (let seed = 1; seed < 40; seed++) for (const bays of [2, 3, 4, 5]) {
    const roll = loose(seed), blows = rain((n) => Math.floor(roll() * n), bays, 4, { blunt: true });
    expect(new Set(blows.map((a) => a.rib)).size).toBe(bays);
    expect(blows.every((a) => a.t === "shot" && a.n === 4 && a.blunt === true && (a.rib ?? 9) < 5)).toBe(true);
  }
});
