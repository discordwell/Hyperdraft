// beast's references and anchors for the kept style, `gloss`, in the art check's shape (`References`, tools/art/check/
// rules.ts), written to docs/yard/beast/style/references.json, the file the game's manifest names. It measures with the
// art check's own functions (pixels.ts measure and method, batch.ts readBatch) and generates nothing.
//
//   the references   the research's 41 references in five families, as the harness recorded them from T1's measures
//                    (tools/art/check/references/beast.json): every draft and judge of the style stage was read
//                    against these, and the owner named no look, so none is left out.
//   the style named  the owner's words for the tone (LN11); the owner named no look.
//   the picked style the kept style's cast (final/gloss: every figure in every pose); the
//                    vibrancy floor is its strong-colour share less two standard errors, as record.ts sets it.
//   accepted         none of beast's yet. Carried until the owner accepts a screen of beast's: the first game's
//                    accepted plates and composed screens (tools/art/check/references/four-dollars.json). The outline
//                    line is beast's own, read by record.ts's recordOutline on the kept style's composed screens and
//                    their masks (style/gloss/screens): the weakest figure there is the line.
//   discarded        the first game's two palettes, the owner's verdict on orange; the two palettes this stage set
//                    aside in its first round, as that round measured them (their pictures are in the repository's
//                    history, no longer on disk); and the one it set aside in its second round, measured here on
//                    its cast as every style is. The second round's two painted drafts are the kept palette itself.
//
//   node art-runs/yard-beast/style/gloss/compose/refs.mts [--out FILE] [--workers N] [--check]

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { GROUP, MEASURE_KIND, readBatch } from "../../../../../yard/tools/art/check/batch.ts";
import type { Colour } from "../../../../../yard/tools/art/check/pixels.ts";
import { measure, method } from "../../../../../yard/tools/art/check/pixels.ts";
import type { References } from "../../../../../yard/tools/art/check/rules.ts";
import { dominant, mean, meanBands, redOrange } from "../../../../../yard/tools/art/check/rules.ts";
import { recordOutline } from "../../../../../yard/tools/art/check/record.ts";

const REPO = resolve(import.meta.dirname, "../../../../..");
const RESEARCH = join(REPO, "yard/tools/art/check/references/beast.json");
const FIRST = join(REPO, "yard/tools/art/check/references/four-dollars.json");
const GAME = join(REPO, "docs/yard/beast/style/references.json");
const RUN = join(REPO, "art-runs/yard-beast");
const KEPT = join(RUN, "final/gloss");

/** The palettes this stage set aside in its first round, as that round's run of this script measured them. */
const ROUND_1 = [
  { style: "draft-1 (Tiled)", why: "set aside by the style stage (T6 r1, 2026-12-10), not by the owner: one family of hue, cyan cloth on cyan tile, the hero the colour of his wall (two judges of three)", n: 15, redOrange: 0.0017, top: "cyan" },
  { style: "draft-codex (Cold Porcelain)", why: "set aside by the style stage (T6 r1, 2026-12-10), not by the owner: one hue for cast and ground, 77% of the cast in two neighbouring blues (three judges of three)", n: 36, redOrange: 0, top: "blue" },
] as const;

/** The palettes this stage set aside in its second round, each a draft's finals, measured here. */
const SET_ASIDE = [
  { style: "draft-codex r2 (Night Wash)", dir: "style/draft-codex/final", why: "set aside by the style stage (T6 r2, 2026-12-10), not by the owner: a strong cast on near-neutral rooms, so its composed screens hold a third of the kept style's colour, and built figures with no face for the fear the owner asked for (three judges of three)" },
] as const;

const r4 = (x: number): number => Math.round(x * 10000) / 10000;

function castOf(dir: string, workers: number): Colour[] {
  const batch = readBatch(dir);
  const unread = batch.pictures.filter((p) => p.kind === "other").map((p) => p.file);
  if (unread.length > 0) throw new Error(`${dir}: the art check reads ${unread.length} picture(s) as "other", outside every reading: ${unread.join(", ")}`);
  const cast = batch.pictures.filter((p) => GROUP[p.kind] === "cast");
  const ms = measure(cast.map((p) => ({ path: p.path, kind: MEASURE_KIND[p.kind] })), workers);
  const cs = ms.flatMap((m) => ("error" in m || m.colour.pixels === 0 ? [] : [m.colour]));
  if (cs.length !== cast.length || cs.length === 0) throw new Error(`measured ${cs.length} of ${cast.length} cast pictures in ${dir}`);
  return cs;
}

