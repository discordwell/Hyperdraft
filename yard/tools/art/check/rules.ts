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
  /** The picked style's measure on its own cast (the vibrancy floor, L57): "I love the vibrancy of B". Null until a style is picked. */
  readonly picked: { readonly style: string; readonly batch: string; readonly n: number; readonly saturated: { readonly mean: number; readonly se: number; readonly floor: number }; readonly chroma: number; readonly redOrange: number } | null;
  /** The screens the owner accepted, as the busyness anchor (L57): each plate's edge share in the figure band. Null until the owner accepts one. */
  readonly accepted: { readonly what: string; readonly plates: readonly { readonly batch: string; readonly file: string; readonly edgeBand: number }[]; readonly edgeBandMax: number } | null;
  /** The palettes the owner discarded, measured on their cast as every style is (L58); none before a style is shown. */
  readonly discarded: readonly { readonly style: string; readonly why: string; readonly n: number; readonly redOrange: number; readonly top: Band }[];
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
 */
export function vibrancy(cast: readonly Colour[], refs: References): Reading {
  if (cast.length === 0) return notRead("vibrancy: no cast pictures in the batch");
  const chroma = mean(cast.map((c) => c.chroma));
  const sat = mean(cast.map((c) => c.saturated));
  const lo = refs.summary.chroma.p10;
  const hi = refs.summary.chroma.p90;
  const faults: { path: string; message: string }[] = [];
  if (chroma < lo || chroma > hi) faults.push({ path: "cast", message: `mean chroma ${chroma.toFixed(1)} is outside the references' ${lo.toFixed(1)} to ${hi.toFixed(1)}` });
  const picked = refs.picked;
  if (picked !== null && sat < picked.saturated.floor) faults.push({ path: "cast", message: `strong colour ${pct(sat)} of the cast's pixels is under the floor of ${pct(picked.saturated.floor)}, the picked style's (${picked.style})` });
  const state: ReadingState = faults.length > 0 ? "fail" : picked === null ? "undecided" : "pass";
  const floor = picked === null ? `no floor: ${refs.game} has no picked style recorded yet; the floor is the picked style's own, recorded after the style stage` : `floor ${pct(picked.saturated.floor)}, style ${picked.style}`;
  return {
    state,
    examined: cast.length,
    value: chroma,
    line: `vibrancy: chroma ${chroma.toFixed(1)} (references ${lo.toFixed(1)} to ${hi.toFixed(1)}), strong colour ${pct(sat)} (${floor}): ${state}`,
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
    if (w.need === "enemy" || w.need === "person") {
      faults.push({
        path: `${w.need}/${w.id}${w.pose ? `/${w.pose}` : ""}`,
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
    line: `coverage: ${wanted.length} keys (${count("enemy")} enemies${poses > 0 ? ` in ${poses} poses` : ""}, ${count("person")} people, ${count("card")} cards, ${count("relic")} relics, ${count("place")} places, ${count("panel")} panels); ${faults.length} without a picture of their own: ${state}`,
    printed: drawn.length === 0 ? [] : [`drawn in code and listed: ${drawn.length} (${drawn.slice(0, 8).join(", ")}${drawn.length > 8 ? ", ..." : ""})`],
    faults,
    entries: drawn,
  };
}

/** What consistency reads of one figure: its file, its size, and its matte. */
export type FigureFacts = { readonly file: string; readonly id: string; readonly kind: "char" | "person"; readonly size: readonly [number, number]; readonly pieces: number; readonly stray: number; readonly cut: readonly string[] };

/**
 * Consistency, within the finals tool's limits (tools/art/finals.ts): a matte leaves a figure, and no stray piece at
 * the canvas's edge (the generator's opaque block in a corner, pilot 1); every pose of a character has the canvas the
 * manifest gives, so a pose swap does not move or rescale it; a figure faces the way the game's table says it is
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

// ---- one verdict for a batch ------------------------------------------------------------------------------------

export type Part = "hue" | "vibrancy" | "busyness" | "coverage" | "consistency" | "weather" | "likeness";

/** Which parts decide the batch's verdict. Weather and likeness are lists: they never fail it. */
export const DECIDES: Readonly<Record<Part, boolean>> = { hue: true, vibrancy: true, busyness: true, coverage: true, consistency: true, weather: false, likeness: false };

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
