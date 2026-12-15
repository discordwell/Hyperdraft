// A batch: the pictures one art stage made or holds, as files in one folder. A finals folder (`final/<style>`, what
// `pnpm art:finals` writes) has a manifest.json beside its pictures; a raw folder (`raw/<style>`) has the generator's
// pictures and their prompts, and its mattes, when made, sit in `matte/<style>`. A picture's key comes from its file
// name, which is how the catalog and the finals name every picture: `char.augie.idle.webp` is `char/augie/idle`.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import type { MeasureKind } from "./pixels.ts";
import type { BuiltRecord } from "../built/record.ts";
import { RECORD } from "../built/record.ts";

/**
 * `other`: a name the check cannot place (none the catalog uses). No part reads such a picture, so a batch that holds
 * one has not been read whole: the check names it and the batch fails (T6-partial). `screen`: a composed screen, a
 * whole game screen as the player sees it (ground, figures and furniture together), measured whole (screen.py): one
 * named `screen.<name>`, or any picture in a folder named `screens` (where a style or batch stage composes them, and
 * where the stop page shows them). `scene`: a painted picture shown whole on a screen (an intro's picture, an act's
 * close), composed as the player sees it, measured whole as a screen is and held to a scene's own lines (ask
 * T6-scene-line): any picture in a folder named `scenes`, which a `screens` folder beside it brings with it.
 */
export type Kind = "sheet" | "char" | "bust" | "person" | "plate" | "hub" | "card" | "relic" | "panel" | "overlay" | "screen" | "scene" | "other";

/** What part of the game a picture is: the cast (people and enemies), a place, a thing (cards, relics, panels), a composed screen or a scene. */
export type Group = "cast" | "place" | "thing" | "screen" | "scene";

export type Picture = {
  /** The catalog key: `char/augie/idle`, `bust/dot`, `bg/case/night_court`, `card/jab`. */
  readonly key: string;
  /** The file name without its extension, as the catalog names it: `char.augie.idle`. */
  readonly file: string;
  /** The file measured: the matte for a raw figure that has one, else the picture itself. */
  readonly path: string;
  readonly kind: Kind;
  /** The content id it shows: an enemy, person, card or relic id, a case or district. */
  readonly id: string;
  /** A figure's pose, or null. */
  readonly pose: string | null;
};

/** The parts of a finals manifest (tools/art/finals.ts `Manifest`) the art check reads. */
export type BatchManifest = {
  readonly characters: Readonly<Record<string, { readonly facing?: string; readonly canvas?: readonly number[]; readonly baseline?: number; readonly poses?: readonly string[] }>>;
  readonly people: Readonly<Record<string, { readonly facing?: string; readonly canvas?: readonly number[]; readonly baseline?: number }>>;
  readonly backgrounds: Readonly<Record<string, { readonly raining?: boolean }>>;
};

export type Batch = {
  /** A short name for the page: the style's folder name. */
  readonly name: string;
  readonly dir: string;
  readonly pictures: readonly Picture[];
  readonly manifest: BatchManifest | null;
  /** For a built batch, the record the built route writes beside it (`built.json`); null for a painted one. */
  readonly built: BuiltRecord | null;
};

const IMAGE = /\.(png|webp|jpe?g)$/i;

/**
 * Each file head a game's art tables name: the client catalog's kinds (packages/client/src/shared/assets/catalog.ts
 * `AssetKind`) and what the art paints ahead of it, the screens between cases among them (a game's `art/hub.ts`
 * kinds: `piece.<id>`, the ritual pieces, filed as hub pictures are). A close's picture and a lead card's own picture
 * (`close.<case>`, `lead.<id>`, 2026-12-09) are full story pictures, filed as panels are. A logo (`logo.<id>`, a title's
 * or a world body's mark) is a cut-out, filed as an overlay is: read as `other`, three logos painted for the fourth game
 * failed every part that read its finals.
 */
const KIND: Readonly<Record<string, Kind>> = {
  sheet: "sheet", char: "char", bust: "bust", person: "person", bg: "plate", card: "card", relic: "relic", panel: "panel", close: "panel", lead: "panel",
  map: "hub", office: "hub", shop: "hub", dayoff: "hub", hub: "hub", duty: "hub", piece: "hub", fx: "overlay", scene: "overlay", logo: "overlay", screen: "screen",
};

