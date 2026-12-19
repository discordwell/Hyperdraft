// `bold.far-stronger` (ledger LN70, narrowed by LN380; harness units HQ and HZ-b): which card carries a deck with nothing
// arranged, a reading for the tuning stages. It passes a sound result (two strong cards close together, the rest
// ordinary) and a centrepiece that reads near the median with nothing arranged; it fails a result that is missing, of
// other content, or that left a card unread; it lists its plants, a pool card far stronger than the rest and the same
// card in the starter, and reads the starter's own work, listing a starter card that takes most of its damage for little
// of its effort. Since 2026-12-14 (LN380) each is an entry, never a fault: the check passes, and each reading names the
// number, the card, the next strongest and a fix that is never a cap.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game, Verdict } from "../checks/types.ts";
/** The verdict as a tuning stage is given it: passed, with the card listed and its reading in the evidence. */
const forTuning = (v: Verdict, card?: string): string => {
  expect(v.faults ?? []).toEqual([]);
  expect(v.state).toBe("pass");
  if (card !== undefined) expect(v.entries).toContainEqual({ path: card });
  expect(v.evidence).toContain("for tuning, no fault (LN380): ");
  return v.evidence;
};
import farStronger from "../checks/bold/far-stronger.check.ts";
import card from "../plants/bold/far-stronger-card.plant.ts";
import starter from "../plants/bold/far-stronger-starter.plant.ts";
import work from "../plants/bold/far-stronger-work.plant.ts";
import tier from "../plants/bold/far-stronger-tier.plant.ts";
import { SOUND, plantStrength, soundStrength } from "../plants/bold/strength-base.ts";
import { openHarness } from "../checks/registry.ts";
import { CRESCENDO, centre } from "../../packages/discover/test/fixtures/strength.ts";
import { YARD } from "./toy.ts";

