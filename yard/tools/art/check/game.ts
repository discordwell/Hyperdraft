// Where a game's art is, and what pictures its content asks for.
//
// The art of the first game is not in git's working trees: it lives in Git LFS under `art-runs/yard-noir` at the
// repository's root, and a sparse worktree may not hold it. `YARD_ART_RUNS` names the folder when it is elsewhere.
// Each game's manifest, `yard/games/<id>/game.json`, names its art run as its `art`; a game with none has no entry.

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Game } from "../../../packages/core/src/index.ts";
import { gameIds, readManifest } from "../../../packages/core/node/manifest.ts";
import type { Batch } from "./batch.ts";
import { SCAFFOLD_PREFIX } from "../../../harness/scaffold/mark.ts";

/** The repository's root: yard/tools/art/check -> the folder above yard/. */
export const REPO = resolve(import.meta.dirname, "../../../..");

export type GameArt = {
  /** The art run, relative to the repository's root. */
  readonly runs: string;
  /** The kept style: its finals are `final/<style>`, its raw pictures `raw/<style>`. */
  readonly style: string;
  /**
   * The game's references and anchors, the ones its style stage picked: a path from the repository's root (the style
   * stage writes `<docs>/style/references.json`), or a bare file name in this folder's `references/` (the first game's,
   * recorded before a game kept its own). Null for a game with no picked style.
   */
  readonly references: string | null;
  /** Where the list of pictures comes from: the first game's client catalog, or the content alone. */
  readonly table: "noir-client" | "content";
};

/** Each game's art, from its manifest. The anchor's pictures are the first game's: its manifest names the same run. */
export const GAME_ART: Readonly<Record<string, GameArt>> = Object.fromEntries(
  gameIds().flatMap((id) => {
    const a = readManifest(id).art;
    return a === undefined ? [] : [[id, { runs: a.run, style: a.style, references: a.references, table: a.table } satisfies GameArt]];
  }),
);

/** The art run's folder for a game, or null when the game has none or it is not on disk. */
export function artRuns(gameId: string): string | null {
  const art = GAME_ART[gameId];
  if (art === undefined) return null;
  const dir = process.env["YARD_ART_RUNS"] ?? join(REPO, art.runs);
  return existsSync(dir) ? dir : null;
}

/** A file in the harness's own `references/` folder. */
export const referencesPath = (file: string): string => join(import.meta.dirname, "references", file);

/**
 * Where a game's references are read from: the file, as a page shows it, and how it was found: `game` the game's own
 * file its manifest names by path, `harness` a bare name the manifest gives in the harness's folder, `fallback` the
 * harness's `<id>.json` for a game whose manifest names none.
 */
export type RefsAt = { readonly file: string; readonly shown: string; readonly from: "game" | "harness" | "fallback" };

/**
 * A game's references are the game's: the file its manifest's art names, resolved in the checkout this check runs in,
 * so a stage's gate run in its lane reads what that stage wrote. A game with no picked style (no art, or references
 * null) reads the harness's own `references/<id>.json`, which its research's measures fill (record.ts), and whose
 * vibrancy and busyness read undecided.
 */
export function referencesAt(gameId: string, art: GameArt | undefined = GAME_ART[gameId], root: string = REPO): RefsAt {
  const named = art?.references ?? null;
  if (named === null) return { file: referencesPath(`${gameId}.json`), shown: `yard/tools/art/check/references/${gameId}.json`, from: "fallback" };
  if (named.includes("/")) return { file: join(root, named), shown: named, from: "game" };
  return { file: referencesPath(named), shown: `yard/tools/art/check/references/${named}`, from: "harness" };
}

/** The line a page prints for where the references came from. */
export const refsLine = (at: RefsAt): string =>
  `references: ${at.shown} (${at.from === "game" ? "the game's, named by its manifest's art" : at.from === "harness" ? "in the harness's folder, named by the manifest's art" : "the harness's fallback: the game's manifest names no references, so no style is picked"})`;

// ---- the pose plan ------------------------------------------------------------------------------------------------

