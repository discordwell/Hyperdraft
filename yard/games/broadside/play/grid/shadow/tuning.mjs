// How heavy each captain is on Hard, of 12 for her: his hull, by his id (captains.mjs). One table by itself, because it is counted and set again and again (../players/) while what he is stays as it is.
// Set on 23 December 2026 so that the strong player, who chooses at the stops by what a card is worth in a match (VALUES in ../players/plans.mjs), wins a third to a half of all Hard runs and four of five first acts, and a match costs about 3 and an end about 4.
// How: `node grid/shadow/count.mjs runs plan=best seeds=36 time=250`. A captain whose match costs more than the others of his act gets a section less, and never a shorter look ahead.
export const HULL = {
  headlong: 8, fuse: 16, fullside: 14, interceptor: 11, heldfire: 15, sealed: 11, ambush: 16, carrier: 11,
  belt: 16, escort: 16, range: 15, boarder: 11, inout: 14, spearhead: 7, salvo: 16,
  twice: 12, deadstop: 16, blindside: 16, onepass: 16, closing: 16, other: 16,
}
