// What the art checks share: where a game's batch is, how a plant swaps it, and how the art check's readings become
// one verdict. The checks in this folder each register parts of `tools/art/check` (DESIGN 7.3). The art tools are
// imported inside `run`, so loading the registry stays light.

import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { BatchManifest } from "../../../tools/art/check/batch.ts";
import type { RefsAt } from "../../../tools/art/check/game.ts";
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
  readonly rename?: Readonly<Record<string, string>>;
  /** Every picture is a composed screen (by default so in a folder named `screens`). */
  readonly screens?: boolean;
  /** Every picture is a scene (by default so in a folder named `scenes`). */
  readonly scenes?: boolean;
  /** The scenes beside a folder of screens are read with it (batch.ts `scenesBeside`; by default so with no `only`). */
  readonly scenesBeside?: boolean;
  /** The only pictures read, by file name without extension. */
  readonly only?: readonly string[];
  /** For a folder the stage itself writes: how to make it. Missing while the art run is on disk, the check fails with it. */
  readonly missing?: string;
};

/** A check's context, with the batch a plant put in place of the game's own, and the references read instead of those the
 * game's manifest names (a test's). */
export type ArtCtx = Ctx & { readonly art?: ArtSource; readonly refs?: RefsAt };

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

/**
 * The game's composed screens made with its kept finals: `<art run>/final/<style>/screens`, each with its figure mask
 * in `masks/` (T6-screens, T6-outline). Each art stage composes its fights there with the pictures it keeps, and the
 * slice puts its screens there. The style stage's own screens (`style/<style>/screens`, which the stop page shows)
 * hold the alternatives it was shown beside, which no later stage is held to. Null when the game has no art run.
 */
export async function screensSource(gameId: string): Promise<ArtSource | null> {
  const { GAME_ART } = await import("../../../tools/art/check/game.ts");
  const runs = await runsOf(gameId);
  const art = GAME_ART[gameId];
  if (runs === null || art === undefined) return null;
  const at = `final/${art.style}/screens`;
  return {
    what: `${gameId}'s composed screens (${at})`,
    dir: join(runs, at),
    screens: true,
    missing: `compose the stage's screens with the kept finals into ${art.runs}/${at}/ (a fight in each place the stage painted, at the widths the game ships), each with its figure mask in ${at}/masks/<same name> (the figures white on black)`,
  };
}

/**
 * The folder a plant reads in a game's art run: the game's own, named in `<art run>/plants.json` ({ "<plant id>":
 * "<folder in the art run>" }, written by the game's graphics lane), else the first game's (`first`). Without it a
 * plant on a second game read a folder its art run lacks, and was never caught (ask T6-plant).
 */
export function plantFolder(runs: string, plant: string, first: string): { readonly dir: string; readonly what: string } {
  const f = join(runs, "plants.json");
  let named: unknown;
  try {
    named = existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as Record<string, unknown>)[plant] : undefined;
  } catch {
    named = undefined;
  }
  return typeof named === "string" && named !== "" && !named.split("/").includes("..") ? { dir: join(runs, named), what: `the game's own (${named}, plants.json)` } : { dir: join(runs, first), what: first };
}

/** A plant's context: the game's batch (its finals, or with `from` its composed screens) with one change, or a batch from elsewhere in the game's art run. */
export async function plantSource(ctx: Ctx, make: (runs: string, own: ArtSource) => ArtSource | Promise<ArtSource>, from: (gameId: string) => Promise<ArtSource | null> = gameSource): Promise<{ readonly ctx: Ctx }> {
  // The batch the context already holds (a test's, or another plant's) is the one changed; else the game's own.
  const own = (ctx as ArtCtx).art ?? (await from(ctx.gameId));
  const runs = await runsOf(ctx.gameId);
  // Without the art on disk the plant cannot be made; the check then reads nothing and the plant is not caught. A batch
  // the context holds is planted whether or not the game has an art run (a plant that reads only `own`).
  const given = (ctx as ArtCtx).art !== undefined;
  const { GAME_ART } = await import("../../../tools/art/check/game.ts");
  const none = GAME_ART[ctx.gameId] === undefined ? `${ctx.gameId} names no art run yet, so the plant has no art to change` : `no art run on disk for ${ctx.gameId}`;
  const art: ArtSource = own === null || (runs === null && !given) ? { what: none, dir: "" } : await make(runs ?? dirname(own.dir), own);
  const planted: ArtCtx = { ...ctx, art };
  return { ctx: planted };
}

