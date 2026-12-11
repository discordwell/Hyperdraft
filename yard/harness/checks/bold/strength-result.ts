// The strength measure's result, as `bold.far-stronger` reads it (ledger LN70; DESIGN 5.5, "One card far stronger").
// `pnpm discover:strength --game <id>` writes `<runs>/<game>/lab/strength.json`: raw readings fight by fight, which the
// check judges at the line in targets.ts with the measure's own judgement (packages/discover/src/strength.ts
// `judgeStrength`). A result that is missing, of other content or another engine, or that left a card of the game
// unread is a fault by name: a check that read nothing has not passed.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { contentHash } from "../../../packages/core/src/index.ts";
import type { StrengthJudged, StrengthLine, StrengthMeasured } from "../../../packages/discover/src/strength.ts";
import { LIMITS } from "../../targets.ts";
import { madeRuns } from "../players/job-result.ts";
import type { Ctx, Fault, Game, RowId, Stamp } from "../types.ts";

/** The line, from targets.ts. */
export function strengthLine(): StrengthLine {
  return { times: LIMITS["strength.times"].value, bound: LIMITS["strength.bound"].value, share: LIMITS["strength.share"].value, group: LIMITS["strength.group"].value, work: LIMITS["strength.work"].value };
}

/** Where a game's strength measure is kept. */
export const strengthPath = (ctx: Ctx): string => join(madeRuns(ctx), ctx.gameId, "lab", "strength.json");

/** Where it is kept, as a verdict names it: from the yard folder, never an absolute path (a verdict file is in the run's
 * record, which the trunk commits and pushes). */
export const strengthShown = (ctx: Ctx): string => join("runs", ctx.gameId, "lab", "strength.json");

/** The command that writes it. */
export const strengthCommand = (ctx: Ctx): string => `pnpm discover:strength --game ${ctx.gameId}`;

/** Every card a player can hold: the starter's and the reward pool's (as the measure reads them). */
export async function heldCards(game: Game): Promise<string[]> {
  const { rewardPool, startOf } = await import("../../../packages/discover/src/index.ts");
  const defs = game.content.cards as Readonly<Record<string, { readonly type: string }>>;
  const starter = startOf(game, "hard").build.deck.map(([c]) => c).filter((c) => defs[c]?.type !== "junk");
  return [...new Set([...starter, ...rewardPool(game)])].sort();
}

export type StrengthRead = { readonly measured: StrengthMeasured | null; readonly judged: StrengthJudged | null; readonly faults: Fault[]; readonly file: string; readonly shown: string };

/** Reads and judges the result, or says why it cannot. */
export async function readStrength(game: Game, ctx: Ctx, row: RowId): Promise<StrengthRead> {
  const file = strengthPath(ctx);
  const shown = strengthShown(ctx);
  const faults: Fault[] = [];
  const fault = (code: string, message: string, fix: string): void => void faults.push({ code, path: shown, message, row, fix });
  if (!existsSync(file)) {
    fault("bold.no-strength", `no strength measure for ${ctx.gameId}`, `run it: ${strengthCommand(ctx)}`);
    return { measured: null, judged: null, faults, file, shown };
  }
  let measured: StrengthMeasured;
  try {
    measured = JSON.parse(readFileSync(file, "utf8")) as StrengthMeasured;
  } catch (e) {
    fault("bold.no-strength", `the strength measure does not parse: ${e instanceof Error ? e.message : String(e)}`, `run it again: ${strengthCommand(ctx)}`);
    return { measured: null, judged: null, faults, file, shown };
  }
  const { engineHash, judgeStrength } = await import("../../../packages/discover/src/strength.ts");
  if (measured.tool !== "discover:strength" || !Array.isArray(measured.cards)) fault("bold.no-strength", "the file is not the strength measure's result", `run it: ${strengthCommand(ctx)}`);
  else if (measured.contentHash !== contentHash(game.content)) fault("bold.stale-strength", `the measure read content ${measured.contentHash}; the game's is ${contentHash(game.content)}`, `run it again: ${strengthCommand(ctx)}`);
  else {
    // The engine: a game read by its id carries its own module beside its content; a planted result names none.
    const gameDir = ctx.plant === null ? join(ctx.root, "games", ctx.gameId) : null;
    const now = engineHash(ctx.root, gameDir);
    if (ctx.plant === null && measured.engineHash !== now) fault("bold.stale-strength", `the measure read the engine ${measured.engineHash}; the engine is ${now} now`, `run it again: ${strengthCommand(ctx)}`);
    const read = new Set(measured.cards.map((c) => c.card));
    const unread = (await heldCards(game)).filter((c) => !read.has(c));
    if (unread.length > 0) fault("bold.strength-unread", `${unread.length} cards a player can hold were not read (${unread.join(", ")})`, `run it again over every card: ${strengthCommand(ctx)}`);
  }
  if (faults.length > 0) return { measured, judged: null, faults, file, shown };
  return { measured, judged: judgeStrength(measured, strengthLine()), faults, file, shown };
}

