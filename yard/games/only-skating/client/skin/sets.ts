/// <reference path="../../../../packages/shell/node_modules/vite/client.d.ts" />
// The spots' sets by their files (skin/spots/<id>.ts), each a part of the script of its own: fetched as the map offers a
// road to its fight (sets-ahead.ts), kept once it is here. The world is built in one go, so a set is here before it is.

import { spotOf, type SpotId } from '../spots.ts';
import type { Paints, SpotSet } from './spot.ts';

const FILES = import.meta.glob<{ readonly default: SpotSet }>('./spots/*.ts');
const here = new Map<SpotId, SpotSet>(), painted = new Map<SpotId, Paints>();

const fileOf = (id: SpotId) => FILES[`./spots/${spotOf(id).set ?? id}.ts`];
/** Whether a spot's set is drawn at all: a fight in one that is not waits for nothing. */
export const drawn = (id: SpotId): boolean => fileOf(id) !== undefined;

/** Fetches a spot's set. A spot whose file is not written yet has none, and stands in its country's. */
export async function fetchSet(id: SpotId | null): Promise<{ readonly set: SpotSet | null }> {
  // The Last Park is no spot: only its people have pictures to come.
  if (id === null) return (await (await import('./cutouts/fight.ts')).paintsOf(null).fetch(), { set: null });
  const file = fileOf(id);
  if (file !== undefined && !here.has(id)) {
    const [{ default: set }, { paintsOf }] = await Promise.all([file(), import('./cutouts/fight.ts')]), paints = paintsOf(id);
    // A place that is painted needs nothing of what is built there.
    await Promise.all([paints.fetch(), paints.world === null ? set.fetch?.(id) : undefined]);
    painted.set(id, paints);
    here.set(id, set);
  }
  return { set: here.get(id) ?? null };
}

/** A spot's set, if it is here. */
export const setHere = (id: SpotId): SpotSet | null => here.get(id) ?? null;
/** How its fight is painted, once its set is here (cutouts/fight.ts). */
export const paintsHere = (id: SpotId): Paints | null => painted.get(id) ?? null;
