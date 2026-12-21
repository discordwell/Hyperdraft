# T5 r9 p0 fix: only-skating's probes

The lane is `yard-trunk-lanes/only-skating/gameplay`, at `94b2e4502` (the trunk merged in after the r8 gate at
`32b6b14f2`). The trunk's commits since that gate change the sim's C3 search and no file of the game. This round changes
no file of the game: the gate's one blocking fault is the harness's reading, and it waits on two asks filed at r8. I
filed one more ask, for the point the user made with this run: a card's worth depends on the deck it joins and on how
far the run has gone.

## The gate: the Pay Wagon is a lost race (LN154, B5.29-fights-end)

`fights.every-fight-ends` blocks on one fault: the first-time player's Pay Wagon (`a1_boss`), seed 1000185, fight 157,
read as a soft lock by trapOf's third rule (`yard/packages/sim/src/soft-lock.ts`). I rebuilt the gate's first-time
reading in the lane at `94b2e4502` (30 dev seeds, 26 s). It finds the same thing: 1 soft lock (this one), 12 lost
positions, 17 fights won from turn 2.

I played the fight by the strongest player from its start and from the first-time player's turn 2:

| Turn | From the start: hero | Wagon | From turn 2: hero | Wagon |
|---|---|---|---|---|
| 2 | 52 | 182 + 16 Block | 52 | 194 + 16 Block |
| 3 | 52 | 182 | 43 | 194 |
| 5 | 51 | 138 | 42 | 141 |
| 8 | 36 | 117 | 27 | 120 |
| 10 | 33 | 57 | 24 | 69 |
| 12 | 18 | 28 + 16 Block | 9 | 40 + 16 Block |
| 13 | 6 | 28, then felled | fell to the 27 cannon | |

- On turn 1 the first-time player played Nose Grab, Ollie and Brace and landed 8. The strongest player plays Nose
  Grab, Ollie Flip+ and Ollie, two kinds, and lands 20.
- From turn 2 the strongest player rides once, so its line does not land into the wagon's 16 Block. That ride costs 9
  health (52 to 43). After it, it plays the same cards each turn as its play from the start, one card aside.
- The wagon stays 3 to 12 health behind, and the hero stays 9 behind, every turn. At turn 12 the hero has 9 health
  and the cannon hits 27. From the start she had 18 there, rode through it and landed the last blow with 6 left.

Nothing blunts her work. No count comes back and no state repeats. Her damage a turn is the same from either start,
and the 9 health of one ride is the margin. A weak first turn lost a long race. That is a lost position, not a soft
lock.

Why I made no game change:

- Any boss that is a long race for a near-starter deck has a deck that wins it by less than one weak turn costs.
  Moving the wagon's health or hits moves that knife edge to another deck and another seed. It does not remove it.
- The measuring player's own decks end the wagon in a few turns: 72 fights and 9 turns past set-up in all
  (`run/lab/boss.md`). Only the first-time player meets it with the bare starter (the starter, Bail Out and Pebble,
  deck 11), because its draft between fights is blind to every trick card.

The fault waits on two harness asks filed at r8: `T5-lock-race` (rule 3 reads a lost race as a soft lock) and
`T5-g1-blind` (G1 and the first-time player draft by the sim's default table, whose `misc` weight is 0, so they take
no trick card). The table above is the evidence for `T5-lock-race`'s test on this seed.

## The measuring player never commits to a kind (ask `T5-deck-commit`)

The user's point relayed with this run: early in a run, a strong card of another kind may be worth turning the deck
for. Once the deck has committed, the same card is worth less, however highly it scores alone.

I logged the gate's strongest player's card offers (`p4 --policy prior` with the hub lookahead, 4 Hard runs on dev
seeds from 0):

| Act | Card offers | Taken | Taken of a kind the deck did not lead with | Of those, with a lead-kind card offered |
|---|---|---|---|---|
| 1 | 25 | 25 | 15 | 5 |
| 2 | 19 | 19 | 15 | 7 |
| 3 | 13 | 13 | 8 | 2 |

It takes every card. Its two runs that reached Act 3 ended on 36 and 37 cards that held every kind (one: spin 11,
flip 9, Hands 7, grind 3, plain 7). All 4 runs lost, in Act 2 or Act 3.

