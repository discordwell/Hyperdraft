// The foes of Act 3, Over the Moon, at Hard's numbers (rows.ts). A row's comment ends with the numbers the design drew for
// it (`grown:`) and, for a foe the build of 41 kinds of card had, that build's (`small:`): its health, then its hits in the
// order of its moves. Health is a quarter to a half over the design's, for a train that was drafted to the end of a run
// (players/whole.ts) went through the design's in three turns. The hits are about its own: a foe that lives six turns gains
// Strength in most of them, and what it gains counts in every hit and for every foe in the room. What each fight asks of
// a train is in the line over it (fights/act3.ts).

import type { FoeRows } from "./rows.ts";
import { block, drag, everyFoe, hit, move, onCar, word } from "./rows.ts";

export const ACT3_FOES = {
  // ---- the openings ----
  // Each hunts one paint, and the first carriage of it from the front is the one it shoots; where the train has none of it
  // the shot is Daisy's. grown: 64; 9, 11. small: 54; 7, 7
  outrider: {
    name: "Blue Outrider", role: "regular", hp: 80, data: { at: "alongside" },
    cycle: [move("Ride Down", "gun", [hit(6)], 1), move("Out of the Blue", "gun", [onCar(12, "car:blue")], 1)],
  },
  // It shoots first, so on turn 1 one of the three goes for a carriage and two for her. grown: 64; 11, 9
  outrider_white: {
    name: "White Outrider", role: "regular", hp: 80, data: { at: "alongside" }, drawnAs: "outrider",
    cycle: [move("Whitewash", "gun", [onCar(12, "car:white")], 1), move("Ride Down", "gun", [hit(6)], 1)],
  },
  // grown: 64; 9, 11
  outrider_yellow: {
    name: "Yellow Outrider", role: "regular", hp: 80, data: { at: "alongside" }, drawnAs: "outrider",
    cycle: [move("Ride Down", "gun", [hit(6)], 1), move("Yellow Streak", "gun", [onCar(12, "car:yellow")], 1)],
  },
  // grown: 235; 13, 24, 16. small: 140; 7, 10
  tie_burner: {
    name: "Tie Burner", role: "regular", hp: 300, data: { at: "ahead" },
    cycle: [move("Torch the Ties", "flame", [word("light:front"), drag(1), hit(13)], 1), move("Fire Brand", "flame", [hit(22)], 1), move("Hot Foot", "flame", [word("light:front"), hit(16)], 1)],
  },
  // ---- the plain fights ----
  // The two move together, and each hits like a small foe while both stand. `mad` is more than twice what the other hits for,
  // or felling one first would always be best and nothing would be asked. grown: 122, mad 4; 16, 14. small: 80; 8, 8
  coyote: {
    name: "Coyote", role: "regular", hp: 145, data: { at: "aboard", mad: 22 }, apart: 0,
    first: move("Leap Aboard", null, [word("board:rear")], 1),
    cycle: [move("Gnaw the Coupling", "bite", [onCar(10, "car:mine")], 1), move("Prime Cut", "bite", [word("board:hardest"), hit(10)], 1)],
  },
  // grown: 82; 3 for each hound, 3 for each hound, 9
  hound: {
    name: "Hound", role: "regular", hp: 90, data: { at: "alongside" },
    cycle: [move("Give Tongue", null, [word("pack", 3)], 1), move("Run with the Pack", null, [word("pack", 2)]), move("Go for the Hocks", "bite", [hit(9)], 2)],
  },
  // grown: 98; 11, 13
  night_rider: {
    name: "Night Rider", role: "regular", hp: 125, data: { at: "ahead" },
    cycle: [move("Warming Pan", "club", [hit(12)], 1), move("Lights Out", "club", [hit(15)], 1)],
  },
  // Nobody need fell it: it is cows. grown: 70
  night_herd: {
    name: "The Night Herd", role: "regular", hp: 46, data: { at: "ahead", role: "herd", herd: { stampede: 15, spared: 2 } },
    cycle: [move("Stand in the Road", null, [drag(1)]), move("Chew It Over", null, [block(6)]), move("Look Up", null, [block(3)])],
  },
  // grown: 66; 8, 5 twice, 11
  vulture: {
    name: "Vulture", role: "regular", hp: 105, data: { at: "alongside", air: true },
    cycle: [move("Starter", "bite", [hit(6)], 1), move("Knife and Fork", "knife", [hit(5, 2)]), move("Main Course", "bite", [hit(8)], 2)],
  },
  // grown: 115; 12, 14
  mail_engine: {
    name: "Mail Engine", role: "regular", hp: 140, data: { at: "alongside" },
    cycle: [move("First Class", "club", [hit(11)], 1), move("Special Delivery", "club", [hit(12)], 1)],
  },
  // grown: 74; 4 three times, 5 twice
  gun_car: {
    name: "Gun Van", role: "regular", hp: 90, data: { at: "alongside" },
    cycle: [move("Express Post", "gun", [hit(4, 3)]), move("Handle with Care", "gun", [hit(5, 2), block(6)])],
  },
  // What it posts is worth most to the Gun Van's many hits. grown: 64; 9, and +1 for all
  mail_van: {
    name: "Mail Van", role: "regular", hp: 82, data: { at: "alongside" },
    cycle: [move("Postage Paid", null, [everyFoe(1), block(6)]), move("Dead Letter", "club", [onCar(10, "car:third")])],
  },
  // ---- the hard fights ----
  // In the smoke: what they mean to do is hidden until something hits them. The third move goes for the middle carriage, which
  // no other foe of the act does. grown: 370; 26, 20, 34. small: 250; 16, 11, 19
  drover: {
    name: "The Drovers", role: "elite", hp: 540, data: { at: "alongside", smoke: true },
    cycle: [move("Stampede", "club", [hit(28)], 1), move("Turn the Herd", "club", [drag(1), hit(20)], 1), move("Cut One Out", "reach", [onCar(34, "car:middle")], 2)],
  },
  // grown: 185; 18, 15, 25
  trestle_foreman: {
    name: "The Foreman", role: "elite", hp: 300, data: { at: "ahead" },
    cycle: [move("Charge the Sawhorse", "club", [hit(19)], 1), move("Measure Twice", "club", [drag(1), hit(14)], 1), move("Cut Once", "knife", [hit(25)], 1)],
  },
  // The two move together, so a Highball every other turn is enough to keep the back carriage. grown: 80; 9
  sawyer: {
    name: "Sawyer", role: "regular", hp: 110, data: { at: "ahead" }, apart: 0,
    cycle: [move("Timber", null, [word("cut")]), move("Tail Slap", "club", [hit(9)])],
  },
  // grown: 225; 18, 14, 24
  hangmans_widow: {
    name: "The Hangman's Widow", role: "elite", hp: 350, data: { at: "alongside" },
    cycle: [move("In Full Mourning", "club", [hit(17)], 1), move("Dab a Dry Eye", "club", [block(12), hit(14)], 1), move("Till Death", "club", [hit(24)])],
  },
  // grown: 60; 9
  her_hook: {
    name: "Her Hook", role: "regular", hp: 80, data: { at: "alongside", keeps: "hangmans_widow" },
    cycle: [move("Chain One", null, [word("hook")]), move("Slip Stitch", "hook", [hit(8)])],
  },
  // ---- the boss ----
  // On his horse. grown: 230; 24, 18, 20, 15 twice. small: 300 for the whole of him; 15, 10, 12, 10 twice
  devil: {
    name: "The Devil Himself", role: "boss", hp: 390, data: { at: "alongside", role: "devil", then: { foe: "devil_aboard", hp: 370, strength: 6 } },
    cycle: [
      move("Ride", "reach", [hit(30)], 1),
      move("Hand on the Brake", "reach", [drag(1), hit(22)], 2),
      move("Reach", "reach", [word("pull"), hit(25)], 2),
      move("Sixty Miles an Hour", "reach", [hit(17, 2)], 1),
    ],
  },
  // On the train, walking up it: every carriage between him and the cab is a move more before he has the brake, which is
  // the fight. Its health is the first half's to say (`then`). grown: 210; 22, 14 twice, and 40 for the brake
  devil_aboard: {
    name: "The Devil, Aboard", role: "boss", hp: 370, data: { at: "aboard", clings: true },
    cycle: [move("Mind the Step", "club", [word("kick", 40), hit(24)], 2), move("Tickets, Please", "reach", [word("kick", 40), hit(15, 2)], 2)],
  },
} as const satisfies FoeRows;
