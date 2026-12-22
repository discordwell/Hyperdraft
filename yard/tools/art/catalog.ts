// `pnpm art:catalog`: a game's art, read from its own tables through its manifest (DESIGN 7.1, 7.2). It writes the
// pictures the game needs as jobs for `codex_image.py batch`, with prompts built from the game's style packet and its
// tables, and prints what stands where on disk; or, with --plan, counts the art plan. It generates nothing.
//
//   pnpm art:catalog [--game <id>] [<style>]         writes <art run>/catalog/<style>/{sheets,jobs}.json
//   pnpm art:catalog ... --only char,bust            only those kinds
//   pnpm art:catalog ... --out DIR                   writes the jobs files to DIR instead
//   pnpm art:catalog [--game <id>] --plan            the art plan: what the tables ask for, by need, with the redo allowance
//
// What it reads, all through `yard/games/<id>/game.json` (no game is named here, and none is a fallback for another):
//
//   the content        the manifest's `pack` (its enemies, people, cards, relics and the cases' plates)
//   the style packet   `yard/games/<id>/style/packet-<style>.md`, else `<docs>/style/packet-<style>.md`, else
//                      `<docs>/style/packet.md`, in the one format (packets.ts); the style is the manifest's `art.style`
//                      unless one is given
//   the art run        the manifest's `art.run`: raw/<style>, final/<style>, rejected/<style>, style/<style>/locked
//   the tables         `yard/games/<id>/art/tables.ts`, exporting `art` (the data of `GameArt` below, which this file
//                      turns into pictures) or `artTables` (a function of `TableCtx`, for a game whose pictures need
//                      code of its own); with neither, the content alone, which names what is wanted and paints nothing
//   the briefs         `yard/games/<id>/art/subjects/cards.json` and `relics.json` ({ "<content id>": "<brief>" })
//   the amendments     `yard/games/<id>/art/amendments.json` ({ "<style>": { "<key>": amendment } }, jobs.ts Amendment)
//
// Then, from the repository root:
//   python3 yard/tools/art/codex_image.py batch <art run>/catalog/<style>/sheets.json
//   python3 yard/tools/art/codex_image.py batch <art run>/catalog/<style>/jobs.json

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Content, Game } from "../../packages/core/src/index.ts";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { ManifestError, gameArg, packUrl, readManifest, withoutGame } from "../../packages/core/node/manifest.ts";
import { scaffoldIn } from "../../harness/scaffold/mark.ts";
import { LIMITS } from "../../harness/targets.ts";
import type { Volume } from "../../harness/run/disk.ts";
import { bytesText, duBytes, fits, volumeAt } from "../../harness/run/disk.ts";
import type { Amendment, Amendments, ArtCatalog, ArtPaths, ArtTables, BriefCount, Drawn, Job, Need, Picture, Skip, Status, Subjects } from "./jobs.ts";
import { NEEDS, NO_SUBJECTS, buildArtCatalog, cap, cardPicture, countBriefs, isSkip, logoPicture, relicPicture, sentence, skipAs } from "./jobs.ts";
import type { FinalsData } from "./finals.ts";
import type { Recipe } from "./packets.ts";
import { readPacket } from "./packets.ts";
import type { Facing, FigureSpec } from "./people.ts";
import { describeFigure, enemyPose, figurePose, figureSheet, personBust, personFigure, poseWords, posesFor } from "./people.ts";
import type { PosePlan } from "./check/game.ts";
import { posePlanOf, posesOf } from "./check/game.ts";
import type { Likeness, PanelCast, Repaint } from "./scenes.ts";
import { panelPicture, placePicture } from "./scenes.ts";

// ---------------------------------------------------------------------------
// Where a game's art is

/** A game's art folder in the repository: its tables, briefs and amendments. */
export const artFolder = (m: Manifest): string => join(m.root, "yard", "games", m.id, "art");

/**
 * A built style's folder: `yard/games/<id>/art/built/<style>`, its models and its look (tools/art/built). A style whose
 * folder holds a look is built: its pictures are rendered from models by `pnpm art:build`, and none is painted.
 */
export const builtDir = (m: Manifest, style: string): string => join(artFolder(m), "built", style);
export const isBuilt = (m: Manifest, style: string): boolean => existsSync(join(builtDir(m, style), "look.json"));

/** The folders a style's art moves through in the game's art run. */
export function artPaths(m: Manifest, style: string, jobsDir?: string): ArtPaths {
  const art = m.art;
  if (art === undefined) throw new ManifestError(`${m.id} has no art run: yard/games/${m.id}/game.json names no \`art\`, and the catalog writes its jobs there`);
  const runs = join(m.root, art.run);
  return {
    jobsDir: jobsDir ?? join(runs, "catalog", style),
    rawDir: join(runs, "raw", style),
    finalDir: process.env["YARD_ART_OUT"] ?? join(runs, "final", style),
    lockedDir: join(runs, "style", style, "locked"),
    rejectedDir: join(runs, "rejected", style),
  };
}

