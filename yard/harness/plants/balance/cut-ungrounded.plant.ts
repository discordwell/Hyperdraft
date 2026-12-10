// A cut with nothing under it (BRIEF 5.11, the owner: "players are going to play well, so they don't have to pick
// everything equally"; P2: answers are buffed before threats are nerfed): the run's change list keeps a cut to the card
// players always pick, read on a weak player, with no cause, no probe and no paired-seed interval. `balance.proposal-gate`
// must fail it. `changesRoot(..., true)` is a run whose changes each pass the gate.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";

const HEAD = ["at", "stage", "path", "before", "after", "target", "cause", "probe", "rung", "confirm", "power", "effect", "grounds", "why"];

/** Changes kept: an enemy grown against a build too strong for its band, and a card trimmed far over its rarity's spread. */
export const GOOD: readonly (readonly string[])[] = [
  ["2026-12-10", "A6", "enemies.sentry.hp", "30", "36", "fights.spread", "the strongest build clears act 1 in two turns", "sim:ab override, 400 paired dev seeds", "reference", "-4.2 [-6.9, -1.5]", "none", "hardens", "", "power meets power"],
  ["2026-12-10", "A6", "cards.cleave.damage", "14", "11", "bold.spike-proved", "Cleave clears the growth line alone", "sim:ab override, 400 paired dev seeds", "reference", "-3.0 [-5.1, -0.9]", "down", "hardens", "rarity-spread", "far over its rarity's spread by itself"],
];

/** The cut the owner never asked for: no cause, no probe, read on a weak player, no interval, no grounds. */
export const BAD: readonly string[] = ["2026-12-10", "A6", "cards.cleave.weight", "100", "40", "fights.spread", "", "", "newcomer", "-2.0", "down", "hardens", "", "picked in nine runs of ten"];

/** A runs folder under the root whose game's change list holds these rows; the context reads it. */
export function changesRoot(root: string, gameId: string, plant: string, rows: readonly (readonly string[])[]): string {
  const runs = join(root, "loops", ".cache", "plants", plant, "runs");
  rmSync(runs, { recursive: true, force: true });
  mkdirSync(join(runs, gameId), { recursive: true });
  writeFileSync(join(runs, gameId, "changes.tsv"), [HEAD, ...rows].map((r) => r.join("\t")).join("\n") + "\n");
  return runs;
}

const plant: Plant = {
  id: "balance.cut-ungrounded",
  rows: ["P2", "L128"],
  what: "a kept cut to an always-picked card, read on a weak player, with no cause, probe, interval or grounds",
  async make(game, ctx) {
    return { game, ctx: { ...ctx, runs: changesRoot(ctx.root, ctx.gameId, plant.id, [...GOOD, BAD]), plant: plant.id } };
  },
};

export default plant;
