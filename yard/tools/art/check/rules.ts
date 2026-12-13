// The art check's rules (DESIGN 7.3). Each takes measures and data and returns a reading; none reads a file or a
// picture. measure.py measures, batch.ts and game.ts say what there is, and check.ts puts them together.

import type { Band, Colour, Likeness } from "./pixels.ts";
import { BANDS } from "./pixels.ts";
import type { BatchManifest } from "./batch.ts";
import type { Wanted } from "./game.ts";

// ---- the references and anchors a game records ------------------------------------------------------------------

export type Spread = { readonly mean: number; readonly p10: number; readonly median: number; readonly p90: number };

/**
 * Where one reference picture comes from, by name and never by address (the repository is public): a Wikimedia Commons
 * file by its title, a store's screenshot by the app's id, its place in the store's list when it was read and the
 * picture's own file name, or a picture on a reference's own page by the reference's name. `ref` names the reference a
 * picture belongs to, where one reference holds several pictures.
 */
export type Source = { readonly file: string; readonly ref?: string; readonly title?: string; readonly year?: number } & (
  | { readonly commons: string }
  | { readonly store: { readonly appid: number; readonly id: number } }
  | { readonly page: string }
);

/**
 * `references/<game>.json`: written by `record.ts`, never by hand. A game's research measures its references before
 * any style is picked; the parts only the style stage and the owner can give (the style named, the picked style's
 * floor, the screens the owner accepted, the palettes set aside) stay empty until then, and each check that needs one
 * reads undecided and says why.
 */
export type References = {
  readonly game: string;
  /** measure.py's hash when these were measured (pixels.ts `method`); a reading on another method says so. */
  readonly method: string;
  /** The style the owner named, in the owner's words; null until a style is named. */
  readonly named: { readonly style: string; readonly quote: string } | null;
  /** The real pictures: a source list and their measures. The images are not committed. */
  readonly covers: {
    readonly what: string;
    /** The part of each picture measured (rows from, to, columns from, to), or null for the whole picture. */
    readonly crop: readonly [number, number, number, number] | null;
    readonly sources: readonly Source[];
    readonly measures: readonly { readonly file: string; readonly colour: Colour }[];
  };
  readonly summary: {
    readonly n: number;
    readonly bands: Readonly<Record<Band, Spread>>;
    readonly redOrange: Spread;
    readonly chroma: Spread;
    readonly saturated: Spread;
    /** The near-black share, where it was measured: printed beside the hue band, deciding nothing. */
    readonly black?: Spread;
  };
  /**
   * The picked style's measure on its own cast (the vibrancy floor, L57): "I love the vibrancy of B". Null until a style
   * is picked. `screens`: the style's own floor of strong colour on a composed screen, the least share of its kept
   * screens (record.ts `--style-screens`).
   */
  readonly picked: { readonly style: string; readonly batch: string; readonly n: number; readonly saturated: { readonly mean: number; readonly se: number; readonly floor: number }; readonly chroma: number; readonly redOrange: number; readonly screens?: StyleScreens; readonly scenes?: StyleScenes } | null;
  /**
   * The screens the owner accepted, as the busyness anchor (L57): each plate's edge share in the figure band; the
   * composed screens themselves, measured whole (`screens`); and the outline line of figures on composed screens
   * (`outline`). Null until the owner accepts one.
   */
  readonly accepted: {
    readonly what: string;
    readonly plates: readonly { readonly batch: string; readonly file: string; readonly edgeBand: number }[];
    readonly edgeBandMax: number;
    readonly screens?: ScreenAnchors;
    readonly outline?: OutlineLine;
    /**
     * The scenes the owner accepted (ask T6-scene-line: a painted picture shown whole, an intro's picture or an act's
     * close), measured whole as composed screens are (record.ts `--scenes`): a scene's own busy line, its figure band at
     * each width a game ships. A scene is busier than a fight by nature (the third game's Act 1 close reads about twice
     * a fight's band), so it is held to scenes, never to the fights' line and never hidden from every line.
     */
    readonly scenes?: ScreenAnchors;
  } | null;
  /** The palettes the owner discarded, measured on their cast as every style is (L58); none before a style is shown. */
  readonly discarded: readonly { readonly style: string; readonly why: string; readonly n: number; readonly redOrange: number; readonly top: Band }[];
};

/**
 * The composed screens the owner accepted, measured whole by screen.py (record.ts `--screens`), as the anchors a
 * composed screen is held to (T6-screens, T6-widths): the hues each holds, and its figure band's edge share read at
 * each width a game ships, since the measure's cover crop scales a narrower screen up and an upscale fattens edges.
 */
export type ScreenAnchors = {
  readonly what: string;
  /** screen.py and measure.py's hash when these were measured (pixels.ts `screenMethod`). */
  readonly method: string;
  /** The widths read, as screen.py reads a screen's width (the cover crop's scale as a 16:9 width). */
  readonly widths: readonly number[];
  readonly files: readonly { readonly file: string; readonly sha256: string; readonly size: readonly [number, number]; readonly hues: number; readonly edgeBand: Readonly<Record<string, number>> }[];
  /** The least hues an accepted screen holds: a composed screen holds at least as many. */
  readonly hues: number;
  /** The busiest accepted screen's figure band at each width: a composed screen read at that width is at most it. */
  readonly edgeBandAt: Readonly<Record<string, number>>;
};

/**
 * The picked style's floor of strong colour on a composed screen (ask T6-screens-strong): each of the style's own kept
 * composed screens measured whole by screen.py, the share of its area in strong colour (measure.py's `saturated`), and
 * their least. The owner judges whole screens (L57: "I love the vibrancy"), and a screen whose grounds are muted to hold
 * the hue count is half dull while its cast passes the cast's floor.
 */
export type StyleScreens = {
  readonly what: string;
  /** screen.py and measure.py's hash when these were measured (pixels.ts `screenMethod`). */
  readonly method: string;
  readonly files: readonly { readonly file: string; readonly sha256: string; readonly strong: number }[];
  /** The least share of strong colour of the style's kept screens: a composed screen holds at least as much. */
  readonly strong: number;
};

