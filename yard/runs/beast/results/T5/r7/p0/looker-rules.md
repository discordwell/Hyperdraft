# T5 r7 p0: looker-rules

Stage T5 (probes) of `beast`, round 7, a look-fix round. This is the look through the rules and the owner's rows. I
read the decided rules (`docs/yard/beast/mechanic/synthesis.md`), the plan's promises (`bible/plan.ts`), the pack, the
gate's verdicts at the lane's head, the lab's readings, and the late notes. I trusted no builder's test and no
builder's summary: each finding below was seen on the real pack, in the gate's own files, or with a probe of my own.

- Lane: `yard-trunk-lanes/harness`, branch `yard/beast/T5`, head `a56ded4aa` (the trunk merged after round 6's
  checkpoint), nothing uncommitted.
- Gate read: `run/verdicts/T5.json` at `a56ded4aa`, content `cb937b5951474a8e`.
- Probes and outputs: my scratch folder `yard-trunk-lanes/beast/scratch/T5/r7/p0/looker-rules/`. Each probe runs as
  `node <scratch>/<file>` from the lane's `yard/` folder. `probe-rules.ts` and `probe3.ts` test the promises on the real
  pack. `runs40b.json` holds 40 Hard runs of the census's own player, and `growth-use.json` its growth use.
  `probe-gate.ts` reads fork `gate` again with another reference player, in one thread under one slot of the lock.
- Ask filed: `T5-run-blind`, to the harness.

## What changed since round 6

The trunk merge brought harness HW-b into the lane. Three asks of rounds 5 and 6 are answered: money is a count's move
(`T5-count-money`), the counts reading plays makers before their reader (`T5-noise-order`), and the turn search's beam
keeps one node of each outcome (`T5-search-order`, `--distinct 1`). With that beam the measuring player is trusted:
`content.player-cause` reads 45 of 3,319 turns beaten (1.4%). Round 6 held every census, growth and boss reading as
untrusted, so it moved no number. Those readings are now trusted, and the gate reads:

| Check | Verdict | Note |
|---|---|---|
| every gate check | pass | |
| content.counts-explained (band) | fail | the big noise shows in 15 of 31 fights; open dares pay money and their sentence's claims do not say so |
| content.dud-census (band) | fail | Rattle the Bars -0.18, Double Dare -0.16 (strongest); the expert adds Peer Pressure +0.04 and Never Seen Anything Like It +0.10 |
| balance.growth-pays, content.boss-threatens (bands) | pass | trusted for the first time |
| bold.far-stronger, content.card-words, content.count-twice, fights.safe-wait (bands) | pass | |
| content.player-cause, players.growth-use (advisory) | pass | growth-use examined 0: it has no reading |

