# T5 r1 p1 triage: only-skating's probes

The lane is `yard-trunk-lanes/only-skating/gameplay` at `d7d0b6e8b`. I read the six players' reports, `bible/forks.json`,
the 25 arm chunks in `run/jobs/T5/r1/p0/`, every reading in `run/lab/`, and the late notes. I checked each defect
below in the code or by a run of the pack. I changed no game code. I wrote one test file,
`yard/games/only-skating/test/probes-t5.test.ts`: 9 tests, and each fails now for its finding's reason.

## The round in one paragraph

The six seats won 10 of 12 Hard runs, and every win landed 720s. The two runs that refused spin lost (model-c run 2,
model-d run 2). The job's 25 fork arms drafted with no lift table: the census wrote `lab/lift.json` three hours after
the fork chunks ran (ask `T4-forks-lift`, closed by harness HX-a for the next job). So every arm won 0 of 200 and landed
no 720. I ran 17 of the chunks again with `--lift lab/lift.json` (the selective drafter), on the same 200 dev seeds, in
my scratch (`scratch/T5/r1/p1/triage/forks/`). That player wins 37 of 200 on the built arms. Those readings close ten
forks and leave `letoff-when` open. The three worst defects: the bare starter wins 0 of 200, so the gate
`players.wins-through` fails; no seam between acts plays a scene (gate `content.act-seams`); and one route carries every
win.

The lab's readings are of this content (`28fea46ef8bab301`) on an older engine (`07fefcd221e5f92b`; the lane is at
`a49a9bcfc8606901` since the HX merge). So I ran only the gate's checks that read no lab file.

| Check | Class | At `d7d0b6e8b` |
|---|---|---|
| `content.board-ways` | gate | pass |
| `content.act-seams` | gate | fail: no scene at either seam (finding 2) |
| `fights.harder-pays` | gate | pass |
| `content.card-words` | band | pass |
| `content.count-twice` | band | pass |
| `content.counts-explained` | band | fail: 9 faults on ridden, Hold, held through, sand and cracks (finding 13) |
| `players.wins-through` | gate | will fail: the census's bare starter wins 0 of 200 (finding 1) |
| the other 10 lab checks | | not run: their readings are stale against the engine |

## The forks