// The scaffold with an ordinary pool and a centrepiece with its partners: fourteen cards a player can hold.
const game = centre as unknown as Game;
const root = mkdtempSync(join(tmpdir(), "yard-strength-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
// A planted context: the check reads the result where the plant wrote it and never makes one.
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: null };
const codes = (v: Verdict) => (v.faults ?? []).map((f) => f.code).sort();
const planted = async (name: string, of?: (card: string, i: number) => number, change: (r: Awaited<ReturnType<typeof soundStrength>>["result"]) => Awaited<ReturnType<typeof soundStrength>>["result"] = (r) => r) =>
  plantStrength(ctx, name, change((await soundStrength(game, "stub", of)).result));

describe("bold.far-stronger at the tiers a run reaches", () => {
  // Ask T5-strength-tier (the second game): Temper read as a weak card at the starter's tier, where a run that raised
  // its edges felled the act's elite on its first Work.
  it("lists a card ordinary at the starter's tier and far stronger a tier up, naming the tier, and fails nothing", async () => {
    const made = await tier.make(game, ctx);
    const v = await farStronger.run(made.game, made.ctx);
    const e = forTuning(v);
    expect(v.entries?.length).toBe(1);
    expect(e).toMatch(/carries the starter raised to tier 1, a tier the run's growth gives by the second act, with nothing arranged: it adds \+2\d\.\d health a fight over the median card there .*; at the starter's tier it adds \+?-?\d\.\d/);
    expect(e).toMatch(/never cap it or its tiers/);
    expect(e).toMatch(/at tier 1: /);
  });
});

describe("bold.far-stronger", () => {
  it("passes a sound result: two strong cards close together and the rest ordinary", async () => {
    const v = await farStronger.run(game, await planted("sound"));
    expect(codes(v)).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.examined).toBeGreaterThanOrEqual(2);
  });

  it("passes a centrepiece: worth little with nothing arranged, whatever its height beside its partners", async () => {
    // The scaffold's cards: the centrepiece reads at the median in the starter and the drafts, where the measure reads.
    const v = await farStronger.run(game, await planted("centre", (c, i) => (c === CRESCENDO ? 1.2 : SOUND[i % SOUND.length]!)));
    expect(v.state).toBe("pass");
  });

  // LN380: red before 2026-12-14 (a bold.far-stronger fault, a band failed and a round opened), green after.
  it("lists a pool card far stronger than the rest, and the same card in the starter, for tuning, and fails nothing", async () => {
    for (const p of [card, starter]) {
      const made = await p.make(game, ctx);
      const v = await farStronger.run(made.game, made.ctx);
      const e = forTuning(v);
      expect(v.entries?.length, p.id).toBe(1);
      // The number, the card, the next strongest, and a fix in the owner's terms that is never a cap.
      expect(e).toMatch(/adds \+2\d\.\d health a fight over the median card .* times the next strongest card, .* \(\+\d+\.\d\)/);
      expect(e).toMatch(/strength\.times, proposed/);
      expect(e).toMatch(/need arranging .* or raise at least two rivals to its height; keep its height, never cap it/);
      expect(e).toContain("a card that wins a run by itself is balance.no-cruise's");
      if (p === starter) expect(e).toMatch(/\(a starter card\)/);
    }
  });

  it("lists the owner's own case as a plant: a starter card doing the starter's work while every slot reads sound", async () => {
    const made = await work.make(game, ctx);
    const e = forTuning(await farStronger.run(made.game, made.ctx));
    expect(e).toMatch(/takes 5\d% of the health the starter takes off foes for 28% of the effort/);
  });

  it("lists a starter card that takes most of the starter's damage for little of its effort", async () => {
    const sound = await soundStrength(game, "stub");
    const names = sound.result.cards.filter((c) => c.inStarter).map((c) => c.name);
    const [a, b] = names as [string, string];
    const fights = Array.from({ length: 60 }, (_, i) => ({ [a]: 48 + (i % 5), [b]: 10 }));
    const effort = Array.from({ length: 60 }, () => ({ [a]: 1, [b]: 3 }));
    const ids = sound.result.cards.filter((c) => c.inStarter).map((c) => ({ card: c.card, name: c.name, copies: 1 }));
    const v = await farStronger.run(game, plantStrength(ctx, "work", { ...sound.result, work: { fights: 60, dealt: fights, effort, cards: ids } }));
    expect(forTuning(v)).toMatch(new RegExp(`${a} takes 8\\d% of the health the starter takes off foes for 25% of the effort`));
  });

  it("lists a reward card that does the work of the starter it joins, and says it is a reward card added to the starter", async () => {
    const sound = await soundStrength(game, "stub");
    const inStarter = sound.result.cards.filter((c) => c.inStarter);
    const reward = sound.result.cards.find((c) => !c.inStarter)!;
    const [a] = inStarter.map((c) => c.name) as [string];
    const even = Array.from({ length: 60 }, () => ({ [a]: 10 }));
    const ones = Array.from({ length: 60 }, () => ({ [a]: 1 }));
    const ids = inStarter.map((c) => ({ card: c.card, name: c.name, copies: 1 }));
    const withReward = { fights: 60, dealt: Array.from({ length: 60 }, (_, i) => ({ [a]: 10, [reward.name]: 48 + (i % 5) })), effort: Array.from({ length: 60 }, () => ({ [a]: 3, [reward.name]: 1 })), cards: [...ids, { card: reward.card, name: reward.name, copies: 1 }] };
    const v = await farStronger.run(game, plantStrength(ctx, "reward", { ...sound.result, work: { fights: 60, dealt: even, effort: ones, cards: ids }, rewardWork: [{ card: reward.card, work: withReward }] }));
    const message = forTuning(v, reward.card);
    expect(message).toMatch(new RegExp(`for tuning, no fault \\(LN380\\): ${reward.name} \\(a reward card, one copy added to the starter\\) takes 8\\d% of the health the starter with it takes off foes`));
    expect(message).toContain("it carries any starter that takes it");
    expect(message).not.toContain("the starter carries it into every deck");
  });

  it("fails a starter whose damage the game's log leaves on no card: a module that hides what a card does", async () => {
    const sound = await soundStrength(game, "stub");
    const [a] = sound.result.cards.filter((c) => c.inStarter).map((c) => c.name) as [string];
    const dealt = Array.from({ length: 40 }, () => ({ [a]: 10, "something the log does not name": 30 }));
    const effort = Array.from({ length: 40 }, () => ({ [a]: 1 }));
    const ids = sound.result.cards.filter((c) => c.inStarter).map((c) => ({ card: c.card, name: c.name, copies: 1 }));
    const v = await farStronger.run(game, plantStrength(ctx, "hidden", { ...sound.result, work: { fights: 40, dealt, effort, cards: ids } }));
    expect(codes(v)).toContain("bold.strength-hidden");
    expect(v.faults!.find((f) => f.code === "bold.strength-hidden")!.message).toMatch(/^75% of the health the starter takes off foes is dealt in events that name no card/);
  });

  it("never passes a starter whose damage a module takes as lost health, which the log names Bleeding and puts on no card: the work is untrusted", async () => {
    const sound = await soundStrength(game, "stub");
    const [a] = sound.result.cards.filter((c) => c.inStarter).map((c) => c.name) as [string];
    const dealt = Array.from({ length: 40 }, () => ({ [a]: 10, Bleeding: 30 }));
    const effort = Array.from({ length: 40 }, () => ({ [a]: 1 }));
    const ids = sound.result.cards.filter((c) => c.inStarter).map((c) => ({ card: c.card, name: c.name, copies: 1 }));
    const v = await farStronger.run(game, plantStrength(ctx, "lost", { ...sound.result, work: { fights: 40, dealt, effort, cards: ids } }));
    expect(codes(v)).toEqual([]);
    expect(v.state).toBe("untrusted");
    expect(v.evidence).toMatch(/the starter's work is untrusted: 75% of the health it takes off foes is put on no card of the starter \(0% in events that name no card/);
    // The third game's pen, as its T4 wires it, puts every point there: no card is credited with any.
    const blind = await farStronger.run(game, plantStrength(ctx, "blind", { ...sound.result, work: { fights: 40, dealt: dealt.map(() => ({ Bleeding: 40 })), effort, cards: ids } }));
    expect(blind.state).toBe("untrusted");
    expect(blind.evidence).toContain("no card of the starter is credited with any damage");
  });

  it("names its result from the yard folder, never by an absolute path: a verdict file is in the run's committed record", async () => {
    for (const v of [await farStronger.run(game, await planted("shown")), await farStronger.run(game, { ...ctx, plant: "none", runs: join(root, "nowhere") })]) {
      expect(JSON.stringify(v)).not.toContain(root);
      expect(v.evidence).toContain("runs/stub/lab/strength.json");
    }
  });

  it("fails a result that is missing, of other content, or that left a card unread, and says how to make it", async () => {
    const missing = await farStronger.run(game, { ...ctx, plant: "none", runs: join(root, "nowhere") });
    expect(codes(missing)).toEqual(["bold.no-strength"]);
    expect(missing.faults![0]!.fix).toBe("run it: pnpm discover:strength --game stub");
    expect(codes(await farStronger.run(game, await planted("stale", undefined, (r) => ({ ...r, contentHash: "another" }))))).toEqual(["bold.stale-strength"]);
    expect(codes(await farStronger.run(game, await planted("unread", undefined, (r) => ({ ...r, cards: r.cards.slice(1) }))))).toEqual(["bold.strength-unread"]);
  });

  it("is registered for the stages before the owner first plays and after, an advisory with its plants, and binds LN70", async () => {
    const h = await openHarness(join(YARD, "harness"));
    expect(h.registry.refused.filter((r) => r.id.includes("far-stronger"))).toEqual([]);
    const c = h.registry.checks.get("bold.far-stronger")!;
    expect(c.cls).toBe("advisory");
    expect(c.stages).toEqual(["T5", "A3", "A6", "F3"]);
    expect(c.plants).toEqual(["bold.far-stronger-card", "bold.far-stronger-starter", "bold.far-stronger-work", "bold.far-stronger-tier"]);
    expect(h.rows.find((r) => r.id === "LN70")?.holder).toEqual({ kind: "check", id: "bold.far-stronger" });
  });
});

// Ask delve A3-kept-verdict: the second game's Struck Lode reads far stronger and self-starting, and its owner's kept row
// LN80 says it stays as it is, so a band round met the same fault no stage may mend.
describe("a card an owner's kept row holds as built", () => {
  it("is listed apart with its row", async () => {
    const made = await card.make(game, ctx);
    const path = (await farStronger.run(made.game, made.ctx)).entries![0]!.path;
    const kept = { ...made.ctx, plan: { ...made.ctx.plan, kept: { [path]: "LN81" } } };
    const v = await farStronger.run(made.game, kept);
    expect(codes(v)).toEqual([]);
    expect(v.entries).toContainEqual({ path });
    expect(v.evidence).toMatch(new RegExp(`${path}, kept as built by the owner's row LN81 \\(".*"\\), read apart: bold\\.far-stronger`));
  });

  it("is not held by a row that is loose or another game's: the plan's entry is a fault and the card's reading stands", async () => {
    const made = await card.make(game, ctx);
    const path = (await farStronger.run(made.game, made.ctx)).entries![0]!.path;
    for (const row of ["LN172", "LN80"]) {
      const v = await farStronger.run(made.game, { ...made.ctx, plan: { ...made.ctx.plan, kept: { [path]: row } } });
      expect(codes(v), row).toEqual(["bold.kept-unheld"]);
      expect(v.entries, row).toContainEqual({ path });
    }
  });
});
