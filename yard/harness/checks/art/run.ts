// What the art checks share: where a game's batch is, how a plant swaps it, and how the art check's readings become
// one verdict. The checks in this folder each register parts of `tools/art/check` (DESIGN 7.3). The art tools are
// imported inside `run`, so loading the registry stays light.

import { join } from "node:path";
import type { BatchManifest } from "../../../tools/art/check/batch.ts";
import type { Part, Reading } from "../../../tools/art/check/rules.ts";
import type { Ctx, Fault, Game, RowId, Verdict, VerdictState } from "../types.ts";

/** The pictures a check reads: a folder, with what a plant changed. */
export type ArtSource = {
  /** What the batch is, in a line the verdict's evidence starts with. */
  readonly what: string;
  readonly dir: string;
  readonly drop?: readonly string[];
  readonly manifest?: BatchManifest | null;
  readonly replace?: Readonly<Record<string, string>>;
};

/** A check's context, with the batch a plant put in place of the game's own. */
export type ArtCtx = Ctx & { readonly art?: ArtSource };

/** The game's art run, or null when it is not on disk. */
export async function runsOf(gameId: string): Promise<string | null> {
  const { artRuns } = await import("../../../tools/art/check/game.ts");
  return artRuns(gameId);
}

/** The game's kept finals: `<art run>/final/<style>`, or null. */
export async function gameSource(gameId: string): Promise<ArtSource | null> {
  const { GAME_ART } = await import("../../../tools/art/check/game.ts");
  const runs = await runsOf(gameId);
  const art = GAME_ART[gameId];
  if (runs === null || art === undefined) return null;
  return { what: `${gameId}'s kept finals (final/${art.style})`, dir: join(runs, "final", art.style) };
}

/** A plant's context: the game's batch with one change, or a batch from elsewhere in the game's art run. */
export async function plantSource(ctx: Ctx, make: (runs: string, own: ArtSource) => ArtSource): Promise<{ readonly ctx: Ctx }> {
  const own = await gameSource(ctx.gameId);
  const runs = await runsOf(ctx.gameId);
  // Without the art on disk the plant cannot be made; the check then reads nothing and the plant is not caught.
  const art: ArtSource = own === null || runs === null ? { what: `no art run on disk for ${ctx.gameId}`, dir: "" } : make(runs, own);
  const planted: ArtCtx = { ...ctx, art };
  return { ctx: planted };
}

/** The faults of a reading, as the check record's faults. */
const faultsOf = (part: Part, r: Reading, row: RowId | null): Fault[] =>
  r.faults.map((f) => ({ code: `art.${part}`, path: f.path, message: f.message, row, fix: null }));

/**
 * Runs the named parts of the art check on the batch the context holds (a plant's, or the game's own) and returns one
 * verdict: fail when a part fails, undecided when no part could be read or a part's line is not recorded yet, pass
 * otherwise.
 */
export async function runParts(checkId: string, parts: readonly Part[], rows: Readonly<Partial<Record<Part, RowId>>>, game: Game, ctx: Ctx): Promise<Verdict> {
  const { readBatch } = await import("../../../tools/art/check/batch.ts");
  const { acceptedFor, artCheck, referencesFor } = await import("../../../tools/art/check/check.ts");
  const { wantedFor } = await import("../../../tools/art/check/game.ts");
  const { existsSync } = await import("node:fs");
  const { TARGETS } = await import("../../targets.ts");
  const source = (ctx as ArtCtx).art ?? (await gameSource(ctx.gameId));
  if (source === null || !existsSync(source.dir)) {
    const why = source === null || source.dir === "" ? `${ctx.gameId} has no art run on disk (set YARD_ART_RUNS to its folder)` : `${source.what}: ${source.dir} is not on disk`;
    return { check: checkId, state: "undecided", examined: 0, stamp: ctx.stamp, faults: [{ code: "art.no-batch", path: source?.dir ?? "", message: why, row: null, fix: "pull the art run (git lfs pull) or set YARD_ART_RUNS" }], evidence: why };
  }
  const batch = readBatch(source.dir, { name: source.what, ...(source.drop === undefined ? {} : { drop: source.drop }), ...(source.manifest === undefined ? {} : { manifest: source.manifest }), ...(source.replace === undefined ? {} : { replace: source.replace }) });
  const needsGame = parts.includes("coverage") || parts.includes("consistency");
  const report = artCheck({
    batch,
    refs: referencesFor(ctx.gameId),
    margin: TARGETS["art.hue-margin"].value / 100,
    wanted: needsGame ? await wantedFor(ctx.gameId, game) : null,
    accepted: acceptedFor(ctx.gameId),
    parts,
    workers: Math.min(2, ctx.workers),
  });
  const readings = parts.flatMap((p) => (report.parts[p] === undefined ? [] : [[p, report.parts[p]!] as const]));
  // A picture the check measured and could not read (an LFS pointer the art store never filled) fails it: what it
  // read was not the batch.
  const unreadable: Fault[] = report.unreadable.map((u) => ({ code: "art.unreadable", path: u.split(":")[0]!, message: `could not be read: ${u}`, row: null, fix: "git lfs pull, or redraw the picture" }));
  // A part held to a line the game's references do not hold yet (no picked style, no accepted screens) is undecided,
  // never a pass: its line says why.
  const state: VerdictState = unreadable.length > 0 || readings.some(([, r]) => r.state === "fail") ? "fail" : readings.every(([, r]) => r.state === "not read") || readings.some(([, r]) => r.state === "undecided") ? "undecided" : "pass";
  const entries = readings.flatMap(([, r]) => (r.entries ?? []).map((path) => ({ path })));
  const first = readings[0]?.[1];
  return {
    check: checkId,
    state,
    examined: readings.reduce((n, [, r]) => n + r.examined, 0),
    ...(first?.value === undefined ? {} : { value: first.value }),
    stamp: ctx.stamp,
    faults: [...readings.flatMap(([p, r]) => faultsOf(p, r, rows[p] ?? null)), ...unreadable],
    ...(entries.length === 0 ? {} : { entries }),
    evidence: [
      source.what,
      ...readings.flatMap(([, r]) => [r.line, ...r.printed.map((l) => `  ${l}`)]),
      ...(report.unreadable.length === 0 ? [] : [`unreadable: ${report.unreadable.join("; ")}`]),
      ...(report.stale === null ? [] : [`STALE: ${report.stale}`]),
    ].join("\n"),
  };
}
