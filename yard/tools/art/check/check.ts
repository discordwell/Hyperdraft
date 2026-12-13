// `art check`: one verdict for a batch (DESIGN 7.3; BUILD.md M1). It measures the batch's pictures (measure.py),
// reads them against the game's references and anchors, the game's list of pictures and the finals' manifest, and
// returns every part's reading and the batch's verdict. `harness/cmd/art.ts` prints it; `harness/checks/art/*`
// register its parts.

import { existsSync, readFileSync } from "node:fs";
import { extname } from "node:path";
import type { Batch, Picture } from "./batch.ts";
import { GROUP, MEASURE_KIND, maskOf } from "./batch.ts";
import type { RefsAt, Wanted } from "./game.ts";
import { filesOf, referencesAt } from "./game.ts";
import type { Band, Colour, Measure, ScreenMeasure } from "./pixels.ts";
import { PICTURE_CODE, SCREEN_CODE, isCurrent, likeness, measure, measureScreens, method, screenMethod } from "./pixels.ts";
import type { AcceptedPair, BatchVerdict, FigureFacts, OutlineFacts, Part, Reading, References } from "./rules.ts";
import { NO_MASK, OUTLINE_DE, batchVerdict, batchWhy, built as builtRule, busyness, consistency, coverage, dominant, hueSpread, likenessList, meanBands, outline as outlineRule, pct, refsName, scenes as scenesRule, screens as screensRule, vibrancy, weather } from "./rules.ts";
import { builtFacts } from "./built.ts";
import { parseReferences } from "./references.ts";

export const PARTS: readonly Part[] = ["hue", "vibrancy", "busyness", "coverage", "consistency", "weather", "likeness", "screens", "scenes", "outline", "built"];

/** The parts that read composed screens; the rest read pictures. */
export const SCREEN_PARTS: readonly Part[] = ["screens", "outline"];

/**
 * The parts read when none are named: those of what the batch holds. A batch of pictures (and an empty one) is read on
 * every picture part, coverage only when a game is named and the built part only when the batch is built; a batch of
 * composed screens on the screen parts; a batch of scenes on the scenes part; a batch holding several, on each.
 */
export function defaultParts(batch: Batch, gameNamed: boolean): readonly Part[] {
  const screens = batch.pictures.some((p) => p.kind === "screen");
  const scenes = batch.pictures.some((p) => p.kind === "scene");
  const pictures = batch.pictures.some((p) => p.kind !== "screen" && p.kind !== "scene") || (!screens && !scenes);
  return PARTS.filter((p) => (SCREEN_PARTS.includes(p) ? screens : p === "scenes" ? scenes : pictures && (p !== "coverage" || gameNamed) && (p !== "built" || batch.built !== null)));
}

export type ArtCheckInput = {
  readonly batch: Batch;
  /** The game's references and anchors; without them the colour and busyness parts are not read. */
  readonly refs: References | null;
  /** Where they were read from, as a line a page prints (game.ts `refsLine`), or null when not said. */
  readonly refsFrom?: string | null;
  /** The hue margin, `art.hue-margin` in targets.ts (a † number: it is printed and decides nothing). */
  readonly margin: number;
  /** The pictures the game asks for; null when no game is named (a style's batch), and coverage is not read. */
  readonly wanted: readonly Wanted[] | null;
  /** Pairs a reader accepted as two people. */
  readonly accepted?: readonly AcceptedPair[];
  /** The parts to read; by default those of what the batch holds (`defaultParts`), coverage only when a game is named. */
  readonly parts?: readonly Part[];
  /**
   * The picked style's kept cast (its finals), for a batch that is not it: the floor of strong colour is read on the kept
   * cast with the batch in it, each picture of the batch in place of the kept one of its name (rules.ts `vibrancy`).
   */
  readonly kept?: Batch | null;
  readonly workers?: number;
};

export type ArtReport = {
  readonly batch: string;
  readonly dir: string;
  readonly verdict: BatchVerdict;
  readonly parts: Readonly<Partial<Record<Part, Reading>>>;
  /** The cast's red-plus-orange share and dominant hue, printed for every style (L58). */
  readonly cast: { readonly n: number; readonly redOrange: number; readonly dominant: Band } | null;
  /** How many pictures the batch holds. */
  readonly pictures: number;
  /** Pictures measure.py could not read. */
  readonly unreadable: readonly string[];
  /** Pictures whose names the check cannot place, by file: no part read them, and the batch fails. */
  readonly unnamed: readonly string[];
  /** Where the references were read from (a line), or null when not said. */
  readonly refs: string | null;
  /** Set when the references were measured by another version of measure.py than this reading's. */
  readonly stale: string | null;
};

