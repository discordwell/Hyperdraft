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
  // Dark shapes (shapes.mjs) for whoever has no painting yet, small, larger and largest.
  bitaxi1: { shape: ['bitaxi', 1], gun: [0.02, 0.9], size: 1.3 }, bitaxi2: { shape: ['bitaxi', 2], gun: [0.02, 0.92], size: 1.6 }, bitaxi3: { shape: ['bitaxi', 3], gun: [0.02, 0.94], size: 3.1, hold: [0.30, 0.64] },
  court1: { shape: ['court', 1], gun: [0.06, 0.8], size: 1.15 }, court2: { shape: ['court', 2], gun: [0.06, 0.8], size: 1.5 }, court3: { shape: ['court', 3], gun: [0.4, 0.8], vast: true },
};