/**
 * The picked style's own scenes (ask T6-scene-line): each of its kept scenes measured whole by screen.py, the hues it
 * holds, and their least, which a scene of the style holds at least (`record.ts --style-scenes`). The hues are the
 * style's own, as its floor of strong colour on a screen is.
 */
export type StyleScenes = {
  readonly what: string;
  /** screen.py and measure.py's hash when these were measured (pixels.ts `screenMethod`). */
  readonly method: string;
  readonly files: readonly { readonly file: string; readonly sha256: string; readonly hues: number }[];
  /** The least hues of the picked style's kept scenes: a scene of the style holds at least as many. */
  readonly hues: number;
};

/**
 * The outline line (T6-outline; LN15): how far a figure on a composed screen may lose its edge on its ground. Read by
 * screen.py on the figures of the screens recorded (record.ts `--outline`), each figure's median difference across
 * its alpha edge and its share of the edge under `dE`: a figure holds when its median is at least the least recorded
 * and its share under `dE` at most the most recorded.
 */
export type OutlineLine = {
  readonly what: string;
  readonly method: string;
  /** The CIE76 difference under which a point of the edge counts as lost. */
  readonly dE: number;
  readonly median: number;
  readonly under: number;
  readonly figures: readonly { readonly screen: string; readonly box: readonly number[]; readonly median: number; readonly under: number }[];
};

/** What the references are of, in a few words a line can carry: the style named, or the pictures' own description. */
export const refsName = (refs: References): string => refs.named?.style ?? "references";

// ---- small numbers ----------------------------------------------------------------------------------------------

export const mean = (xs: readonly number[]): number => (xs.length === 0 ? Number.NaN : xs.reduce((a, b) => a + b, 0) / xs.length);

export function spread(xs: readonly number[]): Spread {
  const s = [...xs].sort((a, b) => a - b);
  const q = (p: number): number => {
    if (s.length === 0) return Number.NaN;
    const i = (s.length - 1) * p;
    const lo = Math.floor(i);
    const hi = Math.ceil(i);
    return s[lo]! + (s[hi]! - s[lo]!) * (i - lo);
  };
  return { mean: mean(s), p10: q(0.1), median: q(0.5), p90: q(0.9) };
}

/** A share as points, one decimal: 0.3421 -> "34.2%". */
export const pct = (x: number): string => `${(x * 100).toFixed(1)}%`;

export const redOrange = (c: Colour): number => c.bands.red + c.bands.orange;

/** Each band's mean share over a set of pictures, each picture weighed alike. */
export function meanBands(cs: readonly Colour[]): Readonly<Record<Band, number>> {
  return Object.fromEntries(BANDS.map((b) => [b, mean(cs.map((c) => c.bands[b]))])) as Record<Band, number>;
}

export const dominant = (bands: Readonly<Record<Band, number>>): Band => BANDS.reduce((best, b) => (bands[b] > bands[best] ? b : best), BANDS[0]);

// ---- readings ---------------------------------------------------------------------------------------------------

/**
 * `not read`: the batch holds nothing this part reads (no plates, no cast). `undecided`: it holds what the part reads,
 * and the game's references lack the line it is held to (no picked style, no accepted screens yet); the line says
 * which, and the batch is not passed on it.
 */
export type ReadingState = "pass" | "fail" | "not read" | "undecided";

export type Reading = {
  readonly state: ReadingState;
  /** How many things it looked at. */
  readonly examined: number;
  /** The value the line is read on, when there is one. */
  readonly value?: number;
  /** One line a page can print, with the line it was held to. */
  readonly line: string;
  /** Further lines the page prints: readings beside the line, which decide nothing. */
  readonly printed: readonly string[];
  /** What failed, one entry a thing. */
  readonly faults: readonly { readonly path: string; readonly message: string }[];
  /** An advisory list's entries (no reasons). */
  readonly entries?: readonly string[];
};

const notRead = (why: string): Reading => ({ state: "not read", examined: 0, line: why, printed: [], faults: [] });

/**
 * Hue spread (L58). The band: the cast's red-plus-orange share is at most the references' mean share. That is the
 * owner's correction ("all of your designs are primarily orange/black"), held against real pictures of the style named.
 * Beside it, printed and deciding nothing: every band against the references' mean plus the margin (DESIGN 7.3's
 * written rule; the margin is a † number, `art.hue-margin`), and the dominant hue. The other bands are not held to the
 * references because the covers' cool colours are greyed by ninety years of paper (B3 measured them under 1% each).
 */
export function hueSpread(cast: readonly Colour[], refs: References, margin: number): Reading {
  if (cast.length === 0) return notRead("hue spread: no cast pictures in the batch");
  const bands = meanBands(cast);
  const ro = bands.red + bands.orange;
  const line = refs.summary.redOrange.mean;
  const over = BANDS.filter((b) => bands[b] > refs.summary.bands[b].mean + margin);
  const state: ReadingState = ro <= line ? "pass" : "fail";
  const black = mean(cast.map((c) => c.black));
  return {
    state,
    examined: cast.length,
    value: ro,
    line: `hue spread: red plus orange ${pct(ro)} of the cast's pixels, against the references' ${pct(line)} (${refs.summary.n} ${refsName(refs)}): ${state}`,
    printed: [
      `dominant hue: ${dominant(bands)} (${pct(bands[dominant(bands)])}); bands over 1%: ${BANDS.filter((b) => bands[b] >= 0.01).map((b) => `${b} ${pct(bands[b])}`).join(", ")}`,
      `near-black ${pct(black)} of the cast's pixels${refs.summary.black === undefined ? "" : `, the references' ${pct(refs.summary.black.mean)}`} (printed, deciding nothing)`,
      `every band against the references' mean plus ${(margin * 100).toFixed(0)} points† (advisory): ${over.length === 0 ? "none over" : over.map((b) => `${b} ${pct(bands[b])} > ${pct(refs.summary.bands[b].mean + margin)}`).join(", ")}`,
      ...(refs.discarded.length === 0 ? [] : [`red plus orange ${pct(ro)}, beside the discarded palettes: ${refs.discarded.map((d) => `${d.style} ${pct(d.redOrange)}`).join(", ")}`]),
    ],
    faults: state === "fail" ? [{ path: "cast", message: `red plus orange is ${pct(ro)} of the cast's pixels; the references hold ${pct(line)}` }] : [],
  };
}

