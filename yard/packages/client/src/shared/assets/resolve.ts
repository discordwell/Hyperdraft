// The placeholder loader (SPEC §10): resolves a catalog key to the best image
// on disk, real art first (its own, then its parent's), then the skin's
// stand-in, then a drawing made in code (characters and plates in src/assets/,
// the rest in draw/). Every image the client shows comes through
// `resolveAsset`; nothing else builds an art path.

import type { CardSymbol, Content } from "@yard/core";
import type { ArtManifest, ArtStatus, CatalogRow, HubManifest, ManifestPerson, Polygon } from "./catalog.ts";
import { artIdOf, parseManifest } from "./catalog.ts";
import { CATALOG } from "./catalog.gen.ts";
import { HASHES, MANIFEST, fileAt } from "./carried.ts";
import { emblemSvg } from "./draw/emblem.ts";
import { motifSvg } from "./draw/motif.ts";
import { dutySvg, panelSvg } from "./draw/plate.ts";
import { hubSvg } from "./draw/hub.ts";
import { stagePropSvg } from "./draw/stage-props.ts";
import { svgUrl } from "./draw/seed.ts";
import { personBustSvg, personFigureSvg } from "../../assets/busts.ts";
import { ALT_FIGURES, DRAWN_AS_ENEMY, FIGURES, WEARS } from "../../assets/cast.ts";
import { figureSvg } from "../../assets/figures.ts";
import { actPlateSvg, casePlateSvg, districtPlateSvg } from "../../assets/plates.ts";
import type { DistrictId } from "../../assets/settings.ts";
import { skin } from "../theme/skin.ts";

export type AssetStatus = "real" | "standin" | "drawn";

export type Resolved = {
  readonly row: CatalogRow;
  readonly status: AssetStatus;
  /** A URL relative to the page, or a data URL for a drawing; null for a key with nothing to draw (a Scene without an image). */
  readonly url: string | null;
};

const rows = new Map<string, CatalogRow>(CATALOG.map((r) => [r.key, r]));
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
  fetchManifest: () => Promise<unknown> = async () => MANIFEST ?? (await fetchJson("manifest.json")),
): Promise<void> {
  content = c;
  drawn.clear();
  const [s, m] = await Promise.all([fetchStatus(), fetchManifest()]);
  status = s ?? { style: skin.art, source: null, real: {}, standins: {} };
  manifest = parseManifest(m);
}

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
  return manifest?.people[who] ?? manifest?.people[WEARS[who] ?? ""];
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

/**
 * The figure a cast enemy is drawn as (art top-up 3, 2026-12-05): an enemy shown under name `cast` takes the first
 * figure the finals' manifest lists for it (`casts[enemy][cast]`) that no other standing enemy is drawn as (`taken`)
 * and whose idle is on disk; one shown under no name takes a stranger's (`STRANGERS`); null when there is none, and it
 * is drawn as its own kind.
 */
export function castFigure(enemy: string, cast: string | null, taken: ReadonlySet<string>): string | null {
  if (manifest === null) return null;
  const free = (figs: readonly string[] | undefined) => figs?.find((f) => !taken.has(f) && status.real[`char.${f}.idle`] !== undefined) ?? null;
  if (cast === null) return free(manifest.casts[enemy]?.[STRANGERS]);
  // One person is one figure whatever enemy shows them (screen look 5, defect 5, 2026-12-05: Stanley Kowalczyk as a
  // Pickpocket and Fritz Haller as a Mugger were the generic figures, though each has his own painting as a Debtor). A
  // name with several figures ("a yard man") is a kind of person, not one, and stays its own enemy's.
  return free(manifest.casts[enemy]?.[cast]) ?? free(Object.values(manifest.casts).find((names) => names[cast]?.length === 1)?.[cast]);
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

function drawing(row: CatalogRow, act: number): string | null {
  const cacheKey = `${row.key}@${act}`;
  const hit = drawn.get(cacheKey);
  if (hit !== undefined) return hit;
  let svg: string | null = null;
  switch (row.kind) {
    case "char":
      svg = figureSvg(row.contentId, row.role ?? "bruiser", row.pose ?? "idle", row.act ?? act);
      break;
    case "person": {
      const enemy = DRAWN_AS_ENEMY[row.contentId];
      const drawable = (FIGURES as readonly string[]).includes(row.contentId) || (ALT_FIGURES as readonly string[]).includes(row.contentId);
      // The stations' figures (catalog HUB_FIGURES) have no drawing: the bust stands in for them (hub/city.ts figureOf).
      svg = enemy !== undefined ? figureSvg(enemy, "minion", "idle", act) : drawable ? personFigureSvg(row.contentId as (typeof FIGURES)[number], row.facing, act) : null;
      break;
    }
    case "bust":
      svg = personBustSvg(row.contentId, act);
      break;
    case "bgCase":
      svg = casePlateSvg(row.contentId, row.act ?? act);
      break;
    case "bgDistrict":
      svg = districtPlateSvg(row.contentId as DistrictId, act);
      break;
    case "bgAct":
      svg = actPlateSvg(row.act ?? act);
      break;
    case "scene":
      svg = null;
      break;
    case "fx":
      svg = stagePropSvg(row.contentId);
      break;
    case "card": {
      const def = content?.cards[row.contentId as keyof Content["cards"]];
      const symbols: readonly CardSymbol[] = def === undefined || def.type === "junk" ? [] : def.symbols;
      svg = def === undefined ? null : motifSvg(def, symbols, act);
      break;
    }
    case "relic": {
      const def = content?.relics[row.contentId as keyof Content["relics"]];
      svg = def === undefined ? null : emblemSvg(def, act);
      break;
    }
    case "panel":
      svg = panelSvg(row.contentId);
      break;
    case "duty":
      svg = dutySvg(row.contentId);
      break;
    case "hub":
      svg = hubSvg(row.key);
      break;
  }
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
  const p = new Promise<Measured>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      const w = img.naturalWidth || 100;
      const h = img.naturalHeight || 200;
      const scale = Math.min(1, 256 / Math.max(w, h));
      const cw = Math.max(1, Math.round(w * scale));
      const ch = Math.max(1, Math.round(h * scale));
      const canvas = document.createElement("canvas");
      canvas.width = cw;
      canvas.height = ch;
      const g = canvas.getContext("2d", { willReadFrequently: true });
      if (g === null) return resolve({ width: w, height: h, top: 0, bottom: h, left: 0, right: w });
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
      if (top > bottom) resolve({ width: w, height: h, top: 0, bottom: h, left: 0, right: w });
      else resolve({ width: w, height: h, top: top / scale, bottom: (bottom + 1) / scale, left: left / scale, right: (right + 1) / scale });
    };
    img.onerror = () => {
      assetErrors.push(`failed to load ${url.startsWith("data:") ? "a drawing" : url}`);
      reject(new Error(`failed to load ${url}`));
    };
    img.src = url;
  });
  measured.set(url, p);
  return p;
}
