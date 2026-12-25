// The placeholder loader (SPEC §10): resolves a catalog key to the best image
// on disk, real art first (its own, then its parent's), then the skin's
// stand-in, then a drawing made in code (characters and plates in src/assets/,
// the rest in draw/). Every image the client shows comes through
// `resolveAsset`; nothing else builds an art path.

import type { Content } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { ArtManifest, ArtStatus, CatalogRow, HubManifest, ManifestPerson, Polygon } from "./catalog.ts";
import { artIdOf, buildCatalog, parseManifest, peopleOf, selvesOf, standsAsHimself } from "./catalog.ts";
import { HASHES, fileAt } from "./carried.ts";
import { svgUrl } from "./draw/seed.ts";
import { KNOWN } from "./known.ts";
import { picture } from "./retry.ts";
import type { Tables } from "./tables.ts";
import { add } from "./tables.ts";
import { CAST_AS, WEARS } from "../../assets/cast.ts";
import { skin } from "../theme/skin.ts";

export type AssetStatus = "real" | "standin" | "drawn";

export type Resolved = {
  readonly row: CatalogRow;
  readonly status: AssetStatus;
  /** A URL relative to the page, or a data URL for a drawing; null for a key with nothing to draw (a Scene without an image). */
  readonly url: string | null;
};

/** Made here from the content, as catalog.gen.ts is: the list itself would be 16 KB of the page's script. */
const rows = new Map<string, CatalogRow>(buildCatalog(noir.content).map((r) => [r.key, r]));
let content: Content | null = null;
let status: ArtStatus = { style: skin.art, source: null, real: {}, standins: {} };
let manifest: ArtManifest | null = null;
const drawn = new Map<string, string>();
/** Failed loads and unknown keys, for `__yard.errors()`. */
export const assetErrors: string[] = [];

/** The folder of the skin's art style, relative to the page. */
export function artBase(): string {
  return `art/${skin.art}/`;
}

/** What a build carries of the art (carried.ts), or null where the page has to ask. */
function carriedStatus(): ArtStatus | null {
  const real: Record<string, string> = {};
  const standins: Record<string, string> = {};
  for (const path of Object.keys(HASHES)) {
    if (!path.startsWith(artBase())) continue;
    const file = path.slice(artBase().length);
    const [into, name] = file.startsWith("standin/") ? [standins, file.slice("standin/".length)] : [real, file];
    into[name.replace(/\.\w+$/, "")] = name;
  }
  return Object.keys(real).length === 0 ? null : { style: skin.art, source: "the build", real, standins };
}

/**
 * Learns which pictures there are and how the art measured them: from the build itself where it carries them, else from
 * the status file and the finals' manifest scripts/sync-art.ts wrote. Without a status every key is drawn; without a
 * manifest every figure stands at its role's height (stage/actors.ts).
 */
export async function initAssets(
  c: Content,
  fetchStatus: () => Promise<ArtStatus | null> = async () => carriedStatus() ?? ((await fetchJson("status.json")) as ArtStatus | null),
  fetchManifest: () => Promise<unknown> = async () => KNOWN.manifest ?? (await fetchJson("manifest.json")),
): Promise<void> {
  content = c;
  drawn.clear();
  const [s, m] = await Promise.all([fetchStatus(), fetchManifest()]);
  status = s ?? { style: skin.art, source: null, real: {}, standins: {} };
  manifest = parseManifest(m);
}

/** How often the page has learnt of more pictures: whoever draws by the tables draws again when it changes (App.tsx). */
let learnt = 0;
const ears = new Set<() => void>();
export const timesLearnt = (): number => learnt;
export const onLearnt = (fn: () => void): (() => void) => {
  ears.add(fn);
  return () => void ears.delete(fn);
};

/** The rest of the page's tables has come (parts.ts PICTURES): what was made from the first of them is made again. */
export function learn(rest: readonly Tables[]): void {
  for (const t of rest) add(KNOWN, t);
  rows.clear();
  for (const r of buildCatalog(noir.content)) rows.set(r.key, r);
  status = carriedStatus() ?? status;
  manifest = parseManifest(KNOWN.manifest) ?? manifest;
  drawn.clear();
  learnt++;
  for (const fn of [...ears]) fn();
}

/** Whether every picture of a case is known: the opening's from the start, any other's once the rest of the tables has come. */
export const knowsCase = (id: string): boolean => KNOWN.cases === null || KNOWN.cases.has(id);
/** Whether every picture there is is known. */
export const knowsAll = (): boolean => KNOWN.cases === null;

