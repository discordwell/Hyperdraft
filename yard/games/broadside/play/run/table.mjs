// The one table of a run: every price, chance, count of stops and gain. The rules, the pages, the sailor who counts and the wiki read it, and no number of a run stands anywhere else.
// Why each thing is there: ../../reasons.md. The numbers are Hard's; `REGULAR` says what is kinder there.

/** Sections of her hull, the same in all three acts.
 *  (Regular had 24, and his two orders a turn against her three: somebody who knows such games won 154 of 200 first runs there, where 30 of 100 is the aim. The count of `players`, 25 December 2026. With three orders he wins 18 of 40 with 16 hull and 15 of 60 with 14, nine of them lost in act 1; a beginner 7 of 24.) */
export const HULL = { hard: 12, regular: 14 }
/** Parts she can have at once: one at each of her bays, and he says which. Where one sits already it comes off and is left behind, for no steel. (The lead, 2026-12-23: a run ended with ten of fourteen parts, and so his part was no choice.) */
export const PLACES = 6
export const REGULAR = { mended: 2, crew: 1, mends: 1 }

/** A chart: `abreast` lanes, `rows` stops and then the end. `first` and `last`: what stands in the first and the last row; `holds`: what the rows between hold, in every run the same.
 *  `mends`: on Hard no more than this share of the hull she lacks as she comes can be mended at a stop of the last row, however it is done; without it all of it. (She came whole to the last captain eleven times of thirteen, and nothing that had met her on the way through act 3 counted there. For the Mac, 25 December 2026.)
 *  Two kinds of fight (../duel.md): `captains`: how many matches any way through it passes, the least and the most, and `from` which stop on; `fights`: the short ones against small foes, the most on any way. With the ends that makes ten to fourteen captains in a run. */
export const ACTS = [
  { id: 'outer', name: 'The Outer Ring', abreast: 3, rows: 9, crossings: 0.85, captains: { least: 3, most: 4, from: 3 }, fights: 2,
    first: 'fight', last: ['quiet', 'yard', 'quiet'], holds: { fight: 3, captain: 10, signal: 4, wreck: 1, quiet: 2, yard: 1 } },
  { id: 'dense', name: 'The Dense Ring', abreast: 4, rows: 9, crossings: 0.85, captains: { least: 3, most: 4, from: 1 }, fights: 2,
    first: null, last: ['quiet', 'yard', 'quiet', 'quiet'], holds: { fight: 5, captain: 14, signal: 6, wreck: 2, quiet: 3, yard: 2 } },
  { id: 'inner', name: 'The Inner Edge', mends: 0.5, abreast: 3, rows: 6, crossings: 0.85, captains: { least: 2, most: 3, from: 1 }, fights: 1,
    first: null, last: ['quiet', 'yard', 'quiet'], holds: { fight: 2, captain: 7, signal: 2, wreck: 1, quiet: 1, yard: 2 } }, // two foundries and two signals (one and three until 2026-12-23: on every second map a stop had no foundry within the next four. The lead: "money that cannot be spent is no choice")
]
/** No way through a chart passes two of these running, nor more captains than this one after another. */
export const RUNNING = { captains: 2, never: ['yard', 'quiet', 'wreck'] }
/** An order with one answer is no order. No way through a chart has two of them running, and none has more than this in all. */
export const ALONE = { most: 3 }
/** From every stop there is a way on which cover or a foundry lies at most this many stops ahead: however little of her is left, a way back can be seen. (The owner's lead, 23 December 2026.) */
export const BACK = { within: 3, at: ['quiet', 'yard'] }
/** To change the stop she is under way to: she is wrenched round against her own weight. */
export const TURNED = { hull: 2 }