const isMeasure = (m: Measure | { readonly error: string }): m is Measure => !("error" in m);

/** A painting's person, from the id likeness gives it: `bust/dot`, `person/dot` and `char/dot` are one person. */
export const personOf = (key: string): string => key.split("/")[1] ?? key;

/** The cast pictures likeness compares: every bust, every bystander's figure, and each character's idle. */
const likenessPictures = (ps: readonly Picture[]): readonly Picture[] => ps.filter((p) => p.kind === "bust" || p.kind === "person" || (p.kind === "char" && p.pose === "idle"));

/**
 * The kept cast with the batch in it: the kept cast's pictures the batch does not repaint, measured, and the batch's own
 * colours. Null with no kept cast, or when the batch is the kept cast.
 */
function keptWith(kept: Batch | null, batch: Batch, colours: readonly Colour[], workers: number): readonly Colour[] | null {
  if (kept === null || kept.dir === batch.dir) return null;
  const mine = new Set(batch.pictures.map((p) => p.key));
  const rest = kept.pictures.filter((p) => GROUP[p.kind] === "cast" && !mine.has(p.key));
  const got = measure(rest.map((p) => ({ path: p.path, kind: MEASURE_KIND[p.kind] })), workers);
  return [...got.flatMap((m) => (isMeasure(m) && m.colour.pixels > 0 ? [m.colour] : [])), ...colours];
}

