// The asset catalog (SPEC §10): every content id mapped to one image key, a
// flat file name, a stand-in and a facing. The client asks for a key and never
// builds a path; real art drops into `public/art/<skin>/` by file name.
//
// The rows are a pure function of content (catalog.gen.ts is this function's
// output, checked by a test), and which files exist is read from disk by
// scripts/sync-art.ts into `public/art/<skin>/status.json`, which the page
// loads at start-up. A key with no file is drawn in code (draw/).

import type { Content, EnemyDef } from "@yard/core";

export type AssetKind = "char" | "bust" | "bgCase" | "bgAct" | "scene" | "card" | "relic" | "panel";

export type Facing = "left" | "right";

export type CatalogRow = {
  readonly key: string;
  readonly kind: AssetKind;
  /** The content id it depicts: an enemy, card, relic or case id, an act number, a character's name. */
  readonly contentId: string;
  /** Its file name in `public/art/<skin>/`, without the extension (PNG or WebP; WebP wins). */
  readonly file: string;
  /** The stand-in's file name in `public/art/<skin>/standin/`, without extension, or null for none. */
  readonly standin: string | null;
  /** Which way the drawing must face on screen (packet A: Augie right, enemies left). */
  readonly facing: Facing;
  /** Which way the stand-in faces, so a wrong-way stand-in is mirrored in code. */
  readonly standinFacing: Facing;
  /** Scale on top of the character's idle constant (packet A measured the examine pose's head 16% large). */
  readonly poseScale: number;
  /** For an enemy: its role and act, which pick the drawn silhouette. */
  readonly role: string | null;
  readonly act: number | null;
};

export const AUGIE_POSES = ["idle", "boot", "lens", "lips", "key", "book", "drink", "hurt"] as const;
export const ENEMY_POSES = ["idle", "attack", "hit"] as const;
export const BOSS_POSES = ["idle", "attack1", "attack2", "hit", "defeat"] as const;
/** The story's speaking characters with a bust (SPEC §10). */
export const BUSTS = ["augie", "ida", "strand", "doc", "rosa", "tuesday", "benny"] as const;
export const PANELS = ["room9", "ball", "ending"] as const;

/** Skin A's stand-ins for Augie's poses (SPEC §8.2). */
const AUGIE_STANDIN: { readonly [P in (typeof AUGIE_POSES)[number]]: string } = {
  idle: "detective_idle",
  boot: "detective_punch",
  lens: "detective_examine",
  lips: "detective_idle",
  key: "detective_examine",
  book: "detective_examine",
  drink: "detective_idle",
  hurt: "detective_idle",
};

/** Skin A's act plates. */
const ACT_PLATE: Readonly<Record<number, string>> = { 1: "bg_alley", 2: "bg_alley_red", 3: "bg_lodge" };

/** Cards with their own stand-in art, by act recolour (SPEC §10: Haymaker and Shot of Rye only). */
const CARD_STANDIN: Readonly<Record<string, string>> = { haymaker: "card_haymaker", shot_of_rye: "card_rye" };

function standinFacing(name: string | null): Facing {
  return name !== null && name.startsWith("detective") ? "right" : "left";
}

function enemyStandin(def: EnemyDef, pose: string): string | null {
  const act = def.acts[0] ?? 1;
  if (act === 3) return pose === "idle" ? (def.role === "summon" ? "summoned_idle" : "cultist_idle") : null;
  if (def.role !== "bruiser" && def.role !== "minion") return null;
  const base = pose === "attack" || pose === "attack1" || pose === "attack2" ? "hoodlum_attack" : pose === "idle" || pose === "hit" ? "hoodlum_idle" : null;
  if (base === null) return null;
  return act === 2 ? `${base}_red` : base;
}

const row = (r: Omit<CatalogRow, "standinFacing"> & { readonly standinFacing?: Facing }): CatalogRow => ({ ...r, standinFacing: r.standinFacing ?? standinFacing(r.standin) });

