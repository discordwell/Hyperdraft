// Regression (harness unit HZ check, LN378, 2026-12-14): the paired sample weighed only an arm's score (fights a run),
// while its runs won were read too. On the probe pack with the strongest player, a round that gave each first-fight foe
// 10 more health kept every arm: the sample's score moved none past its noise, while a card's runs won read +50 kept
// where a fresh measure of the new content reads +5, past its own interval.
//
// Planted here without the slow player: the pack as it is, read once; then that result with each card arm's runs marked
// won (its pay as played) and what every run meets marked changed, so the sample plays those arms again on the same
// content. Their pay comes out the same and their runs won do not: the readings must not stand, and every arm that does
// stand is the very runs a fresh measure plays.

import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ArmStander, Pool, contentParts } from "../src/index.ts";
import type { ArmStanding, StampedArm } from "../src/index.ts";
import { cardAgainst, playCards } from "./fixtures/card-arms.ts";
import { after } from "./fixtures/round.ts";

const CARDS = ["k03", "k07", "k11"];
const players = [{ name: "strongest", what: "the greedy player", spec: { bot: "greedy" as const } }];
const RUNS = 15;
const ref = { module: fileURLToPath(new URL("./fixtures/round.ts", import.meta.url)), export: "game" };

type Was = NonNullable<ArmStanding["was"]>;

async function read(was: Was | null): Promise<{ readonly arms: readonly StampedArm[]; readonly stand: ArmStander }> {
  delete process.env["YARD_HZ_ROUND"];
  const game = after(null);
  const stand = new ArmStander({ tool: "cards", mode: "changed", parts: contentParts(game), engine: "e1", players: "p1", was, against: cardAgainst, now: "2026-12-14T12:00:00.000Z" });
  const pool = new Pool(1);
  const arms = await playCards({ pool, ref, players, cards: CARDS, runs: RUNS, per: 5, stand });
  await pool.close();
  return { arms, stand };
}

describe("the paired sample", () => {
  // Bug 2026-12-14: a kept reading stood though its runs won had moved (+50 told, +5 true).
  it("weighs runs won beside pay, so a reading whose runs won moved does not stand", async () => {
    const first = await read(null);
    const hash = contentParts(after(null)).hash;
    const card = (id: string) => /:card:k\d+$/.test(id);
    // Each card arm's runs all marked the result it played least, its pay as played; what every run meets marked changed
    // on every arm. Marked won alone, the plant moved nothing once the player won every run of the pack (T5 r3: the run
    // policy stopped pricing a removal of Hard's junk, which never leaves, and rested where it had gone to the Fence).
    const least = (runs: readonly { readonly result: string }[]): "won" | "lost" => (runs.filter((r) => r.result === "won").length * 2 >= runs.length ? "lost" : "won");
    const planted: Was = {
      engineHash: "e1",
      playerHash: "p1",
      contentHash: "an earlier content",
      seeds: { pool: "dev", from: 0, runs: RUNS },
      players,
      arms: first.arms.map((a) => ({ ...a, rests: { ...a.rests!, base: "an earlier base" }, ...(card(a.arm.id) ? { runs: a.runs.map((r) => ({ ...r, result: least(a.runs) })) } : {}) })),
    };
    expect(first.arms.filter((a) => card(a.arm.id)).every((a) => a.runs.length > 0)).toBe(true);
    const again = await read(planted);
    const m = again.stand.making("arm");
    expect(m.sample).not.toBeNull();
    // The pay alone moved nothing: every pay reading is inside its noise.
    expect(m.sample!.readings.filter((r) => !r.id.endsWith("(runs won)")).every((r) => Math.abs(r.shift) <= r.noise)).toBe(true);
    expect(m.sample!.moved).toBe(true);
    expect(m.sample!.verdict).toMatch(/\(runs won\)/);
    // Every arm that stands is the very runs a fresh measure of this content plays.
    const fresh = new Map(first.arms.map((a) => [a.arm.id, a.runs] as const));
    for (const s of m.stood) expect(again.arms.find((a) => a.arm.id === s.id)!.runs, s.id).toEqual(fresh.get(s.id));
    expect(again.arms.filter((a) => card(a.arm.id)).map((a) => a.read?.on)).toEqual(CARDS.map(() => hash));
  }, 600_000);
});
