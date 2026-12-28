// Delve's plan as data (DESIGN 6.1; T4's first step): what the mechanic stage decided, from section 17 of
// `docs/yard/delve/mechanic/synthesis.md` and its promises in 16.2. It is the one place the checks read the game's plan
// (packages/lint); `mechanic.contract` reads it beside the two modules.
//
// No identifier here carries the title or the hook (LN12): the modules are `course` and `noise`.
//
// Counts are what the plan itself promises. The pool's, the relics' and the encounters' sizes are A3's to write here
// when it writes the pool; the harness's content plan is the target `content.counts` in `yard/harness/targets.ts`,
// and no number of a target is copied here.

import type { Plan } from "../../../packages/lint/src/types.ts";
import { SCALES } from "../mechanics/course/scales.ts";
import { story } from "./story.ts";

/**
 * Section 16.2's promises, in order: promise N is `PROMISES[N - 1]`. A test names each by its number ("promise 7").
 * T5 r1 closed the forks (bible/forks.json `settled`; the run's results/T5/r1/p1/triage.md) and rewrote the promises they
 * changed: 5 (fell-light's lamp-free), 6 (walls' guard-first), 18 (fell-turn's flat-wall-leaves) and 23 (dig-price's
 * forge-cheaper). Fork spike-bill stays open as the variant ring-and-a-half (variants/). T5 r2 (LN27, the meadow's first
 * minute) added 24 and 25 with the starter's Drive Home and the meadow's snapping wolves (the run's
 * results/T5/r2/p0/fixer.md). T5 r3 (LN32) changed 5 and 24 and added 26: a full course leaves a way to clear a block,
 * and a snap meets Guard (the run's results/T5/r3/p0/fixer.md). T5 r4 widened 3. T3 round 3 renamed the world (LN48,
 * LN50) and rewrote 5 (a Lampstone leaves its block in every place), 14, 17 and 25, and added 27 (rule light.order,
 * LN53); T3 round 4 rewrote 25 again (Drive Home's count, LN44, LN62). T4 round 3 wrote them here (2026-12-10).
 * T3 round 5 rewrote 12 and 25 and added 28 to 32 (the three roads, LN44, LN71); T3 round 6 rewrote 20, 28, 29 and 31
 * and added 33 and 34 (LN72); LN92 (the module stage's five changes to round 6, 2026-12-11) rewrote 29 (Temper's wait is
 * a fork's arm, LN74), 33 (Light the Room and Struck Lode are offered, and Light the Room leaves its block, LN78, LN80,
 * LN87, LN88) and 34 (LN84's test; LN75), and 5 says what stands beside the course. T4 round 4 wrote them here. Its
 * fixer (2026-12-11) rewrote 5 and 33 by LN99 (Light the Room keeps its block, measured against LN88) and 20 by LN98
 * (Light the Room and Struck Lode are not dealt first). T5 r8's fixer (2026-12-11; the run's results/T5/r8/p1/fixer.md)
 * rewrote 5 and 33 again (Light the Room leaves its block after the Work it is set, its retune on LN109's starter, LN88,
 * LN102), 28 (the hand lifts the walls, 2026-12-22) and 29 by fork temper-step (two-a-step), and
 * 34 with its reading. A3 r1's integrator (2026-12-12; synthesis 12.4, the referee's findings 3 and 7) rewrote 4 (Hone's
 * kept tier), 5 and 12 (Temper keeps its block; Light the Room reads the lights), 13 (the found cards' draw), 18 (a wall
 * that lies flat), 20, 25 (separate hits), 28 (every Fold counts; every wall), 29 (Temper as B1), 32 (the
 * counts that rise) and 33 (Light the Room as LN167 R2 left it).
 */