So the round-5 and round-6 items that waited on a trusted player no longer wait. Rows LN250 to LN253 are this stage's
own (LN41: what is this stage's own is done in the round).

## The rules hold where I probed them

On the real pack, every promise I probed does what it says: 2 (Loud lands on its target and in the cage), 3 (no card
aims into the cage), 4 (Duck calms), 5 (an empty cage keeps its bars), 6 (holding the door is refused at exactly the
health it would take, and Block does not stop it), 7 (a burst: half the nerve, no panic, every bar gone), 8 (Cornered
adds half the hit again for each time out), 9 (a prized Counting Man still counts), 12 (Read Me the Rules puts one
back), 13 (no first hand without Duck in 300 Hard deals of a seventeen-card deck), 16 (Megaphone ends with the turn), 18 (A Hundred Days: not
playable on an empty cage; it shuts the hardest pusher; the bars stay), 19 (a slammed door that clears the room pays the
cell and the dare; a burst loses the dare and its forfeit lands next turn) and 20 (a second open dare's forfeit is 3
more). The faults below are in the readings, the tuning and the owner's rows, not in these rules.

## Findings for the fixer, worst first

### 1. With the trusted player, no route carries Act 2, and the Volume clears no act (worst 3)

- **Rows.** LN13 and the brief's "more than one way to break the game, each arranged"; fork `gate`'s own direction (at
  least one route clears three acts in ten); LN250, LN252; LN176 and LN189 (a mechanic with depth); LN293; round 6's open
  item O1, which waited on a trusted player.
- **The forks' player.** `games/beast/players/forks.ts:124` sets `REFERENCE = { bot: "t2" }`. That is the turn search at
  its defaults, with no `distinct` beam, no probes, and no boss search. Harness HW-b read this search on a copy of this
  game: its own search five times as wide beat it on 5.1% of turns, against 0.5% with `distinct`. Round 5's triage
  closed all seven forks with this player. Two of them, `gate` and `left`, closed with no arm meeting the fork's own
  direction.
- **Read again.** Fork `gate`, arm `as-decided`, 40 dev seeds, Act 2's size, decks of seventeen, health carried. Only
  the reference player changes (`probe-gate.ts`, `gate-trusted.json`, `gate-trustedc3.json`).

  | Reference player | The Show | The Volume | Each of the seven plain decks |
  |---|---|---|---|
  | t2 at its defaults (round 5's job) | 5 of 40 | 0 | 0 |
  | t2 with probes and `distinct` (the gate's beam) | 5 of 40 | 0 | 0 |
  | the same, bosses by the sim's expert search (`--boss-c3 4,6,4`, LN293) | 6 of 40 | 0 | 0 |

  The weaker player was not the cause. The routes are. The Show clears an eighth of its acts (6 of 40 with the boss
  search), under the direction's three in ten. The Volume clears none, so at Act 2's size the game has one route and not two. Round 5's job shows where the Show's
  acts end: at the boss 14 times and at the Thing with a Thousand Eyes 11 times.
- **What the census adds** (finding 3): the Volume's readers each lower the starter (Air Horn -0.10, Wall of Sound -0.17,
  Make Some Noise! -0.49), and its maker Encore lifts it the most of any card but one (+0.53). So the Volume's worth sits
  in a plain draw card, which is LN250's finding.
- **What the fixer does.** Set the forks' reference to the trusted player, so fork readings and the gate read one
  player. Find why each route falls short at Act 2's eyes and boss, with each cause written and tested (LN85, LN86).
  Round 5's triage named the test and left it for a trusted player (its T1): each route with its draw card swapped for a
  plain card, and with its readers swapped, at Act 2's size. Synthesis 25, open item 2, says what follows if the Volume
  does not clear on this reading: "A3 owes a second route". Carry that to A3 with these numbers, as an ask to gameplay
  for A3, if this round's mend does not lift the Volume.
  Never take the safer arm for safety's sake. Read the other forks again on the same player; fork `left` met no
  direction either.
- **A caution for the mend** (LN297: a scaler counts what a deck must go out of its way to have). The Volume's readers
  count Hello, Everybody!, a kept starter card of Loud 4 that no deck can lose. Under Make Some Noise! it is Loud 8, a big
  noise of 8 from the starter alone. The bars' readers (Double Up, Check the Locks) count the bars of the starter's Put Up
  Bars, whose last copy is kept. A mend that lifts these readers lifts what every deck already holds.

### 2. LN354 is not done, and the counts band fails on it (worst 2)

- **Rows.** LN354 (placed at T5), LN172, LN174.
- **Seen.** `mechanics/dare/index.ts:251`: the open dares' claims are `{ move: "costs", when: "turn-end" }` alone. The gate
  reads money paid at the turn's end in 16 fights, so `content.count-says-otherwise` fails. LN354 asks for
  `{ move: "pays", when: "turn-end" }` beside the forfeit. HW-b's own probe read the dares as passing with that claim
  added. No count in `mechanics/cage/counts.ts` states `empties`. `mechanics/cage/value.ts` still prices the hand and a
  mid-turn cage: the Fright the hand can land (lines 101 to 110), the door "as the turn's end will leave it", and "the
  big noise and Megaphone by the readers in hand" (lines 211 to 222). The search reads the leaf after the turn's end
  and the things' turn, so no leaf sees those terms (core `Mechanic.value`'s doc, HW-b).
- **Bars cannot state `empties` as the rules stand.** LN354 asks for `empties: "turn-end"` on the push and on the bars.
  The core field's own doc says it means "back where it began each turn whatever the player did". That is true of the
  push: every turn's end empties the cage. It is false of the bars. Promise 5 says an empty cage keeps its bars, and
  section 9 says "a turn spent building is kept". The field only takes a count out of the fight-ends reading's "work
  undone" (`packages/sim/src/fight-ends-read.ts:186`). With bars stated, the reading would no longer see bars piled over
  turns and then cut away by a guard's Cut the Bars, or by A4's later undoers. That is the state LN154 asks the harness
  to find first. State it on the push alone, and give the maintainer this reason for the bars.
- **The big noise** (LN354's last clause, the game's to mend): it stands in 31 fights and shows what it does in 15. HW-b's
  diagnosis: in 35 of 71 turns where it stood, a reader was in hand and playable at the turn's end, and neither the
  search nor one four times as wide played it. By the rules the reader the cage cannot afford is Air Horn, since Wall of Sound is quiet and only adds bars. Air Horn's own Loud 2 lands on
  everything in the cage, and its Fright on the loose sends more in, so after the big cards it bursts a cage that Wall
  of Sound (quiet) would have held. Theories to test, not a fix: make Air Horn quiet, or make it reach only loose things.
  Either way, the big noise must do what its sentence says on every turn it is drawn, or come off the screen (LN172).

### 3. LN250 to LN253 are now actionable, and the trusted census confirms each (worst 2)

The census's lift over the starter (`lab/lift.json`, the strongest player, 200 Hard runs a card, pay less a place's
cost) reads:

| Row | What it says | The trusted reading |
|---|---|---|
| LN250 | a route's lead is a card that draws (Turn It Up, Encore) | Encore lifts the starter +0.53 [+0.37, +0.70], the second card of 49; Turn It Up +0.15. The Show's and the Volume's readers all lower it: The Unboxing -0.17, The Big Reveal -0.10, Megaphone -0.45, Air Horn -0.10, Wall of Sound -0.17, Make Some Noise! -0.49. Crowd Barrier alone lifts it (+0.37) |
| LN251 | A Hundred Days is worth less than Steel Bars | A Hundred Days -0.10 [-0.25, +0.05], Steel Bars -0.08. Both lower the starter. The expert reads them +0.52 and +0.53 over a dead card |
| LN252 | neither the bars' nor the crowd's family earns a deck | every card of both families lowers the starter but Scaffolding (+0.01): Rattle the Bars -1.09, Double Up -0.61, Mixed Company -0.41, Check the Locks -0.34, Behind the Bars -0.32, Squeeze In -0.21; Peer Pressure -0.69, Everybody Back In -0.42, Head Count -0.27 |
| LN253 | Take Cover carries every deck | Take Cover +0.48 [+0.30, +0.67], the fourth card; Lean on It (Block 5 and bars 4) +0.62, Lean In Hard (bars 7 and Block 3) +0.36. Block is three of the eight cards that lift the starter |

Round 5 and round 6 left all four as "waits on a trusted player". The player is trusted now. Each row asks for its cause
to be found and tested before a number moves (LN85, LN86), and LN253 asks for "never a cap". Round 5's triage wrote the
tests that waited: A Hundred Days held until the run-in turn against dealt at random (its T3); each route without its
draw card (its T1). Section 17 also carried to T5, as data, the two theories of 8.3 with their tests, the dares'
prize money a fight by turns, and the fifteen trophies, none of which the simulation played. None has a reading yet.

### 4. LN77 as built: most cards a run offers are worse than the starter's cards (worst 2)

- **Row.** LN77: "the starter's cards are weak basic attacks and blocks that any deck could hold, so a card taken is
  better than the cards it sits among, and the game holds a means that lessens what a larger deck costs."
- **Seen** (`lab/lift.json`; `lab/growth.md`). 24 of the 49 cards a run offers lower the starter's whole runs, with the
  interval wholly below 0. 37 lower them at the point estimate. 8 lift them: You Won a House!, Lean on It, Encore, Take
  Cover, Crowd Barrier, Lean In Hard, A Prize Nobody Asked For, Turn It Up. A place costs +0.91 [+0.75, +1.08] fights a
  run and 13.5 points of runs won. A drafter that takes every first offer reads +0.02 [-0.19, +0.23] over taking none,
  and one that takes at random +0.03. `balance.growth-pays` passes on the table drafter alone, which takes only the few
  that lift.