/** Of small craft, escorts and ordnance: what a foe carried, what a card is. */
export const KINDS = 3
/** STEEL: one of it is one hull, a piece as large as one of her twelve compartments, so every price and every pay is a small number that can be laid beside her hull. (The lead, 2026-12-23. Until then 20 of it bought 3 hull: a pay of 10, a card at 50, a part at 90, and nobody could say what that was in hull. What a run earns in hull is the same as then, within a twentieth, act by act.) */
/** She sets out with the first deck, this much steel, and one card of three on her deck: one of each kind, refitted. */
export const START = { steel: 3, offer: { odds: { plain: 1, seldom: 1 }, refitted: 1 } }

/** Somebody who has taken `from` things that go together (ROAD.families; the first deck does not count) finds more of them: each is so many times as likely as another card wherever something is drawn. Nothing says so.
 *  (The lead, 2026-12-23: who decides after the second stop to build on torpedoes, guns, the ram, flights or small ships has by the end of act 1 three cards or parts for it and by the end of act 2 six or seven, "without luck". ./builds.mjs counts it.) */
export const LEANS = { from: 2, times: 3 }

/** A short fight: one of three, all of what the foe carried, or none. `first`: one of the three is never a plain card. Steel is cut out of the wrecks. Nothing mends her on the way but Cover, a foundry, the crew of a captain who is beaten and what has a price. */
export const FIGHT = {
  steel: 2, mended: 0,
  offer: { cards: 3, first: { seldom: 85, old: 15 }, odds: { plain: 62, seldom: 33, old: 5 }, refitted: [0, 0.25, 0.5] /* by act: how likely a card comes refitted */ },
}
/** For a ship of theirs that was taken in a fight that is won. (The lead, 2026-12-23, after a stranger's Gunship was "simply gone": "brings steel after a won fight, and it is seen".)
 *  Only for the first in a fight (24 December 2026, for the Mac: "nothing that is kept past a fight gets better by staying in a fight that is won"): a captain sends small ships until the last turn, and whoever left him alive had a steel for each. */
export const TAKEN = { steel: 1, ships: 1 }
/** A captain who is beaten leaves one card of three, or none; and besides that the part of his that stands beside him on the map, or his yard crew stays and mends this share of what the match with him took, or neither; where he has no part for her, the crew comes without asking. Steel comes anyway. The cards are those of his own deck, each kind of card once: uncommon, rare or refitted, by these `odds`; where he has too few, others of its kinds.
 *  Whoever has got away, he or she, leaves steel and no choice. (It was one thing of all this, so that a part is a choice. The lead, 2026-12-23: a run gave four to eight cards and nobody could build on anything; "a beaten captain leaves one of three cards of his deck ALWAYS, or none, and besides that his part OR his crew".)
 *  (The crew mended 4, and a captain takes 3 on the way: every match began whole, no hit was ever carried on, and Cover was empty. The lead, 2026-12-23.) */
export const CAPTAIN = { steel: 3, crew: 0.5, parts: 1, cards: 3, odds: { plain: 2, seldom: 3, old: 3 } }
/** The captain at the end of an act: the gap is open, whoever comes up through it mends so much of what she lacks, and so no crew stays. Of the three cards the rarest of his deck come first. He holds out so many `parts`, and she takes one or none: his own, and others she has not, drawn anew in every run.
 *  (It mended all of it: 3.1 hull behind act 1 and 2.3 behind act 2, more than anything else on the way but his crews, and no wound ever came over from one act into the next. Act 2 ended none of forty Hard runs, and 24 were won. The count of `players`, 24 December 2026.)
 *  (His own stood alone there and was taken 61 times of 61, so that every run that saw act 3 had the same two. The lead, 2026-12-23: "he holds out THREE parts and she takes one".) */
export const END = { steel: 5, mends: 0.5 /* of what is missing */, parts: 3, cards: 3, odds: { seldom: 1, old: 1 }, rarest: 1 }
/** The fight that brings her down to this share of her hull has jammed a hold. */
export const JAM = { at: 0.5, brings: 1 }
/** An old card comes likelier by 1 with every card shown that was not one, and starts over when one comes. */
export const LUCK = { start: 0, adds: 1 }
/** No offer of a short fight shows a card that was left lying at one of the last so many, as long as there is another. */
export const REFUSED = 2