export const PROMISES = [
  "The cards activate from left to right, laid cards and built things alike.",
  "A card's width is its only cost; there is no energy.",
  "\"Next\" is the block after a card's last block; an empty next block does nothing, and the forecast says so; so does a word for every block to the right with nothing there, and so do the cards a fight's end leaves unfired.",
  "\"Gains a level\" lasts this Work, stacks, and has no top; a level a card gains as it activates (Hone, Heirloom) and the marks Smith's Mark has tools leave on a block last the fight.",
  "A built thing keeps its block for the fight and activates at every Work, unless a card is laid over it on a full course; Temper keeps its block for the fight; a thing set beside the course (a Lampstone, a Glowworm Jar, Light the Room) keeps its block only for the Work it is laid, then stands beside the course, in every place, where a light still lights.",
  // 2026-12-22: but for the two cards whose words turn it round (Get Behind the Wall, Gatepost).
  "Hits on Wren meet her Guard first, then her walls, the nearest the foes first; batter doubles on walls; reach passes them; a card that changes this says so on its face.",
  "The face is the last block; a digging card there digs if its level reaches the seam and otherwise does as written; ore is paid as the fight closes and never taken back.",
  "Noise bills as the Work that made it ends: who sleeps by the seam comes in, and acts a turn after it comes.",
  "One Work wakes one arrival, at the fight's noise level, and the hollow by the seam shows it before Work.",
  // 2026-12-22 (dig on): it cancelled it before, so the last Work's dig was free.
  "What the winning Work woke goes on to wait with the act's boss; a written arrival still comes (rule 180).",
  "`noise` writes none of `course`'s state, and charges once.",
  "A spike stands or is set beside the course, rings, and has no top. Struck Lode activates at every Work with no further act and adds one to its number. Ring Wall and Light the Room read a count and never grow with the Works that pass; Temper lifts more each Work it has stood.",
  "The draw is two more than the course's blocks, and one more for every four different cards found on the way.",
  "Each place's dark does one thing, and a lampstone lights every foe, from its block or from beside the course.",
  "Everything heard goes on to the act's count: what was dug and what a spike rang.",
  "`progress` never falls.",
  "Each keeper's thing takes one thing off the King's side.",
  "A wall at no health goes to the discard pile and frees its block; a spike that is a wall, and a wall whose card says it lies flat, lie flat, keep their block, take no hit, and stand again when they next activate.",
  "A thing built on the last block covers the face.",
  // T5 r9 (2026-12-11; looker-first-timer F3; LN88, LN90): no light that lights nothing. 2026-12-23, as asked: no spike comes first any more, in
  // every fight but the run's first.
  "A fight's first hand holds up to two built things, the first two in the shuffle's order, Ring Wall among them as a wall, and no light where it would light nothing; Temper, Light the Room and Struck Lode come as any other card. In the run's first fight the two cards the first morning gave come first instead.",
  "On the meadow a foe that stands unlit hides its next move, and Guard meets its hits as any other's; a night thing in the dark shies once when a set-down light first falls on it.",
  "Struck Lode's ore is ore dug and not the seam's, and its ring is that ore falling.",
  "At the forge less ore than one plain seam holds raises one card one level, up to the place's metal.",
  "A foe that snaps, struck by a card laid this Work while no wall stands on the course, snaps back at Wren at once for its number, which meets her Guard; a wall laid to the left of the hits turns every snap but the Den Mother's.",
  "Drive Home hits its size once, and once more for each step of the Cairns standing on the course as it fires: with c Cairns, 1 + c(c+1)/2 hits, each its own, on the foe in front as it lands. Nothing else adds to it, and Temper does not raise it.",
  "A full course always leaves a way to clear a block: when no block is free, a card may be laid over a thing that stands, which goes to the discard pile.",
  "The dark hides a foe's next move and never the order of its moves.",
  // T5 r10 (2026-12-11, the fixer; LN111): the Fold that does not count rings nothing, as a second Temper does not.
  "While Ring Wall stands, each card laid just left of a wall heals it w(w+1)/2 times the Fold's size, and never less than once, at each time, w the other walls standing, and each card laid just right of a wall has it strike the front foe for as much, and for nothing the wall gains; every Fold standing counts, what each gives adds up, and each rings.",
  // A3 r2 (bold R1; LN297, LN301): a card works an edge and no metal does. A4 r2 (2026-12-18; LN449, LN456): no card
  // marks an edge (`temperBar` "every").
  // 2026-12-23: one step by Temper's own metal, however many edges are there (`temperShape` "same"), and more for each Work it has stood
  // (`temperGrows`).
  "Temper stands on its block for the fight; at every Work every tool to its right, whatever its metal and however many there are, activates s + gw levels higher, s and g by Temper's own metal (1 and 1 at wood and at stone, 2 and 3 at bluesilver, 4 and 6 at lake-iron, 8 and 12 at roots-metal) and w the Works it has stood before this one, none in the Work it is set; no rule forbids a first-Work kill; every Temper standing lifts and their lifts add up; it rings only in a Work it lifts a tool.",
  "The forecast shows each tool at the level it will activate, Temper's lift in it, before Work.",
  // A3 r2 (2026-12-17; LN334, LN362, ask A3-seeds): three of the six roads' scalers, drawn by the run.
  // 2026-12-22 (BRIEF 5.95): each with a card that feeds it.
  "On the first morning Keld offers three pairs and Wren takes one: three of the six roads' scalers (Drive Home, Ring Wall, Temper, Light the Room, Burst the Vein, Crack It Open), each with one of the three cards that feed it, all drawn by the run.",
  "Doing a thing twice is better than doing it once: the Cairns', the walls', the tools' and the lights' counts rise, so the second of a kind adds more than the first, and the third more again.",
  // The A3 r1 fixer (2026-12-12; bold.spike-proved): Light the Room is no light, so it counts only the lights beside it.
  // A3 r2 fixer (the referee's F18): it reads the lights standing (the true-text C10), not those set this fight.
  // A4 r2 (2026-12-18, LN442, the owner: "it should, itself, count as a light source"): it is a light again, lit beside
  // the course for the rest of the fight, and counts in the lights lit as every light does.
  "Light the Room and Struck Lode are offered as rewards; Light the Room is a light: it holds its block only for the Work it is set, then stands beside the course still lit for the rest of the fight, where it rings at every Work, lifts the next card a level (on block 1, from beside the course), and lifts every card laid a level for each step of the lights lit, itself among them, from the third.",
  "A road is built during the run: for each road, a deck that takes rewards other than copies of its own kind wins more Hard runs than its first-morning card with no reward taken; no test fails a road because more copies of its own kind do not lift it.",
  // A3 r1 (the integrator, 2026-12-12; synthesis 12.4's added promises, L52-examples): the pool's own, each shown by
  // the test its title names.
  "Cracks never fall by themselves: each foe loses its Cracks in health as its turn starts, and its Guard does not stop it.",
  // A3 r2 (the true-text C10): the count reads the lights standing, not a tally of those set. A4 r2 (2026-12-18, LN444):
  // one count for light, the lights lit, which every card that makes or reads a light uses and the fight page shows.
  "A light counts where it stands, on the course or beside it, in the one count of lights lit, which every card that makes or reads a light uses and the fight page shows.",
  "A thing that counts two counts two.",
  "Landslide throws every Cairn standing down to the discard pile and frees their blocks.",
  "No reward offer holds a card of the starter's kinds.",
  "A boss offers rare cards only, and each common shown raises the next card's chance of a rare until one is shown.",
  "The course has no top: a prop always adds its blocks.",
] as const;