/**
 * Vibrancy (L57): the cast's mean chroma inside the references' spread (p10 to p90), and its share of strongly
 * coloured pixels at least the floor recorded on the picked style (its mean less two standard errors). Before a style
 * is picked there is no floor: a chroma outside the spread still fails, and otherwise the reading is undecided.
 *
 * For a batch that adds to a kept cast (`withKept`: the kept cast with the batch in it), both are read on the cast as it
 * will stand, the floor having been recorded on the whole kept cast: a batch fails for how it is painted, never for what
 * it paints. Regression (ask beast T7-batch-floor): a batch of the style's own pale old things read 11.4% strong colour
 * and failed the floor of 27.4%, which the kept cast, nine of its 32 pictures the hero at about 65% each, set; the kept
 * cast with that batch in it read 30.6%.
 */
export function vibrancy(cast: readonly Colour[], refs: References, withKept: readonly Colour[] | null = null): Reading {
  if (cast.length === 0) return notRead("vibrancy: no cast pictures in the batch");
  const read = withKept ?? cast;
  const chroma = mean(read.map((c) => c.chroma));
  const sat = mean(read.map((c) => c.saturated));
  const of = withKept === null ? "the cast's" : `the kept cast's with this batch in it (${withKept.length} pictures; the batch alone ${pct(mean(cast.map((c) => c.saturated)))}, chroma ${mean(cast.map((c) => c.chroma)).toFixed(1)})`;
  const lo = refs.summary.chroma.p10;
  const hi = refs.summary.chroma.p90;
  const faults: { path: string; message: string }[] = [];
  if (chroma < lo || chroma > hi) faults.push({ path: "cast", message: `mean chroma ${chroma.toFixed(1)}${withKept === null ? "" : ` of ${of} pictures`} is outside the references' ${lo.toFixed(1)} to ${hi.toFixed(1)}` });
  const picked = refs.picked;
  if (picked !== null && sat < picked.saturated.floor) faults.push({ path: "cast", message: `strong colour ${pct(sat)} of ${of} pixels is under the floor of ${pct(picked.saturated.floor)}, the picked style's (${picked.style})` });
  const state: ReadingState = faults.length > 0 ? "fail" : picked === null ? "undecided" : "pass";
  const floor = picked === null ? `no floor: ${refs.game} has no picked style recorded yet; the floor is the picked style's own, recorded after the style stage` : `floor ${pct(picked.saturated.floor)}, style ${picked.style}`;
  return {
    state,
    examined: cast.length,
    value: chroma,
    line: `vibrancy${withKept === null ? "" : `, on ${of}`}: chroma ${chroma.toFixed(1)} (references ${lo.toFixed(1)} to ${hi.toFixed(1)}), strong colour ${pct(sat)} (${floor}): ${state}`,
    printed: [],
    faults,
  };
}

/**
 * Busyness (L57): every plate's edge share in the band where figures stand is at most the accepted screens' most.
 * Before the owner has accepted a screen of the game there is no line, and the reading is undecided.
 */
export function busyness(plates: readonly { readonly file: string; readonly edgeBand: number }[], refs: References): Reading {
  if (plates.length === 0) return notRead("busyness: no plates in the batch");
  const most = plates.reduce((a, b) => (b.edgeBand > a.edgeBand ? b : a));
  if (refs.accepted === null)
    return {
      state: "undecided",
      examined: plates.length,
      value: most.edgeBand,
      line: `busyness: the busiest plate's band ${pct(most.edgeBand)} (${most.file}); no line: ${refs.game} has no screens the owner accepted recorded yet, which are recorded after a stop: undecided`,
      printed: [],
      faults: [],
    };
  const line = refs.accepted.edgeBandMax;
  const over = plates.filter((p) => p.edgeBand > line);
  const state: ReadingState = over.length === 0 ? "pass" : "fail";
  return {
    state,
    examined: plates.length,
    value: most.edgeBand,
    line: `busyness: the busiest plate's band ${pct(most.edgeBand)} (${most.file}), against the accepted screens' ${pct(line)}; ${over.length} of ${plates.length} over: ${state}`,
    printed: [],
    faults: over.map((p) => ({ path: p.file, message: `edge share ${pct(p.edgeBand)} in the figure band, over the accepted screens' ${pct(line)}` })),
  };
}

/** What the screens part reads of one composed screen: its width, its hues, its figure band, its share of strong colour. */
export type ScreenFacts = {
  readonly file: string;
  readonly width: number;
  readonly hues: number;
  readonly edgeBand: number;
  readonly strong: number;
  /** The band in two parts at the figures' feet, where the screen's mask gives them (pixels.ts `ScreenMeasure.band`). */
  readonly band?: { readonly feet: number; readonly figures: number; readonly under: number };
  /** Mean CIELAB C*, the lead hue band and its share of the saturated pixels, where read (printed, deciding nothing). */
  readonly chroma?: number;
  readonly lead?: { readonly band: Band; readonly share: number };
  /** The weakest figure outline's median difference across its edge, where the screen's mask gives its figures. */
  readonly outline?: number;
};

/**
 * A screen's readings as the style stage's judges rank drafts by them, deciding nothing (ask last-train
 * T6-screen-readings: before a game has an accepted line the check printed none, and each seat ran screen.py by hand).
 */