/**
 * The fault of a game whose manifest names no art run yet (ask T6-art-hint): its `art` block is written by the style
 * stage's synthesis, so before then the art checks read nothing, and no override of the folder helps (`artRuns` reads
 * the manifest first). Read before the style stage, or with no stage, the verdict is a note (undecided); at the style
 * stage it fails, since its gate reads the kept finals the synthesis names, and its fix says what a draft reads
 * meanwhile; after it, a game with no art run has skipped what the style stage writes.
 */
export const NOT_YET = "art.not-yet";

/** The stage that writes a game's art block: the style stage, at its synthesis. */
export const WRITES_ART = "T6";

/** The verdict of a game whose manifest names no art run, at the stage the context names. */
export async function noArtBlock(checkId: string, ctx: Ctx, row: RowId | null): Promise<Verdict> {
  const { STAGES } = await import("../../graph.ts");
  const at = ctx.stage === undefined || ctx.stage === null ? -1 : STAGES.findIndex((s) => s.id === ctx.stage);
  const writes = STAGES.findIndex((s) => s.id === WRITES_ART);
  const manifest = `yard/games/${ctx.gameId}/game.json`;
  const why = `${ctx.gameId} names no art run yet: ${manifest} has no art block, which the style stage (${WRITES_ART}) writes at its synthesis, so this check has no kept finals to read`;
  const name = `name the art run, the kept style, the references and the table in ${manifest}'s art`;
  const fix =
    at > writes
      ? `${name}, as the style stage's synthesis does`
      : `nothing to set: the style stage's synthesis will ${name}; until then a draft reads its own pictures with \`pnpm yard art check <its folder> --game ${ctx.gameId}\``;
  const note = at < writes;
  return { check: checkId, state: note ? "undecided" : "fail", examined: 0, stamp: ctx.stamp, faults: [{ code: note ? NOT_YET : "art.no-art-block", path: manifest, message: why, row: note ? null : row, fix }], evidence: why };
}

/** The faults of a reading, as the check record's faults. */
const faultsOf = (part: Part, r: Reading, row: RowId | null): Fault[] =>
  r.faults.map((f) => ({ code: `art.${part}`, path: f.path, message: f.message, row, fix: null }));

/**
 * Runs the named parts of the art check on the batch the context holds (a plant's, or the game's own) and returns one
 * verdict: fail when a part fails, when a part read nothing, or when the batch holds a picture no part could read (a
 * name the check cannot place, a file it could not open): a check that looked at too little has not passed (2.6).
 * Undecided when a part's line is not recorded yet; pass otherwise. The references are the game's (game.ts
 * `referencesAt`), read in this checkout.
 */
