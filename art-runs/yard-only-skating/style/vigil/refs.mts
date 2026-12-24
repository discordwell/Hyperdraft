// Only Skating's references and anchors for the kept style, `vigil`, in the art check's shape (`References`,
// tools/art/check/rules.ts), written to docs/yard/only-skating/style/references.json, the file the game's manifest
// names. It measures with the art check's own functions (pixels.ts, batch.ts, record.ts) and draws nothing.
//
//   the references   the research's 52 references in six families, as the harness recorded them from T1's measures
//                    (tools/art/check/references/only-skating.json): every draft and judge of the style stage was
//                    read against these.
//   the style named  the owner's words for the look this round (LN518, LN519), on the finish he asked for at the start
//                    (LN267).
//   the picked style the kept style's cast (final/vigil: every figure in every pose, as the art check reads the kept
//                    finals); the vibrancy floor is its strong-colour share less two standard errors, as record.ts
//                    sets it. Its own kept composed screens' least strong colour (screens 1 to 5, 9 and 10, never the step
//                    beyond), and its own kept scenes' least hues.
//   accepted         none of this game's yet. Carried until the owner accepts a screen of this game's: the first
//                    game's accepted plates, composed screens and scenes (tools/art/check/references/
//                    four-dollars.json), as the earlier games carried them. The outline line is this style's own, read
//                    on its kept composed screens and their masks: the weakest figure there is the line.
//   discarded        the first game's two palettes, the owner's verdict on orange; the two treatments round 1 did not
//                    keep, as round 1 measured them; the style round 1 kept, which the owner retired (LN518); and the
//                    two treatments this round did not keep, each measured here on its cast as every style is.
//
//   node art-runs/yard-only-skating/style/vigil/refs.mts [--out FILE] [--workers N] [--check]

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { GROUP, MEASURE_KIND, readBatch } from "../../../../yard/tools/art/check/batch.ts";
import type { Colour } from "../../../../yard/tools/art/check/pixels.ts";
import { PICTURE_CODE, isCurrent, measure, method } from "../../../../yard/tools/art/check/pixels.ts";
import type { References } from "../../../../yard/tools/art/check/rules.ts";
import { dominant, mean, meanBands, redOrange } from "../../../../yard/tools/art/check/rules.ts";
import { firstGameScenes, recordOutline, recordStyleScenes, recordStyleScreens } from "../../../../yard/tools/art/check/record.ts";

const REPO = resolve(import.meta.dirname, "../../../..");
const RESEARCH = join(REPO, "yard/tools/art/check/references/only-skating.json");
const FIRST = join(REPO, "yard/tools/art/check/references/four-dollars.json");
const GAME = join(REPO, "docs/yard/only-skating/style/references.json");
const RUN = join(REPO, "art-runs/yard-only-skating");
const KEPT = join(RUN, "final/vigil");
const STYLE = join(RUN, "style/vigil");

const r4 = (x: number): number => Math.round(x * 10000) / 10000;
const shown = (f: string): string => (f.startsWith(REPO) ? f.slice(REPO.length + 1) : f);

/** A batch's cast, measured: every picture the art check files as cast. A name it cannot place stops the script. */
function castOf(dir: string, workers: number): Colour[] {
  const batch = readBatch(dir);
  const unread = batch.pictures.filter((p) => p.kind === "other").map((p) => p.file);
  if (unread.length > 0) throw new Error(`${dir}: the art check reads ${unread.length} picture(s) as "other", outside every reading: ${unread.join(", ")}`);
  const cast = batch.pictures.filter((p) => GROUP[p.kind] === "cast");
  const ms = measure(cast.map((p) => ({ path: p.path, kind: MEASURE_KIND[p.kind] as "figure" | "sheet" })), workers);
  const cs = ms.flatMap((m) => ("error" in m || m.colour.pixels === 0 ? [] : [m.colour]));
  if (cs.length !== cast.length || cs.length === 0) throw new Error(`measured ${cs.length} of ${cast.length} cast pictures of ${dir}`);
  return cs;
}

