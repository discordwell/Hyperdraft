// The captains: who sits in the other chair of a match. ../../../duel.md says what a match is, README.md how the rules read this. Data only.
// Every card and part is hers too, with the same numbers: what one takes after a match comes out of `deck`, and a part off `parts`. So each deck holds something worth taking, and it is what beat her there.
// name: how he fights. hull: of 12 for her on Hard. deck: ids of cards.mjs, a 2 at the end is the upgrade. at: where he lies when it begins, [ahead of her, to her starboard, face against hers: 0 her way, 2 toward her]. far: so many turns he looks ahead. foes: who is with him (road.mjs). brings: ships of his that are out from the start, by their cards, besides what his parts bring. loaded: guns that lie loaded from the start on the side he shows her. stays: he holds the end of an act and does not get away; last: his temper from the twelfth turn on. then: { from, near, temper }: from that turn on, or as soon as she is that near, this is his temper. chase: from that turn on he makes one space more than she does. later: { from, parts }: from that turn on he has these parts too, told from the start in his box and two turns before at his ship. rubble, drift: the rubble he fights in and which way it moves, mass: the middle of the dark mass, ground.mjs.
// No Destroyer+ in any deck here: a torpedo every turn takes half her hull in two, and no answer to it is in her pool before act 3 (the players hand and the lead, 23 December 2026).
// temper: the weights of ../players/tempers.mjs, one of the five there and what is different in him. does: what he does, in one sentence, for the map (../board/road.js; the lead, 23 December 2026). It is a promise: whatever it says he does has to be so in two turns of three (letter 29). asks: what he asks of whoever meets him, in a sentence for a reader (../../../wiki/pages.ts). No number of a part or a card in either: the part says its own when one points at it (the lead, 23 December 2026: two hints had gone stale).
import { TEMPERS } from '../players/tempers.mjs'
import { rock } from './ground.mjs'
import { HULL } from './tuning.mjs'

const n = (k, ...ids) => ids.flatMap((id) => Array(k).fill(id)), like = (id, more = {}) => ({ ...TEMPERS[id], ...more })

/** Whoever stays keeps his distance until the twelfth turn, and then he comes at her: a match has an end. (The Carrier, 23 December: 6 of 14 still stood at turn 25.) */
const LAST = like('ram', { care: 10 })
/** He has seen enough: from that turn on he comes for her, each in his own way (`temper`), would ram her and counts on her going on as she goes, and makes one space more than she does, for of two that are as fast the one who runs is never met. near: or as soon as she is that near.
 *  (The lead, 23 December: "A match has to end with somebody broken." A third of the matches of act 1 were ended by the clock.) */
