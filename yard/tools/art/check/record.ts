// `node tools/art/check/record.ts --runs <art run> [--out FILE]`: measures the first game's references and anchors
// and writes `references/four-dollars.json`, the file the art check reads. It generates no image: it reads the
// pictures the art run holds.
//
// `node tools/art/check/record.ts --game <id> --from <file> [--from <file>] [--out FILE]` (from yard/; a path from the
// repository's root works too): records a later game's references, `references/<id>.json`, from what its own stages
// measured: a research stage's measures (measure_refs.py's references.json) and then a style stage's file in this
// shape; a later file's parts that are not empty replace an earlier one's (references.ts). It measures nothing.
//
//   the references   B3's 40 pulp detective covers, 1928-36 (style/B3/ref/covers, ref/sources.tsv), on their art
//                    zone (rows 25 to 95%, columns 3 to 97%, as B3 measured them; the masthead is left out)
//   the picked style the kept style's cast (raw/B): the vibrancy floor is its strong-colour share less two
//                    standard errors (L57, "I love the vibrancy of B")
//   accepted screens the plates the owner accepted: B2's cleared plates ("that's fine", 2026-12-03) and the kept
//                    style's plates the owner has played since (raw and final); the busiest plate's band is the
//                    busyness anchor (L57)
//   discarded        the two palettes set aside (L58): B-orange, the cleared batch ("a bit less orange"), and C,
//                    taken back for B's vibrancy; each measured on its raw cast as every style is
//   accepted screens B cleared's three composed fights (review/b-quiet/img/screen_cleared*.jpg), measured whole
//   (composed)       by screen.py: the least hues they hold, and their busiest figure band at each width a game ships
//
// `node tools/art/check/record.ts --style-screens <screen or folder> [...] --into <file> --what <words>` records the picked
// style's own floor of strong colour on a composed screen, the least of its kept screens (`picked.screens`).
// `node tools/art/check/record.ts --screens <file> [--screens <file> ...] [--widths W,W] --into <file> --what <words>`
// records composed screens the owner accepted into a references file's accepted block (`accepted.screens`); a game that
// carries the first game's anchors names the first game's three. `--outline <folder> --into <file> --what <words>`
// records the outline line from the composed screens in a folder, each with its figure mask in `masks/`
// (`accepted.outline`). Both measure with screen.py and change nothing else in the file.
// `node tools/art/check/record.ts --scenes <file or folder> [...] [--widths W,W] --into <file> --what <words>` records the
// scenes the owner accepted into the accepted block (`accepted.scenes`: a scene's own busy line, ask T6-scene-line), as
// `--screens` does for screens; `--style-scenes <file or folder> [...] --into <file> --what <words>` the picked style's
// own kept scenes and the least hues they hold (`picked.scenes`). `--carry-scenes --into <file>` carries the first
// game's accepted scenes, as recorded in `references/four-dollars.json`, into a game that has none of its own yet,
// measuring nothing (a lane's checkout need not hold the first game's art).

import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { SIZE_GRID } from "../../../harness/targets.ts";
import { GROUP, MEASURE_KIND, maskOf, readBatch } from "./batch.ts";
import { REPO, referencesPath } from "./game.ts";
import { asReferences, mergeReferences, parseReferences, referencesText } from "./references.ts";
import type { Band, Colour, Measure } from "./pixels.ts";
import { BANDS, measure, measureScreens, method, screenMethod } from "./pixels.ts";
import type { OutlineLine, References, ScreenAnchors, StyleScenes, StyleScreens } from "./rules.ts";
import { OUTLINE_DE, dominant, mean, meanBands, redOrange, spread } from "./rules.ts";

const CROP = [0.25, 0.95, 0.03, 0.97] as const;

/** What the first game's picked style's own floor of strong colour on its screens is read on (`picked.screens`). */
export const STYLE_SCREENS_WHAT =
  "the first game's picked style B's own kept composed screens: B cleared's three fights, the screens the owner accepted (\"that's fine\", 2026-12-03), each measured whole by screen.py";

/** The first game's accepted composed screens, in its art run: B cleared's three fights (the owner: "that's fine"). */
export const ACCEPTED_SCREENS = ["review/b-quiet/img/screen_cleared.jpg", "review/b-quiet/img/screen_cleared_office.jpg", "review/b-quiet/img/screen_cleared_rooftop.jpg"];
export const ACCEPTED_SCREENS_WHAT =
  "the first game's accepted composed screens: B cleared's three fights, shown to the owner on 2026-12-03 and answered \"that's fine\" (art-runs/yard-noir/review/b-quiet/img; docs/yard/noir/style/packet-B.md), each measured whole by screen.py, its figure band read at each width a game ships";