/** The kept style's own screens: screens 1 to 5, 9 and 10 at both sizes, as screens.json lists them. */
function keptScreens(): string[] {
  const listed = JSON.parse(readFileSync(join(STYLE, "screens/screens.json"), "utf8")) as { readonly kept: readonly string[] };
  if (listed.kept.length === 0) throw new Error("screens.json lists no kept screen: run keep.py");
  return listed.kept.map((f) => join(STYLE, "screens", f));
}

export function recordOnlySkating(workers: number, before: References | null): References {
  const research = JSON.parse(readFileSync(RESEARCH, "utf8")) as References;
  // The research's method is kept as recorded while the measure's code is what it was (pixels.ts `isCurrent`).
  if (!isCurrent(research.method, PICTURE_CODE)) throw new Error(`the research measured with measure.py ${research.method}, this one is ${method()}: measure the references again`);
  const first = JSON.parse(readFileSync(FIRST, "utf8")) as References;
  if (first.accepted === null) throw new Error(`${FIRST} holds no accepted block to carry`);

  const picked = castOf(KEPT, workers);
  const sat = picked.map((c) => c.saturated);
  const m = mean(sat);
  const sd = Math.sqrt(sat.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, sat.length - 1));
  const se = sd / Math.sqrt(sat.length);

  // Round 1's two, as round 1 measured them: their pictures are that round's and are not measured again.
  const round1 = (before?.discarded ?? []).filter((d) => d.style === "draft-1 (Arc Haze)" || d.style === "draft-codex (Counterlight)").map((d) => ({ ...d, why: d.why.startsWith("round 1: ") ? d.why : `round 1: ${d.why}` }));
  const aside = [
    {
      style: "hot-rose",
      why: "the style round 1 kept, the 1980s ink on pale paper with one hot rose, retired by the owner on 2026-12-19: \"Tell it to make the graphics grimdark\" (LN518: dark, heavy and menacing, and no longer the bright 1980s ink); measured on its kept cast (final/hot-rose)",
      dir: join(RUN, "final/hot-rose"),
    },
    {
      style: "draft-1 r3 (Iron Haze)",
      why: "not kept by the style stage (T6 r3, 2026-12-19), not by the owner: the darkest of the three and the nearest to the fan film's finish, but one azure haze leads every screen and is also four parties' cloth and plate (L58 by eye), and its finish is made on a canvas after the draw, which the game's stage cannot do (the judges rank it second, second and third); its grade, its Levy, its dark-metal Attendants, its kicktail plate and its card framing are grafted into the kept style",
      dir: join(RUN, "style/draft-1/r3"),
    },
    {
      style: "draft-codex r3 (Bell Brass)",
      why: "set aside by the style stage (T6 r3, 2026-12-19), not by the owner: toys on a painted stage where the owner asked for dark, heavy and menacing (LN518), the least strong colour of the three in its fights, its brass lead sharing the screen with five dyes (the judges rank it third, third and second); its fights staged on levels, its map of the city, its icon chips and its thrown hit poses are grafted into the kept style",
      dir: join(RUN, "style/draft-codex/r3/figures"),
    },
  ].map((s) => {
    // The two treatments' renders are not committed (LN526 (4)): where a checkout does not hold them, the reading this
    // file already records stands.
    const carried = (before?.discarded ?? []).find((d) => d.style === s.style);
    if (!existsSync(s.dir) && carried !== undefined) return { ...carried, why: s.why };
    const cast = castOf(s.dir, workers);
    return { style: s.style, why: s.why, n: cast.length, redOrange: r4(mean(cast.map(redOrange))), top: dominant(meanBands(cast)) };
  });

  const outline = recordOutline(
    join(STYLE, "screens"),
    "the kept style's figures on its own kept composed screens (the style stage's rounds 3 to 5, art-runs/yard-only-skating/style/vigil/screens, screens 1 to 5, 9 and 10 with their masks): each figure's edge on its ground, the weakest of them the line, until the owner accepts a composed screen of this game's",
    workers,
  );
  const screens = recordStyleScreens(
    keptScreens(),
    "the kept style vigil's own kept composed screens: a fight in each of the four acts' places, the run, the home and the gods' offer at Act 4's Rest, at 1024x768 and 2560x1440 (art-runs/yard-only-skating/style/vigil/screens, screens 1 to 5, 9 and 10; the step beyond, screens 6 to 8 and 11, is not the style's), each measured whole by screen.py",
    workers,
    shown,
  );
  const scenes = recordStyleScenes(
    [join(STYLE, "scenes")],
    "the kept style vigil's own kept scenes: the intro's first picture and the wagon in the gate, each shown whole with its line at 1024x768 and 2560x1440 (art-runs/yard-only-skating/style/vigil/scenes), each measured whole by screen.py",
    workers,
    shown,
  );
  return {
    game: "only-skating",
    method: research.method,
    named: {
      style: "grimdark: the grim dark far future, dark, heavy, worn and menacing, with the weight, grit and cinematic light of the fan film's finish, drawn in code in the game's own designs and read against the research's references (the finish, the eighties, the cathedral, the bowl, the skate game, the table)",
      quote: "Tell it to make the graphics grimdark (the owner, 2026-12-19, LN518); pass on that it should be evoke 40k more directly (LN519, read under the session's limit: nothing of that setting's names, insignia or designs is copied); I want the style to be absolutely perfect, like that one fan film (LN267)",
    },
    covers: research.covers,
    summary: research.summary,
    picked: {
      style: "vigil",
      batch: "final/vigil, the cast: every figure in every pose, rendered from the look's code (yard/games/only-skating/client/skin, render/render.ts) and kept by art-runs/yard-only-skating/style/vigil/keep.py, as the style stage's third round kept it",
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
    discarded: [...first.discarded.map((d) => ({ ...d, why: `the first game's: ${d.why}` })), ...round1, ...aside],
  };
}

