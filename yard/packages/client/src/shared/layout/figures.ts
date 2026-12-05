// How tall each figure stands, as the story makes it (the art manifest's
// `height`, tools/art/finals.ts HEIGHTS): a share of the detective's height.
// The encounter layout sizes the figures and lays the intent lane round the
// heads from these, and the stage and its DOM fallback draw at the layout's
// heights, so a bubble and a head never disagree.

import type { CaseId, Content, EnemyId } from "@yard/core";
import { enemiesOfCase } from "@yard/core";
import { artManifest, personEntry } from "../assets/resolve.ts";
import { STAGE } from "./encounter.ts";

/**
 * Story sizes the art's own height gets wrong, as a share of the detective's, over the manifest's. 2026-12-04 (the task
 * after screen look 1): "a sewer rat stands as high as the detective's hip in the cellar. Give animals and small figures
 * a story size that fits the room (a big rat is knee-high at most)". The manifest's 0.168 drew the rat at 0.4 of him;
 * a knee is about a quarter of a man's height. Asked of the art run (notes/screen-art-asks.md item 3).
 */
const STORY: Readonly<Record<string, number>> = { sewer_rat: 0.25 };

/** A small animal's size when the finals have no figure for it: knee-high, as `STORY`'s rat. */
const SWARM = 0.25;

/**
 * A figure's idle height as a share of the detective's: its story size where the art's is wrong, else the manifest's
 * when the finals have one, else a rat is small and everyone else stands as tall as the detective (the maintainer's
 * ruling, 2026-12-03: "An enemy stands as tall as the detective unless the story makes it small (a rat) or big").
 */
function heightShare(id: string, role: string): number {
  const story = STORY[id];
  if (story !== undefined) return story;
  const h = artManifest()?.characters[id]?.height;
  if (h !== undefined) return h / (STAGE.feet - STAGE.head);
  return role === "swarm" ? SWARM : 1;
}

/** An enemy kind's height share, its role read from content. */
export function enemyShare(content: Content, id: string): number {
  return heightShare(id, content.enemies[id as EnemyId]?.role ?? "minion");
}

/** A bystander's height share (rule 184): the manifest's figure where the finals have one, else a little under the detective. */
export function personShare(who: string): number {
  const h = personEntry(who)?.height;
  return h === undefined ? 0.93 : h / (STAGE.feet - STAGE.head);
}

/** What the encounter layout reads of the figures: each enemy's share by its kind (null, unknown, stands as the detective), and the case's tallest. */
export function figureCounts(content: Content, caseId: string, kinds: readonly (string | null)[]): { readonly heights: readonly number[]; readonly tallest: number } {
  return { heights: kinds.map((k) => (k === null ? 1 : enemyShare(content, k))), tallest: tallestOfCase(content, caseId) };
}

/**
 * The tallest share among every enemy the case can bring (its slots, and whoever its Scene and its enemies summon), so
 * a fight keeps one scale from its first turn: the Peacoat comes down at the end of enemy turn 1, and the stage is
 * already drawn for him.
 */
function tallestOfCase(content: Content, caseId: string): number {
  const def = content.cases[caseId as CaseId];
  if (def === undefined) return 1;
  let tallest = 1;
  for (const id of enemiesOfCase(content, def)) tallest = Math.max(tallest, enemyShare(content, id));
  return tallest;
}