/** Where the style stage writes a style's packet: `<docs>/style/packet-<style>.md`, or null when the game has no documents folder. */
export const packetPath = (m: Manifest, style: string): string | null => (m.docs === undefined ? null : join(m.root, m.docs, "style", `packet-${style}.md`));

/**
 * Where the catalog looks for a style's packet, in order: `yard/games/<id>/style/packet-<style>.md` (the graphics
 * lane's: an art stage after the theme cannot write the game's documents, so it amends the packet there), the style
 * stage's (`packetPath`), and a style stage's one packet, `<docs>/style/packet.md`.
 */
export function packetPaths(m: Manifest, style: string): readonly string[] {
  const docs = packetPath(m, style);
  return [join(m.root, "yard", "games", m.id, "style", `packet-${style}.md`), ...(docs === null ? [] : [docs, join(dirname(docs), "packet.md")])];
}

/** The packet the catalog reads: the first of `packetPaths` on disk, or null when there is none. */
export const packetFile = (m: Manifest, style: string): string | null => packetPaths(m, style).find((f) => existsSync(f)) ?? null;

/** One briefs file: a JSON object of content id to brief, or nothing while the file does not exist yet. */
function readBriefs(path: string): Readonly<Record<string, string>> {
  if (!existsSync(path)) return {};
  const data: unknown = JSON.parse(readFileSync(path, "utf8"));
  if (data === null || typeof data !== "object" || Array.isArray(data)) throw new Error(`${path} is not a JSON object of id to brief`);
  const out: Record<string, string> = {};
  for (const [id, brief] of Object.entries(data)) {
    if (typeof brief !== "string" || brief.trim() === "") throw new Error(`${path}: the brief for "${id}" is not a non-empty string`);
    out[id] = brief.trim();
  }
  return out;
}

/** The picture briefs in a subjects folder (cards.json, relics.json). */
export function readSubjects(dir: string): Subjects {
  return { card: readBriefs(join(dir, "cards.json")), relic: readBriefs(join(dir, "relics.json")) };
}

/** One style's per-image amendments from an amendments file ({ "<style>": { "<key>": amendment } }); none when the file or the style is absent. */
export function readAmendments(path: string, style: string): Amendments {
  if (!existsSync(path)) return {};
  const data: unknown = JSON.parse(readFileSync(path, "utf8"));
  if (data === null || typeof data !== "object" || Array.isArray(data)) throw new Error(`${path} is not a JSON object of style to amendments`);
  const mine: unknown = (data as Record<string, unknown>)[style] ?? {};
  if (mine === null || typeof mine !== "object" || Array.isArray(mine)) throw new Error(`${path}: "${style}" is not a JSON object of key to amendment`);
  const text = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";
  const out: Record<string, Amendment> = {};
  for (const [key, a] of Object.entries(mine as Record<string, Record<string, unknown>>)) {
    const bad = (what: string): Error => new Error(`${path}: ${style} ${key}: ${what}`);
    if (!text(a["why"])) throw bad("needs a why, the reject it answers");
    const extra = Object.keys(a).filter((k) => !["why", "pose", "sheets", "replace"].includes(k));
    if (extra.length > 0) throw bad(`unknown fields ${extra.join(", ")}`);
    if (a["pose"] !== undefined && !text(a["pose"])) throw bad("pose is not a non-empty string");
    const sheets = a["sheets"];
    if (sheets !== undefined && !(Array.isArray(sheets) && sheets.length > 0 && sheets.every(text))) throw bad("sheets is not a list of enemy ids");
    const replace = a["replace"];
    if (replace !== undefined && !(Array.isArray(replace) && replace.every((r: Record<string, unknown>) => text(r["from"]) && typeof r["to"] === "string"))) throw bad('replace is not a list of { "from", "to" }');
    out[key] = a as Amendment;
  }
  return out;
}

// ---------------------------------------------------------------------------
// A game's tables as data