async function fetchJson(file: string): Promise<unknown> {
  try {
    const r = await fetch(`${artBase()}${file}`, { cache: "no-cache" });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}

/** The finals' manifest: each character's height, canvas, baseline and anchor, and which backgrounds rain. */
export function artManifest(): ArtManifest | null {
  return manifest;
}

/** Whether a key's own painting (or its parent's) is on disk, not a stand-in or a drawing. */
export function isReal(key: string): boolean {
  const row = rows.get(key);
  if (row === undefined) return false;
  return status.real[row.file] !== undefined || (row.parent !== null && status.real[rows.get(row.parent)?.file ?? ""] !== undefined);
}

/** The pictures between cases as the art measured them; empty before they were painted. */
export function hubManifest(): HubManifest {
  return manifest?.hub ?? NO_HUB;
}
const NO_HUB: HubManifest = { map: null, office: null, shops: {} };

/** A bystander's figure in the manifest (rule 184), placed and sized by its own entry. */
export function personEntry(who: string): ManifestPerson | undefined {
  // By the painting he stands in: a guest painted as a fighter too (Ma Mulcahy) is measured among those.
  const [kind, name] = (rows.get(`person/${who}`)?.file ?? "").split(".");
  return (name === undefined ? undefined : kind === "char" ? manifest?.characters[name] : manifest?.people[name]) ?? manifest?.people[who] ?? manifest?.people[WEARS[who] ?? ""];
}

/** The file a key's own painting is, or its parent's where it has none on disk, without its ending. */
export function paintedFile(key: string): string | null {
  const own = rows.get(key);
  const up = own?.parent == null ? undefined : rows.get(own.parent);
  return [own, up].find((r) => r !== undefined && status.real[r.file] !== undefined)?.file ?? null;
}

/**
 * Augie's pose painted facing left, as the finals' manifest lists it (`characters.augie.poses` holds "lips.left") and
 * its file is on disk (`char.augie.lips.left`): its URL, or null. Nothing is mirrored (the maintainer's ruling,
 * 2026-12-03: B's light comes from the upper left), so a step that faces left (core `StepView.faces`) turns him only
 * where this is painted, and draws the pose facing right as it always has where it is not (screen-core-asks item 7).
 */
export function leftFacing(pose: string): string | null {
  if (manifest?.characters["augie"]?.poses.includes(`${pose}.left`) !== true) return null;
  const file = status.real[`char.augie.${pose}.left`];
  return file === undefined ? null : fileAt(`${artBase()}${file}`);
}

/**
 * The poses the finals' manifest lists for a figure's painting beyond its catalog rows and its left-facing ones, each
 * with its file on disk: a contact frame, Augie's guard and stagger, a fall (`defeat`), a second attack (art top-up 4).
 * The stage shows each only where this lists it (the owner, 2026-12-07, BRIEF 5.16); a figure without one moves as before.
 */
export function morePoses(id: string): readonly string[] {
  const art = artIdOf(id);
  return (manifest?.characters[art]?.poses ?? []).filter((p) => !p.endsWith(".left") && !rows.has(`char/${id}/${p}`) && status.real[`char.${art}.${p}`] !== undefined);
}

/** The URL of one of a figure's `morePoses`, or null when the manifest does not list it or its file is not on disk. */
export function morePoseUrl(id: string, pose: string): string | null {
  if (!morePoses(id).includes(pose)) return null;
  return fileAt(`${artBase()}${status.real[`char.${artIdOf(id)}.${pose}`]!}`);
}

/** The pose the stage draws for Augie at a step: the left-facing one where the art has it and the step faces left. */
export function drawnPose(pose: string, faces: "left" | "right"): string {
  return faces === "left" && leftFacing(pose) !== null ? `${pose}.left` : pose;
}

/** The background an encounter stands on: its case's own picture, or its act's. */
export function plateKeyOf(caseId: string, act: number): string {
  return rows.has(`bg/case/${caseId}`) ? `bg/case/${caseId}` : `bg/act/${act}`;
}

/** The catalog key of the picture a fight stands on: its place's own, or without an art row the case's or its act's. */
export const plateOf = (plate: string, caseId: string, act: number): string => (catalogRow(plate) !== null ? plate : plateKeyOf(caseId, act));

/**
 * Whether it rains on a background, as the finals' manifest says (tools/art/finals.ts `raining`). owner 2026-12-03:
 * "if you can do the rain effects for scenes where it's raining I kinda dig it ... we just don't want rain all the
 * time! Occasionally is good!"
 */
export function rainsOn(key: string): boolean {
  return manifest?.raining[key] === true;
}

/** A background's occluders (the finals' manifest), as shares of the unmirrored plate; none until the art cuts them. */
export function occludersOf(key: string): readonly Polygon[] {
  return manifest?.occluders[key] ?? [];
}

/** Every opening the art cut on a background (the finals' manifest `ways`), a content way's or not (the truck's cab window). */
export function manifestOpenings(key: string): readonly Polygon[] {
  return Object.values(manifest?.ways[key] ?? {});
}

/** A way's opening on a background (the finals' manifest `ways`), as shares of the unmirrored plate, or null. */
export function wayOpening(key: string, way: string): Polygon | null {
  return manifest?.ways[key]?.[way] ?? null;
}

/**
 * The manifest's group of strangers' figures for a kind drawn as people: the Debtor's three, painted as "a yard man".
 * The words build (BUILD-WORDS W7, 2026-12-09) took the Debtors' names off their plates, so a Debtor with no name wears
 * a stranger's face, each standing one his own.
 */
const STRANGERS = "a yard man";

/** Somebody seen in a fight: his kind, and the figure he is drawn as where that is not his kind's own. */
export type Seen = { readonly figure: string | null; readonly enemy: string };
const pictureOf = (k: Seen): string => artIdOf(k.figure ?? k.enemy);

/** The figures a name has of its own. One person is one figure whatever enemy shows them (screen look 5, defect 5, 2026-12-05: Stanley Kowalczyk as a Pickpocket and Fritz Haller as a Mugger were the generic figures, though each has his own painting as a Debtor). A name with several figures ("a yard man") is a kind of person, not one, and stays its own enemy's. */
function figuresOf(m: ArtManifest, enemy: string, cast: string): readonly string[] {
  const himself = CAST_AS[cast];
  if (himself !== undefined) return standsAsHimself(himself) ? [himself] : [];
  return [...(m.casts[enemy]?.[cast] ?? []), ...(Object.values(m.casts).find((names) => names[cast]?.length === 1)?.[cast] ?? [])];
}

/**
 * The figure an enemy is drawn as (art top-up 3, 2026-12-05): one shown under a name with figures of its own takes the
 * first of them that nobody else is drawn as (`taken`) and whose idle is on disk, and so does one of a kind of strangers
 * under no name (`STRANGERS`). Any other is the next of the people his kind is drawn as (catalog.ts `peopleOf`), whom the
 * fewest of `taken` are, and round again. Null when he is drawn as his own kind.
 */
export function castFigure(enemy: string, cast: string | null, taken: Iterable<string>): string | null {
  if (manifest === null) return null;
  const drawn = [...taken];
  const figures = cast === null ? (manifest.casts[enemy]?.[STRANGERS] ?? []) : figuresOf(manifest, enemy, cast);
  if (figures.length > 0) return figures.find((f) => !drawn.includes(f) && status.real[`char.${f}.idle`] !== undefined) ?? null;
  const times = (f: string) => drawn.filter((d) => d === f).length;
  const next = peopleOf(enemy).reduce((a, b) => (times(b) < times(a) ? b : a));
  return next === artIdOf(enemy) && selvesOf(enemy).length === 0 ? null : next;
}

/**
 * What tells one new in a fight from those `before` him: a figure none of them has, while there is one, else the coat of the
 * next to wear it (stage/coats.ts): how many wore it before him. One with a figure of his own who comes back is the same man,
 * unless he is `there` still. Regression (2026-12-24): of the beaten nothing was counted, and the next man was the same man.
 */
export function newcomer(enemy: string, cast: string | null, before: readonly Seen[], there: readonly Seen[]): { readonly figure: string | null; readonly coat: number } {
  const again = manifest !== null && cast !== null && figuresOf(manifest, enemy, cast).length > 0;
  const figure = castFigure(enemy, cast, before.map(pictureOf)) ?? (again ? castFigure(enemy, cast, there.map(pictureOf)) : null);
  const drawn = artIdOf(figure ?? enemy);
  return { figure, coat: before.filter((k) => pictureOf(k) === drawn).length };
}

/** Whom the next of a kind is drawn as with `n` of it before him, under no name (`newcomer`): the wiki's rows of a fight. Null for the first, and for one drawn as his own kind. */
export function nthOf(enemy: string, n: number): string | null {
  const before: Seen[] = [];
  while (before.length < n) before.push({ enemy, figure: newcomer(enemy, null, before, []).figure });
  return n === 0 ? null : newcomer(enemy, null, before, []).figure;
}

/** Whether an enemy kind is drawn as the people it is cast as (the manifest lists figures for it): its own face is no one's. */
export function castsFigures(enemy: string): boolean {
  return manifest?.casts[enemy] !== undefined;
}

/** The pictures there are, by name, and the art's manifest, for the checks and the test hooks. */
export function artStatus(): ArtStatus {
  return status;
}

/** Where the real art came from (status.json `source`), for the test hooks. */
export function artSource(): string | null {
  return status.source;
}

export function catalogRow(key: string): CatalogRow | null {
  return rows.get(key) ?? null;
}

function recolour(standin: string, act: number): string {
  if (act === 2 && status.standins[`${standin}_red`] !== undefined) return `${standin}_red`;
  if (act === 3 && status.standins[`${standin}_green`] !== undefined) return `${standin}_green`;
  return standin;
}

/** A catalog row's drawing as SVG, or null where code draws none. */
export type Draws = (row: CatalogRow, act: number, content: Content | null) => string | null;
let draws: Draws | null = null;

/** The drawings in code have come (drawings.ts): until then a key with no painting has no picture. */
export function drawWith(d: Draws): void {
  draws = d;
}

/** Whether a key has no picture only because the drawings have not come: whoever shows it asks for them (parts.ts DRAWINGS). */
export const undrawn = (r: Resolved | null): boolean => draws === null && r !== null && r.url === null && r.row.kind !== "scene";

function drawing(row: CatalogRow, act: number): string | null {
  const cacheKey = `${row.key}@${act}`;
  const hit = drawn.get(cacheKey);
  if (hit !== undefined) return hit;
  const svg = draws?.(row, act, content) ?? null;
  const url = svg === null ? null : svgUrl(svg);
  if (url !== null) drawn.set(cacheKey, url);
  return url;
}

/** The image for a key, in the act's recolour. */
export function resolveAsset(key: string, act: number): Resolved | null {
  const row = rows.get(key);
  if (row === undefined) {
    assetErrors.push(`unknown asset key ${key}`);
    return null;
  }
  const real = status.real[row.file] ?? (row.parent === null ? undefined : status.real[rows.get(row.parent)?.file ?? ""]);
  if (real !== undefined) return { row, status: "real", url: fileAt(`${artBase()}${real}`) };
  // Nothing is mirrored (the maintainer's ruling, 2026-12-03: B's light comes from the upper left in screen space, so
  // every pose is painted facing the way it is shown). A stand-in that faces the wrong way is drawn in code instead.
  if (row.standin !== null && row.standinFacing === row.facing) {
    const name = recolour(row.standin, act);
    const file = status.standins[name];
    if (file !== undefined) return { row, status: "standin", url: fileAt(`${artBase()}standin/${file}`) };
  }
  return { row, status: "drawn", url: drawing(row, act) };
}

/** The alpha bounds of an image, measured once at load, so the stage can set feet on the baseline (SPEC §10). */
export type Measured = { readonly width: number; readonly height: number; readonly top: number; readonly bottom: number; readonly left: number; readonly right: number };

const measured = new Map<string, Promise<Measured>>();

export function measureImage(url: string): Promise<Measured> {
  const hit = measured.get(url);
  if (hit !== undefined) return hit;
  const p = picture(url, { decoding: "async" }).then(
    (img): Measured => {
      const w = img.naturalWidth || 100;
      const h = img.naturalHeight || 200;
      const scale = Math.min(1, 256 / Math.max(w, h));
      const cw = Math.max(1, Math.round(w * scale));
      const ch = Math.max(1, Math.round(h * scale));
      const canvas = document.createElement("canvas");
      canvas.width = cw;
      canvas.height = ch;
      const g = canvas.getContext("2d", { willReadFrequently: true });
      if (g === null) return { width: w, height: h, top: 0, bottom: h, left: 0, right: w };
      g.drawImage(img, 0, 0, cw, ch);
      const data = g.getImageData(0, 0, cw, ch).data;
      let top = ch;
      let bottom = 0;
      let left = cw;
      let right = 0;
      for (let y = 0; y < ch; y++)
        for (let x = 0; x < cw; x++)
          if (data[(y * cw + x) * 4 + 3]! > 16) {
            if (y < top) top = y;
            if (y > bottom) bottom = y;
            if (x < left) left = x;
            if (x > right) right = x;
          }
      if (top > bottom) return { width: w, height: h, top: 0, bottom: h, left: 0, right: w };
      return { width: w, height: h, top: top / scale, bottom: (bottom + 1) / scale, left: left / scale, right: (right + 1) / scale };
    },
    (e: unknown) => {
      assetErrors.push(String(e));
      throw e;
    },
  );
  measured.set(url, p);
  return p;
}
