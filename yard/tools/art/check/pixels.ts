// The bridge to measure.py, the pixel half of the art check, and to screen.py, which reads a composed screen whole with
// measure.py's own functions. Every number a rule reads comes from here; the rules (rules.ts) decide. A measure is kept
// in a cache keyed by the file's path, size and time and by the scripts' own text, so a batch read twice costs one pass
// and a change to the method reads every picture again.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

export const BANDS = ["red", "orange", "yellow", "lime", "green", "emerald", "cyan", "azure", "blue", "violet", "magenta", "rose"] as const;
export type Band = (typeof BANDS)[number];

/** How measure.py reads a picture (its docstring says what each measures). */
export type MeasureKind = "picture" | "plate" | "figure" | "sheet";

export type Colour = {
  readonly pixels: number;
  /** Each hue band's share of all measured pixels that are saturated and in that band. */
  readonly bands: Readonly<Record<Band, number>>;
  /** The share of strongly coloured pixels: C* >= 20 and L* >= 20. */
  readonly saturated: number;
  readonly muted: number;
  readonly neutral: number;
  readonly black: number;
  readonly white: number;
  /** Mean CIELAB C*. */
  readonly chroma: number;
  readonly L_mean: number;
  readonly top_band: Band;
  readonly top_band_share: number;
};

export type Measure = {
  readonly path: string;
  readonly size: readonly [number, number];
  readonly alpha: boolean;
  readonly colour: Colour;
  /** A plate: the whole frame's and the figure band's edge share. A figure or a picture: its edge share. */
  readonly edges?: { readonly edge_share: number | null; readonly edge_share_band?: number };
  /** A matted figure: its pieces and the canvas edges its alpha box touches. */
  readonly matte?: { readonly pieces: number; readonly stray: number; readonly cut: readonly string[]; readonly box: readonly number[] | null };
};

export type MeasureJob = { readonly path: string; readonly kind: MeasureKind; readonly crop?: readonly [number, number, number, number] };

export type Likeness = {
  /** Each painting's face box at 512 px, or null where no face was found. */
  readonly faces: Readonly<Record<string, { readonly box: readonly number[]; readonly scale: number } | null>>;
  /** Every pair of faces found, most alike first: [id, id, likeness]. 1 is the same picture. */
  readonly pairs: readonly (readonly [string, string, number])[];
};

const PY = join(import.meta.dirname, "measure.py");
const SCREEN_PY = join(import.meta.dirname, "screen.py");
const METHOD_PY = join(import.meta.dirname, "method.py");
const PYTHON = process.env["YARD_PYTHON"] ?? "python3";

/**
 * The code a measure runs: its file, its entry function, and the modules it reads through an alias (screen.py reads
 * measure.py's functions as `M.<name>`). `whole` is the files the method was hashed whole over before (12 hex), in order.
 */
export type MeasureCode = { readonly main: string; readonly entry: string; readonly aliases: Readonly<Record<string, string>>; readonly whole: readonly string[] };

/** measure.py's measure: a picture's colour, edges and matte. */
export const PICTURE_CODE: MeasureCode = { main: PY, entry: "measure", aliases: {}, whole: [PY] };
/** screen.py's measure: a composed screen read whole with measure.py's own functions. */
export const SCREEN_CODE: MeasureCode = { main: SCREEN_PY, entry: "measure", aliases: { M: PY }, whole: [PY, SCREEN_PY] };

const methods = new Map<string, string>();

/**
 * A measure's method (method.py): a hash of the code the measure runs, "reads:" and 12 hex, so a reading recorded by
 * it is good while that code is; a function added beside the measure, a comment or a docstring moves nothing.
 */
export function readsMethod(code: MeasureCode): string {
  const files = [code.main, ...Object.values(code.aliases)];
  const key = createHash("sha256").update(JSON.stringify([code.entry, code.aliases])).update(files.map((f) => readFileSync(f, "utf8")).join("\0")).digest("hex");
  const known = methods.get(key);
  if (known !== undefined) return known;
  const r = spawnSync(PYTHON, ["-I", METHOD_PY, code.main, code.entry, ...Object.entries(code.aliases).map(([a, f]) => `${a}=${f}`)], { encoding: "utf8" });
  if (r.error !== undefined) throw new Error(`method.py could not start (${PYTHON}): ${r.error.message}`);
  if (r.status !== 0) throw new Error(`method.py failed (exit ${r.status ?? r.signal}): ${r.stderr.trim().split("\n").slice(-3).join(" | ")}`);
  const m = r.stdout.trim();
  methods.set(key, m);
  return m;
}

