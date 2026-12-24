// Two kinds of blow, asked for so on 2026-12-23: an edge opens a wound, and a hammer, a ram or a missile takes the blood at once.

import { expect, test } from "vitest";
import { row, strewn } from "../content/foes/common.ts";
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

test("a ship says which its blow is, and several blows at once never go for one bay twice", () => {
  const says = (blunt: boolean): string => tell(K, board({ hand: [], foes: [{ acts: [shot(2, 9, { blunt })] }], turn: 1 }), "f1").now ?? "";
  expect([says(true), says(false)]).toEqual([expect.stringContaining("takes the blood at once and leaves no wound"), expect.stringContaining("opens a wound")]);
  for (let seed = 1; seed < 40; seed++) for (const bays of [2, 3, 4, 5]) {
    const roll = loose(seed), dice = (n: number): number => Math.floor(roll() * n), side = row(dice, bays, 4), apart = strewn(dice, bays, 4, "lob"), at = (all: readonly Act[]): number[] => all.map((a) => a.rib ?? 9).sort((a, b) => a - b);
    for (const all of [side, apart]) { expect(new Set(at(all)).size).toBe(bays); expect(at(all).every((r) => r < 5)).toBe(true); expect(all.every((a) => a.n === 4)).toBe(true); }
    expect(at(side).at(-1)! - at(side)[0]!).toBe(bays - 1);
  }
});

test("a missile with a blunt head takes the blood at once as it lands", () => {
  const s = end(board({ hand: [], foes: [{ acts: [{ t: "lob", rib: 2, n: 6, blunt: true }] }], blood: 50 })), after = end({ ...s, foes: s.foes.map((f) => ({ ...f, acts: [], still: 9 })) });
  expect([s.things.filter((x) => x.kind === "shell").length, s.blood, after.blood, wounds(after)]).toEqual([1, 50, 44, [0, 0, 0, 0, 0]]);
});

test("what the siege adds goes on the first of several blows", () => {
  const blows = (lights: number): number[] => { const s = end(board({ hand: [], foes: ["bouncer"], blood: 999, lights })); return (s.foes[0]?.acts ?? []).flatMap((a) => (a.t === "shot" ? [a.n ?? 0] : [])); };
  const calm = blows(40), dark = blows(1);
  expect(new Set(calm).size).toBe(1);
  expect(dark[0]).toBeGreaterThan(calm[0]!);
  expect(dark.slice(1)).toEqual(calm.slice(1));
});
