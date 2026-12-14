// Changed-only measures (harness unit HZ-b; brief 5.46, LN377 and LN378), on the probe pack with a fix round's planted
// changes (fixtures/round.ts). A census read once, then read again after the round with the first one kept:
// - a round that retunes three reward cards plays those three cards' arms again and keeps every other, each kept arm
//   the very runs a fresh census of the new content plays (a kept reading is the reading a play now makes);
// - a round that retunes one card plays one arm again;
// - a change every run meets (a starter card, a foe) runs the paired sample, which decides; asked in full, nothing
//   stands on it;
// - an engine change plays every arm again and says why;
// - an arm standing on changed shared content is shown with the content it was read on, never as fresh.

import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { ArmStander, Pool, censusAgainst, contentParts, judgeCensus, measureCensus, renderCensus, sampleRead } from "../src/index.ts";
import type { ArmStanding, CensusMeasured, MakeMode, StampedArm } from "../src/index.ts";
import { after } from "./fixtures/round.ts";
import type { Round } from "./fixtures/round.ts";

const CARDS = ["k01", "k03", "k09", "k11", "k13"];
const players = [{ name: "strongest", what: "the greedy player", spec: { bot: "greedy" as const } }];
const RUNS = 6;

type Census = CensusMeasured & { readonly arms: readonly StampedArm[] };

/** The pack's module: the same reference for every round, as a game's own is, read by each census's own worker thread. */
const ref = { module: fileURLToPath(new URL("./fixtures/round.ts", import.meta.url)), export: "game" };
afterAll(() => void delete process.env["YARD_HZ_ROUND"]);

/**
 * The census of the pack after `round` (null: as it was), keeping what `was` holds by `mode`; `engine` stands in for the
 * engine's hash. One worker thread a census, started after the round is named, so its runs are the round's: a thread
 * keeps the first game it loads under a reference (census.ts), and a census on this thread would play the first round's
 * pack for every round.
 */
async function census(round: Round | null, was: Census | null, mode: MakeMode = "changed", engine = "e1"): Promise<Census> {
  const game: Game = after(round);
  if (round === null) delete process.env["YARD_HZ_ROUND"];
  else process.env["YARD_HZ_ROUND"] = round;
  const parts = contentParts(game);
  const standing: ArmStanding = {
    tool: "census",
    mode,
    parts,
    engine,
    players: "p1",
    was: was === null ? null : { engineHash: was.engineHash, playerHash: was.playerHash, contentHash: was.contentHash, seeds: was.seeds, players: was.players, arms: was.arms },
    against: censusAgainst,
    now: "2026-12-14T12:00:00.000Z",
  };
  const stand = new ArmStander(standing);
  const pool = new Pool(1);
  const arms = await measureCensus({ pool, ref, game, difficulty: "hard", players, cards: CARDS, runs: RUNS, seedPool: "dev", from: 0, per: 3, engine: [], payLine: 0, stand, log: () => {} });
  await pool.close();
  return { tool: "discover:census", game: "round", contentHash: parts.hash, engineHash: engine, playerHash: "p1", difficulty: "hard", players, seeds: { pool: "dev", from: 0, runs: RUNS }, starter: [], deck: [], cards: CARDS.map((c) => ({ card: c, name: c })), engine: [], arms, spent: { runs: 0, threadHours: 0 }, making: stand.making("arm") };
}

const made = (c: Census): string[] => c.making!.made.map((m) => m.id).sort();
const firstWave = (ids: readonly string[]): string[] => ids.filter((id) => /^strongest:(base|dead|card:[^:]+)$/.test(id));

