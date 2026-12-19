# A4 r3 p0 author-act-two

Seat: author, lens act two, round 3. My parts, from LN482: read act two once against the rows; offer the Cairns without
Drive Home, and check the other roads for the same tie (LN464, LN477); build the bridges between roads (LN467, LN468,
LN479).

Checkpoints of unit `author-act-two`:

- a180dba97: Lamp Niche, 14 files.
- 1b1160be4: the offers test, 1 file.
- d012b0d83: Wedge Cairn, 5 files.

Three shared files went in whole: `content/pool/skeleton.ts`, `bible/plan.ts` and `test/pool/contract.test.ts`. They
also hold author-act-one's Spalling Hammer lines, whose kind was already checkpointed in be7f4f834. My Wedge Cairn
picture recipe is in `yard/games/delve/client/skin/cards.ts`, which is not checkpointed. That file also holds
author-act-three's half-written event pictures, so it goes in with their work or at the stage's end.

## Done

### Lamp Niche, built as the owner gave it (LN468, LN479)

The owner's example: "lamp niche makes it that adjacent walls gain a persistent light (instead of staying)". It is built
as given, and the dated comment quotes it.

- The card. Lamp Niche is now a move: it keeps no block and is not a light itself. Each wall on a block beside it holds
  a light while it stands, for the rest of the fight. The next card still gains a tier. Its words: "The walls beside it
  hold a light for as long as they stand. The next card gains a tier. Width 1."
- The rule. A wall already standing beside it takes the light when the niche fires. A wall laid on the next block in
  the same Work takes the light as the Work builds it, so "Wall, Lamp Niche, Wall" lights both walls. A wall lying flat
  gives no light. A wall that breaks or is thrown down takes its light with it. A wall holds one light, however many
  niches stand beside it.
- The count. The light counts in the one count of light (`mechanics/course/ops/counts.ts`, `lightsLit`, LN444), so
  every foe is lit, and Light the Room, Lamp in the Eyes, Bright as Day and Mirror Stone all read it. The leaf prices
  it as a light standing (`mechanics/course/value.ts`).
- What shows. The wall's chip shows the lamp glyph, and its tip says what the light is and when it goes dark
  (`client/course.tsx`, `LAMP_WORDS`). The log gains an event, "lamped" (`mechanics/course/words.ts`). The niche's
  op line in the client is `client/ops/lights.tsx`.
- Code. The op is `lampWalls` in `mechanics/course/ops/lights.ts`. `Built.lamp` is in `mechanics/types.ts`, and the
  same-Work case is `WorkScratch.lampAt` in `mechanics/course/work.ts`.

### Wedge Cairn, a third bridge: the Cairns and the Cracks (LN467, LN479)

Wedge Cairn is a new uncommon (`content/pool/cairn.ts`). It stays on its block, gives the front foe M Cracks at every
Work, and counts as a Cairn. It is Standing Stone's shape, with Cracks in place of Guard. Its words: "Stays on its
block. The front foe gains 5 Cracks. It counts as a Cairn. Width 1."

It is a partner of both Drive Home and Feather and Plug (`ROAD_POOL`), and it is listed among the cards that start
Cracks. The plan now counts 106 reward cards: 41 common, 43 uncommon, 22 rare. Its picture is built from the voxel
models, a Cairn with the wedge it drives (LN491), with no picture file.

With it, every road has at least one bridge:

| Bridge | Roads joined | Status |
|---|---|---|
| Waymark | Cairns, lights | was already in the pool |
| Lamp Niche | lights, walls | new this round |
| Wedge Cairn | Cairns, Cracks | new this round |

### The bridges' numbers (LN479)

- Setup: 100 whole runs per arm on Hard, on the dev seeds, paired by seed. The player is the reference player (t2 with
  the fitted run policy). No card is taken at a reward (`--draft none`), so each arm is the starter plus 8 named cards.
  The script is in my scratch folder (`sims/arms.sh`).
- Reading the table: "on the bridge" holds half of each road plus two bridge cards. "Without" is the same two-road deck
  with two other cards from the two roads in the bridge cards' places: a Glowworm Jar and a Gate Hurdle for Lamp Niche,
  a Standing Stone and a Drill the Line for Wedge Cairn.
- The bare starter wins 22 runs of 100, with 9.70 encounters.