/** A figure the stage shows: an enemy (keyed by its content id) or one content does not list, such as the hero. */
export type FigureData = {
  /** The game's name for it; the packet's `## Character colours` line is found by it. */
  readonly name: string;
  /** Who or what it is, in a painter's words: "a hired tough, a man". A painter draws slang literally, so say what it is. */
  readonly kind: string;
  /** How it looks: build, face, clothes, what it carries, its colours. Its silhouette, not a count of its parts. */
  readonly look: string;
  /** What a pose's reference sentence calls it ("one <noun>"); its kind's last word when absent. */
  readonly noun?: string;
  /** The act whose core block paints it: its first act in content, or 1. */
  readonly act?: number;
  /** Where the packet's one accent falls on it, for a packet with accents. */
  readonly accent?: string;
  /** Wider than tall: a landscape canvas. */
  readonly wide?: boolean;
  /** "sheet" (the default): a model sheet first, every pose from it. "idle": the idle first, every other pose from the idle. */
  readonly from?: "sheet" | "idle";
  /** An idle-first figure painted from a person's portrait: that person's id (`bust.<id>`). */
  readonly bust?: string;
  /** The way it faces in its sheet and poses: an enemy screen-left (the default), the hero screen-right. */
  readonly facing?: Facing;
  /** The hero: the packet's lines for the hero where it has some. */
  readonly hero?: boolean;
  /**
   * Words for its poses by name, the facing said in them. A pose of the rule (people.ts posesFor) with no words here
   * takes the rule's own; a pose here beyond the rule is painted too (a contact frame, a guard). A figure content does
   * not list has exactly the poses given here.
   */
  readonly poses?: Readonly<Record<string, string>>;
  /** What the body does in a move, by the move's name (the rule's attack poses). */
  readonly strikes?: Readonly<Record<string, string>>;
  /** Its idle figure's height (its alpha box, props included) as a share of the hero's idle, for the finals; 1 when absent. */
  readonly height?: number;
  /** "body": the finals stand it on its body's middle, not under its feet (a beast on all fours). */
  readonly anchor?: "body";
  /**
   * Each pose painted off the ground (a skater's ollie), with how high its drawing stands above the floor in stage units
   * (a share of the background's height): the finals' manifest carries it and the stage raises the pose by it, the
   * shadow kept on the floor (ask only-skating T6-pose-lift). Absent: every pose stands on the floor.
   */
  readonly lifts?: Readonly<Record<string, number>>;
};

/** A person: one face, and a full figure where the game stands them in a picture. */
export type PersonData = {
  /** Who they are, in a painter's words, an adult or a child said plainly. */
  readonly who: string;
  readonly look: string;
  readonly act?: number;
  /** Their full figure, painted from their bust: the pose (facing said in it), the canvas, and its height as a share of the hero's idle for the finals (1 when absent). */
  readonly figure?: { readonly pose: string; readonly square?: boolean; readonly height?: number };
};

/** A place's plate, keyed by the plate's key (a case's `place.plate`). */
export type PlaceData = { readonly act: number; readonly scene: string; readonly raining?: boolean; readonly repaint?: Repaint; readonly likeness?: Likeness };

/** A story panel, keyed by its id (`panel/<id>`). */
export type PanelData = { readonly act: number; readonly scene: string; readonly cast?: readonly PanelCast[]; readonly repaint?: Repaint };

/**
 * A logo the game draws (its title's, a body of its world's), keyed by its id (`logo/<id>`): its name, and what it
 * shows in a painter's words, its lettering said letter for letter. Painted on a clear ground and cut out.
 */
export type LogoData = { readonly name: string; readonly subject: string };

/** A game's art tables as data: what `yard/games/<id>/art/tables.ts` exports as `art`. */
export type GameArt = {
  /** The world in a phrase, as a figure's line names it: "A character from <world>: ...". */
  readonly world: string;
  /** What the game is, as a card's frame names it: "A card illustration for <game>, ...". */
  readonly game: string;
  readonly cast?: Readonly<Record<string, FigureData>>;
  readonly people?: Readonly<Record<string, PersonData>>;
  readonly places?: Readonly<Record<string, PlaceData>>;
  readonly panels?: Readonly<Record<string, PanelData>>;
  readonly logos?: Readonly<Record<string, LogoData>>;
  /** What the game draws in code and never generates, by need, with why (L38): those of its content are not wanted as pictures. */
  readonly drawn?: Readonly<Partial<Record<Need, string>>>;
  /** What the finals take besides the pictures (finals.ts `tableFromArt`): the stage, and per style its drawn scales and stage cuts. */
  readonly finals?: FinalsData;
};

/** What a game's `artTables` is given. */
export type TableCtx = {
  readonly manifest: Manifest;
  readonly content: Content;
  readonly recipe: Recipe;
  readonly style: string;
  readonly paths: ArtPaths;
  readonly subjects: Subjects;
  readonly amendments: Amendments;
  /**
   * The game's pose plan (`yard/games/<id>/style/poses.json`, check/game.ts): the poses every enemy of content is
   * painted in, as the art check's coverage asks for them. Null for a game with none: the rule's (people.ts posesFor).
   */
  readonly poses?: PosePlan | null;
};

const fileOf = (key: string): string => key.replaceAll("/", ".");