export function recordBeast(workers: number): References {
  const research = JSON.parse(readFileSync(RESEARCH, "utf8")) as References;
  if (research.method !== method()) throw new Error(`the research measured with measure.py ${research.method}, this one is ${method()}: measure the references again`);
  const first = JSON.parse(readFileSync(FIRST, "utf8")) as References;
  if (first.accepted === null) throw new Error(`${FIRST} holds no accepted block to carry`);

  const picked = castOf(KEPT, workers);
  const sat = picked.map((c) => c.saturated);
  const m = mean(sat);
  const sd = Math.sqrt(sat.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, sat.length - 1));
  const se = sd / Math.sqrt(sat.length);

  const aside = SET_ASIDE.map((s) => {
    const c = castOf(join(RUN, s.dir), workers);
    return { style: s.style, why: s.why, n: c.length, redOrange: r4(mean(c.map(redOrange))), top: dominant(meanBands(c)) };
  });
  const outline = recordOutline(
    join(RUN, "style/gloss/screens"),
    "the kept style's figures on its own composed screens (the style stage's second round, art-runs/yard-beast/style/gloss/screens, with their masks): each figure's edge on its ground, the weakest of them the line, until the owner accepts a composed screen of beast's",
    workers,
  );
  return {
    game: "beast",
    method: method(),
    named: {
      style: "references of a comedy set in a horror place (facility, game-show set, mascot, cage and table)",
      quote: "It's like comedy meets horror so play with the sort of tonal dissonance of it. (the owner, 2026-12-10, LN11; the owner named no look, so every reference the research measured is kept)",
    },
    covers: research.covers,
    summary: research.summary,
    picked: {
      style: "gloss",
      batch: "final/gloss, the cast: every figure in every pose (pnpm art:finals --game beast gloss), as the style stage's second round kept it",
      n: picked.length,
      saturated: { mean: r4(m), se: r4(se), floor: r4(m - 2 * se) },
      chroma: r4(mean(picked.map((c) => c.chroma))),
      redOrange: r4(mean(picked.map(redOrange))),
    },
    accepted: {
      what: `the first game's, carried until the owner accepts a screen of beast's: ${first.accepted.what}`,
      plates: first.accepted.plates,
      edgeBandMax: first.accepted.edgeBandMax,
      ...(first.accepted.screens === undefined ? {} : { screens: { ...first.accepted.screens, what: `the first game's, carried until the owner accepts a composed screen of beast's: ${first.accepted.screens.what}` } }),
      outline,
    },
    discarded: [...first.discarded.map((d) => ({ ...d, why: `the first game's: ${d.why}` })), ...ROUND_1, ...aside],
  };
}

const { values } = parseArgs({ options: { out: { type: "string" }, workers: { type: "string", default: "2" }, check: { type: "boolean", default: false } } });
const refs = recordBeast(Number(values.workers));
const out = values.out ?? GAME;
const text = `${JSON.stringify(refs, null, 1)}\n`;
const pct = (x: number): string => `${(x * 100).toFixed(1)}%`;
const line = `${refs.summary.n} references, red plus orange ${pct(refs.summary.redOrange.mean)}, chroma ${refs.summary.chroma.p10.toFixed(1)} to ${refs.summary.chroma.p90.toFixed(1)}; picked ${refs.picked!.style} (n ${refs.picked!.n}) chroma ${refs.picked!.chroma.toFixed(1)}, strong colour ${pct(refs.picked!.saturated.mean)}, floor ${pct(refs.picked!.saturated.floor)}; busyness anchor ${pct(refs.accepted!.edgeBandMax)}; outline: median at least ${refs.accepted!.outline!.median}, at most ${pct(refs.accepted!.outline!.under)} of an edge under ${refs.accepted!.outline!.dE}`;
if (values.check) {
  const same = existsSync(out) && readFileSync(out, "utf8") === text;
  console.log(`${out.startsWith(REPO) ? out.slice(REPO.length + 1) : out} ${same ? "is what this script writes" : "differs from what this script writes"}: ${line}`);
  process.exitCode = same ? 0 : 1;
} else {
  writeFileSync(out, text);
  console.log(`wrote ${out.startsWith(REPO) ? out.slice(REPO.length + 1) : out}: ${line}`);
}
