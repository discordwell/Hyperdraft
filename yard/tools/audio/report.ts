// `node tools/audio/report.ts --game <id>`: the audio report, the gate of DESIGN 7.6 (L47): every engine event has a
// cue (a sound, or silence chosen and listed); every sound a cue can play has a synthesized patch; every effect, rendered
// and measured in memory, is at its bus's peak and under its loudness ceiling; every bed (music, ambience) is CC0 with a
// licence line, its evidence page, a pinned sha256 that its downloaded source still has, and its built file's integrated
// loudness and true peak in range. Whether the music suits the game is not judged, and the report says so.
//
// It reads the game's audio table through its manifest: `yard/games/<id>/audio/table.ts`, exporting `audio` (an
// AudioTable, below). It writes nothing. Exit 0 when every line passes, 1 when one fails, 2 when the game has no table.
//
//   node tools/audio/report.ts --game <id> [--beds <dir>] [--sources <dir>] [--no-render]
//
// --beds and --sources name where the built beds and the downloaded sources are when they are not where the table says
// (a checkout that never built the client); --no-render leaves the effects unmeasured, and the report cannot pass.
//
// A game's built beds and its downloads are ignored by git, so a checkout where its bed build never ran held none: the
// gate passed in the lane that built them and failed in any other (the second game's audio stage, 2026-12-12, ask
// G5-bed-build). So the report builds the beds not built here first, with the build its table names (`bedBuild`): from
// the downloads kept here, else downloading them against their pinned hashes. Where neither can be done here, the gate
// examined nothing and says the command (`audioVerdict`): it holds, and opens no round, for no lane's work is at fault.

import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { ManifestError, gameArg, readManifest } from "../../packages/core/node/manifest.ts";
import { measure } from "../../packages/client/tools/audio/loudness.ts";
import type { Ctx, Verdict } from "../../harness/checks/types.ts";
import { nothingExamined } from "../../harness/run/verdict.ts";
import { engineEvents } from "./events.ts";

/** A bed: a music track or an ambience loop, downloaded under CC0 and built for the client. */
export type Bed = {
  readonly id: string;
  /** The built files' name: `<file>.webm`, `<file>.m4a`. */
  readonly file: string;
  readonly title: string;
  readonly author: string;
  /** The licence the source's own page states. */
  readonly licence: string;
  /** That page. */
  readonly evidence: string;
  /** The downloaded file. */
  readonly source: string;
  /** sha256 of the downloaded file, pinned on its first verified download. */
  readonly sha256: string;
  /** Its bus: "music" or "ambience". */
  readonly bus: string;
  /** The built file's length, seconds. */
  readonly seconds: number;
};

/** A game's audio as the report reads it: what `yard/games/<id>/audio/table.ts` exports as `audio`. */
export type AudioTable = {
  /**
   * The cue table, by engine event kind: the sounds it plays, "silent" (a choice, listed on the report), or "picked"
   * (the game's own code picks among its patches by the event's values; its sounds are the patches' ids, which the
   * game's typecheck ties to its patches).
   */
  readonly cues: Readonly<Record<string, readonly string[] | "silent" | "picked">>;
  /** Every synthesized sound: its bus, its variants and its level under the bus (dB). */
  readonly sounds: Readonly<Record<string, { readonly bus: string; readonly variants: number; readonly level: number }>>;
  readonly beds: readonly Bed[];
  readonly targets: {
    /** Each effect bus's sample peak, dBFS. */
    readonly busPeak: Readonly<Record<string, number>>;
    /** The momentary loudness ceiling sits this far under a sound's peak, dB. */
    readonly momentaryUnderPeak: number;
    /** Each bed bus's integrated loudness, LUFS. */
    readonly bedLufs: Readonly<Record<string, number>>;
    /** A bed's true peak, dBTP. */
    readonly truePeak: number;
  };
  /** Renders one variant of a sound as the game ships it (48 kHz mono, normalized); the report measures it in memory. */
  render(id: string, variant: number): Promise<Float32Array>;
  /** Where the built beds are, and where the downloads are kept; null when the game keeps none. */
  readonly bedDir: string | null;
  readonly sourceDir: string | null;
  /** A downloaded source's file name in `sourceDir`. */
  sourceFile(bed: Bed): string;
  /**
   * The game's bed build, each a command run from yard/: `offline` builds every bed from the downloads kept in
   * `sourceDir` alone; `online` first downloads what is not kept, refusing a file without its pinned sha256. Either with
   * a bed's id after it builds that bed alone (the site's build, site-beds.ts). Absent: the beds are built with the game's
   * client, as the first game's are, and a bed not built here is the report's fault.
   */
  readonly bedBuild?: { readonly offline: readonly string[]; readonly online: readonly string[] };
};