export function screenReadings(s: ScreenFacts): string {
  const parts = [
    ...(s.chroma === undefined ? [] : [`chroma ${s.chroma.toFixed(1)}`]),
    `strong colour ${pct(s.strong)}`,
    ...(s.lead === undefined ? [] : [`led by ${s.lead.band} (${pct(s.lead.share)} of its strong colour)`]),
    `${s.hues.toFixed(2)} hues`,
    `figure band ${pct(s.edgeBand)} at ${s.width} wide${bandParts(s.band)}`,
    ...(s.outline === undefined ? [] : [`weakest outline ${s.outline.toFixed(1)}`]),
  ];
  return `${s.file}: ${parts.join(", ")}`;
}

/** The band's two parts, in points, for a fault's words: where the figures stand, and under their feet. */
export function bandParts(b: ScreenFacts["band"]): string {
  if (b === undefined) return "";
  const pts = (x: number) => (x * 100).toFixed(1);
  return `: ${pts(b.figures)} points where the figures stand (rows 430 to ${b.feet}), ${pts(b.under)} under their feet (rows ${b.feet} to 880)`;
}

/** The screens line's words when the picked style records no floor of strong colour for its screens. */
export const NO_STRONG_FLOOR = "records no floor of strong colour for its composed screens";

/**
 * Composed screens (L57, "judged on a composed game screen"; L58; T6-screens, T6-widths): each screen, measured whole,
 * holds at least as many hues as the least of the screens the owner accepted, and its figure band is at most as busy
 * as their busiest, read at the screen's own width, and the share of its area in strong colour is at least the picked
 * style's own floor for its screens (`picked.screens`, the least of its kept screens: no number of the harness's). A
 * screen read at a width the references hold no reading for fails: a narrower screen read against the full-width line
 * would read busier than it is, and a wider one would pass easier. Before the references record accepted screens, or a
 * picked style's floor of strong colour for its screens, the reading is undecided.
 */
export function screens(shots: readonly ScreenFacts[], refs: References): Reading {
  if (shots.length === 0) return notRead("screens: no composed screens in the batch");
  const a = refs.accepted?.screens;
  if (a === undefined)
    return {
      state: "undecided",
      examined: shots.length,
      line: `screens: ${shots.length} composed screens; no line: ${refs.game}'s references record no accepted composed screens (record.ts --screens): undecided`,
      printed: shots.map(screenReadings),
      faults: [],
    };
  const floor = refs.picked?.screens;
  if (floor === undefined)
    return {
      state: "undecided",
      examined: shots.length,
      line: `screens: ${shots.length} composed screens, strong colour ${pct(Math.min(...shots.map((s) => s.strong)))} at the least; no line: ${refs.game}'s ${refs.picked === null ? "references record no picked style, so the style " : `picked style (${refs.picked.style}) `}${NO_STRONG_FLOOR} (record.ts --style-screens): undecided`,
      printed: shots.map(screenReadings),
      faults: [],
    };
  const faults: { path: string; message: string }[] = [];
  const printed: string[] = [];
  for (const s of shots) {
    const at = a.edgeBandAt[String(s.width)];
    if (s.hues < a.hues) faults.push({ path: s.file, message: `holds ${s.hues.toFixed(2)} hues, under the accepted screens' least ${a.hues.toFixed(2)}` });
    if (at === undefined) faults.push({ path: s.file, message: `is read at ${s.width} wide, and the references hold the accepted screens' figure band only at ${a.widths.join(", ")} wide: record them at ${s.width} (record.ts --screens --widths)` });
    else if (s.edgeBand > at) faults.push({ path: s.file, message: `figure band ${pct(s.edgeBand)} edges, over the accepted screens' ${pct(at)} at ${s.width} wide${bandParts(s.band)}` });
    if (s.strong < floor.strong) faults.push({ path: s.file, message: `strong colour ${pct(s.strong)} of the screen, under ${pct(floor.strong)}, the least of the picked style's own kept screens (${refs.picked!.style})` });
    printed.push(`${s.file}: ${s.hues.toFixed(2)} hues, figure band ${pct(s.edgeBand)} at ${s.width} wide${at === undefined ? "" : ` (line ${pct(at)})`}, strong colour ${pct(s.strong)}`);
  }
  const state: ReadingState = faults.length === 0 ? "pass" : "fail";
  const widths = [...new Set(shots.map((s) => s.width))].sort((x, y) => y - x);
  return {
    state,
    examined: shots.length,
    value: Math.min(...shots.map((s) => s.hues)),
    line: `screens: ${shots.length} composed screens, hues at least ${a.hues.toFixed(2)} (the least of the accepted screens), figure band at most their busiest at the same width (${widths.map((w) => `${w} wide ${a.edgeBandAt[String(w)] === undefined ? "none recorded" : pct(a.edgeBandAt[String(w)]!)}`).join(", ")}), strong colour at least ${pct(floor.strong)} (the picked style's own kept screens); ${new Set(faults.map((f) => f.path)).size} of ${shots.length} out: ${state}`,
    printed,
    faults,
  };
}

/** The words of the scenes' line when the references record no reading for scenes. */
export const NO_SCENE_LINE = "record no reading for scenes";

/**
 * Scenes (ask T6-scene-line; L57: the owner disliked busy screens, and sees a scene at every act's seam): each scene,
 * measured whole, holds at least the hues of the least of the picked style's own kept scenes (`picked.scenes`), and its
 * figure band is at most the busiest scene the owner accepted, read at the scene's own width (`accepted.scenes`). A
 * scene read at a width the references hold no reading for fails, as a screen does. A scene found under references
 * with no reading for scenes fails: a scene is never passed unread (both painted drafts of the third game's style stage
 * moved their scenes where no line read them).
 */
