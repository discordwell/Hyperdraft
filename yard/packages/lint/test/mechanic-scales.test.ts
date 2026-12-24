// `mechanic.scales` (BRIEF 5.24): a game whose cards carry a module's data has
// a defining module that states, for each, what it grows with, so the scaling measure can read it. It passes a game
// whose cards carry no module data, fails its plant on any game, and fails a statement that is not words. Read on fixed
// and fixture games only.

import { describe, expect, it } from "vitest";
import contract from "../src/mechanic/contract.ts";
import check from "../src/mechanic/scales.ts";
import plant from "../src/mechanic/scales-unstated.ts";
import type { Ctx, Game } from "../src/types.ts";
import { loadGame } from "../../../harness/run/load-game.ts";
import { fixture } from "../../sim/test/contract/fixture.ts";
import { bet, herdGame } from "../../sim/test/contract/herd.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctxOf = (gameId: string): Ctx => ({ gameId, plan: { source: "test", counts: {} }, root: YARD, stamp, workers: 1, plant: null });
const withScales = (game: Game, scales: unknown): Game => ({ ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: { ...game.rules.mechanics.defining, scales } as Game["rules"]["mechanics"]["defining"] } } });
const codes = (v: { readonly faults?: readonly { readonly code: string }[] }) => (v.faults ?? []).map((f) => f.code);

describe("mechanic.scales", async () => {
  const first = await loadGame("four-dollars");

  it("is refused by the contract where the statement is not a function", async () => {
    const plan = { source: "fixture plan", counts: {}, mechanics: { defining: "cairn", risk: "echo" }, growth: ["the cairn", "tiers", "stones carried"] };
    const v = await contract.run(withScales(fixture, "turns"), { ...ctxOf("x4-fixture"), plan });
    expect(v.faults?.map((f) => [f.code, f.path])).toEqual([["mechanic.type", "rules.mechanics.defining.scales"]]);
  });

  it("passes a game whose cards carry no module data: the first game, the fixture", async () => {
    for (const [id, game] of [["four-dollars", first], ["x4-fixture", fixture]] as const) {
      const v = await check.run(game, ctxOf(id));
      expect([id, v.state, codes(v)]).toEqual([id, "pass", []]);
    }
  });

  it("catches its plant on any game", async () => {
    for (const [id, game] of [["four-dollars", first], ["x4-fixture", fixture]] as const) {
      const made = await plant.make(game, ctxOf(id));
      expect([id, codes(await check.run(made.game, made.ctx))]).toEqual([id, ["mechanic.scales-unstated"]]);
    }
  });

  it("fails a statement that throws or is not a list of words, and passes one that is", async () => {
    const made = await plant.make(fixture, ctxOf("x4-fixture"));
    const at = (scales: unknown) => check.run(withScales(made.game, scales), made.ctx);
    const stated = await at(() => ["course:fires before it this Work"]);
    expect([stated.state, codes(stated)]).toEqual(["pass", []]);
    expect(stated.evidence).toMatch(/1 cards grow with a count \(.*: course:fires before it this Work\)/);
    expect(codes(await at(() => []))).toEqual([]);
    expect(codes(await at(() => [""]))).toEqual(["mechanic.scales-words"]);
    expect(codes(await at(() => "turns"))).toEqual(["mechanic.scales-words"]);
    expect(codes(await at(() => { throw new Error("no data"); }))).toEqual(["mechanic.scales-words"]);
  });

  // A card speaks to a module by a `mech` operation on its face (ask T3-card-mech) and carries no `mech` table: the
  // scaling measure reads it as module data (discover scalers.ts moduleData), and lists it unread with no statement. The
  // gate read only the table, so the herd fixture's four module cards passed with nothing stated (HR check, 2026-12-10).
  it("reads a card whose face speaks to a module, and a statement the risk module gives", async () => {
    const none = await check.run(herdGame as unknown as Game, ctxOf("herd-fixture"));
    expect([none.state, codes(none)]).toEqual(["fail", ["mechanic.scales-unstated"]]);
    expect(none.faults?.[0]?.message).toMatch(/^4 cards carry a module's data .*\(Lasso, Call Out, Holler, Wager\)/);
    const risk = { ...bet, scales: () => [] };
    const stated = { ...herdGame, rules: { ...herdGame.rules, mechanics: { ...herdGame.rules.mechanics, risk } } } as unknown as Game;
    const v = await check.run(stated, ctxOf("herd-fixture"));
    expect([v.state, v.examined, codes(v)]).toEqual(["pass", 4, []]);
  });
});