export type Line = { readonly part: "cues" | "sounds" | "effects" | "beds"; readonly what: string; readonly problems: readonly string[] };
export type Report = { readonly game: string; readonly lines: readonly Line[]; readonly pass: boolean; readonly notes: readonly string[] };

// ---------------------------------------------------------------------------

/** The cue table against the engine's event kinds, and the sounds the cues name against the patches. */
export function auditCues(t: Pick<AudioTable, "cues" | "sounds">, events: readonly string[]): readonly Line[] {
  const lines: Line[] = [];
  const kinds = Object.keys(t.cues);
  for (const e of events) {
    const c = t.cues[e];
    if (c === undefined) lines.push({ part: "cues", what: e, problems: ["no cue: give it a sound, or \"silent\""] });
    else if (c === "silent" || c === "picked") lines.push({ part: "cues", what: e, problems: [] });
    else if (c.length === 0) lines.push({ part: "cues", what: e, problems: ['an empty list: say "silent" when it is silent'] });
    else lines.push({ part: "cues", what: e, problems: c.filter((s) => t.sounds[s] === undefined).map((s) => `plays ${s}, which has no patch`) });
  }
  for (const k of kinds.filter((k) => !events.includes(k))) lines.push({ part: "cues", what: k, problems: ["a cue for no event of the engine"] });
  const cued = new Set(Object.values(t.cues).flatMap((c) => (Array.isArray(c) ? c : [])));
  const picked = Object.values(t.cues).includes("picked");
  for (const s of Object.keys(t.sounds)) lines.push({ part: "sounds", what: s, problems: cued.has(s) || picked ? [] : ["no cue plays it"] });
  return lines;
}

/** The rules a rendered effect must meet: heard, at its bus's peak or its loudness ceiling, never over either, and starting at once. */
export function effectProblems(m: { readonly peak: number; readonly momentary: number; readonly leadMs: number }, busPeak: number, level: number, underPeak: number): string[] {
  const out: string[] = [];
  const peakDb = busPeak + level;
  const ceiling = peakDb - underPeak;
  if (!Number.isFinite(m.peak)) return ["silent"];
  if (m.peak > busPeak + 0.1) out.push(`peak ${m.peak.toFixed(1)} over the bus peak ${busPeak}`);
  if (m.peak < peakDb - 0.5 && m.momentary < ceiling - 0.5) out.push(`under target: peak ${m.peak.toFixed(1)} < ${peakDb}, momentary ${m.momentary.toFixed(1)} < ${ceiling}`);
  if (m.momentary > ceiling + 0.5) out.push(`momentary ${m.momentary.toFixed(1)} over ${ceiling}`);
  if (m.leadMs > 5) out.push(`starts ${m.leadMs.toFixed(1)} ms late`);
  return out;
}

/** Every variant of every sound, rendered by the game and measured here. */
export async function auditEffects(t: AudioTable): Promise<readonly Line[]> {
  const lines: Line[] = [];
  for (const [id, s] of Object.entries(t.sounds)) {
    const peak = t.targets.busPeak[s.bus];
    for (let v = 0; v < s.variants; v++) {
      const what = `${id}.${v}`;
      if (peak === undefined) {
        lines.push({ part: "effects", what, problems: [`bus ${s.bus} has no peak in the targets`] });
        continue;
      }
      const m = measure(await t.render(id, v));
      lines.push({ part: "effects", what: `${what} peak ${m.peak.toFixed(1)} dBFS, momentary ${m.momentary.toFixed(1)} LUFS`, problems: effectProblems(m, peak, s.level, t.targets.momentaryUnderPeak) });
    }
  }
  return lines;
}

