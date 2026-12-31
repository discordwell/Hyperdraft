/// <reference path="../../../../packages/shell/node_modules/vite/client.d.ts" />
// The spots' sets by their files (skin/spots/<id>.ts), each a part of the script of its own: fetched as the map offers a
// road to its fight (sets-ahead.ts), kept once it is here. The world is built in one go, so a set is here before it is.

import { spotOf, type SpotId } from '../spots.ts';
import type { Paints, SpotSet } from './spot.ts';

const FILES = import.meta.glob<{ readonly default: SpotSet }>('./spots/*.ts');
const here = new Map<SpotId, SpotSet>(), painted = new Map<SpotId, Paints>();

/**
 * Places that show what the cast has taken out, a theatre, masked guests at a table, a machine for numbers: until each is painted (cutouts/places.ts)
 * its fight stands in the dome as it is, with nothing of it (docs/yard/only-skating/cast.md, "Things in the rooms that go").
 */
const EMPTIED: ReadonlySet<SpotId> = new Set(['cart', 'cart-again', 'stalls', 'queue', 'buffet', 'frame', 'frame-sold']);
const fileOf = (id: SpotId) => EMPTIED.has(id) ? undefined : FILES[`./spots/${spotOf(id).set ?? id}.ts`];
/** Whether a spot's set is drawn at all: a fight in one that is not waits for nothing. */
export const drawn = (id: SpotId): boolean => EMPTIED.has(id) || fileOf(id) !== undefined;

/** Fetches her pictures alone, for the title. */
export const fetchHer = async (golden: boolean): Promise<object> => (await (await import('./cutouts/fight.ts')).fetchHer(golden), {});

/** Fetches a spot's set. A spot whose file is not written yet has none, and stands in its country's. */
export async function fetchSet(id: SpotId | null): Promise<{ readonly set: SpotSet | null }> {
  // The Last Park is no spot.
  if (id === null) return (await (await import('./cutouts/fight.ts')).paintsOf('last-park').fetch(), { set: null });
  if (!painted.has(id)) {
    const [set, { paintsOf }] = await Promise.all([fileOf(id)?.().then((m) => m.default) ?? null, import('./cutouts/fight.ts')]), paints = paintsOf(id);
    // A place that is painted needs nothing of what is built there.
    await Promise.all([paints.fetch(), paints.world === null ? set?.fetch?.(id) : undefined]);
    painted.set(id, paints);
    if (set !== null) here.set(id, set);
  }
  return { set: here.get(id) ?? null };
}

/** A spot's set, if it is here. */
export const setHere = (id: SpotId): SpotSet | null => here.get(id) ?? null;
/** How its fight is painted, once its set is here (cutouts/fight.ts). */
export const paintsHere = (id: SpotId): Paints | null => painted.get(id) ?? null;