/** Turns a game's art data and its content into its tables: every picture content and the data ask for, the ones with no words yet waiting. */
export function tablesFromData(ctx: TableCtx, art: GameArt): ArtTables {
  const { content, recipe, subjects, amendments } = ctx;
  const drawnNeed = art.drawn ?? {};
  const sheets: Picture[] = [];
  const pictures: (Picture | Skip)[] = [];
  const notes: string[] = [];
  const wait = (key: string, kind: string, need: Need, why: string): void => void pictures.push({ key, kind, need, file: fileOf(key), skip: why });
  const enemies = content.enemies as Readonly<Record<string, Content["enemies"][keyof Content["enemies"]]>>;
  const cast = art.cast ?? {};

  // The cast: every enemy of content and every figure the data adds, one picture a pose.
  const figureIds = [...Object.keys(enemies).sort(), ...Object.keys(cast).filter((id) => enemies[id] === undefined).sort()];
  for (const id of figureIds) {
    const def = enemies[id];
    const data = cast[id];
    const plan = ctx.poses ?? null;
    const rule = def === undefined ? [] : plan === null ? posesFor(def.role) : posesOf(plan, id, def.role);
    const poses = [...rule, ...Object.keys(data?.poses ?? {}).filter((p) => !rule.includes(p))];
    if (drawnNeed.figure !== undefined) continue;
    if (data === undefined) {
      for (const pose of poses) wait(`char/${id}/${pose}`, "char", "figure", `no figure for ${id} in the art tables (cast)`);
      continue;
    }
    if (poses.length === 0) throw new Error(`art tables: ${id} is not an enemy of content, so its poses must be given`);
    const facing: Facing = data.facing ?? (data.hero === true ? "right" : "left");
    const spec: FigureSpec = {
      id,
      describe: [describeFigure(art.world, data.kind, data.look, recipe.paint(data.name))],
      noun: data.noun ?? data.kind.split(/[ ,]+/).filter((w) => w !== "").at(-1) ?? data.name,
      act: data.act ?? def?.acts[0] ?? 1,
      accent: data.accent ?? "one small detail of the figure",
      hero: data.hero === true,
      wide: data.wide === true,
      from: data.from ?? "sheet",
      ...(data.bust === undefined ? {} : { bust: data.bust }),
    };
    if (spec.from === "sheet") sheets.push(figureSheet(spec, facing, recipe));
    const strikes = data.strikes === undefined ? {} : Object.fromEntries(Object.entries(data.strikes).map(([m, w]) => [`${id}/${m}`, w]));
    for (const pose of poses) {
      // With a pose plan an enemy may be painted in a pose the rule has no words for (a contact frame): it waits for the
      // tables' words, listed, rather than stopping the whole catalog.
      const words = data.poses?.[pose] ?? (def === undefined ? null : plan === null ? enemyPose(def, pose, recipe.pose(pose), strikes) : poseWords(def, pose, recipe.pose(pose), strikes));
      if (words === null) {
        wait(`char/${id}/${pose}`, "char", "figure", `no words for ${id}'s pose ${pose} in the art tables (cast.${id}.poses)`);
        continue;
      }
      pictures.push(figurePose(spec, { key: `char/${id}/${pose}`, pose, file: `char.${id}.${pose}`, words }, recipe));
    }
  }

  // People: one face each, and a figure where the data stands them in a picture.
  const people = art.people ?? {};
  const personIds = [...new Set([...Object.keys(content.people), ...Object.keys(people)])].sort();
  for (const id of personIds) {
    const p = people[id];
    if (drawnNeed.face !== undefined) continue;
    if (p === undefined) {
      wait(`bust/${id}`, "bust", "face", `no person ${id} in the art tables (people)`);
      continue;
    }
    pictures.push(personBust({ key: `bust/${id}`, file: `bust.${id}`, lines: [sentence(cap(p.who)), p.look], act: p.act ?? 1, accent: "one small detail of their clothes" }, recipe));
    if (p.figure !== undefined && drawnNeed.figure === undefined)
      pictures.push(personFigure({ key: `person/${id}`, file: `person.${id}`, who: sentence(cap(p.who)), look: p.look, pose: p.figure.pose, act: p.act ?? 1, square: p.figure.square === true, from: { bust: id } }, recipe));
  }

  // Cards and relics, from their briefs.
  const cardIds = Object.keys(content.cards).sort();
  const relicIds = Object.keys(content.relics).sort();
  if (drawnNeed.card === undefined)
    for (const id of cardIds) {
      const brief = subjects.card[id];
      const sheetsOf = (amendments[`card/${id}`]?.sheets ?? []).map((who) => ({ who: cast[who]?.noun ?? cast[who]?.name ?? who, file: `sheet.${who}.png` }));
      if (brief === undefined) wait(`card/${id}`, "card", "card", "no brief in art/subjects/cards.json");
      else pictures.push(cardPicture({ key: `card/${id}`, file: `card.${id}`, subject: brief, game: art.game, sheets: sheetsOf }, recipe));
    }
  if (drawnNeed.relic === undefined)
    for (const id of relicIds) {
      const brief = subjects.relic[id];
      if (brief === undefined) wait(`relic/${id}`, "relic", "relic", "no brief in art/subjects/relics.json");
      else pictures.push(relicPicture({ key: `relic/${id}`, file: `relic.${id}`, subject: brief }, recipe));
    }

  // Places: every plate the cases stand on, and any the data paints ahead of content.
  const places = art.places ?? {};
  const plates = [...new Set([...Object.values(content.cases).map((c) => c.place.plate), ...Object.keys(places)])].sort();
  if (drawnNeed.place === undefined)
    for (const key of plates) {
      const s = places[key];
      const act = s?.act ?? Object.values(content.cases).find((c) => c.place.plate === key)?.act ?? 1;
      if (s === undefined) wait(key, "place", "place", "no scene in the art tables (places)");
      else pictures.push(placePicture({ key, kind: "place", file: fileOf(key), act, scene: s.scene, ...(s.raining === undefined ? {} : { raining: s.raining }), ...(s.repaint === undefined ? {} : { repaint: s.repaint }), ...(s.likeness === undefined ? {} : { likeness: s.likeness }) }, recipe));
    }

  // Panels: what the data lists.
  if (drawnNeed.panel === undefined)
    for (const [id, p] of Object.entries(art.panels ?? {}).sort(([a], [b]) => (a < b ? -1 : 1)))
      pictures.push(panelPicture({ key: `panel/${id}`, file: `panel.${id}`, act: p.act, scene: p.scene, ...(p.cast === undefined ? {} : { cast: p.cast }), ...(p.repaint === undefined ? {} : { repaint: p.repaint }) }, recipe));

  // Logos: what the data lists, each one object on a clear ground.
  for (const [id, g] of Object.entries(art.logos ?? {}).sort(([a], [b]) => (a < b ? -1 : 1)))
    pictures.push(logoPicture({ key: `logo/${id}`, file: `logo.${id}`, subject: g.subject, game: art.game }, recipe));

  const unknownCast = Object.keys(cast).filter((id) => enemies[id] === undefined && Object.keys(cast[id]!.poses ?? {}).length === 0);
  if (unknownCast.length > 0) notes.push(`cast with no enemy in content and no poses: ${unknownCast.join(", ")}`);
  const drawn: Drawn[] = Object.entries(drawnNeed).map(([need, why]) => ({ what: need, why: why! }));
  return { sheets, pictures, briefs: { card: countBriefs(subjects.card, cardIds), relic: countBriefs(subjects.relic, relicIds) }, notes, drawn };
}

