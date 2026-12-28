// The ships of the three peoples (WORLD.md, "The ships"), by id. One that is not here has no picture yet: another of its people stands for it (`standIn` in client/peoples.ts).
//   picture   where its painting is, in the folder that is given; without this, `craft/<id>`. Painted more than once, it has a number, and the highest is taken: `craft/<id>-2`.
//   shape     instead of a painting: whose, and how large (1 to 3), drawn by `shapes.mjs`.
//   form      slab: thick, with an edge. planes: vanes, thin as paper. glass: thin and clear. round: a full body.
//   gun       where it lets go of what it fires.   lift: how far its dark is lighted, less is more (0.78).
//   size      how much larger it is than its ring asks for, and `hold`: the place on it that lies in the ring. What is larger than the sky runs out of it at the top and the right.
//   marks     places that show a state, as [x, y, radius]; `client/fight/shows.ts` says which of them are lit: the six glass bladders of the Oxpecker, the four corvettes and the middle of the Rank, one
//             shutter on each of those four, ten shutters on the Auditor, the three staves of the Edict.
// All places in shares of the picture.
export const CRAFT = {
  picket: { picture: 'navy/melk-corvette', form: 'slab', gun: [0.02, 0.97], size: 1.25 },
  lighter: { picture: 'navy/melk-larger', form: 'slab', gun: [0.05, 0.74], size: 1.5 },
  usualChannels: { picture: 'navy/melk-largest', form: 'slab', gun: [0.05, 0.93], size: 3.1, hold: [0.30, 0.66] },
  // The nine photographs stand for all the others of their people until the look of the ships is chosen: a picture is never taken out before the one that comes for it is in (asked for so, 2026-12-23).
  // The small Bitaxi has lost the two limbs it had: none of theirs has a hand.
  bitaxi1: { picture: 'navy/bitaxi-corvette', form: 'planes', gun: [0.02, 0.97], size: 1.35 },
  bitaxi2: { picture: 'navy/bitaxi-larger', form: 'planes', gun: [0.03, 0.95], size: 1.6 },
  bitaxi3: { picture: 'navy/bitaxi-largest', form: 'planes', gun: [0.03, 0.95], size: 3.1, hold: [0.30, 0.64] },
  court1: { picture: 'navy/court-corvette', form: 'round', gun: [0.30, 0.72], size: 1.3 },
  court2: { picture: 'navy/court-larger', form: 'round', gun: [0.03, 0.96], size: 1.55 },
  // What is left of the Tether in a hand. It is baked from a drawing, not painted (ship/bake.mjs, `organ`); while it is fast to her it is the rope of shots.ts.
  cable: { picture: 'craft/cable', form: 'round', lift: 0.9 },
  court3: { picture: 'navy/court-largest', form: 'round', gun: [0.03, 0.96], size: 3.1, hold: [0.30, 0.64] },
  // The last ship and its shutters: from the same photograph (absolute.mjs). As large as `longship` in client/fight/kinds.ts says.
  everythingInItsPlace: { picture: 'craft/everythingInItsPlace', form: 'round', vast: true, gun: [0.02, 0.5] },
  station: { picture: 'craft/station', form: 'slab', size: 0.66 },
  stationOpen: { picture: 'craft/stationOpen', form: 'slab', size: 0.66 },
};