| Bridge | Road A alone | Road B alone | On the bridge | Without |
|---|---|---|---|---|
| Lamp Niche | lights: 9 won, 9.35 enc. | walls: 80 won, 13.50 enc. | 23 won, 11.59 enc. | 35 won, 13.22 enc. |
| Wedge Cairn | Cairns: 96 won, 13.29 enc. | Cracks: 54 won, 12.78 enc. | 32 won, 11.87 enc. | 42 won, 12.22 enc. |

Paired encounter gains (mean, 95% interval):

- Lamp Niche: against lights +2.24 [+1.71, +2.77]; against walls -1.91 [-2.35, -1.47]; against without -1.63
  [-2.05, -1.21].
- Wedge Cairn: against Cairns -1.42 [-2.02, -0.82]; against Cracks -0.91 [-1.38, -0.44]; against without -0.35
  [-0.81, +0.11].

What the numbers say:

- Neither bridge meets LN479's bar on this measure. A deck split across two roads loses to a deck on one road, and a
  bridge card does not close the gap.
- The likely cause: each road's scaler grows with the square of its count. Drive Home and Raise the Fold pay rise(n),
  so half the count gives much less than half the pay.
- Wedge Cairn is alive. The player lays it on 91% of the turns it holds one.
- Lamp Niche is laid on 14% of the turns it is held, against 23% for Glowworm Jar. So its deck may be measured below
  its best play (LN90).
- A road that is strong and one-dimensional is a fault by the owner's standing rule. With no reward taken, the Cairn
  deck wins 96 runs of 100 and the walls deck 80.

Both go to the tuning stage, which LN479 says measures this in full.

### The Cairns are offered without Drive Home, and no road waits on its scaler (LN464, LN477)

No card offer reads the deck. Rewards (core `run/rewards.ts`, `rollOffer`) and the Trader (`run/fence.ts`) draw from
every common, uncommon and rare card by the run's seed and key alone. So a deck without Drive Home is offered the
Cairns exactly as a deck with it is. The same holds for every road's cards and its scaler. Keld's bench lists the Cairn
whatever the deck holds.

`yard/games/delve/test/pool/offers-untied.test.ts` holds this:

- The starter holds no scaler.
- For each of the six roads, a deck that holds the scaler gets the same 600 reward rolls and Trader stocks as a deck
  without it.
- A deck without Drive Home is offered the Cairn and every card that counts as one.
- Every road's partner is a reward card seen in the rolls, or is on the bench.

The test has teeth. In my snapshot, a tie planted in core (the Cairn offered only to a deck that holds Drive Home) fails
2 of its 9 tests.

Card by card: does each road's card do something without its scaler? This comes from the cards' data
(scratch `readers.ts`):

| Road (scaler) | Cards | Alone |
|---|---|---|
| Cairns (Drive Home) | Cairn, Waymark, Standing Stone, Wedge Cairn, Heaped Cairn, Guide Stone | Yes: a lift, a light, Guard, Cracks, twice |
| | Set the Foot | Only counts as a Cairn, but four cards beside Drive Home read Cairns: Capstone, Stand Behind the Stones, Counting Stones, Read the Stones |
| Walls (Raise the Fold) | Drystone Wall, Turf Wall, Gate Hurdle, Rampart | Yes: each takes the foes' hits; Pen Them In reads walls too |
| Edges (Temper) | Hone, Keld's Mark, Draw the Edge, Edge on Edge, Keld's Heirloom, Anvil | Yes: they work on the starter's edges |
| Lights (Light the Room) | Lampstone, Glowworm Jar, Moonstone, Waymark, Lamp Niche | Yes: every foe is lit (the meadow's dark, the night things' shy), and Lamp in the Eyes, Bright as Day and Mirror Stone read lights |
| Ore (Burst the Vein) | Follow the Vein, Hammer and Gad, Dowsing, Shake Loose, Struck Lode | Yes: real ore for the pack, or hits |
| | Mother Lode | No. Only Burst the Vein reads ore beyond the seam's own, and the leaf prices it at 0 without one (`ops/dig.ts`, `lodeTerm`) |
| Cracks (Feather and Plug) | the starters of Cracks; Quarryman's Bar, Brittle Ground | Yes: Cracks wound every turn; the two stays need Cracks, not the scaler |

There was no tie to remove. Mother Lode does nothing alone, and it is still offered alone. That is the opposite case,
so it is listed under Open.

