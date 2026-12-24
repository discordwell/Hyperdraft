// The pool as typed skeletons (A3 r1's contract, 2026-12-17; the run's results/A3/r1/p1/contract.md): a typed entry
// for every card, trophy, status and mark of the pool A3's synthesis decided (results/A3/r1/p0/synthesis.md, as its
// fixer amended it, results/A3/r1/p0/fixer.md), the starter, each route's spike, and the split into parts that share no
// file. The authors write against it: a card's part writes it in its pool file (mechanics/cage/pool/<file>.ts) at the
// shape named here (its group, route, role, rarity, kind, and each face's operations in order, its trailing Loud and an
// aimed card's leading `aimed` aside), with its numbers from the synthesis (`draft` repeats them, every one a draft
// number). test/pool/contract.test.ts and each part's test/pool/<part>.test.ts hold the pack to it.
//
// 2026-12-22 (LN731 to LN735): the better faces follow the cards round's rule, held by test/pool/better-faces.test.ts: a
// better face is as loud as its plain one, keeps it whole, and changes what multiplies.
//
// The contract's file: no part writes it. A part that finds a shape here wrong (a word in another order, a card in
// another group) says so in its report with why, and the integrator changes it here.
//
// As asked, 2026-12-24: a name and its picture point at what the thing does, for somebody who knows nothing of the
// trade it comes from.
//
// Keys are the cards' and trophies' roles or names, never the game's title or hook (LN12): Everybody Back In is
// `pile_in`. The pack's keys carry its prefix (`beast_`), its namespace since T4.

import type { CardGroup, CageCardEv, DareCardEv, Route, RouteRole, ScalesCount, TrophyKey } from "../../mechanics/types.ts";
import type { Part } from "../../mechanics/cage/ops/family.ts";

/** A word on a kind's face: a cage word (not `aimed`, which an aimed card leads with, nor `loud`, its last), core's `block`, `topdeck`, `scry` or a give-away, or one of the dare's bets. */
export type OpWord = Exclude<CageCardEv, "aimed" | "loud"> | "block" | "topdeck" | "scry" | "giveAway" | DareCardEv;

/** The pool file a card is written in (mechanics/cage/pool/<file>.ts). */
export type PoolFile = "starter" | "plain" | "marks" | "show" | "volume" | "dread" | "crowd" | "build" | "giveaway" | "dares" | "nan";

/**
 * A card of the pool. `group` is its archetype tag; `route` and `role` a route card's (types.ts `RouteRole`, the fixer's
 * F2); `aimed`, `usedUp` (core `exhaust`), `power` (its act lasts the fight; used up too), `pocket` (it stays in hand),
 * `kept` (the Shop never takes its last copy) its kind; `base` and `better` its faces' operations in order; `reads` the count
 * its `scales` names (LN14), if any; `probe` whether the probe pack holds it already (then its part rewrites it to this
 * shape); `draft` the synthesis's faces with their numbers and Loud ("q" is quiet). `fenceOnly`: only the Shop's own shelf
 * sells it (core `fenceOnly`; LN538, 2026-12-19), never a fight.
 */
export type CardSkel = {
  readonly name: string;
  readonly part: Part;
  readonly file: PoolFile;
  readonly group: CardGroup;
  readonly route?: Route;
  readonly role?: RouteRole;
  readonly rarity: "starter" | "common" | "uncommon" | "rare";
  readonly aimed: boolean;
  readonly usedUp: boolean;
  readonly power: boolean;
  readonly pocket: boolean;
  readonly kept: boolean;
  readonly fenceOnly?: true;
  readonly base: readonly OpWord[];
  readonly better: readonly OpWord[];
  readonly reads: ScalesCount | null;
  readonly probe: boolean;
  readonly draft: string;
};

/** A card that waits on an ask to the harness: no part writes it until the ask lands (bible/plan.ts `WAITING`). */
export type WaitingSkel = { readonly name: string; readonly part: Part; readonly ask: string; readonly rarity: "common" | "uncommon" | "rare"; readonly draft: string };

/** A trophy's rarity: the chassis's three, a boss's (offered after a boss), and the Shop's own (`fence`: sold, never dropped). */
export type TrophyRarity = "common" | "uncommon" | "rare" | "boss" | "fence";

/**
 * A trophy of the pool. `builder` builds its rule and its words from data (TT-0.3): the probe's thirteen of the cage
 * P-rules' (rules.ts, index.ts), the dare's P-dares'; one that acts on a family's own state that family's part (in its
 * ops file's `trophies`); the rest P-trophies' (mechanics/cage/trophies.ts). P-trophies writes every trophy's relic
 * (content/relics.ts: its name, rarity, core passives). `readAt` the synthesis's point; `opening` one of the storeroom's ten for the
 * run's first choice; `probe` whether the probe pack holds it; `does` the synthesis's words, draft
 * numbers.
 */
export type TrophySkel = {
  readonly name: string;
  readonly rarity: TrophyRarity;
  readonly builder: Part;
  readonly lean: string;
  readonly readAt: string;
  readonly opening: boolean;
  readonly probe: boolean;
  readonly does: string;
};