export function artCheck(input: ArtCheckInput): ArtReport {
  const { batch, refs } = input;
  const want = new Set<Part>(input.parts ?? defaultParts(batch, input.wanted !== null));
  const workers = input.workers ?? 2;
  const cast = batch.pictures.filter((p) => GROUP[p.kind] === "cast");
  const plates = batch.pictures.filter((p) => p.kind === "plate");
  const figures = batch.pictures.filter((p) => p.kind === "char" || p.kind === "person");
  const needColour = want.has("hue") || want.has("vibrancy");
  const toMeasure = [...new Set([...(needColour ? cast : []), ...(want.has("busyness") ? plates : []), ...(want.has("consistency") ? figures : [])])];
  const got = measure(toMeasure.map((p) => ({ path: p.path, kind: MEASURE_KIND[p.kind] })), workers);
  const byPath = new Map<string, Measure>();
  const unreadable: string[] = [];
  got.forEach((m, i) => (isMeasure(m) ? byPath.set(m.path, m) : unreadable.push(`${toMeasure[i]!.file}: ${m.error}`)));

  const colours: Colour[] = cast.flatMap((p) => {
    const m = byPath.get(p.path);
    return m === undefined || m.colour.pixels === 0 ? [] : [m.colour];
  });
  const parts: Partial<Record<Part, Reading>> = {};
  const noRefs = (part: string): Reading => ({ state: "not read", examined: 0, line: `${part}: the game has no references recorded${input.refsFrom ? ` (${input.refsFrom})` : ""}`, printed: [], faults: [] });
  if (want.has("hue")) parts.hue = refs === null ? noRefs("hue spread") : hueSpread(colours, refs, input.margin);
  if (want.has("vibrancy")) parts.vibrancy = refs === null ? noRefs("vibrancy") : vibrancy(colours, refs, keptWith(input.kept ?? null, batch, colours, workers));
  if (want.has("busyness")) {
    const edges = plates.flatMap((p) => {
      const e = byPath.get(p.path)?.edges?.edge_share_band;
      return e === undefined ? [] : [{ file: p.file, edgeBand: e }];
    });
    parts.busyness = refs === null ? noRefs("busyness") : busyness(edges, refs);
  }
  if (want.has("coverage"))
    parts.coverage = input.wanted === null ? { state: "not read", examined: 0, line: "coverage: no game named (a style's batch)", printed: [], faults: [] } : coverage(input.wanted, filesOf(batch));
  if (want.has("consistency")) {
    const facts: FigureFacts[] = figures.flatMap((p) => {
      const m = byPath.get(p.path);
      return m?.matte === undefined ? [] : [{ file: p.file, id: p.id, kind: p.kind === "char" ? "char" : "person", size: m.size, pieces: m.matte.pieces, stray: m.matte.stray, cut: m.matte.cut, box: m.matte.box }];
    });
    const facing = new Map<string, "left" | "right">();
    for (const w of input.wanted ?? []) if (w.need === "enemy" && w.facing !== null) facing.set(w.id, w.facing);
    parts.consistency = consistency(facts, batch.manifest, facing);
  }
  if (want.has("screens") || want.has("outline")) {
    const shots = batch.pictures.filter((p) => p.kind === "screen");
    // A mask is read for the outlines, and for the band's two parts at the figures' feet (ask T7-band-under-feet).
    const masks = shots.map((p) => (want.has("outline") || want.has("screens") ? maskOf(p.path) : null));
    const line = refs?.accepted?.outline?.dE ?? OUTLINE_DE;
    const ms = measureScreens(shots.map((p, i) => ({ path: p.path, ...(masks[i] === null ? {} : { mask: masks[i]! }), line })), workers);
    const read: { pic: Picture; m: ScreenMeasure }[] = [];
    ms.forEach((m, i) => ("error" in m ? unreadable.push(`${shots[i]!.file}: ${m.error}`) : read.push({ pic: shots[i]!, m })));
    const name = (p: Picture): string => `${p.file}${extname(p.path)}`;
    if (want.has("screens"))
      parts.screens =
        refs === null
          ? noRefs("screens")
          : screensRule(
              read.map(({ pic, m }) => ({
                file: name(pic),
                width: m.width,
                hues: m.hues.held,
                edgeBand: m.edges.edge_share_band,
                strong: m.colour.saturated,
                chroma: m.colour.chroma,
                lead: { band: m.hues.lead, share: m.hues.lead_share },
                ...(m.band === undefined ? {} : { band: m.band }),
                ...(m.figures === undefined || m.figures.length === 0 ? {} : { outline: Math.min(...m.figures.map((f) => f.median)) }),
              })),
              refs,
            );
    if (want.has("outline")) {
      const facts: OutlineFacts = {
        figures: read.flatMap(({ pic, m }) => (m.figures ?? []).map((f) => ({ screen: name(pic), box: f.box, median: f.median, under: f.under }))),
        masked: read.filter(({ m }) => m.figures !== undefined).map(({ pic }) => name(pic)),
        unmasked: read.filter(({ m }) => m.figures === undefined).map(({ pic, m }) => ({ file: name(pic), why: m.mask_error === undefined ? NO_MASK : `its figure mask could not be read: ${m.mask_error}` })),
      };
      parts.outline = refs === null ? noRefs("outline") : outlineRule(facts, refs);
    }
  }
  if (want.has("scenes")) {
    // A scene is measured whole, as a composed screen is, and held to a scene's own lines (rules.ts `scenes`).
    const shots = batch.pictures.filter((p) => p.kind === "scene");
    const ms = measureScreens(shots.map((p) => ({ path: p.path })), workers);
    const read: { pic: Picture; m: ScreenMeasure }[] = [];
    ms.forEach((m, i) => ("error" in m ? unreadable.push(`${shots[i]!.file}: ${m.error}`) : read.push({ pic: shots[i]!, m })));
    parts.scenes = refs === null ? noRefs("scenes") : scenesRule(read.map(({ pic, m }) => ({ file: `${pic.file}${extname(pic.path)}`, width: m.width, hues: m.hues.held, edgeBand: m.edges.edge_share_band, strong: m.colour.saturated })), refs);
  }
  if (want.has("weather")) parts.weather = weather(batch.manifest);
  if (want.has("built")) {
    // What a model route can get wrong (rules.ts `built`): read only on a batch the built route made.
    if (batch.built === null) parts.built = { state: "not read", examined: 0, line: "built: the batch is painted (no built.json beside it), so nothing built to read", printed: [], faults: [] };
    else {
      const facts = builtFacts(batch.dir, batch.built);
      if ("error" in facts) {
        unreadable.push(`built.json: ${facts.error}`);
        parts.built = { state: "not read", examined: 0, line: `built: ${facts.error}`, printed: [], faults: [] };
      } else parts.built = builtRule(facts);
    }
  }
  if (want.has("likeness")) {
    const lp = likenessPictures(batch.pictures);
    parts.likeness = likenessList(likeness(lp.map((p) => ({ id: p.kind === "char" ? `char/${p.id}` : p.key, path: p.path, head: p.kind !== "bust" }))), personOf, input.accepted ?? []);
  }
  const bands = colours.length === 0 ? null : meanBands(colours);
  const unnamed = batch.pictures.filter((p) => p.kind === "other").map((p) => `${p.file}${extname(p.path)}`);
  return {
    batch: batch.name,
    dir: batch.dir,
    verdict: batchVerdict(parts, unreadable.length, unnamed.length),
    parts,
    cast: bands === null ? null : { n: colours.length, redOrange: bands.red + bands.orange, dominant: dominant(bands) },
    pictures: batch.pictures.length,
    unreadable,
    unnamed,
    refs: input.refsFrom ?? null,
    stale: staleOf(refs, want),
  };
}

