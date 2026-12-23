// What the road she sails takes from this toy: ../../run/README.md. Its fights stand here and not in LINEUPS, which are the menu's.
// A foe: [the turn at whose end it comes (0: there from the start), kind, f, l, turns until its first shot, 1: on her emptier side]; core.mjs, newFight.

/** Whoever stands at a fight of a trade is beaten by that trade and would teach it. One Great Side: large ones, and small ones behind them. The Boats: those no gun faces. Give It Back: those who shoot often.
 *  `more`: who comes too from the third stop on (GROWS in rules.mjs).
 *  Each asks one thing, and says it. What each costs: README.md, "The road's fights". */
const plain = {
  // the first stop
  one: { name: 'A Freighter', about: 'It comes on for three turns, then it hits. A side of 5 wrecks it.', foes: [[0, 'breaker', 0, 6], [0, 'toll', 1, -4, 1], [1, 'fireboat', 0, -4, 1]] },
  few: { name: 'Three Line Boats and a Chaser', about: 'One of them is astern: only the wheel brings it to your guns.', foes: [[0, 'toll', 1, -4, 1], [0, 'pilot', -5, 1, 1], [0, 'toll', -1, 4, 2], [2, 'toll', 1, 4, 1]] },
  pair: { name: 'A Fire Boat on each side', about: 'Each hits two guns side by side. Are those two loaded by then?', foes: [[0, 'fireboat', 0, 4, 1], [2, 'fireboat', 0, -4, 2], [2, 'toll', 1, -4]] },
  // One Great Side
  row: { name: 'Two Freighters', about: 'They come one behind the other. Fire at once and meet one, or hold a turn and go through both?', foes: [[0, 'breaker', 0, -6], [0, 'powder', -5, 4, 1], [1, 'breaker', 0, -6], [2, 'toll', 1, 4]], more: [[2, 'pilot', -5, 1, 0]] },
  ends: { name: 'One ahead, one astern', about: 'One swing brings both beside you for a turn. Which side is for the 8?', foes: [[0, 'gunbarge', 5, 0, 3], [0, 'pilot', -5, 1, 2], [0, 'water', 5, -4, 1], [0, 'fireboat', 2, -4, 2]], more: [[2, 'fireboat', 0, 4, 1, 1]] },
  laden: { name: 'A Laden Freighter', about: 'An 8 comes on. Fill a side for it, or turn your bow and let it glance off?', foes: [[0, 'laden', 0, -6], [0, 'inspect', -5, 4, 1], [0, 'fireboat', 0, 4, 1], [2, 'toll', 1, -4, 0]], more: [[2, 'pilot', -5, 1, 1]] },
  // The Boats
  night: { name: 'Two Torpedo Boats', about: 'The boat, the torpedo, or whoever stands between?', foes: [[0, 'torpedoer', 0, 6, 1], [0, 'powder', 5, -4, 1], [1, 'torpedoer', 0, -6, 1], [3, 'toll', 1, 4]], more: [[2, 'fireboat', 0, 4, 1, 1]] },
  stern: { name: 'Two Chasers', about: 'Both lie astern, where you have no gun. Turn to them, or send somebody?', foes: [[0, 'pilot', -5, 1, 1], [0, 'pilot', -5, -1, 3], [0, 'water', 5, 4, 1], [1, 'toll', 1, 4, 1]], more: [[2, 'gunbarge', 5, 0, 3]] },
  round: { name: 'All round you', about: 'One on each side, one ahead, one astern. Whom do your guns take, and who takes the others?', foes: [[0, 'toll', 0, 4], [0, 'inspect', -5, -4, 1], [0, 'pilot', -5, 1, 1], [0, 'gunbarge', 5, 0, 3], [1, 'toll', 1, 4, 1]], more: [[3, 'fireboat', 0, 4, 1, 1]] },
  // Give It Back
  both: { name: 'Two Fire Boats and a Powder Boat', about: 'Both sides are shot at in the same turn. Which guns stand open then?', foes: [[0, 'fireboat', 0, 4, 2], [0, 'fireboat', 0, -4, 2], [0, 'powder', -5, 4, 1]], more: [[2, 'pilot', -5, 1, 1]] },
  tolls: { name: 'Eight Line Boats', about: 'Each goes to the nearest open gun. Leave one open, and you know where they will be.', foes: [[0, 'toll', 1, 4, 1], [0, 'toll', -1, -4, 1], [0, 'toll', 2, -4, 1], [1, 'toll', 0, 4, 0], [1, 'toll', -1, 4, 0], [2, 'toll', 2, -4, 0], [3, 'toll', 0, 4, 0], [3, 'toll', -1, -4, 0]], more: [[2, 'fireboat', 0, 4, 1, 1]] },
  pull: { name: 'Two Chasers and a Freighter', about: 'Chasers go behind your fuller side, a Freighter comes at the emptier one. Which will be which?', foes: [[0, 'pilot', -5, 1, 2], [0, 'breaker', 0, 6], [0, 'water', 5, -4, 1], [0, 'fireboat', 2, -4, 2], [2, 'pilot', -5, -1, 1]], more: [[3, 'toll', 1, 4, 0, 1]] },
}
/** Hard ones: seen from the first stop with the part that stands on the largest one's deck, and each is the kind of fight that part is for. */
const hard = {
  both: { part: 'gallery', name: 'The Salvage Company', about: 'A Freighter from each side. A Fire Boat lies before one of them, and holds it off for as long as it is there.', foes: [[0, 'breaker', 0, 6], [0, 'breaker', 0, -6], [0, 'fireboat', 0, 4, 2], [2, 'fireboat', -1, -4, 1], [3, 'laden', 0, 6], [3, 'toll', 0, -4, 0]] },
  gate: { part: 'magazine', name: 'The Gate Crew', about: 'An 8 ahead and an 8 astern. One swing brings both beside you, for one turn.', foes: [[0, 'gunbarge', 5, 0, 5], [0, 'laden', -6, 0], [0, 'powder', 5, -4, 1]] },
  pilots: { part: 'boatyard', name: 'The Pilot Service', about: 'Chasers astern, Torpedo Boats far out. Nobody here comes before your guns by himself.', foes: [[0, 'pilot', -5, 1, 1], [0, 'pilot', -5, -1, 2], [0, 'torpedoer', 0, 6, 1], [1, 'torpedoer', 0, -6, 1], [3, 'gunbarge', 5, 0, 2]] },
  relief: { part: 'doors', name: 'The Relief Shift', about: 'Somebody new comes at the end of every turn, and is ready to fire.', foes: [[0, 'powder', -5, 4, 1], [1, 'toll', 0, -4, 0], [2, 'pilot', -5, 1, 0], [3, 'fireboat', 0, -4, 0], [4, 'toll', 1, 4, 0]] },
}
/** The end of the Harbor. The Harbormaster is right and nobody is wicked: where she lies it is warm, and she is leaving. Whoever breaks the chain is through. */
const last = {
  harbor: { name: 'The Harbormaster', about: 'The chain is across the mouth: a side of 12 breaks it, and she is through. Tugs put lines on her, and then the wheel does not answer.', foes: [[0, 'chain', 5, 0, 5], [0, 'tug', 0, -4, 0], [0, 'powder', -5, 4, 1], [1, 'tug', 0, 4, 0], [1, 'fireboat', -1, -4, 1], [3, 'tug', 1, 4, 1], [4, 'fireboat', 0, 4, 1], [5, 'toll', 0, -4, 0], [6, 'fireboat', 0, -4, 1], [7, 'pilot', -5, 1, 1]] },
}
export const LAST = Object.keys(last).map((id) => `road.last.${id}`)
export const HARD = Object.entries(hard).map(([id, { part }]) => ({ id: `road.hard.${id}`, part }))
export const FIGHTS = [...Object.entries(plain), ...Object.entries(hard).map(([id, { part, ...f }]) => [`hard.${id}`, f]), ...Object.entries(last).map(([id, f]) => [`last.${id}`, f])].map(([id, f]) => ({ id: `road.${id}`, ...f }))
export const FIRST = ['one', 'few', 'pair'], TRADES = [['row', 'ends', 'laden'], ['night', 'stern', 'round'], ['both', 'tolls', 'pull']]