/** Every card of the decided pool, by key (A3 r1 synthesis 5.0 to 5.11, as its fixer amended them), less the three that wait on an ask (`WAITING_CARDS`). */
export const CARDS = {
  surprise: { name: "Surprise!", part: "P-rules", file: "starter", group: "starter", rarity: "starter", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare"], better: ["scare", "passOver"], reads: null, probe: true, draft: "base `scare 5`, better `scare 8, *passOver`, Loud 1/1" },
  put_up_bars: { name: "Put Up Bars", part: "P-rules", file: "starter", group: "starter", rarity: "starter", aimed: false, usedUp: false, power: false, pocket: false, kept: true, base: ["bars"], better: ["bars", "barsByClean"], reads: "things in the cage with no panic", probe: true, draft: "base `bars 6`, better `bars 6, *barsByClean 3`, Loud q (kept)" },
  duck: { name: "Duck", part: "P-rules", file: "starter", group: "starter", rarity: "starter", aimed: false, usedUp: false, power: false, pocket: false, kept: true, base: ["block", "calm"], better: ["calm", "block", "blockByCalm"], reads: "panic in the cage", probe: true, draft: "base `block 5, calm 50`, better `calm 50, block 5, *blockByCalm 2`, Loud q (kept; 2026-12-21, LN743: each thing keeps half its panic)" },
  hello: { name: "Hello, Everybody!", part: "P-rules", file: "starter", group: "starter", rarity: "starter", aimed: false, usedUp: false, power: false, pocket: false, kept: true, base: ["scareLoose"], better: ["scareLoose", "scareByLoose"], reads: "loose things", probe: true, draft: "base `scareLoose 2`, better `scareLoose 2, scareByLoose 1`, Loud 2/2 (kept; 2026-12-22)" },
  found_you: { name: "Found You!", part: "P-marks", file: "plain", group: "plain", rarity: "common", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "scareByTurns"], better: ["scare", "scareByTurns"], reads: "turns before this one", probe: true, draft: "base `scare 6, scareByTurns 4`, better `scare 6, scareByTurns 7`, Loud 2/2 (2026-12-22)" },
  jump_scare: { name: "Jump Scare", part: "P-marks", file: "plain", group: "plain", rarity: "common", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "scareLoose"], better: ["scare", "scareFirst", "scareLoose"], reads: null, probe: true, draft: "base `scare 10, scareLoose 2`, better `scare 10, scareFirst 8, scareLoose 2`, Loud 3/3 (2026-12-22)" },
  steel_bars: { name: "Steel Bars", part: "P-marks", file: "plain", group: "plain", rarity: "common", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["bars", "barsNext"], better: ["bars", "barsNext", "barsAfter"], reads: null, probe: true, draft: "base `bars 6, barsNext 6`, better `bars 6, barsNext 6, barsAfter 6`, Loud q (2026-12-22)" },
  take_cover: { name: "Take Cover", part: "P-marks", file: "plain", group: "plain", rarity: "common", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["block", "keepBlock"], better: ["block", "keepBlock"], reads: null, probe: true, draft: "base `block 7, keepBlock`, better `block 11, keepBlock`, Loud q (2026-12-22)" },
  read_rules: { name: "New Plan", part: "P-marks", file: "plain", group: "plain", rarity: "common", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["trade", "drawTraded"], better: ["trade", "drawTraded"], reads: null, probe: true, draft: "base `trade 2, drawTraded 1`, better `trade as many as he likes, drawTraded 1`, Loud q (2026-12-22)" },
  lights_out: { name: "Scream in the Dark", part: "P-marks", file: "plain", group: "plain", rarity: "common", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: [], better: ["softNoise"], reads: null, probe: true, draft: "base `(its noise)`, better `(its noise), *softNoise`, Loud 5/7" },
  lean_on_it: { name: "Lean on It", part: "P-marks", file: "plain", group: "plain", rarity: "common", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["blockByPlays", "barsByPlays"], better: ["blockByPlays", "barsByPlays", "quietTwice"], reads: "cards played this turn", probe: true, draft: "base `blockByPlays 1, barsByPlays 1`, better `blockByPlays 1, barsByPlays 1, quietTwice`, Loud q (2026-12-22)" },
  hold_still: { name: "Hold Still", part: "P-marks", file: "plain", group: "plain", rarity: "common", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["calm", "bars", "barsByCalm"], better: ["calm", "bars", "barsByCalm"], reads: "panic in the cage", probe: true, draft: "base `calm, bars 4, barsByCalm 50`, better `calm, bars 6, barsByCalm 75`, Loud q (2026-12-21, LN743: the pay)" },
  selfie: { name: "Selfie", part: "P-marks", file: "plain", group: "plain", rarity: "common", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "star"], better: ["star", "scare", "scareByStar"], reads: "Starstruck on it", probe: true, draft: "base `scare 4, star`, better `star, scare 4, scareByStar 4`, Loud q" },
  creepy_mask: { name: "Creepy Mask", part: "P-marks", file: "plain", group: "plain", rarity: "common", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "spook"], better: ["scare", "spook"], reads: null, probe: true, draft: "base `scare 4, spook`, better `scare 4, spook 2`, Loud 1/1" },
  cardboard_box: { name: "Cardboard Box", part: "P-marks", file: "plain", group: "plain", rarity: "common", aimed: false, usedUp: true, power: false, pocket: false, kept: false, base: ["leftAlone"], better: ["leftAlone", "bars"], reads: null, probe: false, draft: "base `leftAlone`, better `leftAlone, bars 5`, Loud q, used up (2026-12-24)" },
  over_shoulder: { name: "Over Your Shoulder", part: "P-marks", file: "plain", group: "plain", rarity: "common", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "aimAgain", "scare"], better: ["scare", "aimAgain", "scare", "aimAgain", "scare"], reads: null, probe: false, draft: "base `scare 4` twice, better three times, `*aimAgain` between, Loud 1/1" },
  previously_on: { name: "Extra! Extra!", part: "P-marks", file: "plain", group: "plain", rarity: "uncommon", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "scareByDrawn"], better: ["scare", "scareByDrawn"], reads: "cards drawn this turn", probe: true, draft: "base `scare 4, scareByDrawn 3`, better `scare 4, scareByDrawn 5`, Loud q (2026-12-22)" },
  sneak_peek: { name: "Sneak Peek", part: "P-marks", file: "plain", group: "plain", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["scry", "draw"], better: ["scry", "draw"], reads: null, probe: false, draft: "base `scry 3, draw 1`, better `scry 5, draw 1`, Loud q" },
  quiet_set: { name: "Quiet on Set!", part: "P-marks", file: "plain", group: "plain", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["calm", "hushNext", "draw"], better: ["calm", "hushNext", "draw"], reads: null, probe: false, draft: "base `calm, *hushNext 1, draw 1`, better `calm, *hushNext 2, draw 1`, Loud q (2026-12-22, the cards round)" },
  double_take: { name: "Double Take", part: "P-marks", file: "plain", group: "plain", rarity: "uncommon", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["doubleFright"], better: ["scare", "doubleFright"], reads: "its Fright", probe: true, draft: "base `doubleFright`, better `scare 3, doubleFright`, Loud 1/1" },
  never_seen: { name: "One More Thing", part: "P-marks", file: "plain", group: "plain", rarity: "uncommon", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "scareByStatuses"], better: ["scare", "scareByStatuses"], reads: "kinds of mark on it", probe: true, draft: "base `scare 3, scareByStatuses 6`, better `scare 3, scareByStatuses 9`, Loud 1/1" },
  night_shift: { name: "Night Shift", part: "P-marks", file: "plain", group: "plain", rarity: "rare", aimed: false, usedUp: true, power: true, pocket: false, kept: false, base: ["drawMore"], better: ["drawMore", "draw"], reads: null, probe: false, draft: "base `*drawMore 1`, better `*drawMore 1, draw 1`, Loud q" },
  peekaboo: { name: "Peekaboo", part: "P-marks", file: "marks", group: "marks", rarity: "uncommon", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "jitter", "aimAgain", "scare", "jitter", "aimAgain", "scare", "jitter"], better: ["scare", "jitter", "aimAgain", "scare", "jitter", "aimAgain", "scare", "jitter", "aimAgain", "scare", "jitter"], reads: null, probe: false, draft: "base `scare 1, *jitter 1` three times, better four, `*aimAgain` between, Loud q" },
  musical_chairs: { name: "Nowhere to Hide", part: "P-marks", file: "marks", group: "marks", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["jitterLoose", "draw"], better: ["jitterLoose", "draw"], reads: null, probe: false, draft: "base `*jitterLoose 3, draw 1`, better `*jitterLoose 5, draw 1`, Loud q (A3 r2: quiet and the draw, content.fire-census)" },
  short_circuit: { name: "Meet and Greet", part: "P-marks", file: "marks", group: "marks", rarity: "uncommon", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "scareByStar", "unstar"], better: ["scare", "scareByStars", "unstarLoose"], reads: "Starstruck on it", probe: false, draft: "base `scare 5, *scareByStar 6, *unstar`, better `scare 5, *scareByStars 6, *unstarLoose`, Loud 2/2" },
  free_samples: { name: "Free Samples", part: "P-marks", file: "marks", group: "marks", rarity: "common", aimed: false, usedUp: true, power: false, pocket: false, kept: false, base: ["starLoose"], better: ["starLoose", "blockByLoose"], reads: "loose things", probe: false, draft: "base `*starLoose`, better `*starLoose, *blockByLoose 3`, Loud q" },
  got_you: { name: "Got You Again", part: "P-marks", file: "marks", group: "marks", rarity: "common", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "scareByAims"], better: ["scare", "scareByAims"], reads: "aims at it this turn", probe: false, draft: "base `scare 4, *scareByAims 4`, better `scare 4, *scareByAims 6`, Loud 1/1" },
  there_there: { name: "There, There", part: "P-marks", file: "marks", group: "marks", rarity: "common", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["soothe"], better: ["sootheRoom"], reads: null, probe: false, draft: "base `*soothe`, better `*sootheRoom`, Loud q" },
  lose_count: { name: "Lose Count", part: "P-marks", file: "marks", group: "marks", rarity: "common", aimed: true, usedUp: true, power: false, pocket: false, kept: false, base: ["uncount", "scare"], better: ["uncount", "scare", "scareByLost"], reads: "points its hits lose", probe: false, draft: "base `*uncount, scare 4`, better `*uncount, scare 4, *scareByLost 3`, Loud q" },
  cut_to_black: { name: "Cliffhanger", part: "P-marks", file: "marks", group: "marks", rarity: "rare", aimed: false, usedUp: true, power: false, pocket: false, kept: false, base: ["edge"], better: ["edge"], reads: null, probe: false, draft: "base `*edge`, better `*edge 4`, Loud q" },
  slam: { name: "Slam the Door", part: "P-marks", file: "marks", group: "cage", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["shutNow", "scareLoose"], better: ["shutNow", "scareLoose", "scareByShut"], reads: "things in the cage", probe: true, draft: "base `shutNow, scareLoose 4`, better `shutNow, scareLoose 4, scareByShut 2`, Loud 3/3 (2026-12-22)" },
  last_one: { name: "Last One In", part: "P-marks", file: "marks", group: "cage", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["runNow"], better: ["runNow"], reads: null, probe: true, draft: "base `runNow`, better `runNow 2`, Loud q" },
  hundred_days: { name: "A Hundred Days", part: "P-marks", file: "marks", group: "cage", rarity: "rare", aimed: false, usedUp: true, power: false, pocket: false, kept: false, base: ["lockOne"], better: ["lockOne", "calm"], reads: null, probe: true, draft: "base `lockOne`, better `lockOne, calm`, Loud q" },
  tally_marks: { name: "Tally Marks", part: "P-marks", file: "marks", group: "cage", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["bars", "barsByCaught"], better: ["bars", "barsByCaughtAgain"], reads: "things shut in this run", probe: false, draft: "base `bars 6, barsByCaught 5`, better `bars 6, barsByCaughtAgain 5`, Loud q (2026-12-22)" },
  prize: { name: "Prize Nobody Asked For", part: "P-marks", file: "marks", group: "cage", rarity: "common", aimed: true, usedUp: true, power: false, pocket: false, kept: false, base: ["prize"], better: ["prizeBack"], reads: "what its move would have hit for", probe: true, draft: "base `prize`, better `*prizeBack`, Loud 1/1" },
  house: { name: "You Won a House!", part: "P-marks", file: "marks", group: "cage", rarity: "rare", aimed: false, usedUp: true, power: false, pocket: false, kept: false, base: ["prizeAll"], better: ["prizeAllBack"], reads: "what its move would have hit for", probe: true, draft: "base `prizeAll`, better `*prizeAllBack`, Loud 4/4" },
  final_round: { name: "Force It Shut", part: "P-marks", file: "marks", group: "cage", rarity: "rare", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["holdNow"], better: ["holdNow"], reads: null, probe: false, draft: "base `*holdNow 1`, better `*holdNow 2`, Loud 1/1 (2026-12-24)" },
  turn_it_up: { name: "Trending", part: "P-show", file: "show", group: "show", route: "show", role: "reader", rarity: "common", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["hype", "drawByHype"], better: ["hype", "drawByHype"], reads: "your Hype", probe: true, draft: "base `hype 3, drawByHype 4`, better `hype 3, drawByHype 3`, Loud 1/1 (2026-12-22, the cards round)" },
  hype_man: { name: "Hype Man", part: "P-show", file: "show", group: "show", route: "show", role: "maker", rarity: "common", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["hype", "hypeByLoose"], better: ["hype", "hypeByLoose"], reads: "loose things", probe: true, draft: "base `hype 2, *hypeByLoose 2`, better `hype 2, *hypeByLoose 3`, Loud 3/3 (2026-12-22, the cards round)" },
  wait_for_it: { name: "Wait For It", part: "P-show", file: "show", group: "show", route: "show", role: "maker", rarity: "common", aimed: false, usedUp: true, power: false, pocket: false, kept: false, base: ["hypeByLeft", "blockByLeft", "leftBack"], better: ["hypeByLeft", "blockByLeft", "leftBack"], reads: "cards left in your hand", probe: true, draft: "base `hypeByLeft 2, blockByLeft 3, leftBack`, better `hypeByLeft 3, blockByLeft 4, leftBack`, Loud q (2026-12-22)" },
  shout_out: { name: "Shout-Out", part: "P-show", file: "show", group: "show", route: "show", role: "maker", rarity: "common", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "hype", "hypeByMarks"], better: ["scare", "hype", "hypeByMarks"], reads: "kinds of mark on it", probe: false, draft: "base `scare 5, hype 1, *hypeByMarks 2`, better `scare 5, hype 1, *hypeByMarks 3`, Loud 1/1" },
  thumbnail: { name: "Thumbnail Face", part: "P-show", file: "show", group: "show", route: "show", role: "maker", rarity: "common", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "onCamera"], better: ["scare", "onCamera"], reads: null, probe: false, draft: "base `scare 6, *onCamera`, better `scare 6, *onCamera 2`, Loud 1/1 (2026-12-24)" },
  unboxing: { name: "Worth the Hype", part: "P-show", file: "show", group: "show", route: "show", role: "reader", rarity: "uncommon", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "scareByHype"], better: ["scare", "scareByHype"], reads: "your Hype", probe: true, draft: "base `scare 6, scareByHype 3`, better `scare 6, scareByHype 4`, Loud 1/1" },
  crowd_barrier: { name: "Crowd Barrier", part: "P-show", file: "show", group: "show", route: "show", role: "reader", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["bars", "barsByHype"], better: ["bars", "barsByHype"], reads: "your Hype", probe: true, draft: "base `bars 6, barsByHype 2`, better `bars 6, barsByHype 3`, Loud 1/1" },
  cool_down: { name: "Cool Down", part: "P-show", file: "show", group: "show", route: "show", role: "converter", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["block", "cooldown"], better: ["block", "cooldown"], reads: "your Hype", probe: true, draft: "base `block 5, cooldown 3`, better `block 5, cooldown 4`, Loud q" },
  reaction_shot: { name: "Reaction Shot", part: "P-show", file: "show", group: "show", route: "show", role: "converter", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["hype", "hypeByPanic"], better: ["hype", "hypeByPanic"], reads: "panic in the cage", probe: true, draft: "base `hype 4, hypeByPanic 100`, better `hype 4, hypeByPanic 150`, Loud q (2026-12-24)" },
  like_sub: { name: "Like and Subscribe", part: "P-show", file: "show", group: "show", route: "show", role: "maker", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["onCameraLoose"], better: ["onCameraLoose", "hypeByLoose"], reads: "loose things", probe: false, draft: "base `*onCameraLoose 1`, better `*onCameraLoose 1, *hypeByLoose 1`, Loud 2/2 (2026-12-24)" },
  going_live: { name: "Going Live", part: "P-show", file: "show", group: "show", route: "show", role: "reader", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: true, kept: false, base: ["hype", "hypeByNoise"], better: ["hype", "hypeByNoise", "draw"], reads: "this turn's Loud", probe: false, draft: "base `hype 1, *hypeByNoise 100`, better `hype 1, *hypeByNoise 100, draw 1`, Loud q, stays in hand (A3 r2, judge-bold B18)" },
  live_stream: { name: "Live Stream", part: "P-show", file: "show", group: "show", route: "show", role: "reader", rarity: "uncommon", aimed: false, usedUp: true, power: true, pocket: false, kept: false, base: ["stream", "hype"], better: ["hype", "hypeTurn", "stream"], reads: "loose things", probe: false, draft: "base `*stream 1, hype 2`, better `hype 2, *hypeTurn 1, *stream 1`, Loud 1/1 (LN734, 2026-12-22, the cards round; 2026-12-23, what it gives now first)" },
  go_viral: { name: "Go Viral", part: "P-show", file: "show", group: "show", route: "show", role: "multiplier", rarity: "rare", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["doubleHype"], better: ["hype", "doubleHype"], reads: "your Hype", probe: true, draft: "base `doubleHype`, better `hype 2, doubleHype`, Loud 4/4" },
  crowd_wild: { name: "The Crowd Goes Wild", part: "P-show", file: "show", group: "show", route: "show", role: "maker", rarity: "rare", aimed: false, usedUp: true, power: true, pocket: false, kept: false, base: ["wild", "hype"], better: ["wild", "hype"], reads: null, probe: true, draft: "base `wild 2, hype 2`, better `wild 3, hype 2`, Loud 1/1 (its power first, P-show: opening on Hype it read as the Hype cards that stay, B5.29-look-alike)" },
  big_reveal: { name: "The Big Reveal", part: "P-show", file: "show", group: "show", route: "show", role: "converter", rarity: "rare", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["scareLoose", "reveal"], better: ["scareLoose", "reveal"], reads: "your Hype", probe: true, draft: "base `scareLoose 4, reveal 3`, better `scareLoose 4, reveal 4`, Loud q" },
  megaphone: { name: "Star Power", part: "P-show", file: "show", group: "show", route: "show", role: "multiplier", rarity: "rare", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["megaphone", "draw"], better: ["megaphone", "draw"], reads: "your Hype", probe: true, draft: "base `megaphone, draw 1`, better `megaphone, draw 2`, Loud 1/1" },
  front_row: { name: "Bodyguards", part: "P-show", file: "show", group: "show", route: "show", role: "converter", rarity: "rare", aimed: false, usedUp: true, power: true, pocket: false, kept: false, base: ["hypeBlock"], better: ["hypeBlock"], reads: "Hype you gain", probe: false, draft: "base `*hypeBlock 0`, better `*hypeBlock 1`, Loud 2/2 (2026-12-22, the cards round)" },
  superfan: { name: "Superfan", part: "P-show", file: "show", group: "show", route: "show", role: "reader", rarity: "rare", aimed: false, usedUp: true, power: true, pocket: false, kept: false, base: ["hypeLoud", "hype"], better: ["hypeMore", "hypeLoud", "hype"], reads: "Hype a card gives", probe: false, draft: "base `*hypeLoud 1, hype 2`, better `*hypeMore 1, *hypeLoud 1, hype 2`, Loud 2/2 (2026-12-22, the cards round)" },
  premiere: { name: "Premiere Night", part: "P-show", file: "show", group: "show", route: "show", role: "converter", rarity: "rare", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["premiere"], better: ["premiere"], reads: "your Hype", probe: false, draft: "base `*premiere 6`, better `*premiere 8`, Loud 3/3 (fixer F1: not used up)" },
  encore: { name: "Encore", part: "P-volume", file: "volume", group: "volume", route: "volume", role: "maker", rarity: "common", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["draw"], better: ["loudAsTop", "draw"], reads: "the loudest card this turn", probe: true, draft: "base `draw 1`, better `*loudAsTop, draw 1`, Loud 3/3 (2026-12-22, the cards round)" },
  air_horn: { name: "Echo", part: "P-volume", file: "volume", group: "volume", route: "volume", role: "reader", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: true, kept: false, base: ["scareLoose", "scareByNoise"], better: ["scareLoose", "scareByNoise"], reads: "this turn's Loud", probe: true, draft: "base `scareLoose 3, scareByNoise 3`, better `scareLoose 3, scareByNoise 4`, Loud q" },
  wall_of_sound: { name: "Wall of Sound", part: "P-volume", file: "volume", group: "volume", route: "volume", role: "converter", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["wall"], better: ["wall"], reads: "this turn's Loud", probe: true, draft: "base `wall 1`, better `wall 2`, Loud q (2026-12-24)" },
  louder: { name: "Louder!", part: "P-volume", file: "volume", group: "volume", route: "volume", role: "multiplier", rarity: "uncommon", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["louder"], better: ["louder"], reads: null, probe: true, draft: "base `louder 2`, better `louder 3`, Loud 1/1 (2026-12-24)" },
  mosh_pit: { name: "Shake It Off", part: "P-volume", file: "volume", group: "volume", route: "volume", role: "converter", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["scareLoose", "mosh"], better: ["scareLoose", "mosh"], reads: "panic in the cage", probe: false, draft: "base `scareLoose 4, *mosh 100`, better `scareLoose 4, *mosh 150`, Loud q (2026-12-24)" },
  stage_dive: { name: "Stage Dive", part: "P-volume", file: "volume", group: "volume", route: "volume", role: "reader", rarity: "common", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "aimByNoise", "stopAtNerve"], better: ["scare", "aimByNoise", "stopAtNerve"], reads: "this turn's Loud", probe: false, draft: "base `scare 4, *aimByNoise 3, *stopAtNerve`, better `scare 4, *aimByNoise 4, *stopAtNerve`, Loud q" },
  ringing_ears: { name: "Ringing Ears", part: "P-volume", file: "volume", group: "volume", route: "volume", role: "reader", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["creepLoose", "creepLooseByNoise"], better: ["creepLoose", "creepLooseByNoise"], reads: "this turn's Loud", probe: false, draft: "base `*creepLoose 1, *creepLooseByNoise 33`, better `*creepLoose 2, *creepLooseByNoise 50`, Loud q (fixer F2: a floor)" },
  make_noise: { name: "Make Some Noise!", part: "P-volume", file: "volume", group: "volume", route: "volume", role: "multiplier", rarity: "rare", aimed: false, usedUp: true, power: true, pocket: false, kept: false, base: ["amp", "draw"], better: ["amp", "draw"], reads: "loud cards of 3 or more", probe: true, draft: "base `amp, draw 1`, better `amp 2, draw 1`, Loud 3/3" },
  speaker_stack: { name: "Speaker Stack", part: "P-volume", file: "volume", group: "volume", route: "volume", role: "reader", rarity: "uncommon", aimed: false, usedUp: true, power: true, pocket: false, kept: false, base: ["stack", "bars"], better: ["stack", "bars"], reads: "loud cards of 3 or more", probe: false, draft: "base `*stack 100, bars 4`, better `*stack 150, bars 4`, Loud 2/2 (fixer F2: a floor; its rule first, P-volume: opening on its bars it read as Put Up Bars, which stays where it is used up, B5.29-look-alike)" },
  eleven: { name: "Turn It Up", part: "P-volume", file: "volume", group: "volume", route: "volume", role: "maker", rarity: "rare", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["loudUp"], better: ["loudUp"], reads: null, probe: false, draft: "base `*loudUp 3`, better `*loudUp 4`, Loud 3/3" },
  mic_drop: { name: "Mic Drop", part: "P-volume", file: "volume", group: "volume", route: "volume", role: "maker", rarity: "rare", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["calmAfter", "drawByCalm"], better: ["calmAfter", "drawByCalm"], reads: "panic in the cage", probe: false, draft: "base `*calmAfter, drawByCalm 8`, better `*calmAfter, drawByCalm 6`, Loud 6/8 (2026-12-21, LN743: the pay)" },
  under_bed: { name: "Under the Bed", part: "P-dread", file: "dread", group: "dread", route: "dread", role: "maker", rarity: "common", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["creep", "scare"], better: ["creep", "scareByCreep"], reads: "its Chills", probe: false, draft: "base `*creep 4, scare 2`, better `*creep 4, *scareByCreep 100`, Loud q" },
  cold_spot: { name: "Cold Spot", part: "P-dread", file: "dread", group: "dread", route: "dread", role: "maker", rarity: "common", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["creepByQuiet"], better: ["creepByQuiet"], reads: "quiet cards this turn", probe: false, draft: "base `creepByQuiet 2`, better `creepByQuiet 1`, Loud q (2026-12-22)" },
  look_behind: { name: "Look Behind You", part: "P-dread", file: "dread", group: "dread", route: "dread", role: "multiplier", rarity: "common", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "doubleCreepLoose"], better: ["scare", "doubleCreepLoose"], reads: "Chills on what is loose", probe: false, draft: "base `scare 5, *doubleCreepLoose`, better `scare 9, *doubleCreepLoose`, Loud 1/1 (2026-12-23)" },
  overnight: { name: "Overnight Challenge", part: "P-dread", file: "dread", group: "dread", route: "dread", role: "maker", rarity: "uncommon", aimed: false, usedUp: true, power: true, pocket: false, kept: false, base: ["haunt"], better: ["hauntTwo"], reads: null, probe: false, draft: "base `*haunt 1`, better `*hauntTwo 1`, Loud 2/2" },
  night_terrors: { name: "Night Terrors", part: "P-dread", file: "dread", group: "dread", route: "dread", role: "multiplier", rarity: "uncommon", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["creep", "doubleCreep"], better: ["creep", "doubleCreep"], reads: "its Chills", probe: false, draft: "base `*creep 2, *doubleCreep`, better `*creep 4, *doubleCreep`, Loud q" },
  flicker: { name: "Lights Flicker", part: "P-dread", file: "dread", group: "dread", route: "dread", role: "converter", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: true, kept: false, base: ["tickNow"], better: ["tickNow"], reads: "Chills on what is loose", probe: false, draft: "base `*tickNow 300`, better `*tickNow 400`, Loud 1/1 (2026-12-24)" },
  boo: { name: "Boo!", part: "P-dread", file: "dread", group: "dread", route: "dread", role: "reader", rarity: "uncommon", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scareByBlow"], better: ["scareByBlow"], reads: "what its move would have hit for", probe: false, draft: "base `*scareByBlow 1`, better `*scareByBlow 2`, Loud q (2026-12-24)" },
  ghost_story: { name: "Ghost Story", part: "P-dread", file: "dread", group: "dread", route: "dread", role: "reader", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["creepLoose", "creepByFright"], better: ["creepLoose", "creepByFright"], reads: "Fright on what is loose", probe: false, draft: "base `*creepLoose 1, *creepByFright 50`, better `*creepLoose 2, *creepByFright 75`, Loud q (fixer F2: a floor)" },
  monster_vents: { name: "Monster in the Vents", part: "P-dread", file: "dread", group: "dread", route: "dread", role: "maker", rarity: "uncommon", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["creep", "spook"], better: ["creep", "spook"], reads: null, probe: false, draft: "base `*creep 3, spook`, better `*creep 5, spook`, Loud 1/1" },
  under_covers: { name: "Under the Covers", part: "P-dread", file: "dread", group: "dread", route: "dread", role: "reader", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["block", "blockByCreep"], better: ["block", "blockByCreep"], reads: "Chills on what is loose", probe: false, draft: "base `block 4, *blockByCreep 50`, better `block 6, *blockByCreep 75`, Loud q" },
  across_hall: { name: "Pass It On", part: "P-dread", file: "dread", group: "dread", route: "dread", role: "reader", rarity: "uncommon", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["creep", "copyCreep"], better: ["creep", "copyCreep"], reads: "its Chills", probe: false, draft: "base `*creep 2, *copyCreep 50`, better `*creep 3, *copyCreep 75`, Loud 1/1" },
  contagious: { name: "Contagious", part: "P-dread", file: "dread", group: "dread", route: "dread", role: "reader", rarity: "rare", aimed: false, usedUp: true, power: true, pocket: false, kept: false, base: ["contagion", "creepLoose"], better: ["contagion", "creepLoose"], reads: "its Chills", probe: false, draft: "base `*contagion 100, *creepLoose 1`, better `*contagion 150, *creepLoose 1`, Loud 1/1 (fixer F2: a floor)" },
  nightmare_fuel: { name: "Nightmare Fuel", part: "P-dread", file: "dread", group: "dread", route: "dread", role: "multiplier", rarity: "rare", aimed: false, usedUp: true, power: true, pocket: false, kept: false, base: ["creepGrows"], better: ["creepGrowsNow"], reads: "Chills on what is loose", probe: false, draft: "base `*creepGrows 100`, better `*creepGrowsNow 100`, Loud 2/2" },
  double_feature: { name: "Double Feature", part: "P-dread", file: "dread", group: "dread", route: "dread", role: "multiplier", rarity: "rare", aimed: false, usedUp: true, power: true, pocket: false, kept: false, base: ["creepLoose", "doubleTick"], better: ["creepLoose", "doubleTick"], reads: "Chills on what is loose", probe: false, draft: "base `*creepLoose 1, *doubleTick`, better `*creepLoose 3, *doubleTick`, Loud 1/1 (fixer F2: a floor; 2026-12-23, what it gives now first)" },
  bump: { name: "Bump in the Night", part: "P-crowd", file: "crowd", group: "crowd", route: "crowd", role: "maker", rarity: "common", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["scareLoose", "stopAtNerve"], better: ["scareLoose", "stopAtNerve"], reads: null, probe: true, draft: "base `scareLoose 5, *stopAtNerve`, better `scareLoose 8, *stopAtNerve`, Loud q" },
  plus_one: { name: "Plus One", part: "P-crowd", file: "crowd", group: "crowd", route: "crowd", role: "maker", rarity: "common", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "guest"], better: ["guest", "scare", "scareByGuests"], reads: "things that count as 2", probe: false, draft: "base `scare 5, *guest`, better `*guest, scare 5, scareByGuests 4`, Loud 1/1 (2026-12-22)" },
  lean_in_hard: { name: "Lean In Hard", part: "P-crowd", file: "crowd", group: "crowd", route: "crowd", role: "reader", rarity: "common", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["bars", "blockByHeads"], better: ["bars", "blockByHeads"], reads: "things in the cage", probe: true, draft: "base `bars 6, *blockByHeads 2`, better `bars 6, *blockByHeads 4`, Loud q" },
  head_count: { name: "Head Count", part: "P-crowd", file: "crowd", group: "crowd", route: "crowd", role: "reader", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["draw", "drawByHeads"], better: ["draw", "drawByHeads"], reads: "things in the cage", probe: true, draft: "base `draw 1, drawByHeads 1`, better `draw 1, drawByHeads 2`, Loud q" },
  squeeze_in: { name: "Squeeze In", part: "P-crowd", file: "crowd", group: "crowd", route: "crowd", role: "reader", rarity: "uncommon", aimed: false, usedUp: true, power: false, pocket: false, kept: false, base: ["barsByPush", "bars"], better: ["barsByPush", "bars", "usedUpOn"], reads: "the push in the cage", probe: true, draft: "base `barsByPush 100, bars 3`, better `barsByPush 100, bars 3, usedUpOn 2`, Loud q (its reader first, P-crowd: opening on its bars it read as Put Up Bars and Steel Bars, which stay, B5.29-look-alike; 2026-12-22)" },
  mixed_company: { name: "Mixed Company", part: "P-crowd", file: "crowd", group: "crowd", route: "crowd", role: "reader", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["bars", "barsByClasses"], better: ["bars", "barsByClasses"], reads: "classes in the cage", probe: true, draft: "base `bars 3, barsByClasses 6`, better `bars 3, barsByClasses 9`, Loud q (fixer F2: a floor)" },
  peer_pressure: { name: "Peer Pressure", part: "P-crowd", file: "crowd", group: "crowd", route: "crowd", role: "reader", rarity: "uncommon", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scareByPush"], better: ["scareByPush"], reads: "the push in the cage", probe: true, draft: "base `scareByPush 100`, better `scareByPush 150`, Loud q (2026-12-24)" },
  group_photo: { name: "Group Photo", part: "P-crowd", file: "crowd", group: "crowd", route: "crowd", role: "reader", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["hype", "hypeByHeads"], better: ["hype", "hypeByHeads"], reads: "things in the cage", probe: false, draft: "base `hype 1, *hypeByHeads 2`, better `hype 1, *hypeByHeads 3`, Loud 1/1" },
  bring_friend: { name: "Bring a Friend", part: "P-crowd", file: "crowd", group: "crowd", route: "crowd", role: "maker", rarity: "uncommon", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "scareClass"], better: ["scare", "scareClass"], reads: null, probe: false, draft: "base `scare 5, *scareClass 5`, better `scare 5, *scareClass 9`, Loud 1/1" },
  domino: { name: "Domino Effect", part: "P-crowd", file: "crowd", group: "crowd", route: "crowd", role: "reader", rarity: "uncommon", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["scare", "passOn"], better: ["scare", "passBoth"], reads: "its Fright", probe: false, draft: "base `scare 5, *passOn`, better `scare 5, passBoth`, Loud 1/1 (2026-12-22)" },
  pile_in: { name: "Everybody Back In", part: "P-crowd", file: "crowd", group: "crowd", route: "crowd", role: "maker", rarity: "uncommon", aimed: false, usedUp: true, power: true, pocket: false, kept: false, base: ["echo"], better: ["echo"], reads: null, probe: true, draft: "base `echo 33`, better `echo 50`, Loud 1/1" },
  conga_line: { name: "Conga Line", part: "P-crowd", file: "crowd", group: "crowd", route: "crowd", role: "maker", rarity: "rare", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["scareRun"], better: ["scareRunUp"], reads: null, probe: false, draft: "base `scareRun 5`, better `scareRunUp 5`, Loud 3/3 (2026-12-22)" },
  packed_house: { name: "Packed House", part: "P-crowd", file: "crowd", group: "crowd", route: "crowd", role: "reader", rarity: "rare", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["bars", "barsByHeads", "shutNow"], better: ["bars", "barsByHeads", "shutNow"], reads: "things in the cage", probe: false, draft: "base `bars 4, *barsByHeads 4, shutNow`, better `bars 4, *barsByHeads 6, shutNow`, Loud 3/3 (fixer F2: a floor)" },
  help_me_out: { name: "Help Me Out", part: "P-crowd", file: "crowd", group: "crowd", route: "crowd", role: "reader", rarity: "rare", aimed: false, usedUp: true, power: true, pocket: false, kept: false, base: ["barsOnRun", "bars"], better: ["barsOnRun", "bars"], reads: "the push of each runner", probe: false, draft: "base `*barsOnRun 50, bars 4`, better `*barsOnRun 75, bars 4`, Loud 2/2 (fixer F2: a floor; its power first, P-crowd: B5.29-look-alike)" },
  measure: { name: "No Bar Wasted", part: "P-build", file: "build", group: "build", route: "build", role: "maker", rarity: "common", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["bars", "spareExact"], better: ["bars", "spareExact"], reads: null, probe: false, draft: "base `bars 5, *spareExact 0`, better `bars 5, *spareExact 1`, Loud q (2026-12-24)" },
  double_up: { name: "Double Up", part: "P-build", file: "build", group: "build", route: "build", role: "multiplier", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["bars", "double"], better: ["bars", "double"], reads: "your bars", probe: true, draft: "base `bars 3, double`, better `bars 6, double`, Loud q" },
  rattle: { name: "Rattle the Bars", part: "P-build", file: "build", group: "build", route: "build", role: "converter", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["rattle"], better: ["rattle"], reads: "your bars", probe: true, draft: "base `rattle 50`, better `rattle 75`, Loud q" },
  behind: { name: "Behind the Bars", part: "P-build", file: "build", group: "build", route: "build", role: "reader", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["block", "blockByBars"], better: ["block", "blockByBars"], reads: "your bars", probe: true, draft: "base `block 4, blockByBars 2`, better `block 4, blockByBars 1`, Loud q (2026-12-22)" },
  check_locks: { name: "Check the Locks", part: "P-build", file: "build", group: "build", route: "build", role: "reader", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["drawByCells", "barsByDrew"], better: ["drawByCells", "barsByDrawn"], reads: "cells shut this fight", probe: true, draft: "base `drawByCells 1, barsByDrew 3`, better `drawByCells 1, barsByDrawn 5`, Loud q (2026-12-22)" },
  scaffolding: { name: "Scaffolding", part: "P-build", file: "build", group: "build", route: "build", role: "maker", rarity: "uncommon", aimed: false, usedUp: true, power: true, pocket: false, kept: false, base: ["scaffold", "bars"], better: ["scaffold", "bars"], reads: null, probe: true, draft: "base `scaffold, bars 4`, better `scaffold, bars 10`, Loud q (2026-12-24)" },
  brace: { name: "Brace Yourself", part: "P-build", file: "build", group: "build", route: "build", role: "maker", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["block", "cheapHold"], better: ["block", "halfHold"], reads: null, probe: false, draft: "base `block 6, *cheapHold 1`, better `block 6, halfHold 2`, Loud q (2026-12-22)" },
  not_you: { name: "Not You", part: "P-build", file: "build", group: "build", route: "build", role: "maker", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["releaseOne", "bars", "barsByOut"], better: ["releaseNear", "bars", "barsByOut"], reads: null, probe: false, draft: "base `*releaseOne, bars 4, barsByOut 1`, better `releaseNear 1, bars 4, barsByOut 1`, Loud q (fixer F7: the thing in the cage that pushes least goes back out at half its nerve, not Cornered, no burst; on an empty cage nothing goes out; 2026-12-22)" },
  carry_set: { name: "Barricade", part: "P-build", file: "build", group: "build", route: "build", role: "converter", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["bars", "blockToBars"], better: ["bars", "blockToBars"], reads: "your Block", probe: false, draft: "base `bars 7, *blockToBars 50`, better `bars 7, *blockToBars 100`, Loud 1/1" },
  cage_match: { name: "Cage Match", part: "P-build", file: "build", group: "build", route: "build", role: "converter", rarity: "rare", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["bars", "brawl"], better: ["bars", "brawl"], reads: "the push in the cage", probe: false, draft: "base `bars 6, brawl`, better `bars 9, brawl`, Loud q (2026-12-24)" },
  deluxe_cage: { name: "Deluxe Cage", part: "P-build", file: "build", group: "build", route: "build", role: "multiplier", rarity: "rare", aimed: false, usedUp: true, power: true, pocket: false, kept: false, base: ["barsUp", "bars"], better: ["barsUp", "bars"], reads: "cards that put up bars", probe: false, draft: "base `*barsUp 50, bars 4`, better `*barsUp 100, bars 4`, Loud q (fixer F2: a floor)" },
  give_away: { name: "Give It Away", part: "P-giveaway", file: "giveaway", group: "giveaway", route: "giveaway", role: "maker", rarity: "common", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["giveAway", "draw", "topdeck"], better: ["giveAway", "draw", "topdeck"], reads: null, probe: false, draft: "base `giveAway 1, draw 2, topdeck 1`, better `giveAway 2, draw 2, topdeck 1`, Loud q" },
  bargain_bin: { name: "Bargain Bin", part: "P-giveaway", file: "giveaway", group: "giveaway", route: "giveaway", role: "reader", rarity: "common", aimed: true, usedUp: false, power: false, pocket: false, kept: false, base: ["giveAway", "scare", "scareByUsed"], better: ["giveAway", "scare", "scareByUsed"], reads: "cards used up this fight", probe: false, draft: "base `giveAway 1, scare 4, *scareByUsed 4`, better `giveAway 1, scare 4, *scareByUsed 6`, Loud 1/1" },
  gift_card: { name: "Gift Card", part: "P-giveaway", file: "giveaway", group: "giveaway", route: "giveaway", role: "maker", rarity: "common", aimed: false, usedUp: true, power: false, pocket: false, kept: false, base: ["draw", "block"], better: ["draw", "block", "blockByUsed"], reads: "cards used up this fight", probe: false, draft: "base `draw 1, block 6`, better `draw 1, block 6, *blockByUsed 2`, Loud q (2026-12-22, the cards round)" },
  clear_shelves: { name: "Clear the Shelves", part: "P-giveaway", file: "giveaway", group: "giveaway", route: "giveaway", role: "maker", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["clearName"], better: ["clearName"], reads: null, probe: false, draft: "base `*clearName 4`, better `*clearName 6`, Loud q (2026-12-24)" },
  bars_house: { name: "Bars on the House", part: "P-giveaway", file: "giveaway", group: "giveaway", route: "giveaway", role: "reader", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["bars", "barsByUsed"], better: ["bars", "barsByUsed"], reads: "cards used up this fight", probe: false, draft: "base `bars 6, *barsByUsed 3`, better `bars 6, *barsByUsed 5`, Loud q" },
  warehouse: { name: "Empty the Warehouse", part: "P-giveaway", file: "giveaway", group: "giveaway", route: "giveaway", role: "converter", rarity: "rare", aimed: false, usedUp: true, power: false, pocket: false, kept: false, base: ["giveAll", "scareLooseByUsed"], better: ["giveAll", "scareLooseByUsed"], reads: "cards used up this fight", probe: false, draft: "base `*giveAll, *scareLooseByUsed 5`, better `*giveAll, *scareLooseByUsed 6`, Loud 3/3" },
  giveaway: { name: "Biggest Giveaway Ever", part: "P-giveaway", file: "giveaway", group: "giveaway", route: "giveaway", role: "reader", rarity: "uncommon", aimed: false, usedUp: true, power: true, pocket: false, kept: false, base: ["scareLoose", "giveaway"], better: ["scareLoose", "giveaway"], reads: "cards used up this fight", probe: false, draft: "base `scareLoose 2, *giveaway 3`, better `scareLoose 2, *giveaway 4`, Loud q (fixer F2: a floor; 2026-12-23, what it gives now first, in words of its own: \"all loose things\", since Bump in the Night and Hello, Everybody! open on \"every loose thing\" and stay, B5.29-look-alike)" },
  bury_tape: { name: "Lost Episodes", part: "P-giveaway", file: "giveaway", group: "giveaway", route: "giveaway", role: "reader", rarity: "rare", aimed: false, usedUp: true, power: false, pocket: false, kept: false, base: ["giveAway", "hypeByUsed"], better: ["giveAway", "hypeByUsed"], reads: "cards used up this fight", probe: false, draft: "base `giveAway 1, *hypeByUsed 3`, better `giveAway 1, *hypeByUsed 4`, Loud q (2026-12-24)" },
  last_to_leave: { name: "Last to Leave", part: "P-dares", file: "dares", group: "dare", rarity: "common", aimed: false, usedUp: true, power: false, pocket: false, kept: false, base: ["dared", "bet", "bars"], better: ["dared", "bet", "bars"], reads: null, probe: true, draft: "base `dared, bet 2, bars 14`, better `dared, bet 2, bars 20`, Loud q (2026-12-24)" },
  dont_flinch: { name: "Don't Flinch", part: "P-dares", file: "dares", group: "dare", rarity: "common", aimed: false, usedUp: true, power: false, pocket: false, kept: false, base: ["dared", "betClean", "block"], better: ["dared", "betClean", "block"], reads: null, probe: false, draft: "base `dared, betClean, block 12`, better `dared, betClean, block 18`, Loud q" },
  bet_i_can: { name: "I Bet I Can", part: "P-dares", file: "dares", group: "dare", rarity: "uncommon", aimed: false, usedUp: true, power: false, pocket: false, kept: false, base: ["dared", "bet", "scareLoose"], better: ["dared", "bet", "scareLoose"], reads: null, probe: true, draft: "base `dared, bet 3, scareLoose 5`, better `dared, bet 3, scareLoose 8`, Loud 4/4" },
  double_dare: { name: "Double Dare", part: "P-dares", file: "dares", group: "dare", rarity: "uncommon", aimed: false, usedUp: true, power: false, pocket: false, kept: false, base: ["dared", "betTight", "hype"], better: ["dared", "betTight", "hype"], reads: null, probe: true, draft: "base `dared, betTight 2, hype 6`, better `dared, betTight 2, hype 9`, Loud 2/2 (2026-12-24)" },
  bet_cant: { name: "Bet You Can't", part: "P-dares", file: "dares", group: "dare", rarity: "uncommon", aimed: true, usedUp: true, power: false, pocket: false, kept: false, base: ["dared", "bet", "scare"], better: ["dared", "bet", "scare"], reads: null, probe: false, draft: "base `dared, bet 2, scare 14`, better `dared, bet 2, scare 21`, Loud 2/2" },
  winner_takes: { name: "Winner Takes All", part: "P-dares", file: "dares", group: "dare", rarity: "uncommon", aimed: false, usedUp: true, power: false, pocket: false, kept: false, base: ["dared", "bet", "creepLoose"], better: ["dared", "bet", "creepLoose"], reads: null, probe: false, draft: "base `dared, bet 3, *creepLoose 3`, better `dared, bet 3, *creepLoose 5`, Loud 1/1" },
  triple_dog: { name: "Triple Dog Dare", part: "P-dares", file: "dares", group: "dare", rarity: "rare", aimed: false, usedUp: true, power: false, pocket: false, kept: false, base: ["dared", "bet", "draw", "topdeck"], better: ["dared", "bet", "draw", "topdeck"], reads: null, probe: false, draft: "base `dared, bet 4, draw 3, topdeck 1`, better `dared, bet 4, draw 4, topdeck 1`, Loud 2/2" },
  trick_or_treat: { name: "Trick or Treat", part: "P-marks", file: "marks", group: "variety", rarity: "rare", aimed: false, usedUp: false, power: false, pocket: false, kept: false, base: ["spookLoose", "creepLoose"], better: ["spookLoose", "creepLoose"], reads: null, probe: false, draft: "base `*spookLoose, *creepLoose 2`, better `*spookLoose 2, *creepLoose 2`, Loud 2/2" },
  // The Shop's own shelf (LN538, LN541; the owner, 2026-12-19: a shop's cards "a wider and different selection worth paying
  // for"): four cards no fight offers, each joining two routes no card joined yet (mechanics/cage/pool/nan.ts).
  lights_low: { name: "Lights Down Low", part: "P-trophies", file: "nan", group: "dread", route: "dread", role: "maker", rarity: "uncommon", aimed: false, usedUp: false, power: false, pocket: false, kept: false, fenceOnly: true, base: ["hype", "creepLoose"], better: ["hype", "creepLoose"], reads: null, probe: false, draft: "base `hype 2, creepLoose 2`, better `hype 3, creepLoose 3`, Loud 1/1 (A5, the Dread and the Show)" },
  knitted: { name: "Seeing Double", part: "P-trophies", file: "nan", group: "dread", route: "dread", role: "maker", rarity: "uncommon", aimed: true, usedUp: false, power: false, pocket: false, kept: false, fenceOnly: true, base: ["creep", "guest"], better: ["creep", "guest"], reads: null, probe: false, draft: "base `creep 3, guest 1`, better `creep 6, guest 1`, Loud 1/1 (A5, the Dread and the Crowd; 2026-12-22)" },
  jumble_sale: { name: "Down the Chute", part: "P-trophies", file: "nan", group: "giveaway", route: "giveaway", role: "maker", rarity: "rare", aimed: false, usedUp: false, power: false, pocket: false, kept: false, fenceOnly: true, base: ["giveAway", "drawByGiven"], better: ["giveAway", "drawByGiven"], reads: null, probe: false, draft: "base `giveAway any, *drawByGiven 0`, better `giveAway any, *drawByGiven 1`, Loud 3/3 (2026-12-24)" },
  dinner_gong: { name: "Fire Drill", part: "P-trophies", file: "nan", group: "volume", route: "volume", role: "maker", rarity: "rare", aimed: false, usedUp: true, power: false, pocket: false, kept: false, fenceOnly: true, base: ["runAll"], better: ["runAll"], reads: null, probe: false, draft: "base `runAll 50`, better `runAll 33`, Loud 4/4, used up (A5, the Volume and the Crowd; 2026-12-22)" },
} as const satisfies Readonly<Record<string, CardSkel>>;

