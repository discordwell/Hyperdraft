// The foes of Act 2, the Steerworks, at Hard's numbers (rows.ts). A row's comment ends with the numbers the design drew for
// it (`grown:`) and, for a foe the build of 41 kinds of card had, that build's (`small:`): its health, then its hits in the
// order of its moves. Hits are about the design's, and health too, but for the Town's. They gain more Strength than the design
// gave them, for behind Block alone a player could sit three of these fights out (test/waiting.test.ts).
//
// Until 2026-12-24 nearly all had a quarter more health, the hard ones a third, and hit a tenth less: the fights went on for
// two to four turns after the last one that cost her any health (players/whole.ts, `quiet`).

import type { FoeRows } from "./rows.ts";
import { block, drag, everyFoe, hit, move, onCar, word } from "./rows.ts";

export const ACT2_FOES = {
  // ---- the openings ----
  // Strength with every move, and it does nothing but hit: the fight is as long as she lets it be, and each turn she waits
  // makes the Highball that ends it dearer, for the hit comes before its pass. On Hard more of what it costs falls on the
  // first two turns, where a strong train ends it, and less on the late ones of a long fight. grown: 116; 10
  model_one: {
    name: "Model One", role: "regular", hp: 96, regular: { hp: 88, cycle: [move("Break In", "club", [hit(10)], 3)] }, data: { at: "alongside", quick: true },
    cycle: [move("Break In", "club", [hit(15)], 2)],
  },
  // The worked fight fells it on turn 4 with the Hammer (keys.ts `EXAMPLE`), so it lost a tenth of its health and not a
  // fifth. grown: 120; 10, 15 and 2 Strength. small: 116; 6, 9 and 1
  rail_gang: {
    name: "The Rail Gang", role: "regular", hp: 122, data: { at: "ahead" },
    cycle: [move("Spike the Line", "club", [drag(1), hit(11)]), move("Sledgehammer", "club", [hit(17)], 2)],
  },
  // ---- the plain fights ----
  // grown: 54; 11, 12. small: 39; 8, 7
  committee_man: {
    name: "Committee Man", role: "regular", hp: 62, data: { at: "alongside" },
    cycle: [move("Move to Strike", "club", [onCar(9, "car:front")], 1), move("Point of Udder", "club", [hit(11)], 1)],
  },
  // It hits as its committee man goes for the front carriage, and goes for the third as he hits. grown: 54; 12, 11
  chair: {
    name: "The Chair", role: "regular", hp: 62, data: { at: "alongside" },
    cycle: [move("Call to Order", "club", [hit(11)], 1), move("Strike the Third", "club", [onCar(11, "car:third")], 1)],
  },
  // Its hits are a quarter lighter than its neighbours', since each hit on its Fence costs her 2 besides. grown: 86; 15 with a
  // Fence up, 9, 14
  wire_stringer: {
    name: "Wire-Stringer", role: "regular", hp: 66, data: { at: "ahead", calls: { foe: "fence", hp: 24 } },
    cycle: [move("Stay of Execution", "reach", [word("call", 10), hit(7)], 1), move("Barbed Remark", "reach", [hit(9)], 2)],
  },
  // It hits nobody: its wire is what hurts. grown: 24
  fence: {
    name: "The Fence", role: "regular", hp: 24, data: { at: "ahead", inWay: true, pricks: 2, flees: true },
    cycle: [move("Hold the Line", null, [block(4)])],
  },
  // grown: 78; 13, 14. small: 59; 9, 9
  repo_man: {
    name: "Repossessor", role: "regular", hp: 78, data: { at: "aboard" },
    first: move("Serve Papers", null, [word("board:third")], 1),
    cycle: [move("Tag the Carriage", "hook", [onCar(17, "car:mine")], 1), move("Collect", "fist", [hit(15)], 1)],
  },
  // He climbs onto nothing: he walks beside the line with his bag out. He acts before the Repossessor (his room), so her
  // Block meets the bag first. grown: 50; 10, 11
  bailiff: {
    name: "Bailiff", role: "regular", hp: 54, data: { at: "alongside" },
    cycle: [move("Pass the Bag", "reach", [hit(12), word("rob", 2)], 1), move("Strong Arm", "fist", [hit(15)], 1)],
  },
  // It sets a carriage alight, the one that hits hardest or the front one, and hits. Two of them make both on turn 1.
  slag_ladle: {
    name: "Slag Ladle", role: "regular", hp: 60, data: { at: "ahead" }, apart: 2,
    cycle: [move("Pour on the Best", "flame", [word("light:hardest"), hit(8)]), move("Splash", "flame", [hit(15)], 1), move("Pour on the Front", "flame", [word("light:front"), hit(10)])],
  },
  // On Hard it is quick, so a train that Highballs meets what it does, and goes round without the back carriage the turn it
  // climbs on. The Drum is not: a Highball can be in time for that one. Both have little more health there than on Regular,
  // so that the word asks its question in the first turns and does not make the fight a long one. grown: 78; 7, 16, 12
  tuba: {
    name: "The Tuba", role: "regular", hp: 82, regular: { hp: 78 }, data: { at: "aboard", quick: true },
    first: move("Take the Back Seat", "club", [word("board:rear"), hit(8)]),
    cycle: [move("Low Note", "club", [hit(17)], 1), move("Blow the Doors Off", "club", [onCar(13, "car:mine")], 1)],
  },
  // Every hit of both grows by what it plays, by more than either gains of its own, and it is the soft one: so it is
  // the one to fell first, while the train's hits are the Tuba's. grown: 46; 7 and 2 Strength
  drum: {
    name: "The Drum", role: "regular", hp: 36, regular: { hp: 34 }, data: { at: "aboard" },
    first: move("Take the Front Seat", null, [word("board:front")]),
    cycle: [move("Drum Up Trouble", null, [everyFoe(3), block(5)]), move("Beat It", "club", [hit(9)])],
  },
  // grown: 122; 11, 17, 11
  cold_front: {
    name: "The Ice Car", role: "regular", hp: 112, data: { at: "alongside" },
    cycle: [move("Cold Snap", "reach", [word("halve"), word("freeze:newest"), hit(12)], 1), move("Whiteout", "reach", [hit(18)], 2), move("Pack It Hard", "club", [block(8), hit(12)], 1)],
  },
  // ---- the hard fights ----
  // Rolling out it goes through three carriages where nothing meets it (foe-words/hurt.ts `through`). Its hit on Daisy comes
  // before that, on the turn after it warms up: at 184 health, rolling out second, it cost the trains that reach it 4 health,
  // nearly all on turn 1, and stood for three turns more. grown: 195; 13, 20, 32
  model_two: {
    name: "Model Two", role: "elite", hp: 140, data: { at: "alongside" },
    cycle: [move("Warm Up", "club", [block(10), hit(14)], 3), move("Flatten", "club", [hit(24)], 1), move("Roll Out", "club", [onCar(26, "car:front", true)], 1)],
  },
  // Two of his three moves are a bill, so a carriage that brings little costs more than it brings, and a train that burned
  // up the turn before is billed for nothing. A bill is one hit, so Block meets the whole of it. grown: 195; 12, 4 a carriage, 9, 14, 24
  auditor: {
    name: "The Auditor", role: "elite", hp: 158, data: { at: "aboard" },
    first: move("Open the Books", "reach", [word("board:third"), hit(15)]),
    cycle: [move("Carriage Charge", null, [word("bill", 3)], 1), move("Carry the One", "reach", [block(8), hit(18)], 2), move("Final Demand", null, [word("bill", 5)], 1)],
  },
  // grown: 190; 17, 14, 12
  turntable: {
    name: "The Turntable", role: "elite", hp: 180, data: { at: "ahead" },
    cycle: [move("Round Again", "club", [hit(21)], 1), move("Turn the Tables", "club", [word("turn"), hit(18)], 1), move("Slow Turn", "club", [drag(2), hit(15), block(10)])],
  },
  // ---- the boss ----
  // Its move is one word to the train (mechanics/train/foe-words/first.ts `town`): every turn it shells Daisy and the back
  // carriage, and with fewer than two of its models standing it builds the next out of its own health. As it moves it mends
  // each one standing, out of its own health too, so a hit on a model is a hit on the Town, and only a model felled stops
  // hitting. Mended for nothing, a train that can't fell one in a turn got nowhere for ever.
  // A model's health goes by how many were built before it, never by the turn, and so does how hard it hits (`harder`). The
  // Town has no Strength of its own, as its one word says the number it shells for.
  // At half its health it throws its front house over the train, 50 of its own health (foes.ts `throwsAtHalf`). It is what a
  // train that fells the Town in three turns has to do with it. In 22 of 107 fights won here (players) the Town went from
  // over half to nothing in one turn, so the house comes though the Town falls to the same hit. It left the fight's cost
  // where it was: 19 health for 19 and 6.7 turns for 6.5, on 46 runs kept as they reached it (2026-12-24).
  // At 560, shelling for 13, it cost the trains that reached it 21 health on Hard over 7 turns, and one in eight nothing; at
  // 460, shelling for 15 only where it built nothing, 14, and one in three nothing (players, 46 runs kept as they reached
  // it, 2026-12-23).
  // grown: 285, shells of 11, and models of 28 and 7 more each that cost it nothing, 2 harder each. small: 300, shells of 8,
  // models of 23 and 10 more each, none harder
  company_town: {
    name: "The Company Town", role: "boss", hp: 560, data: { at: "alongside", role: "town", town: { model: "town_model", hp: 40, step: 5, shell: 13, harder: 3 }, mends: true, throws: { foe: "company_house", hp: 50 } },
    cycle: [move("Production Line", null, [word("town", 13)])],
  },
  // Its health is the Town's to set as it builds it. The Town's factory carriage, a Model T, with a cow pun; the story's
  // Town still calls each a model. It is `inWay`: a carriage's single hits land on it before the Town. It grows while it
  // stands. grown: 28; 6, 7. small: 23; 8, 8
  town_model: {
    name: "Model T-Bone", role: "regular", hp: 40, data: { at: "ahead", role: "model", inWay: true },
    cycle: [move("Stamp", "club", [hit(11)], 2), move("Crush the Back Carriage", "club", [onCar(11, "car:rear")], 2)],
  },
  // The Town's front house, thrown over the train and down on the line ahead. It does nothing but stand there: as the turn
  // ends the train runs into what is left of it. Its health is the Town's to set as it throws it.
  company_house: {
    name: "Company House", role: "regular", hp: 50, data: { at: "ahead", role: "house", inWay: true },
    cycle: [move("House Call", null, [word("crash")])],
  },
  // A furnace on wheels, a boss of its own. It has 1 Strength for each Cinder in the discard pile beside what it gains by its
  // moves, and drops some in itself, first of all on turn 1: so a train that never pulls a Highball has to do with it too,
  // and one that fells it on turn 3. Left alone, the Cinders it drops itself make it burst on turn 5.
  // 2026-12-24, asked harder: it hits half as hard again as it did and gains 2 by each move, for a train that Highballs has
  // its burst in place of every third move or so. More Cinders of its own only had it burst sooner and cost less.
  bessemer: {
    name: "Old Bessemer", role: "boss", hp: 500, data: { at: "alongside", bursts: { at: 8, step: 4, per: 10 } }, stands: { tall: 1.5, on: "rails" },
    cycle: [move("Pig Iron", "club", [hit(18), word("ash", 4)], 2), move("Strike While It's Hot", "flame", [hit(9, 2)], 2), move("When It Rains, It Pours", "flame", [hit(24)], 2)],
  },
  // A foundry on wheels, a boss of its own. On its first turn, and every second after, it hits and casts an iron copy of each
  // carriage that has none; on the turns between, the copies hit with half of what their carriages have dealt that turn
  // (mechanics/train/foe-words/copies.ts). So a train of any kind has to do with it by turn 2.
  copy_works: {
    name: "The Copy Works", role: "boss", hp: 420, data: { at: "alongside" }, stands: { tall: 1.3, on: "rails", under: true },
    cycle: [move("Casting Call", "club", [hit(20), word("cast")], 1), move("Same to You", null, [word("copies", 14)], 1)],
  },
} as const satisfies FoeRows;
