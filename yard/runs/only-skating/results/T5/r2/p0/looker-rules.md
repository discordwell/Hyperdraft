# T5 r2 p0: looker-rules

Stage T5 (probes) of `only-skating`, round 2, the look through the rules and the owner's rows. I read the plan's
promises and forks (`bible/plan.ts`, `bible/forks.json`), the rules the player reads (`mechanics/line/words.ts`
`rulesAt`, `mechanics/debt/observe.ts` `debtRules`), the code that plays them (`mechanics/line/*`, `mechanics/debt/*`,
`content/*`), round 1's results and the gate at this head. The lane is
`yard-trunk-lanes/only-skating/gameplay` at `78c6c7500`. Nothing in the game, core, sim, discover or players changed
since the gate ran at `e0c6bf9c9`, so `run/verdicts/T5.json` is this tree's gate.

I trusted neither the builders' summary nor their tests (all 471 fast tests pass). Each finding was seen on the real
pack with a probe of my own. The probes are in my scratch folder,
`yard-trunk-lanes/only-skating/scratch/T5/r2/p0/looker-rules/`: `probe.ts <name>` (run with `node` from the lane's
`yard/` folder), `tally_offers.py`, and three sim samples with their run logs and accounts (`askthem*`, `confirm8.json`,
`lift40.json`, `lift-report/`).

## The gate at this head

| Check | Class | State | What fails |
|---|---|---|---|
| `content.act-seams`, `content.board-ways`, `fights.every-fight-ends`, `fights.harder-pays`, `players.wins-through` | gate | pass | |
| `balance.growth-pays`, `balance.no-cruise`, `content.card-words`, `content.count-twice` | band | pass | |
| `bold.far-stronger` | band | fail | the harness's own reading: a landing names no card (open, ask `T5-strength-credit`) |
| `content.boss-threatens` | band | fail | the Unbending idles on 30% of its turns (finding 4) |
| `content.counts-explained` | band | fail | Ridden shows what it does in 19 of 61 fights (finding 7) |
| `content.dud-census` | band | fail | Ask Them, Borrowed Air (finding 6) |
| `fights.safe-wait` | band | fail | the elite tier is a safe place to wait (finding 5) |
| `content.pool-seen-census` | advisory | fail | noted for A3 (below) |
| `players.growth-use` | advisory | untrusted | no reading |

## Findings, worst first

### 1. A ride never risks a bail, so the mechanic's risk is never taken (worst 3; LN350, LN352, LN316)

- **Rule.** Rules `line.bail` and `line.hold`, promises 9 and 10. The page (synthesis section 3): "Ridden is the risk
  inside a fight", and *Everybody Falls* "pays a line that took the risk and lost".
- **What the game does.** Every hit's size is on the screen before she ends her turn: each foe's intent, Ridden's +2,
  the Mummer's cue and the Huntsman's net. Only the Forewarned hide their move, and only after the line has ridden a
  turn. A bail is therefore never a risk. It is a known result. The searching player rides only where no hit passes
  her Block or Hold, and it never bails.
- **Seen.** 40 whole Hard runs, the strongest player's flags with the lift drafter (dev seeds 0 to 39,
  `lift40.json`, accounts in `lift-report/`): she rides on 324 of 3,037 turn ends (10.7%), spends 35 Holds and bails
  0 times. Round 1 read 8.6% and 9.0% rides and 0.01 bails a run.
- **What that leaves dead.** Every rule that waits on a bail or on a riding line: *Everybody Falls*' reader ("if your
  line has bailed this fight"), *Wire Pads*, *Marble Bearings*, the Bailiff a bail brings (`debt.bail`), and the
  parties whose want acts on a riding line: the Attendants' polish, the Licensed's fee, the Forewarned's hiding, the
  Huntsman's net, the Lord's heave. LN352's reading (2 parties of 15 change how she ends her turn on a fifth of turns
  or more, round 1) has this cause. Ridden's count (finding 7) and three of the five gifts (finding 3) do too.
- **The theory, with its test.** A ride is chosen by a Block sum, not taken as a risk. The test: the bail count of the
  strongest player's whole runs. It should rise above 0 once the mend is in, and the ride share should rise with it.
  Whatever the mend, it must keep promise 3 (what the screen shows is what is dealt).

### 2. Wind Up's half turns never unwind on a riding line (worst 2; promise 7)