/** The decided pool's cards that wait on an ask to the harness (bible/plan.ts `WAITING`): written by no part until the ask lands. */
export const WAITING_CARDS = {
  instant_replay: { name: "Instant Replay", part: "P-marks", ask: "A3-replay", rarity: "rare", draft: "base `*replay`, better `*replay, draw 1`, Loud q" },
  montage: { name: "Training Montage", part: "P-marks", ask: "A3-tier-up", rarity: "rare", draft: "base `*tierUp`, better `draw 1, *tierUp`, Loud q" },
  gold_bars: { name: "Solid Gold Bars", part: "P-build", ask: "A3-spend-money", rarity: "rare", draft: "base `*goldBars`, better `*goldBars, block 10`, Loud q" },
} as const satisfies Readonly<Record<string, WaitingSkel>>;

/** Every trophy of the decided pool, by key (A3 r1 synthesis 6, the fixer's F1 words), less the four that wait (`WAITING_TROPHIES`). `builder` builds its rule and its words. */
export const TROPHIES = {
  chalk: { name: "The Stick of Chalk", rarity: "common", builder: "P-rules", lean: "Crowd", readAt: "cage door", opening: true, probe: true, does: "The first card of each fight and after each door gives every loose thing 3 Fright." },
  biscuit: { name: "The Biscuit Tin", rarity: "common", builder: "P-rules", lean: "Show", readAt: "cage init", opening: true, probe: true, does: "Start each fight with 3 Hype." },
  ring_light: { name: "Ring Light", rarity: "common", builder: "P-rules", lean: "Show", readAt: "cage door", opening: false, probe: true, does: "Each time a door shuts, Hype +2." },
  stunt_mat: { name: "Stunt Mat", rarity: "common", builder: "P-dares", lean: "risk", readAt: "dare", opening: true, probe: true, does: "Every forfeit is halved." },
  boombox: { name: "Old Boombox", rarity: "common", builder: "P-trophies", lean: "Volume", readAt: "cage init", opening: false, probe: false, does: "Each fight starts with Loud 4." },
  creepy_doll: { name: "Creepy Doll", rarity: "common", builder: "P-dread", lean: "Dread", readAt: "cage init", opening: true, probe: false, does: "Each fight starts with every thing Creeped Out 2." },
  bedtime: { name: "Broken Heater", rarity: "common", builder: "P-dread", lean: "Dread", readAt: "cage creep words", opening: false, probe: false, does: "Each time you give Creeped Out, give 1 more." },
  glow_stick: { name: "Ice Pack", rarity: "common", builder: "P-dread", lean: "Dread", readAt: "cage burst", opening: false, probe: false, does: "The first thing you aim at each fight is Creeped Out 4." },
  clicker: { name: "Tally Counter", rarity: "common", builder: "P-trophies", lean: "Crowd", readAt: "cage heads", opening: false, probe: false, does: "Cards that count heads in the cage count 2 more (2026-12-22; it gave 2 Block each time a thing ran in)." },
  toolbox: { name: "Toolbox", rarity: "common", builder: "P-trophies", lean: "Build", readAt: "cage init", opening: true, probe: false, does: "Each fight starts with 8 bars up." },
  hard_hat: { name: "Hard Hat", rarity: "common", builder: "P-trophies", lean: "Build", readAt: "cage turnEnd", opening: false, probe: false, does: "Block 1 for every 10 bars up as a turn ends (2026-12-22; it gave Block 4 each time a door shut)." },
  poker_chip: { name: "Poker Chip", rarity: "common", builder: "P-dares", lean: "risk", readAt: "cage dared", opening: false, probe: false, does: "5 bars for each dare you take." },
  gift_bag: { name: "Gift Bag", rarity: "common", builder: "P-giveaway", lean: "Giveaway", readAt: "cage used-up (ask A3-give-choice for give-aways)", opening: false, probe: false, does: "Block 3 each time a card is used up." },
  donation_box: { name: "Donation Box", rarity: "common", builder: "P-giveaway", lean: "Giveaway", readAt: "cage close", opening: false, probe: false, does: "As a fight closes, 2 prize money for each card used up in it." },
  snack_bag: { name: "Snack Bag", rarity: "common", builder: "P-trophies", lean: "any", readAt: "core caseClosed", opening: true, probe: false, does: "Heal 4 after each fight." },
  clipboard: { name: "Clipboard", rarity: "common", builder: "P-trophies", lean: "any", readAt: "core encounterStart", opening: true, probe: false, does: "Draw 2 more at the start of each fight." },
  night_vision: { name: "Icicles", rarity: "common", builder: "P-trophies", lean: "Dread", readAt: "cage runIn", opening: false, probe: false, does: "What runs in puts up 1 bar for each Creeped Out on it (2026-12-22; it showed hiders' intents)." },
  indoor: { name: "Indoor Voice", rarity: "uncommon", builder: "P-rules", lean: "aimed", readAt: "cage noise", opening: false, probe: true, does: "Cards of Loud 1 make no noise." },
  popper: { name: "Party Popper", rarity: "uncommon", builder: "P-rules", lean: "Volume", readAt: "cage noise", opening: false, probe: true, does: "Every card of Loud 3 or more draws a card as it lands." },
  padlock: { name: "The Old Padlock", rarity: "uncommon", builder: "P-rules", lean: "Build", readAt: "cage door", opening: true, probe: true, does: "Each door leaves standing half the bars it did not need." },
  spare_key: { name: "Doorstop", rarity: "uncommon", builder: "P-rules", lean: "Build", readAt: "cage hold", opening: true, probe: true, does: "Holding the door costs 1 health for each bar short." },
  padded: { name: "The Padded Cage", rarity: "uncommon", builder: "P-trophies", lean: "Volume", readAt: "cage noise", opening: false, probe: false, does: "Each Loud of 3 or more gives as much Block (2026-12-22; it let a burst's things out nearer their nerve)." },
  confetti: { name: "Confetti Cannon", rarity: "uncommon", builder: "P-rules", lean: "Show", readAt: "cage spend", opening: false, probe: true, does: "A card that spends all your Hype spends half." },
  pleaser: { name: "Crowd Pleaser", rarity: "uncommon", builder: "P-rules", lean: "risk", readAt: "cage dared", opening: false, probe: true, does: "Each dare you take gives Hype +5 (A3 r2, the fire census)." },
  double: { name: "Double or Nothing", rarity: "uncommon", builder: "P-trophies", lean: "Show", readAt: "cage Hype", opening: false, probe: false, does: "At 10 Hype or more, you gain twice as much Hype (2026-12-22; it paid a won dare twice)." },
  whistle: { name: "Whistle", rarity: "uncommon", builder: "P-trophies", lean: "Volume", readAt: "cage noise", opening: false, probe: false, does: "Every card of Loud 3 or more also puts up 3 bars." },
  laugh_track: { name: "Library Card", rarity: "uncommon", builder: "P-trophies", lean: "Show", readAt: "cage calm", opening: false, probe: false, does: "Each time the cage is calmed, Hype +1 for each point of panic it took off (2026-12-21: it was every 2)." },
  catch_release: { name: "Catch and Release", rarity: "uncommon", builder: "P-trophies", lean: "Show", readAt: "cage burst", opening: false, probe: false, does: "Hype +3 for each thing a burst lets out." },
  foam_finger: { name: "Foam Finger", rarity: "uncommon", builder: "P-trophies", lean: "Crowd", readAt: "cage runIn", opening: false, probe: false, does: "Hype +2 for each thing that runs in after another this turn (A3 r2, judge-sameness 1.4)." },
  velvet_rope: { name: "Velvet Rope", rarity: "uncommon", builder: "P-crowd", lean: "Crowd", readAt: "cage push", opening: false, probe: false, does: "A Special Guest pushes half." },
  name_tags: { name: "Funhouse Mirror", rarity: "uncommon", builder: "P-crowd", lean: "Crowd", readAt: "cage runIn", opening: false, probe: false, does: "What runs in after another this turn is a Special Guest (2026-12-22; it was what Everybody Back In ran in)." },
  folding_chairs: { name: "Folding Fence", rarity: "uncommon", builder: "P-trophies", lean: "Build", readAt: "cage door", opening: false, probe: false, does: "A door leaves 2 bars standing for each head it shuts on." },
  gaffer: { name: "Duct Tape", rarity: "uncommon", builder: "P-giveaway", lean: "Giveaway", readAt: "cage used-up", opening: false, probe: false, does: "Each card used up puts up 1 bar more than the last (2026-12-22; it halved the bars a thing's cut took)." },
  tally_wall: { name: "The Tally Wall", rarity: "uncommon", builder: "P-trophies", lean: "days", readAt: "cage init, reads the block", opening: false, probe: false, does: "Each fight starts with 2 Block for every 5 things you have shut in this run (2026-12-22: it counts as Tally Marks does)." },
  prop_box: { name: "Prop Box", rarity: "uncommon", builder: "P-trophies", lean: "variety", readAt: "cage aimed", opening: false, probe: false, does: "Each card you aim frightens its target 2 more for each status and mark on it." },
  sticky_note: { name: "Sticky Note", rarity: "uncommon", builder: "P-trophies", lean: "any", readAt: "core endOfTurnKeep", opening: true, probe: false, does: "The leftmost card of your hand stays as the turn ends." },
  earplugs: { name: "Earplugs", rarity: "rare", builder: "P-rules", lean: "Volume", readAt: "cage noise", opening: false, probe: true, does: "Your noise never reaches what is in the cage." },
  mixed_bag: { name: "Mixed Bag", rarity: "rare", builder: "P-rules", lean: "variety", readAt: "cage close", opening: false, probe: true, does: "Each fight starts with 4 Block, 4 bars and 4 Hype." },
  teleprompter: { name: "Teleprompter", rarity: "rare", builder: "P-trophies", lean: "Show", readAt: "cage turnStart", opening: false, probe: false, does: "At each turn's start, after the deal, draw a card for every 10 Hype." },
  studio_audience: { name: "Studio Audience", rarity: "rare", builder: "P-trophies", lean: "block", readAt: "cage init, reads the block", opening: false, probe: false, does: "Each fight starts with Hype +2 for each head in the block's biggest cell (A3 r2, judge-bold B17)." },
  echo_chamber: { name: "Echo Chamber", rarity: "rare", builder: "P-trophies", lean: "Volume", readAt: "cage turnStart", opening: false, probe: false, does: "As each turn starts, half of last turn's Loud lands again." },
  night_light: { name: "Night Light", rarity: "rare", builder: "P-dread", lean: "Dread", readAt: "cage tick", opening: false, probe: false, does: "The first thing to run in each turn runs in with no panic." },
  blackout: { name: "Blackout Curtains", rarity: "rare", builder: "P-dread", lean: "Dread", readAt: "cage tick", opening: false, probe: false, does: "Each fight starts with one thing Jumpy." },
  collector_shelf: { name: "Collector's Shelf", rarity: "rare", builder: "P-crowd", lean: "Crowd", readAt: "cage heads", opening: false, probe: false, does: "Each Special Guest counts as two more heads, not one." },
  prize_wheel: { name: "The Prize Wheel", rarity: "rare", builder: "P-giveaway", lean: "Giveaway", readAt: "cage used-up", opening: false, probe: false, does: "Each card used up draws a card." },
  must_go: { name: "Everything Must Go", rarity: "rare", builder: "P-giveaway", lean: "Giveaway", readAt: "cage used-up", opening: false, probe: false, does: "Each card used up counts as 2 (A3 r2 referee G2: the Giveaway's maker trophy, LN177)." },
  turnstile: { name: "Turnstile", rarity: "rare", builder: "P-trophies", lean: "cage", readAt: "cage door", opening: false, probe: false, does: "Each door shut in the middle of a turn draws 2 cards." },
  reading_glasses: { name: "Reading Glasses", rarity: "rare", builder: "P-trophies", lean: "any", readAt: "core economy studyUpgrades", opening: false, probe: false, does: "Ruth reads four cards their pages at a Rest room, not three." },
  bullhorn: { name: "The Bullhorn", rarity: "boss", builder: "P-rules", lean: "Volume", readAt: "cage noise", opening: false, probe: true, does: "Every Loud is 1 more. Price: in the cage too." },
  second_camera: { name: "Second Camera", rarity: "boss", builder: "P-trophies", lean: "Show", readAt: "cage Hype readers", opening: false, probe: false, does: "Cards count your Hype twice, those that spend it too. Price: every card you aim is Loud 1 more." },
  seekers_lamp: { name: "The Seeker's Lamp", rarity: "boss", builder: "P-trophies", lean: "aimed", readAt: "cage aimed", opening: false, probe: false, does: "Cards you aim frighten 3 more. Price: a thing you have aimed at this fight pushes 2 more in the cage." },
  clown_car: { name: "Clown Car", rarity: "boss", builder: "P-crowd", lean: "Crowd", readAt: "cage push, hold", opening: false, probe: false, does: "Things push a quarter less in the cage. Price: a held door costs twice its price." },
  commentary: { name: "Running Commentary", rarity: "boss", builder: "P-trophies", lean: "aimed", readAt: "cage played, draw", opening: false, probe: false, does: "Each turn's first aimed card draws a card. Price: it is Loud 2 more." },
  late_checkout: { name: "Shoulder Pads", rarity: "boss", builder: "P-trophies", lean: "Build", readAt: "cage hold", opening: false, probe: false, does: "A held door gives Block equal to the health it cost. Price: a held door costs 2 health more." },
  prize_budget: { name: "Prize Budget", rarity: "boss", builder: "P-dares", lean: "risk", readAt: "cage prize, dare", opening: false, probe: false, does: "Each fight won pays 8 prize money more. Price: every forfeit is 2 more." },
  found_footage: { name: "Found Footage", rarity: "boss", builder: "P-dread", lean: "Dread", readAt: "cage tick", opening: false, probe: false, does: "Each fight starts with Creeped Out 5 on every thing. Price: a Creeped Out thing pushes 2 more in the cage." },
  clearance: { name: "Clearance Sale", rarity: "boss", builder: "P-giveaway", lean: "Giveaway", readAt: "cage used-up", opening: false, probe: false, does: "Each card used up frightens every loose thing 4. Price: each costs 1 health." },
  feedback_loop: { name: "Feedback Loop", rarity: "boss", builder: "P-trophies", lean: "Volume", readAt: "cage turn end, noise", opening: false, probe: false, does: "As each turn starts, last turn's Loud lands again. Price: in the cage, every Loud lands twice (A3 r2, judge-bold B19)." },
} as const satisfies Readonly<Record<TrophyKey, TrophySkel>>;

