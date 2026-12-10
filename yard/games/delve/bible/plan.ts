// Delve's plan as data (DESIGN 6.1; T4's first step): what the mechanic stage decided, from section 17 of
// `docs/yard/delve/mechanic/synthesis.md` and its promises in 16.2. It is the one place the checks read the game's plan
// (`harness/cmd/check.ts` `planPath`); `mechanic.contract` reads it beside the two modules.
//
// No identifier here carries the title or the hook (LN12): the modules are `course` and `noise`.
//
// Counts are what the plan itself promises. The pool's, the relics' and the encounters' sizes are A3's to write here
// when it writes the pool; the harness's content plan is the target `content.counts` in `yard/harness/targets.ts`,
// and no number of a target is copied here.

import type { Plan } from "../../../harness/checks/types.ts";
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
 */
export const PROMISES = [
  "The course fires from left to right, laid cards and built things alike.",
  "A card's width is its only cost; there is no energy.",
  "\"Next\" is the block after a card's last block; an empty next block does nothing, and the forecast says so; so does a word for every block to the right with nothing there, and so do the cards a fight's end leaves unfired.",
  "\"Gains a tier\" lasts this Work, stacks, and has no top.",
  "A built thing keeps its block for the fight and fires at every Work, unless a card is laid over it on a full course; a Lampstone keeps its block only for the Work it is laid, then stands beside the course and still lights, in every place.",
  "Hits on Wren meet her Guard first, then her walls, the nearest the foes first; batter doubles on walls; reach passes them.",
  "The face is the last block; a digging card there digs if its tier reaches the seam and otherwise does as written; ore is paid as the fight closes and never taken back.",
  "Noise bills at a later turn's start: a tell at the next start, an arrival around a turn later, which acts a turn after it comes.",
  "One Work wakes one arrival, at the fight's noise level, and the rim shows it before Work.",
  "A won fight cancels what the noise had told; a written arrival still comes (rule 180).",
  "`noise` writes none of `course`'s state, and charges once.",
  "A spike stands, fires at every Work with no further act, adds one to a number with no top, and rings.",
  "The draw is two more than the course's blocks.",
  "Each place's dark does one thing, and a lampstone lights every foe, from its block or from beside the course.",
  "Everything heard goes on to the act's count: what was dug and what a spike rang.",
  "`progress` never falls.",
  "Each keeper's thing takes one thing off the King's side.",
  "A drystone wall at no health goes to the discard pile and frees its block; a spike that is a wall lies flat, keeps its block, takes no hit, and stands again when it next fires.",
  "A thing built on the last block covers the face.",
  "A fight's first hand holds up to two built things, in the shuffle's order.",
  "On the meadow a foe that stands unlit when it acts strikes past Guard, not past walls; a night thing in the dark shies once when a set-down light first falls on it.",
  "Struck Lode's ore is ore dug and not the seam's, and its ring is that ore falling.",
  "At the forge less ore than one plain seam holds raises one card one tier, up to the place's metal.",
  "A foe that snaps, struck by a card laid this Work while no wall stands on the course, snaps back at Wren at once for its number, which meets her Guard; a wall laid to the left of the hits turns every snap.",
  "Drive Home hits its size once for the first thing standing on the course as it fires, twice more for the second, three times more for the third (1, 3, 6, 10 sizes), and never less than once; nothing else adds to it, and Temper does not raise it.",
  "A full course always leaves a way to clear a block: when no block is free, a card may be laid over a thing that stands, which goes to the discard pile.",
  "The dark hides a foe's next move and never the order of its moves.",
] as const;

export const plan: Plan = {
  source: "yard/games/delve/bible/plan.ts",
  counts: {
    acts: 3,
    places: 3,
    // The recurring cast and the three bosses, as the story (bible/story.ts) names them.
    people: story.cast.length,
    bosses: story.cast.filter((p) => p.role === "boss").length + story.cast.filter((p) => p.role === "villain").length,
    archetypes: 4,
    spikes: 4,
    seamsPerFight: 1,
    promises: PROMISES.length,
  },
  mechanics: { defining: "course", risk: "noise" },
  // Section 7: five systems; the first four multiply inside one Work.
  growth: [
    "the course's length: four, five, six blocks by place, and props in a fight",
    "the ladder: a card's tier, raised at the forge, the last step a jump",
    "the row: next and to the right, fire twice and gain a tier",
    "what stands: walls, cairns, hones and spikes firing at every Work, and the starter's hit that grows with each thing standing, each worth more than the last",
    "keepsakes and the house",
  ],
  archetypes: ["edge", "mason", "lamplight", "lode"],
  // The house's services (story 6.2): the bunk, Keld's forge, Tansy at the door, and one thing built on the house an act.
  hub: ["the bunk", "the forge", "Tansy at the door", "the thing built on the house"],
  promises: [...PROMISES],
};
