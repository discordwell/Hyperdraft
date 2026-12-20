# A4 r3 p0 author-act-two: notes

- Start. Lane: the gameplay lane (from `pnpm yard stage where A4 --game delve`), branch yard/delve/A4 at 4306f935f, clean.
  Scratch: this seat's (from `pnpm yard stage scratch`).
- Late notes read: LN1..LN491. LN482 gives this seat: act two read once against the rows; the Cairns' offer without
  Drive Home and the other roads' ties (LN464, LN477); the bridges between roads (LN467, LN468, LN479). LN491: a new
  card or trophy gets its drawing from the voxel models under `client/skin`, never a picture file.

## 08:50 facts at 4306f935f, the plan

- LN464/LN477, read: no offer reads the deck. Core `rollOffer` (run/rewards.ts) draws from every common, uncommon and
  rare card by the run's seed and key; the Trader (run/fence.ts) the same; Keld's bench (content/map.ts `BENCH`) always
  lists the Cairn; the first morning (content/seeds.ts `OPENING`) lists the six scalers, Drive Home among them. No card,
  relic or rule makes a road's cards wait on its scaler. The lab's pool-seen (300 Hard runs, greedy rung): the Cairn is
  shown in 76% of runs (57% by Act 1's end), Drive Home in 62% (53%). The one place the cairn road comes only as its
  scaler is the first morning. Plan: a test that offers do not read the deck (same seed, with and without Drive Home),
  and every road's cards reach a deck without its scaler; the report card by card; an ask to the owner on the first
  morning (the one reading of his words the code does not already meet).
- Note for author-act-three (events, LN469): Keld's bench is where 68% of runs see the Cairn. If the bench becomes an
  event with a cost, the Cairn is shown less; say so in the report.
- LN467/LN468/LN479, bridges. Built today: Waymark (a Cairn that is a light). Plan: (1) Lamp Niche as given (LN468): a
  move, no longer standing and no longer a light itself; each wall on a block beside it holds a light while it stands
  (`Built.lamp`, counted in the one count of light, shown on the wall); the next card still gains a tier. (2) One Cracks
  bridge, Cairns and Cracks (LN136: the Cairn road something more to decide late): a Cairn that cracks the front foe by
  the Cairns standing. Then the three numbers (road A alone, road B alone, the two on the bridge), small seed count.
- Act two: no row from LN464 names it. Its optional steps that pay a card (a2.moss, a2.ravine, a2.scaffold) are story
  records (no story pages are played); events are author-act-three's.

## 09:25 Lamp Niche built as given (LN468), checkpoint a180dba97e3c (14 files)

- Late notes read again: last LN491, nothing new for this seat.
- Lamp Niche is a move now (content/pool/lamplight.ts): op `lampWalls` (mechanics/course/ops/lights.ts) gives each wall
  on a block beside it a light that stays while the wall stands (`Built.lamp`, mechanics/types.ts), and the next card
  still gains a tier. A wall laid on the block after it in the same Work takes the light as the Work builds it
  (work.ts `build`, `WorkScratch.lampAt`). The light counts in the one count of light (ops/counts.ts standingWeight,
  `lightStands`), the leaf prices it as a light standing (value.ts), the view and the wall's chip show it
  (index.ts, client/course.tsx `LAMP_WORDS`), event words (words.ts "lamped"), cue none (audio/cues.ts).
- Tests: test/pool/lamplight.test.ts (five on the niche, words exact), leaf.test.ts uses Moonstone as the standing light.
  Typecheck clean (game, client, client/test). vitest test/pool + act2 + reminder-words + words + value + rules + work +
  course: 25 files, 697 passed.
- Left out of the checkpoint: content/pool/skeleton.ts. It holds my niche line and author-act-one's uncommitted
  Spalling Hammer lines; a checkpoint takes whole files, so it goes once their quarry.ts is in, or with mine at the end.

## 09:40 LN464/LN477: offers untied, held by a test; checkpoint 1b1160be4404

- Late notes read again: last LN491.
- test/pool/offers-untied.test.ts (9 tests): the starter holds no scaler; for each of the six roads, a deck holding its
  scaler gets the same 600 reward rolls and Trader stocks as one without; the Cairn and every card that counts as one
  are offered to a deck without Drive Home; every road partner is a reward card seen in the rolls, or on Keld's bench.
  Teeth: in the scratch snapshot (tree/, HEAD + my skeleton line) a planted tie in core rewards.ts (the Cairn only to a
  deck holding Drive Home) fails 2 of the 9; with it out, 9 pass. The lane itself cannot load content/index.ts just now:
  author-act-three's map.ts is half written (EVENT_SAYS), so my runs use the snapshot.
- Card by card (scratch readers.txt, from the data): every partner does something alone, but Set the Foot (it only counts
  as a Cairn; four cards other than Drive Home read Cairns) and Mother Lode (only Burst the Vein reads ore beyond: alone
  it does nothing, value.ts prices it at 0 without Burst). Neither waits in the offers.
- Ask A4-first-morning to the owner: the first morning gives the cairn road as Drive Home only. Until his row, it stays.
- author-act-three is making Keld's bench an event for gold (map.ts, events.ts). The bench was where most runs saw a
  Cairn; with a price on it, fewer will. Said in the report.

## 10:05 Wedge Cairn, the third bridge (LN467: Cairns and Cracks); measuring

- Late notes read again: last LN491.
- Built (not yet checkpointed): content/pool/cairn.ts `wedgecairn` (uncommon; stands, feeds cairn, status(front, cracks,
  M) at every Work: Standing Stone's shape with Cracks for Guard). Words: "Stays on its block. The front foe gains 5
  Cracks. It counts as a Cairn. Width 1." skeleton.ts: POOL line, ROAD_POOL partners of cairn and quarry, Cracks
  appliedBy. bible/plan.ts 106 cards; test/pool/contract.test.ts 106 (41/43/22). client/skin/cards.ts recipe
  ["fell","stands",I.iron,"spike"] from the models (LN491). test/pool/cairn.test.ts: feeders and words lists, two tests.
- The three bridges then: Waymark (Cairns, lights; was there), Lamp Niche (lights, walls), Wedge Cairn (Cairns, Cracks).
  Every road has one.
- Shared files: skeleton.ts, plan.ts, contract.test.ts hold author-act-one's Spalling Hammer lines too (their quarry.ts
  is in at be7f4f834); client/skin/cards.ts holds author-act-three's event pictures, half written, so I leave it to them
  or the stage's end.
- In the lane the client suite fails in fixtures.test.tsx and between.test.tsx (no frame bench, the run page offers no
  way on): the bench is an event now (author-act-three, map.ts). In my snapshot (HEAD + my edits) the whole client
  suite passes, 28 files, 601 tests. The game suite in the snapshot: 3 failures (value "blind to the wave", noise "own
  price of ore", game.test contract), and the same tests fail in a snapshot of the round's base 4306f935f, while the
  value one passes in the lane: they are the snapshot's, not the change's.
- Measuring (scratch sims/arms.sh): 100 Hard dev runs an arm, t2 + run-policy, --draft none, starter plus 8 cards.

## 10:50 measured; Wedge Cairn checkpointed d012b0d8373f; art handoff written

- Late notes read again: last LN491.
- The bridges' numbers (scratch sims/, summary.py; 100 Hard dev runs an arm, t2 + run-policy, --draft none, starter
  plus 8 cards; won / mean encounters):
  base 22 / 9.70. Lamp Niche: lights 9 / 9.35, walls 80 / 13.50, across on the niche 23 / 11.59, across without it
  (Glowworm Jar and Gate Hurdle in the niches' places) 35 / 13.22. Paired: niche - lights +2.24 [+1.71, +2.77];
  niche - walls -1.91 [-2.35, -1.47]; niche - without -1.63 [-2.05, -1.21].
  Wedge Cairn: cairns 96 / 13.29, cracks 54 / 12.78, across on two Wedge Cairns 32 / 11.87, across without (Standing
  Stone and Drill the Line in their places) 42 / 12.22. Paired: - cairns -1.42 [-2.02, -0.82]; - cracks -0.91
  [-1.38, -0.44]; - without -0.35 [-0.81, +0.11].
- Read: LN479's bar is not met by either bridge on this measure. A deck split across two roads loses to a one-road deck
  (the scalers grow with the square of their count: rise(n)), and a one-card bridge does not make it up. The player lays
  Wedge Cairn at 91% of the turns it holds one (alive), Lamp Niche at 14% (Glowworm Jar 23%). For A6 (tuning) and the
  owner's standing rule: the cairn deck wins 96 and the walls deck 80 of 100 with no reward taken.
- Checkpoint d012b0d8373f (5 files): cairn.ts, cairn.test.ts, skeleton.ts, plan.ts, contract.test.ts (the last three
  carry author-act-one's Spalling Hammer lines too; their quarry.ts is in at be7f4f834). client/skin/cards.ts (my
  Wedge Cairn recipe) is left with author-act-three's event pictures, half written.
- pnpm art:handoff --game delve (from the lane's yard/, out to run/): 2 added, card.delve_spalling and
  card.delve_wedgecairn; 0 dropped, 0 renamed, 0 reworded.
- Act two read once against LN464 to LN491: most of its fights bring a second wave as the room clears, LN466's case,
  which author-act-one's core enemyArrived mends for every act; its finds (chalk, camp) are events in author-act-three's
  pool now. Nothing in act two's own content for this seat.
