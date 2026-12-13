// Only Skating's references and anchors for the kept style, `hot-rose`, in the art check's shape (`References`,
// tools/art/check/rules.ts), written to docs/yard/only-skating/style/references.json, the file the game's manifest
// names. It measures with the art check's own functions (pixels.ts, batch.ts, record.ts) and generates nothing.
//
//   the references   the research's 52 references in six families, as the harness recorded them from T1's measures
//                    (tools/art/check/references/only-skating.json): every draft and judge of the style stage was
//                    read against these.
//   the style named  the owner's words for the look (LN271, read under LN272), which the kept style answers; the fan
//                    film's finish (LN267) is shown beside it at the stop.
//   the picked style the kept style's cast (final/hot-rose: every figure in every pose, as the art check reads the
//                    kept finals); the vibrancy floor is its strong-colour share less two standard errors,
//                    as record.ts sets it. Its own kept composed screens' least strong colour (screens 1 to 5, never
//                    the steps beyond or the candidate beside), and its own kept scenes' least hues.
//   accepted         none of this game's yet. Carried until the owner accepts a screen of this game's: the first
//                    game's accepted plates, composed screens and scenes (tools/art/check/references/
//                    four-dollars.json), as the earlier games carried them. The outline line is this style's own, read
//                    on its kept composed screens and their masks: the weakest figure there is the line.
//   discarded        the first game's two palettes, the owner's verdict on orange; and the two treatments this stage
//                    did not keep, each measured here on its cast as every style is.
//
//   node art-runs/yard-only-skating/style/hot-rose/compose/refs.mts [--out FILE] [--workers N] [--check]

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { GROUP, MEASURE_KIND, readBatch } from "../../../../../yard/tools/art/check/batch.ts";
import type { Colour } from "../../../../../yard/tools/art/check/pixels.ts";
import { measure, method } from "../../../../../yard/tools/art/check/pixels.ts";
import type { References } from "../../../../../yard/tools/art/check/rules.ts";
import { dominant, mean, meanBands, redOrange } from "../../../../../yard/tools/art/check/rules.ts";
import { firstGameScenes, recordOutline, recordStyleScenes, recordStyleScreens } from "../../../../../yard/tools/art/check/record.ts";

const REPO = resolve(import.meta.dirname, "../../../../..");
const RESEARCH = join(REPO, "yard/tools/art/check/references/only-skating.json");
const FIRST = join(REPO, "yard/tools/art/check/references/four-dollars.json");
const GAME = join(REPO, "docs/yard/only-skating/style/references.json");
const RUN = join(REPO, "art-runs/yard-only-skating");
const KEPT = join(RUN, "final/hot-rose");
const STYLE = join(RUN, "style/hot-rose");

const r4 = (x: number): number => Math.round(x * 10000) / 10000;
const shown = (f: string): string => (f.startsWith(REPO) ? f.slice(REPO.length + 1) : f);

function colours(files: readonly { readonly path: string; readonly kind: "figure" | "sheet" }[], workers: number, what: string): Colour[] {
  const ms = measure(files, workers);
  const cs = ms.flatMap((m) => ("error" in m || m.colour.pixels === 0 ? [] : [m.colour]));
  if (cs.length !== files.length || cs.length === 0) throw new Error(`measured ${cs.length} of ${files.length} cast pictures of ${what}`);
  return cs;
}

/** A batch's cast, measured: every picture the art check files as cast. A name it cannot place stops the script. */
function castOf(dir: string, workers: number): Colour[] {
  const batch = readBatch(dir);
  const unread = batch.pictures.filter((p) => p.kind === "other").map((p) => p.file);
  if (unread.length > 0) throw new Error(`${dir}: the art check reads ${unread.length} picture(s) as "other", outside every reading: ${unread.join(", ")}`);
  const cast = batch.pictures.filter((p) => GROUP[p.kind] === "cast");
  return colours(cast.map((p) => ({ path: p.path, kind: MEASURE_KIND[p.kind] as "figure" | "sheet" })), workers, dir);
}

/** The third draft named its pictures its own way, so the art check places none: its cut-out figures are read as figures. */
function mattesOf(dir: string, workers: number): Colour[] {
  const files = readdirSync(dir).filter((f) => f.endsWith(".png")).sort();
  return colours(files.map((f) => ({ path: join(dir, f), kind: "figure" as const })), workers, dir);
}

/** The kept style's own screens: screens 1 to 5 at both sizes, as screens.json lists them. */
function keptScreens(): string[] {
  const listed = JSON.parse(readFileSync(join(STYLE, "screens/screens.json"), "utf8")) as { readonly kept: readonly string[] };
  if (listed.kept.length === 0) throw new Error("screens.json lists no kept screen: run compose/screens.py");
  return listed.kept.map((f) => join(STYLE, "screens", f));
}