export function scenes(shots: readonly ScreenFacts[], refs: References): Reading {
  if (shots.length === 0) return notRead("scenes: no scenes in the batch");
  const busy = refs.accepted?.scenes;
  const own = refs.picked?.scenes;
  const printed = shots.map((s) => `${s.file}: ${s.hues.toFixed(2)} hues, figure band ${pct(s.edgeBand)} at ${s.width} wide, strong colour ${pct(s.strong)}`);
  if (busy === undefined || own === undefined) {
    const lacks = [...(own === undefined ? [`the picked style's own scenes' hues (record.ts --style-scenes <its kept scenes>)`] : []), ...(busy === undefined ? [`the accepted scenes' busy line (record.ts --scenes <the scenes the owner accepted>)`] : [])];
    return {
      state: "fail",
      examined: shots.length,
      line: `scenes: ${shots.length} scenes; ${refs.game}'s references ${NO_SCENE_LINE}: ${lacks.join("; ")}: fail`,
      printed,
      faults: shots.map((s) => ({ path: s.file, message: `a scene read against no line: the references ${NO_SCENE_LINE} (${lacks.join("; ")})` })),
    };
  }
  const faults: { path: string; message: string }[] = [];
  for (const s of shots) {
    const at = busy.edgeBandAt[String(s.width)];
    if (s.hues < own.hues) faults.push({ path: s.file, message: `holds ${s.hues.toFixed(2)} hues, under ${own.hues.toFixed(2)}, the least of the picked style's own kept scenes` });
    if (at === undefined) faults.push({ path: s.file, message: `is read at ${s.width} wide, and the references hold the accepted scenes' figure band only at ${busy.widths.join(", ")} wide: record them at ${s.width} (record.ts --scenes --widths)` });
    else if (s.edgeBand > at) faults.push({ path: s.file, message: `figure band ${pct(s.edgeBand)} edges, over the accepted scenes' ${pct(at)} at ${s.width} wide` });
  }
  const state: ReadingState = faults.length === 0 ? "pass" : "fail";
  const widths = [...new Set(shots.map((s) => s.width))].sort((x, y) => y - x);
  return {
    state,
    examined: shots.length,
    value: Math.min(...shots.map((s) => s.hues)),
    line: `scenes: ${shots.length} scenes, hues at least ${own.hues.toFixed(2)} (the least of the picked style's own kept scenes), figure band at most the busiest accepted scene's at the same width (${widths.map((w) => `${w} wide ${busy.edgeBandAt[String(w)] === undefined ? "none recorded" : pct(busy.edgeBandAt[String(w)]!)}`).join(", ")}); ${new Set(faults.map((f) => f.path)).size} of ${shots.length} out: ${state}`,
    printed,
    faults,
  };
}

/** What the outline part reads: each figure of each screen with a mask, and the screens without one. */
export type OutlineFacts = {
  readonly figures: readonly { readonly screen: string; readonly box: readonly number[]; readonly median: number; readonly under: number }[];
  /** The screens whose masks were read, figures or none. */
  readonly masked: readonly string[];
  /** The screens with no mask beside them, or with one that could not be read, and why. */
  readonly unmasked: readonly { readonly file: string; readonly why: string }[];
};

/** The CIE76 difference under which a point of a figure's edge counts as lost, when the references record none (the ask's 10). */
export const OUTLINE_DE = 10;

/** Why a screen's figures were not read when no mask is beside it. */
export const NO_MASK = "has no figure mask beside it (masks/<file>, the figures over 127), so its figures' outlines were not read";

/**
 * Outlines (T6-outline; LN15: a treatment fails "whose figures lose their outline on their ground"): every figure on a
 * composed screen keeps its edge on its ground at least as well as the figures the references record: its median
 * difference across the edge at least theirs, its share of the edge under the difference line at most theirs. A screen
 * with no mask beside it (`masks/<file>`, the figures over 127) has figures no one read, and fails: a check that
 * looked at too little has not passed.
 */
export function outline(facts: OutlineFacts, refs: References): Reading {
  const screensRead = facts.masked.length;
  if (facts.masked.length === 0 && facts.unmasked.length === 0) return notRead("outline: no composed screens in the batch");
  if (facts.figures.length === 0 && facts.unmasked.length === 0) return notRead(`outline: the masks of ${screensRead} screens hold no figure`);
  const line = refs.accepted?.outline;
  const unmasked = facts.unmasked.map((u) => ({ path: u.file, message: u.why }));
  if (line === undefined)
    return {
      state: unmasked.length > 0 ? "fail" : "undecided",
      examined: facts.figures.length,
      line: `outline: ${facts.figures.length} figures on ${screensRead} screens; no line: ${refs.game}'s references record no outline line (record.ts --outline): ${unmasked.length > 0 ? "fail" : "undecided"}`,
      printed: [],
      faults: unmasked,
    };
  const faults: { path: string; message: string }[] = [...unmasked];
  for (const f of facts.figures) {
    const why = [...(f.median < line.median ? [`median difference ${f.median.toFixed(1)}, under ${line.median.toFixed(1)}`] : []), ...(f.under > line.under ? [`${pct(f.under)} of its edge under ${line.dE}, over ${pct(line.under)}`] : [])];
    if (why.length > 0) faults.push({ path: `${f.screen}@${f.box.join(",")}`, message: `a figure loses its outline on its ground: ${why.join("; ")}` });
  }
  const state: ReadingState = faults.length === 0 ? "pass" : "fail";
  const worst = facts.figures.reduce<OutlineFacts["figures"][number] | null>((w, f) => (w === null || f.median < w.median ? f : w), null);
  return {
    state,
    examined: facts.figures.length,
    ...(worst === null ? {} : { value: worst.median }),
    line: `outline: ${facts.figures.length} figures on ${screensRead} screens, each with a median difference across its edge of at least ${line.median.toFixed(1)} and at most ${pct(line.under)} of its edge under ${line.dE} (the figures the references record)${worst === null ? "" : `; the weakest ${worst.median.toFixed(1)}, ${pct(worst.under)} under`}; ${faults.length} out: ${state}`,
    printed: [],
    faults,
  };
}