const comes = (from, temper, near = 0) => ({ chase: from, then: { from, near, temper: { nerve: 1, away: 300, ...temper } } })
export const CAPTAINS = [[
  // ------------------------------------------------ act 1: seven, and each does one thing
  { id: 'headlong', name: 'Headlong', hull: 10, parts: ['ram'], temper: like('ram', { ram: 20, nerve: 0.5, wish: { meet: 10, facing: 6 } }), far: 2, at: [22, 8, 2], rubble: [...rock(9, 3), ...rock(15, -2)],
    ...comes(4, like('ram', { ram: 20, pull: 5, wish: { meet: 10, facing: 24 } })), // his sentence is a promise: once past her he went on before her with his back to her until the clock ended it (a stranger, 23 December: "he turned aside on the third turn and ran")
    does: 'He comes straight at you, to ram, and comes round again.',
    asks: 'Get out of the way late, so that he goes past and shows his back; then he comes round. Or hit his bow every turn as he comes: it wears, and then your hits go through.',
    deck: [...n(3, 'corvette', 'gun'), ...n(2, 'grapple', 'fighters', 'boat')], // no Ahead and no Tug, and less set on the ram: with the Ram's bow whole he cost 3.5 of 12 where he cost 1.8 (23 December)
    again: { now: 'Now a Throttle makes him faster.', parts: ['ram', 'telegraph'], deck: [...n(2, 'grapple', 'tug', 'gun2', 'fighters'), ...n(1, 'corvette', 'corvette2', 'ahead2', 'boat')] } },
  { id: 'fuse', name: 'Long Fuse', hull: 9, parts: ['magazine'], temper: like('salvo', { nerve: 0.3, wish: { beyond: 16 } }), far: 2, at: [8, -8, 0], rubble: [...rock(1, -5), ...rock(11, -5)],
    ...comes(5, like('salvo', { near: 5, pull: 3, care: 7, bite: 13, salvo: 10, alone: 2, ram: 30, wish: { meet: 14 } })),
    does: 'He sends torpedoes from the start, the slow ones first, and after a few turns he comes for you.',
    asks: 'Keep flights at home for his torpedoes: they can turn toward you. One a turn leaves his bow, straight ahead: do not stay before it.',
    deck: [...n(3, 'torpedo'), ...n(2, 'slow', 'gun', 'corvette'), ...n(1, 'corvette2', 'frigate')],
    again: { now: 'Now he has Bow Thrusters: once a match his bow swings at once.', parts: ['magazine', 'bowTugs'], deck: [...n(2, 'torpedo2', 'slow2', 'gun', 'corvette'), ...n(1, 'torpedo', 'corvette2', 'frigate')] } }, // no Torpedo+ and no Spread since a Magazine lets his turn (23 December, the rules hand: 3.4 of 12 with the first deck, 9 hull); with two strong torpedoes of each kind he was lost to by half of those who met him first
  { id: 'fullside', name: 'Full Side', hull: 11, parts: ['gundeck'], temper: like('wall', { near: 5, pull: 3, nerve: 0.3, wish: { along: 14, closed: 10 } }), far: 2, at: [0, 10, 0], rubble: [...rock(8, 5), ...rock(13, -4)],
    ...comes(5, like('wall', { near: 4, pull: 5, care: 7, bite: 12, guns: 4, ram: 30, wish: { along: 24, closed: 8, meet: 14 } })),
    does: 'He begins beside you and goes your way. When you are close, his guns go off every turn.',
    asks: 'He begins beside you and goes your way. Never lie beside three loaded guns, and never let him cross behind you. Lie beside him while they are empty; a small ship right before a gun of his takes the shot.',
    deck: [...n(4, 'gun'), ...n(2, 'close', 'corvette', 'torpedo'), ...n(1, 'grapple', 'corvette2')],
    again: { now: 'Now he has Side Plates and begins nearer.', parts: ['gundeck', 'plates'], at: [0, 7, 0] /* his guns go off at five from middle to middle, and from ten away he never came there; at six they go off in turn one at whoever does nothing */, deck: [...n(2, 'gun', 'gun2', 'close', 'corvette2'), ...n(1, 'grapple', 'grapple2', 'torpedo')] } },
  { id: 'interceptor', name: 'Interceptor', hull: 10, parts: ['patrol'], temper: like('hunter', { wish: { home: 24 } }), far: 2, at: [20, -9, 2], rubble: [...rock(7, -5), ...rock(12, 2)],
    ...comes(5, like('hunter', { near: 4, pull: 3, care: 7, bite: 14, hunt: 1, ships: 1, nerve: 0.6 })),
    does: 'He fights with flights: at your small ships first, and then at you.',
    asks: 'He fights with flights: at your small ships first, and then at you. What goes out one by one is lost: send all of it at once, or use guns.',
    deck: [...n(3, 'fighters'), ...n(2, 'corvette', 'guard', 'lead', 'torpedo'), 'drones'],
    again: { now: 'Now his flights have Long Tanks and go further.', parts: ['patrol', 'bunkers'], deck: [...n(2, 'fighters2', 'guard', 'torpedo'), ...n(1, 'fighters', 'corvette', 'corvette2', 'lead', 'lead2', 'drones')] } },
  { id: 'heldfire', name: 'Held Fire', hull: 6, parts: ['telegraph'], temper: like('wall', { near: 8, pull: 0.6, guns: 4, stern: 12, bow: 0, wish: { slow: 12, beyond: 8, closed: 8 } }), far: 2, at: [14, 5, 3], rubble: [...rock(8, 5), ...rock(11, -7)],
    ...comes(5, like('wall', { near: 4, pull: 4, care: 7, bite: 12, guns: 5, stern: 14, bow: 0, ram: 30, wish: { closed: 10, along: 16, meet: 14 } })),
    does: 'He crosses your way, holds his fire for a turn, and then fires far, two turns running.',
    asks: 'He crosses your way and shows a full side. Hold Fire is seen a turn before. Then his guns reach far and fire two turns running: be before or behind him by then.',
    deck: [...n(4, 'gun'), ...n(2, 'hold2', 'corvette'), ...n(1, 'boat', 'grapple', 'corvette2', 'frigate')],
    again: { now: 'Now his loaded guns go off every turn when you are close.', parts: ['telegraph', 'gundeck'], at: [11, 4, 3], deck: [...n(2, 'gun', 'gun2', 'hold2', 'corvette2'), ...n(1, 'corvette', 'boat', 'grapple', 'frigate2')] } },
  { id: 'sealed', name: 'Sealed', hull: 6, parts: ['plates'], temper: like('wall', { near: 4, pull: 4, care: 9, guns: 2, stern: 14, bow: 0, nerve: 0.3, wish: { closed: 14, along: 10, fresh: 30 } }), far: 2, at: [18, 0, 2], rubble: [...rock(9, -6), ...rock(9, 5)],
    ...comes(5, like('ram', { near: 3, pull: 5, care: 5, bite: 13, guns: 3, bow: 0, wish: { meet: 24, fresh: 30 } })),
    does: 'He comes bow on, and turns a long side to you when his bow is worn.',
    asks: 'He comes bow on, and once his bow is worn he turns a long side to you. Behind Seal the Bays his bow does not wear and nothing leaves his bays, often two or three turns running: save what is strong for a turn in which they are open.',
    again: { now: 'Now he has Bulkheads: no single turn costs him much.', parts: ['plates', 'bulkheads'], deck: [...n(2, 'gun', 'grapple', 'corvette'), ...n(1, 'seal', 'seal2', 'close', 'close2', 'corvette2', 'torpedo2', 'fighters')] },
    deck: [...n(2, 'seal', 'close', 'gun', 'grapple'), ...n(3, 'corvette'), ...n(1, 'torpedo', 'fighters')] /* three Seal the Bays among twelve, and he was sealed in every turn */ },
  { id: 'ambush', name: 'Ambush', hull: 5, parts: ['rack'], temper: { near: 8, pull: 0.6, ships: 1.4, stern: 14, ram: 10, nerve: 0.3, wish: { cover: 24, mined: 8 } }, ...comes(5, like('ram', { near: 4, pull: 4, care: 6, bite: 12, ram: 30, wish: { meet: 14, facing: 8 } }), 8), far: 2, at: [11, -9, 1], rubble: [...rock(4, -5), ...rock(8, -5), ...rock(12, -5)], // he went along beside her behind his rubble and got away in 13 of 14 matches
    does: 'He waits behind rubble with mines before it, and comes out as you go by.',
    asks: 'He waits behind rubble with mines before it, and comes out as you go by. Keep straight on: he has to come out to you.',
    deck: [...n(3, 'mine', 'corvette'), ...n(2, 'grapple', 'gun'), ...n(1, 'drones', 'spread', 'layer')],
    again: { now: 'Now a Frigate waits with him.', parts: ['rack', 'escort'], at: [9, -7, 1], deck: [...n(2, 'mine', 'grapple', 'gun', 'corvette2'), ...n(1, 'mine2', 'corvette', 'drones', 'spread2', 'layer')] } },
  { id: 'carrier', name: 'The Carrier', hull: 13, parts: ['catapult', 'bunkers', 'patrol'] /* the lead, 23 December: about 2.5 to 3 for the end of act 1, "by what he brings: his flights out as the match begins", and he shows it. 3.7 of 12 on decks where he costs 2.9 without the Patrol; with a Frigate besides 4.5, "take back about half of what he grew" */, temper: like('hangar'), far: 2, at: [14, -9, 0], rubble: [...rock(6, 5), ...rock(4, -7)], stays: 1, last: LAST, foes: [[0, 'screen', 11, -6, 2], [0, 'screen', 15, -6, 2]],
    does: 'Two Shield Ships stand between you and him, and Fighters are already out.',
    asks: 'Two Shield Ships stand between you and him, and what you fire ends there. Go through them with your bow, or come round from his other side.',
    deck: [...n(4, 'bombers'), ...n(3, 'fighters'), ...n(2, 'drones', 'guard', 'scramble'), 'tender'] },
], [
  // ------------------------------------------------ act 2: six with two things that work together
  { id: 'belt', name: 'Mine Belt', hull: 13, parts: ['rack', 'rail'], temper: like('wall', { near: 13, pull: 0.6, guns: 0.5, stern: 2, salvo: 2, bow: 0, ram: 0, nerve: 0.4, wish: { leads: 24, mined: 14 } }), far: 3, at: [16, -5, 0], rubble: [...rock(9, -9), ...rock(4, -7), ...rock(15, 2)], drift: 'starboard',
    ...comes(7, like('ram', { near: 4, pull: 4, care: 7, ram: 30, wish: { mined: 14, meet: 14 } })),
    does: 'He goes before you and leaves mines behind him.',
    asks: 'He goes before you and leaves mines behind him. Sweep them, or do not follow.',
    deck: [...n(3, 'mine2', 'corvette', 'bombers2'), ...n(2, 'layer2'), ...n(1, 'frigate', 'frigate2', 'torpedo2')] },
  { id: 'escort', name: 'Close Escort', hull: 14, parts: ['escort', 'rail'], brings: ['tender'], temper: like('wall', { near: 4, pull: 4, bite: 14, ships: 1, guns: 2.4, stern: 9, wish: { along: 20, closed: 8 } }), far: 3, at: [4, -7, 0], rubble: [...rock(14, 2), ...rock(6, 6), ...rock(10, -4)], drift: 'port',
    ...comes(7, like('wall', { near: 5, pull: 3, care: 9, bite: 14, ships: 1, guns: 4, bow: 0, stern: 14, wish: { along: 24 } })), // he went past her against her way, eight spaces off, and kept four ships at home to guard him: 1.8 of 12, and more ships gave nothing. Beside her from the start and with his ships sent at her he costs 2.7 (letter 24, 23 December); level with her they hit in turn one, so he begins four ahead
    does: 'He lies beside you, a Frigate and a Repair Ship already out, and his ships are mended every turn.',
    asks: 'He begins beside you with a Frigate and a Repair Ship out, and whatever of his lies near the Repair Ship is whole again every turn. Send everything at one of them, the Repair Ship first.',
    deck: [...n(3, 'corvette'), ...n(2, 'corvette2', 'gun', 'torpedo'), ...n(1, 'tender', 'guard', 'guard2', 'frigate2', 'long')] },
  { id: 'range', name: 'Long Range', hull: 12, parts: ['plates'], temper: like('wall', { near: 10, pull: 0.4, guns: 3.4, bow: 0, stern: 8, nerve: 0.3, wish: { beyond: 20 } }), far: 3, at: [6, 9, 0], rubble: [...rock(1, 5), ...rock(6, 6), ...rock(11, 5)], drift: 'along',
    does: 'His guns reach far on two sides. His bow and his stern have none.',
    asks: 'His guns reach far on two sides. His bow and his stern have none.',
    deck: [...n(4, 'long2'), ...n(2, 'long', 'corvette'), ...n(1, 'grapple', 'tug', 'guard', 'hold2')] },
  { id: 'boarder', name: 'Boarder', hull: 13, parts: ['rail'], temper: like('ram', { near: 3, pull: 1.4, ram: 4, ships: 1.3, care: 9, nerve: 0.4, wish: { along: 20 } }), far: 3, at: [8, 10, 3], rubble: [...rock(12, 3), ...rock(9, -5), ...rock(17, -2)], drift: 'toward',
    does: 'He lies down beside you, and a bay he takes is his for the match.',
    asks: 'He lies down beside you, and a bay he takes is his for the match. Keep something beside every bay he can get to.',
    deck: [...n(3, 'boat'), ...n(2, 'boat2', 'grapple', 'fighters2', 'corvette2'), ...n(1, 'drones2', 'grapple2', 'aboard', 'gun')] },
  { id: 'inout', name: 'In and Out', hull: 7, parts: ['catapult', 'crew', 'bunkers'] /* a Repair Crew does what he is called after: who comes home goes out again that turn; with Long Tanks they reach her. 3.0 of 12, the simple player 2.1; with the Crew alone 1.6 on others (23 December) */, temper: like('hangar', { near: 12, pull: 2, hunt: 1.4 }), far: 3, at: [16, 13, 2], rubble: [...rock(12, -4), ...rock(5, -8), ...rock(9, 4)], drift: 'starboard',
    does: 'His flights come home and go out again in the same turn.',
    asks: 'His flights come home and go out again in the same turn, so do not wait until they are empty. Strike them while they are out, or go for him.',
    deck: [...n(3, 'fighters', 'bombers'), ...n(2, 'aboard'), ...n(1, 'fighters2', 'bombers2', 'lead2', 'scramble2', 'again', 'corvette')] },
  { id: 'spearhead', name: 'Spearhead', hull: 7, parts: ['ram'], temper: like('ram', { near: 5, ram: 24, ships: 1.5, care: 9, wish: { facing: 8, spear: 10 } }), far: 3, at: [24, 1, 2], rubble: [...rock(15, 1), ...rock(9, 5), ...rock(4, 8)], drift: 'port',
    does: 'He comes bow on to ram, with Frigates and a Destroyer, and nothing guards his back.',
    asks: 'He comes bow on to ram, with Frigates and a Destroyer, and nothing guards his back: get behind him.',
    deck: [...n(2, 'frigate', 'corvette', 'tender', 'ahead2', 'torpedo'), ...n(1, 'destroyer', 'grapple', 'tug2')] },
  { id: 'salvo', name: 'The Salvo', hull: 16, parts: ['magazine', 'bowTugs'], temper: like('salvo', { salvo: 10, alone: -7 }), ...comes(7, like('salvo', { salvo: 10, alone: -7, near: 5, pull: 4, care: 7, bite: 12 })) /* he comes for whoever waits (the lead, 23 December: 13 turns for a careful player, "he needs something that makes waiting cost"): with a Throttle he slowed down again and stayed away. The same 3.9 of 12, 7 turns for 8, and of 88 matches 11 went to turn twelve where 18 did */, far: 3, at: [16, -10, 2], rubble: [...rock(4, -6), ...rock(9, -9), ...rock(13, -4)], drift: 'starboard', stays: 1, last: LAST, foes: [[0, 'torpedoBoat', 5, 8], [0, 'torpedoBoat', 10, 8]],
    does: 'He sends all of it in one turn from one side, and two Launchers send from the other. Wait, and he comes for you.',
    asks: 'He sends from one side, all of it in one turn, and two Launchers send from the other. Do not stay between them: your bow can look at one side only. Do not wait either: after a few turns he comes for you.',
    deck: [...n(3, 'torpedo2', 'slow2'), ...n(2, 'rerun', 'bombers2', 'corvette2'), ...n(1, 'spread2', 'guard2', 'destroyer', 'grapple2')] },
], [
  // ------------------------------------------------ act 3: five with a deck that is whole
  { id: 'twice', name: 'Twice Over', hull: 15, parts: ['deck2', 'catapult', 'rail', 'patrol', 'bunkers'], brings: ['bombers'] /* what works twice is out from the start, and with Long Tanks it reaches her: without them 1.7 of 12. His Bombers are plain, all of them: bettered ones cost her 3.9, these 3.5 (23 December, the same 90 decks) */, temper: like('hangar', { near: 9, hunt: 1.6, care: 11, wish: { guarded: 10 } }), far: 3, at: [20, -9, 2], mass: [11, -5],
    does: 'All his ships work twice in one turn, and Fighters and Bombers are out as he begins.',
    asks: 'All his ships work twice in one turn, and Fighters and Bombers are out as he begins. Count what is with you, not what it did last turn.',
    deck: [...n(3, 'bombers'), ...n(2, 'again', 'fighters2', 'lead2', 'drones2'), ...n(1, 'aboard2', 'tender2', 'corvette2', 'frigate2')] },
  { id: 'deadstop', name: 'Dead Stop', hull: 16, parts: ['bulkheads', 'telegraph', 'rail', 'deck2'] /* a Throttle for his Repair Crew: without it he went as fast as she does in every turn, whatever his sentence said (23 December); now he stands nearly still in 80 of 100 */, temper: like('wall', { near: 4, pull: 1.5, guns: 4, bow: 0, stern: 16, wish: { along: 20, slow: 30, closed: 10 } }), far: 3, loaded: ['gun2', 'gun2', 'gun2'], at: [11, 4, 1], foes: [[3, 'monitor', 10, -7, 2]] /* told on turn two, its first shot lands on turn six: who shot at him from out of his reach lost nothing however long it took. 2.5 of 12, 2.0 without it (23 December, the same 90 decks) */, mass: [10, -8],
    does: 'He lies across your way with a loaded side, and hardly goes. After a few turns a Railgun comes to him.',
    asks: 'He lies across your way with a loaded side, and hardly goes. With his Bulkheads no single turn costs him much: come from where that side does not look, and strike every turn. After a few turns a Railgun comes to him, and then far off is no safe place either.',
    deck: [...n(3, 'gun2', 'corvette2'), ...n(2, 'long2', 'grapple2', 'frigate2'), ...n(1, 'close2', 'bombers2', 'torpedo2', 'over')] },
  { id: 'blindside', name: 'Blind Side', hull: 15, parts: ['bowTugs', 'ram', 'rail', 'deck2'], temper: like('ram', { ram: 6, stern: 22, near: 4, guns: 1.6, nerve: 0.4, wish: { astern: 24 } }), far: 3, brings: ['corvette'], at: [-9, 4, 0] /* 12 behind her she was gone before he was there, and he cost 0.1 of 12 (the lead, 23 December: "the lightest of the act"); here with a Corvette out 3.1, his Bombers and that Corvette plain; bettered 3.7 (the same 90 decks) */, mass: [10, -6],
    does: 'He begins close behind you, where you have no armor, with a Corvette out, and wants to stay there.',
    asks: 'He begins close behind you, where you have no armor, with a Corvette out, and wants to stay there. Swing at once, or lay mines for him.',
    deck: [...n(3, 'gun2', 'bombers'), ...n(2, 'corvette2', 'torpedo2', 'frigate2'), ...n(1, 'over', 'ahead2', 'tug2', 'mine2')] },
  { id: 'onepass', name: 'One Pass' /* for a day he was Second Pass and was to come round. He cannot: duel.md, "A second pass" (letters 34 and 35 of the lead, 23 December: "name and sentence say one pass and he does it") */, hull: 9, parts: ['telegraph', 'magazine', 'rail', 'deck2', 'gundeck'], temper: like('wall', { near: 4, pull: 3, care: 9, guns: 5, ram: 2, bow: 2, stern: 6, nerve: 1, wish: { fast: 8, past: 80 } }) /* he holds on past her; with a Gun Deck his guns go off as he does */, far: 3, at: [14, 4, 2] /* from 16 he was shot down on the way in, from 12 he cost 4.1 */, mass: [9, -5],
    ...comes(5, like('wall', { near: 5, pull: 3, care: 9, guns: 4, bow: 0, stern: 14, ram: 20, wish: { along: 18, fast: 6 } })),
    does: 'He goes past you once, close and fast, and his guns go off as he does.',
    asks: 'He goes past you once, close and fast, and his guns go off as he does. Hit him as he goes by: he does not come back.',
    deck: [...n(3, 'torpedo2', 'corvette2', 'guard2'), ...n(2, 'gun2'), ...n(1, 'destroyer', 'ahead2', 'slow2')] },
  { id: 'closing', name: 'Closing In', hull: 9, parts: ['bowTugs', 'rack', 'rail', 'deck2'], temper: like('hunter', { near: 4, pull: 3, hunt: 2, ships: 1.4, guns: 2, stern: 14, wish: { along: 18, mined: 8, closed: 6 } }), far: 3, at: [17, -11, 2], mass: [8, -6], brings: ['frigate2', 'frigate2'], foes: [[0, 'minelayer', 12, 4, 2]],
    ...comes(5, like('hunter', { near: 4, pull: 5, hunt: 2, ships: 1.4, guns: 2, stern: 14, wish: { along: 18, mined: 8, closed: 6 } })), // nobody who is as fast never lets her get away: from turn five he is faster. 3.5 of 12 with the Frigates and the Minelayer, 2.1 before (23 December)
    does: 'He never lets you get further away, and takes your ways one after the other: a Minelayer and his Frigates are out as he begins.',
    asks: 'He never lets you get further away, and a Minelayer and his Frigates, out as he begins, take your ways one after the other: break out while there is one left.',
    deck: [...n(3, 'corvette2', 'mine2', 'frigate2'), ...n(2, 'grapple2', 'bombers2'), ...n(1, 'boat2', 'torpedo2')] },
  { id: 'other', name: 'The Other One', hull: 18, parts: ['ram', 'crew', 'bowTugs', 'rail', 'deck2'], temper: like('ram', { care: 10, ram: 8, stern: 12, salvo: 4, ships: 1.1, guns: 1.2, nerve: 0.5, wish: { facing: 6 } }) /* he goes for the ram when it is there and not for its own sake: with 20 and a wish to meet her he cost 6.2 of 12 where he costs 4.4 now, two thirds of it by his ram and his Destroyer's torpedoes (the lead, 23 December: "a wall") */, far: 3, at: [24, 6, 2], mass: [10, -5], stays: 1, last: LAST,
    ...comes(5, like('ram', { near: 4, pull: 5, care: 7, ram: 20, stern: 12, salvo: 4, ships: 1.1, guns: 1.2, wish: { facing: 6, meet: 6 } })), later: { from: 5, parts: ['bulkheads'] } /* one turn of her torpedoes took 8 to 20 of his hull, and nothing that came to him on turn five came in time. 108 matches from 36 real doors: 6.4 of 12 and lost to in 22, where he cost 3.2 and beat her in 3 (letters 36 and 37 of the lead, 23 December). He does not come for her any more than he did: he goes past and comes round, so his sentence says only that he is faster */,
    carries: { cards: ['destroyer', 'frigate2', 'corvette2', 'bombers2', 'fighters2'], parts: ['rail', 'deck2', 'patrol', 'escort'] } /* the lead, 23 December: "5 to 6 hull a match" for whoever holds the end, "by what they do and have out": his Destroyer again, and Fighters and an Escort out from the first turn (a Corvette then, a Frigate now); 4.4 of 12 where he cost 2.4 on the same 48 decks and seeds */,
    does: 'A ship like yours, two of his ships already out, and he has what you left lying in this run. On turn five his Bulkheads close, and from then on he is the faster one.',
    asks: 'A ship like yours, a Frigate and Fighters already out, with the newest cards and every part you left lying in this run. On turn five his Bulkheads close, and from then on he is the faster one: hurt him before that, or have the ships for a long match.',
    deck: [...n(3, 'corvette2'), ...n(2, 'gun2', 'bombers2', 'frigate2'), ...n(1, 'destroyer', 'fighters2', 'lead2', 'grapple2', 'ahead2', 'over2', 'slow2', 'long2')] },
]]
/** Whoever is met an act later than his own has grown, as she has: `again` of him, { now, parts, deck } and what else is different. He is the same captain with the same trick, and `now` says in a sentence what he has that he had not. His id is his own and a 2, with a hull of its own in tuning.mjs. (Letter 24, 23 December 2026: with the deck and the hull of act 1 four of the seven cost her under 1 of 12 in act 2.) */
export const AGAIN = CAPTAINS.flat().filter((c) => c.again).map(({ again: { now, ...more }, ...c }) => ({ ...c, ...more, id: `${c.id}2`, first: c.id, now, does: `${c.does} ${now}`, asks: `${c.asks} ${now}` }))
for (const c of [...CAPTAINS.flat(), ...AGAIN]) c.hull = HULL[c.id] ?? c.hull
