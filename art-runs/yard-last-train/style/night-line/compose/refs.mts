// Last-train's references and anchors for the kept style, `night-line`, in the art check's shape (`References`,
// tools/art/check/rules.ts), written to docs/yard/last-train/style/references.json, the file the game's manifest
// names. It measures with the art check's own functions (pixels.ts, batch.ts, record.ts) and generates nothing.
//
//   the references   the research's 49 references in seven families, as the harness recorded them from T1's measures
//                    (tools/art/check/references/last-train.json): every draft and judge of the style stage was read
//                    against these.
//   the style named  the owner's words for the look (LN221).
//   the picked style the kept style's cast (final/night-line: every figure in every pose); the vibrancy floor is its
//                    strong-colour share less two standard errors, as record.ts sets it. Its own kept composed
//                    screens' least strong colour, and its own kept scenes' least hues, as record.ts reads them.
//   accepted         none of last-train's yet. Carried until the owner accepts a screen of last-train's: the first
//                    game's accepted plates, composed screens and scenes (tools/art/check/references/
//                    four-dollars.json), as the second and third games carried them. The outline line is this
//                    style's own, read on its composed screens and their masks: the weakest figure there is the line.
//   discarded        the first game's two palettes, the owner's verdict on orange; and the two palettes this stage
//                    set aside, each measured here on its cast as every style is.
//
//   node art-runs/yard-last-train/style/night-line/compose/refs.mts [--out FILE] [--workers N] [--check]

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
const RESEARCH = join(REPO, "yard/tools/art/check/references/last-train.json");
const FIRST = join(REPO, "yard/tools/art/check/references/four-dollars.json");
const GAME = join(REPO, "docs/yard/last-train/style/references.json");
const RUN = join(REPO, "art-runs/yard-last-train");
const KEPT = join(RUN, "final/night-line");
const STYLE = join(RUN, "style/night-line");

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

/** Draft-codex named its pictures its own way, so the art check places none: its cut-out figures are read as figures. */
function mattesOf(dir: string, workers: number): Colour[] {
  const files = readdirSync(dir).filter((f) => f.endsWith(".png")).sort();
  return colours(files.map((f) => ({ path: join(dir, f), kind: "figure" as const })), workers, dir);
}

export function recordLastTrain(workers: number): References {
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
      style: "draft-2 (Under the Green Moon)",
      why: "set aside by the style stage (T6 r1, 2026-12-13), not by the owner: lime is the moon, the rim on every figure and the cars' trim, so one hue carries the light and the train (L58), and its places drawn in code read flat (three judges of three rank it second)",
      cast: castOf(join(RUN, "style/draft-2/final"), workers),
    },
    {
      style: "draft-codex (Malachite Grade)",
      why: "set aside by the style stage (T6 r1, 2026-12-13), not by the owner: muted where the owner asked for vibrancy (its fights hold half the kept style's chroma), a rust-brown engine, and its cast led by orange (three judges of three rank it third); measured here on its cut-out figures",
      cast: mattesOf(join(RUN, "style/draft-codex/mattes"), workers),
    },
  ].map((s) => ({ style: s.style, why: s.why, n: s.cast.length, redOrange: r4(mean(s.cast.map(redOrange))), top: dominant(meanBands(s.cast)) }));

  const outline = recordOutline(
    join(STYLE, "screens"),
    "the kept style's figures on its own composed screens (the style stage's round 1, art-runs/yard-last-train/style/night-line/screens, with their masks): each figure's edge on its ground, the weakest of them the line, until the owner accepts a composed screen of last-train's",
    workers,
  );
  const screens = recordStyleScreens(
    [join(STYLE, "screens")],
    "the kept style night-line's own composed screens: the style stage's sixteen, a fight in each act's place, the run, the home, the two steps beyond and the long train, at 1024x768 and 2560x1440 (art-runs/yard-last-train/style/night-line/screens), each measured whole by screen.py",
    workers,
    shown,
  );
  const scenes = recordStyleScenes(
    [join(STYLE, "scenes")],
    "the kept style night-line's own kept scenes: the road down, the Devil rides up and Act 3's opening, each shown whole with its line at 1024x768 and 2560x1440 (art-runs/yard-last-train/style/night-line/scenes), each measured whole by screen.py",
    workers,
    shown,
  );
  return {
    game: "last-train",
    method: method(),
    named: {
      style: "supernatural Western and industrial Gothic references (the engine, the furnace, the pit, the range, the weird west, the line, the table)",
      quote: "Art direction: Supernatural Western meets industrial Gothic. A fully rendered side-on locomotive tearing through the underworld. (the owner, 2026-12-13, LN221)",
    },
    covers: research.covers,
    summary: research.summary,
    picked: {
      style: "night-line",
      batch: "final/night-line, the cast: every figure in every pose (pnpm art:finals --game last-train), as the style stage's first round kept it",
      n: picked.length,
      saturated: { mean: r4(m), se: r4(se), floor: r4(m - 2 * se) },
      chroma: r4(mean(picked.map((c) => c.chroma))),
      redOrange: r4(mean(picked.map(redOrange))),
      screens,
      scenes,
    },
    accepted: {
      what: `the first game's, carried until the owner accepts a screen of last-train's: ${first.accepted.what}`,
      plates: first.accepted.plates,
      edgeBandMax: first.accepted.edgeBandMax,
      ...(first.accepted.screens === undefined ? {} : { screens: { ...first.accepted.screens, what: `the first game's, carried until the owner accepts a composed screen of last-train's: ${first.accepted.screens.what}` } }),
      outline,
      scenes: firstGameScenes(),
    },
    discarded: [...first.discarded.map((d) => ({ ...d, why: `the first game's: ${d.why}` })), ...aside],
  };
}

const { values } = parseArgs({ options: { out: { type: "string" }, workers: { type: "string", default: "2" }, check: { type: "boolean", default: false } } });
const refs = recordLastTrain(Number(values.workers));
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
