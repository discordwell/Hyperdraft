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
  // Promise: a kept arm is the run a play now makes, after a change to three cards (2026-12-14).
  it("plays again only the three cards a round retuned, and each kept arm is what a fresh measure plays", async () => {
    const first = await read(null, null);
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

});