/** The method as it was hashed before method.py: the whole files, 12 hex. */
const wholeMethod = (code: MeasureCode): string => code.whole.reduce((h, f) => h.update(readFileSync(f)), createHash("sha256")).digest("hex").slice(0, 12);

/**
 * Whether a recorded method is the measure's current one: its method now, or a method of the old form (a hash of the
 * whole files) while those files are unchanged.
 */
export const isCurrent = (recorded: string, code: MeasureCode): boolean => recorded === readsMethod(code) || (/^[0-9a-f]{12}$/.test(recorded) && recorded === wholeMethod(code));

/** measure.py's method: a cached measure, or a recorded reference, is good only for the method that made it. */
export const method = (): string => readsMethod(PICTURE_CODE);

/** A method as a folder name. */
const folder = (m: string): string => m.replace(":", "-");

const cacheDir = (): string => {
  const dir = process.env["YARD_ART_CACHE"] ?? join(tmpdir(), "yard-art-check");
  mkdirSync(dir, { recursive: true });
  return dir;
};

function python(args: readonly string[], input: unknown, script: string = PY): string {
  const dir = cacheDir();
  const file = join(dir, `jobs-${process.pid}-${Date.now()}.json`);
  writeFileSync(file, JSON.stringify(input));
  const r = spawnSync(PYTHON, ["-I", script, ...args.slice(0, 1), file, ...args.slice(1)], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 256 << 20 });
  rmSync(file, { force: true });
  const name = basename(script);
  if (r.error !== undefined) throw new Error(`${name} could not start (${PYTHON}): ${r.error.message}`);
  if (r.status !== 0) throw new Error(`${name} ${args[0]} failed (exit ${r.status ?? r.signal}): ${r.stderr.trim().split("\n").slice(-3).join(" | ")}`);
  return r.stdout;
}

function keyOf(job: MeasureJob, m: string): string {
  const st = statSync(job.path);
  return createHash("sha256").update(JSON.stringify([m, job.path, job.kind, job.crop ?? null, st.size, st.mtimeMs])).digest("hex").slice(0, 24);
}

/**
 * Measures every job, in order. `workers` is measure.py's process count (the brief allows 2 on a shared machine).
 * A file that cannot be read comes back with `error` set, and the caller names it.
 */
export function measure(jobs: readonly MeasureJob[], workers = 2): readonly (Measure | { readonly path: string; readonly error: string })[] {
  if (jobs.length === 0) return [];
  const m = method();
  const dir = join(cacheDir(), folder(m));
  mkdirSync(dir, { recursive: true });
  const keys = jobs.map((j) => (existsSync(j.path) ? keyOf(j, m) : null));
  const out: (Measure | { readonly path: string; readonly error: string } | undefined)[] = keys.map((k, i) => {
    if (k === null) return { path: jobs[i]!.path, error: "no such file" };
    const f = join(dir, `${k}.json`);
    return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as Measure) : undefined;
  });
  const todo = out.flatMap((o, i) => (o === undefined ? [i] : []));
  if (todo.length > 0) {
    const lines = python(["measure", "-j", String(Math.max(1, workers))], todo.map((i) => jobs[i]))
      .split("\n")
      .filter((l) => l.trim() !== "");
    if (lines.length !== todo.length) throw new Error(`measure.py: ${lines.length} results for ${todo.length} jobs`);
    lines.forEach((l, n) => {
      const i = todo[n]!;
      const r = JSON.parse(l) as Measure | { path: string; error: string };
      out[i] = r;
      if (!("error" in r)) writeFileSync(join(dir, `${keys[i]}.json`), l);
    });
  }
  return out as readonly (Measure | { readonly path: string; readonly error: string })[];
}

// ---- composed screens (screen.py) ---------------------------------------------------------------------------------

/** screen.py's method, over what it runs of screen.py and of measure.py: a screen's reading is good only for it. */
export const screenMethod = (): string => readsMethod(SCREEN_CODE);