- **Rule.** Promise 7 and rule `line.ride`: "Each time it comes through their turn, its spin unwinds a half turn."
- **What the game does.** The shown spin is `landingHalf`, the line's own half turns plus each Wind Up while the line
  holds a spin trick (`line/landing.ts`). The ride unwinds only `half` (`line/ride.ts` `lineTurnStart`, `unwound`).
  Once the spin tricks' own half turns are gone, the Wind Ups' stay for good.
- **Seen.** `probe.ts windup`: a line of Frontside 180 (one half turn) and two Wind Ups, ridden four turns under
  Block, reads spin 540, then 360, 360, 360, 360. By the rule it reads 540, 360, 180, 0. Wind Up costs 0, so a rider
  can bank half turns toward a 720 at no cost, and Air's "a riding line's spin does not unwind" buys nothing for them.
- **Test for the fixer.** The same line ridden three turns lands at ×1, not ×1.5. Or, if Wind Up's words ("when it
  lands") are kept as the reading, the screen's spin and the rule's words leave Wind Ups out of what unwinds, and
  promise 7 says so.

### 3. The gods' offer still asks little judgement (worst 2; LN322, LN323, LN348, LN373, LN351)

- **Seen.** The same 40 runs (`tally_offers.py lift-report`): gifts shown and taken by act were 194 and 16, 146 and
  4, 114 and 6. That is 92%, 97% and 95% refused. Only 20 of 40 runs take any gift. LN322 asks for refusals well
  between never and always in each act. LN373's "a strong player takes some" holds by the run and not by the act.
  LN348 is unmet: round 1's fixer read weighed 163, never 170 and always 6 of 200, so judging each offer does not beat
  refusing them all. Nerve is now 9 of the 26 gifts taken (Luck 6, Air 5, Grip 3, Speed 3), so LN351's dominance is
  gone.
- **Theory.** The weighing (`debt/weigh.ts`) takes a gift only where the deck can turn a 720 (`halvesFor` 5): then
  `p` is about 0.45 and the boss's and later acts' health count. A deck without five half turns has `p` = `pBlind` 0.05.
  Its gift is then worth its share (0.1 to 0.3) of the plain fights left before the boss, about 2 to 5 health. One
  Bailiff and breath cost about 9. Three of the five gifts (Speed, Air, Grip) pay only on a ride, which is 10.7% of
  turn ends (finding 1). For most decks at most Rests, only Nerve and Luck are live, and both are small.
- **Test.** The fork chunks' `byOffer` (weighed against never and always, LN348), and the refusal share by act.

### 4. The Unbending's Plate Wall does nothing to her (worst 2; LN74, band `content.boss-threatens`)

- The band fails at this head: the Unbending idles on 13 of 43 turns after its set-up (30%, line 25%). Round 1's
  fixer reported "every boss's and elite's move does something now", but only Turning Round was given a hit. Plate
  Wall (`content/act1.ts`, `knight_captain` Block 14, `knight` Block 12) still takes no health, no Block and no card,
  and sets nothing up that comes due. It is one turn in three of both the Captain (a hard fight) and the Sentry (a
  plain one).
- LN74 says a boss that must act "never idles". The mend is in the move: the wall hits, or the hammer that follows
  grows with the Block left (and its intent says so, promise 30).

### 5. Elite fights are a safe place to wait (worst 2; LN180, band `fights.safe-wait`)

- The band fails on the elite tier. The waiter loses 12.2 health a fight against the plain player's 3.1. Waiting 4
  turns costs 3.0 in the middle fight, under the line of 4 (1 a waited turn). The waiter's line was Brace 63 times,
  an empty end of turn 47, a ride 33.
- **Theory.** No elite's threat grows the longer the fight runs. The bosses grow (the Pay Wagon's cannon, the Cook's
  cleaver, the Lord's "Off the Floor, Please") and the band passes on them. The elites' hits stay the same all fight,
  and many of their turns hit little or nothing: the Unbending's wall and its turn of 5 or 7, the Provost's Call the
  Watch, the Teeming's Brood, the Cathedral's three hits of 3. One Brace a turn covers most of those turns. LN180's mend is that what is held costs more the longer it is held: an elite
  clock. A turn limit is not a mend.

### 6. Ask Them and Borrowed Air read as duds, because the measuring player prices a debt far under what it costs (worst 2; LN79, LN85, LN86, LN90, band `content.dud-census`)