/** The decided pool's trophies that wait on ask A3-run-trophies: written by no part until it lands. */
export const WAITING_TROPHIES = {
  bookmark: { name: "Ruth's Bookmark", rarity: "boss", ask: "A3-run-trophies", does: "Every card offered to you is at its better face. Price: each offer holds one card fewer." },
  house_account: { name: "House Account", rarity: "boss", ask: "A3-run-trophies", does: "The Shop shows two more cards. Price: each costs 3 more." },
  knitting: { name: "Bent Coin", rarity: "fence", ask: "A3-run-trophies", does: "The Shop takes a card out for half its price." },
  tea_cosy: { name: "Spare Pillow", rarity: "fence", ask: "A3-run-trophies", does: "Sleeping at a Rest room heals 15 more." },
} as const satisfies Readonly<Record<string, { readonly name: string; readonly rarity: TrophyRarity; readonly ask: string; readonly does: string }>>;


/** The starter (synthesis 5.0, unchanged): four Surprise!, three Put Up Bars, two Duck and Hello, Everybody!. */
export const STARTER: readonly (keyof typeof CARDS)[] = ["surprise", "surprise", "surprise", "surprise", "put_up_bars", "put_up_bars", "put_up_bars", "duck", "duck", "hello"];

// ---- statuses, marks and the pool's counts (synthesis 7; the fixer's F1 and F3) ---------------------------------------

