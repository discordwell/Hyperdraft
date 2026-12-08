// Where a game's art is, and what pictures its content asks for.
//
// The art of the first game is not in git's working trees: it lives in Git LFS under `art-runs/yard-noir` at the
// repository's root, and a sparse worktree may not hold it. `YARD_ART_RUNS` names the folder when it is elsewhere.
// Each game's manifest, `yard/games/<id>/game.json`, names its art run as its `art`; a game with none has no entry.

import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Game } from "../../../packages/core/src/index.ts";
import { gameIds, readManifest } from "../../../packages/core/node/manifest.ts";
import type { Batch } from "./batch.ts";

/** The repository's root: yard/tools/art/check -> the folder above yard/. */
export const REPO = resolve(import.meta.dirname, "../../../..");

export type GameArt = {
  /** The art run, relative to the repository's root. */
  readonly runs: string;
  /** The kept style: its finals are `final/<style>`, its raw pictures `raw/<style>`. */
  readonly style: string;
  /** The references and anchors file in `references/`, or null for a game with none recorded yet. */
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

export const referencesPath = (file: string): string => join(import.meta.dirname, "references", file);

/** What a content key needs a picture for. */
export type Need = "enemy" | "person" | "card" | "relic" | "place" | "panel";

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
};

/** The pictures a game's content asks for, from the content alone: every enemy, person, card, relic and case. */
export function wantedFromContent(game: Game): readonly Wanted[] {
  const c = game.content;
  const w = (need: Need, id: string, own: readonly string[]): Wanted => ({ need, id, own, borrows: null, standin: null, facing: need === "enemy" ? "left" : null });
  return [
    ...Object.keys(c.enemies).sort().map((id) => w("enemy", id, [`char.${id}.idle`])),
    ...Object.keys(c.people).sort().map((id) => w("person", id, [`person.${id}`, `bust.${id}`])),
    ...Object.keys(c.cards).sort().map((id) => w("card", id, [`card.${id}`])),
    ...Object.keys(c.relics).sort().map((id) => w("relic", id, [`relic.${id}`])),
    ...Object.keys(c.cases).sort().map((id) => w("place", `bg/case/${id}`, [`bg.case.${id}`])),
  ];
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

export async function wantedFor(gameId: string, game: Game): Promise<readonly Wanted[]> {
  return GAME_ART[gameId]?.table === "noir-client" ? wantedFromNoirCatalog(game) : wantedFromContent(game);
}

/** The file names a batch holds. */
export const filesOf = (batch: Batch): ReadonlySet<string> => new Set(batch.pictures.map((p) => p.file));
