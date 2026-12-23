// Two captains who stand in for the real ones of a toy until it brings them (`captain` of a fight in its lineups: ../../duel.md). They are what the map and the pages show; whom she fights is the fight they stand in for. Goes when ../grid/shadow brings its own.
const n = (k, id) => Array(k).fill(id)
export const STAND = [
  { hull: 12, deck: [...n(4, 'fighters'), ...n(3, 'bombers'), 'lead', 'guard', ...n(2, 'drones'), ...n(2, 'torpedo'), 'scramble'], parts: ['bunkers'] },
  { hull: 14, deck: [...n(4, 'gun'), ...n(2, 'close'), 'spread', ...n(3, 'corvette'), 'frigate', ...n(2, 'grapple'), 'mine'], parts: [] },
]
