/// <reference path="../../../../packages/shell/node_modules/vite/client.d.ts" />
// The spots' sets by their files (skin/spots/<id>.ts), each a part of the script of its own: fetched as the map offers a
// road to its fight (sets-ahead.ts), kept once it is here. The world is built in one go, so a set is here before it is.

import { spotOf, type SpotId } from '../spots.ts';
import type { SpotSet } from './spot.ts';

const FILES = import.meta.glob<{ readonly default: SpotSet }>('./spots/*.ts');
const here = new Map<SpotId, SpotSet>();

const fileOf = (id: SpotId) => FILES[`./spots/${spotOf(id).set ?? id}.ts`];
/** Whether a spot's set is drawn at all: a fight in one that is not waits for nothing. */
export const drawn = (id: SpotId): boolean => fileOf(id) !== undefined;

/** Fetches a spot's set. A spot whose file is not written yet has none, and stands in its country's. */
export async function fetchSet(id: SpotId): Promise<{ readonly set: SpotSet | null }> {
  const file = fileOf(id);
  if (file !== undefined && !here.has(id)) {
    const set = (await file()).default;
    await set.fetch?.(id);
    here.set(id, set);
  }
  return { set: here.get(id) ?? null };
}

/** A spot's set, if it is here. */
export const setHere = (id: SpotId): SpotSet | null => here.get(id) ?? null;