/** Every row the content needs, in a stable order. */
export function buildCatalog(content: Content): CatalogRow[] {
  const rows: CatalogRow[] = [];
  for (const pose of AUGIE_POSES) {
    rows.push(row({ key: `char/augie/${pose}`, kind: "char", contentId: "augie", file: `char.augie.${pose}`, standin: AUGIE_STANDIN[pose], facing: "right", poseScale: AUGIE_STANDIN[pose] === "detective_examine" ? 0.86 : 1, role: null, act: null }));
  }
  const enemies = Object.values(content.enemies).sort((a, b) => (a.id < b.id ? -1 : 1));
  for (const def of enemies) {
    const poses = def.role === "boss" ? BOSS_POSES : ENEMY_POSES;
    for (const pose of poses) {
      rows.push(row({ key: `char/${def.id}/${pose}`, kind: "char", contentId: def.id, file: `char.${def.id}.${pose}`, standin: enemyStandin(def, pose), facing: "left", poseScale: 1, role: def.role, act: def.acts[0] ?? 1 }));
    }
  }
  for (const b of BUSTS) rows.push(row({ key: `bust/${b}`, kind: "bust", contentId: b, file: `bust.${b}`, standin: null, facing: "right", poseScale: 1, role: null, act: null }));
  const cases = Object.values(content.cases).sort((a, b) => (a.id < b.id ? -1 : 1));
  for (const c of cases) rows.push(row({ key: `bg/case/${c.id}`, kind: "bgCase", contentId: c.id, file: `bg.case.${c.id}`, standin: ACT_PLATE[c.act] ?? null, facing: "right", poseScale: 1, role: null, act: c.act }));
  for (const a of [1, 2, 3]) rows.push(row({ key: `bg/act/${a}`, kind: "bgAct", contentId: String(a), file: `bg.act.${a}`, standin: ACT_PLATE[a] ?? null, facing: "right", poseScale: 1, role: null, act: a }));
  for (const c of cases) rows.push(row({ key: `scene/${c.id}`, kind: "scene", contentId: c.id, file: `scene.${c.id}`, standin: null, facing: "left", poseScale: 1, role: null, act: c.act }));
  const cards = Object.values(content.cards).sort((a, b) => (a.id < b.id ? -1 : 1));
  for (const c of cards) rows.push(row({ key: `card/${c.id}`, kind: "card", contentId: c.id, file: `card.${c.id}`, standin: CARD_STANDIN[c.id] ?? null, facing: "right", poseScale: 1, role: null, act: null }));
  const relics = Object.values(content.relics).sort((a, b) => (a.id < b.id ? -1 : 1));
  for (const r of relics) rows.push(row({ key: `relic/${r.id}`, kind: "relic", contentId: r.id, file: `relic.${r.id}`, standin: null, facing: "right", poseScale: 1, role: null, act: null }));
  for (const p of PANELS) rows.push(row({ key: `panel/${p}`, kind: "panel", contentId: p, file: `panel.${p}`, standin: null, facing: "right", poseScale: 1, role: null, act: null }));
  return rows;
}

/** catalog.gen.ts's text for a list of rows. */
export function catalogSource(rows: readonly CatalogRow[]): string {
  return [
    "// Generated by scripts/sync-art.ts from content (SPEC §10). Do not edit; run `pnpm client:art`.",
    "// test/shared/assets.test.ts fails when this file is stale.",
    "",
    'import type { CatalogRow } from "./catalog.ts";',
    "",
    "export const CATALOG: readonly CatalogRow[] = [",
    ...rows.map((r) => `  ${JSON.stringify(r)},`),
    "];",
    "",
  ].join("\n");
}

/** What a skin's folder holds, written by scripts/sync-art.ts and loaded by the page. */
export type ArtStatus = {
  readonly skin: string;
  /** Real art present, file name (without extension) to its file with extension. */
  readonly real: Readonly<Record<string, string>>;
  /** Stand-ins present, by stand-in name, with the act recolours (`_red`, `_green`) as their own names. */
  readonly standins: Readonly<Record<string, string>>;
};
