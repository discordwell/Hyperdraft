// `content.boss-threatens` (ledger LN74; harness unit HS-B, rebuilt in HT-B): a boss threatens the player on his own
// turns, read from what each turn cost the player who was there. It fails its plants, a boss that waits and the boss the
// owner called idle (raises that never land, hits his old walls take whole); it passes a boss that sets up for two turns
// and then ramps, a slow burn, and a boss a strong deck fells on the player's first turn in one fight of fifty, printing
// that; it lists a route that fells it so often, and fails nothing for it.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game, Verdict } from "../checks/types.ts";
import bossCheck from "../checks/content/boss-threatens.check.ts";
import waits from "../plants/content/boss-waits.plant.ts";
import walled from "../plants/content/boss-walled.plant.ts";
import { bossReading, fightOf } from "../plants/content/boss-base.ts";
import { plantLab } from "../plants/content/census-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const game = scaffold as unknown as Game;
const root = mkdtempSync(join(tmpdir(), "yard-boss-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: "test" };
const codes = (v: Verdict) => (v.faults ?? []).map((f) => f.code).sort();

describe("content.boss-threatens", () => {
  it("fails a boss that pauses two turns, hits once and then does nothing, saying what its turns did", async () => {
    const made = await waits.make(game, ctx);
    const v = await bossCheck.run(made.game, made.ctx);
    expect(codes(v)).toEqual(["content.boss-idle"]);
    const f = v.faults![0]!;
    expect(f.message).toMatch(/does nothing to the player on 80% of its turns after its first 2 \(120 of 150, over 30 fights .*\), over the line .* It waits 2 turns before its first threat, and its turns after the set-up were: nothing 120, health taken 30/);
    expect(f.fix).toMatch(/Never forbid a strong deck felling it on the first turn \(LN74\)/);
  });

  // Regression (HT-B, 2026-12-11): HS's reading counted a raise of the boss's strength and a wall struck as threats, and
  // passed Aldous Stowe on the owner's own boards (0% idle). In his own fight the boss did nothing twice, the household's
  // hit fell on a wall he laid on his first turn, and he won the next turn at full health.
  it("fails the boss the owner called idle: raises that never land and hits his standing walls take whole", async () => {
    const made = await walled.make(game, ctx);
    const v = await bossCheck.run(made.game, made.ctx);
    expect(codes(v)).toEqual(["content.boss-idle"]);
    expect(v.faults![0]!.message).toMatch(/does nothing to the player on 100% of its turns after its first 2 \(150 of 150/);
    expect(v.faults![0]!.message).toMatch(/as people played it, on 100% of 2 turns \(2 recorded fights\)/);
    expect(v.faults![0]!.message).toMatch(/set-up that never came due 120, nothing 30/);
  });

  it("fails a boss by people's own fights alone, though the measuring player meets its threats", async () => {
    const fights = [...Array.from({ length: 30 }, () => fightOf("--HHHH")), fightOf("--W", { by: "person" })];
    const v = await bossCheck.run(game, plantLab(ctx, "people", "boss", bossReading(game, "stub", fights)));
    expect(codes(v)).toEqual(["content.boss-idle"]);
    expect(v.faults![0]!.message).toMatch(/^[^;]* does nothing to the player as people played it, on 100% of 1 turns/);
  });

  it("passes a boss whose raises land within two turns, and fails one whose raises never land", async () => {
    const lands = bossReading(game, "stub", Array.from({ length: 30 }, () => fightOf("--RHRHRRH")));
    expect(codes(await bossCheck.run(game, plantLab(ctx, "lands", "boss", lands)))).toEqual([]);
    const never = bossReading(game, "stub", Array.from({ length: 30 }, () => fightOf("--RRRRRH")));
    const v = await bossCheck.run(game, plantLab(ctx, "never", "boss", never));
    expect(codes(v)).toEqual(["content.boss-idle"]);
    expect(v.faults![0]!.message).toMatch(/set-up that never came due 90, set-up that came due 60, health taken 30/);
  });

  it("passes a slow burn: a little health every turn from the first", async () => {
    const r = bossReading(game, "stub", Array.from({ length: 30 }, () => fightOf("HHHHHHHH")));
    const v = await bossCheck.run(game, plantLab(ctx, "burn", "boss", r));
    expect(v.state).toBe("pass");
  });

  // The HU check's "Not held" 9: a boss read only against a player it beats reads busy whatever it does.
  it("reads a boss the measuring player beats almost never as untrusted, and says so", async () => {
    const r = bossReading(game, "stub", Array.from({ length: 30 }, (_, i) => fightOf("HHHHHHHH", { result: i < 2 ? "won" : "lost" })));
    const v = await bossCheck.run(game, plantLab(ctx, "losing", "boss", r));
    expect(v.state).toBe("untrusted");
    expect(v.evidence).toMatch(/untrusted: the measuring player wins 2 of 30 runs against the acts' bosses/);
  });

  it("reads a booking of another kind as stale, never as passed", async () => {
    const r = { ...bossReading(game, "stub", Array.from({ length: 30 }, () => fightOf("HHHH"))), reading: 1 };
    const v = await bossCheck.run(game, plantLab(ctx, "old", "boss", r));
    expect(codes(v)).toEqual(["content.stale-boss"]);
    expect(v.state).toBe("fail");
  });

  it("passes a boss held down by the player for turns on end: a turn no foe stood in is nobody's turn", async () => {
    const r = bossReading(game, "stub", Array.from({ length: 30 }, () => fightOf("HHHH______")));
    const v = await bossCheck.run(game, plantLab(ctx, "held", "boss", r));
    expect(codes(v)).toEqual([]);
    expect(v.evidence).toMatch(/0% of 60 turns after set-up do nothing/);
  });

  it("passes a boss whose moves the player spends cards to stop: nothing lands, and bare each would have", async () => {
    const r = bossReading(game, "stub", Array.from({ length: 30 }, () => fightOf("HHSSSSSS")));
    const v = await bossCheck.run(game, plantLab(ctx, "answered", "boss", r));
    expect(codes(v)).toEqual([]);
  });

  it("fails a boss that idles against one route though it threatens the rest, naming the route", async () => {
    const fights = [...Array.from({ length: 40 }, () => fightOf("HHHHHH", { route: "most decks" })), ...Array.from({ length: 6 }, () => fightOf("HH------", { route: "a deck that holds every piece" }))];
    const v = await bossCheck.run(game, plantLab(ctx, "one-route", "boss", bossReading(game, "stub", fights)));
    expect(codes(v)).toEqual(["content.boss-idle"]);
    expect(v.faults![0]!.message).toMatch(/does nothing to the player against a deck that holds every piece, on 100% of 36 turns/);
  });

  it("passes a boss that sets up for two turns and then ramps", async () => {
    const r = bossReading(game, "stub", Array.from({ length: 30 }, () => fightOf("RRHHHHA")));
    const v = await bossCheck.run(game, plantLab(ctx, "ramps", "boss", r));
    expect(codes(v)).toEqual([]);
    expect(v.state).toBe("pass");
  });

  it("passes a boss felled on the first turn by one deck in fifty, and prints it", async () => {
    const fights = [fightOf("", { turns: 1, route: "a strong deck" }), ...Array.from({ length: 49 }, () => fightOf("HHHH", { route: "a strong deck" }))];
    const v = await bossCheck.run(game, plantLab(ctx, "first-turn", "boss", bossReading(game, "stub", fights)));
    expect(v.state).toBe("pass");
    expect(v.entries).toEqual([]);
    expect(v.evidence).toMatch(/felled on the first turn 1 of 50 \(a strong deck\)/);
    expect(v.evidence).toMatch(/no route fells a boss on the first turn often/);
  });

  it("lists a route that fells the boss on the first turn in one fight of three, and fails nothing for it", async () => {
    const fights = Array.from({ length: 30 }, (_, i) => (i % 3 === 0 ? fightOf("", { turns: 1, route: "the hammer" }) : fightOf("HHHH", { route: "the hammer" })));
    const v = await bossCheck.run(game, plantLab(ctx, "common", "boss", bossReading(game, "stub", fights)));
    expect(v.state).toBe("pass");
    expect(v.entries!.length).toBe(1);
    expect(v.evidence).toMatch(/common first-turn kills, rare and welcome no longer: .* by the hammer in 33%/);
  });
});

describe("a boss no run reached", () => {
  it("leaves the reading blind, never passed", async () => {
    const r = { ...bossReading(game, "stub", Array.from({ length: 30 }, () => fightOf("HHHH"))), unread: [{ name: "The Last One", tier: "boss" as const }] };
    const v = await bossCheck.run(game, plantLab(ctx, "unread", "boss", r));
    expect(v.state).toBe("blind");
    expect(v.evidence).toMatch(/The Last One \(boss\): not reached by any run, the player's or a person's, so the reading is blind there/);
  });
});

describe("a boss read in the lab", () => {
  it("fails one that idles, saying no run reached it and how it was read", async () => {
    const base = bossReading(game, "stub", Array.from({ length: 12 }, () => fightOf("--H----", { route: "the starter in the lab" })));
    const r = { ...base, cases: base.cases.map((c) => ({ ...c, lab: true as const })) };
    const v = await bossCheck.run(game, plantLab(ctx, "lab", "boss", r));
    expect(codes(v)).toEqual(["content.boss-idle"]);
    expect(v.faults![0]!.message).toMatch(/read in the lab from the starter at ten times its health: no run reached it/);
  });
});
