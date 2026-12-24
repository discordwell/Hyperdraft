// The Crowd: the whole room in one door, Special Guest counting more heads (synthesis 5.7; LN256): P-crowd's cards (A3
// r1, 2026-12-17; the run's results/A3/r1/p1/contract.md). Each card is written at the shape content/pool/skeleton.ts
// gives it (group, route, role, rarity, kind, each face's operations in order) with the synthesis's numbers
// (results/A3/r1/p0/synthesis.md 5.7, as its fixer amended them: F1 Special Guest's number, F2 the readers' floors).
// Every number is a draft number, set high so tuning comes down from strong. cards.ts joins these kinds into the pack's,
// the probe's in its order, then the pool's.
//
// The route: heads in the cage, and the run-in chain. Its makers bring the room to its nerve with no panic (Bump in
// the Night), run it in together (Everybody Back In's chain, Domino Effect, Conga Line) and make a thing count more heads
// (Plus One's Special Guest). Its readers pay by the head (Head Count, Lean In Hard, Group Photo, Packed House) and pay the
// crowd's own bill (Squeeze In, Help Me Out, Peer Pressure). The words of the pool's crowd words are ops/crowd.ts's.

import type { Kind } from "../kind.ts";
import { again, c, face } from "../kind.ts";

const crowd = { group: "crowd", route: "crowd" } as const;