/** ffmpeg's EBU R128 reading of a file: integrated loudness and true peak. */
export function ebur128(path: string): { readonly integrated: number; readonly truePeak: number } {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`ffmpeg ebur128 ${path}: ${(r.stderr ?? "").slice(-300)}`);
  const summary = r.stderr.slice(r.stderr.lastIndexOf("Summary:"));
  const num = (re: RegExp): number => {
    const m = re.exec(summary);
    if (m === null) throw new Error(`ebur128: no ${re} in ${summary.slice(0, 300)}`);
    return Number(m[1]);
  };
  return { integrated: num(/I:\s+(-?[\d.]+) LUFS/), truePeak: num(/Peak:\s+(-?[\d.]+|-inf) dBFS/) };
}

const sha256 = (path: string): string => createHash("sha256").update(readFileSync(path)).digest("hex");

/** Every bed: CC0 with its page, a pinned hash the source still has, and its built files' loudness in range. */
export function auditBeds(t: AudioTable, o: { readonly bedDir: string | null; readonly sourceDir: string | null; readonly loudness?: (path: string) => { readonly integrated: number; readonly truePeak: number } }): readonly Line[] {
  const loud = o.loudness ?? ebur128;
  return t.beds.map((b) => {
    const problems: string[] = [];
    if (!/^CC0\b/.test(b.licence)) problems.push(`licence "${b.licence}" is not CC0`);
    if (!/^https:\/\/\S+$/.test(b.evidence)) problems.push("no licence page");
    if (!/^[0-9a-f]{64}$/.test(b.sha256)) problems.push("no pinned sha256");
    const target = t.targets.bedLufs[b.bus];
    if (target === undefined) problems.push(`bus ${b.bus} has no loudness target`);
    const src = o.sourceDir === null ? null : join(o.sourceDir, t.sourceFile(b));
    if (src === null || !existsSync(src)) problems.push("the downloaded source is not here: its pinned hash is not checked");
    else if (sha256(src) !== b.sha256) problems.push(`the source's sha256 is not the pinned ${b.sha256.slice(0, 12)}`);
    const built = o.bedDir === null ? [] : FORMATS.map((x) => join(o.bedDir!, `${b.file}.${x}`));
    if (built.length === 0 || built.some((f) => !existsSync(f))) problems.push(NOT_BUILT);
    else
      for (const f of built) {
        const e = loud(f);
        if (target !== undefined && Math.abs(e.integrated - target) > 1) problems.push(`${f.slice(f.lastIndexOf(".") + 1)} integrated ${e.integrated} LUFS, target ${target}`);
        // Lossy encoding can lift true peak a little over the level the source was set to.
        if (e.truePeak > t.targets.truePeak + 0.5) problems.push(`${f.slice(f.lastIndexOf(".") + 1)} true peak ${e.truePeak} dBTP over ${t.targets.truePeak}`);
      }
    return { part: "beds", what: `${b.id} (${b.bus}): "${b.title}" by ${b.author}, ${b.licence}, ${b.evidence}`, problems };
  });
}

export const NOT_JUDGED = "Whether the music suits the game is not judged.";

/** The line a bed not built here carries, which `audioVerdict` reads. */
export const NOT_BUILT = "not built here: its loudness is not measured";

/** The two files a bed is built as, for the browsers that play one and not the other. */
export const FORMATS = ["webm", "m4a"] as const;

/** Whether both of a bed's files are built here; whether its download is kept here, with its pinned hash. */
export const builtHere = (t: Pick<AudioTable, "bedDir">, b: Bed): boolean => t.bedDir !== null && FORMATS.every((x) => existsSync(join(t.bedDir!, `${b.file}.${x}`)));
export const keptHere = (t: Pick<AudioTable, "sourceDir" | "sourceFile">, b: Bed): boolean => t.sourceDir !== null && existsSync(join(t.sourceDir, t.sourceFile(b))) && sha256(join(t.sourceDir, t.sourceFile(b))) === b.sha256;

/** How a command runs: its exit code and the end of what it said. */
export type RunCommand = (cmd: readonly string[], cwd: string) => { readonly code: number; readonly said: string };