/** One composed screen to measure: its figures' mask when it has one, and the widths to read it again at (recording). */
export type ScreenJob = { readonly path: string; readonly mask?: string; readonly widths?: readonly number[]; readonly line?: number };

/** One figure's edge on its ground (screen.py `outline`): the median difference across it, and the share under the line. */
export type FigureOutline = { readonly box: readonly [number, number, number, number]; readonly pixels: number; readonly median: number; readonly under: number; readonly edge: number };

export type ScreenMeasure = {
  readonly path: string;
  readonly size: readonly [number, number];
  /** The width it is read at: the cover crop's scale, as the width of a 16:9 screen at that scale. */
  readonly width: number;
  readonly colour: Colour;
  /** The hues it holds: exp of the entropy of the saturated pixels' band shares; the lead band; the bands of 5% or more. */
  readonly hues: { readonly held: number; readonly lead: Band; readonly lead_share: number; readonly over_5: readonly Band[] };
  readonly edges: { readonly edge_share: number; readonly edge_share_band: number };
  /** The figure band read again with the screen resized to each width asked. */
  readonly at?: Readonly<Record<string, number>>;
  /** Each figure of its mask, left to right; absent when no mask was given. */
  readonly figures?: readonly FigureOutline[];
  /**
   * With a mask, the figure band in two parts (ask T7-band-under-feet): the cover crop's row where the lowest figure's
   * feet stand, and the band's edge share carried above it (where the figures stand) and under it (the page's
   * furniture under their feet), each a share of the band's whole, so the two add up to `edges.edge_share_band`.
   */
  readonly band?: { readonly feet: number; readonly figures: number; readonly under: number };
  /** Why the mask could not be read. */
  readonly mask_error?: string;
};

function screenKey(job: ScreenJob, m: string): string {
  const st = statSync(job.path);
  const mk = job.mask !== undefined && existsSync(job.mask) ? statSync(job.mask) : null;
  return createHash("sha256").update(JSON.stringify([m, job, st.size, st.mtimeMs, mk?.size ?? null, mk?.mtimeMs ?? null])).digest("hex").slice(0, 24);
}

/** Measures composed screens, in order, cached as `measure` is. A file that cannot be read comes back with `error` set. */
export function measureScreens(jobs: readonly ScreenJob[], workers = 2): readonly (ScreenMeasure | { readonly path: string; readonly error: string })[] {
  if (jobs.length === 0) return [];
  const m = screenMethod();
  const dir = join(cacheDir(), `screen-${folder(m)}`);
  mkdirSync(dir, { recursive: true });
  const keys = jobs.map((j) => (existsSync(j.path) ? screenKey(j, m) : null));
  const out = keys.map((k, i): ScreenMeasure | { readonly path: string; readonly error: string } | undefined => {
    if (k === null) return { path: jobs[i]!.path, error: "no such file" };
    const f = join(dir, `${k}.json`);
    return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as ScreenMeasure) : undefined;
  });
  const todo = out.flatMap((o, i) => (o === undefined ? [i] : []));
  if (todo.length > 0) {
    const lines = python(["measure", "-j", String(Math.max(1, workers))], todo.map((i) => jobs[i]), SCREEN_PY)
      .split("\n")
      .filter((l) => l.trim() !== "");
    if (lines.length !== todo.length) throw new Error(`screen.py: ${lines.length} results for ${todo.length} jobs`);
    lines.forEach((l, n) => {
      const i = todo[n]!;
      const r = JSON.parse(l) as ScreenMeasure | { path: string; error: string };
      out[i] = r;
      if (!("error" in r)) writeFileSync(join(dir, `${keys[i]}.json`), l);
    });
  }
  return out as readonly (ScreenMeasure | { readonly path: string; readonly error: string })[];
}

/** The likeness of every two paintings' faces (measure.py's docstring says how). Not cached: it costs seconds. */
export function likeness(items: readonly { readonly id: string; readonly path: string; readonly head?: boolean }[]): Likeness {
  if (items.length < 2) return { faces: Object.fromEntries(items.map((i) => [i.id, null])), pairs: [] };
  return JSON.parse(python(["likeness"], items)) as Likeness;
}
