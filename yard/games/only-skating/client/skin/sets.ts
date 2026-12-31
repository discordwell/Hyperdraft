// The fights as they are painted (cutouts/), by the spot each stands in: fetched as the map offers a road to it
// (sets-ahead.ts) and kept once it is here. The stage is built in one go, so its pictures are here before it is.

import type { SpotId } from '../spots.ts';
import { fetchHer as hers, fetchPeople, paintsOf, peopleHere } from './cutouts/fight.ts';
import type { Paints } from './cutouts/paints.ts';

export { fetchPeople, peopleHere };

const here = new Map<SpotId, Paints>();

/** Fetches her pictures alone, for the title. */
export const fetchHer = async (golden: boolean): Promise<object> => (await hers(golden), {});

/** Fetches a spot's place with everybody who fights there; the Last Park is no spot (null). */
export async function fetchSet(id: SpotId | null): Promise<object> {
  if (id === null) return await paintsOf('last-park').fetch(), {};
  if (!here.has(id)) {
    const paints = paintsOf(id);
    await paints.fetch();
    here.set(id, paints);
  }
  return {};
}

/** How a spot's fight is painted, once its pictures are here. */
export const paintsHere = (id: SpotId): Paints | null => here.get(id) ?? null;