/**
 * A game's pose plan: the poses painted for every enemy, the more a role or a named enemy needs (a figure with a weapon
 * has its contact frame), and the moves the client makes in code, which no picture is asked for. The style stage
 * writes it beside the packet's motion section, `yard/games/<id>/style/poses.json`:
 *
 *   { "painted": ["idle", "attack", "hit"], "roles": { "boss": ["contact"] }, "enemies": { "stowe": ["contact"] },
 *     "code": ["recover", "defeat"], "facing": { "rail_wolf": "right" },
 *     "pieces": { "*": ["char.car_{id}.idle"], "stoker": ["char.car_{id}.attack"] } }
 *
 * A game with no plan is asked for the first game's three (its catalog's ENEMY_POSES): an enemy idles, attacks and is
 * hit in every game (L13, "fully illustrated and animated"; LN5). `facing` gives an enemy's facing, by its id or its
 * role, where it is not left (ask last-train T6-foe-ahead-facing: a foe ahead on the line faces the train, screen-right).
 * `pieces` gives the pictures a card of content asks for beside its card picture, `{id}` its id: "*" for every card,
 * else by card id (ask last-train T6-car-coverage: each installed card is drawn as its car, and a car that fires has
 * its firing pose); a piece is a figure on the stage, and a missing one fails as an enemy's does.
 */
export type PosePlan = {
  readonly painted: readonly string[];
  readonly roles: Readonly<Record<string, readonly string[]>>;
  readonly enemies: Readonly<Record<string, readonly string[]>>;
  readonly code: readonly string[];
  /** An enemy's facing where it is not left, by its id, else by its role. */
  readonly facing: Readonly<Record<string, "left" | "right">>;
  /** The pictures each card asks for beside its card picture, `{id}` its id: "*" for every card, else by card id. */
  readonly pieces: Readonly<Record<string, readonly string[]>>;
  /** Where it was read, or why the default stands. */
  readonly from: string;
};

export const DEFAULT_POSES: readonly string[] = ["idle", "attack", "hit"];

const POSE = /^[a-z][a-z0-9_]*$/;

/** A pose plan read at the boundary. Throws, naming the file, for anything that is not one. */
export function parsePosePlan(raw: unknown, from: string): PosePlan {
  const bad = (why: string): never => {
    throw new Error(`${from}: ${why}`);
  };
  const o = typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : bad("is not an object");
  const poses = (v: unknown, what: string): readonly string[] => (Array.isArray(v) && v.every((x) => typeof x === "string" && POSE.test(x)) ? (v as string[]) : bad(`${what} must be a list of pose names (lower-case words)`));
  const table = (v: unknown, what: string): Readonly<Record<string, readonly string[]>> =>
    v === undefined ? {} : typeof v === "object" && v !== null && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, poses(x, `${what}.${k}`)])) : bad(`${what} must map a name to its poses`);
  const painted = poses(o["painted"], "painted");
  if (!painted.includes("idle")) bad("painted must hold idle: every enemy stands on the stage before it moves");
  const code = o["code"] === undefined ? [] : poses(o["code"], "code");
  const roles = table(o["roles"], "roles");
  const enemies = table(o["enemies"], "enemies");
  const both = [...painted, ...Object.values(roles).flat(), ...Object.values(enemies).flat()].filter((p) => code.includes(p));
  if (both.length > 0) bad(`${[...new Set(both)].join(", ")} is both painted and made in code`);
  const f = o["facing"];
  if (f !== undefined && (typeof f !== "object" || f === null || Array.isArray(f) || Object.values(f).some((x) => x !== "left" && x !== "right"))) bad("facing must map an enemy's id or role to left or right");
  const pieces = o["pieces"];
  const PIECE = /^[a-z][a-z0-9_]*(\.[a-z0-9_{}]+)*$/;
  if (pieces !== undefined && (typeof pieces !== "object" || pieces === null || Array.isArray(pieces) || Object.values(pieces).some((v) => !Array.isArray(v) || v.some((x) => typeof x !== "string" || !PIECE.test(x)))))
    bad('pieces must map "*" or a card\'s id to the picture names it asks for ("char.car_{id}.idle")');
  return { painted, roles, enemies, code, facing: (f ?? {}) as Record<string, "left" | "right">, pieces: (pieces ?? {}) as Record<string, string[]>, from };
}