/**
 * A status (core's, content/statuses.ts) or a mark (the cage's own state, drawn as a chip). `words` the card words that
 * put it on a thing; `byRule` what puts it on where no card does; `numbered` whether it is a count the fight keeps on the
 * screen (then its family declares a `CountDef`, LN172); `part` who builds its rule.
 */
export type MarkSkel = {
  readonly name: string;
  readonly kind: "status" | "mark";
  readonly part: Part;
  readonly words: readonly OpWord[];
  readonly byRule: string | null;
  readonly numbered: boolean;
};

export const MARKS = {
  cornered: { name: "Cornered", kind: "status", part: "P-marks", words: [], byRule: "a burst (rules.ts `burst`)", numbered: true },
  starstruck: { name: "Starstruck", kind: "status", part: "P-marks", words: ["star", "starLoose"], byRule: null, numbered: true },
  counted: { name: "Counted", kind: "status", part: "P-marks", words: [], byRule: "the cage, at each turn's start, for a boss that counts (rules.ts `turnStartRules`)", numbered: true },
  spooked: { name: "Jumpy", kind: "mark", part: "P-rules", words: ["spook", "spookLoose"], byRule: null, numbered: true },
  prize: { name: "A prize", kind: "mark", part: "P-rules", words: ["prize", "prizeAll", "prizeBack", "prizeAllBack"], byRule: null, numbered: false },
  hiding: { name: "Hiding", kind: "mark", part: "P-rules", words: [], byRule: "a thing's or its case's data (data.ts `hidersIn`)", numbered: false },
  creeped: { name: "Creeped Out", kind: "mark", part: "P-dread", words: ["creep", "creepLoose", "creepByFright", "copyCreep", "creepGrows", "creepGrowsNow", "creepLooseByNoise", "haunt", "hauntTwo"], byRule: null, numbered: true },
  guest: { name: "Special Guest", kind: "mark", part: "P-crowd", words: ["guest"], byRule: null, numbered: true },
  jittery: { name: "Jittery", kind: "mark", part: "P-marks", words: ["jitter", "jitterLoose"], byRule: null, numbered: true },
  on_camera: { name: "Gives Hype", kind: "mark", part: "P-show", words: ["onCamera", "onCameraLoose"], byRule: null, numbered: true },
} as const satisfies Readonly<Record<string, MarkSkel>>;