- **Seen in the census.** Ask Them -6.46 [-6.96, -5.95] and Borrowed Air -5.84 for the strongest player, with 131
  and 113 more runs lost in Act 1. The Act 1 boss fight costs 72.2 health on average with Ask Them in the starter,
  against 34.2 without it (census arm `strongest:card:ask_them`, `cost[5]`). Round 1's mend (finding 14(b): one more
  debt priced at what it adds to every Bailiff) did not move them. They read -4.12 and -3.78 before it.
- **Seen in play.** `askthem.json`: 12 dev runs, the strongest player's flags, `--card ask_them`, no draft. All 12
  were lost, 10 of them at the Pay Wagon. The player played Ask Them 2 to 9 times a run and took 4 to 9 Bailiff hits.
  In run `r-0ba3726a`, two debts brought two 30-health Bailiffs hitting 9. The starter landed 7 to 9 a turn, so each
  stood three turns or more and she was Winded throughout, 70 health to 12 in four turns.
- **Theory.** The leaf and the weighing price a debt's Bailiff at `bailiffHits` 1.2 of his hits (`debt/weigh.ts`
  `allBailiffs`, `debt/value.ts`). A deck that lands under his health in a turn takes three or more hits from each, and
  Winded makes the landing smaller still. The player takes on a debt worth 7 to 25 health on its books that costs the
  run. By LN90, the census's reading of these two cards is not trusted until the play is mended.
- **Test.** The census's Ask Them arm, with the debt priced by the turns the deck needs to fell a Bailiff. Ask
  `T5-census-partners` (the bare starter cannot turn a 720) stays open beside this.

### 7. Ridden shows what it does in under a third of the fights it stands in (worst 2; LN172, band `content.counts-explained`)

- The band fails: Ridden stood in 61 fights of 24 runs and showed what it does in 19. Its cause is finding 1: she
  rides only when no hit can bail the line, so taking Ridden away rarely changes the step. It shares finding 1's mend.

### 8. The screen never says a ride would bail (worst 2; promises 3, 8 and 9; round 1 finding 17)

- **Cause, found here.** The intents and Incoming are the forecast of the turn end `none`, which is the ride while a
  line is open (`line/payload.ts`). That forecast plays the bail. When an uncovered ride bails at the first hit, the bail
  clears Ridden, and the later foes show their plain hits. So with Block 0 the first foe's intent says "(counts its
  Ridden +2 by then)" and the rest do not (`probe.ts ride2`). With a Hold on the line the same screen shows Ridden on
  every foe and Incoming equals the hits taken: 27 and 27, 16 and 16, 18 and 18, 16 and 16 (`probe.ts ride3`).
  Round 1 read the asymmetry as a fault of the intents (its open item "only the first foe's intent counts it"). The
  numbers are right. The fault is that nothing says the ride is lost.
- **Seen in a session.** Dev seed 1, Hard, turn 3: one Trooper "intends Bayonet 7 ... (counts its Ridden +2 by then)",
  "Incoming: 7, 7 after Block", Block 0, and the action list offers "Ride on" with nothing beside it.
- **Need.** The ride's row says it bails, and at whose hit ("Ride on: bails at Trooper's 7, past your Block 0").

### 9. Hits grow with no words in their intents (worst 1; promise 30, rule `line.hits`)

- Rule `line.hits`: "A foe's hit grows only when its intent says so. The only other thing that makes a hit bigger is a
  riding line."
- The Levy: `probe.ts levy`, the Provost's fight. The Trooper's Bayonet is 5 on turn 4 and 6 on turn 6, its Rifle Butt
  7 and then 8, as the Provost calls more troopers. The intents say "Bayonet 5", then "Bayonet 6", and no word says
  "1 more for each trooper standing". The Pay Wagon's called troopers do the same. The Act 1 header's claim that "its
  words say it" is not true on the screen.
- Dues: the Oathless (3 a debt) and *The Bailiffs* (2 a debt) hit harder as she owes more. *Sign Here*, which the
  Oathless hands her, raises them at once (`probe.ts oath`). Only a status note says it, not the intent.
- Promise 30's test (`test/foes.test.ts` "the same on every foe of the pack") misses both cases.

### 10. Frontside 180 does what Kick Turn does, less its Block, at the same cost and rarity (worst 1; LN85, LN88)