/**
 * Coverage (L110; "Every new monster needs a new skin"). Every enemy and person has a picture of its own: one named
 * for its own id. Showing another's painting, or a stand-in the client draws in code, fails. A card or relic with no
 * picture is drawn in code and listed. A place or panel needs a picture, its own or a plate it is staged on.
 */
export function coverage(wanted: readonly Wanted[], files: ReadonlySet<string>): Reading {
  const faults: { path: string; message: string }[] = [];
  const drawn: string[] = [];
  for (const w of wanted) {
    if (w.own.some((f) => files.has(f))) continue;
    const borrowed = w.borrows !== null && files.has(w.borrows) ? w.borrows : null;
    if (w.need === "enemy" || w.need === "person" || w.need === "piece") {
      faults.push({
        path: w.need === "piece" ? `card/${w.id}/${w.own[0]}` : `${w.need}/${w.id}${w.pose ? `/${w.pose}` : ""}`,
        message: borrowed !== null ? `has no picture of its own: it is shown with ${borrowed}, another's painting` : `has no picture: the client draws a stand-in${w.standin === null ? "" : ` (${w.standin})`} in code`,
      });
    } else if (w.need === "card" || w.need === "relic") drawn.push(`${w.need}/${w.id}`);
    else if (borrowed === null) faults.push({ path: w.id, message: `has no picture${w.borrows === null ? "" : `, and the plate it is staged on (${w.borrows}) is missing too`}` });
  }
  const state: ReadingState = faults.length === 0 ? "pass" : "fail";
  const count = (n: Wanted["need"]) => new Set(wanted.filter((w) => w.need === n).map((w) => w.id)).size;
  const poses = wanted.filter((w) => w.need === "enemy" && w.pose).length;
  return {
    state,
    examined: wanted.length,
    line: `coverage: ${wanted.length} keys (${count("enemy")} enemies${poses > 0 ? ` in ${poses} poses` : ""}, ${count("person")} people, ${count("card")} cards${wanted.some((w) => w.need === "piece") ? ` and ${wanted.filter((w) => w.need === "piece").length} pieces of theirs` : ""}, ${count("relic")} relics, ${count("place")} places, ${count("panel")} panels); ${faults.length} without a picture of their own: ${state}`,
    printed: drawn.length === 0 ? [] : [`drawn in code and listed: ${drawn.length} (${drawn.slice(0, 8).join(", ")}${drawn.length > 8 ? ", ..." : ""})`],
    faults,
    entries: drawn,
  };
}

/** What consistency reads of one figure: its file, its size, and its matte. */
/** `box`: the figure's alpha box on its canvas (its largest part's, the bottom row exclusive), where the measure read one. */
export type FigureFacts = { readonly file: string; readonly id: string; readonly kind: "char" | "person"; readonly size: readonly [number, number]; readonly pieces: number; readonly stray: number; readonly cut: readonly string[]; readonly box?: readonly number[] | null };

/** How far a figure's feet may stand from the manifest's baseline: the alpha threshold's row or two. */
export const BASELINE_SLACK = 2;

/**
 * Consistency, within the finals tool's limits (tools/art/finals.ts): a matte leaves a figure, and no stray piece at
 * the canvas's edge (the generator's opaque block in a corner, pilot 1); every pose of a character has the canvas the
 * manifest gives, so a pose swap does not move or rescale it, and stands with its feet on the manifest's baseline (a
 * final off its baseline, not made by the finals tool or left from an older table, passed before the HB check,
 * 2026-12-08); a figure faces the way the game's table says it is
 * shown, since nothing is mirrored. Listed, deciding nothing: a figure the generator cut at the canvas edge, and a
 * figure in several pieces (a hit pose's flying hat or papers are pieces; the first game's matte gate failed eleven
 * such poses and its lookers kept them).
 */
export function consistency(figures: readonly FigureFacts[], manifest: BatchManifest | null, facing: ReadonlyMap<string, "left" | "right">): Reading {
  if (figures.length === 0) return notRead("consistency: no matted figures in the batch");
  const faults: { path: string; message: string }[] = [];
  const cut: string[] = [];
  const several: string[] = [];
  for (const f of figures) {
    if (f.pieces === 0) faults.push({ path: f.file, message: "nothing is left after the matte" });
    if (f.stray > 0) faults.push({ path: f.file, message: `its matte has ${f.stray} stray piece${f.stray > 1 ? "s" : ""} at the canvas's edge, apart from the figure` });
    if (f.pieces > 1) several.push(`${f.file} (${f.pieces})`);
    if (f.cut.length > 0) cut.push(`${f.file} (${f.cut.join(", ")})`);
    if (manifest === null) continue;
    const entry = f.kind === "char" ? manifest.characters[f.id] : manifest.people[f.id];
    if (entry?.canvas !== undefined && (entry.canvas[0] !== f.size[0] || entry.canvas[1] !== f.size[1]))
      faults.push({ path: f.file, message: `is ${f.size.join("x")}, but the manifest gives ${f.id} the canvas ${entry.canvas.join("x")}: the figure moves or rescales when the pose changes` });
    else if (entry?.baseline !== undefined && f.box != null && Math.abs(f.box[3]! - entry.baseline) > BASELINE_SLACK)
      faults.push({ path: f.file, message: `stands with its feet at row ${f.box[3]}, but the manifest gives ${f.id} the baseline ${entry.baseline}: the figure jumps when the pose changes` });
  }
  if (manifest !== null)
    for (const [id, want] of facing) {
      const got = manifest.characters[id]?.facing ?? manifest.people[id]?.facing;
      if (got !== undefined && got !== want) faults.push({ path: id, message: `faces ${got} in the manifest; it is shown facing ${want}, and nothing is mirrored` });
    }
  const state: ReadingState = faults.length === 0 ? "pass" : "fail";
  return {
    state,
    examined: figures.length,
    line: `consistency: ${figures.length} figures, ${manifest === null ? "no manifest" : "the manifest"}; ${faults.length} faults: ${state}`,
    printed: [
      ...(several.length === 0 ? [] : [`in several pieces, listed: ${several.length} (${several.slice(0, 6).join(", ")}${several.length > 6 ? ", ..." : ""})`]),
      ...(cut.length === 0 ? [] : [`touching the canvas edge (cut by the generator?), listed: ${cut.length}`]),
    ],
    faults,
  };
}