What this costs here. The line pays a deck that focuses on one kind and splashes a little (LN510, LN511, fork
`signature`). Decay takes one trick of each kind held for each turn she rides (LN599). So a player that never commits
cannot find the deck a person finds (LN575), and it reads every kind's cards in an even mix. Core's
`Mechanic.cardWorth` takes no deck, so the game cannot price a card by the deck it joins. This is the class of beast's
ask `A3-deck-worth`. The new ask asks that the run policy read an offer against the deck and the point of the run
(the act, the deck's lead kind and its share, the deck's size), and skip an offer that does not serve the deck.

## Bands carried to A6 (LN749, LN750)

Both were carried at the r8 gate and are placed at A6. Why each stands at this stage:

- `content.count-twice` (LN749): each kind (spin, grind, Hands, flip) reads as doing the line's job, because each adds
  to the landing's multiplier. The owner's rows put that addition there (LN665, LN666). Each kind's own job is
  different: spin's damage (LN604), grind's Block (LN607), Hands' Grip (LN609) and flip's saved decay (LN610). The
  reading's class is ask `T5-count-twice-multiplier`.
- `content.counts-explained` (LN750): grind's claims to give Block as a card is played and as the next turn starts
  are made by Dig In and by Last Rail (a ride with four grinds leading). The plain player the check reads never takes
  Dig In and never builds Last Rail, because it drafts blind (ask `T5-g1-blind`). Grip and closing in show little
  because Block stops the closing-in hit in the session arm. That rule is the mechanic's (T3).

## Advisory checks

- `content.pool-seen-census` fails: the pools are too small for these offers (LN542). Pool depth is A3's.
- `players.growth-use` is untrusted: there is no person's run of this build to read beside the player.
- `bold.far-stronger` passes. LN504 and LN380 hold Inverted 540 as data.

## Forks

Two stay open, the most allowed. `signature` stays open as `three`, for its chunks. `bargain` stays open for the
owner (LN636). This round adds no reading of either.

## Routes

This round changes no rule, card or number. The routes stand as T5 r7 read them on the levelled build: spin-led runs
won 14 of 47, flip-led 4 of 32, grind-led 0 of 2, Hands-led 0 of 7, and no run without a 720 won. A route comes
together only for a player that commits to it. The measuring player does not (ask `T5-deck-commit`), so these counts
read even mixes more than routes.

## Tests

No test added: this round fixes no defect in the lane. The game's suite at the base passes: 754 tests and 5 todo of 759, in 45 files.

## Decisions

| Choice | Alternative | Evidence | How to overrule |
|---|---|---|---|
| No change to the Pay Wagon or to Act 1's level for the gate's soft lock | Make the wagon easier or harder, so a near-starter deck is not at a knife's edge | Played turn by turn above: a race lost by the 9 health of one ride. A change moves the knife edge to another deck and seed. Built decks end the wagon in a few turns (72 fights, 9 turns past set-up). | Tune `a1_boss` in `yard/games/only-skating/content/level.ts` or its foes |
| Rule 3 stays the harness's (ask `T5-lock-race`), though `yard/packages/sim/**` is in the lane's paths | Mend trapOf in the lane | The brief sends a wrong tool to the harness. Rule 3 is the gate's own reading for every game, so a game's round should not loosen it. | Answer `T5-lock-race` with the lane's change |
| The measuring player's commitment goes to the harness (ask `T5-deck-commit`) | Add a commitment term to the sim's run policy in the lane | The run policy is every game's, and core's `cardWorth` takes no deck (`A3-deck-worth`). Only-skating's own table is the pilot stage's to fit (A2). | Build the term in `yard/packages/sim/src/run-policy.ts` in a gameplay round |
| LN749 and LN750 not taken here | Retune the kinds' words or the grind count's claims | Both are placed at A6. The owner's rows make each kind add to the multiplier, and grind's claims are true of Dig In and Last Rail, which only a blind draft misses. | Take them in a T5 round |

## Done

- The gate's soft lock was played turn by turn. It is a lost race, and the evidence is in this report for
  `T5-lock-race`.
- Filed ask `T5-deck-commit` (harness): the measuring player takes every card and never commits to a kind.

## Open

- `fights.every-fight-ends` (gate): the Pay Wagon's lost race reads as a soft lock until `T5-lock-race` is answered.
  `T5-g1-blind` is why the first-time player meets the boss with the starter.
- `content.count-twice` and `content.counts-explained` (bands): carried to A6 (LN749, LN750). They wait on
  `T5-count-twice-multiplier`, `T5-g1-blind` and the mechanic's Block rule.
- The measuring player's draft: ask `T5-deck-commit`.
