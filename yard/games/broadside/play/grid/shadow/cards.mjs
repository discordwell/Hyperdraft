// The cards and the parts as numbers: ../../../cards.md says them in words. What a card does is in ships.mjs (whatever goes out) and core.mjs (guns, orders).
/** cost: orders. kind of thing: `ship` goes out and stays, `torp` runs, `mine` lies, `gun` waits in its bay, `order` is done at once.
 *  A ship: go spaces when it is sent, hull, hits: to the foe it is with, fuel: turns it can be out, fly: over everything, at: 'once' when it does not wait for the turn to end. */
export const CARDS = {
  // small craft
  fighters: { cost: 1, ship: 1, fly: 1, at: 'once', go: 6, hull: 1, hits: 1, fuel: 3, clears: 1 }, // clears: torpedoes and flights it is sent to
  bombers: { cost: 1, ship: 1, fly: 1, go: 4, hull: 1, hits: 4, loads: 1, fuel: 4 },
  drones: { cost: 1, ship: 1, fly: 1, go: 5, hull: 1, hits: 1, flights: 2, stays: 1 }, // stays: there is no way back aboard
  lead: { cost: 1, ship: 1, fly: 1, go: 6, hull: 1, hits: 1, leads: 1, fuel: 3 },
  guard: { cost: 1, ship: 1, fly: 1, go: 4, hull: 1, guards: 1, fuel: 3 }, // fuel: 4 until 23 December 2026; right in every deck, 1.1 hull a match (the lead: "a choice that is always right is none")
  burglar: { cost: 1, ship: 1, fly: 1, go: 12, hull: 1, fuel: 3, robs: 1 }, // go: at 4 it was at a bay with something in it once in three matches or less, for two great ships lie eight to fourteen apart (24 December 2026); it pays with the turn in which he sees it out there. robs: before anybody strikes it takes the card in the bay it lies at, or the shot of a small foe it lies at (foes.mjs, LOOT), and is aboard again with it: both are in her hand (ships.mjs, steals)
  // escorts
  corvette: { cost: 1, ship: 1, go: 3, hull: 2, hits: 2 },
  tug: { cost: 1, ship: 1, go: 4, hull: 1, shoves: 2 },
  hauler: { cost: 1, ship: 1, at: 'once', go: 4, hull: 2, hauls: 1 }, // it leaves its bay at once, goes to one thing and takes it along as far again. 1: a thing of hers, or a block of rubble. 2: a torpedo or a mine of theirs as well, and that is hers then (ships.mjs, things)
  boat: { cost: 1, ship: 1, go: 4, hull: 1, boards: 2, upto: 6 },
  frigate: { cost: 2, ship: 1, go: 2, hull: 4, hits: 3, holds: 1 }, // `great` on a card: lost, it is out of the run until a yard builds it. No card has it since 23 December: it was the third rule on two of them
  tender: { cost: 1, ship: 1, go: 3, hull: 2, mends: 2, loads: 1 }, // mends: so near it, whoever lies there is whole again, burns no fuel, and has its bombs back
  ball: { cost: 2, tube: 1, hits: 4, far: 3 }, // tube: it hangs in the tube at her bow for the rest of the fight. hits: to every foe up to so many spaces past her bow in the quarter through which she swings, past any armor (core.mjs, sweep). 4 and not 5: Interceptor and Sealed have 7 hull, Headlong 8, and with 5 they were gone after two swings
  decoy: { cost: 0, ship: 1, go: 2, hull: 1, lures: 1 }, // in no pool and in no captain's deck since 23 December (two tries, neither worth more than a blank card); a run saved before that may hold one
  destroyer: { cost: 2, ship: 1, go: 3, hull: 3, hits: 1, sends: 2 }, // sends: a torpedo straight ahead every so many turns. hits: 2 until 23 December 2026 (the lead: "the Frigate fights beside him, the Destroyer sends torpedoes: today it does both")
  layer: { cost: 1, ship: 1, go: 3, hull: 1, lays: 1 }, // in no pool, no shop and nothing a captain leaves since 23 December (letter 30 of the lead: worth nothing in any deck, and the Mine she lays three spaces out does its work); captains keep theirs, and a run saved before that may hold one
  // ordnance
  torpedo: { cost: 1, torp: 1, run: 3, hits: 4, turns: 1 }, // turns: once, toward the other great ship when that brings it there (ships.mjs, heading); in a fight without one, to a foe it comes level with (core.mjs, level). Until 24 December 2026 it ran straight out and only the upgrade turned: with the first deck an order was left over in 35 of 100 turns, and in 31 a Torpedo lay there that could only have missed (letter 53 of the lead, after the sixth newcomer: "Torpedoes run sideways"); now 24 and 19
  slow: { cost: 1, torp: 1, run: 2, hits: 8, hull: 2 }, // hull: the first shot does not stop it
  mine: { cost: 0, mine: 1, hits: 4, far: 3 }, // far: she chooses how many spaces straight out from the bay it lies, 1 to 3 (the lead, 23 December 2026: "a mine laid where he will be is a thing he has to answer"; beside her, where he never goes, it was worth less than a blank card). The words are the lead's too: "Lies up to three spaces out. 4 to whoever passes, past any armor."
  spread: { cost: 1, torp: 1, run: 3, hits: 2, side: 1 },
  gun: { cost: 1, gun: 1, brings: 3, alone: 2 }, // alone: so much more when nothing lies in the other two bays of its side. The upgrade had that until 24 December 2026, and a plain one brought 1 past his armor (the sixth newcomer: "Guns bring 3 against armor 2")
  long: { cost: 2, gun: 1, brings: 4, through: 1 },
  close: { cost: 1, gun: 1, brings: 3, itself: 1, reach: 3 }, // itself: no Fire is needed, and it stays loaded; and whoever strikes within its spaces is hit first (core.mjs, parry). (reach: until 23 December it reached whoever lay right beside it, and did 1.3 hull a match less)
  // orders
  grapple: { cost: 1, order: 'foe', within: 4, turns: 2 }, // great: from hull to hull, on the other great ship. There it hangs at its side as a thing of its own (claw), and lets go when that is broken
  scramble: { cost: 0, order: 'me', flights: 2 },
  aboard: { cost: 0, order: 'me' },
  again: { cost: 2, order: 'me' },
  rerun: { cost: 1, order: 'me' },
  ahead: { cost: 1, order: 'me', go: 4 }, // a swing for the next turn can be ordered beside it, on the plain card too (the lead, 23 December 2026: "Full Burn: the drawback goes. She may order a swing in the same turn")
  over: { cost: 2, order: 'wheel' }, // once a fight. In no pool since 24 December 2026, Sidestep has its place there; who has it in a deck keeps it
  side: { cost: 1, order: 'beside', go: 3 }, // go: so many spaces to port or to starboard this turn, and none ahead; small foes right beside her there cannot leave any more and are crushed (core.mjs, bears; foes.mjs, pins)
  seal: { cost: 1, order: 'me', armor: 3 }, // armor: so much more on every side of her this turn, and nothing leaves her bays
  roll: { cost: 0, order: 'me' }, // her port and her starboard bays change places, with all that lies in them (core.mjs, rolls)
  jettison: { cost: 3, order: 'lanes', hits: 2, within: 3 }, // every other card of the hand flies out of one side of her before the torpedoes run, each brings so much to the first foe within so many spaces (ships.mjs, scraps). It costs every order of a turn: throw everything, do nothing else. (For one order it came on top of a whole turn, half of the time in the turn that ended the match, and that the cards were lost for the fight cost nothing there: 12 of 15 whole runs with it were won, 8 of the same starts without it. With three it is 8 and 8, whether the cards are lost or not. 24 December 2026)
  call: { cost: 1, order: 'way' }, // she says which way he swings next, whenever that is, and where she is right he has no orders in that turn (duel.mjs, calls). For the turn after this one alone he had an order left for a swing in one turn of three, and it lay in the hand
  hitrun: { cost: 0, order: 'me' }, // her ships work at once and not when the turn ends, and then each can go its whole way once more (ships.mjs, raid)
  wait: { cost: 1, order: 'me' }, // once a fight: whatever is small of theirs, their torpedoes and their guns do nothing this turn and stay where they are, and next turn all of that does everything twice (core.mjs, dawns; ships.mjs, stilled)
  scuttle: { cost: 1, order: 'me' }, // every ship of hers that strikes this turn blows up as it does: what hull it has left comes on top of its hit, and it is lost (ships.mjs). One of three finds that make a turn greater. (The owner: "It's fun to hit big combos and chunk through enemies but you have to earn it". Until 28 December 2026 nothing one found but Again did, and the great turn got rarer from act to act: half of his hull in one turn in 31, 15 and 19 of 100 matches.)
  seam: { cost: 1, order: 'me', open: 1 }, // open: what is hit this turn is not whole again in the next, and armor that was used up there stays used up (core.mjs, keeps)
  loose: { cost: 0, order: 'gun' }, // a loaded gun leaves its bay at once and is a small ship, `cannon` below: it goes off out there when she fires, and an order loads it again (ships.mjs, unbolts and shotFrom)
  hold: { cost: 1, order: 'me', reach: 8, adds: 1 }, // no Fire this turn, but each loaded gun stops one torpedo or small ship at its side (core.mjs, parried); next turn every gun reaches so far and brings so much more. (Until 23 December what fired then stayed loaded: ordered in 2 of 100 turns in which it lay open, for he is seldom where her guns reach)
  claw: { cost: 0, order: 'none', fly: 1, stays: 1, go: 0, hull: 1 }, // the Grapple that holds a great ship, as it hangs there: no card. Guns keep clear of it as of a flight, and whoever takes out flights takes it off
  cannon: { cost: 0, order: 'none', ship: 1, go: 3, hull: 2, hits: 5, loads: 1 }, // a gun of hers that is out as a ship (Loose Cannon): no card. `gun` on the ship is which one it is, and what that brings alone is what it brings (ships.mjs, shotFrom): `hits` is the plain Gun's, for the players. load: 1 while it is loaded
  jammed: { cost: 0, order: 'none' }, // a hold that was hit and does not open: it only lies in a hand (../../run/road.mjs)
}
/** The upgrade: the same card, and one new thing. `of`: the card it is in everything else. */
const up = (id, more) => { CARDS[`${id}2`] = { ...CARDS[id], of: id, ...more } }
up('fighters', { fuel: 5 })
up('bombers', { away: 1, beside: 2 }) // away: once they have struck nothing hits them that turn. beside: so many spaces from her they are loaded and fueled when the turn ends, no bay, no order. (Until 23 December they had two loads, and were taken 53 of 54 times; then they loaded one space beside her, and were taken 4 of 49 times: of 57 that struck in act 3, 42 were gone the same turn and four of 78 ever loaded again. Against the plain card, 72 matches each: 2.3 hull in act 3 and 0.8 in act 2)
up('drones', { covers: 3 }) // so far off they take a shot meant for another ship
up('lead', { torps: 1 }) // torpedoes that hit it this turn bring 1 more as well
up('guard', { guards: 2 })
up('hauler', { hauls: 2 }); up('burglar', { free: 1 }) // what it stole costs no order, and lies in her hand until it is laid
up('corvette', { stops: 1 }) // what it stands beside cannot shoot past it
up('tug', { pulls: 1 })
up('boat', { bursts: 4 }) // what it takes blows up: so much to the nearest of theirs
up('frigate', { heals: 1 })
up('tender', { mends: 4 })
up('ball', { astern: 1 }) // and in the quarter through which her stern comes
up('decoy', { hull: 3 })
up('destroyer', { sends: 1 })
up('layer', { lays: 3 })
up('torpedo', { run: 4 }) // (it turned once until 24 December 2026, and the plain one did not)
up('slow', { turns: 1 })
up('mine', { holds: 2 })
up('spread', { both: 1 }) // from every free bay of both sides
up('gun', { brings: 4 })
up('long', { reach: 8 })
up('close', { hold: 1 }) // what it hits and does not break does not move this turn
up('grapple', { draws: 1 })
up('scramble', { free: 1 })
up('aboard', { free: 1 }) // and they go out again for nothing this turn
up('again', { cost: 1 })
up('rerun', { cost: 0 })
up('ahead', { pushes: 2 }) // a ram does not stop her: she pushes him on, and every space takes so much of him (duel.mjs, pushed). On the plain card too Headlong, who has one, cost the first deck 4.5 hull a match more
up('over', { cost: 1 })
up('side', { pushes: 1 }) // the other great ship in her way is taken along, and every space takes so much of it, past any armor (duel.mjs, shoved)
up('seal', { opens: 1 }) // what lies in her bays leaves all the same
up('roll', { reloads: 1 }) // and every empty gun comes round loaded, for no order
up('jettison', { every: 1 }) // out of every side of her at once, each card out of each. (With one order left to her, for two, it was the card for one order again: 12 of 15 runs)
up('call', { more: 1 }) // and she has hers twice over
up('hitrun', { gives: 1 }) // an order for every foe they break
up('wait', { both: 1 }) // and hers does everything twice in that turn too
up('scuttle', { cost: 0 })
up('seam', { open: 2 }) // and so on, for as long as something hits there again in every turn
up('loose', { side: 1 }) // every loaded gun of one side
up('hold', { stays: 1 }) // and what fires then stays loaded
/** Which card it is, upgraded or not. */
export const plain = (id) => CARDS[id]?.of ?? id

