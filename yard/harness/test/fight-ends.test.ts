// `fights.every-fight-ends` (ledger B5.29-fights-end; harness unit HT-B): a fight neither the strongest player nor one
// five times as wide can finish fails the stage, with its seed, its board and why, and a fix that mends the rules and
// never caps the fight; a fight only the strongest player stalls in is the player's, listed by this gate and by
// `content.player-cause`, never failed.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game, Verdict } from "../checks/types.ts";
import endsCheck, { FIX } from "../checks/fights/every-fight-ends.check.ts";
import causeCheck from "../checks/content/player-cause.check.ts";
import onlyWide, { longFight, plantEnds } from "../plants/fights/only-wide-ends.plant.ts";
import bothBlockPlant, { bothBlock } from "../plants/fights/both-block.plant.ts";
import * as sim from "../../packages/sim/src/index.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const game = scaffold as unknown as Game;
const root = mkdtempSync(join(tmpdir(), "yard-ends-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: "test" };
const codes = (v: Verdict) => (v.faults ?? []).map((f) => f.code).sort();

describe("fights.every-fight-ends", () => {
  it("fails a fight neither player can finish, with its seed, its board and why, and a mend of the rules", async () => {
    const v = await endsCheck.run(game, plantEnds(game, ctx, "game-fight", [longFight(game, "game")]));
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(["fights.never-ends"]);
    const f = v.faults![0]!;
    expect(f.message).toMatch(/run seed 1000003, its fight 1: the strongest player played 100 turns, and it was still going; a player 5 times as wide played 100 turns, and it was still going\. Neither side can finish it: nobody's health moved over its last 20 turns: nobody hurts anybody\. The board where it stopped: turn 100/);
    expect(f.fix).toBe(FIX);
    expect(f.fix).toMatch(/what repeats costs more each time it repeats/);
    expect(f.fix).toMatch(/Never a turn limit, a cap on turns, or a control that skips or ends the fight/);
  });

  it("passes a fight a wider player ends, listing it as the player's", async () => {
    const made = await onlyWide.make(game, ctx);
    const v = await endsCheck.run(made.game, made.ctx);
    expect(v.state).toBe("pass");
    expect(codes(v)).toEqual([]);
    expect(v.entries).toEqual([{ path: game.content.acts[0].coldOpens[0] }]);
    expect(v.evidence).toMatch(/the player's, not the game's: .* a player 5 times as wide played 6 turns, won; the player played nothing over its last 20 turns/);
  });

  it("passes a game whose fights all end", async () => {
    const v = await endsCheck.run(game, plantEnds(game, ctx, "all-end", []));
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/every fight ended/);
  });

  it("never acts on a reading of other content", async () => {
    const other = { ...game, content: { ...game.content, starterDeck: [...game.content.starterDeck, game.content.starterDeck[0]!] } };
    const v = await endsCheck.run(other as Game, plantEnds(game, ctx, "stale", [longFight(game, "game")]));
    expect(codes(v)).not.toContain("fights.never-ends");
    expect(v.evidence).not.toMatch(/run seed 1000003/);
  }, 300_000);

  it("lists a fight both players end far past the ordinary ones as the game's, and passes", async () => {
    const slow = { ...longFight(game, "player", { wider: 60 }), fault: "slow" as const, wider: { turns: 60, end: "won" as const, hpLost: 0, foeHpLost: 30 } };
    const v = await endsCheck.run(game, plantEnds(game, ctx, "slow", [slow]));
    expect(v.state).toBe("pass");
    expect(v.entries).toEqual([{ path: game.content.acts[0].coldOpens[0] }]);
    expect(v.evidence).toMatch(/the game's, and it ends, slowly: .* a player 5 times as wide played 60 turns, won/);
  });
});

describe("content.player-cause", () => {
  it("lists a fight only the strongest player stalls in, and fails nothing", async () => {
    const made = await onlyWide.make(game, ctx);
    const v = await causeCheck.run(made.game, made.ctx);
    expect(v.state).toBe("pass");
    expect(v.entries).toEqual([{ path: game.content.acts[0].coldOpens[0] }]);
    expect(v.evidence).toMatch(/a fight the strongest player stalls in: the player's, not the game's/);
  });
});

describe("the fixture fight where both sides only block", () => {
  it("is a fight nobody can hurt anybody in", () => {
    const g = bothBlock(game);
    const cold = g.content.cases[g.content.acts[0].coldOpens[0]!]!;
    for (const slot of cold.enemies) expect(g.content.enemies[slot.enemy]!.pattern.actions.every((a) => a.effect.every((op) => op.op === "gainBlock"))).toBe(true);
    for (const id of g.content.starterDeck) {
      const d = g.content.cards[id] as { readonly base?: { readonly effect: readonly { readonly op: string }[] } };
      if (d.base !== undefined) expect(d.base.effect.map((op) => op.op)).toEqual(["block"]);
    }
  });

  // The reading is builder A's (`readFightEnds`, harness unit HT-A): until it is in this tree the plant reads blind.
  it.skipIf(typeof (sim as Record<string, unknown>)["readFightEnds"] !== "function")("fails the gate as the game's", async () => {
    const { loadGame } = await import("../cmd/check.ts");
    const stub = await loadGame("stub");
    const made = await bothBlockPlant.make(stub, { ...ctx, root: join(import.meta.dirname, "..", ".."), plant: null });
    const v = await endsCheck.run(made.game, made.ctx);
    expect(codes(v)).toEqual(["fights.never-ends"]);
  }, 300_000);
});