/** A wreck: what lies in it stands on the map, a card or a part, and all of it is good. `looks`: the hull it costs to get at it, the first number when she takes it, and then what each look further in costs, unseen. `refitted`: how likely a card is a refitted one. `steel`: where there is nothing left she could use.
 *  (It cost nothing and was taken 86 times of 100 where it lay beside another stop. The lead, 2026-12-23: "give a wreck a price one weighs", "about half is right". The first number is what to turn. Sixty Hard runs of the test sailor: at 2 it steers for a wreck beside another stop 42 times of 100 when it builds a plan, at 1 53 times, at 3 17 times; at 2 it leaves one thing of three there.) */
export const WRECK = { odds: { card: 60, part: 40 }, card: { seldom: 1, old: 2 }, refitted: 1, steel: 3, looks: [2, 2, 3] }
/** Cover: so many hours, and each of these takes one. `strip`: a ship of hers is broken up for its steel, and it is out of the deck, whether she is hurt or not.
 *  (It gave what hull the ship has, more than mending did, and so the poorest ship was always the answer, and an answer that is always right is none. The lead, 2026-12-23: mending gives 3 and a ship 2, "so one mends when one is hurt and breaks up when a card is in the way, and neither does the other's work". For who wins it hardly matters.)
 *  `times`: so often in one Cover. (Both hours went into mending, and in act 2 she mended 10.1 hull and lost 9.6: she stood whole before every captain, and no hit was carried on. Forty Hard runs of `players`, 24 December 2026. So the other hour is for something else.) */
export const QUIET = { watches: 2, mend: { watches: 1, hull: 3, times: 1 }, strip: { watches: 1, hull: 2 }, refit: { watches: 1 }, clear: { watches: 1 } }
/** The foundry: bought, for steel. `parts` of them, and one card of each kind, refitted, by these odds (the lead, 2026-12-23: "the foundry shows, beside the parts, three cards for steel, one of each kind"). `plates`: so much hull for so much, as often as he likes. `more`: what each card struck off makes the next one dearer. `dearer`: with a part that says so.
 *  (A run comes to one or two foundries and earns about 60 steel. When a part cost 6 and 9 it could buy all three every time and had 33 left at the end: nothing was a choice. A small part is cheap again for act 1, where bays are free and 4 to 8 steel are in hand; from act 2 on all six are mostly full and it only changes places.) */
export const YARD = { parts: 3, price: { small: 6, great: 13 }, cards: { odds: { plain: 2, seldom: 3, old: 1 }, refitted: 1, price: { plain: 6, seldom: 7, old: 10 } }, plates: { price: 1, hull: 1 }, rebuild: 4, strike: 4, more: 1, dearer: 1 }

/** What each kind of stop is called. */
export const STOPS = { fight: 'Fight', captain: 'Captain', signal: 'Signal', wreck: 'Wreck', quiet: 'Cover', yard: 'Foundry' }
/** How a fight begins harder: a price in kind. The toy says in `ROAD.next` which it can do. */
export const NEXT = { tailed: 'one more of them, already behind her' }

/**
 * What one sees from her, and what can be done about it. `acts`: where it lies. A choice: [what she does, what it costs, what it gives]. One of them always costs nothing.
 * costs: hull, steel, jammed (cards), next (a harder start of the next fight). gives: hull, steel, card [kind, how rare] (it is seen before he chooses), part (seen as well), refit and strike (one card, and he says which).
 */