// ---------------------------------------------------------------------------
// Reading a game

/** A recipe that writes no words, for counting a game's plan before it has a style packet. */
export const COUNTING_RECIPE: Recipe = {
  id: "(no packet)",
  style: () => [],
  spriteBackground: "",
  objectBackground: "",
  sheetBackground: "",
  framing: "",
  reference: () => "",
  paint: () => null,
  pose: () => null,
  cleared: { stage: () => "", objectFrame: "", core: () => "" },
  notes: [],
};

export type Loaded = {
  readonly manifest: Manifest;
  readonly game: Game;
  /** Where the tables came from, for the printout. */
  readonly source: string;
  readonly tables: (ctx: TableCtx) => ArtTables;
  /** Reads a style's packet: the one format, unless the tables module exports `packet` for packets of its own layout. */
  readonly packet: (style: string, path: string) => Recipe;
};

/** A game's content and tables, through its manifest. */
export async function loadGame(m: Manifest): Promise<Loaded> {
  const mod = (await import(packUrl(m))) as Record<string, unknown>;
  const game = mod[m.pack.export] as Game | undefined;
  if (game === undefined || typeof game !== "object" || !("content" in game)) throw new ManifestError(`${m.pack.module} exports no game named ${m.pack.export}`);
  const file = join(artFolder(m), "tables.ts");
  const shown = `yard/games/${m.id}/art/tables.ts`;
  const oneFormat = (style: string, path: string): Recipe => readPacket(path, style);
  if (!existsSync(file)) return { manifest: m, game, source: `the content alone (${shown} does not exist)`, tables: (ctx) => tablesFromData(ctx, { world: "", game: "" }), packet: oneFormat };
  const t = (await import(pathToFileURL(file).href)) as { readonly art?: GameArt; readonly artTables?: (ctx: TableCtx) => ArtTables; readonly packet?: (style: string, path: string) => Recipe };
  const packet = t.packet ?? oneFormat;
  if (t.artTables !== undefined) return { manifest: m, game, source: `${shown} (artTables)`, tables: t.artTables, packet };
  if (t.art !== undefined) return { manifest: m, game, source: `${shown} (art)`, tables: (ctx) => tablesFromData(ctx, t.art!), packet };
  throw new ManifestError(`${shown} exports neither \`art\` (the data) nor \`artTables\` (a function)`);
}

