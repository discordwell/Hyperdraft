// The foes of Act 3, Over the Moon, at Hard's numbers (rows.ts). A row's comment ends with the numbers the design drew for
// it (`grown:`) and, for a foe the build of 41 kinds of card had, that build's (`small:`): its health, then its hits in the
// order of its moves. Health is above the design's, for a train whose fittings all do something. The hits of the openings'
// Outriders and of the hard fights open near its own and climb: nearly every move gives its foe 3 Strength, where Act 1's
// and 2's give 1 or 2, for a train drafted to the end of a run has its carriages filled by the fourth turn, and what it
// Blocks then grows no more. With 1 Strength a move the fights lasted seven to ten turns and only their first two cost
// anything (whole runs on Hard, 2026-12-23; players/whole.ts --openings reads a change).
//
// In the six other rooms the foes hit alike every turn, and a train late in the act Blocked 93 of 100 of it: nothing was
// asked. There one move is the great one now and the others are smaller, with a word before it that no Block stops: a
// carriage lit, held or carried off, a turn that is only a song. The great one falls on turn 2 or 3, for a good train has
// won by turn 4, and it climbs by less, for only a weak one is still there when it comes round again (each room on 77
// kept trains, 41 as the act opens and 36 before the Devil, 2026-12-23; players/whole.ts --openings, --one and --room).
// What each fight asks of a train is in the line over it (fights/act3.ts).
//
// On Hard some of them hit about a third harder than they did, or bring somebody (fights/act3.ts `onHard`). A good train came
// out of the act's rooms with nearly all it went in with, and what a run still has at the Devil's door decides that fight.
// Harder hits where they cost a good train as much as a poor one; the Coyotes and the Trestle Gang have none, for at the
// first only the poor train paid, and the second was dear to both (2026-12-25).
//
// Then every hit of the act went up by three twentieths on Hard, the Devil's too, but for the Drovers', who got a question for it:
// a first run by somebody who knows such games won it twice as often as it should (40 first runs, 2026-12-25). Regular is a
// step harder with it, in this act alone, where every first run on it that was lost had ended: its rooms hit as the act was
// drawn, and the Devil comes with nine tenths of his health and hits as he did on Hard until then (content/foes.ts `REGULAR`).

import type { FoeRows } from "./rows.ts";
import { block, drag, everyFoe, hit, move, onCar, word } from "./rows.ts";

/** Regular's share of a hit, in ten thousandths, for a foe here that hits harder on Hard than its neighbours were raised (2026-12-25). */
const LESS = 7390;

