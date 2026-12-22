// Every ship of the others: whose it is, what kind of body the light meets, and the places on its picture that do something, in shares of the picture (see WORLD.md).
//   form    web: lines, only its spars are round. round: a full body. slab: thick, with an edge. planes: vanes, thin as paper. glass: thin and clear.
//   modelled  its picture was made in 3D and is a PNG; the others are painted.
//   picture   where its painting is, beside the others' folder, when it is not there under its id.
//   spars   where the spars of a web are, as [x, y, x, y, half how thick], when the picture alone does not tell.
//   gun     where it lets go of what it fires.      marks    places that show a state, as [x, y, radius]: `client/fight/shows.ts` says which of them are lit.
const drawn = (form, o = {}) => ({ people: 'drawn', form, ...o }), poured = (form, o = {}) => ({ people: 'poured', form, ...o }), still = (form, o = {}) => ({ people: 'still', form, ...o }), hollow = (form, o = {}) => ({ people: 'hollow', form, ...o });
export const CRAFT = {
  picket: drawn('web', { modelled: true, gun: [0.555, 0.48] }), greaser: drawn('web', { spars: [[0.03, 0.932, 0.97, 0.068, 0.008]] }), tagalong: drawn('round', { gun: [0.09, 0.78] }), clerk: drawn('web'), fireship: drawn('round'), seenAndNotHeard: drawn('round'),
  ifEveryoneDidThat: drawn('web'), handsToYourself: drawn('round'), usualChannels: drawn('web'), cable: drawn('round'),
  bumboat: hollow('glass'), bailiff: hollow('slab'), wrecker: hollow('slab'), limpet: hollow('glass'), tick: hollow('glass'), pressBoat: hollow('slab'), lighter: hollow('web'),
  boom: poured('slab'), bosun: poured('slab'), cutter: poured('slab'), kettle: poured('round', { picture: '../dress/kettle' }), loft: poured('round'), pigeon: poured('slab'), bouncer: poured('glass'), turretA: poured('round'), turretB: poured('round'), turretC: poured('round'), turretD: poured('round'), knowYourStation: poured('slab'),
  thankYouForWaiting: poured('slab'), leastSaid: poured('slab'), porter: poured('slab'), properDistance: poured('slab'), blockship: poured('round'),
  monitor: still('planes'), oyster: still('planes'), relief: still('round'), hospital: still('planes'), ram: still('planes'), duellist: still('planes'), lightsOutAtNine: still('planes'), wipeYourFeet: still('planes'), weDontDoThatHere: still('planes'), everythingInItsPlace: still('planes', { modelled: true }), station: still('planes'), 'station-lit': still('planes', { gear: true }),
};
