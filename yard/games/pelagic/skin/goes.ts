/**
 * How a hunter goes once it is beaten, by its kind of body: a few ways, and each lies afterwards as it fell (client/board/end.ts `laidAt`).
 *
 * `over`: a fish turns belly up and goes down like a weight. `slack`: a squid or a jelly blanches, lets go of its ink and
 * drifts down with its arms hanging. `apart`: what is many comes apart, one after another. `folds`: what has a shell draws in
 * its legs, drops, and rocks on its back. `sleeps`: what breathes lets its breath go, shuts its eyes and lies down, and so does what
 * is full of air or water and has no ink. `up`:
 * birds do not sink. `ploughs`: what is all sword and speed comes down head first and ploughs the bed. `dims`: what lives by
 * its lamp hangs there with its jaw open while that goes out, and sinks in the dark.
 */
export type Goes = 'over' | 'slack' | 'apart' | 'folds' | 'sleeps' | 'up' | 'ploughs' | 'dims'

/** Each by the key of its hunt (content/keys.ts `FIGHTS`); one that is not named goes as a fish does. */
const ways: Readonly<Record<string,Goes>> = {
  'a1-first-stragglers': 'slack', 'a1-first-threads': 'slack', 'a1-biggest': 'slack', 'a1-long': 'apart', 'a1-barracudinas': 'apart', 'a1-gannets': 'up', 'a1-humpback': 'sleeps',
  'a2-swallower': 'sleeps', 'a2-first-cold': 'slack', 'a2-giant': 'slack', 'a2-seal': 'sleeps', 'a2-phronima': 'folds',
  'a3-first-frozen': 'slack', 'a3-phantom': 'slack', 'a3-first-slime': 'apart', 'a3-rattails': 'apart', 'a3-brisinga': 'apart', 'a3-first-shells': 'folds', 'a3-spider': 'folds', 'a3-wavers': 'folds', 'a3-carrier': 'folds', 'a3-goosebeak': 'sleeps',
  'a1-mackerel': 'ploughs', 'a2-first-lamp': 'dims', 'a2-red': 'dims',
  'boss-1': 'ploughs', 'boss-1b': 'ploughs', 'boss-1c': 'sleeps', 'boss-1d': 'sleeps', 'boss-2': 'dims', 'boss-2b': 'sleeps', 'boss-2c': 'slack', 'boss-2d': 'sleeps', 'boss-3': 'slack', 'boss-3b': 'slack', 'boss-3c': 'slack',
}
export const goes = (hunt: string): Goes => ways[hunt] ?? 'over'
