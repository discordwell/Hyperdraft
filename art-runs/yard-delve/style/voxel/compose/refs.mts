// delve's references and anchors for the kept style, `voxel`, in the art check's shape (`References`, tools/art/check/
// rules.ts), written to docs/yard/delve/style/references.json, the file the game's manifest names. It measures with the
// art check's own functions (pixels.ts measure and method, rules.ts spread, batch.ts readBatch) and generates nothing.
//
//   the references   the research's measures of the voxel and toy-block games the look is a kind of (research.md; T1's
//                    references/references.json, by this measure.py), one entry a picture. The founder and its
//                    spin-offs are left out (LN7), with Teardown (its path-traced block light is one work's), Terraria
//                    and Luanti (pixel textures, not a built look) and the night-dark sets (Hytale, Cloudpunk).
//   the style named  the owner's own words for it (LN48).
//   the picked style the kept style's cast (final/voxel: every figure in every pose); the vibrancy floor is its
//                    strong-colour share less two standard errors, as record.ts sets it.
//   accepted         none of delve's yet: what the game's file already carried stays (the first game's plates and
//                    composed screens, and the outline line of the figures the owner played against).
//   discarded        the first game's two discarded palettes, the owner's verdict on orange; delve has set none aside
//                    for its colour (the print was set aside for its kind of look, not its palette).
//
//   node art-runs/yard-delve/style/voxel/compose/refs.mts [--out FILE] [--kept DIR] [--workers N] [--check]

import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { GROUP, MEASURE_KIND, readBatch } from "../../../../../yard/tools/art/check/batch.ts";
import type { Band, Colour } from "../../../../../yard/tools/art/check/pixels.ts";
import { BANDS, measure, method } from "../../../../../yard/tools/art/check/pixels.ts";
import type { References } from "../../../../../yard/tools/art/check/rules.ts";
import { mean, redOrange, spread } from "../../../../../yard/tools/art/check/rules.ts";

const REPO = resolve(import.meta.dirname, "../../../../..");
const T1 = join(REPO, "docs/yard/delve/research/references/references.json");
const GAME = join(REPO, "docs/yard/delve/style/references.json");
const KEPT = join(REPO, "art-runs/yard-delve/final/voxel");
export const SETS = ["dragon-quest-builders-2", "cube-world", "trove", "lego-builders-journey", "veloren"] as const;

type T1Picture = { readonly source: { readonly kind: string; readonly title?: string; readonly appid?: number; readonly id?: number; readonly file?: string }; readonly colour?: Colour };
type T1Ref = { readonly id: string; readonly name: string; readonly cite: string; readonly pictures: readonly T1Picture[] };
type T1File = { readonly method: string; readonly refs: readonly T1Ref[] };

const r4 = (x: number): number => Math.round(x * 10000) / 10000;