export const SIGNALS = {
  dock: { name: 'A wreck, one ship still in its hangar', acts: [0, 1], choices: { boat: ['Cut the ship free', { hull: 2 }, { card: [1, 'seldom', { ship: 1 }] }], cut: ['Cut up the wreck', {}, { steel: 1 }] } },
  mines: { name: 'A mined gap', acts: [0, 1], choices: { ahead: ['Send something in ahead of her', {}, { strike: 1 }], through: ['Go through and pick them up', { hull: 1 }, { card: [2, 'plain', { is: 'mine', refitted: 1 }] }], round: ['Go round', {}, {}] } },
  convoy: { name: 'Three of their haulers, loaded with cut-up freighters', acts: [0, 1, 2], choices: { all: ['Break all three', { next: 'tailed' }, { steel: 6 }], one: ['Break the last one', {}, { steel: 1 }] } },
  workshop: { name: 'Lights in the rubble: a workshop', acts: [0, 1], choices: { pay: ['Give them steel', { steel: 2 }, { refit: 1 }], wait: ['Break the rubble for them, and wait', { next: 'tailed' }, { refit: 1 }], on: ['Go on', {}, {}] } },
  frozen: { name: 'A ship deep in the rubble, something on its hull', acts: [1, 2], choices: { ram: ['Break it out', { hull: 3 }, { part: 1 }], cut: ['Cut up what stands out of the rubble', {}, { steel: 2 }] } },
  shut: { name: 'A gap they have closed, ships waiting behind it', acts: [1] /* the one rare ship is met from act 2 on */, choices: { open: ['Push it open', { hull: 2 }, { card: [1, 'old', { ship: 1 }] }], on: ['Go on', {}, {}] } },
  hangar: { name: 'A broken carrier, its flights aboard', acts: [1], choices: { load: ['Take them all, and overfill her hangar', { jammed: 1 }, { card: [0, 'seldom', { ship: 1, refitted: 1 }] }], cut: ['Cut up its hull', {}, { steel: 2 }] } },
  depot: { name: 'A depot of theirs, the guard is out', acts: [2], choices: { load: ['Load what fits, and more', { jammed: 1 }, { card: [2, 'seldom'] }], burst: ['Go over it', { hull: 2 }, { steel: 5 }], on: ['Go on', {}, {}] } },
  berth: { name: 'An empty foundry, as long as she is', acts: [2], choices: { lie: ['Lie in it', { next: 'tailed' }, { hull: 6 }], strip: ['Take the steel off its walls', {}, { steel: 2 }] } },
}

export const RARE = { plain: 'plain', seldom: 'uncommon', old: 'rare' }
const COSTS = { hull: (n) => `${n} hull`, steel: (n) => `${n} steel`, jammed: (n) => `Puts ${n} Jammed ${n === 1 ? 'card' : 'cards'} in the deck`, next: (how) => `The next fight begins with ${NEXT[how]}` }
const GIVES = { hull: (n) => `${n} hull back`, steel: (n) => `${n} steel`, card: ([kind, how, { is, ship, refitted } = {}], trades, name) => `one ${is ? name(is) : `${RARE[how]} ${ship ? 'ship' : 'card'}${trades ? `, ${trades[kind]}` : ''}`}${refitted ? ', refitted' : ''}`, part: () => 'the part on its hull', refit: () => 'one card refitted', strike: () => 'Takes one card out of the deck, for good' }
/** One sentence, or two: what can be counted stands behind the verb, and the rest is a sentence already. (A player who won act 1, 2026-12-23: "Costs the next fight begins with one more of them", "Gives one card out of the deck".) */
const said = (verb, words, what, trades, name) => { const all = Object.entries(what).map(([v, x]) => words[v](x, trades, name)), whole = all.filter((l) => /^[A-Z]/.test(l)), rest = all.filter((l) => !whole.includes(l)); return [...(rest.length || !all.length ? [`${verb} ${rest.join(', ') || 'nothing'}`] : []), ...whole].join('. ') }
/** A choice of a signal in words, for a page and for the wiki. name: how a card is called, by its id. */
export const told = ([, costs, gives], trades, name = (id) => id) => ({ costs: said('Costs', COSTS, costs), gives: said('Gives', GIVES, gives, trades, name) })
