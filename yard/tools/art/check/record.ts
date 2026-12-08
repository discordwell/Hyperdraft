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

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { GROUP, MEASURE_KIND, readBatch } from "./batch.ts";
import { REPO, referencesPath } from "./game.ts";
import { asReferences, mergeReferences, referencesText } from "./references.ts";
import type { Band, Colour, Measure } from "./pixels.ts";
import { BANDS, measure, method } from "./pixels.ts";
import type { References } from "./rules.ts";
import { dominant, mean, meanBands, redOrange, spread } from "./rules.ts";

const CROP = [0.25, 0.95, 0.03, 0.97] as const;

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
    picked: { style: "B", batch: "raw/B, the cast (model sheets, figures, busts, bystanders)", n: picked.length, saturated: { mean: r4(m), se: r4(se), floor: r4(m - 2 * se) }, chroma: r4(mean(picked.map((c) => c.chroma))), redOrange: r4(mean(picked.map(redOrange))) },
    accepted: {
      what: "the plates of the screens the owner accepted: B2's cleared plates (\"that's fine\", 2026-12-03) and the kept style's plates, played since, as painted and as shown; edge share in the figure band (rows 430 to 880 of 1080, cover-cropped)",
      plates: accepted,
      edgeBandMax: Math.max(...accepted.map((p) => p.edgeBand)),
    },
    discarded: [
      discarded("B-orange", "the cleared batch, set aside at \"maybe a bit less orange--for whatever reason all of your designs are primarily orange/black\" (2026-12-03)"),
      discarded("C", "the Dark Deco cel batch, set aside when the owner took C back: \"I love the vibrancy of B I just wish it weren't so busy\" (2026-12-03)"),
    ],
  };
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
  const { values } = parseArgs({ options: { runs: { type: "string" }, game: { type: "string" }, from: { type: "string", multiple: true }, out: { type: "string" }, workers: { type: "string", default: "2" } } });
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