const runCommand: RunCommand = (cmd, cwd) => {
  const r = spawnSync(cmd[0]!, cmd.slice(1), { cwd, encoding: "utf8", timeout: 20 * 60_000 });
  return { code: r.status ?? 1, said: `${r.stdout ?? ""}${r.stderr ?? ""}${r.error === undefined ? "" : r.error.message}` };
};

/**
 * Builds the beds not built here with the game's bed build, run from `yard`: offline when every download they need is
 * kept here with its pinned hash, else online. Null when every bed is built, or the table names no build; else the
 * command run, and why it failed when a bed is still not built.
 */
export function buildBeds(t: AudioTable, yard: string, run: RunCommand = runCommand): { readonly cmd: string; readonly failed: string | null } | null {
  const missing = t.beds.filter((b) => !builtHere(t, b));
  if (missing.length === 0 || t.bedBuild === undefined) return null;
  const cmd = missing.every((b) => keptHere(t, b)) ? t.bedBuild.offline : t.bedBuild.online;
  const r = run(cmd, yard);
  const still = missing.filter((b) => !builtHere(t, b));
  const shown = cmd.join(" ");
  if (still.length === 0) return { cmd: shown, failed: null };
  return { cmd: shown, failed: `${still.map((b) => b.id).join(", ")} still not built (exit ${r.code}: ${r.said.trim().split("\n").slice(-2).join(" ").slice(0, 240)})` };
}

export async function audioReport(
  game: string,
  t: AudioTable,
  o: {
    readonly events?: readonly string[];
    readonly bedDir?: string | null;
    readonly sourceDir?: string | null;
    readonly render?: boolean;
    readonly loudness?: (path: string) => { readonly integrated: number; readonly truePeak: number };
    /** The yard/ folder the table's bed build runs from: the beds not built here are built first. Absent: none is run. */
    readonly yard?: string;
    readonly run?: RunCommand;
  } = {},
): Promise<Report> {
  const events = o.events ?? engineEvents();
  const built = o.yard === undefined || o.bedDir !== undefined ? null : buildBeds(t, o.yard, o.run);
  const beds = auditBeds(t, { bedDir: o.bedDir === undefined ? t.bedDir : o.bedDir, sourceDir: o.sourceDir === undefined ? t.sourceDir : o.sourceDir, ...(o.loudness === undefined ? {} : { loudness: o.loudness }) }).map((l) =>
    l.problems.includes(NOT_BUILT) ? { ...l, problems: l.problems.map((p) => (p !== NOT_BUILT ? p : t.bedBuild === undefined ? `${NOT_BUILT}, and the audio table names no \`bedBuild\` that builds it here` : `${NOT_BUILT}: \`${built?.cmd ?? t.bedBuild.online.join(" ")}\` builds it${built?.failed ? `, and here it failed: ${built.failed}` : ""}`)) } : l,
  );
  const lines = [...auditCues(t, events), ...(o.render === false ? [] : await auditEffects(t)), ...beds];
  const silent = Object.entries(t.cues).filter(([, c]) => c === "silent").map(([k]) => k);
  const notes = [
    `silent by choice: ${silent.length === 0 ? "none" : silent.join(", ")}`,
    ...(built !== null && built.failed === null ? [`beds built here first: ${built.cmd}`] : []),
    ...(o.render === false ? ["effects not rendered (--no-render): the report cannot pass"] : []),
    NOT_JUDGED,
  ];
  return { game, lines, pass: o.render !== false && lines.every((l) => l.problems.length === 0), notes };
}

export function formatReport(r: Report): string {
  const out = [`${r.game}: the audio report (DESIGN 7.6)`];
  for (const part of ["cues", "sounds", "effects", "beds"] as const) {
    const lines = r.lines.filter((l) => l.part === part);
    const bad = lines.filter((l) => l.problems.length > 0);
    out.push(`  ${part}: ${lines.length - bad.length} of ${lines.length} pass`);
    for (const l of part === "beds" ? lines : bad) out.push(`    ${l.problems.length === 0 ? "ok  " : "FAIL"} ${l.what}${l.problems.length === 0 ? "" : `: ${l.problems.join("; ")}`}`);
  }
  for (const n of r.notes) out.push(`  ${n}`);
  out.push(r.pass ? "PASS" : "FAIL");
  return out.join("\n");
}