/** The pose plan of a game: its `style/poses.json`, or the default when it has none. */
export function posePlanOf(gameId: string, root: string = REPO): PosePlan {
  const shown = `yard/games/${gameId}/style/poses.json`;
  const f = join(root, shown);
  if (!existsSync(f)) return { painted: DEFAULT_POSES, roles: {}, enemies: {}, code: [], facing: {}, pieces: {}, from: `the default (${shown} does not exist)` };
  return parsePosePlan(JSON.parse(readFileSync(f, "utf8")), shown);
}

/** The poses one enemy is painted in, by the plan: every enemy's, then its role's, then its own, once each. */
export const posesOf = (plan: PosePlan, id: string, role: string): readonly string[] => [...new Set([...plan.painted, ...(plan.roles[role] ?? []), ...(plan.enemies[id] ?? [])])];

/** What a content key needs a picture for. `piece`: a figure a card stands for on the stage (an installed card's car). */
export type Need = "enemy" | "person" | "card" | "relic" | "place" | "panel" | "piece";

/** One picture the game asks for. */
export type Wanted = {
  readonly need: Need;
  /** The content id (an enemy, person, card, relic or case id), or the catalog key for a place or panel. */
  readonly id: string;
  /** The file names, any one of which is this key's own picture. */
  readonly own: readonly string[];
  /** The file the client shows in its place when the own picture is missing (another's painting), or null. */
  readonly borrows: string | null;
  /** The stand-in the client draws in code when there is no picture at all, or null when it draws a generic one. */
  readonly standin: string | null;
  /** The way a figure must face (enemies left, the detective right), where the table says. */
  readonly facing: "left" | "right" | null;
  /** An enemy's pose, where the game asks for each pose its plan paints; null where one picture stands for the key. */
  readonly pose?: string | null;
};

/**
 * The pictures a game's content asks for, from the content and the game's pose plan: every enemy in each pose the
 * plan paints for it (T1-art-poses, T6-poses: one idle an enemy was asked for where the game paints three), every
 * person, card, relic and case.
 */
export function wantedFromContent(game: Game, plan: PosePlan = { painted: DEFAULT_POSES, roles: {}, enemies: {}, code: [], facing: {}, pieces: {}, from: "the default" }): readonly Wanted[] {
  const c = game.content;
  const w = (need: Need, id: string, own: readonly string[]): Wanted => ({ need, id, own, borrows: null, standin: null, facing: need === "enemy" ? "left" : null });
  const facingOf = (id: string, role: string): "left" | "right" => plan.facing[id] ?? plan.facing[role] ?? "left";
  const piecesOf = (id: string): readonly string[] => [...new Set([...(plan.pieces["*"] ?? []), ...(plan.pieces[id] ?? [])])].map((p) => p.replaceAll("{id}", id));
  // The scaffold's stand-in keys (harness/scaffold/mark.ts) are not the game's content: no picture is asked of them, as
  // the art plan counts none (a game's art stages may run while the pool still holds the scaffold's cards).
  const own = (id: string): boolean => !id.startsWith(SCAFFOLD_PREFIX);
  return [
    ...Object.values(c.enemies)
      .filter((e) => own(e.id))
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      .flatMap((e) => posesOf(plan, e.id, e.role).map((pose): Wanted => ({ ...w("enemy", e.id, [`char.${e.id}.${pose}`]), facing: facingOf(e.id, e.role), pose }))),
    ...Object.keys(c.people).filter(own).sort().map((id) => w("person", id, [`person.${id}`, `bust.${id}`])),
    ...Object.keys(c.cards).filter(own).sort().map((id) => w("card", id, [`card.${id}`])),
    ...Object.keys(c.cards).filter(own).sort().flatMap((id) => piecesOf(id).map((p): Wanted => ({ ...w("piece", id, [p]), pose: p }))),
    ...Object.keys(c.relics).filter(own).sort().map((id) => w("relic", id, [`relic.${id}`])),
    ...placesOf(c.cases, own).map((key) => w("place", key, [key.replaceAll("/", ".")])),
  ];
}

/**
 * The places a game's cases stand on, each once: a case's plate (`place.plate`, the key the client draws it by), several
 * cases sharing one. Read as `bg/case/<case id>` before, a game whose cases stand on an act's or a district's plate was
 * asked for a picture of each case that nothing draws, and never for the plate it does draw.
 */
