// Who a run's end stands on its page, by the paintings the fights already draw them from (stage/end-people.tsx).

import type { Content, EnemyId } from "@yard/core";
import { artIdOf } from "../../shared/assets/catalog.ts";
import { castFigure, catalogRow, paintedFile } from "../../shared/assets/resolve.ts";
import { enemyShare, personShare } from "../../shared/layout/figures.ts";
import { MADE } from "../../stage/made.ts";
import type { OnPage } from "./EndPage.tsx";

/** Somebody by his painting: its file, which way he is painted, and how tall he is beside the detective. */
export type Stood = { readonly file: string; readonly faces: 1 | -1; readonly share: number };

const facing = (key: string): 1 | -1 => (catalogRow(key)?.facing === "right" ? 1 : -1);

/** Whoever felled him, under the name he was met by; null for one who has no body of his own. */
export function felledBy(content: Content, by: { readonly enemy: string; readonly cast: string | null } | undefined): (Stood & { readonly name: string }) | null {
  if (by === undefined) return null;
  const id = castFigure(by.enemy, by.cast, []) ?? by.enemy;
  const file = `char.${artIdOf(id)}.idle`;
  if (!MADE.has(file)) return null;
  return { file, faces: facing(`char/${id}/idle`), share: enemyShare(content, id), name: by.cast ?? content.enemies[by.enemy as EnemyId]?.name ?? "" };
}

/** Somebody by the picture of their face, `bust/<id>`: as they stand by, or else as they fight. Everybody who stands by is painted looking right. */
export function standsBy(content: Content, id: string): Stood | null {
  const key = `person/${id}`;
  const file = catalogRow(key) === null ? null : (paintedFile(key) ?? `person.${id}`);
  if (file !== null && MADE.has(file)) return { file, faces: 1, share: personShare(id) };
  const fights = `char.${artIdOf(id)}.idle`;
  return MADE.has(fights) ? { file: fights, faces: facing(`char/${id}/idle`), share: enemyShare(content, id) } : null;
}

/** The detective: at rest, down on one knee, and with his flask up. */
export const AUGIE = { file: "char.augie.idle", down: "char.augie.stagger", glad: "char.augie.drink", faces: 1 } as const;

/** When his flask goes up, in ms. */
const GLAD_MS = 900;

/** Him after a win, his feet at `x`, `y`. */
export const glad = (x: number, y: number, tall: number, act: number): OnPage => ({ file: AUGIE.file, rest: AUGIE.file, faces: AUGIE.faces, then: { file: AUGIE.glad, at: GLAD_MS }, x, y, tall, act, name: "Augie Sloane" });