/** The pool's new counts on a fight's screen that are no thing's mark (synthesis 7): the cards used up this fight (P-giveaway, its core mechanic "used up"). */
export const POOL_COUNTS = {
  used: { name: "Used up", part: "P-giveaway", mechanic: "used up" },
} as const;

// ---- the routes and their spikes (synthesis 8.1, 8.3; the fixer's F5) -------------------------------------------------

/**
 * Each route's spike, as the synthesis's best deck of it names it at Act 2 (8.3): the count it scales on, the scalers that
 * read it (each grows with `count` by its `scales`), and the partners that make the spike (cards, and the trophies that
 * change its best maker). L124: a deck's power spike, with no narrow condition; B5.24-routes: arranged, its count one
 * the starter does not fill (LN297).
 */
export type SpikeSkel = { readonly count: ScalesCount; readonly scalers: readonly (keyof typeof CARDS)[]; readonly partners: readonly (keyof typeof CARDS)[]; readonly trophies: readonly TrophyKey[]; readonly part: Part };

export const SPIKES = {
  show: { count: "your Hype", scalers: ["unboxing", "crowd_barrier"], partners: ["turn_it_up", "hype_man", "go_viral", "megaphone"], trophies: ["biscuit", "ring_light"], part: "P-show" },
  volume: { count: "this turn's Loud", scalers: ["air_horn", "wall_of_sound"], partners: ["make_noise", "lights_out", "encore", "jump_scare", "mosh_pit"], trophies: ["popper", "whistle"], part: "P-volume" },
  dread: { count: "Chills on what is loose", scalers: ["flicker"], partners: ["under_bed", "overnight", "night_terrors", "cold_spot", "double_feature"], trophies: ["creepy_doll", "bedtime"], part: "P-dread" },
  crowd: { count: "things in the cage", scalers: ["packed_house", "head_count"], partners: ["pile_in", "bump", "plus_one", "last_one", "help_me_out", "squeeze_in"], trophies: ["clicker", "name_tags"], part: "P-crowd" },
  build: { count: "your bars", scalers: ["double_up", "rattle"], partners: ["scaffolding", "steel_bars", "measure", "check_locks", "cage_match"], trophies: ["toolbox", "padlock"], part: "P-build" },
  giveaway: { count: "cards used up this fight", scalers: ["bargain_bin", "warehouse"], partners: ["give_away", "gift_card", "prize", "free_samples", "last_to_leave", "giveaway"], trophies: ["gift_bag", "prize_wheel", "must_go"], part: "P-giveaway" },
} as const satisfies Readonly<Record<Route, SpikeSkel>>;