export const GROUP: Readonly<Record<Kind, Group>> = {
  sheet: "cast", char: "cast", bust: "cast", person: "cast", plate: "place", hub: "place", card: "thing", relic: "thing", panel: "thing", overlay: "thing", screen: "screen", scene: "scene", other: "thing",
};

/** How measure.py reads each kind of picture (a composed screen is read by screen.py, which reads it as a plate). */
export const MEASURE_KIND: Readonly<Record<Kind, MeasureKind>> = {
  sheet: "sheet", char: "figure", bust: "figure", person: "figure", plate: "plate", hub: "picture", card: "picture", relic: "picture", panel: "picture", overlay: "picture", screen: "plate", scene: "plate", other: "picture",
};

/** The folder a stage composes its screens in, and every picture in it is one: `<art run>/style/<style>/screens`. */
export const SCREENS_FOLDER = "screens";

/**
 * The folder a stage composes its scenes in, beside its screens, and every picture in it is one: `<art run>/style/<style>/scenes`.
 * Both painted drafts of the third game's T6 round 2 moved their Act 1 close here out of `screens/`, where the screens'
 * figure band would have read it, and nothing read it (ask T6-scene-line): a `screens` folder now reads it with it.
 */
export const SCENES_FOLDER = "scenes";

/** A composed screen's figure mask: `masks/<the screen's file name>` beside it (or the same name as a PNG), or null. */
export function maskOf(screenPath: string): string | null {
  const dir = join(dirname(screenPath), "masks");
  const name = basename(screenPath);
  return [join(dir, name), join(dir, name.replace(IMAGE, ".png"))].find((f) => existsSync(f)) ?? null;
}

/** The style probes' names (`style/<X>/raw`): `bg_alley`, `card_rye`, `detective_sheet`, `hoodlum_idle`. */
const PROBE_POSES = new Set(["idle", "attack", "hit", "punch", "examine", "defeat"]);

function parseProbeName(file: string): Omit<Picture, "path"> | null {
  const m = /^([a-z0-9]+)_([a-z0-9_]+)$/.exec(file);
  if (m === null) return null;
  const [, a, b] = m as unknown as [string, string, string];
  if (a === "bg") return { key: `bg/probe/${b}`, file, kind: "plate", id: b, pose: null };
  if (a === "card") return { key: `card/${b}`, file, kind: "card", id: b, pose: null };
  if (b === "sheet") return { key: `sheet/${a}`, file, kind: "sheet", id: a, pose: null };
  if (PROBE_POSES.has(b)) return { key: `char/${a}/${b}`, file, kind: "char", id: a, pose: b };
  return null;
}

/** A picture's key, kind, content id and pose from its file name (without the extension). */
export function parseName(file: string): Omit<Picture, "path"> {
  const parts = file.split(".");
  const head = parts[0] ?? "";
  if (parts.length === 1) {
    const probe = parseProbeName(file);
    if (probe !== null) return probe;
  }
  const kind = KIND[head] ?? "other";
  if (kind === "screen" && parts.length < 2) return { key: `other/${file}`, file, kind: "other", id: file, pose: null };
  if (kind === "char" && parts.length >= 3) {
    const id = parts[1]!;
    const pose = parts.slice(2).join(".");
    return { key: `char/${id}/${pose}`, file, kind, id, pose };
  }
  if (kind === "plate" && parts.length >= 3) return { key: `bg/${parts[1]}/${parts.slice(2).join(".")}`, file, kind, id: parts.slice(2).join("."), pose: null };
  const id = parts.slice(1).join(".");
  return { key: `${head}/${id}`, file, kind, id, pose: null };
}

/** The matte folder beside a raw folder: `.../raw/<style>` gives `.../matte/<style>`, or null. */
export function matteDirOf(dir: string): string | null {
  const style = basename(dir);
  const up = dirname(dir);
  if (basename(up) !== "raw") return null;
  const m = join(dirname(up), "matte", style);
  return existsSync(m) ? m : null;
}

function readManifest(dir: string): BatchManifest | null {
  const f = join(dir, "manifest.json");
  if (!existsSync(f)) return null;
  const m = JSON.parse(readFileSync(f, "utf8")) as Partial<BatchManifest>;
  return { characters: m.characters ?? {}, people: m.people ?? {}, backgrounds: m.backgrounds ?? {} };
}