- **Not a fault in itself** (LN75: a small deck stronger than a large one is no fault). The fault is LN77's own claim.
  The cards a run offers are mostly not better than Surprise!, Put Up Bars and Duck.
- **Theories for the fixer, each to test.**
  1. Fights are too short for a larger deck to pay. The ordinary fight's median is 2 turns (fight-ends' fence: quartiles
     2 and 3). With five drawn a turn, a fight sees about ten cards, which is the whole starter. A card added takes a
     starter card's draw.
  2. Loud prices the bigger scares out. Jump Scare (12, Loud 3) lifts -0.05 where Found You! (9, Loud 2) lifts +0.13.
  3. The means that lessens a larger deck's cost (2.2: cards that draw, and Nan's removal) is weak. Read Me the Rules
     lifts -0.25, Previously On -0.11, Check the Locks -0.34, Head Count -0.27.

### 5. The dud census fails on two cards, and its money is read by a player who buys almost nothing (worst 2)

- **Rows.** LN79, LN81, LN85, LN86, LN88.
- **Seen.** Rattle the Bars -0.18 [-0.29, -0.06] and Double Dare -0.16 [-0.27, -0.05] for the strongest player; the
  expert's -0.12 and -0.12. The expert also reads Peer Pressure +0.04 and Never Seen Anything Like It +0.10 as duds. No
  card's pay changes sign between the two players.
- **Causes as I read them.**
  - Rattle the Bars: synthesis 8.3 carried its theory to T5 with two tests, and neither has run. The theory: bars do not
    bind at a boss and Fright does, and Rattle turns bars into Fright at a half. The tests: Rattle at one for one, and
    the bank's deck with two plain scares. The census adds that it does +0.6 damage a turn by turn 2 and nothing after.
  - Double Dare: in my 40 runs it was drawn 12 times and played 3 times. Held in hand, it is a dead place (LN88). Its
    bet needs a cell of three in rooms of one to three, and its Hype needs a reader. Last to Leave is played on 19% of
    its draws for the same reason, and its lift is -0.29.
  - LN81: a won dare pays prize money, a resource for the run. The measuring player spends money on Take Cover alone
    (finding 6). So the census reads Double Dare's money as worth almost nothing. Read the money's worth again once
    `T5-run-blind` is answered, before Double Dare's number moves.

### 6. The measuring player's run choices are blind to the game, and the game states no trophy's worth (worst 2)

- **Rows.** LN323, LN90, B5.29-growth-use, LN81, B5.24-harder-pays.
- **Seen** (`runs40b.json`: 40 Hard runs on dev seeds by the census's own player). Take Cover was picked on 20 of 20
  offers and bought 10 times; it is the only card bought. Encore was picked 0 of 21 times and You Won a House! 0 of 10,
  though the census reads them as the game's second and first cards. Steel Bars and Hype Man were each picked 0 of 20.
  Ruth's pages were read 0.0 times a run (`growth-use.json`). Trophies: 0 bought of 116 stocked. At Nan's three,
  the pick goes by the offer's hash: The Biscuit Tin 40 of 40.
- **Cause.** The run policy gives no feature to a `mech` operation (`packages/sim/src/policy.ts` `effectFeatures`).
  Every beast card acts through the cage's operations, all but Block and topdeck. So the drafter sees Block and nothing
  else. That is the harness's half: ask `T5-run-blind`. The game's half: core now has `Mechanic.relicWorth` (HW-b,
  `T5-relic-value` closed: "a module that states it has its trophies taken and bought"). The cage and the dare state
  none, so all fifteen trophies score 0.
- **What it does to the readings.** Every census, growth and boss run holds The Biscuit Tin, so Hype 3 stands from the
  first turn. That feeds Crowd Barrier (+6 bars), The Unboxing (+9) and Megaphone in every run. Crowd Barrier's lift may
  be partly the Tin's. Two of the four growth systems in section 7 (Ruth's pages, trophies) are never used.
  `players.growth-use` passes with examined 0: no person has a recorded run of this build, and the check does not say
  untrusted.