export async function runParts(checkId: string, asked: readonly Part[], rows: Readonly<Partial<Record<Part, RowId>>>, game: Game, ctx: Ctx, from: (gameId: string) => Promise<ArtSource | null> = gameSource, optional: readonly Part[] = []): Promise<Verdict> {
  const { readBatch } = await import("../../../tools/art/check/batch.ts");
  const { acceptedFor, artCheck, referencesFor } = await import("../../../tools/art/check/check.ts");
  const { DECIDES } = await import("../../../tools/art/check/rules.ts");
  const { referencesAt, refsLine, wantedFor } = await import("../../../tools/art/check/game.ts");
  const { existsSync } = await import("node:fs");
  const { TARGETS } = await import("../../targets.ts");
  const source = (ctx as ArtCtx).art ?? (await from(ctx.gameId));
  if (source !== null && source.dir !== "" && source.missing !== undefined && !existsSync(source.dir) && (await runsOf(ctx.gameId)) !== null) {
    const why = `${source.what}: none composed (${source.dir} is not on disk, while the art run is)`;
    return { check: checkId, state: "fail", examined: 0, stamp: ctx.stamp, faults: [{ code: "art.no-screens", path: source.dir, message: why, row: Object.values(rows)[0] ?? null, fix: source.missing }], evidence: why };
  }
  const { GAME_ART } = await import("../../../tools/art/check/game.ts");
  if ((ctx as ArtCtx).art === undefined && GAME_ART[ctx.gameId] === undefined) return noArtBlock(checkId, ctx, Object.values(rows)[0] ?? null);
  if (source === null || !existsSync(source.dir)) {
    const why = source === null || source.dir === "" ? `${ctx.gameId} has no art run on disk (set YARD_ART_RUNS to its folder)` : `${source.what}: ${source.dir} is not on disk`;
    return { check: checkId, state: "undecided", examined: 0, stamp: ctx.stamp, faults: [{ code: "art.no-batch", path: source?.dir ?? "", message: why, row: null, fix: "pull the art run (git lfs pull) or set YARD_ART_RUNS" }], evidence: why };
  }
  const opt = <K extends keyof ArtSource>(k: K) => (source[k] === undefined ? {} : { [k]: source[k] });
  const batch = readBatch(source.dir, { name: source.what, ...opt("drop"), ...opt("manifest"), ...opt("replace"), ...opt("rename"), ...opt("screens"), ...opt("scenes"), ...opt("scenesBeside"), ...opt("only") });
  // A part the check reads only where the batch holds what it reads (the scenes beside a game's screens): left out when
  // the batch holds none, so a game that composed no scene is not failed for it.
  // A source of scenes alone holds no screens by its own word: the screens' parts are not asked of it.
  const holds: Readonly<Partial<Record<Part, boolean>>> = { scenes: batch.pictures.some((p) => p.kind === "scene") };
  const parts = asked.filter((p) => (!optional.includes(p) || holds[p] === true) && !(source.scenes === true && (p === "screens" || p === "outline")));
  // An empty screens folder composed nothing: the check fails as for a missing one, with the same fix.
  if (source.missing !== undefined && batch.pictures.length === 0) {
    const why = `${source.what}: the folder holds no screen`;
    return { check: checkId, state: "fail", examined: 0, stamp: ctx.stamp, faults: [{ code: "art.no-screens", path: source.dir, message: why, row: Object.values(rows)[0] ?? null, fix: source.missing }], evidence: why };
  }
  const needsGame = parts.includes("coverage") || parts.includes("consistency");
  const at = (ctx as ArtCtx).refs ?? referencesAt(ctx.gameId);
  // A batch that adds to the game's kept finals is read with them for the floor of strong colour (ask T7-batch-floor).
  const finals = parts.includes("vibrancy") ? await gameSource(ctx.gameId) : null;
  const kept = finals !== null && existsSync(finals.dir) && finals.dir !== batch.dir ? readBatch(finals.dir) : null;
  const report = artCheck({
    batch,
    kept,
    refs: referencesFor(ctx.gameId, at),
    refsFrom: refsLine(at),
    margin: TARGETS["art.hue-margin"].value / 100,
    wanted: needsGame ? await wantedFor(ctx.gameId, game) : null,
    accepted: acceptedFor(ctx.gameId, at),
    parts,
    workers: Math.min(2, ctx.workers),
  });
  const readings = parts.flatMap((p) => (report.parts[p] === undefined ? [] : [[p, report.parts[p]!] as const]));
  // A picture the check measured and could not read (an LFS pointer the art store never filled) fails it: what it
  // read was not the batch.
  const unreadable: Fault[] = report.unreadable.map((u) => ({ code: "art.unreadable", path: u.split(":")[0]!, message: `could not be read: ${u}`, row: null, fix: "git lfs pull, or redraw the picture" }));
  // A picture whose name the check cannot place was read by no part (T6-partial: a style's batch passed on 2 of 8).
  const unnamed: Fault[] = report.unnamed.map((f) => ({ code: "art.unnamed", path: f, message: `${f}: a name the check cannot place, so no part read it`, row: null, fix: "name it as the catalog does: char.<id>.<pose>, bg.<place>.<name>, card.<id>, ..." }));
  // A part that decides and read nothing has not passed: the batch lacks what it reads (no plate for busyness, no cast
  // for hue). A list (weather, likeness) that read nothing is undecided.
  const empty: Fault[] = readings.filter(([p, r]) => DECIDES[p] && r.state === "not read").map(([p, r]) => ({ code: `art.${p}`, path: source.dir, message: `${r.line}: a part that read nothing has not passed`, row: rows[p] ?? null, fix: null }));
  // The floor of strong colour is the picked style's (7.3), and every stage these checks gate keeps a style: T6 picks
  // it ("the art checks of 7.3, floors included"), and G1, G3 and F1 come after. References that record no pick leave
  // vibrancy undecided, which a band reads as listed and lets the stage end: the style stage would merge with its floor
  // never read (the HA2 check: the second game's manifest named the harness's research file). It fails here.
  const noPick: Fault[] = readings
    .filter(([p, r]) => p === "vibrancy" && r.state === "undecided")
    .map(([p, r]) => ({ code: "art.no-pick", path: at.shown, message: `${r.line}: the references the manifest names record no picked style, so the floor of strong colour was not read (${refsLine(at)})`, row: rows[p] ?? null, fix: "the style stage writes its references, with the picked style, to <docs>/style/references.json and names that path in game.json's art.references" }));
  // The same for the composed screens' anchors and the outline line: every stage the screen checks gate (T7, G1, G3,
  // F1) comes after the style stage, which records them (T6-screens, T6-outline). Undecided, the band would be listed
  // and the stage would end with its screens never held to a line.
  // The screens' floor of strong colour is the picked style's own (ask T6-screens-strong): its kept screens' least.
  const { NO_STRONG_FLOOR } = await import("../../../tools/art/check/rules.ts");
  const noLine: Fault[] = readings
    .filter(([p, r]) => (p === "screens" || p === "outline") && r.state === "undecided")
    .map(([p, r]) => {
      const strong = p === "screens" && r.line.includes(NO_STRONG_FLOOR);
      return {
        code: "art.no-anchor",
        path: at.shown,
        message: strong ? `${r.line}: the screens' strong colour was held to nothing (${refsLine(at)})` : `${r.line}: the references the manifest names record no ${p === "screens" ? "accepted composed screens" : "outline line"}, so the screens were held to nothing (${refsLine(at)})`,
        row: rows[p] ?? null,
        fix: strong
          ? "record the picked style's own floor of strong colour from its kept composed screens: node tools/art/check/record.ts --style-screens <art run>/style/<kept style>/screens --into <references> --what <words>"
          : p === "screens"
            ? "record the accepted composed screens into the game's references: node tools/art/check/record.ts --screens <file> ... --into <references> --what <words> (a game with none of its own carries the first game's three)"
            : "record the outline line from the picked style's composed screens and their masks: node tools/art/check/record.ts --outline <screens folder> --into <references> --what <words>",
      };
    });
  // A part held to a line the game's references do not hold yet (no accepted screens) is undecided, never a pass: its
  // line says why.
  const state: VerdictState = unreadable.length + unnamed.length + empty.length + noPick.length + noLine.length > 0 || readings.some(([, r]) => r.state === "fail") ? "fail" : readings.some(([, r]) => r.state === "undecided") || readings.every(([, r]) => r.state === "not read") ? "undecided" : "pass";
  const entries = readings.flatMap(([, r]) => (r.entries ?? []).map((path) => ({ path })));
  const first = readings[0]?.[1];
  return {
    check: checkId,
    state,
    examined: readings.reduce((n, [, r]) => n + r.examined, 0),
    ...(first?.value === undefined ? {} : { value: first.value }),
    stamp: ctx.stamp,
    faults: [...readings.flatMap(([p, r]) => faultsOf(p, r, rows[p] ?? null)), ...noPick, ...noLine, ...empty, ...unnamed, ...unreadable],
    ...(entries.length === 0 ? {} : { entries }),
    evidence: [
      source.what,
      `pictures: ${report.pictures} in the batch${report.unnamed.length ? `, ${report.unnamed.length} with a name the check cannot place: ${report.unnamed.join(", ")}` : ""}`,
      refsLine(at),
      ...readings.flatMap(([, r]) => [r.line, ...r.printed.map((l) => `  ${l}`)]),
      ...(report.unreadable.length === 0 ? [] : [`unreadable: ${report.unreadable.join("; ")}`]),
      ...(report.stale === null ? [] : [`STALE: ${report.stale}`]),
    ].join("\n"),
  };
}
