# A3 r1 p1: fixer

Seat `fixer`, stage A3 (the pool) of `beast`, round 1, part 1, shape `author`. Lane: the gameplay lane of beast (branch
`yard/beast/A3`, base `6d1fcfa8f`, the integrator's head). Notes: `run/notes/A3-r1p1-fixer.md`. Scratch: `pnpm yard
stage scratch A3 --game beast --round r1 --part p1 --seat fixer`. It holds each reading's script and output
(`act-var.ts`, `act-trace.ts`, `av-*.txt`), the fit's labels (`fit/`, 32 MB), the fire census by the new drafter
(`coverage-refit.*`) and each check's full fault list (`counts-faults*.txt`, `share-faults.txt`).

Every path is under `yard/games/beast/` unless it says otherwise. The work stands uncommitted in the lane for the
stage's end.

## 1. In short

- **The drafter is fit again on the pool** (`players/run-policy.json`, `players/fit/`): 975 labelled decisions,
  split-half 91.8% where the decision matters. Drafted by it, the fire census's whole runs leave 7 cards unplayed. A2's
  fit left 25, and the default table, which the gate's census uses, leaves 27.
- **Five defects mended, each with a regression test** (section 3): the act runner's throw on a forfeit owed, the Read
  action's count, the counts reading's misread of a card's choice, four count claims, and three cards' opening words.
- **`content.counts-explained` goes from six faults to two**; **`page.look-alike` from 23 pairs to three** (two true,
  of Gift Card).
- **The Dread and the Crowd still clear no act at Act 2's size.** Twenty-one retunes of the Dread and four of the
  Crowd were measured in memory, and none cleared more than one act in ten (section 2.2). Both are open, with the cause
  read from traces.
- **`content.core-share`'s one fault is its probe's reading** (ask `A3-share-heard`).
- **Six asks filed**: two to graphics, four to harness.

## 2. The integrator's findings, one by one

### 2.1 The drafter is stale against the pool (finding 1)

Beast's drafter is fit again on the joined pool by A2's command, in a fresh folder (scratch `fit/`), with 6 workers:
`pnpm sim:fit --game beast --bot t2 --policy prior --hard --seeds dev --dir <scratch>/fit --write
games/beast/players/run-policy.json --workers 6`.

- 975 labelled decisions from 60 runs (dev 5000 to 5060), in two rounds of 40 runs and 20; lambda 1000.
- Split-half agreement where the decision matters: 91.8% of 316. Card offers 80.6% of 103, map and board 97.5% of 204,
  shops 88.9% of 9. The line is `trust.split-half` in `yard/harness/targets.ts`; the fit is over it.
- Held out (every fifth seed): the fit loses 4.84 health of value a decision, the prior table 6.29, a random pick 8.63.
- The lane keeps the fit's config, census, both rounds' decisions and tables, `cards.tsv` and `board.tsv`
  (`players/fit/`, 360 KB, in place of A2's). The labels stay in scratch.

Read by the fire census's whole runs (`pnpm sim:coverage --game beast --policy games/beast/players/run-policy.json`,
scratch `coverage-refit.json`: 500 T2 runs, 497 won, 0 problems):

| Drafter of the T2 runs | Cards never played in a whole run |
|---|---|
| the sim's default table (the gate's census, `run/lab/coverage.json`) | 27 |
| A2's fit (the integrator's reading) | 25 |
| this fit | 7 |

Each of the seven fired in sampled encounters, so its effect acts and the engine calls it. No player takes it:

- **Quiet on Set!** (take less skip: -10.0 health an act, 9 offers), **Musical Chairs** (-9.9, 7), **Going Live** (-6.9,
  7), **Group Photo** (-1.9, 8), **Like and Subscribe** (-0.9, 7). The fit's lookahead finds each worse than a skip
  (`players/fit/cards.tsv`).
  - Going Live, Group Photo and Like and Subscribe make Hype from another family's count (the big noise, heads, On
    Camera), and a deck seldom holds both halves.
  - Quiet on Set! and Musical Chairs hold a place for a small effect (LN88).
- **Squeeze In** (+4.0, 6 offers) and **Nightmare Fuel** (+12.6 ± 9.3, 3 offers). The lookahead finds each better than
  a skip. The fit leaves their weights at 0 on so few labels, so the drafter reads them by their module worth, below a
  skip: 3.2 and 4.8, against Steel Bars' 6.0 and Double Feature's 9.6.

These are the next round's tuning data. A retune here would leave the new fit stale again. The dud census on this head
(the stage's measures job) reads each card in its route's deck. Trophies this drafter never fires: the nine boss
trophies (`plan.unfired`), Crowd Pleaser and Double or Nothing (two dare trophies; A2's fit fired neither). The fire
census's default drafter is the harness's (ask `A3-fire-drafter`).

### 2.2 The Dread and the Crowd clear no act (findings 2 and 3)

The reading: an act of Act 2's size with health carried, the gate fork's as-decided arm, the trusted player (the boss
searched four turns ahead), synthesis 8.3's decks of 17, 10 dev seeds each (scratch `act-var.ts`, which rewrites a card's
faces in memory). Health "held" is what the player paid at held doors in a run; "hit" is every other loss.

| Deck | Cleared of 10 | Fights reached | Held | Hit | Where it lost |
|---|---|---|---|---|---|
| the Dread, as built | 0 | 3.6 | 40.0 | 30.0 | the drain 4, the guards 6 |
| bars on its makers (Under the Bed and Cold Spot 4 each) | 0 | 4.9 | 38.6 | 33.5 | spread |
| its stacks doubled (Under the Bed 8, Cold Spot 4, Night Terrors 4, Boo! three times, Overnight 3) | 0 | 3.2 | 45.4 | 24.6 | the drain 8 |
| a draw on its makers | 0 | 4.2 | 44.6 | 25.4 | spread |
| one flat card of 14 bars for Take Cover | 0 | 4.7 | 25.2 | 44.8 | the Eyes 4, the guards 3 |
| two such cards (a deck of 18) | 0 | 5.1 | 18.8 | 53.3 | the guards 4, the Eyes 3 |
| Under the Covers as bars of all the stacks (built, read, reverted) | 0 | 3.9 | 36.6 | 33.4 | the guards 5 |
| two of those | 0 | 4.6 | 28.6 | 41.4 | the guards 5 |
| Free Samples and Gift Card for Boo! and Take Cover | 0 | 3.9 | 39.2 | 30.8 | the guards 6 |
| two Prizes for them | 0 | 3.5 | 39.2 | 30.8 | the guards 5, the drain 5 |
| Double Feature for Take Cover | 0 | 3.2 | 35.4 | 34.6 | the drain 8 |
| two Squeeze In | 0 | 4.7 | 22.8 | 47.2 | the Eyes 4 |
| bigger stacks, a draw on Under the Bed, 6 bars on Cold Spot and a 14-bar card, at once | 1 | 6.1 | 28.0 | 54.2 | the boss 5 |
| plain-fright (T5's best plain deck), for scale | 1 | 6.2 | 39.8 | 40.4 | the boss 4, the Eyes 3 |

Nine more, each 0 of 10 (scratch `av-*.txt`): Under the Covers for Take Cover; Steel Bars for Lights Flicker; two Steel
Bars; the doubled stacks with bars or a draw on the makers, or with a 14-bar card; Turn It Up and Crowd Barrier; Last to
Leave and Gift Card; two Double Features.

What the traces show (scratch `act-trace.ts`, seeds 1000001 to 1000004):

- The Dread's cash-in (Lights Flicker) and its landings run the whole room in on one turn, while the starter's bars
  are up. The player then holds the door for 20 to 42 health. In the first fight of seed 1000002, Cold Spot, Lights
  Flicker and Boo! run all three moths in on turn 1 against no bars, and the door costs 36.
- A plain deck runs things in one or two at a time with aimed scares, and holds for 2 to 14.
- More Dread power makes this worse: the doubled stacks and Double Feature die sooner, at 3.1 to 3.2 fights.
- Bars alone lengthen the run, but the fights then last longer, and the hits rise to match (two 14-bar cards: held 19,
  hit 53).

So the Dread's cards play below plain cards in an act: its spike runs the room in at once, and nothing in the route
both holds a whole room and ends the fight fast. The Crowd fails the same way at the big lone things:

| Deck | Cleared of 10 | Fights | Held | Hit | Where it lost |
|---|---|---|---|---|---|
| the Crowd, as built | 0 | 5.5 | 25.8 | 44.2 | the Eyes 6 |
| its Act 3 payers (Help Me Out, Packed House) for Head Count and Lean In Hard | 0 | 5.8 | 24.0 | 54.4 | the boss 4, the drains 4 |
| three Plus Ones (Special Guest stacks) | 0 | 5.6 | 27.2 | 47.0 | the drains 4 |
| three Plus Ones and Packed House | 0 | 6.4 | 15.0 | 65.5 | the boss 5, the Eyes 4 |

With Packed House the Crowd holds the door cheaply (15 a run), and the Eyes and the boss outlast it: its Fright on a big
lone thing is small. No retune is built: none of these moved a deck past one act in ten, and the brief keeps a change
the evidence does not carry out of the base. Both stay open (section 7) with this cause.

### 2.3 `content.counts-explained` (finding 4)

Faults before, read in full (scratch `counts-faults.txt`), and what was done:

| Count | Fault | Done |
|---|---|---|
| Used up | the turn raised it in 10 fights | The counts reading read every step but a play as the turn, so Give It Away's pick from the hand, a choice its own play pauses for, counted as the turn. `yard/packages/sim/src/counts.ts` now reads such a choice as the card's (section 3). |
| the big noise | the turn raised it in 2 fights | Echo Chamber carries it into the next turn. The sentence says so, and the claims name the turn. |
| Creeped Out | claims the turn, and no turn raised it in 62 fights | Its turn makers (Nightmare Fuel's doors, Glow Stick's bursts) are in no deck the reading plays. It claims the card alone, as Hype does; ask `A3-count-turn-makers`. |
| On Camera | claims it takes a foe's health, never seen | Its move is Hype's: the claim is Hype alone. |
| On Camera | shows what it does in 2 fights of 49 | Open: its one move is Hype, which the reading's deck has no reader for (ask `A3-count-feeds`). |
| Starstruck | shows what it does in 23 fights of 54, under 24 | Open. Made a third softer (L116), it showed in 21: its strength is not the cause. Reverted. |

After: only the two "shows nothing" faults remain (scratch `counts-faults-2.txt`).

### 2.4 `content.core-share` (finding 5)

Its only fault (scratch `share-faults.txt`): `content.share-relics`, "used up: 0 trophies act on it". The cause is in the
probe (`yard/packages/sim/src/share.ts` `relicRoles`). It gives a trophy a role only where holding it moves the count, or
parts the fight on more steps with the count standing than with it taken away.

- Gift Bag, The Prize Wheel and Clearance Sale act as the count rises, so both replays part alike.
- Donation Box pays money as the fight closes, and the probe's `fightOf` leaves the run's money out.

A naive mend (crediting a trophy that parts a fight where the count rose) would credit any trophy to Fright, which rises
on nearly every step. Ask `A3-share-heard` asks the harness for a reading that tells them apart. The strict shares pass:
the cage 97.5%, the Show 68.9%, used up 26.2%.

### 2.5 `page.look-alike` (finding 6)

The check read 23 pairs. Mended:

- **Packed House, Bars on the House and Bargain Bin** say their floor with their reader in one clause
  (`mechanics/cage/words.ts` `MORE`): "Put up 6 bars, and 3 more for each card used up this fight." This was P-giveaway's
  4.4. It clears the 17 pairs against the cards that open "Put up # bars."
- **Lights Flicker** said "now, and is gone", which the check reads as the card leaving, beside Cold Spot's, Ringing
  Ears' and Ghost Story's same opening. It now says "now, and then it has none" (`mechanics/cage/ops/dread.ts`). This
  clears three pairs.

Left: Gift Card against Check the Locks and Encore ("Draw a card."; Gift Card is used up), a true pair; and Give It Away
against Bargain Bin. Both are discarded once played. The check reads "used up" inside Bargain Bin's count words as the
card leaving (ask `A3-fate-count-words`).

### 2.6 The rest

- **Same play in every run (finding 7):** tuning data for the census's route decks. Not acted on; the stage's measures
  job reads the census again.
- **Going Live unread (census 4.1):** it is in the Volume's census deck now (`players/census.ts`). It reads the big
  noise, which only that deck makes.
- **The Counting Man is slow (finding 8):** A4 sizes the bosses.
- **The act runner's throw (finding 9):** mended (section 3).
- **Reading Glasses (finding 10):** mended (section 3); the client's Read offer is ask `A3-read-offer`.
- **Found Footage's price (finding 11):** a boss trophy, offered once A4 writes the acts.

## 3. Defects mended, each with its regression test

Each test was seen to fail with its mend taken out.

1. **`players/forks.ts` threw "playFight: the start is not a fight"** where a forfeit owed from the fight before took
   his last health as the next fight started. The act's loop is `playAct` now. A start that is the run's end is that
   fight lost before its first turn (`players/record.ts` `lostAtStart`). Test: `test/forks.test.ts` "a forfeit owed from
   the fight before that ends the run as the next fight starts loses the act at that fight" (the Giveaway with its
   readers out, dev seed 1000129, lost at the guards).
2. **The Rest stop's action said "read: make three cards better"**, and under Reading Glasses Read makes four (L52). It
   says "read: make cards better" now (`content/index.ts` `dayOffAction`). The map's stop says the count the run's
   trophies give (core `run/map.ts`). Test: `test/probes-r9.test.ts` "R5: a Rest's reading makes three cards better, four
   under Reading Glasses, and its action names no count"; F8 in `test/probes-r7.test.ts` follows.
3. **The counts reading read a card's own choice as the turn** (`yard/packages/sim/src/counts.ts`). A step that answers a
   choice the resolving card's play paused for is that card's, with the card named. Test: `test/counts.test.ts` "Give It
   Away's pick raises Used up as a card, never as the turn" (without the mend the reading said the turn raised it 8 times).
4. **Count claims play did not show:** the big noise's turn (Echo Chamber), Creeped Out's turn, On Camera's health
   (`mechanics/cage/counts.ts`, `mechanics/cage/ops/dread.ts`, `mechanics/cage/ops/show.ts`). Test: `test/counts.test.ts` "LN232: each sentence claims exactly the sources play shows" now plays Echo
   Chamber's carry, and fails with the noise's old claims.
5. **Three cards opened like cards that differ in what stays or leaves** (2.5). Test: `test/words.test.ts` "read by the
   gate's own reader, Packed House, Bars on the House and Lights Flicker read apart from every pool card, at either tier"
   (fails on the old words).

## 4. Checks run in the lane

On my tree (head `6d1fcfa8f` plus this round's changes):

- Pass, gate: `engine.text-from-data`, `engine.player-text-words`, `engine.promise-examples`, `content.owner-numbers`,
  `mechanic.contract`, `mechanic.scales-said`, `content.map-made`, `page.says-true`, `page.every-card-renders`.
- Pass, band: `content.card-words`, `content.count-twice`.
- Fail, band: `content.counts-explained` (two faults, 2.3), `content.core-share` (one, 2.4).
- Fail, advisory: `page.look-alike` (three pairs, 2.5).
- The beast suite (`vitest --project game games/beast/test`): 1193 of 1193 pass, and `tsc` is clean on beast and on
  `packages/sim`. The harness's counts and jobs tests (`harness/test/counts-reading.test.ts`, `counts-checks.test.ts`,
  `jobs.test.ts`) pass on this round's changes.
- The measures the census-read checks read (the dud census, growth, the pool census, fights that end, the routes) were
  not made again here. This round changes `players/` and `packages/sim`, so the stage's measures job makes them on its
  head.
- The fire census at `run/lab/coverage.json` is the integrator's, by the default drafter. This round changes no card's
  effect (the content hash is the one it read, `4b71cb3d9609c8e6`), so it stands.

## 5. Asks

Filed (`run/asks.jsonl`):

- to graphics: `A3-read-offer` (the client's Read offer says one card), `A3-starstruck-line` (the client says Starstruck
  lasts to next turn).
- to harness: `A3-count-turn-makers`, `A3-count-feeds`, `A3-share-heard`, `A3-fate-count-words`.

`T5-second-route`, the ask this stage must close, was closed by the integrator. The open asks from the parts and the
integrator stand: `A3-fire-drafter`, `A3-nan-draw`, `A3-client-reds`, `A3-used-words` and the rest.

## 6. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The Read action names no count | word it from the run's count | `Words.dayOffAction` is one string a game; a count there is wrong under Reading Glasses, and the map's stop already says the count from `economyValue` | give core's words a count for the study, or give the board view the study's count and name it in `packages/protocol/src/names.ts` |
| Creeped Out's count claims the card alone | keep the turn claimed and leave the band failing | no reading deck holds Nightmare Fuel or Glow Stick, so the true claim reads false; Hype was set the same way by the integrator | the harness answers `A3-count-turn-makers`; then claim the turn again for both |
| The counts reading's choice step is mended in `packages/sim` | file it to the harness | `packages/sim/**` is the gameplay lane's, and the misread made a true sentence read false | revert `counts.ts` and its test |
| Starstruck stays a quarter softer | a third (L116) | at a third it showed in 21 fights of 52, against 23 of 54 at a quarter; the count's fault is not its size | set `STARSTRUCK_BPS` in `content/statuses.ts` to 6667 and the share word to "a third" |
| No Dread or Crowd retune is built | build the best tried (the Dread's bigger stacks with draw and bars at once, 1 of 10) | no tried retune moved a deck past one act in ten; plain-fright reads the same | build a variant from scratch `act-var.ts`'s table |
| The refit is A2's command on a fresh folder, with 6 workers | resume A2's folder | a resumed folder skips the census and rounds it already holds, so it would not refit; A2's labels came from the probe's cards | run it again from A2's folder after deleting it |
| Going Live goes in the Volume's census deck | leave it unread | it reads the big noise, and only the Volume makes it | take it out of `VOLUME_DECK` in `players/census.ts` |

## 7. Open, worst first

1. **The Dread clears no act at Act 2's size** (2.2). Its cash-in runs the room in at once against the starter's bars,
   and nothing in the route holds a room and ends the fight fast. Next: a Dread card that runs things in on turns of the
   player's choosing, or holds what it runs in, read on this reading.
2. **The Crowd clears no act at Act 2's size** (2.2; LN256). It loses to the big lone things, the Eyes and the boss.
   Next: a Crowd card whose Fright on a loose thing grows with the heads already shut, read on this reading.
3. **Seven cards no player takes in whole runs by the new drafter** (2.1). Five the lookahead finds worse than a skip;
   two it finds better, and their module worth reads them lower.
4. **The gate's fire census lists 27 cards never played** (`content.fire-census`; it holds the stage only on a crash):
   its default drafter is the sim's table, not the game's (ask `A3-fire-drafter`, the integrator's).
5. **Starstruck shows what it does in fewer fights than the runs read** (`content.counts-explained`, band).
6. **On Camera shows what it does in 2 fights of 49** (`content.counts-explained`, band; ask `A3-count-feeds`).
7. **`content.core-share` finds no trophy on "used up"** (band; ask `A3-share-heard`).
8. **The opening offers the same three trophies in every run** (`balance.pool-seen`, band; ask `A3-nan-draw`, the
   parts').
9. **The client and the art table are red on the pool's new things** (ask `A3-client-reds`, the integrator's).
10. **The client's Read offer says one card, and its Starstruck line says next turn** (asks `A3-read-offer`,
    `A3-starstruck-line`).
11. **Gift Card opens like Check the Locks and Encore**, and Give It Away like Bargain Bin (`page.look-alike`,
    advisory; the second is ask `A3-fate-count-words`).

## 8. Left

- The routes measure (`pnpm discover:routes`) and its tier reading were not run: they ran 3.5 hours unfinished at the
  integrator's seat. `bold.routes` and `bold.spike-proved` wait on the stage's measures job.
- The dud census, growth, the pool census and fights that end were not made again (section 4).
- No art handoff was written: no card, trophy, foe or place was added, renamed or dropped.
- No tracked source file shrank by half.

## 9. Late notes

134 rows at my last read (LN6 to LN425, S1-Q1, S1-Q2), read at the start, at each append to my notes, and before this
report. None came while I worked. The result lists every row; those taken:

- **LN10:** No card, trophy or thing was named or renamed this round; the names lists stand as the integrator read them.
- **LN12:** No real name, product or brand added: no card, trophy or line was named this round.
- **LN170:** The janky feel is read through its causes: the Dread and the Crowd read again at Act 2's size (twenty-one
  retunes of the Dread, four of the Crowd; both open), beast's drafter fit again on the pool, four count claims mended.
- **LN172:** content.counts-explained: four of its six faults mended (the big noise and Creeped Out's claims, On
  Camera's false claim, Used up's turn rise, which was the counts reading's own misreading of a give-away's pick);
  Starstruck and On Camera left with their theories and ask A3-count-feeds.
- **LN174:** content.count-twice passes on this round's 15 counts.
- **LN175:** Hype kept as built: no Hype card or claim changed.
- **LN176:** The Dread and the Crowd, the mechanic's new depth, read again at Act 2's size: neither clears an act;
  twenty-one and four retunes measured in memory, each with its numbers; open, worst 2.
- **LN183:** Same as LN176.
- **LN177:** content.core-share's cause read: its trophy probe sees a trophy only where holding it moves the count or
  parts the fight more with the count standing; the four used-up trophies act as the count rises or pay at the close.
  Ask A3-share-heard.
- **LN189:** Same as LN177.
- **LN229:** Each count's claims read again against play: the big noise claims the turn (Echo Chamber), Creeped Out the
  card alone, On Camera Hype alone.
- **LN232:** The claims test (test/counts.test.ts) now plays Echo Chamber's carry; the counts reading reads a card's
  choice as the card's.
- **LN246:** The pool stands at 122 cards and 56 trophies; no card was dropped or added.
- **LN247:** Same as LN246: the pool is left at its size; the route retunes were measured in memory and not built.
- **LN252:** The Crowd read again at Act 2's size (0 of 10, and with its Act 3 payers 0 of 10): open with its theory.
- **LN253:** Beast's own drafter is fit again on the pool (players/run-policy.json), the one the census's strongest
  player drafts by; the fire census's default drafter is the harness's (ask A3-fire-drafter).
- **LN256:** The Crowd read again (0 of 10 either deck, dying at the Eyes and the boss); the Build stands at the
  integrator's 5 of 40. Open.
- **LN293:** Every route reading here plays the gate fork's as-decided arm with the trusted player and the boss searched
  four turns ahead.
- **LN384:** Nothing built by the parts was thrown away; my two tried retunes (Under the Covers as bars, Starstruck a
  third) were measured and reverted, each said with its numbers.
- **LN385:** Every finding is taken here or carried to an ask; nothing is left without one.
- **LN412:** No question about a real name was raised.

Every other row is placed at another stage, or is an owner's answer to another stage's question, and this
round's work does not bear on it; LN30 and LN364, placed here, belong to the names' seat and to ask `A3-nan-draw`.