// ---- the split: parts that share no file -------------------------------------------------------------------------------

/**
 * Each part's paths (from the repository root; `**` any depth) and what it builds. No two share a path
 * (test/pool/contract.test.ts). The contract's own files (`CONTRACT_PATHS`) no part writes; `bible/**`, `game.json` and
 * `tsconfig.json` are the integrator's. A part that needs a change in a path not its own says so in its report: what,
 * where, why; the integrator makes it.
 */
export type PartSkel = { readonly paths: readonly string[]; readonly builds: string };

const G = "yard/games/beast";

export const CONTRACT_PATHS: readonly string[] = [
  `${G}/mechanics/types.ts`,
  `${G}/mechanics/cage/kind.ts`,
  `${G}/mechanics/cage/cards.ts`,
  `${G}/mechanics/cage/ops/family.ts`,
  `${G}/mechanics/cage/ops/index.ts`,
  `${G}/content/pool/skeleton.ts`,
  `${G}/test/pool/contract.test.ts`,
  `${G}/test/pool/kit.ts`,
];

export const INTEGRATOR_PATHS: readonly string[] = [`${G}/bible/**`, `${G}/game.json`, `${G}/tsconfig.json`, `${G}/test/plan.test.ts`, `${G}/test/promises.test.ts`, `${G}/test/rules-file.test.ts`, `${G}/test/story.test.ts`];