// ---------------------------------------------------------------------------
// The registered check `audio.report` (harness/checks/audio/report.check.ts) wraps this: a plant hands its table in
// `ctx.audio`; otherwise the game's own is read through its manifest.

export type AudioCtx = Ctx & {
  readonly audio?: AudioTable;
  readonly bedDir?: string | null;
  readonly sourceDir?: string | null;
  readonly loudness?: (path: string) => { readonly integrated: number; readonly truePeak: number };
};

export async function audioVerdict(ctx: AudioCtx & { readonly run?: RunCommand; readonly yard?: string }): Promise<Verdict> {
  const m = ctx.audio === undefined ? readManifest(ctx.gameId) : null;
  const t = ctx.audio ?? (await loadAudio(m!));
  const base = { check: "audio.report", stamp: ctx.stamp };
  if (t === null) return { ...base, state: "fail", examined: 0, evidence: `${ctx.gameId} has no audio table (yard/games/${ctx.gameId}/audio/table.ts)` };
  const yard = ctx.yard ?? (m === null ? undefined : join(m.root, "yard"));
  const r = await audioReport(ctx.gameId, t, { ...(ctx.bedDir === undefined ? {} : { bedDir: ctx.bedDir }), ...(ctx.sourceDir === undefined ? {} : { sourceDir: ctx.sourceDir }), ...(ctx.loudness === undefined ? {} : { loudness: ctx.loudness }), ...(yard === undefined ? {} : { yard }), ...(ctx.run === undefined ? {} : { run: ctx.run }) });
  const faults = r.lines.flatMap((l) => l.problems.map((p) => ({ code: `audio.${l.part}`, path: l.what.split(" ")[0]!, message: p, row: "L47" as const, fix: null })));
  // Beds its own build could not make here, and nothing else wrong: no lane's work is at fault, and the gate holds.
  const unbuilt = faults.filter((f) => f.message.startsWith(`${NOT_BUILT}: \``));
  if (unbuilt.length > 0 && unbuilt.length === faults.length) return { ...nothingExamined({ id: "audio.report" }, ctx.stamp, `the beds ${unbuilt.map((f) => f.path).join(", ")} are not built here and could not be built here (${unbuilt[0]!.message.slice(NOT_BUILT.length + 2)})`), evidence: formatReport(r) };
  return { ...base, state: r.pass ? "pass" : "fail", examined: r.lines.length, faults, evidence: formatReport(r) };
}

/** A game's audio folder: `yard/games/<id>/audio/`. */
export const audioFolder = (m: Manifest): string => join(m.root, "yard", "games", m.id, "audio");

/** A game's audio table through its manifest, or null when it has none yet. */
export async function loadAudio(m: Manifest): Promise<AudioTable | null> {
  const file = join(audioFolder(m), "table.ts");
  if (!existsSync(file)) return null;
  const mod = (await import(pathToFileURL(file).href)) as { readonly audio?: AudioTable };
  if (mod.audio === undefined) throw new ManifestError(`yard/games/${m.id}/audio/table.ts exports no \`audio\``);
  return mod.audio;
}

async function main(argv: readonly string[]): Promise<number> {
  const m = readManifest(gameArg(argv));
  const t = await loadAudio(m);
  if (t === null) {
    console.error(`${m.id} has no audio yet: yard/games/${m.id}/audio/table.ts does not exist (node tools/audio/pick.ts --game ${m.id} drafts its cue table)`);
    return 2;
  }
  const flag = (name: string): string | undefined => {
    const i = argv.indexOf(name);
    return i < 0 ? undefined : argv[i + 1];
  };
  const beds = flag("--beds");
  const sources = flag("--sources");
  const r = await audioReport(m.id, t, { ...(beds === undefined ? {} : { bedDir: resolve(beds) }), ...(sources === undefined ? {} : { sourceDir: resolve(sources) }), render: !argv.includes("--no-render"), yard: join(m.root, "yard") });
  console.log(formatReport(r));
  return r.pass ? 0 : 1;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname))
  main(process.argv.slice(2)).then(
    (code) => (process.exitCode = code),
    (e: unknown) => {
      if (e instanceof ManifestError) {
        console.error(e.message);
        process.exitCode = 2;
      } else throw e;
    },
  );