export const ACT3_FOES = {
  // ---- the openings ----
  // Each hunts one paint, which is the paint of his own cloth in his pictures, and ropes the first carriage of it from the
  // front; where the train has none of it the blow is Daisy's. grown: 64; 9, 11. small: 54; 7, 7
  outrider: {
    name: "Blue Outrider", role: "regular", hp: 94, data: { at: "alongside" }, regular: { hitBps: LESS },
    cycle: [move("Ride Down", "club", [hit(9)], 2), move("Out of the Blue", "club", [onCar(18, "car:blue")], 2)],
  },
  // It strikes first, so on turn 1 one of the three goes for a carriage and two for her. grown: 64; 11, 9
  outrider_white: {
    name: "White Outrider", role: "regular", hp: 94, data: { at: "alongside" }, regular: { hitBps: LESS },
    cycle: [move("Whitewash", "club", [onCar(18, "car:white")], 2), move("Ride Down", "club", [hit(9)], 2)],
  },
  // grown: 64; 9, 11
  outrider_yellow: {
    name: "Yellow Outrider", role: "regular", hp: 94, data: { at: "alongside" }, regular: { hitBps: LESS },
    cycle: [move("Ride Down", "club", [hit(9)], 2), move("Yellow Streak", "club", [onCar(18, "car:yellow")], 2)],
  },
  // What he lights works twice as the next turn starts and burns up as it ends, and then the brand falls: that turn goes
  // without its back carriage, for the Drag, and the one after without its front. He stands at a first stop of the act: at 42
  // the brand cost a train that opens it 5 health more, and one late in it less than 1.
  // grown: 235; 13, 24, 16. small: 140; 7, 10
  tie_burner: {
    name: "Tie Burner", role: "regular", hp: 300, data: { at: "ahead" }, regular: { hitBps: LESS },
    cycle: [move("Torch the Ties", "flame", [word("light:front"), drag(1), hit(18)], 2), move("Fire Brand", "flame", [hit(56)], 2), move("Hot Foot", "flame", [hit(24)], 2)],
  },
  // ---- the plain fights ----
  // The two move together, and each hits like a small foe while both stand. `mad` is more than twice what the other hits for,
  // or felling one first would always be best and nothing would be asked: at 24 a plain line that fells one first pays no more
  // than one that drops them together (act3.test.ts). At 150 health and 30, a train that did fell one first paid a boss's
  // price in an ordinary room, 49 health or more in one fight of ten (81 runs kept as Act 3 opens, on Hard, 2026-12-23).
  // They leap onto the back, then go for what hits hardest, and gnaw at what they stand on. At 15 the second leap made
  // the room half as dear again for a train that opens the act with it.
  // grown: 122, mad 4; 16, 14. small: 80; 8, 8
  coyote: {
    name: "Coyote", role: "regular", hp: 140, data: { at: "aboard", mad: 28 }, apart: 0,
    first: move("Leap Aboard", "bite", [word("board:rear"), hit(8)], 1),
    cycle: [move("Prime Cut", "bite", [word("board:hardest"), hit(14)], 2), move("Gnaw the Coupling", "bite", [onCar(10, "car:mine")], 1)],
  },
  // They bite together, and the second time hardest: 72 from three hounds, 32 from two. Three more wait behind the three, each
  // whole as it leaps in, so three bite until none waits; the pack comes in small pieces, and a great hit spends itself on
  // one of them. With 2 Strength a round and no more, a train of Block sat them
  // out. grown: 82; 3 for each hound, 3 for each hound, 9
  hound: {
    name: "Hound", role: "regular", hp: 60, data: { at: "alongside", behind: 3 }, apart: 0,
    cycle: [move("Give Tongue", null, [word("pack", 3)]), move("Go for the Hocks", null, [word("pack", 9)], 2), move("Run with the Pack", null, [word("pack", 2)], 3)],
    regular: { hp: 99, cycle: [move("Give Tongue", null, [word("pack", 2)]), move("Go for the Hocks", null, [word("pack", 7)], 2), move("Run with the Pack", null, [word("pack", 2)], 3)] },
  },
  // The two move together: a small hit, a song for the herd, and the great one, which the song is the turn to lay for. With
  // no song they hit for 66 in two turns, and a run with more than half its health ended there. The song makes them 1
  // stronger: a turn that does nothing and costs them nothing could be held for ever by Déjà Moo. The first song has them on
  // their feet again, or a train that can fell both by then would never hear the end of it: it is the turn to lay in, not
  // the one to shoot in. grown: 98; 11, 13
  night_rider: {
    name: "Night Rider", role: "regular", hp: 142, data: { at: "ahead", sings: { move: 2, health: 71 } }, apart: 0, regular: { hitBps: LESS },
    cycle: [move("Warming Pan", "club", [hit(16)], 2), move("Lullaby", null, [block(8)], 1), move("Lights Out", "club", [hit(37)], 3)],
  },
  // Nobody need fell it: it is cows. grown: 70
  night_herd: {
    name: "The Night Herd", role: "regular", hp: 50, data: { at: "ahead", role: "herd", herd: { stampede: 15, spared: 2 } },
    cycle: [move("Stand in the Road", null, [drag(1)]), move("Chew It Over", null, [block(6)]), move("Look Up", null, [block(3)])],
  },
  // They circle before they come down, so the first of them has a carriage to take. Each carries off the one that gained the
  // most Block, so that the great blow of the move after meets a train without it, and holds it till it falls, every bird 1
  // stronger for each held. One a turn takes and one a turn strikes hard, the first time beside a Starter and not beside
  // the knives: that turn the Block has just gone. Each moves before it falls, or a train that can fell all three the turn
  // they come down would never meet what they do: whose fall costs least is what this room asks. grown: 66; 5 twice, 8, 11
  vulture: {
    name: "Vulture", role: "regular", hp: 106, regular: { hp: 100 }, data: { at: "alongside", air: true, keeps: "vulture", parting: true },
    first: move("Circle", null, [block(6)]),
    cycle: [move("Knife and Fork", "knife", [hit(9, 2)]), move("Starter", "bite", [hit(10)], 1), move("Doggy Bag", null, [word("hook:blocker")]), move("Main Course", "bite", [hit(32)], 2)],
  },
  // Special Delivery comes the turn the train goes without the carriage its van stopped. grown: 115; 12, 14
  mail_engine: {
    name: "Mail Engine", role: "regular", hp: 168, data: { at: "alongside" }, regular: { hitBps: LESS },
    cycle: [move("First Class", "club", [hit(15)], 1), move("Special Delivery", "club", [hit(45)], 1)],
  },
  // grown: 74; 4 three times, 5 twice
  gun_car: {
    name: "Gun Van", role: "regular", hp: 108, data: { at: "alongside" }, regular: { hitBps: LESS },
    cycle: [move("Express Post", "gun", [hit(6, 3)]), move("Handle with Care", "gun", [hit(9, 2), block(6)])],
  },
  // It stops the third carriage for the turn the engine delivers in; it has no hit of its own. What it posts is worth most
  // to the Gun Van's many. grown: 64; 9, and +1 for all
  mail_van: {
    name: "Mail Van", role: "regular", hp: 100, data: { at: "alongside", flees: true },
    cycle: [move("Dead Letter", null, [word("freeze:third")]), move("Postage Paid", null, [everyFoe(2), block(6)])],
  },
  // ---- the hard fights ----
  // In the smoke: what they mean to do is hidden until something hits them. The third move goes for the middle carriage, which
  // no other foe of the act does. On Hard a train that rides them down in one turn from over half their health meets the move
  // the smoke hides as they fall: it pays to hit them once and see which that is (2026-12-25). grown: 370; 26, 20, 34.
  // small: 250; 16, 11, 19
  drover: {
    name: "The Drovers", role: "elite", hp: 620, data: { at: "alongside", smoke: true, parting: true }, regular: { hitBps: 8500 },
    cycle: [move("Stampede", "club", [hit(28)], 3), move("Turn the Herd", "club", [drag(1), hit(21)], 3), move("Cut One Out", "reach", [onCar(34, "car:middle")], 3)],
  },
  // On Hard his Strength gets past Block, as the Devil's does: here she meets it once before him. grown: 185; 18, 15, 25
  trestle_foreman: {
    name: "The Foreman", role: "elite", hp: 260, data: { at: "ahead", past: true },
    cycle: [move("Rough Cut", "club", [hit(22)], 3), move("Measure Twice", "club", [drag(1), hit(16)], 3), move("Cut Once", "knife", [hit(29)], 3)],
  },
  // The saw is for a train that goes round twice in a turn: one that Highballs over the trestle leaves its back carriage
  // there. The two take turns, so while both stand every Highball costs a carriage, and with one down only a Highball on
  // the turn the other saws. Until 2026-12-24 a Highball was what saved the carriage, which asked nothing of a train that
  // meant to throw one anyway. grown: 80; 9
  sawyer: {
    name: "Sawyer", role: "regular", hp: 102, data: { at: "ahead" },
    cycle: [move("Timber", null, [word("cut")]), move("Tail Slap", "club", [hit(12)], 1)],
  },
  // On Hard she has the last word: felled in one turn from over half her health, she makes her move first. A good train had her
  // down before Till Death ever came and paid nothing in most of its fights with her (2026-12-25). grown: 225; 18, 14, 24
  hangmans_widow: {
    name: "The Widow", role: "elite", hp: 330, data: { at: "alongside", parting: true }, regular: { hitBps: 6140 },
    cycle: [move("In Full Mourning", "club", [hit(31)], 3), move("Dab a Dry Eye", "club", [block(12), hit(26)], 3), move("Till Death", "club", [hit(44)], 3)],
  },
  // grown: 60; 9
  her_hook: {
    name: "Her Hook", role: "regular", hp: 70, data: { at: "alongside", keeps: "hangmans_widow" }, regular: { hitBps: LESS },
    cycle: [move("Chain One", null, [word("hook:rear")]), move("Slip Stitch", "hook", [hit(13)], 1)],
  },
  // ---- the boss ----
  // He makes two moves each turn, a hard one and one that asks something: his hand on the brake for the lever, his hat for a
  // big turn kept a turn. Only the hard ones make him stronger. With two hard ones in a turn the same trains lost to him twice
  // as often and a strong one no more, and with one move a turn he acted less than Act 1's boss; so his order is even
  // in both halves (37 runs kept as they reached him, on Hard, 2026-12-23).
  // More of him stands on the train than on the horse, and he hits for less there than he did, so the fight is won or lost
  // over turns that show it: with 500 and 480 health and hits of 46 and 40, then 39 and 25 twice, half the fights were over
  // by turn 6 and most of what he took went in his first two turns or in one blow aboard (72 such runs, 2026-12-23).
  // On Hard his Strength gets past Block, all three ways he fights: a train that Blocked all he did outlasted him, and more
  // health or harder hits only made that fight longer, or stopped the trains that build and hit (17 trains kept as they
  // reached him, 2026-12-25).
  // On his horse. grown: 230; 24, 18, 20, 15 twice. small: 300 for the whole of him; 15, 10, 12, 10 twice
  devil: {
    name: "The Devil Himself", role: "boss", hp: 440, data: { at: "alongside", past: true, role: "devil", twice: true, then: { foe: "devil_aboard", hp: 670, strength: 6 } },
    cycle: [
      move("Ride", "reach", [hit(48)], 3),
      move("Hand on the Brake", null, [drag(1)]),
      move("Reach", "reach", [word("pull"), hit(51)], 3),
      move("Tip His Hat", null, [block(20)]),
    ],
  },
  // On the train, walking up it: every carriage between him and the cab is a turn more before he has the brake, which is
  // the fight. He climbs onto the back one as he comes (foes.ts `roomEmpties`), and his first move is one hit and takes no
  // carriage: a train of one carriage was dead the turn after his horse fell, of the brake and a hit together. Its health is
  // the first half's to say (`then`). grown: 210; 22, 14 twice, and 40 for the brake
  devil_aboard: {
    name: "The Devil, Aboard", role: "boss", hp: 670, data: { at: "aboard", past: true, twice: true },
    first: move("Foot in the Door", "club", [hit(39)], 4),
    cycle: [
      move("Take a Seat", null, [block(20)]),
      move("Tickets, Please", "reach", [word("kick", 37), hit(22, 2)], 4),
      move("Hand on the Brake", null, [drag(1)]),
      move("Mind the Step", "club", [word("kick", 37), hit(38)], 4),
    ],
  },
  // Another way he fights: at dinner on the last carriage of his dining train, on the track beside hers. Only her carriages on
  // the places beside him can hit him, and his dinner hits for each of those places (mechanics/train/foe-words/beside.ts). So
  // she comes up for his other two moves and falls back for the first, and what hits belongs at the front. At half his health
  // he drops back along the whole of hers in place of a move: a long train has its day, and his next dinner is three turns off.
  // On Hard he was the easy one of his three ways: harder hits alone or more health alone stopped few of the trains that reach
  // him, and both together stop about as many as the other two do (2026-12-25). Regular has what it had.
  devil_table: {
    name: "The Devil Himself", role: "boss", hp: 1450, data: { at: "alongside", past: true, beside: { n: 2 } }, stands: { tall: 1.3, on: "rails" }, regular: { hp: 1100, hitBps: 6690 },
    cycle: [move("Dinner Is Served", null, [word("serve", 30)], 3), move("I'll Have That One", "hook", [onCar(75, "car:beside")], 3), move("Spill the Gravy", "club", [hit(60)], 3)],
  },
  // Another way he fights: in the moon over the train, whose light he turns down and up by a cord. In the dark nothing hurts
  // him, at half moon a hit counts once, at full moon twice, and what she does not use she keeps, for 4 more damage of his a
  // card (mechanics/train/foe-words/moon.ts). His hits grow with the light, and the first takes the back carriage: so a turn
  // in the dark is for coupling and for saving, and what is saved has to be worth what it costs. At half his health he puts
  // the light out and his order begins again: no train takes all of him under one full moon. drawn: 1100; 22, 34, 46, and a
  // good train took it all in the first full moon. Then 22, 40, 54 and nothing for the cards: a full hand was only good,
  // so a big deck stood behind ten cards and lost next to nothing
  devil_moon: {
    name: "The Devil Himself", role: "boss", hp: 1600, data: { at: "alongside", past: true, moon: { counts: [0, 1, 2], kept: 4 } }, stands: { tall: 1.5, on: "sky" },
    cycle: [move("Sleep Tight", "bite", [onCar(16, "car:rear")], 3), move("Shadow Play", "bite", [hit(28)], 3), move("High Moon", "bite", [hit(41)], 3)],
  },
} as const satisfies FoeRows;