"Drafted" is my rerun with the selective drafter: 200 dev seeds, paired across arms, so about eight runs won either
way is noise. The routes and fixed-deck measures (step-720's routes, hold-reader, quick-line, draw-grows, scout-twice)
are the job's own, and do not depend on drafting.

| Fork | Closed on | The numbers |
|---|---|---|
| step-720 | `four` (built) | Routes: partners 2.66 against `curve`'s 2.37, against `routes.line`; random hands with a spin card 2 of 48 on both. Drafted: `curve` wins 49 runs through the 720 and 1 through no route, against `four`'s 33 and 4. `curve` misses the line and gives fewer wins to routes other than the 720, so the direction rejects it. Four seats favour `four`. |
| unwind | `half` (built) | Drafted: spin decks land 2.74 720s a run under `half` and 2.56 under `turn`; other decks 0.25 on both. `turn` lowers the spin decks and not the rest. First-timer-b's replay under `turn` loses the Cook fight's ridden 900 (L207). |
| letoff-when | **open**: variant `standing` | Drafted, wins by offer arm: `owes` weighed 37, never 38, always 3; `standing` weighed 18, never 35, always 1. `standing` was read through a weighing that never reads the fork (finding 5): it prices a let-off before the boss that `standing` forbids, so it takes gifts whose Bailiff always comes. All six seats favour `standing`: under `owes` a spin deck lets every debt go within a fight or two (model-d 8 of 9, first-timer-a r2 8, model-b r1 6), and taking every gift is its best play. Settled by: the job's letoff-when and offer chunks on both arms after finding 5, reading weighed against never and always on each arm. |
| gift-size | `small` (built) | Drafted, weighed against never: `small` 37 and 38, `round1-flat` 36 and 37, `round1-rise` 29 and 34. Later plain fights cost more than Act 1's on every arm (+4.95, +3.33, +3.56 health), so no arm cruises on average. No arm has weighed beat never, so none holds the direction. The larger gifts change nothing beyond noise, and a freed gift dealt dead costs `round1` 3.6 health a fight against `small`'s 1.75. Act 1 let-off runs: 3 of 3, 3 of 3 and 2 of 3 won (too few to read). |
| breath | `winded` (built) | Drafted: Winded on 17.8% of owed turns. She is hit on 18.8% of them under `winded`, against 27% with breath off (`hard-fight`), so she covers to keep her breath. Weighed against never: 37 and 38 under `winded`, 39 and 37 under `hard-fight`, the same within noise. Four seats favour `winded`. `hard-fight` brings 0.61 Bailiffs a run between bosses, takes a gift in 189 of 200 runs and spreads the gifts taken (Nerve 39%). That is a candidate for LN316 if finding 4 needs it. |
| ride-pays | `gifts` (built) | Drafted: she rides on 8.6% of turn ends on both arms, and the starter rides on 3% in Act 1's plain fights on both. One party of fifteen (the knights) changes how she ends her turn on a fifth of turns or more, on both arms. `energy` moves neither, and its extra wins (weighed 44 against 37) all come through the 720 (40 runs against 33). First-timer-b: the arm is Speed's own effect (LN174). |
| hold-reader | cut: the Held Line goes | Routes: the Held Line with partners 2.18 under `spent` and 1.83 under `grabs`, against `routes.line`. Random hands with Hang On: 0 of 48 on both. The direction says that if neither arm clears, the Held Line is cut and grabs stay the line's guard. LN353 says the same of held. Model-b's Hang On read 27 twice with Slate Grip Tape and fed two 720s; model-d's never paid; no other seat took it (finding 11). |
| quick-line | `six` (built) | Routes: partners 2.55 and 2.55 (dev, confirm) under `six`, and 2.68 and 2.69 under `seven`. Alone, under the line on both. Both clear, and `six` is nearer the line. |
| draw-grows | `flat` (built) | A grown deck against its smaller self, over 15 route-and-act cells: `flat` loses only Bargain in Act 3, by one run of 40 (33 against 34) at the same health. `per-four` loses none. Growth already pays: the table drafter beats taking none by +4.93 fights a run (`lab/growth.md`). Three seats favour `flat`: decks of 23 to 30 found the 720 pair most fights at five cards, and `per-four` would find it every turn. |
| scout-twice | `all` (built) | A fight from full health: none 0.95, one 0.91, two 0.98 (`all`) and 0.96 (`draw-one`). The second Scout pays more than twice the first on both arms. |
| offer | `weighed` (built) | Drafted, run policy: weighed 37, never 38, always 3. The job's lookahead pass: weighed 64, never 58, always 55, unasked 49. The lookahead refuses 91%, 89% and 69% of offers by act. No searching player takes nearly every gift, so `unasked` is not the game's (LN319, LN322). Weighed does not beat never: finding 4. |

## Findings, worst first

Each finding with a unit test has it in `test/probes-t5.test.ts`, named "finding N". I merged duplicates across seats.

### 1. The bare starter wins no run, so the gate `players.wins-through` fails (worst 3; B5.29-wins-through)

- **Evidence.** In the census, the strongest player and the expert each win 0 of 200 with the starter
  (`lab/census.md`). 147 of those runs die in Act 2 and 53 in Act 3, and none passes Lord Alabaster. A player five times
  as wide also wins 0 (`lab/player-cause.json`), so the content is the cause.
- **Theory.** Act 2's plain fights end most runs. Model-c run 1 fell to 6 of 70 there, and run 2 lost 58 to the Larder
  and to three 30-health Footsore Troopers. The starter has no spin (promise 19) and lands only what it adds.
- **Mend.** Tune the pack until the measuring player wins with the starter, at least `measure.least-wins` runs of
  200. Start with Act 2's plain fights (the Greedyguts' bite and mend, the Footsore Troopers) and the heal between acts.
  Then read finding 3's routes again, so the 720 does not cruise further.
- **Test.** The gate itself, on a census made at the lane's head.

### 2. No scene plays at either seam between acts (worst 3; gate `content.act-seams`, B5.14-seam-shown)

- **Evidence.** The pack's acts carry no `closing` and no `opening`, and the story has them (`bible/story.ts`:
  `a1-close`, `a2-open`, `a2-close`, `a3-open`). Model-c 14, model-d, first-timer-a 6 and first-timer-b 13 saw only
  "ACT TWO: NO MAN'S LAND." and then a fight.
- **Test.** "finding 2: each act that leads to another has a closing, or the next act an opening."

### 3. One route carries every win, and a spin deck cruises (worst 3; LN347, LN296, band `balance.no-cruise`)

