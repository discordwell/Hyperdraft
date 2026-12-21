// A card is done when a player fires it (P6, the maintainer's saved lesson the owner confirmed: "a card is not done when
// its effect is correct; it's done when the AI actually fires it in self-play"). Read from the fire census, which plays
// whole runs with random, greedy and turn-search players under the engine's invariants (`pnpm sim:coverage --game <id>
// --out runs/<id>/lab/coverage.json`):
//
// - **The census is this game's**: its file is there, it read the content as it stands (its content hash where it
//   writes one; else every card and relic of the content in its tables), and no run crashed or never ended.
// - **Everything fires**: every card (not junk) played, every relic and habit with a trigger fired, every static relic
//   held, in whole runs. A sampled encounter's firing does not count: it starts any case with any relics.
// - **Or the game says why**: the plan's `unfired` names an id with its reason (games/<id>/bible/plan.ts).

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Game } from "../../../packages/core/src/index.ts";
import type { Check, Fault, Plan, Unplayable, Verdict } from "../types.ts";
import { runsOf } from "../players/job-result.ts";

const ROW = "P6";

/** The census's problems a person cannot get past, by fault code: `content.census-<kind>` (packages/sim/bin/coverage.ts `Problem`). */
const UNPLAYABLE_CODES: Readonly<Record<string, Unplayable>> = { "content.census-crash": "crash", "content.census-refused": "refused", "content.census-stuck": "stuck", "content.census-no-end": "no-end" };

/** The fire census's file, as far as this check reads it (packages/sim/bin/coverage.ts). */
export type Census = {
  readonly runs?: number;
  readonly t2Runs?: number;
  readonly contentHash?: string;
  readonly coverage?: { readonly played?: Readonly<Record<string, number>>; readonly held?: Readonly<Record<string, number>>; readonly triggered?: Readonly<Record<string, number>> };
  readonly report?: { readonly cardsNeverPlayed?: readonly string[]; readonly relicsNeverFired?: readonly string[]; readonly habitsNeverFired?: readonly string[] };
  /** `kind` is absent in a census made before 2026-12-21: read as a crash unless an invariant broke. */
  readonly problems?: readonly { readonly what: string; readonly message: string; readonly kind?: string }[];
};

export const censusPath = (runs: string, game: string): string => join(runs, game, "lab", "coverage.json");
const command = (game: string) => `pnpm sim:coverage --game ${game} --out runs/${game}/lab/coverage.json`;

export async function fireFaults(game: Game, plan: Pick<Plan, "unfired">, c: Census | null, file: string, gameId: string): Promise<Fault[]> {
  const faults: Fault[] = [];
  const fault = (code: string, path: string, message: string, fix: string) => faults.push({ code, path, message, row: ROW, fix });
  if (c === null) {
    fault("content.no-census", file, `no fire census of ${gameId}`, `run it: ${command(gameId)}`);
    return faults;
  }
  const { contentHash } = await import("../../../packages/core/src/index.ts");
  const cards = Object.values(game.content.cards).filter((d) => d.type !== "junk").map((d) => d.id as string);
  const relics = Object.keys(game.content.relics);
  if (c.contentHash !== undefined) {
    if (c.contentHash !== contentHash(game.content)) fault("content.stale-census", file, `the census read content ${c.contentHash}; the game's is ${contentHash(game.content)}`, `run it again: ${command(gameId)}`);
  } else {
    const seen = new Set([...Object.keys(c.coverage?.played ?? {}), ...Object.keys(c.coverage?.held ?? {}), ...Object.keys(c.coverage?.triggered ?? {}), ...(c.report?.cardsNeverPlayed ?? []), ...(c.report?.relicsNeverFired ?? []), ...(c.report?.habitsNeverFired ?? [])]);
    const unread = [...cards, ...relics].filter((id) => !seen.has(id));
    if (unread.length > 0) fault("content.stale-census", file, `the census never read ${unread.length} of the game's cards and relics (${unread.slice(0, 8).join(", ")}${unread.length > 8 ? ", ..." : ""}): it is of other content`, `run it again: ${command(gameId)}`);
  }
  const met = (c.problems ?? []).map((p) => ({ ...p, code: `content.census-${p.kind ?? (p.message.startsWith("invariant: ") ? "broken" : "crash")}` }));
  // Those that leave the game unplayable first: the five shown decide the check's side.
  for (const p of [...met].sort((a, b) => Number(b.code in UNPLAYABLE_CODES) - Number(a.code in UNPLAYABLE_CODES)).slice(0, 5)) fault(p.code, file, `${p.what}: ${p.message.split("\n")[0]}`, "mend what the census met: every run ends and the engine's invariants hold");
  if (faults.length > 0) return faults;
  const why = plan.unfired ?? {};
  const unfired = (ids: readonly string[] | undefined, what: string) => {
    for (const id of ids ?? []) if (why[id] === undefined) fault("content.never-fired", id, `${id}: ${what} in ${c.runs ?? "?"} random and greedy runs and ${c.t2Runs ?? "?"} turn-search runs`, "make it worth firing (its cost, its number, its trigger), or state why it never fires in the plan's unfired");
  };
  unfired(c.report?.cardsNeverPlayed, "a card no player played");
  unfired(c.report?.relicsNeverFired, "a relic that never fired");
  unfired(c.report?.habitsNeverFired, "a habit that never fired");
  return faults;
}

const check: Check = {
  id: "content.fire-census",
  rows: [ROW],
  level: "lab",
  cls: "gate",
  side: { is: "unplayable", codes: UNPLAYABLE_CODES, why: "a run of the census that threw, was refused, got stuck or could not end" },
  stages: ["A3", "A5", "F1"],
  on: { player: "lab", difficulty: "regular", acts: [1, 3] },
  plants: ["content.card-never-fired", "content.census-crash"],
  needs:
    "the fire census of the game as it stands, run in your lane before the gate and written to the run folder, which the gate reads: `pnpm sim:coverage --game <game> --out <the run folder>/lab/coverage.json` (`run/lab/coverage.json` in this brief); a card, relic or habit that by design never fires is named, with why, in the plan's `unfired` (`yard/games/<game>/bible/plan.ts`).",
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const file = censusPath(runsOf(ctx), ctx.gameId);
    const c = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Census) : null;
    const faults = await fireFaults(game, ctx.plan, c, file, ctx.gameId);
    const n = Object.keys(game.content.cards).length + Object.keys(game.content.relics).length;
    return { check: check.id, state: faults.length === 0 ? "pass" : "fail", examined: c === null ? 0 : n, stamp: { ...ctx.stamp, player: "random, greedy, t2", seeds: c === null ? "none" : `${c.runs ?? "?"} a policy, ${c.t2Runs ?? "?"} t2` }, faults, evidence: c === null ? `no census at ${file}` : `${file}: ${c.runs ?? "?"} random and greedy runs, ${c.t2Runs ?? "?"} turn-search runs; ${faults.length === 0 ? "every card, relic and habit fired, or the plan says why" : `${faults.length} faults`}` };
  },
};

export default check;