- They were offered side by side on dev seed 1's first card screen. The census reads them at +0.66 and +2.10. Round
  1's retune was undone because it broke the mechanic page's worked example (turn 5's 23). That example is the page's,
  not the owner's, so it moves with the card.

### 11. The last row before each boss is two to four Rests that look alike (worst 1; B5.21-one-way-board, LN319)

- Dev seed 1, Act 1: "9a Rest > 10a | 9b Rest > 10a | 9c Rest > 10a | 9d Rest > 10a". From 8b the board offers 9b,
  9c and 9d. Each Rest draws its gifts by its own stop, but nothing on the board shows them. It is a choice with
  nothing in it. The check passes, since it counts ways and not kinds.

### 12. Words (worst 1)

- Taking a gift prints nothing. In the session and in every run account, "Nerve (a debt)" is followed by no line.
- The gods' line "Take the wrapped one. You can pay us later." plays on the board after the stash's gift was offered
  and taken.
- The cracks count says "Every crack is a gift working for me". A bare debt (Ask Them, Borrowed Air, the Owing's push,
  *Sign Here*) has no gift.
- The let-off says "A 720." for any landing of 720 or more. A 900 is said "a 900" on the landing line.
- "Penance: hits 1 more for each trick you played this turn and 5 damage" is two hits: the penance (1 a trick, Ridden
  on top) and then the 5. It reads as one hit of 6, while a riding line meets two hits against its Block.

## Held as built, checked

- Promise 12 and LN263: a 720 that clears a plain fight while she owes still lets the oldest debt go, and its gift is
  hers (`probe.ts win720`). LN264: the let-off says the owner's line, read from the story's strings.
- Promises 14 to 16 and 28: a bail while owing two debts in Act 1 brings the oldest debt's Bailiff at her next turn
  (30 health, hits 9). Nerve is off, and she is Winded: a hand of 5 with Luck, against 6 the turn before
  (`probe.ts bail`).
- LN317: at a Rest both gifts are listed, and the offer stays open until Walk on or until every gift shown is taken.
- LN325 and LN327: a part is one of two (the stash, a hard fight) or bought, a fix is in place of a rest, and a gift is
  a debt. The plan's `growth` says which of these each system is.
- LN344: Speed's energy is `hooks.afterDraw` (`debt/fight.ts` `debtAfterDraw`). LN345: `weigh.fightCost` and its rule
  are in `debt/tuning.ts` and `debt/weigh.ts`. LN346: `bellMetal` is "second". LN349: the round-1 arms set
  `bailiff.scale` 150. LN353: no `held` count is left (`line/counts.ts`: line, ridden, hold, spin, sand).
- LN347's fault as written no longer holds: 9 of the 29 wins in my 40 runs landed no 720. Round 1's fixer names the
  cause, the easier late acts, and it stays open there.

## Open, for the harness

- `bold.far-stronger` cannot read this game. A landing is the line's and names no card, so the starter's work is 100%
  unnamed (ask `T5-strength-credit`).
- The boss reading never harvests a map game's hard fight. `harvestBoards` (`packages/sim/src/case-bench.ts`) keeps an
  elite's board only when a lead's `follow` enters it, and a map run enters by `travel`. So `lab/boss.md` reads "no run
  reached" all six elites in 24 confirm runs, and fights each from the starter at ten times its health. The same flags
  on confirm seeds 0 to 7 fought 14 elite fights (`confirm8.json`). Filed as `T5-boss-elites`. The Unbending's idle
  turn (finding 4) is real either way.

## Noted for A3 (LN332, LN333, LN340)

The pool census at this head: a given uncommon shows in 81% of runs (a pool of 20 would reach the line; it has 13), a
given rare in 100% (11 needed; it has 2), a given relic in 80% (15 needed; it has 11). The stash's two parts, Shrine
Nose and Slate Grip Tape, are the same in every run.

## Done

- Read the promises, the rules as the player reads them, both modules and the pack, against the owner's rows.
- Ran 9 engine probes, a 12-run Ask Them sample, an 8-run confirm sample and a 40-run drafted sample, and played the
  opening of one Hard run through `play:session`.
- Filed one ask to the harness: `T5-boss-elites`.
- Changed no game code and wrote no test.

## Open

- Findings 1 to 12, for the fixer.
- Asks `T5-strength-credit`, `T5-census-partners` and `T5-boss-elites`, for the harness.
- Not re-measured here: LN348's three offer arms (round 1's numbers stand), LN352's party table, and the gate's lab
  readings. The drafted player won 29 of 40 Hard runs in my sample (round 1's fixer read 82%). That is a tuning
  concern for A3 and A6, not a rules fault.
