// The captains: who sits in the other chair of a match. ../../../duel.md says what a match is, README.md how the rules read this. Data only.
// Every card and part is hers too, with the same numbers: what one takes after a match comes out of `deck`, and a part off `parts`. So each deck holds something worth taking, and it is what beat her there.
// name: how he fights. hull: of 12 for her on Hard. deck: ids of cards.mjs, a 2 at the end is the upgrade. at: where he lies when it begins, [ahead of her, to her starboard, face against hers: 0 her way, 2 toward her]. far: so many turns he looks ahead. foes: who is with him (road.mjs). stays: he holds the end of an act and does not get away; last: his temper from the twelfth turn on. rubble: the rubble he fights in, ground.mjs.
// temper: the weights of ../players/tempers.mjs, one of the five there and what is different in him. After each stands what he asks of her.
import { TEMPERS } from '../players/tempers.mjs'
import { bar, rock, wall } from './ground.mjs'

const n = (k, ...ids) => ids.flatMap((id) => Array(k).fill(id)), like = (id, more = {}) => ({ ...TEMPERS[id], ...more })

/** Whoever stays keeps his distance until the twelfth turn, and then he comes at her: a match has an end. (The Carrier, 23 December: 6 of 14 still stood at turn 25.) */
const LAST = like('ram', { care: 10 })
export const CAPTAINS = [[
  // ------------------------------------------------ act 1: four, and each does one thing
  { id: 'headlong', name: 'Headlong', hull: 8, parts: ['ram'], temper: like('ram'), far: 2, at: [22, 8, 2], rubble: [...rock(9, 3), ...rock(15, -2)], // get out of the way late, so that he goes past and shows his back
    deck: [...n(2, 'ahead', 'grapple', 'tug', 'gun'), ...n(3, 'corvette'), 'frigate'] },
  { id: 'fuse', name: 'Long Fuse', hull: 8, parts: ['magazine'], temper: like('salvo'), far: 2, at: [11, -9, 0], rubble: [...wall(-5, 2, 5), ...wall(-5, 12, 15)], // flights at home for the torpedoes, or be somewhere else when they arrive
    deck: [...n(3, 'slow', 'torpedo'), ...n(1, 'spread', 'guard', 'tug', 'gun'), ...n(2, 'corvette')] },
  { id: 'fullside', name: 'Full Side', hull: 9, parts: ['crew'], temper: like('wall'), far: 2, at: [18, 9, 2], rubble: wall(5, 6, 11), // never lie beside three loaded guns: before him, behind him, or while they are empty
    deck: [...n(4, 'gun'), ...n(2, 'close', 'corvette', 'torpedo'), ...n(1, 'grapple', 'tug')] },
  { id: 'interceptor', name: 'Interceptor', hull: 8, parts: ['bunkers'], temper: like('hunter'), far: 2, at: [20, -9, 2], rubble: [...rock(7, -5), ...rock(12, 2)], // what is out is lost one by one: few and strong, or guns and torpedoes
    deck: [...n(3, 'fighters'), ...n(2, 'corvette', 'guard', 'lead', 'torpedo'), 'decoy'] },
  { id: 'carrier', name: 'The Carrier', hull: 13, parts: ['catapult', 'bunkers'], temper: like('hangar'), far: 2, at: [14, -9, 0], rubble: [...rock(6, -5), ...rock(12, -3)], stays: 1, last: LAST, // she has to get there, through what he sends
    deck: [...n(4, 'bombers'), ...n(3, 'fighters'), ...n(2, 'drones', 'guard', 'scramble'), 'tender'] },
], [
  // ------------------------------------------------ act 2: four with two things that work together
  { id: 'belt', name: 'Mine Belt', hull: 13, parts: ['telegraph'], temper: like('wall', { near: 9, guns: 1, stern: 6, salvo: 2 }), far: 3, at: [13, 0, 0], rubble: wall(5, 7, 12), // he goes ahead of her and leaves them behind him: sweep, or do not follow
    deck: [...n(3, 'layer', 'mine'), ...n(2, 'mine2', 'tug2', 'corvette', 'torpedo'), 'decoy2', 'ahead'] },
  { id: 'escort', name: 'Close Escort', hull: 13, parts: ['deck2'], temper: like('wall', { near: 5, ships: 1.5, guns: 1, stern: 9 }), far: 3, at: [10, -7, 0], rubble: [...rock(5, -5), ...rock(12, 2)], // a few great ones, mended every turn: everything on one of them, and the Repair Ship first
    deck: [...n(2, 'frigate', 'tender', 'corvette2', 'corvette'), ...n(2, 'gun', 'torpedo'), 'destroyer', 'guard2'] },
  { id: 'range', name: 'Long Range', hull: 12, parts: ['telegraph'], temper: like('wall', { near: 8, pull: 1.4, guns: 3.4 }), far: 3, at: [6, 9, 0], rubble: [...wall(5, 0, 5), ...rock(12, 5)], // eight spaces of reach on two sides: his bow and his stern have none
    deck: [...n(2, 'long', 'long2', 'gun2'), ...n(2, 'grapple', 'corvette', 'decoy'), ...n(1, 'tug', 'guard', 'ahead')] },
  { id: 'boarder', name: 'Boarder', hull: 13, parts: ['bowTugs'], temper: like('ram', { near: 3, pull: 1.4, ram: 10, ships: 1.3, care: 9 }), far: 3, at: [12, 5, 2], rubble: [...bar(7, 2, 5), ...rock(6, -6)], // a bay he takes is his for the match: keep something beside every bay he can get to
    deck: [...n(3, 'boat'), ...n(2, 'boat2', 'grapple', 'fighters', 'corvette'), ...n(1, 'drones2', 'grapple2', 'aboard', 'gun')] },
  { id: 'salvo', name: 'The Salvo', hull: 16, parts: ['magazine', 'telegraph'], temper: like('salvo', { salvo: 10, alone: -7 }), far: 3, at: [12, -10, 0], rubble: [...wall(-5, 3, 6), ...wall(-5, 13, 16)], stays: 1, last: LAST, // everything arrives in one turn, on one side: turn the bow to it, or empty his bays before
    deck: [...n(3, 'torpedo2'), ...n(2, 'slow', 'slow2', 'rerun', 'guard', 'corvette'), ...n(1, 'spread2', 'decoy2', 'tug')] },
], [
  // ------------------------------------------------ act 3: three with a deck that is whole
  { id: 'twice', name: 'Twice Over', hull: 15, parts: ['deck2', 'catapult'], temper: like('hangar', { near: 9, hunt: 1.6, care: 11 }), far: 3, at: [13, -8, 0], rubble: [...rock(6, -5), ...rock(12, 2)], // all his ships work twice in one turn: count what is with her, not what it did last turn
    deck: [...n(3, 'bombers2'), ...n(2, 'again', 'fighters2', 'lead2'), ...n(1, 'aboard2', 'tender2', 'drones2', 'guard2', 'scramble2', 'corvette2')] },
  { id: 'deadstop', name: 'Dead Stop', hull: 16, parts: ['telegraph', 'crew'], temper: like('wall', { near: 5, pull: 0.3, guns: 4, bow: 6, stern: 16 }), far: 3, at: [11, 6, 2], rubble: [...wall(2, 6, 9), ...rock(15, 1)], // he hardly goes and waits with a loaded side: come from where it does not look
    deck: [...n(3, 'gun2'), ...n(2, 'long2', 'close2', 'grapple2', 'corvette2', 'torpedo2'), ...n(1, 'decoy2', 'frigate2', 'over')] },
  { id: 'blindside', name: 'Blind Side', hull: 15, parts: ['bowTugs', 'ram'], temper: like('ram', { ram: 16, stern: 22, near: 4, guns: 1.6 }), far: 3, at: [8, -10, 0], rubble: [...rock(-8, -4), ...rock(9, 3)], // he comes round behind her, where no armor is: swing with him, and lay mines there
    deck: [...n(2, 'ahead2', 'over', 'close2', 'gun2', 'tug2', 'torpedo2'), ...n(1, 'frigate2', 'mine2', 'fighters2', 'corvette2')] },
  { id: 'other', name: 'The Other One', hull: 18, parts: ['ram', 'crew', 'bowTugs'], temper: like('ram', { care: 10, ram: 20, stern: 12, salvo: 4, ships: 1.1, guns: 1.2 }), far: 3, at: [14, 4, 2], rubble: [...rock(7, -4), ...rock(7, 3), ...rock(16, -2)], stays: 1, last: LAST, // she against herself
    deck: [...n(2, 'corvette2', 'torpedo2', 'gun2'), ...n(1, 'fighters2', 'bombers2', 'lead2', 'frigate2', 'destroyer2', 'decoy2', 'tug2', 'grapple2', 'ahead2', 'over2', 'slow2', 'long2')] },
]]