/** Weather (L59): the share of places where it rains. A census: no share is a target. */
export function weather(manifest: BatchManifest | null): Reading {
  if (manifest === null) return notRead("weather: no manifest in the batch");
  const all = Object.entries(manifest.backgrounds);
  const wet = all.filter(([, b]) => b.raining === true).map(([k]) => k);
  return {
    state: "pass",
    examined: all.length,
    value: all.length === 0 ? 0 : wet.length / all.length,
    line: `weather: rain in ${wet.length} of ${all.length} places (${all.length === 0 ? "none" : pct(wet.length / all.length)}); a census, no share is a target`,
    printed: [],
    faults: [],
    entries: wet,
  };
}

/** A pair a reader judged two different people, recorded so later lists start below it. */
export type AcceptedPair = readonly [string, string];

/** The fewest pairs of one person's own paintings whose median is a bar: one pair is an anecdote, not a median. */
export const SELVES = 3;
/** The most listed pairs a page prints. */
export const PRINTED = 20;

/**
 * The likeness list (story rule 9; B 5.14). It goes to a reader: three files of one face are still one face.
 * It lists the pairs of different people whose faces are at least as alike as the bar:
 *   - the closest pair a reader has accepted as two people, once a reader has accepted one;
 *   - before that, the median likeness of one person's own two paintings (a bust and a figure of the same person),
 *     when there are at least SELVES such pairs: two people as alike as one person usually is with themself share a
 *     face;
 *   - otherwise, each face's nearest look-alike where the two are each other's nearest.
 * It prints the first PRINTED pairs and the count; the entries hold them all.
 */
export function likenessList(lk: Likeness, personOf: (id: string) => string, accepted: readonly AcceptedPair[]): Reading {
  const pairs = lk.pairs.filter(([a, b]) => personOf(a) !== personOf(b));
  const selves = lk.pairs.filter(([a, b]) => personOf(a) === personOf(b)).map((p) => p[2]);
  const found = Object.values(lk.faces).filter((f) => f !== null).length;
  const missing = Object.entries(lk.faces).filter(([, f]) => f === null).map(([id]) => id);
  const same = (p: readonly [string, string, number], q: AcceptedPair) => (p[0] === q[0] && p[1] === q[1]) || (p[0] === q[1] && p[1] === q[0]);
  const acceptedScores = pairs.filter((p) => accepted.some((q) => same(p, q))).map((p) => p[2]);
  let listed: (readonly [string, string, number])[];
  let how: string;
  if (acceptedScores.length > 0) {
    const bar = Math.max(...acceptedScores);
    listed = pairs.filter((p) => p[2] > bar);
    how = `closer than the closest pair a reader accepted (${bar.toFixed(3)})`;
  } else if (selves.length >= SELVES) {
    const bar = spread(selves).median;
    listed = pairs.filter((p) => p[2] >= bar);
    how = `at least as alike as one person's own two paintings, at the median of ${selves.length} (${bar.toFixed(3)})`;
  } else {
    const nearest = new Map<string, readonly [string, string, number]>();
    for (const p of pairs) for (const id of [p[0], p[1]]) if (!nearest.has(id)) nearest.set(id, p);
    listed = pairs.filter((p) => nearest.get(p[0]) === p && nearest.get(p[1]) === p);
    how = "each face's nearest look-alike, where the two are each other's nearest";
  }
  return {
    state: "pass",
    examined: found,
    value: listed.length,
    line: `likeness: ${found} faces, ${pairs.length} pairs of different people; listed for a reader, ${how}: ${listed.length}`,
    printed: [
      ...listed.slice(0, PRINTED).map(([a, b, s]) => `${a} and ${b}: ${s.toFixed(3)}`),
      ...(listed.length > PRINTED ? [`... and ${listed.length - PRINTED} more`] : []),
      ...(missing.length === 0 ? [] : [`no face found in ${missing.length}: ${missing.join(", ")}`]),
    ],
    faults: [],
    entries: listed.map(([a, b]) => `${a} ~ ${b}`),
  };
}

// ---- what a model route can get wrong -----------------------------------------------------------------------------

/** What the built part reads of a built batch (built.ts, built.py). */
export type BuiltFacts = {
  /** The characters the manifest holds. */
  readonly figures: number;
  /** Each figure picture's lowest cube below its feet, in final pixels, from its model; NaN when its model lacks the pose. */
  readonly baseline: readonly { readonly file: string; readonly below: number }[];
  /** Each pose against its idle on one canvas: the share of the idle's figure pixels that differ (null, with why, when it cannot be read). */
  readonly poses: readonly { readonly id: string; readonly pose: string; readonly changed: number | null; readonly why?: string }[];
  /** Each pair of figures' idles: their silhouettes' overlap, their boxes' shapes, and how far they share one layout of colours. */
  readonly twins: readonly { readonly a: string; readonly b: string; readonly iou: number; readonly nmi: number; readonly aspect: number }[];
};

/**
 * A pose that changes less than this share of its idle's figure pixels is the idle again. Measured on the example
 * style's renders (tools/art/built/example): the least-moved real pose, a walk's passing frame, changes 13%; a copied
 * idle changes nothing.
 */
export const POSE_LINE = 0.05;
/**
 * Two figures are one model with its colours swapped when their silhouettes overlap at least this much, their boxes'
 * shapes agree within TWIN_ASPECT, and their colours share one layout at least TWIN_NMI. Measured on the example: a
 * recoloured prowler against the prowler overlaps 1.0 with a layout of 0.85 to 0.96; figures built apart overlap at most
 * 0.68 with a layout of at most 0.07.
 */
