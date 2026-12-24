// How heavy each captain is on Hard, of 12 for her: his hull, by his id (captains.mjs). One table by itself, because it is counted and set again and again (../players/) while what he is stays as it is.
// Set on 23 December 2026 so that the strong player, who chooses at the stops by what a card is worth in a match (VALUES in ../players/plans.mjs), wins a third to a half of all Hard runs and four of five first acts, and a match costs about 3 and an end about 4.
// How: `node grid/shadow/count.mjs runs plan=best seeds=36 time=250`. A captain whose match costs more than the others of his act gets a section less, and never a shorter look ahead.
export const HULL = {
  headlong: 8, fuse: 9, fullside: 12 /* 9 while a gun lay in both his middle bays every turn; with the part as it is 1.7 of 12 there and 2.0 here (23 December, 96 matches each) */, interceptor: 7, heldfire: 12, sealed: 7, ambush: 11, carrier: 12, rake: 18, coldstart: 24 /* hull he has while he sleeps under six more armor; ends/coldstart.mjs */,
  /* met an act later than his own: `again` in captains.mjs */ headlong2: 11, fuse2: 13, fullside2: 14, interceptor2: 9, heldfire2: 14, sealed2: 11, ambush2: 11,
  belt: 14, escort: 14, range: 13, boarder: 10, inout: 13, spearhead: 9, salvo: 14, onecable: 20, halves: 16,
  twice: 11, deadstop: 16 /* 13 while one turn cost him at most 3; since 23 December it is 4 */, blindside: 16, onepass: 16, closing: 16, otherLost: 16, fall: 24, shuts: 16, other: 16 /* with his Bulkheads from turn five, 108 matches each: 15 costs 5.8 and beats her in 18, 16 costs 6.4 and beats her in 22, 17 costs 6.4 and beats her in 24 (23 December) */,
}