describe("changed-only measures", () => {
  let first: Census;

  it("reads every arm the first time, and says why", async () => {
    first = await census(null, null);
    expect(first.making!.whyAll).toBe("no earlier result");
    expect(first.making!.stood).toEqual([]);
    expect(firstWave(made(first))).toEqual(["strongest:base", "strongest:card:k01", "strongest:card:k03", "strongest:card:k09", "strongest:card:k11", "strongest:card:k13", "strongest:dead"]);
  }, 300_000);

  it("plays again only the three cards a round retuned, and each kept arm is what a fresh census plays", async () => {
    const three = await census("three", first);
    expect(three.making!.whyAll).toBeNull();
    expect(firstWave(made(three))).toEqual(["strongest:card:k03", "strongest:card:k09", "strongest:card:k11"]);
    expect(three.making!.made.find((m) => m.id === "strongest:card:k09")!.why).toBe("its own cards changed");
    expect(three.making!.replay!.same).toBe(true);
    const kept = three.making!.stood.map((s) => s.id);
    expect(kept).toEqual(expect.arrayContaining(["strongest:base", "strongest:dead", "strongest:card:k01", "strongest:card:k13"]));
    expect(three.making!.stood.every((s) => s.same && s.on === first.contentHash)).toBe(true);
    // The kept arms against a census of the new content made from nothing.
    const fresh = await census("three", null);
    const byId = new Map(fresh.arms.map((a) => [a.arm.id, a] as const));
    for (const a of three.arms.filter((x) => kept.includes(x.arm.id))) expect(a.runs).toEqual(byId.get(a.arm.id)!.runs);
    expect(judgeCensus(three, { pay: 0, flips: true }).cards).toEqual(judgeCensus(fresh, { pay: 0, flips: true }).cards);
  }, 600_000);

  it("plays one arm again for one card", async () => {
    const one = await census("one", first);
    expect(firstWave(made(one))).toEqual(["strongest:card:k09"]);
  }, 300_000);

  it("runs the paired sample when what every run meets changes, and keeps the arms it does not move", async () => {
    // A starter card every run holds: the sample decides, either way, and says so.
    const starter = await census("starter", first);
    expect(starter.making!.sample).not.toBeNull();
    expect(starter.making!.sample!.readings.length).toBeGreaterThan(0);
    expect(starter.making!.lines.join("\n")).toMatch(/a paired sample of \d+ readings on \d+ runs/);
    // A foe every run meets, likewise.
    const foe = await census("foe", first);
    expect(foe.making!.sample).not.toBeNull();
    // A change no run reads moves nothing: every arm stands on the content it was read on, and the page says so.
    const named = await census("nothing", first);
    expect(named.making!.sample!.moved).toBe(false);
    expect(firstWave(made(named))).toEqual([]);
    expect(named.making!.stood.filter((s) => !s.same).length).toBeGreaterThan(0);
    const page = renderCensus(named, judgeCensus(named, { pay: 0, flips: true }), { pay: 0, flips: true });
    expect(page).toContain(`(read on content ${first.contentHash}`);
    expect(page).toContain("stand on the content they were read on");
    // Asked in full, nothing stands on changed shared content.
    const full = await census("nothing", first, "full");
    expect(full.making!.sample).toBeNull();
    expect(firstWave(made(full)).length).toBe(7);
    expect(full.making!.made[0]!.why).toBe("what every run meets changed, and the measure was asked in full");
  }, 900_000);

  it("plays every arm again when the engine changed, and says why", async () => {
    const eng = await census("one", first, "changed", "e2");
    expect(eng.making!.whyAll).toBe("the engine changed (e1 to e2)");
    expect(eng.making!.stood).toEqual([]);
  }, 300_000);

  it("judges a sample's shift against each reading's own noise", () => {
    expect(sampleRead([{ id: "a", shift: 0.05, noise: 0.2 }, { id: "b", shift: -0.1, noise: 0.2 }], 12, "arm").moved).toBe(false);
    const moved = sampleRead([{ id: "a", shift: 0.05, noise: 0.2 }, { id: "b", shift: -0.5, noise: 0.2 }], 12, "arm");
    expect(moved.moved).toBe(true);
    expect(moved.verdict).toContain("b by -0.500 (its noise 0.200)");
    expect(sampleRead([], 12, "arm").moved).toBe(true);
  });
});