One place gives the Cairn road only as its scaler: the first morning (`content/seeds.ts`, `OPENING`) offers Drive Home,
never a Cairn. Round 6 made each first-morning offer a scaler alone; round 5's had been a Cairn. That reading is the
owner's call, so it is ask A4-first-morning. Until he answers, the first morning stays as it is.

### Act two, read against the rows

I read act two once against LN464 to LN491.

- Most of its fights bring a second wave as the room clears. That is LN466's case, which author-act-one's core
  `enemyArrived` trigger fixes for every act.
- Its finds, the chalk and the camp, are now events in author-act-three's pool (LN469).
- Nothing in act two's own content is this seat's to change. `test/act2.test.ts` passes.

## Tests

- `test/pool/lamplight.test.ts`. Five tests on the niche:
  - It keeps no block and is no light, and it still lifts the next card.
  - "Wall, Lamp Niche, Wall" lights both walls (two lights lit, two "lamped" events), and the lights last into the next
    Work.
  - A wall from an earlier Work is lit, and a Cairn is not.
  - A flat Turf Wall's light goes dark.
  - Its words, exact.
- `test/pool/leaf.test.ts`. The standing light the leaf prices is now Moonstone, not the niche.
- `test/pool/cairn.test.ts`:
  - Wedge Cairn cracks the front foe M at every Work, and only the front foe.
  - It counts for Drive Home.
  - Its words, exact.
  - It is in the feeders list and the "counts as a Cairn" list.
- `test/pool/offers-untied.test.ts`: 9 tests, described above.
- `test/pool/contract.test.ts`: the counts are 106 cards (41, 43, 22).

Runs:

- Typecheck is clean for the game, the client and the client tests. The one exception is author-act-three's new
  `test/events.test.ts`, which is theirs and still being written.
- In the lane: `test/pool` passes (19 files, 441 tests), and so do `act2`, `reminder-words`, `words`, `value`, `rules`,
  `work` and `course`.
- In my snapshot (the lane's checkpoints plus my edits, without the other seats' unfinished edits), the whole client
  suite passes: 28 files, 601 tests.
- In the same snapshot the whole game suite had 3 failures. The value "blind to the wave" and noise "own price of ore"
  tests fail the same way in a snapshot of the round's base (4306f935f), and the value one passes in the lane. The
  game.test contract timed out under load and passes run alone. So none of the three comes from this change.
- In the lane itself, `client/test/fixtures.test.tsx` and `between.test.tsx` fail ("no frame bench", "the run page
  offers no way on"). That comes from the bench becoming an event (author-act-three, `content/map.ts`). Both pass in my
  snapshot.

## Art handoff

I ran `pnpm art:handoff --game delve` from the lane's `yard/`, writing to `run/art-handoff.json` and `.md`. The change
list:

- Added: `card.delve_spalling` (author-act-one's) and `card.delve_wedgecairn`.
- Dropped, renamed, reworded: none.
- Lamp Niche keeps its key and its picture, a lamp and a wall.

## Carried, dropped

- Carried: round 2's work, whole.
- Changed: Lamp Niche's old form (a light that stays, plus a tier) gave way to the owner's example. The lamplight best
  deck (`players/decks.ts`) still holds one niche. Without a wall in that deck, it only lifts the next card.
- Dropped: nothing.

## Open

1. Neither bridge makes a two-road deck as good as a one-road deck, and the Cairn and walls decks are strong and
   one-dimensional: 96 and 80 runs won of 100 with no reward taken. This is the tuning stage's (A6), with the owner's
   standing rule.
2. Wedge Cairn has no run-policy weight, and Lamp Niche's weight (-30.464) was fitted when it was a light that stays.
   `pnpm sim:fit` is for the integrator or A6. Until then, a drafting player judges both cards wrongly.
3. Ask A4-first-morning, to the owner: should the first morning offer a Cairn in place of Drive Home?
4. Mother Lode does nothing without Burst the Vein, and it is offered alone. This is for A6, by LN464's own words: a
   card offered by itself should be good by itself.
5. `client/skin/cards.ts` (my Wedge Cairn recipe) is not checkpointed. It goes in with author-act-three's event
   pictures or at the stage's end.
6. The client's fixtures and between tests fail in the lane on the bench-as-event change. That is author-act-three's
   work, for the integrator's join.