- **Evidence.** Drafted, built arms: decks that turned the 720 won 33 of 90, the rest 4 of 110, and runs with no 720
  won 1 of 89. All 10 of the seats' wins landed 720s. Both runs that refused spin lost, with a best landing of 109
  (model-c) and 85 (model-d). After the 720 came online, Act 2 and 3 fights ended on turn 1 or 2 (model-a run 1, model-b
  run 1, model-d run 1). First-timer-a: "After the 720 arrived, every fight played the same way."
- **Theory, tested in play.** The spin step is a cliff: x1.75 at three half turns, x4 at four. A 540 and any one half
  turn (Kick Turn, Wind Up, Frontside 180) reach it from two cards in one hand. Grinds and flips grow by addition (Pop
  Out +6 a grind), and only Pressure Flip multiplies, by half again. The other routes clear their line from full health
  (draw-grows: every route wins its fights in Act 1) and then lose whole runs.
- **Mend.** By LN347, make the other routes win and do not weaken the 720: give the Long Line, the Quick Line and the
  Bargain a payoff that multiplies, or a finisher that scales with their count. Do not cut the 720's step (`step-720`
  closed on `four`).
- **Test.** The job's `byRoute` and `never720` on the drafted arms. A route other than the 720 should win beyond noise
  of the 200.

### 4. The gods' offer asks no judgement of the measuring player (worst 3; LN324, LN348, LN351, LN373)

- **Evidence.** Drafted: weighed 37, never 38, always 3. Taking everything is the worst arm, as LN324 holds, but judging
  each offer ties refusing them all, on every gift size and breath arm. Of the 239 gifts taken, 155 were Nerve (65%). The
  measuring player takes a gift in 135 of 200 runs and refuses most offers. The lookahead refuses 91% of Act 1's offers.
- **Theory, with its test.** Three of the five gifts pay on a ride: Speed on a turn the line came through, Air on a
  ridden line, and Grip's Hold, which guards a ride. She rides on 8.6% of turn ends (finding 12). Nerve and Luck pay
  every turn, and the weighing's share puts Nerve at 0.3 and Luck at 0.2 (`DebtTuning.weigh.share`). LN373's refusals
  come from `pBlind` 0.05 for any deck under five half turns, so the Bailiff is all but certain, and from breath's 0.5
  for each fight left. The test of the second half: `breath: hard-fight` sets breath's term to 0, and the same player
  then takes a gift in 189 of 200 runs with Nerve at 39%.
- **Mend.** Size the gifts and the Bailiff until weighed beats never by more than eight runs of 200 and never beats
  always (LN348). Give Speed, Air and Grip a pay that does not wait on a ride, or make riding pay (finding 12). Price
  Nerve and Luck by what they give in play (model-a: Luck's card cancels Winded).
- **Test.** The fork chunks' `byOffer` and `gifts.topShare`.

### 5. The weighing never reads letoff-when, nor where the offer stands (worst 2; fork letoff-when, LN345, LN373)

- **Evidence.** `mechanics/debt/weigh.ts` sets `p`, the chance a 720 lets the debt go before its boss, from the deck's
  half turns alone: 0.6 for five or more and 0.05 below. Under `standing` nothing goes before its Bailiff stands, so
  every Bailiff comes, and the weighing still prices him at (1 - p) (model-a 4, model-b 5). `p` is also a step on the
  deck's total and not on the fights left. Model-d counted it: his 19-card deck held a one-turn 720 in 8.4% of five-card
  hands. At the act's last Rest no fight comes before the boss, and the weighing still listed Grip, Air or Luck first
  (model-b [180], [100]; model-d lines 102, 181).
- **Test.** "finding 5: under letoff-when standing, a gift at a mid-act Rest is worth less to a spin deck than under owes."

### 6. Grip's Hold works while Grip's Bailiff stands (worst 2; promise 15)

- **Evidence.** Model-c run 1, lines 73-75: "Hold keeps the line: 0 Hold left." while the screen said "Grip's Bailiff
  stands: Grip does not work while he does". `line/state.ts` `initLine` gives the fight's first line Grip's Hold before
  the boss's first turn start brings the Bailiff in.
- **Test.** "finding 6: owing Grip into a boss fight, once its Bailiff stands the line has no Hold from Grip."

### 7. A landing's rest goes to the leftmost foe, not the next one (worst 2; promise 6)

- **Evidence.** All six seats read "If that foe falls, the rest carries on to the next foe standing, left to right" as the
  foe after the named one. `line/landing.ts` goes from the named foe to the first of the board: "Crawler 2 is defeated.
  Greedygut is hit for 12", with Crawler 3 still standing (model-c run 1 line 139, model-d run 1 line 174, first-timer-a
  r2 [206], first-timer-b L154). The screen never shows where the rest goes (model-d).
