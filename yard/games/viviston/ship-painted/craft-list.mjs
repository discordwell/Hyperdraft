// Every ship of the others: whose it is, what kind of body the light meets, and the places on its picture that do something, in shares of the picture (see WORLD.md).
//   form    web: lines, only its spars are round. round: a full body. slab: thick, with an edge. planes: vanes, thin as paper. glass: thin and clear.
//   modelled  its picture was made in 3D and is a PNG; the others are painted.
//   picture   where its painting is, beside the others' folder, when it is not there under its id.
//   spars   where the spars of a web are, as [x, y, x, y, half how thick], when the picture alone does not tell.
//   gun     where it lets go of what it fires.      marks    places that show a state, as [x, y, radius]: `client/fight/shows.ts` says which of them are lit.
const drawn = (form, o = {}) => ({ people: 'drawn', form, ...o }), poured = (form, o = {}) => ({ people: 'poured', form, ...o }), still = (form, o = {}) => ({ people: 'still', form, ...o }), hollow = (form, o = {}) => ({ people: 'hollow', form, ...o });
export const CRAFT = {
  picket: drawn('web', { modelled: true, gun: [0.555, 0.48] }), greaser: drawn('web', { spars: [[0.03, 0.932, 0.97, 0.068, 0.008]], gun: [0.48, 0.55] }), tagalong: drawn('round', { gun: [0.09, 0.78] }), clerk: drawn('web'), fireship: drawn('round', { gun: [0.17, 0.5] }), seenAndNotHeard: drawn('round'),
  ifEveryoneDidThat: drawn('web'), handsToYourself: drawn('round'), usualChannels: drawn('web', { modelled: true }), cable: drawn('round'),
  bumboat: hollow('glass', { gun: [0.30, 0.62] }), bailiff: hollow('slab', { gun: [0.12, 0.39] }), wrecker: hollow('slab', { gun: [0.47, 0.50] }), limpet: hollow('glass', { gun: [0.55, 0.45] }), tick: hollow('glass', { gun: [0.21, 0.44], marks: [[0.405, 0.46, 0.022], [0.445, 0.485, 0.034], [0.505, 0.50, 0.040], [0.60, 0.455, 0.062], [0.72, 0.385, 0.066], [0.865, 0.32, 0.094]] }), pressBoat: hollow('slab'), lighter: hollow('web'),
  boom: poured('slab', { gun: [0.22, 0.42] }), bosun: poured('slab', { gun: [0.5, 0.38] }), cutter: poured('slab', { gun: [0.45, 0.56] }), kettle: poured('round', { picture: '../dress/kettle', gun: [0.36, 0.42] }), loft: poured('round', { gun: [0.6, 0.36] }), pigeon: poured('slab', { gun: [0.38, 0.55] }), bouncer: poured('glass', { gun: [0.2, 0.62] }), turretA: poured('round'), turretB: poured('round'), turretC: poured('round'), turretD: poured('round'), knowYourStation: poured('slab'),
  thankYouForWaiting: poured('slab'), leastSaid: poured('slab'), porter: poured('slab'), properDistance: poured('slab'), blockship: poured('round'),
  monitor: still('planes'), oyster: still('planes'), relief: still('round'), hospital: still('planes'), ram: still('planes'), duellist: still('planes'), lightsOutAtNine: still('planes'), wipeYourFeet: still('planes'), weDontDoThatHere: still('planes'), everythingInItsPlace: still('planes', { modelled: true }), station: still('planes'), 'station-lit': still('planes', { gear: true }),
};