/** The context a game's tables are built in, for one style; the packet read in the one format unless the tables read their own. */
export function contextFor(l: Loaded, o: { readonly style: string; readonly recipe: Recipe; readonly paths: ArtPaths }): TableCtx {
  const dir = artFolder(l.manifest);
  return {
    manifest: l.manifest,
    content: l.game.content,
    recipe: o.recipe,
    style: o.style,
    paths: o.paths,
    subjects: existsSync(join(dir, "subjects")) ? readSubjects(join(dir, "subjects")) : NO_SUBJECTS,
    amendments: readAmendments(join(dir, "amendments.json"), o.style),
    poses: existsSync(join(l.manifest.root, "yard", "games", l.manifest.id, "style", "poses.json")) ? posePlanOf(l.manifest.id, l.manifest.root) : null,
  };
}

// ---------------------------------------------------------------------------
// The art plan (DESIGN 7.2): one picture for every figure's pose and every person, card, relic, place and panel the
// tables list, plus the redo allowance. That count is the budget. What another's picture shows for, and what the game
// draws in code, are listed and not counted.

export type ArtPlan = {
  readonly game: string;
  /** The scaffold's keys while the content is the scaffold's stand-in (harness/scaffold/mark.ts): nothing of it is counted. */
  readonly scaffold: readonly string[];
  readonly source: string;
  /** The art run the manifest names, or null when it names none yet. */
  readonly run: string | null;
  /** The style counted, and whether its packet exists (without one the plan counts without prompts). */
  readonly style: string | null;
  readonly packet: boolean;
  /** Pictures with a prompt, by need. */
  readonly made: Readonly<Record<Need, number>>;
  /** Pictures wanted with no words yet, by need. */
  readonly waiting: Readonly<Record<Need, number>>;
  /** Shown by another's picture, or nothing to draw. */
  readonly notMade: number;
  readonly drawn: readonly Drawn[];
  /** Made and waiting. */
  readonly pictures: number;
  readonly redo: { readonly rounds: number; readonly share: number; readonly pictures: number };
  /** Pictures and the redo allowance: the budget. */
  readonly budget: number;
};

const zero = (): Record<Need, number> => Object.fromEntries(NEEDS.map((n) => [n, 0])) as Record<Need, number>;

/** Counts a game's art plan from its tables: a skip another's picture shows for, or with nothing to paint, is not wanted; any other waits. */
export function artPlan(l: Loaded, o: { readonly style: string | null; readonly recipe: Recipe | null; readonly paths?: ArtPaths }): ArtPlan {
  const m = l.manifest;
  const left = scaffoldIn(l.game);
  const scaffold = left.named || left.keys.length > 0 ? (left.keys.length > 0 ? left.keys : ["content.name"]) : [];
  const made = zero();
  const waiting = zero();
  let notMade = 0;
  let drawn: readonly Drawn[] = [];
  if (scaffold.length === 0) {
    const paths = o.paths ?? { jobsDir: "", rawDir: "", finalDir: "", lockedDir: "" };
    const t = l.tables(contextFor(l, { style: o.style ?? "", recipe: o.recipe ?? COUNTING_RECIPE, paths }));
    drawn = t.drawn;
    for (const p of [...t.sheets, ...t.pictures]) {
      if (!isSkip(p)) made[p.need]++;
      else if (skipAs(p) === "waiting") waiting[p.need]++;
      else notMade++;
    }
  }
  const pictures = NEEDS.reduce((s, n) => s + made[n] + waiting[n], 0);
  const [rounds, share] = LIMITS["rounds.art-redo"].value;
  const redo = { rounds, share, pictures: rounds * Math.ceil((pictures * share) / 100) };
  return { game: m.id, scaffold, source: l.source, run: m.art?.run ?? null, style: o.style, packet: o.recipe !== null, made, waiting, notMade, drawn, pictures, redo, budget: pictures + redo.pictures };
}

