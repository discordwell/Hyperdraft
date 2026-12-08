// delve's references and anchors, in the shape of yard/tools/art/check/references/four-dollars.json, written to
// docs/yard/delve/style/references.json for the harness to record as references/delve.json (that folder is a check
// file). It follows tools/art/check/record.ts line for line where the two games agree, with the art check's own
// functions (pixels.ts measure and method, rules.ts spread and the rest, batch.ts readBatch); it generates nothing.
//
//   the references   direction B's pictures (research.md 4.2: Monument Valley, Okami HD, Hokusai, Hiroshige), one
//                    entry a picture, as T1 measured them whole by this measure.py (references/references.json). The
//                    pictures are not committed, as the first game's covers are not.
//   the picked style the kept style's cast (final/print: the two model sheets, the figures, the bystander); the
//                    vibrancy floor is its strong-colour share less two standard errors, as record.ts sets it
//   accepted screens none of delve's yet: the first game's accepted plates are carried as the busyness anchor, the
//                    owner's only verdict on busy (L57), until the owner accepts a delve screen
//   discarded        the first game's two discarded palettes, the owner's verdict on orange (L58); delve has none
//
//   node art-runs/yard-delve/style/synthesis/scripts/refs.mts [--out FILE] [--kept DIR] [--workers N]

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
const FOUR = join(REPO, "yard/tools/art/check/references/four-dollars.json");
const KEPT = join(REPO, "art-runs/yard-delve/final/print");
const DIRECTION = "B";

type T1Picture = { readonly source: { readonly kind: string; readonly title?: string; readonly appid?: number; readonly id?: number; readonly file?: string }; readonly colour: Colour };
type T1Ref = { readonly id: string; readonly name: string; readonly directions: readonly string[]; readonly cite: string; readonly pictures: readonly T1Picture[] };
type T1File = { readonly method: string; readonly refs: readonly T1Ref[] };

const r4 = (x: number) => Math.round(x * 10000) / 10000;

export function recordDelve(workers: number, kept = KEPT): References & { readonly covers: { readonly sources: readonly unknown[] } } {
  const t1 = JSON.parse(readFileSync(T1, "utf8")) as T1File;
  if (t1.method !== method()) throw new Error(`T1 measured with measure.py ${t1.method}, this one is ${method()}: measure the references again`);
  const sets = t1.refs.filter((r) => r.directions.includes(DIRECTION));
  const pics = sets.flatMap((r) => r.pictures.map((p, i) => ({ set: r, p, i })));
  const sources = pics.map(({ set, p, i }) =>
    p.source.kind === "commons"
      ? { file: `${set.id}/${i}`, title: `${set.name} (${set.cite})`, year: null, commons: p.source.title ?? "" }
      : { file: `${set.id}/${i}`, title: `${set.name}, store screenshot ${p.source.id} (${set.cite})`, year: null, commons: "", store: { appid: p.source.appid, id: p.source.id, file: p.source.file } },
  );
  const covers = pics.map(({ set, i, p }) => ({ file: `${set.id}/${i}`, colour: p.colour }));
  const cs = covers.map((c) => c.colour);
  const bands = Object.fromEntries(BANDS.map((b) => [b, spread(cs.map((c) => c.bands[b]))])) as Record<Band, ReturnType<typeof spread>>;

  const batch = readBatch(kept);
  // A picture whose name the check cannot read is left out of every reading without a word (draft-1's `wren.idle`):
  // the kept style holds none.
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

  const four = JSON.parse(readFileSync(FOUR, "utf8")) as References;
  return {
    game: "delve",
    method: method(),
    named: { style: `pictures of direction B, the print (${sets.map((s) => s.name).join(", ")})`, quote: "the myth told in prints (the maintainer, LN15); the owner has named no style for delve yet" },
    covers: {
      what: `direction B's ${covers.length} pictures (research.md 4.2), whole, as T1 measured them by this measure.py (docs/yard/delve/research/references/references.json); a store screenshot is named by its store, a print by its Commons title`,
      crop: [0, 1, 0, 1],
      sources,
      measures: covers,
    },
    summary: { n: covers.length, bands, redOrange: spread(cs.map(redOrange)), chroma: spread(cs.map((c) => c.chroma)), saturated: spread(cs.map((c) => c.saturated)) },
    picked: {
      style: "print",
      batch: "final/print, the cast (the two model sheets, the figures and the bystander): draft-1's kept pictures, with the two sheets, the five idles and the bystander pulled again calm in round 3",
      n: picked.length,
      saturated: { mean: r4(m), se: r4(se), floor: r4(m - 2 * se) },
      chroma: r4(mean(picked.map((c) => c.chroma))),
      redOrange: r4(mean(picked.map(redOrange))),
    },
    accepted: {
      ...four.accepted,
      what: `the first game's, carried until the owner accepts a screen of delve's: ${four.accepted.what}`,
    },
    discarded: four.discarded.map((d) => ({ ...d, why: `the first game's: ${d.why}` })),
  } as References & { readonly covers: { readonly sources: readonly unknown[] } };
}

const { values } = parseArgs({ options: { out: { type: "string" }, kept: { type: "string" }, workers: { type: "string", default: "2" } } });
const refs = recordDelve(Number(values.workers), values.kept === undefined ? KEPT : resolve(values.kept));
const out = values.out ?? join(REPO, "docs/yard/delve/style/references.json");
writeFileSync(out, `${JSON.stringify(refs, null, 1)}\n`);
const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
console.log(
  `wrote ${out}: ${refs.summary.n} references, red plus orange ${pct(refs.summary.redOrange.mean)}, chroma ${refs.summary.chroma.p10.toFixed(1)} to ${refs.summary.chroma.p90.toFixed(1)}; picked ${refs.picked.style} (n ${refs.picked.n}) chroma ${refs.picked.chroma.toFixed(1)}, strong colour ${pct(refs.picked.saturated.mean)}, floor ${pct(refs.picked.saturated.floor)}; busyness anchor ${pct(refs.accepted.edgeBandMax)}`,
);