export const CROWD_KINDS = {
  // The whole room, brought in clean: its Fright stops at each thing's nerve, so nothing it runs in needs a calm. 2026-12-22;
  // before, it frightened past the nerve and calmed the cage after.
  bump: { name: "Bump in the Night", ...crowd, role: "maker", aimed: false, rarity: "common", base: face(0, c("scareLoose", 5), c("stopAtNerve")), upgraded: face(0, c("scareLoose", 8), c("stopAtNerve")) },
  // Special Guest's maker: one more head and never two, for prize money is the square of the heads (2026-12-22). Better, it
  // reads the guests he has made.
  plus_one: { name: "Plus One", ...crowd, role: "maker", aimed: true, rarity: "common", base: face(1, c("scare", 5), c("guest", 1)), upgraded: face(1, c("guest", 1), c("scare", 5), c("scareByGuests", 4)) },
  // As asked, 2026-12-24, in these words: what is still loose holds the door against what is not.
  tug_of_war: { name: "Tug of War", ...crowd, role: "reader", aimed: false, rarity: "common", base: face(0, c("tug", 100)), upgraded: face(0, c("tug", 200)) },
  // Block by the head: read first for paying twice (LN141), since the heads it reads still pay at the door.
  lean_in_hard: { name: "Lean In Hard", ...crowd, role: "reader", aimed: false, rarity: "common", base: face(0, c("bars", 6), c("blockByHeads", 2)), upgraded: face(0, c("bars", 6), c("blockByHeads", 4)) },
  head_count: { name: "Head Count", ...crowd, role: "reader", aimed: false, rarity: "uncommon", base: face(0, c("draw", 1), c("drawByHeads", 1)), upgraded: face(0, c("draw", 1), c("drawByHeads", 2)) },
  // Used up, once a fight (the fixer's F1, a cap kept): returning, it would pay the cage's whole bill every cycle; better,
  // it does so twice. Its reader leads and its floor follows, so it does not open "Put up # bars." as Put Up Bars does,
  // which stays (page.look-alike; the contract's skeleton, A3 r1 p1).
  squeeze_in: { name: "Squeeze In", ...crowd, role: "reader", aimed: false, usedUp: true, rarity: "uncommon", base: face(0, c("barsByPush", 100), c("bars", 3)), upgraded: again(face(0, c("barsByPush", 100), c("bars", 3), c("usedUpOn", 2))) },
  mixed_company: { name: "Mixed Company", ...crowd, role: "reader", aimed: false, rarity: "uncommon", base: face(0, c("bars", 3), c("barsByClasses", 6)), upgraded: face(0, c("bars", 3), c("barsByClasses", 9)) },
  // As asked, 2026-12-24, in these words and under this name: a room of two or of one gets the company a bet and a card that counts ask
  // for. What it costs is no number: they push, and one left loose hits. Its id is the first idea's, two things at a light.
  leave_the_light_on: { name: "FREE PIZZA!", ...crowd, role: "maker", aimed: false, usedUp: true, rarity: "uncommon", base: face(0, c("letIn", 2)), upgraded: face(0, c("letIn", 2), c("letInByHeads", 1)) },
  // A3 r2 (judge-bold B21, judge-sameness 1.2): the heads in the cage onto one thing. On the room by the push in the
  // cage it was Shake It Off's act, and at a lone big thing (the Eyes, the boss) the Crowd had no reader of its own count to
  // land there: the round-1 fixer's cause of its clearing no act. Aimed, it lands every head on the thing it is aimed at.
  peer_pressure: { name: "Peer Pressure", ...crowd, role: "reader", aimed: true, rarity: "uncommon", base: face(0, c("scare", 2), c("scareByHeads", 3)), upgraded: face(0, c("scare", 2), c("scareByHeads", 5)) },
  // As asked, 2026-12-24, in these words: one door for everybody he has caught, for all their push at once. It gave Hype by
  // the head until then. Quiet, for its noise would land on those who have just come back.
  group_photo: { name: "Group Photo", ...crowd, role: "reader", aimed: false, usedUp: true, rarity: "uncommon", base: face(0, c("stepBack")), upgraded: face(0, c("stepBackHalf")) },
  // A maker by class: a room of one class runs in together.
  bring_friend: { name: "Bring a Friend", ...crowd, role: "maker", aimed: true, rarity: "uncommon", base: face(1, c("scare", 5), c("scareClass", 5)), upgraded: face(1, c("scare", 5), c("scareClass", 9)) },
  // The chain on the board: its target's Fright lands on the loose thing to its right too; better, on both sides.
  domino: { name: "Domino Effect", ...crowd, role: "reader", aimed: true, rarity: "uncommon", base: face(1, c("scare", 5), c("passOn")), upgraded: face(1, c("scare", 5), c("passBoth")) },
  // The chain: each runner frightens the rest a third of its nerve (B12), half at the better face. The rule is the
  // probe's `echo` (P-rules' in rules.ts); copies add their share (the fixer's F4). 2026-12-22: rare to uncommon, so the
  // Crowd starts on more than rares.
  pile_in: { name: "Everybody Back In", ...crowd, role: "maker", aimed: false, usedUp: true, power: true, rarity: "uncommon", base: face(1, c("echo", 33)), upgraded: face(1, c("echo", 50)) },
  // 2026-12-22 (the cards round): one joins, then the next, a line. It ran half the room in at once, used up, as The Dinner
  // Gong does.
  conga_line: { name: "Conga Line", ...crowd, role: "maker", aimed: false, rarity: "rare", base: face(3, c("scareRun", 5)), upgraded: face(3, c("scareRunUp", 5)) },
  // The crowd's door: bars by the head, then the door shuts now if they hold.
  packed_house: { name: "Packed House", ...crowd, role: "reader", aimed: false, rarity: "rare", base: face(3, c("bars", 4), c("barsByHeads", 4), c("shutNow")), upgraded: face(3, c("bars", 4), c("barsByHeads", 6), c("shutNow")) },
  // As asked, 2026-12-24, in these words: once the hardest pusher is in there, every further thing is free.
  traffic_jam: { name: "Traffic Jam", ...crowd, role: "converter", aimed: false, rarity: "rare", base: face(0, c("jam")), upgraded: face(0, c("jamLeast")) },
  // The crowd pays its own bill: each runner puts up a share of its push as bars; copies add their share (F4). The
  // power's rule leads its face and its floor follows (page.look-alike, as Squeeze In).
  help_me_out: { name: "Help Me Out", ...crowd, role: "reader", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(2, c("barsOnRun", 50), c("bars", 4)), upgraded: face(2, c("barsOnRun", 75), c("bars", 4)) },
} as const satisfies Record<string, Kind>;
