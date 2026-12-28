// What the owner asked of the ships' blows on 2026-12-23: every ship of a later act strikes harder and has more hull; and there are two kinds of blow.

import { expect, test } from "vitest";
import { book } from "../content/index.ts";
import type { Door } from "../fight/door.ts";
import { meetingOf } from "../rules/reckon.ts";
import type { Difficulty } from "../rules/types.ts";
import { board, end } from "./board.ts";
import { begin } from "./quick.ts";

const door = book.door as Door;

test.each(["regular", "hard"] as const)("the same ships strike harder in a later act and have more hull, on %s", (difficulty: Difficulty) => {
  const of = (group: string, act: number) => {
    const { foes } = door.start({ ...meetingOf(book, { ...begin(3, difficulty), act, /* no Swarmers hold any of them */ lights: 1 }, book.groups[group]!.rank, group), seed: 1 });
    return { hull: foes.reduce((n, f) => n + f.hull, 0), blows: foes.reduce((n, f) => n + f.acts.reduce((m, a) => m + (a.t === "shot" ? (a.n ?? 0) : 0), 0), 0) };
  };
  const all = Object.keys(book.groups).map((g) => [of(g, 1), of(g, 2), of(g, 3)] as const), sum = (act: 0 | 1 | 2, what: "hull" | "blows"): number => all.reduce((n, x) => n + x[act][what], 0);
  for (const acts of all) for (const what of ["hull", "blows"] as const) expect(acts[2][what]).toBeGreaterThanOrEqual(acts[0][what]);
  for (const what of ["hull", "blows"] as const) for (const act of [1, 2] as const) expect(sum(act, what), what).toBeGreaterThan(sum(0, what));
});

test("a blunt blow takes the blood as it lands and leaves no wound, an edge opens one that bleeds the turn after", () => {
  const by = (blunt: boolean) => { const s = end(board({ hand: [], foes: [{ acts: [{ t: "shot", rib: 2, n: 9, blunt }] }], blood: 50 })); return [s.blood, s.wounds[2]!.n]; };
  expect([by(true), by(false)]).toEqual([[41, 0], [50, 9]]);
});
