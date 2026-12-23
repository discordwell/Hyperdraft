// How heavy each captain is on Hard, of 12 for her: his hull, by his id (captains.mjs). One table by itself, because it is counted and set again and again (../players/) while what he is stays as it is.
// Set on 23 December 2026 so that the strong player, who chooses at the stops by what a card is worth in a match (VALUES in ../players/plans.mjs), wins a third to a half of all Hard runs and four of five first acts, and a match costs about 3 and an end about 4.
// How: `node grid/shadow/count.mjs runs plan=best seeds=36 time=250`. A captain whose match costs more than the others of his act gets a section less, and never a shorter look ahead.
export const HULL = {
  headlong: 6, fuse: 14, fullside: 8, interceptor: 7, heldfire: 8, sealed: 7, ambush: 9, carrier: 11,
  belt: 8, escort: 10, range: 8, boarder: 10, inout: 6, spearhead: 6, salvo: 14,
  twice: 6, deadstop: 10, blindside: 11, onepass: 14, closing: 9, other: 11,
}
