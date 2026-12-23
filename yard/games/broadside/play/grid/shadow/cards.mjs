// The cards and the parts as numbers: ../../../cards.md says them in words. What a card does is in ships.mjs (whatever goes out) and core.mjs (guns, orders).
/** cost: orders. kind of thing: `ship` goes out and stays, `torp` runs, `mine` lies, `gun` waits in its bay, `order` is done at once.
 *  A ship: go spaces when it is sent, hull, hits: to the foe it is with, fuel: turns it can be out, fly: over everything, at: 'once' when it does not wait for the turn to end. */
export const CARDS = {
  // small craft
  fighters: { cost: 1, ship: 1, fly: 1, at: 'once', go: 6, hull: 1, hits: 1, fuel: 3, clears: 1 }, // clears: torpedoes and flights it is sent to
  bombers: { cost: 1, ship: 1, fly: 1, go: 4, hull: 1, hits: 4, loads: 1, fuel: 4 },
  drones: { cost: 1, ship: 1, fly: 1, go: 5, hull: 1, hits: 1, flights: 2, stays: 1 }, // stays: there is no way back aboard
  lead: { cost: 1, ship: 1, fly: 1, go: 6, hull: 1, hits: 1, leads: 1, fuel: 3 },
  guard: { cost: 1, ship: 1, fly: 1, go: 4, hull: 1, guards: 1, near: 3, fuel: 4 },
  // escorts
  corvette: { cost: 1, ship: 1, go: 3, hull: 2, hits: 2 },
  tug: { cost: 1, ship: 1, go: 4, hull: 1, shoves: 2 },
  boat: { cost: 1, ship: 1, go: 4, hull: 1, boards: 2, upto: 6 },
  frigate: { cost: 2, ship: 1, go: 2, hull: 4, hits: 3, holds: 1, great: 1 }, // great: lost, it is lost for good
  tender: { cost: 1, ship: 1, go: 3, hull: 2, mends: 2 },
  decoy: { cost: 0, ship: 1, go: 2, hull: 1, lures: 1 },
  destroyer: { cost: 2, ship: 1, go: 3, hull: 3, hits: 2, sends: 2, great: 1 }, // sends: a torpedo straight ahead every so many turns
  layer: { cost: 1, ship: 1, go: 3, hull: 1, lays: 1 },
  // ordnance
  torpedo: { cost: 1, torp: 1, run: 3, hits: 4 },
  slow: { cost: 1, torp: 1, run: 2, hits: 8 },
  mine: { cost: 0, mine: 1, hits: 5 },
  spread: { cost: 2, torp: 1, run: 3, hits: 2, side: 1 },
  gun: { cost: 1, gun: 1, brings: 2 },
  long: { cost: 2, gun: 1, brings: 4, through: 1 },
  close: { cost: 1, gun: 1, brings: 3, itself: 1 },
  // orders
  grapple: { cost: 1, order: 'foe', within: 3, turns: 2 },
  scramble: { cost: 0, order: 'me', flights: 2 },
  aboard: { cost: 0, order: 'me' },
  again: { cost: 2, order: 'me' },
  rerun: { cost: 1, order: 'me' },
  ahead: { cost: 1, order: 'me', go: 4 },
  over: { cost: 2, order: 'wheel' }, // once a fight
  petition: { cost: 0, order: 'none' }, // it only lies in a hand, for as long as the run still puts it into decks (../../run/road.mjs)
}
/** The upgrade: the same card, and one new thing. `of`: the card it is in everything else. */
const up = (id, more) => { CARDS[`${id}2`] = { ...CARDS[id], of: id, ...more } }
up('fighters', { fuel: 5 })
up('bombers', { loads: 2 })
up('drones', { covers: 1 }) // a lost one takes the shot meant for the next ship
up('lead', { torps: 1 }) // torpedoes that hit it this turn bring 1 more as well
up('guard', { guards: 2 })
up('corvette', { stops: 1 }) // what it stands beside cannot shoot past it
up('tug', { pulls: 1 })
up('boat', { takes: 1 })
up('frigate', { heals: 1 })
up('tender', { loads: 1 })
up('decoy', { hull: 3 })
up('destroyer', { sends: 1 })
up('layer', { lays: 3 })
up('torpedo', { turns: 1 })
up('slow', { hull: 2 }) // the first thing that would take it out does not
up('mine', { holds: 2 })
up('spread', { both: 1 }) // from every free bay of both sides
up('gun', { alone: 2 })
up('long', { reach: 8 })
up('close', { hold: 1 }) // what it hits and does not break does not move this turn
up('grapple', { draws: 1 })
up('scramble', { free: 1 })
up('aboard', { free: 1 }) // and they go out again for nothing this turn
up('again', { cost: 1 })
up('rerun', { cost: 0 })
up('ahead', { wheel: 1 }) // and the wheel answers next turn as always
up('over', { cost: 1 })
/** Which card it is, upgraded or not. */
export const plain = (id) => CARDS[id]?.of ?? id

/** What can be bolted on for a run. Each gives something and takes something. */
export const PARTS = {
  deck2: { out: 7, hand: 4 },
  bunkers: { fuel: 2 }, // a hit on a bay costs hull as well
  catapult: {}, // what is laid on her port bow bay leaves at once, and no gun lies there
  ram: { hits: 6 }, // to whom she only shoves aside; a hit on her bow costs double
  magazine: { hits: 2, run: -1 },
  bowTugs: {}, // once a fight the wheel answers this turn, for all three orders
  telegraph: { slow: 1, fast: 4 },
  crew: {}, // a bay that was hit can be used the same turn
}