- **Mend.** Carry on to the foes on the named foe's right, then from the left. Show the spill on the landing.
- **Test.** "finding 7: landing on the middle of three foes, the rest goes to the foe on its right first." In the
  pack's Pressed Men with the middle trooper at 1 health, the left trooper is left at 29 and the right one at 40.

### 8. Hook Bearings does not count the Bailiffs a fight places (worst 2)

- **Evidence.** "While a Bailiff stands, every trick adds 2 more" added nothing in The Bailiffs (Act 3's `a3-early`)
  (model-b [238], first-timer-a 8). `line/cardop.ts` reads `bailiffsStanding`, which counts only a debt's Bailiffs.
- **Test.** "finding 8: in The Bailiffs, a trick played with Hook Bearings adds 2 more than without."

### 9. The Unbending spends one turn in three doing nothing (worst 2; LN74, band `content.boss-threatens`)

- **Evidence.** `lab/boss.md`: the Unbending idles on 71% of its turns after set-up. Its cycle is Plate Wall (Block, no
  hit), a hammer, then `TURN`, "Turning Round", which has no operation (`content/act1.ts`). Four seats rode for free
  over its wall and its idle turn. Model-d: "the Unbending Captain was cheaper than the Sisters (9 health)". Lord
  Alabaster's "Call an Attendant" also hit for 0 in both of first-timer-b's runs, and both final kills came from that
  free ride. The boss reading reads it as set-up that came due, so it is a note and not a defect.
- **Mend.** Make the turn threaten: the wall that stays raises the next hammer, or the turning is a hit.
- **Tests.** "finding 9: every move of a boss or an elite does something" and "finding 9: the Unbending Sentry, met in
  plain fights, has no move that does nothing either."

### 10. The offer hides what its debt costs (worst 2; promise 25, LN172)

- **Evidence.** "Luck (a debt): 1 more card each turn" names no cost. Winded showed in the next fight and the Bailiff at
  the boss, each the first word of it (first-timer-a 2, "where a first-timer gets lost" 1). First-timer-b: Dues was
  never named and its size could not be read.
- **Test.** "finding 10: each gift at a Rest names the Bailiff its debt brings and the card a hit costs while she owes."

### 11. Fork hold-reader closes with neither arm clearing: the Held Line is cut (worst 2; LN353)

- **Mend.** Take out the `held` count and Hang On's reader of it. Hang On is retuned, not dropped (LN85), to a card that
  reads no count only it reads: for example a grab that guards the line, as the direction keeps grabs. The plan's
  `archetypes` already leaves the Held Line out, and `SCALES_SAID` loses `held`.
- **Test.** "finding 11: the line keeps no held-through count, and no card reads it."

### 12. Riding is rare, and the parties' wants that act on a ride never bite (worst 2; LN350, LN352)

- **Evidence.** Drafted: she rides on 8.6% of turn ends and bails 0.02 times a run. One party of fifteen changes how
  she ends her turn on a fifth of turns or more. The seats rode on 3% to 19% of turn ends, and only when their turn could
  not bail.
- **Cause, found in play and checked in the code.** A plain line ridden one turn lands what two landings would, and
  pays +2 on every hit (promise 8). One Hold takes one hit, so two hitters past Block always bail, and most plain fights
  have two or three foes (model-a 10). The `energy` arm adds an energy and the ride share stays at 8.6%, so the pay is not
  what holds riding back. The bail is. The Licensed's fee, the Forewarned's hidden move and the Attendants' polish act
  only on a riding line, so they never meet her (model-a 11, model-d). Everybody Falls, Wire Pads and Bail Out need a
  bail, and no seat bailed on purpose.
- **Mend.** Make a ride worth its risk against several hitters: Hold that takes a hit from each foe, a bail that keeps a
  share of the line, or a ridden line that grows. Read it on ride-pays' measure. A fifth or more of turns should ride,
  and six or more parties should change the end of the turn.
- **Test.** The ride share and `parties.fifthOrMore` in the fork chunks.

### 13. `content.counts-explained` fails on 9 faults (worst 2; band, LN172)

- Ridden shows what it does in 11 of 58 fights: riding is rare (finding 12).
- Hold's claims say the turn raises it, and no turn did in 141 fights. Play shows it saves health, and its sentence does
  not say so. First-timer-a could not explain Hold after two runs.
- Held through: two faults, which go with finding 11.
- Sand: nothing raised it in 24 runs. Only Lord Alabaster throws it, and few measured runs reach him (finding 1).
- Cracks: three faults. The sentence says a crack costs health at the next turn's start and in their turn, and taken
  away it never did. Play shows a crack's gift (Nerve) giving Block, and the sentence does not say so.
- **Mend.** Rewrite each count's claims and sentence to what play shows. The band's own reading is the test.

### 14. The census calls Ask Them and Borrowed Air duds, read where their debt can never go (worst 2; LN79, LN81, LN86)

- **Evidence.** Ask Them -4.12 and Borrowed Air -3.78 for the strongest player, with 138 and 126 more runs lost in
  Act 1. In the seats' spin decks both were among the strongest cards. Ask Them's debt is the oldest, so the same turn's
  720 lets it go, and it gives two energy and two cards for nothing (model-a 3, model-d, first-timer-a, first-timer-b).
  Wind Up reads -0.28 in a starter with nothing to wind, and it made four of first-timer-b's largest landings.
- **Theory.** Two causes. (a) The census adds the card to the bare starter, where no 720 is possible: ask
  `T5-census-partners` to the harness. (b) The measuring player plays Ask Them into Bailiffs it cannot meet. Its leaf
  prices a debt at (1 - p) of 1.2 of the Bailiff's hits, half again for each debt owed (`weigh.ts` `bailiff`). A boss
  brings every Bailiff in, each half again bigger for every other debt, so a fourth Ask Them costs far more than its
  price.
- **Mend for (b).** Price a debt's Bailiff by what he costs at the boss, all of them together. Then read the census
  again: a spinless deck should stop playing Ask Them after its first debt.
- **Test.** The census's Ask Them arm after the ask is answered.

### 15. The gift is offered before the stash and before the gods' line (worst 2)

- **Evidence.** "Before you choose you can also: Walk on (nothing owed) / Grip (a debt)" appears on the first fight's
  card screen, before the stash's two parts. The gods' "Take the wrapped one. You can pay us later." plays after the
  stash, when the gift is already shown (model-a 8, model-b, model-c, first-timer-b 1). Core lists a module's hub acts
  on every reward screen (`run/rewards.ts` `rewardActions`), and `offerPlace` reads the run, which does not hold the
  reward queue.
- **Mend.** Play the gods' line with the first card screen, or make the stash's offer stand once the stash is chosen.
  The fixer writes a test with the mend, and files an ask if the module cannot see the queue.

### 16. Write the closed forks into the plan and the pack (worst 2; the stage's task)

- `bible/plan.ts`: each fork's closed arm, a dated comment for each, and `forks` left open: 1 (`letoff-when`).
- Hold-reader's cut, from finding 11: `SCALES_SAID`, Hang On's words, and the counts.
- Promise 6's words with finding 7. Promise 25's words with finding 10.

### 17. Screen words (worst 1, except where marked)

The fixer writes a test with each mend.

- The ride row never says the ride would bail. "Incoming: 7, 2 after Block" was over her Block of 5, and the line was
  lost (model-a 9, first-timer-a 3). Worst 2.
- Intents add "(counts its Ridden +2 by then)" before she chooses, and only the first foe's intent counts its Ridden
  (model-d, first-timer-a, first-timer-b 11).
- Guard intents do not say each hit is 1 more for each trooper standing, so a hit lands lower than the intent once an
  ally falls (model-a, model-c 11, first-timer-a 5).
- "Penance: hits 1 more for each trick ... and 3 damage" reads as two moves. "Take a Bite: 10 damage and mends 6" does
  not say who is mended, and it read "mends 0" at full health.
- A landing says "a 720" for a 900 or a 1080. Its breakdown leaves out Air's quarter, Rattled's half and Patchwork
  Deck's quarter ("line 32 x1.75" landed 70).
- "Walk on (nothing owed)" stays listed after a gift is taken. Taking a gift prints nothing, and no screen names the
  gifts held or owed (first-timer-b 8).
- Sign Here gives the foe "Dues +3" at once, and the card does not say so (first-timer-a 14).
- "The Bailiff is beaten ... he takes its gift with him" is said for a bare debt. "Loot: 1 coin taken" prints before
  its own hit. An overkilled foe "takes 42" on 9 health. Foes are numbered from 2. A grabbed line still shows "Rides on
  with ...".
- Lines with no speaker, and lines before what they name (first-timer-a 10, first-timer-b 12). The story's
  renaming is LN282's, at T7: Gristle the Cook still has that name.

### 18. Smaller pool and map findings (worst 1)

- Frontside 180 does what Kick Turn does at the same cost and rarity, without Kick Turn's 3 Block (model-d). The census
  reads them at +0.67 and +1.83. Retune Frontside 180 (LN85).
- Hook Bearings and Bailiff's Receipt pay nothing without a debt, yet they were the Walking Cathedral's whole part
  choice (model-a 13, first-timer-b).
- Act 1's and Act 3's row 9 is two or three identical Rests, a choice with nothing in it (model-a 15, model-b, model-d).
- For A3 (LN332, LN340): the pool has two rares, and every card screen that showed a rare showed 540 or Everybody Falls
  (9 and 8 screens in first-timer-b's runs). The stash gave the same two parts in both of model-d's runs.

## The job's readings

- **Strength.** No card carries a deck, and no card does the starter's work. The starter-work table credits no card at
  all, since a landing names no card (ask `T5-strength-credit`, filed by model-a). Nothing moves on it.
- **Census.** Ask Them, Borrowed Air and Wind Up: finding 14. Stalefish (-0.07, then +0.29 for the expert) and Wind Up
  change sign between the players. Stalefish is a grab of 2 that gives 2 Hold, and Hold pays only on a ride, which the
  strongest player seldom takes (finding 12). Why the expert reads it higher is not read here. No card moves on the census until finding 1 and the ask are
  answered.
- **Player cause.** It reads "trusted": the base player and a player five times as wide both win 0 of 200. The content
  is the cause (finding 1). No beam goes into `players/search.json`.
- **Growth.** Growing pays: the table drafter beats taking none by +4.93 fights a run and wins 44.5% of runs, against 0%
  for none.
- **Boss.** The Unbending idles (finding 9). Every boss threatens from its first turn, and none is felled on the first
  turn in the lab. In play, the 720 felled 4 of 4 bosses and Act 3 elites on turn 2 or 3 (model-c). LN74 welcomes that
  when it is rare, and finding 3 makes it rare.
- **Fights that end.** Every fight ended (201 won, 21 lost), and none was left unable to end. 222 were long: the Pay
  Wagon 97, the Cook 74, the Larder 25, the Oathless 22, all with a starter's deck. Their "work undone" is the line, which
  her own landing empties by rule. No rule needs mending.
- **Pool.** Not read: there is no `lab/pool-seen.md`, and the gate makes it.

## LN315's five readings (drafted, built arms)

1. **Let-off.** 69 of 200 runs let a debt go. The first comes in Act 1 in 3 runs, in Act 2 in 46 and in Act 3 in 20.
   1.88 720s a run.
2. **The power.** 135 of 200 runs take a gift, and win 36 of 135, against 1 of 65 for runs that never take one. The
   runs that take are mostly those holding a 720 deck.
3. **The debt's cost.** 341 Bailiffs at a boss and none outside. 215 gifts were taken back. A plain fight costs 4.66
   health with a gift and 5.66 without.
4. **Cruise.** The 3 runs with an Act 1 let-off won all 3, and their later plain fights cost 1.83 and 6.27 health,
   against 4.38 and 9.87 for the rest. LN297: no scaler counts a starter card, since the starter holds no spin, no kind
   and no Hold (promise 19).
5. **Parties.** One of fifteen (the knights) changes the end of her turn on a fifth of turns or more. Eight do so on
   under a tenth.

## Promises play broke

- **Promise 6.** The rest goes to the leftmost foe (finding 7).
- **Promise 15.** Grip's Hold works while its Bailiff stands (finding 6).
- **Promise 25.** The offer says it is a debt and not what the debt does (finding 10). It also stands on the first
  card screen before the stash (finding 15).
- **Promise 29.** It holds as written. The weighing it names is finding 5.

## Routes each closed arm leaves

- **Seven-twenty.** A 540 with any half turn, or two spin cards with Bell-Metal Bearings. It comes together with the
  first 540: in Act 1 for the seats, and in Act 2 for the drafter (46 of 69 first let-offs). It wins the runs.
- **Long Line.** Grinds with Pop Out and Lockdown. It wins its fights from full health and loses whole runs (model-c
  run 2, model-d run 2). It needs finding 3.
- **Quick Line.** Flips with Roll Away. It clears the line with its partners (2.55), and no seat built it.
- **Bargain.** Kept gifts with Cracked Deck and Owe It. It is strong once gifts are kept for good, so it rides on the 720
  under `owes`: the open fork.
- **The Held Line.** Cut (finding 11).

## Duplicates merged, and what is not this lane's

- The job's undrafted arms: model-a 1, model-b 1, model-c 1, model-d, first-timer-a and first-timer-b. Closed in the
  harness by `T4-forks-lift`. My rerun stands in until the next job.
- Finding 3 merges model-a 2, model-b 2 and 4, model-c 1 to 3, model-d 1 and first-timer-a 1.
- Finding 4 merges model-b 2, model-c 4 and 5, model-d 2 and 3, first-timer-a's offer section and first-timer-b's LN373.
- **Harness asks, open, not this lane's:** `T4-pick-shown` (Scout the Spot takes by rarity, never shows the three, and
  can take a card she cannot play while Roped: model-a 6, model-c, first-timer-a 7), `T5-land-match`, `T5-fix-back`
  and `T5-strength-credit`.
- **Filed by me:** `T5-census-partners`.
- **Not this stage's:** the wiki and the front page, where a first-timer learns the line, the ride and Hold (W1). The
  3D stage (LN329 to LN372, T7). The map's party marks (LN361, A1). Act 2's broken board (LN283, A4).

## No step back

The seats found one route winning every strong run, and they did not find the game solved. Plain multi-foe fights
decided runs (model-c 6), Act 1 asked real choices before the 720 came online, and under `standing` the offer asked
judgement (model-b run 2 refused 12 of 13 gifts and won). LN347 mends this by making other routes win, which is this
stage's and A3's work. I ask for no step back.

## Decisions

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Ran 17 fork chunks again with the lift table and closed forks on them | Close on the job's numbers, or on play alone | The job's 25 arms drafted nothing: 0 of 200 won, 0 720s. The drafter wins 37 of 200 | Run the job again, then close on it |
| `letoff-when` left open as the variant `standing` | Close on `owes`, which the measure keeps, or on `standing`, which all six seats favour | `standing` was read through a weighing that ignores it (weighed 18, never 35) | Set `letoffWhen` in the pack's tuning |
| `breath` closed on `winded` | `hard-fight`: Nerve 39%, gifts taken in 189 of 200 runs, Bailiffs between bosses | Weighed 39 against 37, within noise. She covers to keep her breath (hit share 18.8% against 27%) | Set `breath: "hardFight"` |
| `draw-grows` closed on `flat` | `per-four`, which loses no cell | `flat` loses one cell by one run of 40 at the same health, and growth already pays (+4.93) | Set `drawGrows: "perFour"` |
| The Held Line is cut, and `held` with it | Keep `spent` as built | Neither arm clears `routes.line` (2.18 and 1.83). LN353 | Remove finding 11's test, and keep the count |
| The rest of a landing goes to the right of the named foe | Keep the leftmost, and reword rule 5 and promise 6 | Six seats read "next" as the foe after it, and the targeting then decides more | Reword, and change finding 7's test |
| Hook Bearings counts every Bailiff | Reword it to "a Bailiff collecting a debt" | Its words, and The Bailiffs fight gives it a place | Reword, and change finding 8's test |
| No step back | One round back to the pool | Above | The owner's word |

## Late notes

53 rows at my last read, unchanged since the start. Each row's handling is in the result's `late_notes`.

## Done

- Read the six reports, the forks, the job, the lab's readings and the late notes.
- Checked each defect in the code or by a pack run.
- Ran the six cheap checks, and 17 fork chunks with the drafter.
- Settled ten forks and left one open.
- Wrote 9 failing tests.
- Filed one ask to the harness.

## Open

- Findings 1 to 18, for the fixer.
- Fork `letoff-when`, left open as the variant `standing`.
- The census's route cards (ask `T5-census-partners`), and Scout's pick (ask `T4-pick-shown`).
- Every lab reading, to be read again on the lane's head after findings 1 and 3.
- The offer chunks' lookahead pass with the drafter was not run. No confirm seeds were played.