export const TWIN_IOU = 0.9;
export const TWIN_NMI = 0.5;
export const TWIN_ASPECT = 1.1;

/**
 * Built (the built route, DESIGN 7.3): what a model route can get wrong and a painting cannot. A figure stands off its
 * baseline when a loose part (a tool, a tail) reaches more than the alpha threshold's rows below its feet: the finals
 * stand the lowest pixel on the baseline, so the figure floats by that much. A pose that changes under POSE_LINE of its
 * idle's figure is the idle again. Two figures whose silhouettes and colour layouts are one are one model with its
 * colours swapped: "every enemy has a picture of its own".
 */
export function built(f: BuiltFacts): Reading {
  if (f.figures === 0) return notRead("built: no figures in the batch's manifest");
  const faults: { path: string; message: string }[] = [];
  for (const b of f.baseline) {
    if (Number.isNaN(b.below)) faults.push({ path: b.file, message: "its model has no such pose: the picture is not the model's" });
    else if (b.below > BASELINE_SLACK) faults.push({ path: b.file, message: `a loose part reaches ${b.below.toFixed(1)} px below its feet, so the figure stands that far off its baseline: lift the part or ground it` });
  }
  for (const p of f.poses) {
    if (p.changed === null) faults.push({ path: `char.${p.id}.${p.pose}`, message: `could not be held against its idle: ${p.why ?? "unreadable"}` });
    else if (p.changed < POSE_LINE) faults.push({ path: `char.${p.id}.${p.pose}`, message: `changes ${pct(p.changed)} of its idle's figure, under ${pct(POSE_LINE)}: it is the idle again` });
  }
  const twins = f.twins.filter((t) => t.iou >= TWIN_IOU && t.nmi >= TWIN_NMI && t.aspect <= TWIN_ASPECT);
  for (const t of twins) faults.push({ path: `${t.a}+${t.b}`, message: `one model with its colours swapped: their silhouettes overlap ${pct(t.iou)} and their colours keep one layout (${t.nmi.toFixed(2)}): every enemy has a picture of its own` });
  const closest = f.twins.reduce<BuiltFacts["twins"][number] | null>((w, t) => (w === null || t.iou > w.iou ? t : w), null);
  const least = f.poses.reduce<BuiltFacts["poses"][number] | null>((w, p) => (p.changed !== null && (w === null || p.changed < (w.changed ?? 1)) ? p : w), null);
  const state: ReadingState = faults.length === 0 ? "pass" : "fail";
  return {
    state,
    examined: f.baseline.length + f.poses.length + f.twins.length,
    line: `built: ${f.baseline.length} figure pictures on their baselines, ${f.poses.length} poses against their idles, ${f.twins.length} pairs of figures; ${faults.length} faults: ${state}`,
    printed: [
      ...(least === null ? [] : [`the least-moved pose: char.${least.id}.${least.pose}, ${pct(least.changed ?? 0)} of its idle's figure (the line ${pct(POSE_LINE)})`]),
      ...(closest === null ? [] : [`the closest pair: ${closest.a} and ${closest.b}, silhouettes ${pct(closest.iou)}, colour layout ${closest.nmi.toFixed(2)}`]),
    ],
    faults,
  };
}

// ---- one verdict for a batch ------------------------------------------------------------------------------------

export type Part = "hue" | "vibrancy" | "busyness" | "coverage" | "consistency" | "weather" | "likeness" | "screens" | "scenes" | "outline" | "built";

/** Which parts decide the batch's verdict. Weather and likeness are lists: they never fail it. */
export const DECIDES: Readonly<Record<Part, boolean>> = { hue: true, vibrancy: true, busyness: true, coverage: true, consistency: true, weather: false, likeness: false, screens: true, scenes: true, outline: true, built: true };

export type BatchVerdict = "pass" | "fail" | "undecided";

/**
 * The batch fails when a part that decides fails, when a picture it measured could not be read, when it holds a picture
 * whose name the check cannot place (no part read it), or when a part that decides was asked for and read nothing: a
 * check that looked at too little has not passed (DESIGN 2.6; T6 round 1's referee found a style's batch passed on 2 of
 * its 28 pictures, its busyness on no plate at all). Otherwise a part that decides and could not be held to its line
 * (the references lack it) leaves the batch undecided.
 */
export function batchVerdict(parts: Readonly<Partial<Record<Part, Reading>>>, unreadable = 0, unnamed = 0): BatchVerdict {
  const deciding = (Object.entries(parts) as [Part, Reading][]).filter(([p]) => DECIDES[p]).map(([, r]) => r);
  if (deciding.some((r) => r.state === "fail" || r.state === "not read") || unreadable > 0 || unnamed > 0) return "fail";
  return deciding.some((r) => r.state === "undecided") ? "undecided" : "pass";
}

/** Why a batch failed or is undecided besides a part's faults, one line each with its word first, or none. `unnamed`: the files whose names the check cannot place. */
export function batchWhy(parts: Readonly<Partial<Record<Part, Reading>>>, unreadable: number, unnamed: readonly string[] = []): string[] {
  const deciding = (Object.entries(parts) as [Part, Reading][]).filter(([p]) => DECIDES[p]);
  return [
    ...(unreadable > 0 ? [`FAULT ${unreadable} of its pictures could not be read (a picture the art store never filled is a 130-byte pointer): the batch fails`] : []),
    ...(unnamed.length > 0 ? [`FAULT ${unnamed.length} of its pictures have a name the check cannot place, so no part read them: ${unnamed.join(", ")}. Name each as the catalog does (char.<id>.<pose>, bg.<place>.<name>, card.<id>, ...): the batch fails`] : []),
    ...deciding.filter(([, r]) => r.state === "not read").map(([p, r]) => `FAULT ${p} read nothing (${r.line}): a part that read nothing has not passed`),
    ...deciding.filter(([, r]) => r.state === "undecided").map(([p]) => `UNDECIDED ${p}: the game's references lack its line, so the batch is not passed on it`),
  ];
}
