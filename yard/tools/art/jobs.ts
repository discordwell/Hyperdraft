// The images a game needs, as jobs `codex_image.py batch` can run: one per picture of the game's tables that is made
// rather than derived, each with its file, size, transparency, status on disk and a prompt. The tables are the game's
// (tools/art/catalog.ts reads them through its manifest); this file holds what every game shares: the job's shape, the
// prompt grammar of cards and relics, the order (model sheets first, in their own file, because every pose passes its
// character's sheet by path), the status read from disk, and the amendments a looker's reject writes.

import { existsSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import type { Recipe } from "./packets.ts";

/** Where a picture's image stands, read from disk: finished art, a raw generation waiting for its matte, the style's stand-in, or the code drawing. */
export type Status = "real" | "generated" | "standin" | "drawn";

/**
 * What a picture is for, as the art plan counts it (DESIGN 7.2): a figure's pose or a person's figure, a person's face,
 * a card, a relic, a place, a panel, a model sheet the poses are painted from, or anything else the game paints (the
 * screens between cases, a tile, a composite's part).
 */
export type Need = "figure" | "face" | "card" | "relic" | "place" | "panel" | "sheet" | "other";
export const NEEDS: readonly Need[] = ["figure", "face", "card", "relic", "place", "panel", "sheet", "other"];

export type Job = {
  readonly key: string;
  readonly kind: string;
  /** The finished file's name, as the client's art sync looks for it in the art folder. */
  readonly file: string;
  /** The finished image's size in pixels. The generation's canvas is the nearest the tool makes; the prompt asks for the layout. */
  readonly size: readonly [number, number];
  readonly transparent: boolean;
  readonly status: Status;
  readonly prompt: string;
  /** Where batch writes the raw image, relative to the jobs file. */
  readonly out: string;
  readonly refs?: readonly string[];
};

export type Skipped = { readonly key: string; readonly file: string; readonly status: Status; readonly why: string };

export type ArtPaths = {
  /** The folder the jobs files are written to. */
  readonly jobsDir: string;
  /** Where batch writes raw images. */
  readonly rawDir: string;
  /** Finished art, the folder the client's art sync copies from. */
  readonly finalDir: string;
  /** The style's stand-ins (`locked/`, with `recolour/` inside). */
  readonly lockedDir: string;
  /** Raw images set aside (redo.py reject); when absent, `rejected/<style>` beside `raw/<style>`. */
  readonly rejectedDir?: string;
};

/** The picture briefs (a game's art/subjects/cards.json and relics.json): content id to what the picture shows. */
export type Subjects = { readonly card: Readonly<Record<string, string>>; readonly relic: Readonly<Record<string, string>> };
export const NO_SUBJECTS: Subjects = { card: {}, relic: {} };

/**
 * A change to one image's prompt (a game's art/amendments.json), written when a looker rejected what the tables' own
 * words made, so the prompt of record is the one that worked. `why` is the reject it answers. `pose` replaces a figure's
 * pose words (facing included); `sheets` passes the model sheets of the cast members a card shows (the game's tables
 * read it); `replace` swaps text in the finished prompt, each `from` found exactly once.
 */
export type Amendment = {
  readonly why: string;
  readonly pose?: string;
  readonly sheets?: readonly string[];
  readonly replace?: readonly { readonly from: string; readonly to: string }[];
};
/** One style's amendments, by catalog key. */
export type Amendments = Readonly<Record<string, Amendment>>;

/** For cards and relics: which ids still have no brief, and which briefs name an id content lacks. */
export type BriefCount = { readonly total: number; readonly missing: readonly string[]; readonly unknown: readonly string[] };
export const countBriefs = (have: Readonly<Record<string, string>>, ids: readonly string[]): BriefCount => ({
  total: ids.length,
  missing: ids.filter((id) => have[id] === undefined),
  unknown: Object.keys(have).filter((id) => !ids.includes(id)),
});

export type ArtCatalog = {
  readonly sheets: readonly Job[];
  readonly jobs: readonly Job[];
  readonly skipped: readonly Skipped[];
  readonly briefs: { readonly card: BriefCount; readonly relic: BriefCount };
  readonly notes: readonly string[];
};

// ---------------------------------------------------------------------------
// What a game's tables give

/** A picture a prompt passes by path: one of the style's raw images, or one set aside (redo.py reject). */
export type Ref = { readonly raw: string } | { readonly rejected: string };

/** One picture to make, its prompt in parts. The engine joins `head`, the pose line and `body`, dropping empty lines. */
export type Picture = {
  readonly key: string;
  readonly kind: string;
  readonly need: Need;
  /** The finished file's name without extension; the raw image is `<file>.png` unless `out` says otherwise. */
  readonly file: string;
  readonly size: readonly [number, number];
  readonly transparent: boolean;
  readonly head: readonly string[];
  /** The pose's words, written `Pose: <words>.` after `head`; an amendment's `pose` replaces them. */
  readonly pose?: string;
  readonly body: readonly string[];
  readonly refs?: readonly Ref[];
  /** Where batch writes the raw image, under the raw folder. */
  readonly out?: string;
  /** How its status is read: "final" (a row: the finals, then the raw image, then a stand-in) or "raw" (a model sheet, a composite's part: its raw image alone). */
  readonly from?: "final" | "raw";
  readonly standin?: string | null;
};

/** A picture the game shows but does not make here: another's picture shows for it, or there is nothing to paint it from yet. */
export type Skip = {
  readonly key: string;
  readonly kind: string;
  readonly need: Need;
  readonly file: string;
  readonly skip: string;
  /**
   * Why it is not made, as the art plan counts it: "shown", another's picture shows for it; "none", there is nothing to
   * paint (not wanted); "waiting", wanted, with no words to paint it from yet. "shown" with a `parentFile`, else "waiting".
   */
  readonly as?: "shown" | "none" | "waiting";
  /** The file of the picture shown in its place, whose finished art makes this one real. */
  readonly parentFile?: string | null;
  readonly standin?: string | null;
};

/** How the art plan counts a skip. */
export const skipAs = (s: Skip): "shown" | "none" | "waiting" => s.as ?? (s.parentFile != null ? "shown" : "waiting");

export const isSkip = (p: Picture | Skip): p is Skip => "skip" in p;

/** Something a game draws in code and never generates (DESIGN 7.1, L38): what and why, printed with the plan. */
export type Drawn = { readonly what: string; readonly why: string };

/** A game's tables for one style: every picture in order, the model sheets made first, and what the run prints. */
export type ArtTables = {
  readonly sheets: readonly Picture[];
  readonly pictures: readonly (Picture | Skip)[];
  readonly briefs: { readonly card: BriefCount; readonly relic: BriefCount };
  readonly notes: readonly string[];
  /** Drawn in code (L38). */
  readonly drawn: readonly Drawn[];
  /** Files written beside the jobs, by name (the first game's hub.json). */
  readonly files?: Readonly<Record<string, unknown>>;
};

// ---------------------------------------------------------------------------
// Sizes: the tool's portrait, landscape and square canvases; a plate at the tool's 16:9 (a first packet's backgrounds
// came back 1672 by 941); a card strip at a card face's 3:1 art window.

export const SIZE = {
  portrait: [1024, 1536],
  landscape: [1536, 1024],
  square: [1024, 1024],
  plate: [1672, 941],
  card: [1536, 512],
} as const;

export const sentence = (s: string): string => {
  const t = s.trim();
  return /[.!?"]$/.test(t) ? t : `${t}.`;
};
export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * A card's picture is cut to a window from its centre (a 2:1 window, or a 3:1 strip when long text shrinks it), and
 * the tool returns 3:1, 2:1 and 16:9 canvases for the same request. The middle two-thirds of the width and the middle
 * half of the height is what both windows keep on every one of them: "the middle third of the picture's height" alone
 * lost eight cards' named things to the 2:1 window's sides or the 3:1 strip's top and bottom.
 */
export const CARD_FRAME = (subject: string, game: string): string =>
  sentence(`A card illustration for ${game}, wide landscape format, with everything that matters in the middle of the picture, inside the middle two-thirds of its width and the middle half of its height, which is all the card shows: ${subject}`);
export const CARD_ACCENT = "one small detail at the centre of the picture";

export const ICON_FRAME = (subject: string): string => sentence(`A single object on its own for a game icon, centred, filling about 70% of a square canvas: ${subject}`);
export const ICON_ACCENT = "one small detail of the object";

/** A brief's closing sentence that names the ground behind its subject ("The ground behind them is a clear signal red."). */
export const GROUND_SENTENCE = /\s*The ground behind (?:it|them|him|her) is [^.]*\.\s*$/;

/** A card's picture: its subject in the card frame, with the model sheets of the cast it shows passed by path. */
export function cardPicture(
  c: { readonly key: string; readonly file: string; readonly subject: string; readonly game: string; readonly sheets?: readonly { readonly who: string; readonly file: string }[] },
  recipe: Recipe,
): Picture {
  const sheets = c.sheets ?? [];
  return {
    key: c.key,
    kind: "card",
    need: "card",
    file: c.file,
    size: SIZE.card,
    transparent: false,
    head: [sheetsReference(recipe, sheets.map((s) => s.who)), CARD_FRAME(c.subject, c.game)],
    body: [...recipe.style("card", 1, { hero: false, accent: CARD_ACCENT }), recipe.framing],
    ...(sheets.length > 0 ? { refs: sheets.map((s) => ({ raw: s.file })) } : {}),
  };
}

export const ORDINAL = ["first", "second", "third", "fourth", "fifth"] as const;

/** The reference sentence for the model sheets a picture passes, in order: the packet's own for one, the same words in the plural for several. */
export function sheetsReference(recipe: Recipe, whos: readonly string[]): string {
  if (whos.length <= 1) return whos.length === 0 ? "" : recipe.reference(whos[0]!);
  if (whos.length > ORDINAL.length) throw new Error(`a picture passes ${whos.length} model sheets; the reference sentence names at most ${ORDINAL.length}`);
  const named = whos.map((w, i) => `the ${ORDINAL[i]} shows the ${w}`).join(", ");
  return `The reference images are character model sheets, each showing one character from the front, in three-quarter view and in profile: ${named}. Draw those same characters, each matching that character's face, hair, hat, clothes, props, colours and proportions exactly. This is a new image, not an edit of the references.`;
}

/** A relic's picture: one object on a clear ground (a brief's ground sentence would contradict the last line, so it goes). */
export function relicPicture(r: { readonly key: string; readonly file: string; readonly subject: string }, recipe: Recipe): Picture {
  const subject = r.subject.replace(GROUND_SENTENCE, "");
  const frame = recipe.cleared === null ? ICON_FRAME(subject) : `${recipe.cleared.objectFrame} Object: ${sentence(cap(subject))}`;
  return {
    key: r.key,
    kind: "relic",
    need: "relic",
    file: r.file,
    size: SIZE.square,
    transparent: true,
    head: [frame],
    body: [...recipe.style("icon", 1, { hero: false, accent: ICON_ACCENT }), recipe.objectBackground],
  };
}

/** A logo's picture: one mark with its lettering on a clear ground, cut out as an icon is. */
export function logoPicture(g: { readonly key: string; readonly file: string; readonly subject: string; readonly game: string }, recipe: Recipe): Picture {
  return {
    key: g.key,
    kind: "logo",
    need: "other",
    file: g.file,
    size: SIZE.landscape,
    transparent: true,
    head: [sentence(`A logo for ${g.game}, one mark and its lettering on their own, centred, filling about 80% of a wide canvas: ${g.subject}`)],
    body: [...recipe.style("icon", 1, { hero: false, accent: ICON_ACCENT }), recipe.objectBackground],
  };
}

// ---------------------------------------------------------------------------
// The engine

/** The folder raw images set aside go to: the paths' own, or `rejected/<style>` beside `raw/<style>`. */
export const rejectedDir = (paths: ArtPaths): string => paths.rejectedDir ?? join(dirname(dirname(paths.rawDir)), "rejected", basename(paths.rawDir));

function statusOf(p: Picture | Skip, paths: ArtPaths): Status {
  const has = (dir: string, file: string): boolean => existsSync(join(dir, `${file}.webp`)) || existsSync(join(dir, `${file}.png`));
  if (!isSkip(p) && p.from === "raw") return existsSync(join(paths.rawDir, p.out ?? `${p.file}.png`)) ? "generated" : "drawn";
  if (has(paths.finalDir, p.file)) return "real";
  if (isSkip(p) && p.parentFile != null && has(paths.finalDir, p.parentFile)) return "real";
  if (has(paths.rawDir, p.file)) return "generated";
  const standin = p.standin ?? null;
  if (standin !== null && (has(paths.lockedDir, standin) || has(join(paths.lockedDir, "recolour"), standin))) return "standin";
  return "drawn";
}

/** Every picture of a game's tables as batch jobs, the model sheets apart and first. */
export function buildArtCatalog(o: { readonly tables: ArtTables; readonly paths: ArtPaths; readonly amendments?: Amendments }): ArtCatalog {
  const { tables, paths } = o;
  const amends = o.amendments ?? {};
  const rel = (r: Ref): string => relative(paths.jobsDir, "raw" in r ? join(paths.rawDir, r.raw) : join(rejectedDir(paths), r.rejected));
  const amended = (key: string, text: string): string =>
    (amends[key]?.replace ?? []).reduce((p, r) => {
      const n = p.split(r.from).length - 1;
      if (n !== 1) throw new Error(`amendments.json: ${key} replaces "${r.from}", which occurs ${n} times in its prompt, not once`);
      return p.replace(r.from, () => r.to);
    }, text);
  const toJob = (p: Picture): Job => {
    const pose = p.pose === undefined ? [] : [`Pose: ${amends[p.key]?.pose ?? p.pose}.`];
    const prompt = [...p.head, ...pose, ...p.body].filter((l) => l.length > 0).join("\n");
    const out = p.out ?? `${p.file}.png`;
    return {
      key: p.key,
      kind: p.kind,
      file: `${p.file}.png`,
      size: p.size,
      transparent: p.transparent,
      status: statusOf(p, paths),
      prompt: amended(p.key, prompt),
      out: relative(paths.jobsDir, join(paths.rawDir, out)),
      ...(p.refs === undefined ? {} : { refs: p.refs.map(rel) }),
    };
  };
  const sheets = tables.sheets.map(toJob);
  const jobs: Job[] = [];
  const skipped: Skipped[] = [];
  for (const p of tables.pictures) {
    if (isSkip(p)) skipped.push({ key: p.key, file: p.file, status: statusOf(p, paths), why: p.skip });
    else jobs.push(toJob(p));
  }
  const made = new Map<string, Picture>(tables.pictures.filter((p): p is Picture => !isSkip(p)).map((p) => [p.key, p]));
  const waiting: string[] = [];
  for (const [key, a] of Object.entries(amends)) {
    const p = made.get(key);
    // An amendment for a picture not made here waits: content may have dropped the card it amends, or not added it yet.
    // It is listed, never fatal, so a change in another lane cannot stop the art lane's catalog.
    if (p === undefined) {
      waiting.push(key);
      continue;
    }
    if (a.pose !== undefined && p.pose === undefined) throw new Error(`amendments.json: ${key} amends a pose, but it is a ${p.kind}, which has none`);
    if (a.sheets !== undefined && p.need !== "card") throw new Error(`amendments.json: ${key} passes sheets, which only a card takes, but it is a ${p.kind}`);
  }
  const notes = [...tables.notes, ...(waiting.length === 0 ? [] : [`amendments for pictures this catalog does not make, kept for when it does: ${waiting.join(", ")}`])];
  return { sheets, jobs, skipped, briefs: tables.briefs, notes };
}