/** Whether the references (or the screen anchors the screen parts read) were measured by another method than this reading's. */
function staleOf(refs: References | null, want: ReadonlySet<Part>): string | null {
  if (refs === null) return null;
  const out: string[] = [];
  if (!isCurrent(refs.method, PICTURE_CODE)) out.push(`the references were measured by measure.py ${refs.method}, this reading by ${method()}: record them again (tools/art/check/record.ts)`);
  const marks: [string, string | undefined][] = [
    ...(want.has("screens") ? [["the accepted screens (record.ts --screens)", refs.accepted?.screens?.method] as [string, string | undefined]] : []),
    ...(want.has("outline") ? [["the outline line (record.ts --outline)", refs.accepted?.outline?.method] as [string, string | undefined]] : []),
    ...(want.has("scenes") ? [["the accepted scenes (record.ts --scenes)", refs.accepted?.scenes?.method] as [string, string | undefined], ["the picked style's own scenes (record.ts --style-scenes)", refs.picked?.scenes?.method] as [string, string | undefined]] : []),
  ];
  for (const [what, m] of marks) if (m !== undefined && !isCurrent(m, SCREEN_CODE)) out.push(`${what} were measured by screen.py ${m}, this reading by ${screenMethod()}: measure them again (tools/art/check/restamp.ts)`);
  return out.length === 0 ? null : out.join("; ");
}

export function readReferences(file: string): References {
  return parseReferences(JSON.parse(readFileSync(file, "utf8")), file);
}

/** A game's references (game.ts `referencesAt`: the manifest's file, else the harness's fallback), or null when none is on disk. */
export function referencesFor(gameId: string, at: RefsAt = referencesAt(gameId)): References | null {
  return existsSync(at.file) ? readReferences(at.file) : null;
}

/** A game's accepted likeness pairs (`<references>.accepted.json` beside its references, written by a reader), or none. */
export function acceptedFor(gameId: string, at: RefsAt = referencesAt(gameId)): readonly AcceptedPair[] {
  const f = at.file.replace(/\.json$/, ".accepted.json");
  return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as AcceptedPair[]) : [];
}

/** The lines a page prints for one batch. */
export function formatReport(r: ArtReport): string[] {
  const out = [`art check: ${r.batch} (${r.dir}): ${r.verdict.toUpperCase()}`, `  pictures: ${r.pictures} in the batch${r.unnamed.length ? `, ${r.unnamed.length} of them with a name the check cannot place` : ""}`];
  if (r.refs !== null) out.push(`  ${r.refs}`);
  if (r.cast !== null) out.push(`  the cast: ${r.cast.n} pictures, red plus orange ${pct(r.cast.redOrange)}, dominant hue ${r.cast.dominant}`);
  for (const p of PARTS) {
    const x = r.parts[p];
    if (x === undefined) continue;
    out.push(`  ${x.line}`);
    for (const l of x.printed) out.push(`    ${l}`);
    for (const f of x.faults.slice(0, 12)) out.push(`    FAULT ${f.path}: ${f.message}`);
    if (x.faults.length > 12) out.push(`    ... and ${x.faults.length - 12} more faults`);
  }
  if (r.unreadable.length > 0) out.push(`  unreadable: ${r.unreadable.length} (${r.unreadable.slice(0, 4).join("; ")})`);
  for (const l of batchWhy(r.parts, r.unreadable.length, r.unnamed)) out.push(`  ${l}`);
  if (r.stale !== null) out.push(`  STALE: ${r.stale}`);
  return out;
}

/**
 * The two readings DESIGN 7.3 prints beside the hue band when styles are compared (L58): each style's red-plus-orange
 * share beside the two discarded palettes, and whether the candidate styles differ in dominant hue.
 */
export function compareStyles(reports: readonly ArtReport[], refs: References | null): string[] {
  const out: string[] = ["each style's red plus orange, beside the discarded palettes:"];
  for (const r of reports) out.push(`  ${r.batch.padEnd(16)} ${r.cast === null ? "no cast" : `${pct(r.cast.redOrange).padStart(6)}  dominant ${r.cast.dominant}`}`);
  for (const d of refs?.discarded ?? []) out.push(`  ${`${d.style} (discarded)`.padEnd(16)} ${pct(d.redOrange).padStart(6)}  dominant ${d.top}: ${d.why}`);
  if (refs !== null) out.push(`  ${"references".padEnd(16)} ${pct(refs.summary.redOrange.mean).padStart(6)}  (${refs.summary.n} ${refsName(refs)})`);
  const tops = reports.flatMap((r) => (r.cast === null ? [] : [r.cast.dominant]));
  if (tops.length >= 2) out.push(`the candidate styles' dominant hues: ${tops.join(", ")}: ${new Set(tops).size === tops.length ? "they differ" : "they do not all differ"}`);
  return out;
}