/** The stamp of a check that read the measure. */
export function strengthStamp(ctx: Ctx, m: StrengthMeasured | null): Stamp {
  return {
    ...ctx.stamp,
    player: m === null ? "none" : `the lab's pilot (${m.pilot})`,
    difficulty: m?.difficulty ?? "none",
    acts: m === null ? "none" : `${m.cases.length} cases at full health`,
    seeds: m === null ? "none" : `seed ${m.seed}: ${m.cards[0]?.starter.fights.length ?? 0} fights a card in the starter, ${m.drafts.length} drafts`,
    contentHash: m?.contentHash ?? ctx.stamp.contentHash,
  };
}

// ---- the tiers a run reaches (packages/discover/src/tiers.ts; ask T5-strength-tier) -----------------------------------

/** Where a game's strength measure at the tiers a run reaches is kept, and as a verdict names it. */
export const tiersPath = (ctx: Ctx): string => join(madeRuns(ctx), ctx.gameId, "lab", "strength-tiers.json");
export const tiersShown = (ctx: Ctx): string => join("runs", ctx.gameId, "lab", "strength-tiers.json");
export const tiersCommand = (ctx: Ctx): string => `pnpm discover:tiers --game ${ctx.gameId}`;

export type TiersRead = { readonly measured: import("../../../packages/discover/src/tiers.ts").StrengthTiers | null; readonly faults: Fault[]; readonly shown: string };

/** Reads the tier measure, or says why it cannot: missing, of another tool, of other content or another engine. */
export async function readTiers(game: Game, ctx: Ctx, row: RowId): Promise<TiersRead> {
  const file = tiersPath(ctx);
  const shown = tiersShown(ctx);
  const faults: Fault[] = [];
  const fault = (code: string, message: string): void => void faults.push({ code, path: shown, message, row, fix: `run it: ${tiersCommand(ctx)}` });
  if (!existsSync(file)) {
    fault("bold.no-strength", `no strength measure at the tiers a run reaches for ${ctx.gameId}`);
    return { measured: null, faults, shown };
  }
  let m: import("../../../packages/discover/src/tiers.ts").StrengthTiers;
  try {
    m = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    fault("bold.no-strength", `the strength measure at the tiers does not parse: ${e instanceof Error ? e.message : String(e)}`);
    return { measured: null, faults, shown };
  }
  const { engineHash } = await import("../../../packages/discover/src/strength.ts");
  if (m.tool !== "discover:strength-tiers" || !Array.isArray(m.tiers)) fault("bold.no-strength", "the file is not the strength measure at the tiers");
  else if (m.contentHash !== contentHash(game.content)) fault("bold.stale-strength", `the measure at the tiers read content ${m.contentHash}; the game's is ${contentHash(game.content)}`);
  else if (ctx.plant === null && m.engineHash !== engineHash(ctx.root, join(ctx.root, "games", ctx.gameId))) fault("bold.stale-strength", `the measure at the tiers read the engine ${m.engineHash}; the engine is ${engineHash(ctx.root, join(ctx.root, "games", ctx.gameId))} now`);
  return { measured: faults.length === 0 ? m : null, faults, shown };
}
