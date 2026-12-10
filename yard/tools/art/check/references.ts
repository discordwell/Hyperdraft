// A game's references as the art check reads them (`references/<game>.json`, rules.ts `References`): read and checked
// at the boundary, and made from what a game's own stages measured.
//
// Two kinds of file come in. A research stage measures its references with the art check's own measure.py before any
// style is picked (the second game's `docs/yard/<game>/research/references/references.json`, written by its
// measure_refs.py: `refs`, each with its pictures and their measures, and a `summary` that weighs references alike).
// A style stage leaves a file already in the art check's shape, with the picked style, the screens the owner accepted
// and the palettes set aside. `record.ts --game <id> --from <file> [--from <file>]` reads them in order; a later
// file's parts that are not empty replace an earlier file's.

import type { Band, Colour } from "./pixels.ts";
import { BANDS } from "./pixels.ts";
import type { References, Source, Spread } from "./rules.ts";

export class ReferencesError extends Error {
  override name = "ReferencesError";
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

function spreadOf(v: unknown, what: string): Spread {
  if (!isObj(v) || !["mean", "p10", "median", "p90"].every((k) => typeof v[k] === "number")) throw new ReferencesError(`${what} is not a spread (mean, p10, median, p90)`);
  return { mean: v["mean"] as number, p10: v["p10"] as number, median: v["median"] as number, p90: v["p90"] as number };
}

function bandsOf(v: unknown, what: string): Readonly<Record<Band, Spread>> {
  if (!isObj(v)) throw new ReferencesError(`${what} is not a table of the twelve hue bands`);
  return Object.fromEntries(BANDS.map((b) => [b, spreadOf(v[b], `${what}.${b}`)])) as Record<Band, Spread>;
}

/** A part a style stage may leave out: null or absent stays empty; anything else must be an object. */
function optional<T>(v: unknown, what: string): T | null {
  if (v === undefined || v === null) return null;
  if (!isObj(v)) throw new ReferencesError(`${what} must be an object or null`);
  return v as T;
}

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isNumTable = (v: unknown): v is Record<string, number> => isObj(v) && Object.values(v).every(isNum);

/** Composed screens' anchors (`accepted.screens`, `accepted.scenes`), checked: every width they name has its reading. */
function anchorsOf(s: unknown, what: string, writes: string): void {
  if (s === undefined) return;
  if (!isObj(s) || typeof s["method"] !== "string" || !isNum(s["hues"]) || !isNumTable(s["edgeBandAt"]) || !Array.isArray(s["widths"]) || !Array.isArray(s["files"]))
    throw new ReferencesError(`${what} must hold method, widths, files, hues and edgeBandAt (record.ts ${writes} writes it)`);
  const missing = (s["widths"] as unknown[]).filter((w) => !isNum((s["edgeBandAt"] as Record<string, number>)[String(w)]));
  if (missing.length > 0) throw new ReferencesError(`${what} names widths ${missing.join(", ")} with no reading in edgeBandAt`);
}

/** The picked block, with the style's own scenes checked where they are given. */
function pickedOf(v: unknown): References["picked"] {
  const p = optional<NonNullable<References["picked"]>>(v, "picked");
  if (p === null) return null;
  const s = p.scenes as unknown;
  if (s !== undefined && (!isObj(s) || typeof s["method"] !== "string" || !isNum(s["hues"]) || !Array.isArray(s["files"])))
    throw new ReferencesError("picked.scenes must hold method, files and hues (record.ts --style-scenes writes it)");
  return p;
}

/** The accepted block, with its composed screens' anchors, its scenes' and its outline line checked where they are given. */
function acceptedOf(v: unknown): References["accepted"] {
  const a = optional<NonNullable<References["accepted"]>>(v, "accepted");
  if (a === null) return null;
  anchorsOf(a.screens as unknown, "accepted.screens", "--screens");
  anchorsOf(a.scenes as unknown, "accepted.scenes", "--scenes");
  const o = a.outline as unknown;
  if (o !== undefined && (!isObj(o) || typeof o["method"] !== "string" || !isNum(o["dE"]) || !isNum(o["median"]) || !isNum(o["under"]) || !Array.isArray(o["figures"])))
    throw new ReferencesError("accepted.outline must hold method, dE, median, under and figures (record.ts --outline writes it)");
  return a;
}

/**
 * A references file in the art check's shape, checked: the parts every check reads (the summary's bands, red plus
 * orange, chroma and strong colour) must be there; the parts only a style stage or the owner gives may be null.
 */
export function parseReferences(raw: unknown, shown: string): References {
  const bad = (why: string): never => {
    throw new ReferencesError(`${shown}: ${why}`);
  };
  if (!isObj(raw)) return bad("not an object");
  if (typeof raw["game"] !== "string" || raw["game"] === "") bad("game must name the game");
  if (typeof raw["method"] !== "string") bad("method must be measure.py's hash");
  const covers = raw["covers"];
  if (!isObj(covers) || !Array.isArray(covers["sources"]) || !Array.isArray(covers["measures"])) return bad("covers must hold sources and measures");
  const s = raw["summary"];
  if (!isObj(s) || typeof s["n"] !== "number") return bad("summary must hold n and the spreads");
  try {
    const summary: References["summary"] = {
      n: s["n"] as number,
      bands: bandsOf(s["bands"], "summary.bands"),
      redOrange: spreadOf(s["redOrange"], "summary.redOrange"),
      chroma: spreadOf(s["chroma"], "summary.chroma"),
      saturated: spreadOf(s["saturated"], "summary.saturated"),
      ...(s["black"] === undefined ? {} : { black: spreadOf(s["black"], "summary.black") }),
    };
    const crop = covers["crop"];
    if (crop !== null && crop !== undefined && !(Array.isArray(crop) && crop.length === 4 && crop.every((x) => typeof x === "number"))) bad("covers.crop must be four numbers or null");
    return {
      game: raw["game"] as string,
      method: raw["method"] as string,
      named: optional<References["named"]>(raw["named"], "named"),
      covers: {
        what: typeof covers["what"] === "string" ? covers["what"] : "",
        crop: (crop ?? null) as References["covers"]["crop"],
        sources: covers["sources"] as Source[],
        measures: covers["measures"] as References["covers"]["measures"],
      },
      summary,
      picked: pickedOf(raw["picked"]),
      accepted: acceptedOf(raw["accepted"]),
      discarded: Array.isArray(raw["discarded"]) ? (raw["discarded"] as References["discarded"]) : [],
    };
  } catch (e) {
    return bad(e instanceof Error ? e.message : String(e));
  }
}

// ---- a research stage's measures -------------------------------------------------------------------------------------

type MeasuredSource = { readonly kind: "steam"; readonly appid: number; readonly id: number; readonly file: string } | { readonly kind: "commons"; readonly title: string } | { readonly kind: "page"; readonly image: string };
type MeasuredRef = { readonly id: string; readonly name: string; readonly family: string; readonly pictures: readonly { readonly source: MeasuredSource; readonly colour: Colour }[] };
type Measured = { readonly method: string; readonly refs: readonly MeasuredRef[]; readonly summary: Record<string, unknown> };

/** Whether a file is a research stage's measures (references with their pictures) rather than the art check's shape. */
export const isMeasured = (raw: unknown): boolean => isObj(raw) && Array.isArray(raw["refs"]) && isObj(raw["summary"]);

/** A picture's source by name only: a page's picture by its file name, never the address it was fetched from. */
function sourceOf(ref: MeasuredRef, s: MeasuredSource): Source {
  if (s.kind === "steam") return { file: s.file, ref: ref.id, store: { appid: s.appid, id: s.id } };
  if (s.kind === "commons") return { file: s.title.replace(/^File:/, ""), ref: ref.id, commons: s.title };
  const file = decodeURIComponent(s.image.split("?")[0]!.split("/").pop() ?? "");
  return { file, ref: ref.id, page: ref.name };
}

/**
 * The art check's references from a research stage's measures: every picture's source and colour, the summary as the
 * research measured it (each reference weighed alike), and the parts only a style stage or the owner gives left empty.
 */
export function fromMeasured(raw: unknown, game: string, shown: string): References {
  if (!isMeasured(raw)) throw new ReferencesError(`${shown}: not a research stage's measures (refs and a summary)`);
  const m = raw as Measured;
  if (typeof m.method !== "string") throw new ReferencesError(`${shown}: method must be measure.py's hash`);
  const pictures = m.refs.flatMap((r) => r.pictures.map((p) => ({ ref: r, p })));
  const families = [...new Set(m.refs.map((r) => r.family))];
  const art = parseReferences(
    {
      game,
      method: m.method,
      named: null,
      covers: {
        what: `${m.refs.length} references in ${families.length} families (${families.join("; ")}), ${pictures.length} pictures measured whole; each reference's pictures weighed alike, and the summary weighs the references alike, as the research measured them`,
        crop: null,
        sources: pictures.map(({ ref, p }) => sourceOf(ref, p.source)),
        measures: pictures.map(({ ref, p }) => ({ file: sourceOf(ref, p.source).file, colour: p.colour })),
      },
      summary: m.summary,
      picked: null,
      accepted: null,
      discarded: [],
    },
    shown,
  );
  return art;
}

/** A file of either kind, as the art check's references of `game`. */
export const asReferences = (raw: unknown, game: string, shown: string): References => (isMeasured(raw) ? fromMeasured(raw, game, shown) : parseReferences(isObj(raw) ? { ...raw, game } : raw, shown));

/**
 * Earlier files first: each later file's parts that are not empty replace the earlier ones. The measures, their summary
 * and the method that made them go together.
 */
export function mergeReferences(files: readonly References[]): References {
  if (files.length === 0) throw new ReferencesError("no references to record");
  return files.slice(1).reduce<References>((a, b) => {
    const measured = b.covers.measures.length > 0;
    return {
      game: b.game,
      method: measured ? b.method : a.method,
      named: b.named ?? a.named,
      covers: measured ? b.covers : a.covers,
      summary: measured ? b.summary : a.summary,
      picked: b.picked ?? a.picked,
      accepted: b.accepted ?? a.accepted,
      discarded: b.discarded.length > 0 ? b.discarded : a.discarded,
    };
  }, files[0]!);
}

/** The file as written: one JSON value, one space a level, as four-dollars.json is. */
export const referencesText = (r: References): string => `${JSON.stringify(r, null, 1)}\n`;