export type BatchOptions = {
  readonly name?: string;
  /** File names (without extension) to leave out, as if they were never made. A plant removes pictures this way. */
  readonly drop?: readonly string[];
  /** A manifest to read in place of the folder's own. */
  readonly manifest?: BatchManifest | null;
  /** Pictures read from another file in place of the folder's own, by file name: a plant puts a reject back this way. */
  readonly replace?: Readonly<Record<string, string>>;
  /** Pictures read under another name, by file name (without extension), as if saved under it: a plant misnames them this way. */
  readonly rename?: Readonly<Record<string, string>>;
  /** Every picture is a composed screen, whatever its name; by default so for a folder named `screens`. */
  readonly screens?: boolean;
  /** Every picture is a scene, whatever its name; by default so for a folder named `scenes`. */
  readonly scenes?: boolean;
  /**
   * The scenes beside a folder of screens (`../scenes`) are read with it as scenes, so a scene is never hidden from the
   * screens' lines by its folder; by default so for a folder of screens read whole (no `only`).
   */
  readonly scenesBeside?: boolean;
  /** File names (without extension) to read, every other left out: a plant takes one picture of a folder this way. */
  readonly only?: readonly string[];
};

/** A composed screen's key, from any file name. */
const screenName = (file: string): Omit<Picture, "path"> => ({ key: `screen/${file}`, file, kind: "screen", id: file, pose: null });

/** A scene's key, from any file name. */
const sceneName = (file: string): Omit<Picture, "path"> => ({ key: `scene/${file}`, file, kind: "scene", id: file, pose: null });

/** The pictures of a folder by name (a WebP and a PNG of one name are one picture, the WebP), with what the options leave out. */
function picturesIn(at: string, opts: BatchOptions): Map<string, string> {
  const drop = new Set(opts.drop ?? []);
  const only = opts.only === undefined ? null : new Set(opts.only);
  const byFile = new Map<string, string>();
  for (const f of readdirSync(at).sort()) {
    if (!IMAGE.test(f)) continue;
    const saved = f.replace(IMAGE, "");
    if (drop.has(saved) || (only !== null && !only.has(saved))) continue;
    const name = opts.rename?.[saved] ?? saved;
    const prior = byFile.get(name);
    if (prior === undefined || f.endsWith(".webp")) byFile.set(name, f);
  }
  return byFile;
}

/**
 * Every picture in a folder. A WebP and a PNG of one name are one picture (the WebP, as the client takes it). For a
 * raw folder, a figure, bust, person or relic is measured from its matte when the matte exists.
 */
export function readBatch(dir: string, opts: BatchOptions = {}): Batch {
  const at = resolve(dir);
  if (!existsSync(at)) throw new Error(`no batch folder at ${at}`);
  const scenes = opts.scenes ?? basename(at) === SCENES_FOLDER;
  const screens = !scenes && (opts.screens ?? basename(at) === SCREENS_FOLDER);
  const matte = matteDirOf(at);
  const byFile = picturesIn(at, opts);
  const pictures: Picture[] = [];
  for (const [name, f] of [...byFile].sort(([a], [b]) => a.localeCompare(b))) {
    const p = scenes ? sceneName(name) : screens ? screenName(name) : parseName(name);
    const saved = f.replace(IMAGE, "");
    const matted = matte !== null && (p.kind === "char" || p.kind === "bust" || p.kind === "person" || p.kind === "relic") ? join(matte, `${saved}.png`) : null;
    const instead = opts.replace?.[name];
    pictures.push({ ...p, path: instead !== undefined ? resolve(instead) : matted !== null && existsSync(matted) ? matted : join(at, f) });
  }
  // The scenes composed beside the screens are read with them, each as a scene.
  const beside = join(dirname(at), SCENES_FOLDER);
  if (screens && (opts.scenesBeside ?? opts.only === undefined) && existsSync(beside))
    for (const [name, f] of [...picturesIn(beside, { drop: opts.drop ?? [] })].sort(([a], [b]) => a.localeCompare(b))) pictures.push({ ...sceneName(`${SCENES_FOLDER}/${name}`), path: join(beside, f) });
  const record = join(at, RECORD);
  return { name: opts.name ?? basename(at), dir: at, pictures, manifest: opts.manifest === undefined ? readManifest(at) : opts.manifest, built: existsSync(record) ? (JSON.parse(readFileSync(record, "utf8")) as BuiltRecord) : null };
}
