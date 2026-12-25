// Changed-only measures (harness unit HZ-b; brief 5.46, LN377 and LN378), on the probe pack with a fix round's planted
// changes (fixtures/round.ts). A measure of cards (fixtures/card-arms.ts) read once, then read again after the round with the first one kept:
// - a round that retunes three reward cards plays those three cards' arms again and keeps every other, each kept arm
//   the very runs a fresh measure of the new content plays (a kept reading is the reading a play now makes);
// - a round that retunes one card plays one arm again;
// - a change every run meets (a starter card, a foe) runs the paired sample, which decides; asked in full, nothing
//   stands on it;
// - an engine change plays every arm again and says why;
// - an arm standing on changed shared content is shown with the content it was read on, never as fresh.

import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { ArmStander, Pool, contentParts, sampleRead } from "../src/index.ts";
import type { ArmStanding, MakeMode, Making, Sampled } from "../src/index.ts";
import { cardAgainst, playCards } from "./fixtures/card-arms.ts";
import { after } from "./fixtures/round.ts";
import type { Round } from "./fixtures/round.ts";

const CARDS = ["k01", "k03", "k09", "k11", "k13"];
const players = [{ name: "strongest", what: "the greedy player", spec: { bot: "greedy" as const } }];
const RUNS = 6;

type Read = NonNullable<ArmStanding["was"]> & { readonly arms: readonly Sampled[]; readonly making: Making };

/** The pack's module: the same reference for every round, as a game's own is, read by each measure's own worker thread. */
const ref = { module: fileURLToPath(new URL("./fixtures/round.ts", import.meta.url)), export: "game" };
afterAll(() => void delete process.env["YARD_HZ_ROUND"]);

/**
 * The cards of the pack after `round` (null: as it was), keeping what `was` holds by `mode`; `engine` stands in for the
 * engine's hash. One worker thread a measure, started after the round is named, so its runs are the round's: a thread
 * keeps the first game it loads under a reference (census.ts), and a measure on this thread would play the first round's
 * pack for every round.
 */
async function read(round: Round | null, was: Read | null, mode: MakeMode = "changed", engine = "e1"): Promise<Read> {
  const game: Game = after(round);
  if (round === null) delete process.env["YARD_HZ_ROUND"];
  else process.env["YARD_HZ_ROUND"] = round;
  const parts = contentParts(game);
  const stand = new ArmStander({ tool: "cards", mode, parts, engine, players: "p1", was, against: cardAgainst, now: "2026-12-14T12:00:00.000Z" });
  const pool = new Pool(1);
  const arms = await playCards({ pool, ref, players, cards: CARDS, runs: RUNS, per: 3, stand });
  await pool.close();
  return { engineHash: engine, playerHash: "p1", contentHash: parts.hash, seeds: { pool: "dev", from: 0, runs: RUNS }, players, arms, making: stand.making("arm") };
}

const made = (c: Read): string[] => c.making.made.map((m) => m.id).sort();

describe("changed-only measures", () => {
  let first: Read;

  it("reads every arm the first time, and says why", async () => {
    first = await read(null, null);
    expect(first.making.whyAll).toBe("no earlier result");
    expect(first.making.stood).toEqual([]);
    expect(made(first)).toEqual(["strongest:card:k01", "strongest:card:k03", "strongest:card:k09", "strongest:card:k11", "strongest:card:k13", "strongest:dead"]);
  }, 300_000);

  // Promise: a kept arm is the run a play now makes, after a change to three cards (2026-12-14).
  it("plays again only the three cards a round retuned, and each kept arm is what a fresh measure plays", async () => {
    const three = await read("three", first);
    expect(three.making.whyAll).toBeNull();
    expect(made(three)).toEqual(["strongest:card:k03", "strongest:card:k09", "strongest:card:k11"]);
    expect(three.making.made.find((m) => m.id === "strongest:card:k09")!.why).toBe("its own cards changed");
    expect(three.making.replay!.same).toBe(true);
    const kept = three.making.stood.map((s) => s.id);
    expect(kept).toEqual(expect.arrayContaining(["strongest:dead", "strongest:card:k01", "strongest:card:k13"]));
    expect(three.making.stood.every((s) => s.same && s.on === first.contentHash)).toBe(true);
    // The kept arms against a measure of the new content made from nothing.
    const fresh = await read("three", null);
    const byId = new Map(fresh.arms.map((a) => [a.arm.id, a] as const));
    for (const a of three.arms.filter((x) => kept.includes(x.arm.id))) expect(a.runs).toEqual(byId.get(a.arm.id)!.runs);
    expect(three.arms.map((a) => a.sample?.reading)).toEqual(fresh.arms.map((a) => a.sample?.reading));
  }, 600_000);

  it("plays one arm again for one card", async () => {
    const one = await read("one", first);
    expect(made(one)).toEqual(["strongest:card:k09"]);
  }, 300_000);

  it("runs the paired sample when what every run meets changes, and keeps the arms it does not move", async () => {
    // A starter card every run holds: the sample decides, either way, and says so.
    const starter = await read("starter", first);
    expect(starter.making.sample).not.toBeNull();
    expect(starter.making.sample!.readings.length).toBeGreaterThan(0);
    expect(starter.making.lines.join("\n")).toMatch(/a paired sample of \d+ readings on \d+ runs/);
    // A foe every run meets, likewise.
    const foe = await read("foe", first);
    expect(foe.making.sample).not.toBeNull();
    // A change no run reads moves nothing: every arm stands on the content it was read on, and says so.
    const named = await read("nothing", first);
    expect(named.making.sample!.moved).toBe(false);
    expect(made(named)).toEqual([]);
    expect(named.making.stood.filter((s) => !s.same).length).toBeGreaterThan(0);
    for (const a of named.arms) expect(a.read?.on, a.arm.id).toBe(first.contentHash);
    expect(named.making.lines.join("\n")).toContain("stand on the content they were read on");
    // Asked in full, nothing stands on changed shared content.
    const full = await read("nothing", first, "full");
    expect(full.making.sample).toBeNull();
    expect(made(full).length).toBe(6);
    expect(full.making.made[0]!.why).toBe("what every run meets changed, and the measure was asked in full");
  }, 900_000);

  it("plays every arm again when the engine changed, and says why", async () => {
    const eng = await read("one", first, "changed", "e2");
    expect(eng.making.whyAll).toBe("the engine changed (e1 to e2)");
    expect(eng.making.stood).toEqual([]);
  }, 300_000);

  it("judges a sample's shift against each reading's own noise", () => {
    expect(sampleRead([{ id: "a", shift: 0.05, noise: 0.2 }, { id: "b", shift: -0.1, noise: 0.2 }], 12, "arm").moved).toBe(false);
    const moved = sampleRead([{ id: "a", shift: 0.05, noise: 0.2 }, { id: "b", shift: -0.5, noise: 0.2 }], 12, "arm");
    expect(moved.moved).toBe(true);
    expect(moved.verdict).toContain("b by -0.500 (its noise 0.200)");
    expect(sampleRead([], 12, "arm").moved).toBe(true);
  });
});
