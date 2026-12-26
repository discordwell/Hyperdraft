// The Ashworth House, the last case (rules 189 to 193; src/act3/house.ts): a form of it for every kit a run can leave you, his
// Reflection and what holds it back, and a house that does not let you stand there.

import { describe, expect, it } from "vitest";
import type { GameState, PieceKind, RunState } from "@yard/core";
import { runCondition } from "@yard/core";
import { noir } from "../src/index.ts";
import type { HouseKind } from "../src/act3/house.ts";
import { HOUSE_KINDS, houseId } from "../src/act3/house.ts";
import { edit, enc, end, see, start } from "./verify/helpers.ts";

/** The house with this kit and the rite done: Ashworth comes through the glass. */
function throughTheGlass(kinds: readonly HouseKind[]): GameState {
  const s = start(noir, { case: houseId(kinds), deck: Array<string>(14).fill("mop_the_floor"), hp: 900, kit: ["book", ...kinds] });
  return end(noir, edit(s, (c) => enc(c).progress.beats[0]!.steps.forEach((st, i) => {
    if (i > 0) st.filled = true;
    else st.placed = st.def.goals.find((g) => g.goal === "symbols")!.count - 1;
  })), [1]);
}

// R35, 5.15: whatever was found on the way, the last case can be played with it.
it("has one form, and only one, for every kit the deal and the top-up can leave", () => {
  const boss = noir.content.acts[2]!.boss;
  const kits = HOUSE_KINDS.reduce<HouseKind[][]>((all, k) => [...all, ...all.map((x) => [...x, k])], [[]]).filter((k) => k.length === 2 || k.length === 3);
  for (const kinds of kits) {
    const run = { kit: (["book", ...kinds] as PieceKind[]).map((kind) => ({ kind, name: kind, from: "carried", elite: false })) } as unknown as RunState;
    expect(boss.variants.filter((v) => v.when.every((c) => runCondition(noir, run, c))).map((v) => v.case), kinds.join(",")).toEqual([houseId(kinds)]);
  }
  expect(kits).toHaveLength(boss.variants.length);
});

// B43, the players' reading (2026-12-22): with everybody beaten and one step left, nothing in the room hurt, so a player who put
// nothing on it stood there for ninety turns.
it("presses you with everybody beaten: every turn costs more than the last", () => {
  let s = edit(throughTheGlass(["bell", "candle"]), (c) => { const e = enc(c); e.enemies.length = 0; for (const st of e.progress.beats[1]!.steps) st.filled = true; });
  const costs: number[] = [];
  for (let i = 0; i < 4; i++) { costs.push(see(s).incoming.total); s = end(noir, s); }
  expect(costs[0]).toBeGreaterThan(0);
  expect(costs.slice(1).every((n, i) => n > costs[i]!)).toBe(true);
});

describe("his Reflection (rules 61, 139)", () => {
  it.each([["steps out of the glass in the end", ["bell", "candle"], true], ["never does while you have the chant", ["candle", "chant"], false]] as const)("%s", (_, kinds, comes) => {
    let s = throughTheGlass(kinds), out = false;
    for (let i = 0; i < 9 && !out; i++) { s = end(noir, edit(s, (c) => { c.run.hp = 900; })); out = enc(s).enemies.some((e) => e.enemy === "ashworths_reflection"); }
    expect([out, (enc(s).progress.meter?.filled ?? 0) > 0]).toEqual([comes, comes]);
  });
});