export const plan: Plan = {
  source: "yard/games/delve/bible/plan.ts",
  counts: {
    acts: 3,
    places: 3,
    // The recurring cast and the three bosses, as the story (bible/story.ts) names them.
    people: story.cast.length,
    bosses: story.cast.filter((p) => p.role === "boss").length + story.cast.filter((p) => p.role === "villain").length,
    // A3 r1 synthesis (2026-12-12; the run's results/A3/r1/p0/synthesis.md): six archetypes, each a road whose scaler
    // reads a count the player lays (cairn: Cairns standing; mason: walls; edge: edges; lamplight: lights set;
    // lode: ore dug; quarry: Cracks on foes). The pool's sizes are the decided pool's, every one a draft number; the
    // harness's content plan is the target `content.counts`.
    archetypes: 6,
    roads: 6,
    // The spikes: Ring Wall, Temper, Light the Room, Struck Lode.
    spikes: 4,
    // The first morning's offers (content/seeds.ts): three of the six scalers, drawn by the run's key (bold B10; ask
    // A3-seeds, A3 r2), each with a partner (2026-12-22). The players' measured seeds stay the three roads' (content/seeds.ts `SEEDS`).
    seeds: 3,
    seamsPerFight: 1,
    promises: PROMISES.length,
    // Reward cards, the starter's six kinds and Hard's Rubble not among them. A3 r2: three of the four that waited on asks
    // are in (LN359: Hunker Down, Drop Your Guard, Break Guard) and Hook is held out (`unfired`), and the Anvil is added (bold R2):
    // 100 dealt and Hook, 101 (the A3 r2 referee's F18). A4 r2 (2026-12-18, the owner's LN452): three starters of Cracks,
    // Starter Crack, Drill the Line and Freeze and Thaw, 104. A4 r3 (2026-12-19, the owner's LN465): Cracking Hammer, a
    // common that hits and cracks, 105. A4 r3 (2026-12-19, LN467, LN479): Wedge Cairn, an uncommon bridge of the Cairns and
    // the Cracks, 106. 2026-12-24: ten that were another card with another number are offered no more, 96, and six
    // that ask what no card asked come in: Is That All?, Put It Back, Burn That Bridge, Runaway Cart, Throw It a Bone and See You Downstairs, 102.
    cards: 102,
    // ADDENDUM-12 part 2 (2026-12-19; LN538, LN546): Tansy's own cards, sold on the trader's second shelf alone and never
    // a reward (content/pool/trader.ts); each joins two roads no card of the pool joined.
    traderCards: 8,
    // A3 r2 fixer (the referee's F7; LN362): Frost Wedge, the eleventh boss keepsake: 55. 28 December 2026: Long Handle,
    // Clay Mould, Tortoise, Straw Bale and Early Supper, 60.
    relics: 60,
    // Rise (foes and Wren), Ravenous, Cracks, Undermined, Blinded.
    statuses: 5,
  },
  mechanics: { defining: "course", risk: "noise" },
  // LN94 (2026-12-11): for each count `course.scales` names, the words a card's own text says it grows with it, read off
  // the cards as they are worded since 2026-12-23 (course/words.ts), for the gate `mechanic.scales-said`.
  scalesSaid: {
    [SCALES.cairn]: /per Cairn|with (?:each|one) Cairn|your Cairns/,
    // Ring Wall says what it gives with no other wall; that more walls give more is its words' tip (wiki/terms.ts `fold`).
    [SCALES.wall]: /per wall|beside walls: left heals \d+/,
    // Tool on Tool's cards of the hand by the tools side by side (A4 r2, LN456).
    [SCALES.edges]: /per tool you lay this turn\b|for each tool laid/,
    [SCALES.oreDug]: "per ore dug this fight",
    [SCALES.toppled]: /each hits for their total health/,
    [SCALES.turns]: /(?<!Wall \d+), \+\d+ each turn|and \d+ more each turn/,
  },
  // Section 7 and 17.2, and the pool (A3 r1 synthesis, 2026-12-12): seven systems; the first five multiply inside one
  // Work.
  growth: [
    "the course's length: four, five, six blocks by place, and props and keepsakes in a fight, with no top",
    "the ladder: a card's level, raised at the forge, the last step a jump",
    "the row: next and to the right, activate twice and gain a level",
    // A3 r2 fixer (the referee's F18): the counts as the pool now reads them.
    "what a road counts: the Cairns standing for Drive Home, the walls standing for Ring Wall, the Works Temper has stood, the lights lit for Light the Room, the ore dug this Work and what was dug before it beyond the seam's own for Burst the Vein, the Cracks that Crack It Open doubles, each count rising",
    "the statuses: Rise on every hit, Undermined on every hit taken, Cracks at every foe's turn and never falling",
    "the draw: one card more each turn for every four different found cards in the deck",
    "keepsakes and the house",
  ],
  // A3 r2 fixer (the referee's F5; B5.24-routes, LN44): the roads the routes measure reads with no arranged route, and
  // why. The lode's route is Struck Lode's, which starts by itself and is kept as built (LN80, `kept`): Burst the Vein
  // rides it, since the ore beyond the seam's own comes a dig or two a Work. The quarry's Crack It Open and the lode's
  // diggers make noise, and the routes measure's fights scale the foes the noise wakes with the rest (every foe's health
  // ten times), so a mark costs its pilot ten times what it costs in play and it lays no noisy card: Crack It Open laid
  // in 0 of 70 hands that held it, and in 34 of 70 with the woken foes at their own health (ask A3-stress-arrivals).
  archetypes: ["cairn", "edge", "mason", "lamplight", "lode", "quarry"],
  // The house's services (story 6.2): the bunk, Keld's forge, Tansy at the door, and one thing built on the house an act.
  hub: ["the bunk", "the forge", "Tansy at the door", "the thing built on the house"],
  promises: [...PROMISES],
  // LN80 (the owner, 2026-12-11): "Struck Lode stays as it is: weak in a fight and sound as a source of ore". LN226 and
  // ask A3-kept-verdict (2026-12-17, A3 r2): the bold checks list its faults apart with the row.
  kept: { delve_lode: "LN80" },
  // The integrator (A3 r1, 2026-12-12; the referee's finding 16): the decided cards and keepsakes held out of the pack
  // until a harness ask lands, each with the ask; no player is offered one, so none fires. content.fire-census reads it.
  unfired: {
    // A3 r2: core's moveEnemy moved a foe with no event, and the fire census's Tier 0 check read a step's events not
    // adding up to its state on 85 of 114 steps that laid Hook. 2026-12-22: ask A3-move-foe-event is answered.
    delve_hook: "held out of the pool since ask A3-move-foe-event; core says `moved` since 2026-12-22, so it can come in when the pool takes a card",
    delve_stick: "held out until ask A1-bread: nothing in the run counts bread",
    delve_luckystone: "held out until ask A3-run-keepsakes: no relic hook leans a card offer",
    delve_ledger: "held out until ask A3-run-keepsakes: no relic hook prices the trader's removal",
    delve_ration: "held out until ask A3-run-keepsakes: no relic hook sizes a rest",
    delve_scale: "held out until ask A3-run-keepsakes: no relic hook prices the trader",
    delve_tongs: "held out until ask A3-bench-keepsakes: no relic hook changes what Keld's bench gives",
    delve_goodstone: "held out until ask A3-bench-keepsakes: no relic hook changes what Keld's bench gives",
  },
};