/** What can be bolted on for a run: two rules at most. Each is good by itself in most decks, and what it takes is said where it takes something; what it does with one certain card comes on top (the owner, 23 December). */
export const PARTS = {
  deck2: { out: 2 }, // out: so many more ships can be out (five without). (until 23 December every ship had 1 more hull as well)
  bunkers: { go: 2 }, // go: every ship goes so much further. A hit on a loaded bay costs her hull as well as what lies in it
  // bay: this part works on one bay, the one it hangs at; at a captain's it is this one, wherever his part is drawn (ships.mjs, worksOn)
  catapult: { bay: 0 }, // what is laid on that bay leaves at once, and no gun lies there
  ram: { hits: 7 }, // hits: to whoever she pushes aside, a great ship she rams or a foe that is not crushed, and the ram costs her nothing. (Until 23 December her bow began with 2 armor, not 4. That cost 3.4 hull a match, and she rammed less with the part than without. The lead: "a part for ramming that keeps her from ramming is a part against its own plan.")
  magazine: { hits: 2, turns: 1 }, // on every torpedo of hers: so much more to a hit, and so many turns more: a Torpedo turns twice with it, a Slow Torpedo once
  bowTugs: { cost: 0 }, // once a fight the wheel answers this turn, for so many orders (one until 23 December: 0.3 hull a match on decks of act 1 and early act 2, 0.5 for none, 96 matches each; letter 42 of the lead)
  telegraph: { slow: 1, fast: 4, from: 2 }, // once a turn a space more or less, for no order. from: in a small deck it saves her nothing, in a gun deck 1.2 to 1.4 (the lead, letter 45, 24 December 2026); Held Fire gives his own in act 1
  crew: {}, // a hit shuts no bay of hers and breaks nothing that lies in it, and a ship sent home goes out again that turn for no order. (Until 23 December what lay in a hit bay was lost: 0.5 hull a match on the decks of act 1 and early act 2, and 0.85 with this, 96 matches each. Letter 42 of the lead: "something it does in every match and not only when a bay was hit")
  // Six more, so that each captain has one that is like him (the lead, 2026-12-23: twelve or more over three acts). What they bring out or lay ready is no card of her deck.
  gundeck: { reach: 3 }, // reach: every loaded gun of hers goes off by itself at whoever is so near, and stays loaded; Fire is for whoever is further off. (Until 23 December a gun lay in both middle bays every turn. What works every turn without an order decides a match: in act 3 a deck of guns costs 6.3 a match with this and 9.5 with that, the players hand)
  plates: { armor: 1 }, // armor: so much more on both her sides, in every fight
  rack: { every: 2, card: 'mine' }, // every so many turns, from the first on, this card lies in her hand beside the five
  patrol: { ship: 'fighters', bay: 1, fuel: 1, out: 0 }, // ship: it is out beside that bay when a fight begins. fuel: every flight of hers has so much more. out: a switch, not counted yet: with 1 it takes no place of the five (letter 30 of the lead); the fuel goes then, and the words say "One more ship can be out."
  escort: { ship: 'frigate', bay: 4, out: 0 }, // out: as for the Patrol. a Corvette until 23 December: worth 0.1 and 2.6 hull a match in acts 1 and 3, a Frigate 2.3 and 2.6 (48 matches each, 0.9 either way)
  bulkheads: { most: 4 }, // most: so much hull one turn costs her, whatever strikes her (the lead, 2026-12-23: "a captain whom no single blow brings down, whom one has to wear out")
  watch: {}, // what is left of her orders when a turn ends she has on top of those of the next, and in that one only (core.mjs, spared)
  spotter: { from: 3, more: 1 }, // from the third hit of hers on one and the same foe in a turn on, each brings so much more
  arm: {}, // the second arm of a ship that has set out with one (starters.mjs): only that ship can have it
  slept: {}, // a gun that wakes brings one more for each turn it has slept (core.mjs, gunsOf): only a ship that begins with bays asleep can have it
  rail: { hits: 1 }, // hits: whatever small foe lies right beside her, every turn. No Boarder and no Boarding Pod holds a bay of hers
}
/** from: the act a thing can first be met in, 1 where nothing is said. Only the Throttle waits, for it does nothing in a small deck, and three cards that no pool has any more. What was held back only because it is strong is met from the first stop on, and how rare it is, is its price: "if you find a combo enabler early you can build your run around it. ... it's totally fine to allow a skilled player to just get lucky!" (the owner, 27 December 2026). */
for (const [id, from] of Object.entries({ rerun: 2, long: 2, over: 2 })) { CARDS[id].from = from; CARDS[`${id}2`].from = from }
