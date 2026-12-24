// The Volume: loud turns, spread on the room (synthesis 5.5): P-volume's cards (A3 r1, 2026-12-17; the run's
// results/A3/r1/p1/author-5-p-volume.md). Each card at the shape content/pool/skeleton.ts names, its numbers the
// synthesis's (results/A3/r1/p0/synthesis.md 5.5, as its fixer amended them: F2's floors on Speaker Stack and Ringing
// Ears), every one a draft number set high for tuning to come down from. The new words are ops/volume.ts's (Shake It Off's
// `mosh`, Stage Dive's `aimByNoise`, Speaker Stack's `stack`, Turn It Up's `loudUp`, Mic Drop's `calmAfter`); Ringing
// Ears' `creepLoose` and `creepLooseByNoise` are the Dread's (ops/dread.ts), so that card plays once P-dread builds them.

import type { Kind } from "../kind.ts";
import { c, face, up } from "../kind.ts";

export const VOLUME_KINDS = {
  // B2 (synthesis 3): a big card itself, so the turn it goes down is not a dead place, and a draw for its floor (draft-1
  // 146). 2026-12-24: its better face lands every Loud of 2 or more again. Copies stack: `amp` is P-rules' (rules.ts).
  make_noise: { name: "Make Some Noise!", group: "volume", route: "volume", role: "multiplier", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(3, c("amp"), c("draw", 1)), upgraded: face(3, c("amp", 2), c("draw", 1)) },
  // 2026-12-24: it and Stage Dive count every Loud of the turn, where they counted cards of Loud 3 or more
  // (a player played Stage Dive a whole run for its bare 4). Read in 268 recorded fights on Hard: 3.5 to 4.3 Loud at the
  // moment each was played, where 3.0 to 4.3 had counted, so a Loud gives one less than it did (Stage Dive+ two less).
  // T5 r7 (LN354): quiet, so its Fright reaches only what is loose. At Loud 2 it panicked a cage the big cards had
  // filled, and the reading's players held it in hand on 35 of the 71 turns the big noise stood: a reader the cage could
  // not afford to play. A3 r1 (synthesis 9.6, draft-1 142): it stays in hand at the turn's end (core `pocket`), so it is
  // held for the loud turn.
  air_horn: { name: "Echo", group: "volume", route: "volume", role: "reader", aimed: false, pocket: true, rarity: "uncommon", base: face(0, c("scareLoose", 3), c("scareByNoise", 3)), upgraded: face(0, c("scareLoose", 3), c("scareByNoise", 4)) },
  // 2026-12-24: played before the loud cards, where it was one more reader played after them: this turn their noise pays the
  // cage's bill in place of raising it.
  wall_of_sound: { name: "Wall of Sound", group: "volume", route: "volume", role: "converter", aimed: false, rarity: "common", base: face(0, c("wall", 1)), upgraded: face(0, c("wall", 2)) },
  // 2026-12-24: a card he holds and does not play, so the others are quiet, and one turn of his choosing gets all their noise.
  // As asked, 2026-12-24: its better face saves what the plain one saves, and the cage does not hear it when it comes out. At 2 more
  // for each card, a deck of twelve with Echo and Encore frightened one thing by 535 in a turn, and by 60 without it.
  hold_it_in: { name: "Hold It In", group: "volume", route: "volume", role: "maker", aimed: false, pocket: true, rarity: "uncommon", base: face(0, c("saves", 0)), upgraded: face(0, c("saves", 1)) },
  // B3, TT-0.1 (synthesis 3, 10): copies on one thing stack, and with Make Some Noise! they add and never multiply. `louder`
  // is P-rules' (rules.ts). 2026-12-24: aimed. The rest of the turn's noise lands on that one thing alone, so the room or the
  // big one is his to choose, and the cage keeps still where it is loose.
  louder: { name: "Louder!", group: "volume", route: "volume", role: "multiplier", aimed: true, rarity: "uncommon", base: face(1, c("louder", 2)), upgraded: face(1, c("louder", 3)) },
  // 2026-12-22 (the cards round): its better face is as loud as the highest Loud printed on a card before it, so it cannot chain.
  // Its count is read before its draw: a face says no number past a draw it cannot know (core text/hand.ts `playParts`).
  encore: { name: "Encore", group: "volume", route: "volume", role: "maker", aimed: false, rarity: "common", base: face(3, c("draw", 1)), upgraded: face(3, c("loudAsTop", 1), c("draw", 1)) },
  // The route's converter (draft-1 144; it takes draft-2's Feedback and the codex draft's Two at a Time): the panic a
  // loud turn put on the cage, its own cost, becomes Fright on what is loose, and the cage is calmed.
  // Its upgrade is that Fright's rate.
  mosh_pit: { name: "Shake It Off", group: "volume", route: "volume", role: "converter", aimed: false, rarity: "uncommon", base: face(0, c("scareLoose", 4), c("mosh", 100)), upgraded: face(0, c("scareLoose", 4), c("mosh", 150)) },
  // As asked, 2026-12-24, in these words: for one turn the cage is to be too full. Its own noise is small, so that it adds to
  // the push and does not run the last one in. It is used up, so that bursting is no safe way to wait.
  stampede: { name: "Stampede", group: "volume", route: "volume", role: "converter", aimed: false, usedUp: true, rarity: "uncommon", base: face(2, c("stampede", 100)), upgraded: face(2, c("stampede", 200)) },
  // The route's aimed reader (draft-2 340), for a boss: its floor is a scare, and the turn's Loud lands on one thing.
  // 2026-12-22: common, so the Volume starts on more than rares; and never past its thing's nerve, so the biggest noise ends
  // in a clean break.
  stage_dive: { name: "Stage Dive", group: "volume", route: "volume", role: "reader", aimed: true, rarity: "common", base: face(0, c("scare", 4), c("aimByNoise", 3), c("stopAtNerve")), upgraded: face(0, c("scare", 4), c("aimByNoise", 4), c("stopAtNerve")) },
  // The bridge into the Dread (draft-2 342): a share of the turn's Loud, more at its better face, as Creeped Out on what is
  // loose (TT: the rule computes exactly the share it says), with a floor in its own coin (the fixer's F2).
  ringing_ears: { name: "Ringing Ears", group: "volume", route: "volume", role: "reader", aimed: false, rarity: "uncommon", base: face(0, c("creepLoose", 1), c("creepLooseByNoise", 33)), upgraded: face(0, c("creepLoose", 2), c("creepLooseByNoise", 50)) },
  // The route's bars (draft-1 147; it takes draft-2's Speaker Tower): every big card puts up bars of its Loud for the rest
  // of the fight, a reader with a floor of bars (the fixer's F2); copies add their share (the fixer's F4). Its rule leads
  // its face, as every power's does (words.ts): led by its floor it opened "Put up 4 bars." as Put Up Bars and Steel Bars
  // do, which stay where it is used up (page.look-alike), so its words come in the other order to the skeleton's.
  // 2026-12-22: rare to uncommon, so the Volume starts on more than rares.
  speaker_stack: { name: "Speaker Stack", group: "volume", route: "volume", role: "reader", aimed: false, usedUp: true, power: true, rarity: "uncommon", base: face(2, c("stack", 100), c("bars", 4)), upgraded: face(2, c("stack", 150), c("bars", 4)) },
  // Every card after it this turn is louder (draft-1 148): quiet cards cross the big line and feed the readers and Party
  // Popper, where Louder! counts again what lands and makes no card big (synthesis 1.2).
  eleven: { name: "Turn It Up", group: "volume", route: "volume", role: "maker", aimed: false, rarity: "rare", base: face(3, c("loudUp", 3)), upgraded: face(3, c("loudUp", 4)) },
  // A big maker whose noise lands on everything, the cage too (promise 2), and then the cage is calmed (synthesis 9.9;
  // draft-2 344, re-made so promise 2 stands).
  // 2026-12-21 (LN743): the panic it takes off, its own noise's with it, draws cards, so the turn's biggest noise finds the
  // cards that read it. Its upgrade was two Loud more; now it is the rate too (LN740): a card for every 6 is still under a bar a point (value.ts: a card is 5 bars).
  mic_drop: { name: "Mic Drop", group: "volume", route: "volume", role: "maker", aimed: false, rarity: "rare", base: face(6, c("calmAfter"), c("drawByCalm", 8)), upgraded: face(8, c("calmAfter"), c("drawByCalm", 6)) },
} as const satisfies Record<string, Kind>;