export function recordDelve(workers: number, kept = KEPT): References {
  const t1 = JSON.parse(readFileSync(T1, "utf8")) as T1File;
  if (t1.method !== method()) throw new Error(`T1 measured with measure.py ${t1.method}, this one is ${method()}: measure the references again`);
  const sets = SETS.map((id) => {
    const r = t1.refs.find((x) => x.id === id);
    if (r === undefined) throw new Error(`${T1} holds no reference set ${id}`);
    return r;
  });
  const pics = sets.flatMap((r) => r.pictures.flatMap((p, i) => (p.colour === undefined ? [] : [{ set: r, p, i, colour: p.colour }])));
  const sources = pics.map(({ set, p, i }) =>
    p.source.kind === "commons"
      ? { file: `${set.id}/${i}`, title: `${set.name} (${set.cite})`, year: null, commons: p.source.title ?? "" }
      : { file: `${set.id}/${i}`, title: `${set.name}, store screenshot ${p.source.id} (${set.cite})`, year: null, commons: "", store: { appid: p.source.appid, id: p.source.id, file: p.source.file } },
  );
  const covers = pics.map(({ set, i, colour }) => ({ file: `${set.id}/${i}`, colour }));
  const cs = covers.map((c) => c.colour);
  const bands = Object.fromEntries(BANDS.map((b) => [b, spread(cs.map((c) => c.bands[b]))])) as Record<Band, ReturnType<typeof spread>>;

  const batch = readBatch(kept);
  const unread = batch.pictures.filter((p) => p.kind === "other").map((p) => p.file);
  if (unread.length > 0) throw new Error(`${kept}: the art check reads ${unread.length} picture(s) as "other", outside every reading: ${unread.join(", ")}`);
  const cast = batch.pictures.filter((p) => GROUP[p.kind] === "cast");
  const ms = measure(cast.map((p) => ({ path: p.path, kind: MEASURE_KIND[p.kind] })), workers);
  const picked = ms.flatMap((m) => ("error" in m || m.colour.pixels === 0 ? [] : [m.colour]));
  if (picked.length !== cast.length) throw new Error(`measured ${picked.length} of ${cast.length} cast pictures in ${kept}`);
  const sat = picked.map((c) => c.saturated);
  const m = mean(sat);
  const sd = Math.sqrt(sat.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, sat.length - 1));
  const se = sd / Math.sqrt(sat.length);

  // What the game's file carries already, unchanged: the busyness and screen anchors, the outline line, the palettes
  // set aside. No screen of delve's has been accepted by the owner yet.
  const game = JSON.parse(readFileSync(GAME, "utf8")) as References;
  return {
    game: "delve",
    method: method(),
    named: {
      style: `voxel and toy-block games (${sets.map((s) => s.name).join(", ")})`,
      quote: "Maybe we should have the characters look like the visual voxel style. (the owner, 2026-12-10, LN48)",
    },
    covers: {
      what: `${covers.length} pictures of ${sets.length} voxel and toy-block games, whole, as T1 measured them by this measure.py (docs/yard/delve/research/references/references.json); the founder and its spin-offs are left out; a store screenshot is named by its store, a Commons file by its title`,
      crop: [0, 1, 0, 1],
      sources,
      measures: covers,
    },
    summary: { n: covers.length, bands, redOrange: spread(cs.map(redOrange)), chroma: spread(cs.map((c) => c.chroma)), saturated: spread(cs.map((c) => c.saturated)) },
    picked: {
      style: "voxel",
      batch: "final/voxel, the cast: every built figure in every pose (pnpm art:build --game delve), as the style stage's fourth round kept it",
      n: picked.length,
      saturated: { mean: r4(m), se: r4(se), floor: r4(m - 2 * se) },
      chroma: r4(mean(picked.map((c) => c.chroma))),
      redOrange: r4(mean(picked.map(redOrange))),
    },
    accepted: game.accepted,
    discarded: game.discarded,
  } as References;
}

const { values } = parseArgs({ options: { out: { type: "string" }, kept: { type: "string" }, workers: { type: "string", default: "2" }, check: { type: "boolean", default: false } } });
const refs = recordDelve(Number(values.workers), values.kept === undefined ? KEPT : resolve(values.kept));
const out = values.out ?? GAME;
const text = `${JSON.stringify(refs, null, 1)}\n`;
const pct = (x: number): string => `${(x * 100).toFixed(1)}%`;
const line = `${refs.summary.n} references, red plus orange ${pct(refs.summary.redOrange.mean)}, chroma ${refs.summary.chroma.p10.toFixed(1)} to ${refs.summary.chroma.p90.toFixed(1)}; picked ${refs.picked!.style} (n ${refs.picked!.n}) chroma ${refs.picked!.chroma.toFixed(1)}, strong colour ${pct(refs.picked!.saturated.mean)}, floor ${pct(refs.picked!.saturated.floor)}; busyness anchor ${pct(refs.accepted!.edgeBandMax)}`;
if (values.check) {
  const same = readFileSync(out, "utf8") === text;
  console.log(`${out} ${same ? "is what this script writes" : "differs from what this script writes"}: ${line}`);
  process.exitCode = same ? 0 : 1;
} else {
  writeFileSync(out, text);
  console.log(`wrote ${out}: ${line}`);
}