export function recordOnlySkating(workers: number): References {
  const research = JSON.parse(readFileSync(RESEARCH, "utf8")) as References;
  if (research.method !== method()) throw new Error(`the research measured with measure.py ${research.method}, this one is ${method()}: measure the references again`);
  const first = JSON.parse(readFileSync(FIRST, "utf8")) as References;
  if (first.accepted === null) throw new Error(`${FIRST} holds no accepted block to carry`);

  const picked = castOf(KEPT, workers);
  const sat = picked.map((c) => c.saturated);
  const m = mean(sat);
  const sd = Math.sqrt(sat.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, sat.length - 1));
  const se = sd / Math.sqrt(sat.length);

  const aside = [
    {
      style: "draft-1 (Arc Haze)",
      why: "not kept by the style stage (T6 r1, 2026-12-13), and not yet by the owner: it is the fan film's finish as a painted candidate, shown beside the kept style at the stop (LN267, LN271). One blue leads every one of its screens (1.0 to 1.6 hues held), and its cast is muted (three judges of three rank it second)",
      cast: castOf(join(RUN, "style/draft-1/final"), workers),
    },
    {
      style: "draft-codex (Counterlight)",
      why: "set aside by the style stage (T6 r1, 2026-12-13), not by the owner: grey where the owner asked for vibrancy (3% to 5% of a fight in strong colour), its cast led by orange, its controls plain panels, and its brute read as another work's green giant (three judges of three rank it third); measured here on its cut-out figures",
      cast: mattesOf(join(RUN, "style/draft-codex/matte"), workers),
    },
  ].map((s) => ({ style: s.style, why: s.why, n: s.cast.length, redOrange: r4(mean(s.cast.map(redOrange))), top: dominant(meanBands(s.cast)) }));

  const outline = recordOutline(
    join(STYLE, "screens"),
    "the kept style's figures on its own kept composed screens (the style stage's round 1, art-runs/yard-only-skating/style/hot-rose/screens, screens 1, 2, 3 and 5 with their masks): each figure's edge on its ground, the weakest of them the line, until the owner accepts a composed screen of this game's",
    workers,
  );
  const screens = recordStyleScreens(
    keptScreens(),
    "the kept style hot-rose's own kept composed screens: a fight in each act's place, the run and the home, at 1024x768 and 2560x1440 (art-runs/yard-only-skating/style/hot-rose/screens, screens 1 to 5; the steps beyond and the candidate beside are not the style's), each measured whole by screen.py",
    workers,
    shown,
  );
  const scenes = recordStyleScenes(
    [join(STYLE, "scenes")],
    "the kept style hot-rose's own kept scenes: the intro's first picture and Act 1's midpoint, each shown whole with its line at 1024x768 and 2560x1440 (art-runs/yard-only-skating/style/hot-rose/scenes), each measured whole by screen.py",
    workers,
    shown,
  );
  return {
    game: "only-skating",
    method: method(),
    named: {
      style: "the punk-gothic science-fiction illustration and skate-zine ink of 1980s Britain, read against the research's references (the finish, the eighties, the cathedral, the bowl, the skate game, the table)",
      quote: "You can do the style that they had in the '80s, as opposed to the more modern style. (the owner, 2026-12-13, LN271; read under LN272: no Games Workshop picture or design is copied. The fan film's finish, LN267, is shown beside it)",
    },
    covers: research.covers,
    summary: research.summary,
    picked: {
      style: "hot-rose",
      batch: "final/hot-rose, the cast: every figure in every pose (pnpm art:finals --game only-skating), as the style stage's first round kept it",
      n: picked.length,
      saturated: { mean: r4(m), se: r4(se), floor: r4(m - 2 * se) },
      chroma: r4(mean(picked.map((c) => c.chroma))),
      redOrange: r4(mean(picked.map(redOrange))),
      screens,
      scenes,
    },
    accepted: {
      what: `the first game's, carried until the owner accepts a screen of this game's: ${first.accepted.what}`,
      plates: first.accepted.plates,
      edgeBandMax: first.accepted.edgeBandMax,
      ...(first.accepted.screens === undefined ? {} : { screens: { ...first.accepted.screens, what: `the first game's, carried until the owner accepts a composed screen of this game's: ${first.accepted.screens.what}` } }),
      outline,
      scenes: firstGameScenes(),
    },
    discarded: [...first.discarded.map((d) => ({ ...d, why: `the first game's: ${d.why}` })), ...aside],
  };
}

const { values } = parseArgs({ options: { out: { type: "string" }, workers: { type: "string", default: "2" }, check: { type: "boolean", default: false } } });
const refs = recordOnlySkating(Number(values.workers));
const out = values.out ?? GAME;
const text = `${JSON.stringify(refs, null, 1)}\n`;
const pct = (x: number): string => `${(x * 100).toFixed(1)}%`;
const line = `${refs.summary.n} references, red plus orange ${pct(refs.summary.redOrange.mean)}, chroma ${refs.summary.chroma.p10.toFixed(1)} to ${refs.summary.chroma.p90.toFixed(1)}; picked ${refs.picked!.style} (n ${refs.picked!.n}) chroma ${refs.picked!.chroma.toFixed(1)}, strong colour ${pct(refs.picked!.saturated.mean)}, floor ${pct(refs.picked!.saturated.floor)}; its screens' strong colour at least ${pct(refs.picked!.screens!.strong)}; its scenes' hues at least ${refs.picked!.scenes!.hues.toFixed(2)}; busyness anchor ${pct(refs.accepted!.edgeBandMax)}; outline: median at least ${refs.accepted!.outline!.median}, at most ${pct(refs.accepted!.outline!.under)} of an edge under ${refs.accepted!.outline!.dE}`;
if (values.check) {
  const same = existsSync(out) && readFileSync(out, "utf8") === text;
  console.log(`${shown(out)} ${same ? "is what this script writes" : "differs from what this script writes"}: ${line}`);
  process.exitCode = same ? 0 : 1;
} else {
  writeFileSync(out, text);
  console.log(`wrote ${shown(out)}: ${line}`);
}