### 7. Promise 17 is false on four of the pack's readers, and its example does not test that half (worst 2)

- **Rows.** Promise 17 ("A converter spends what it reads, and a reader has a floor"), LN141, LN88.
- **Seen.** `mechanics/cage/cards.ts` gives four cards the role `reader` with no floor. At Hype 0, The Big Reveal and
  Cool Down do nothing (Loud 0). Megaphone does only its Loud 1. Make Some Noise! does only its Loud 1 until a card of
  Loud 3 or more is played. Section 8.0 says so itself ("still have no floor ... data for A3"), but the plan's promise
  has no exception. Its example (`test/rules.test.ts:271`, `promise17`) plays The Unboxing, Crowd Barrier and Air Horn at no
  count (their floors) and The Big Reveal and Cool Down only at Hype 6 (the spend). It never plays the four floorless
  readers at no count, so it passes without testing the half of the promise they break. The
  strength reading agrees: The Big Reveal and Cool Down are worth +0.0 in the starter as dealt.
- **The Biscuit Tin hides it.** In the census, every run holds The Biscuit Tin (finding 6), so Hype 3 stands from the
  first turn and gives these readers a floor no rule gives them. The Big Reveal reads +0.81 and Cool Down +0.94 over a
  dead card.
- **A wording fault beside it.** Section 3.2's table lists Crowd Barrier under "Converters". It does not spend Hype:
  round 5's F7 made it a reader that keeps Hype for the other readers. It is a reader with a floor (Bars 6), so the
  table is wrong, not the card. It is also the only Show card that lifts the starter (+0.37), in runs that all hold the
  Tin. LN141 asks that a card which reads a count without paying for it be measured as carefully as a scaler.
- **What the fixer does.** Give the four a floor, or word promise 17 with its exceptions and the reason (a boss's card),
  and make its example play every reader the pack holds. Mend section 3.2's table. Read Crowd Barrier, The Big Reveal
  and Cool Down with and without the Tin.

### 8. The boss tier of the safe-wait reading is unread, and that is where section 9 says a wait costs more (worst 1)

- **Rows.** LN180, LN254.
- **Seen.** `fights.safe-wait` passes on normal fights: four turns of waiting cost 39.8 health. Its boss tier is "unread,
  under 5 fights": its plain player won 1 boss fight of 8. Section 9 says the row's "costs more the longer it is held"
  is met at the gate and not in a room. So the one place the claim is made is the place no reading reaches. Read it in
  the lab (fork `left`'s slow player at the boss, with the trusted player), or file the reading's player as an ask.

## Late notes

Read at the start, at each append to my notes, and before I finished: 113 rows, LN6 to LN364. Each is listed in my
result. The rows placed at T5: LN37, LN41, LN42, LN250 to LN255 and LN354. LN250 to LN253 are finding 3, LN354 is
finding 2, LN254 is finding 8, LN255 was done in round 5 (F11). LN37 and LN42 are earlier rounds' work: their route
reading is finding 1. LN41 means each item of finding 1, 3 and 5 is this round's to do, not to leave open.

## Asks

Filed: `T5-run-blind` (to the harness): the run policy features no `mech` operation, so the measuring player's draft,
shop, Rest and trophy choices are blind to beast's cards and trophies; and `players.growth-use` passes with no reading.

## Left

- I did not play the text game whole. I played one fight by hand (seed 7101) to check the screen against the rules;
  the first-timer and screen lookers cover play.
- I read fork `gate` again with the trusted player only. The other six forks are the fixer's to read again (finding 1).
- I did not read the route decks or the family decks (LN252) as whole decks. The table in finding 3 is each card in
  the starter.
- I did not run the beast test suites. The trunk's HW commit made the held-falls example a plain test.

## Done, and what is open

Done: the gate's verdicts read against the owner's rows; fourteen promises probed on the real pack, all holding; one
fork read again with the trusted player and with the boss search; 40 runs of the measuring player read for its run choices; one ask filed.

Open for the fixer: findings 1 to 8 above. Finding 6's harness half waits on `T5-run-blind`.