export function formatPlan(p: ArtPlan): string {
  const lines = [`${p.game}: the art plan, counted from ${p.source}`];
  lines.push(p.run === null ? `  no art run yet: yard/games/${p.game}/game.json names no \`art\`` : `  art run ${p.run}`);
  lines.push(p.style === null ? "  no style yet: the manifest names no art.style" : p.packet ? `  style ${p.style}` : `  style ${p.style}: no packet yet, counted without prompts`);
  if (p.scaffold.length > 0) {
    lines.push(`  the content is the scaffold's stand-in (${p.scaffold.length} of its keys: ${p.scaffold.slice(0, 6).join(", ")}${p.scaffold.length > 6 ? ", ..." : ""}): no picture is counted until the game's own content replaces it`);
    lines.push("  budget: 0 pictures");
    return lines.join("\n");
  }
  lines.push(`  ${"need".padEnd(8)} ${"made".padStart(5)} ${"waiting".padStart(8)}`);
  for (const n of NEEDS) if (p.made[n] + p.waiting[n] > 0) lines.push(`  ${n.padEnd(8)} ${String(p.made[n]).padStart(5)} ${String(p.waiting[n]).padStart(8)}`);
  lines.push(`  pictures: ${p.pictures} (made ${NEEDS.reduce((s, n) => s + p.made[n], 0)}, waiting for words ${NEEDS.reduce((s, n) => s + p.waiting[n], 0)}); not made: ${p.notMade} (shown by another's picture, or nothing to draw)`);
  for (const d of p.drawn) lines.push(`  drawn in code: ${d.what}: ${d.why}`);
  lines.push(`  redo allowance: ${p.redo.pictures} (${p.redo.rounds} rounds of at most ${p.redo.share}% each, LIMITS rounds.art-redo)`);
  lines.push(`  budget: ${p.budget} pictures`);
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// The pictures' room on disk, at the art plan's figure: the catalog, run before any picture is generated, refuses to
// write a batch's jobs when this volume does not hold the pictures with the floor left free.

/** How many pictures the room is sized for, and where the figure comes from. */
export type DiskFigure = { readonly pictures: number; readonly why: string };

/**
 * The art plan's budget (its pictures and the redo allowance) once the content counts; while the content is the
 * scaffold's, the pictures this catalog makes, with the same allowance on them (null when there is no catalog yet).
 */
export function diskFigure(plan: ArtPlan, making: number | null): DiskFigure | null {
  if (plan.scaffold.length === 0) return { pictures: plan.budget, why: `the art plan's budget: ${plan.pictures} pictures and the redo allowance of ${plan.redo.pictures}` };
  if (making === null) return null;
  const [rounds, share] = LIMITS["rounds.art-redo"].value;
  const redo = rounds * Math.ceil((making * share) / 100);
  return { pictures: making + redo, why: `the content is the scaffold's, so the pictures this catalog makes: ${making}, and the redo allowance of ${redo}` };
}

/** The bytes of one finished picture: measured from the game's own art run where it has finals, else from the first game's. */
function pictureBytes(m: Manifest): { readonly bytes: number; readonly how: string } {
  const run = m.art === undefined ? null : join(m.root, m.art.run);
  const finals = run === null || !existsSync(join(run, "final")) ? [] : readdirSync(join(run, "final"), { recursive: true, encoding: "utf8" }).filter((f) => /\.(png|jpe?g|webp)$/.test(f));
  if (finals.length < 20) return { bytes: 4.06e9 / 458, how: "Four Dollars' art run: 4.06 GB for 458 finished pictures" };
  const all = duBytes(run!);
  return { bytes: all / finals.length, how: `measured: the art run's ${bytesText(all)} over ${finals.length} finished pictures` };
}

/** The room the figure's pictures take, and whether the volume holds it with the floor: the lines to print, and the verdict. */
export function diskAt(m: Manifest, figure: DiskFigure, volume: Volume = volumeAt(m.root)): { readonly ok: boolean; readonly lines: readonly string[] } {
  const each = pictureBytes(m);
  const fit = fits(volume, 2 * figure.pictures * each.bytes, `disk: the pictures, ${figure.pictures} of them, held twice (the tree and the art store)`);
  return { ok: fit.ok, lines: [`disk: ${figure.pictures} pictures (${figure.why}) at ${bytesText(each.bytes)} each (${each.how})`, ...fit.lines] };
}

/** Builds a game's catalog for one style: its packet, its tables, its paths. */
export function catalogFor(l: Loaded, style: string, paths: ArtPaths): { readonly cat: ArtCatalog; readonly tables: ArtTables; readonly recipe: Recipe } {
  const m = l.manifest;
  const shown = (f: string): string => relative(m.root, f);
  const pp = packetFile(m, style);
  if (pp === null) throw new ManifestError(`${m.id} has no style packet for ${style}: none of ${packetPaths(m, style).map(shown).join(", ")} exists`);
  let recipe: Recipe;
  try {
    recipe = l.packet(style, pp);
  } catch (e) {
    throw new ManifestError(`${m.id} has no style packet for ${style} in the one format (tools/art/packets.ts): ${shown(pp)}: ${e instanceof Error ? e.message : String(e)}. An art stage writes the style's packet in that format to ${shown(packetPaths(m, style)[0]!)}`);
  }
  const ctx = contextFor(l, { style, recipe, paths });
  const tables = l.tables(ctx);
  return { cat: buildArtCatalog({ tables, paths, amendments: ctx.amendments }), tables, recipe };
}

async function main(argv: readonly string[]): Promise<number> {
  const m = readManifest(gameArg(argv));
  const args = withoutGame(argv);
  const flag = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i < 0 ? undefined : args[i + 1];
  };
  const valued = new Set(["--only", "--out"]);
  const positional = args.filter((a, i) => !a.startsWith("--") && !valued.has(args[i - 1] ?? ""));
  const style = positional[0] ?? m.art?.style ?? null;
  const l = await loadGame(m);
  // A built style spends nothing from the image plan: its pictures are rendered from models (DESIGN 7.1).
  const built = style !== null && isBuilt(m, style) ? `style ${style} is built (${relative(m.root, builtDir(m, style))}): pnpm art:build --game ${m.id} ${style} renders every picture from its models, and none is spent from the image plan` : null;
  if (args.includes("--plan")) {
    const pp = style === null ? null : packetFile(m, style);
    let recipe: Recipe | null = null;
    try {
      recipe = pp === null ? null : l.packet(style!, pp);
    } catch {
      recipe = null; // a packet not in the one format: the plan is counted without prompts, as with none
    }
    const plan = artPlan(l, { style, recipe, ...(style !== null && m.art !== undefined ? { paths: artPaths(m, style) } : {}) });
    console.log(formatPlan(plan));
    if (built !== null) console.log(`  ${built}`);
    const figure = diskFigure(plan, null);
    if (figure === null) console.log("  disk: the art plan counts no picture yet, so its room is not sized yet");
    else for (const line of diskAt(m, figure).lines) console.log(`  ${line}`);
    return 0;
  }
  if (style === null) {
    console.error(`usage: pnpm art:catalog [--game <id>] <style> [--only kind,kind] [--out DIR] | --plan; ${m.id}'s manifest names no art.style`);
    return 2;
  }
  if (built !== null) {
    console.error(`${m.id}: no jobs for the image tool: ${built}`);
    return 2;
  }
  const out = flag("--out");
  const paths = artPaths(m, style, out === undefined ? undefined : resolve(out));
  const { cat, tables } = catalogFor(l, style, paths);
  const only = flag("--only")?.split(",");
  const jobs = only === undefined ? cat.jobs : cat.jobs.filter((j) => only.includes(j.kind));
  // No jobs are written for a batch this volume cannot hold with the floor left free.
  const disk = diskAt(m, diskFigure(artPlan(l, { style, recipe: null, paths }), cat.sheets.length + cat.jobs.length)!);
  if (!disk.ok) {
    for (const line of disk.lines) console.error(line);
    console.error(`${m.id}: no jobs written: this volume does not hold the pictures with the floor left free: make room first`);
    return 2;
  }
  mkdirSync(paths.jobsDir, { recursive: true });
  writeFileSync(join(paths.jobsDir, "sheets.json"), `${JSON.stringify(cat.sheets, null, 1)}\n`);
  writeFileSync(join(paths.jobsDir, "jobs.json"), `${JSON.stringify(jobs, null, 1)}\n`);
  for (const [name, data] of Object.entries(tables.files ?? {})) writeFileSync(join(paths.jobsDir, name), `${JSON.stringify(data, null, 1)}\n`);

  const count = (list: readonly Job[]): string => {
    const by = new Map<string, Map<Status, number>>();
    for (const j of list) {
      const n = by.get(j.kind) ?? new Map<Status, number>();
      n.set(j.status, (n.get(j.status) ?? 0) + 1);
      by.set(j.kind, n);
    }
    return [...by].map(([kind, n]) => `  ${kind.padEnd(11)} ${[...n].map(([s, k]) => `${k} ${s}`).join(", ")}`).join("\n");
  };
  console.log(`${m.id}, style ${style}: ${jobs.length} images to make, ${cat.sheets.length} model sheets first (tables: ${l.source})`);
  console.log(count([...cat.sheets, ...jobs]));
  console.log(`  not made: ${cat.skipped.length} (derived from another image, or nothing to draw yet)`);
  const briefs = (what: string, b: BriefCount): string =>
    `  ${what} briefs: ${b.total - b.missing.length} of ${b.total} written, ${b.missing.length} missing${b.unknown.length === 0 ? "" : `; ${b.unknown.length} name no ${what} in content: ${b.unknown.join(", ")}`}`;
  console.log(briefs("card", cat.briefs.card));
  console.log(briefs("relic", cat.briefs.relic));
  for (const n of cat.notes) console.log(`  note: ${n}`);
  for (const line of disk.lines) console.log(`  ${line}`);
  console.log(`wrote ${join(paths.jobsDir, "sheets.json")} and jobs.json`);
  return 0;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname))
  main(process.argv.slice(2)).then(
    (code) => (process.exitCode = code),
    (e: unknown) => {
      if (e instanceof ManifestError) {
        console.error(e.message);
        process.exitCode = 2;
      } else throw e;
    },
  );
