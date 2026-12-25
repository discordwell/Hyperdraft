// Nobody is met twice (rulings of the owner, 2026-12-25, docs/yard/BRIEF.md 5.161 and 5.164): "if you meet a SCP earlier in the
// run then you'll never meet that same SCP later in the run, *unless* canonically there are multiple instances of it!", "meet-once
// for *all* SCPs, non-elites included!"; one whose Hard room he walked past "you *can* encouter ... later"; "SCP trophies should be
// unique". Whole runs as the game deals them, each fight won, by every sort of way through the plan.

import { describe, expect, it } from "vitest";
import type { CaseId } from "../../../packages/core/src/index.ts";
import { caseSlots } from "../../../packages/core/src/index.ts";
import { onlyOne } from "../content/canon.ts";
import { game } from "../content/index.ts";
import { PLAN } from "../content/map.ts";
import { roomOf } from "../mechanics/cage/data.ts";
import { wholeRun } from "./helpers/whole-run.ts";

const GOT_OUT = PLAN.meetsOnce!.out!;
/** Everybody in a room who is the only one there is, each as often as he stands there. */
const alone = (c: CaseId): readonly string[] => roomOf(game, game.content.cases[c]!).flatMap((e) => onlyOne(e) ?? []);
const twice = <T,>(xs: readonly T[]): readonly T[] => xs.filter((x, i) => xs.indexOf(x) !== i);

/** Whom he makes for, or keeps away from: anybody, plain fights, Unknown rooms, Hard rooms, none of those. */
const WAYS = { any: {}, fights: { fight: 1 }, unknown: { odd: 2, fight: 1 }, hard: { hard: 1 }, past: { hard: -1, fight: 1 } } as const satisfies Readonly<Record<string, Readonly<Record<string, number>>>>;

describe.each(Object.entries(WAYS))("a run that likes %s", (_, likes: Readonly<Record<string, number>>) => {
  const runs = Array.from({ length: 12 }, (_, i) => wholeRun(300 + i, i % 2 === 0 ? "hard" : "regular", (kind) => likes[kind] ?? 0));

  it("holds nobody twice who is the only one there is, and no room twice", () => {
    for (const { fights } of runs) {
      expect(twice(fights.map((f) => f.case))).toEqual([]);
      expect(twice(fights.flatMap((f) => alone(f.case)))).toEqual([]);
    }
  });

  it("meets who got out only once his Hard room lies behind, twice an act at most, and he waits at the gate no longer", () => {
    for (const { fights, state } of runs) {
      const out = fights.filter((f) => GOT_OUT.rooms[f.case] !== undefined);
      for (const f of out) expect([f.case, f.loose.includes(GOT_OUT.rooms[f.case]!)]).toEqual([f.case, true]);
      for (const act of [1, 2, 3]) expect(out.filter((f) => f.act === act).length).toBeLessThanOrEqual(GOT_OUT.most);
      expect(out.filter((f) => state.run.flags.includes(GOT_OUT.rooms[f.case]!))).toEqual([]);
    }
    if (likes["hard"] !== 1) expect(runs.some(({ fights }) => fights.some((f) => GOT_OUT.rooms[f.case] !== undefined))).toBe(true);
  });

  it("is offered a trophy that is an SCP once, taken or left, and never one it met or meets", () => {
    for (const { fights, offers } of runs) {
      const is = offers.map((o) => [...new Set(o)].flatMap((r) => game.content.relics[r]!.is ?? []));
      expect(twice(is.flat())).toEqual([]);
      const met = new Set(fights.flatMap((f) => alone(f.case)));
      expect(is.flat().filter((x) => met.has(x))).toEqual([]);
    }
  });
});

it("no room holds two of one of whom there is one, on either setting", () => {
  const two = Object.values(game.content.cases).flatMap((c) => twice(caseSlots(c).flatMap((s) => onlyOne(s.enemy) ?? [])).map((who) => `${c.id}: ${who}`));
  expect(two).toEqual([]);
});