function placesOf(cases: Game["content"]["cases"], own: (id: string) => boolean): readonly string[] {
  const plate = (id: string, k: unknown): string => (k as { readonly place?: { readonly plate?: string } }).place?.plate ?? `bg/case/${id}`;
  return [...new Set(Object.entries(cases).filter(([id]) => own(id)).map(([id, k]) => plate(id, k)))].sort();
}

/**
 * The first game's list: its client catalog (packages/client/src/shared/assets/catalog.ts), which says what each key
 * shows when its own picture is missing. An enemy's or a person's own picture is one named for its own id; the file
 * the catalog points a borrowing key at is someone else's.
 */
export async function wantedFromNoirCatalog(game: Game): Promise<readonly Wanted[]> {
  const { buildCatalog } = await import("../../../packages/client/src/shared/assets/catalog.ts");
  const rows = buildCatalog(game.content);
  const byKey = new Map(rows.map((r) => [r.key, r]));
  const fileOf = (key: string | null): string | null => (key === null ? null : (byKey.get(key)?.file ?? key.replaceAll("/", ".")));
  const out: Wanted[] = [];
  for (const id of Object.keys(game.content.enemies).sort()) {
    const r = byKey.get(`char/${id}/idle`);
    const own = `char.${id}.idle`;
    const shown = r === undefined ? null : r.file !== own ? r.file : fileOf(r.parent);
    out.push({ need: "enemy", id, own: [own], borrows: shown, standin: r?.standin ?? null, facing: r?.facing ?? "left" });
  }
  for (const id of Object.keys(game.content.people).sort()) {
    const r = byKey.get(`person/${id}`) ?? byKey.get(`bust/${id}`);
    const own = [`person.${id}`, `bust.${id}`];
    const shown = r === undefined ? null : own.includes(r.file) ? fileOf(r.parent) : r.file;
    out.push({ need: "person", id, own, borrows: shown, standin: null, facing: r?.kind === "person" ? r.facing : null });
  }
  for (const r of rows) {
    if (r.kind === "card" || r.kind === "relic") out.push({ need: r.kind, id: r.contentId, own: [r.file], borrows: null, standin: r.standin, facing: null });
    // A place may be staged on another place's plate (the owner's "new skin" names characters, not places).
    else if (r.kind === "bgCase" || r.kind === "bgDistrict" || r.kind === "bgAct" || r.kind === "hub") out.push({ need: "place", id: r.key, own: [r.file], borrows: fileOf(r.parent), standin: r.standin, facing: null });
    else if (r.kind === "panel") out.push({ need: "panel", id: r.key, own: [r.file], borrows: null, standin: null, facing: null });
  }
  return out;
}

/**
 * The facing each figure of a game's art tables gives (`yard/games/<id>/art/tables.ts` exporting `art`, its
 * `cast.<id>.facing`), by id; none for a game whose tables are a function or that has none (ask last-train
 * T6-foe-ahead-facing: a foe ahead on the line faces the train, screen-right, as its table says).
 */
export async function castFacing(gameId: string, root: string = REPO): Promise<Readonly<Record<string, "left" | "right">>> {
  const file = join(root, "yard", "games", gameId, "art", "tables.ts");
  if (!existsSync(file)) return {};
  const { pathToFileURL } = await import("node:url");
  const t = (await import(pathToFileURL(file).href)) as { readonly art?: { readonly cast?: Readonly<Record<string, { readonly facing?: string }>> } };
  return Object.fromEntries(Object.entries(t.art?.cast ?? {}).flatMap(([id, f]) => (f.facing === "left" || f.facing === "right" ? [[id, f.facing]] : [])));
}

export async function wantedFor(gameId: string, game: Game): Promise<readonly Wanted[]> {
  if (GAME_ART[gameId]?.table === "noir-client") return wantedFromNoirCatalog(game);
  const plan = posePlanOf(gameId);
  // The art tables' facing stands over the plan's: the tables are what each figure is painted from.
  return wantedFromContent(game, { ...plan, facing: { ...plan.facing, ...(await castFacing(gameId)) } });
}

/** The file names a batch holds. */
export const filesOf = (batch: Batch): ReadonlySet<string> => new Set(batch.pictures.map((p) => p.file));