const family = (f: string, file: PoolFile): readonly string[] => [`${G}/mechanics/cage/pool/${file}.ts`, `${G}/mechanics/cage/ops/${f}.ts`, `${G}/test/pool/${f}.test.ts`];

export const PARTS: Readonly<Record<Part, PartSkel>> = {
  "P-rules": {
    paths: [
      ...["rules", "words", "value", "counts", "scales", "index", "port", "data", "tuning"].map((f) => `${G}/mechanics/cage/${f}.ts`),
      `${G}/mechanics/cage/pool/starter.ts`,
      ...["index", "fights", "map", "things", "intro", "keys"].map((f) => `${G}/content/${f}.ts`),
      `${G}/players/**`,
      `${G}/examples/**`,
      `${G}/variants/**`,
      ...["cage-check", "cage", "cards", "census-routes", "counts", "end-said", "examples", "forks", "game.soak", "game", "map", "pack", "pair", "paths", "pilot", "probes-r5", "probes-r7", "probes-r8", "probes-r9", "put-back", "refused", "rules", "scales", "value", "variants", "words"].map((f) => `${G}/test/${f}.test.ts`),
      `${G}/test/helpers/cage-fixture.ts`,
      `${G}/test/helpers/fake-room.ts`,
      `${G}/test/helpers/paths-fixture.ts`,
      `${G}/test/fixtures/**`,
      `${G}/test/pool/rules.test.ts`,
    ],
    builds:
      "the probe's words and trophies as the pool changes them: B1's data aside, B2 to B5's copies (Make Some Noise!, Louder!, Star Power, Scaffolding), B6 Starstruck's stacks (port and rule), B7 Jumpy's stacks, B8 Party Popper, B12 Everybody Back In's third, B14 The Bullhorn, the caps of synthesis 2 on the probe's trophies (The Old Padlock, The Padded Cage, The Stick of Chalk, Mixed Bag; the fixer's F1 and F10), the fixer's F4 copy rule on the probe's powers, the floors on the probe's readers (F2), the heads readers' words (9.2), TT-0.1, TT-0.2 and TT-0.4, the probe's trophies' words from data (TT-0.3); the new marks' chips in the view (with a graphics ask each); the offers' odds, the rare pity, a boss's rare offer and the opening's list (12.4); the six census decks (F8); the starter",
  },
  "P-marks": { paths: [...family("marks", "plain").slice(0, 2), `${G}/mechanics/cage/pool/marks.ts`, `${G}/content/statuses.ts`, `${G}/test/pool/marks.test.ts`], builds: "the plain finds, the marks, the cage's own cards and the variety card (synthesis 5.1 to 5.3, 5.11); the marks family's words (Jittery, Starstruck's readers, Cornered and the count answered, findAll, weld, hushNext, drawMore, spookLoose); the statuses' notes (F3)" },
  "P-show": { paths: family("show", "show"), builds: "the Show's cards (5.4) and words (On Camera, Live Stream, Going Live, Bodyguards, Superfan, Premiere Night); Running Commentary" },
  "P-volume": { paths: family("volume", "volume"), builds: "the Volume's cards (5.5) and words (Shake It Off, Stage Dive, Speaker Stack, Turn It Up, Mic Drop); Echo and Wall of Sound stay in hand (9.6)" },
  "P-dread": { paths: family("dread", "dread"), builds: "the Dread's cards (5.6) and Creeped Out whole (9.1): its words, the tick, its count, its worth; Creepy Doll, Broken Heater, Ice Pack, Night Light, Blackout Curtains, Found Footage" },
  "P-crowd": { paths: family("crowd", "crowd"), builds: "the Crowd's cards (5.7) and words: Special Guest and its number (9.2, F1), the heads readers, the chain; Velvet Rope, Funhouse Mirror, Collector's Shelf, Clown Car" },
  "P-clean": { paths: [`${G}/mechanics/cage/ops/clean.ts`, `${G}/test/pool/clean.test.ts`], builds: "the clean break (2026-12-22, Part 2b of the cards round): its words on the starter's, the plain finds', the marks', the Volume's and the Crowd's cards; Don't Flinch's dare is the dares' (mechanics/dare/clean.ts)" },
  "P-build": { paths: family("build", "build"), builds: "the Build's cards (5.8) and words: No Bar Wasted, Brace Yourself, Not You (F7), Barricade (F2), Cage Match, Deluxe Cage, Force It Shut (9.12)" },
  "P-giveaway": { paths: family("giveaway", "giveaway"), builds: "the Giveaway's cards (5.9) and words, the used-up count on the screen (9.8); Gift Bag, Donation Box, The Prize Wheel, Clearance Sale" },
  "P-turn": { paths: [`${G}/mechanics/cage/ops/turn.ts`, `${G}/mechanics/cage/box.ts`, `${G}/test/pool/turn.test.ts`], builds: "the words that read this turn and this hand, or carry something into the next turn (the cards round's 2a, 2026-12-22), on cards of the plain, show and dread files; the Cardboard Box's box" },
  "P-aims": { paths: [`${G}/mechanics/cage/ops/aims.ts`, `${G}/test/pool/aims.test.ts`], builds: "2026-12-22's round, part 2c: many aims at one thing, and the marks counted; its cards stay in the files they were in" },
  "P-foes": { paths: [`${G}/mechanics/cage/foes/**`, `${G}/test/foes/**`, `${G}/test/helpers/foe-fight.ts`], builds: "2026-12-22: what each common thing asks of him, a file a thing; it builds no card and no trophy" },
  "P-dares": { paths: [`${G}/mechanics/cage/pool/dares.ts`, `${G}/mechanics/dare/**`, `${G}/test/dare.test.ts`, `${G}/test/helpers/dare-fixture.ts`, `${G}/test/pool/dares.test.ts`], builds: "the dares (5.10), each opening with its bet; Stunt Mat (no first), Double or Nothing, Poker Chip, Prize Budget (the dare's halves in mechanics/dare/index.ts, the cage's in mechanics/dare/cage-side.ts)" },
  "P-trophies": { paths: [`${G}/content/relics.ts`, `${G}/mechanics/cage/trophies.ts`, `${G}/test/pool/trophies.test.ts`, `${G}/mechanics/cage/pool/nan.ts`, `${G}/test/pool/nan.test.ts`], builds: "The Shop's own cards (A5, LN538); every trophy's relic (names, rarities with boss and the Shop's own, core passives for Snack Bag, Clipboard, Sticky Note and Reading Glasses); the rules, words and worth of the trophies on the cage's shared counts (`TROPHIES` builder P-trophies)" },
};