const { values } = parseArgs({ options: { out: { type: "string" }, workers: { type: "string", default: "2" }, check: { type: "boolean", default: false } } });
const out = values.out ?? GAME;
const before = existsSync(GAME) ? (JSON.parse(readFileSync(GAME, "utf8")) as References) : null;
const refs = recordOnlySkating(Number(values.workers), before);
const text = `${JSON.stringify(refs, null, 1)}\n`;
const pct = (x: number): string => `${(x * 100).toFixed(1)}%`;
const line = `${refs.summary.n} references, red plus orange ${pct(refs.summary.redOrange.mean)}, chroma ${refs.summary.chroma.p10.toFixed(1)} to ${refs.summary.chroma.p90.toFixed(1)}; picked ${refs.picked!.style} (n ${refs.picked!.n}) chroma ${refs.picked!.chroma.toFixed(1)}, strong colour ${pct(refs.picked!.saturated.mean)}, floor ${pct(refs.picked!.saturated.floor)}, red plus orange ${pct(refs.picked!.redOrange)}; its screens' strong colour at least ${pct(refs.picked!.screens!.strong)}; its scenes' hues at least ${refs.picked!.scenes!.hues.toFixed(2)}; busyness anchor ${pct(refs.accepted!.edgeBandMax)}; outline: median at least ${refs.accepted!.outline!.median}, at most ${pct(refs.accepted!.outline!.under)} of an edge under ${refs.accepted!.outline!.dE}`;
if (values.check) {
  const same = existsSync(out) && readFileSync(out, "utf8") === text;
  console.log(`${shown(out)} ${same ? "is what this script writes" : "differs from what this script writes"}: ${line}`);
  process.exitCode = same ? 0 : 1;
} else {
  writeFileSync(out, text);
  console.log(`wrote ${shown(out)}: ${line}`);
}