function colours(ms: readonly (Measure | { readonly error: string })[]): Colour[] {
  return ms.flatMap((m) => ("error" in m || m.colour.pixels === 0 ? [] : [m.colour]));
}

function castOf(dir: string, workers: number): Colour[] {
  const b = readBatch(dir);
  const cast = b.pictures.filter((p) => GROUP[p.kind] === "cast");
  return colours(measure(cast.map((p) => ({ path: p.path, kind: MEASURE_KIND[p.kind] })), workers));
}

function plateEdges(dir: string, files: readonly string[], workers: number, label: string): { batch: string; file: string; edgeBand: number }[] {
  const ms = measure(files.map((f) => ({ path: join(dir, f), kind: "plate" as const })), workers);
  return ms.flatMap((m, i) => ("error" in m || m.edges?.edge_share_band === undefined ? [] : [{ batch: label, file: files[i]!.replace(/\.(png|webp)$/, ""), edgeBand: m.edges.edge_share_band }]));
}

export function record(runs: string, workers: number): References {
  // The references: the covers' source list (no addresses: the Commons file title only) and their measures.
  const tsv = readFileSync(join(runs, "style/B3/ref/sources.tsv"), "utf8").trim().split("\n").slice(1);
  const sources = tsv
    .map((l) => l.split("\t"))
    .filter((c) => c[0]?.startsWith("covers/"))
    .map(([file, url, , title, year]) => ({ file: file!.slice("covers/".length), title: title ?? "", year: Number(year), commons: decodeURIComponent((url ?? "").replace(/^.*\/wiki\//, "")) }));
  const coverMs = measure(sources.map((s) => ({ path: join(runs, "style/B3/ref/covers", s.file), kind: "picture" as const, crop: CROP })), workers);
  const covers = sources.flatMap((s, i) => {
    const m = coverMs[i]!;
    return "error" in m ? [] : [{ file: s.file, colour: m.colour }];
  });
  const cs = covers.map((c) => c.colour);
  const bands = Object.fromEntries(BANDS.map((b) => [b, spread(cs.map((c) => c.bands[b]))])) as Record<Band, ReturnType<typeof spread>>;

  const picked = castOf(join(runs, "raw/B"), workers);
  const sat = picked.map((c) => c.saturated);
  const m = mean(sat);
  const sd = Math.sqrt(sat.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, sat.length - 1));
  const se = sd / Math.sqrt(sat.length);

  // The kept style's plates are read both as painted (raw/B) and as the client shows them (final/B): one picture
  // re-encoded measures a few tenths of a point apart, and both are the picture the owner accepted.
  const cleared = join(runs, "style/B2/cleared/raw");
  const platesOf = (dir: string) => readBatch(dir).pictures.filter((p) => p.kind === "plate").map((p) => p.path.slice(dir.length + 1));
  const accepted = [
    ...plateEdges(cleared, ["bg_alley.png", "bg_office.png", "bg_rooftop.png"], workers, "style/B2/cleared/raw"),
    ...plateEdges(join(runs, "raw/B"), platesOf(join(runs, "raw/B")), workers, "raw/B"),
    ...plateEdges(join(runs, "final/B"), platesOf(join(runs, "final/B")), workers, "final/B"),
  ];

  const discarded = (style: string, why: string) => {
    const c = castOf(join(runs, "raw", style), workers);
    return { style, why, n: c.length, redOrange: Math.round(mean(c.map(redOrange)) * 10000) / 10000, top: dominant(meanBands(c)) };
  };
  const r4 = (x: number) => Math.round(x * 10000) / 10000;
  return {
    game: "four-dollars",
    method: method(),
    named: { style: "pulp detective covers, 1928-36", quote: "Go for authentic pupl novel cover" },
    covers: { what: "art zone: rows 25 to 95%, columns 3 to 97% (the masthead left out), as B3 measured them", crop: [...CROP], sources, measures: covers },
    summary: { n: covers.length, bands, redOrange: spread(cs.map(redOrange)), chroma: spread(cs.map((c) => c.chroma)), saturated: spread(cs.map((c) => c.saturated)) },
    picked: {
      style: "B",
      batch: "raw/B, the cast (model sheets, figures, busts, bystanders)",
      n: picked.length,
      saturated: { mean: r4(m), se: r4(se), floor: r4(m - 2 * se) },
      chroma: r4(mean(picked.map((c) => c.chroma))),
      redOrange: r4(mean(picked.map(redOrange))),
      // The style's own floor of strong colour on a composed screen: B's kept screens are the three the owner accepted.
      screens: recordStyleScreens(ACCEPTED_SCREENS.map((f) => join(runs, f)), STYLE_SCREENS_WHAT, workers, (f) => `art-runs/yard-noir/${relative(runs, f)}`),
    },
    accepted: {
      what: "the plates of the screens the owner accepted: B2's cleared plates (\"that's fine\", 2026-12-03) and the kept style's plates, played since, as painted and as shown; edge share in the figure band (rows 430 to 880 of 1080, cover-cropped)",
      plates: accepted,
      edgeBandMax: Math.max(...accepted.map((p) => p.edgeBand)),
      screens: recordScreens(ACCEPTED_SCREENS.map((f) => join(runs, f)), SHIP_WIDTHS, ACCEPTED_SCREENS_WHAT, workers, (f) => `art-runs/yard-noir/${relative(runs, f)}`),
    },
    discarded: [
      discarded("B-orange", "the cleared batch, set aside at \"maybe a bit less orange--for whatever reason all of your designs are primarily orange/black\" (2026-12-03)"),
      discarded("C", "the Dark Deco cel batch, set aside when the owner took C back: \"I love the vibrancy of B I just wish it weren't so busy\" (2026-12-03)"),
    ],
  };
}

// ---- composed screens and outlines (T6-screens, T6-widths, T6-outline) -----------------------------------------------

/** The widths a game ships: the read widths of the window sizes every recorded frame is checked at (DESIGN 7.4). */
export const SHIP_WIDTHS: readonly number[] = SIZE_GRID.map(([w, h]) => Math.round(1920 / Math.max(1920 / w, 1080 / h)));

/** A file's path as a page shows it, never an absolute path: from the repository's root (or another checkout's `art-runs/`). */
function shownPath(f: string): string {
  const r = resolve(f);
  if (r.startsWith(`${REPO}/`)) return relative(REPO, r);
  const i = r.indexOf("/art-runs/");
  return i >= 0 ? r.slice(i + 1) : basename(r);
}

/**
 * The anchors of composed screens the owner accepted: each screen measured whole by screen.py, its figure band read
 * again at every width given (the screen resized to it), the least hues and the busiest band at each width.
 */
export function recordScreens(files: readonly string[], widths: readonly number[], what: string, workers: number, shown: (f: string) => string = shownPath): ScreenAnchors {
  if (files.length === 0) throw new Error("--screens names no screen");
  const ms = measureScreens(files.map((path) => ({ path, widths })), workers);
  const read = ms.map((m, i) => {
    if ("error" in m) throw new Error(`${files[i]}: ${m.error}`);
    return { file: shown(files[i]!), sha256: createHash("sha256").update(readFileSync(files[i]!)).digest("hex"), size: m.size, hues: m.hues.held, edgeBand: m.at ?? {} };
  });
  const all = [...new Set(widths)].sort((a, b) => a - b);
  return {
    what,
    method: screenMethod(),
    widths: all,
    files: read,
    hues: Math.min(...read.map((r) => r.hues)),
    edgeBandAt: Object.fromEntries(all.map((w) => [String(w), Math.max(...read.map((r) => r.edgeBand[String(w)] ?? Number.NEGATIVE_INFINITY))])),
  };
}

/**
 * The outline line from the composed screens in a folder, each with its figure mask beside it (`masks/<file>`): the
 * least median difference across a figure's edge and the most share of the edge under `dE`, over every figure.
 */
export function recordOutline(dir: string, what: string, workers: number, dE = OUTLINE_DE): OutlineLine {
  const shots = readBatch(dir, { screens: true }).pictures.map((p) => ({ path: p.path, mask: maskOf(p.path) })).flatMap((x) => (x.mask === null ? [] : [{ path: x.path, mask: x.mask }]));
  if (shots.length === 0) throw new Error(`${dir}: no composed screen with a mask beside it (masks/<file>)`);
  return recordOutlineOf(shots, what, workers, dE, shownPath, dir);
}

/** The outline line from the screens given, each with its figure mask, in order (`recordOutline` reads a folder's). */
export function recordOutlineOf(shots: readonly { readonly path: string; readonly mask: string }[], what: string, workers: number, dE: number, shown: (f: string) => string = shownPath, named = "the screens"): OutlineLine {
  const ms = measureScreens(shots.map(({ path, mask }) => ({ path, mask, line: dE })), workers);
  const figures = ms.flatMap((m, i) => {
    if ("error" in m) throw new Error(`${basename(shots[i]!.path)}: ${m.error}`);
    if (m.mask_error !== undefined) throw new Error(`${basename(shots[i]!.path)}: its mask: ${m.mask_error}`);
    return (m.figures ?? []).map((f) => ({ screen: shown(shots[i]!.path), box: [...f.box], median: f.median, under: f.under }));
  });
  if (figures.length === 0) throw new Error(`${named}: the masks hold no figure`);
  return { what, method: screenMethod(), dE, median: Math.min(...figures.map((f) => f.median)), under: Math.max(...figures.map((f) => f.under)), figures };
}

/**
 * The picked style's own floor of strong colour on a composed screen (ask T6-screens-strong): each of its kept composed
 * screens measured whole by screen.py, the share of its area in strong colour, and their least. `files` are screens, or
 * folders of them.
 */
export function recordStyleScreens(files: readonly string[], what: string, workers: number, shown: (f: string) => string = shownPath): StyleScreens {
  // The screens alone: the scenes beside a folder of screens are not screens, and a scene whose strong colour is less than
  // its screens' would set the screens' floor (ask beast T7-style-screens-scenes: its floor was read on 16 screens and 2
  // scenes).
  const shots = files.flatMap((f) => (statSync(f).isDirectory() ? readBatch(f, { screens: true, scenesBeside: false }).pictures.map((p) => p.path) : [f]));
  if (shots.length === 0) throw new Error("--style-screens names no screen");
  const ms = measureScreens(shots.map((path) => ({ path })), workers);
  const read = ms.map((m, i) => {
    if ("error" in m) throw new Error(`${shots[i]}: ${m.error}`);
    return { file: shown(shots[i]!), sha256: createHash("sha256").update(readFileSync(shots[i]!)).digest("hex"), strong: m.colour.saturated };
  });
  return { what, method: screenMethod(), files: read, strong: Math.min(...read.map((r) => r.strong)) };
}

/** Pictures given as files or folders of them, every picture of a folder by name. */
const picturesOf = (files: readonly string[]): string[] => files.flatMap((f) => (statSync(f).isDirectory() ? readBatch(f, { scenes: true }).pictures.map((p) => p.path) : [f]));

/**
 * The first game's accepted scenes, in its art run: its intro's pictures and its acts' pictures (`panel.intro.*`,
 * `panel.a<n>.*` of the kept style B), which the owner played through and accepted with the first game.
 */
export const ACCEPTED_SCENES_WHAT =
  "the first game's accepted scenes: its intro's and its acts' pictures as the kept style B finished them (art-runs/yard-noir/final/B/panel.intro.* and panel.a1-3.*), each measured whole by screen.py, its figure band read at each width a game ships";

/**
 * The picked style's own kept scenes (ask T6-scene-line): each measured whole by screen.py, the hues it holds, and their
 * least. `files` are scenes, or folders of them.
 */
export function recordStyleScenes(files: readonly string[], what: string, workers: number, shown: (f: string) => string = shownPath): StyleScenes {
  const shots = picturesOf(files);
  if (shots.length === 0) throw new Error("--style-scenes names no scene");
  const ms = measureScreens(shots.map((path) => ({ path })), workers);
  const read = ms.map((m, i) => {
    if ("error" in m) throw new Error(`${shots[i]}: ${m.error}`);
    return { file: shown(shots[i]!), sha256: createHash("sha256").update(readFileSync(shots[i]!)).digest("hex"), hues: m.hues.held };
  });
  return { what, method: screenMethod(), files: read, hues: Math.min(...read.map((r) => r.hues)) };
}

/** The first game's accepted scenes as its references record them, for a game that carries them until the owner accepts its own. */
export function firstGameScenes(): ScreenAnchors {
  const first = parseReferences(JSON.parse(readFileSync(referencesPath("four-dollars.json"), "utf8")), "references/four-dollars.json");
  const scenes = first.accepted?.scenes;
  if (scenes === undefined) throw new Error("references/four-dollars.json records no accepted scenes: record them with --scenes from the first game's art run");
  return { ...scenes, what: `carried from the first game's references until the owner accepts a scene of this game: ${scenes.what}` };
}

/** The references with the picked style's own scenes set. A file with no picked style is refused. */
export function withStyleScenes(refs: References, scenes: StyleScenes, shown: string): References {
  if (refs.picked === null) throw new Error(`${shown} records no picked style: the style stage records its pick (its cast's floor) first`);
  return { ...refs, picked: { ...refs.picked, scenes } };
}

/** The references with the picked style's floor of strong colour on its screens set. A file with no picked style is refused. */
export function withStyleScreens(refs: References, screens: StyleScreens, shown: string): References {
  if (refs.picked === null) throw new Error(`${shown} records no picked style: the style stage records its pick (its cast's floor) first`);
  return { ...refs, picked: { ...refs.picked, screens } };
}

/** The references with their accepted block's screens or outline set. A file with no accepted block is refused. */
export function withAccepted(refs: References, part: { readonly screens?: ScreenAnchors; readonly outline?: OutlineLine; readonly scenes?: ScreenAnchors }, shown: string): References {
  if (refs.accepted === null) throw new Error(`${shown} records no accepted block: record the screens the owner accepted (their plates) first`);
  return { ...refs, accepted: { ...refs.accepted, ...part } };
}

/** A path as given, from here or from the repository's root (`docs/yard/<game>/...` from yard/). */
const given = (p: string): string => (existsSync(resolve(p)) ? resolve(p) : join(REPO, p));

/** A later game's references from the files its stages measured, in order (references.ts). */
export function recordFrom(game: string, files: readonly string[]): References {
  return mergeReferences(files.map((f) => asReferences(JSON.parse(readFileSync(given(f), "utf8")), game, f)));
}

const said = (refs: References): string =>
  `${refs.summary.n} references, red plus orange ${(refs.summary.redOrange.mean * 100).toFixed(1)}%; ${refs.picked === null ? "no style picked yet (vibrancy's floor undecided)" : `picked ${refs.picked.style} floor ${(refs.picked.saturated.floor * 100).toFixed(1)}%`}; ${refs.accepted === null ? "no accepted screens yet (busyness undecided)" : `busyness anchor ${(refs.accepted.edgeBandMax * 100).toFixed(2)}%`}; discarded ${refs.discarded.length === 0 ? "none" : refs.discarded.map((d) => `${d.style} ${(d.redOrange * 100).toFixed(1)}%`).join(", ")}`;

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({
    options: {
      runs: { type: "string" },
      game: { type: "string" },
      from: { type: "string", multiple: true },
      out: { type: "string" },
      workers: { type: "string", default: "2" },
      screens: { type: "string", multiple: true },
      "style-screens": { type: "string", multiple: true },
      scenes: { type: "string", multiple: true },
      "style-scenes": { type: "string", multiple: true },
      "carry-scenes": { type: "boolean" },
      outline: { type: "string" },
      into: { type: "string" },
      widths: { type: "string" },
      what: { type: "string" },
    },
  });
  if (values["style-screens"] !== undefined) {
    if (values.into === undefined || values.what === undefined) {
      console.error('usage: node tools/art/check/record.ts --style-screens <screen or folder> [--style-screens ...] --into <references file> --what "<which screens: the picked style\'s own kept composed screens>"');
      process.exit(2);
    }
    const into = given(values.into);
    const refs = parseReferences(JSON.parse(readFileSync(into, "utf8")), values.into);
    const screens = recordStyleScreens(values["style-screens"].map(given), values.what, Number(values.workers));
    writeFileSync(into, referencesText(withStyleScreens(refs, screens, values.into)));
    console.log(`wrote ${values.into} picked.screens: ${screens.files.length} screens, strong colour at least ${(screens.strong * 100).toFixed(1)}%`);
    process.exit(0);
  }
  if (values["carry-scenes"] === true) {
    if (values.into === undefined) {
      console.error("usage: node tools/art/check/record.ts --carry-scenes --into <references file>");
      process.exit(2);
    }
    const into = given(values.into);
    const refs = parseReferences(JSON.parse(readFileSync(into, "utf8")), values.into);
    const scenes = firstGameScenes();
    writeFileSync(into, referencesText(withAccepted(refs, { scenes }, values.into)));
    console.log(`wrote ${values.into} accepted.scenes, carried from the first game: ${scenes.files.length} scenes, figure band at most ${Object.entries(scenes.edgeBandAt).map(([w, x]) => `${(x * 100).toFixed(2)}% at ${w}`).join(", ")}`);
    process.exit(0);
  }
  if (values["style-scenes"] !== undefined) {
    if (values.into === undefined || values.what === undefined) {
      console.error('usage: node tools/art/check/record.ts --style-scenes <scene or folder> [--style-scenes ...] --into <references file> --what "<which scenes: the picked style\'s own kept scenes>"');
      process.exit(2);
    }
    const into = given(values.into);
    const refs = parseReferences(JSON.parse(readFileSync(into, "utf8")), values.into);
    const scenes = recordStyleScenes(values["style-scenes"].map(given), values.what, Number(values.workers));
    writeFileSync(into, referencesText(withStyleScenes(refs, scenes, values.into)));
    console.log(`wrote ${values.into} picked.scenes: ${scenes.files.length} scenes, hues at least ${scenes.hues.toFixed(2)}`);
    process.exit(0);
  }
  if (values.scenes !== undefined) {
    if (values.into === undefined || values.what === undefined) {
      console.error("usage: node tools/art/check/record.ts --scenes <scene or folder> [--scenes ...] [--widths 1024,1280,...] --into <references file> --what \"<which scenes, and the owner's word>\"");
      process.exit(2);
    }
    const into = given(values.into);
    const refs = parseReferences(JSON.parse(readFileSync(into, "utf8")), values.into);
    const widths = values.widths === undefined ? SHIP_WIDTHS : values.widths.split(",").map(Number);
    const scenes = recordScreens(picturesOf(values.scenes.map(given)), widths, values.what, Number(values.workers));
    writeFileSync(into, referencesText(withAccepted(refs, { scenes }, values.into)));
    console.log(`wrote ${values.into} accepted.scenes: ${scenes.files.length} scenes, figure band at most ${Object.entries(scenes.edgeBandAt).map(([w, x]) => `${(x * 100).toFixed(2)}% at ${w}`).join(", ")}`);
    process.exit(0);
  }
  if (values.screens !== undefined || values.outline !== undefined) {
    if (values.into === undefined || values.what === undefined) {
      console.error("usage: node tools/art/check/record.ts --screens <file> [--screens <file> ...] [--widths 1024,1280,...] --into <references file> --what \"<which screens, and the owner's word>\"\n       node tools/art/check/record.ts --outline <screens folder with masks/> --into <references file> --what \"<which screens>\"");
      process.exit(2);
    }
    const into = given(values.into);
    const refs = parseReferences(JSON.parse(readFileSync(into, "utf8")), values.into);
    const workers = Number(values.workers);
    const widths = values.widths === undefined ? SHIP_WIDTHS : values.widths.split(",").map(Number);
    const part = {
      ...(values.screens === undefined ? {} : { screens: recordScreens(values.screens.map(given), widths, values.what, workers) }),
      ...(values.outline === undefined ? {} : { outline: recordOutline(given(values.outline), values.what, workers) }),
    };
    writeFileSync(into, referencesText(withAccepted(refs, part, values.into)));
    if (part.screens !== undefined) console.log(`wrote ${values.into} accepted.screens: ${part.screens.files.length} screens, hues at least ${part.screens.hues.toFixed(2)}, figure band at most ${Object.entries(part.screens.edgeBandAt).map(([w, x]) => `${(x * 100).toFixed(2)}% at ${w}`).join(", ")}`);
    if (part.outline !== undefined) console.log(`wrote ${values.into} accepted.outline: ${part.outline.figures.length} figures, median at least ${part.outline.median.toFixed(1)}, at most ${(part.outline.under * 100).toFixed(1)}% of an edge under ${part.outline.dE}`);
    process.exit(0);
  }
  if (values.game !== undefined) {
    if ((values.from ?? []).length === 0 || values.runs !== undefined) {
      console.error("usage: node tools/art/check/record.ts --game <id> --from <file> [--from <file>] [--out FILE]");
      process.exit(2);
    }
    const refs = recordFrom(values.game, values.from!);
    const out = values.out ?? referencesPath(`${values.game}.json`);
    writeFileSync(out, referencesText(refs));
    console.log(`wrote ${out}: ${said(refs)}`);
    process.exit(0);
  }
  const runs = values.runs ?? process.env["YARD_ART_RUNS"];
  if (runs === undefined) {
    console.error("usage: node tools/art/check/record.ts --runs <art-runs/yard-noir> [--out FILE] [--workers N]\n       node tools/art/check/record.ts --game <id> --from <file> [--from <file>] [--out FILE]");
    process.exit(2);
  }
  const refs = record(runs, Number(values.workers));
  const out = values.out ?? referencesPath("four-dollars.json");
  writeFileSync(out, referencesText(refs));
  console.log(`wrote ${out}: ${said(refs)}`);
}
