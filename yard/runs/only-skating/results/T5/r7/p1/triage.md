# T5 r7 p1 triage: only-skating's probes

The lane is `yard-trunk-lanes/only-skating/gameplay` at `aea93f0b5`, the build all six seats played. I read the six
reports, `bible/forks.json`, the job's 18 chunks (`run/jobs/T5/r7/p0/`), every reading in `run/lab/`, the open asks and
the late notes. I checked each code defect in the code. I changed no game code. I wrote one test file,
`yard/games/only-skating/test/probes-t5-r7.test.ts`: 20 tests, each failing now for its finding's reason, and the
game's typecheck passes with it. I filed one ask to the harness (`T5-count-twice-multiplier`).

## The round in one paragraph

The game is far too easy for anyone who drafts, and spin carries it. The seats won 10 of the 12 runs they played to an
end on Hard. The two losses were a flip and Hands deck at Lord Alabaster and a probe that took both gifts with the bare
starter. Spin decks ended most Act 2 and 3 fights in one or two turns, and the last boss (125 health) took 150 to 850
from one landing. The job agrees: the reference player wins 200 of 200 runs in every arm of every fork, and the starter
with one 540 and no card after it wins 199 of 200. Plain fights cost 4.05 health in Act 1 and 0.41 and 0.38 in Acts 2
and 3. Two seats won with no spin card at all (model-c run 2 at 85/85, model-d run 2 at 17/70), so the other kinds are
viable but flat: 12 to 37 a landing against spin's 100 to 850. The owner's mend for that flatness is already placed in
this stage's fix round (LN669: the starter's four trick cards and the line's additions for each trick and each kind).
After it, the acts must be levelled. Besides the tuning, play found five code defects: the codex arm's blessings, Blood
In's price, the unnamed feat, two twin cards and two misleading lines of words.

## Checks run at `aea93f0b5`

I ran the checks that read no lab file. The fixer's LN669 build changes every landing, so a lab reading taken now would
be replaced.

| Check | Class | Result |
|---|---|---|
| `content.act-seams` | gate | pass (2 seams) |
| `content.board-ways` | gate | pass |
| `fights.harder-pays` | gate | pass |
| `content.card-words` | band | pass |
| `content.count-twice` | band | fail: spin does the line's job; Hands does flip's (finding 10) |
| `content.counts-explained` | band | fail: 7 faults (finding 10) |

## The forks

The job's interval: two arms within about eight runs of 200 are not told apart; a deck plan (100 seeds) within about
twelve.

| Fork | Closed on | The numbers |
|---|---|---|
| bargain | **open** (the owner's, LN636) | Session: weighed 200, never 200, always 1 of 200; offers refused 98.9%, 100%, 100% by act. Codex: every offer arm 200 of 200, offers refused 0%, 0.5%, 85.6% by act. The codex readings are of dead blessings (finding 2), so the side by side is not ready for the owner until finding 2 is built. |
| god-tricks | `lead` (built) | `oneshot` and `off` read the same to every figure (strict 344, splash 399, mix 99 of 400, 400, 100; turn ends 7274 of 8277): `oneshot` is words only, since `bar.ts` `rideTrickOf` returns null for every arm but `lead` and nothing gives its deeds at a landing. Under `lead` both waiters pay: the grind waiter loses 4.6, 11.2, 25.4, 45.9, 65.0 health by turn, the Hands waiter 5.9, 17.6, 35.3, 56.5, 68.1, and held-never-paid is 0 (LN644's 473 is gone). The direction takes `oneshot` only if a waiter does not pay, and `off` only if neither form adds to any focused deck. Lead against off: strict +1, mix 0, inside the noise at this level (LN655). `off` would also break LN522 (each kind has its own god trick). Play: model-a, model-b and model-d favour `lead`; Four Under decided model-b's Act 1 boss. |
| signature | **open**: variant `three`, its step raised after LN669 | Splash less strict: +13.5 ±3.2 under `three` and `two`, +14.75 ±3.4 under `off`. Splash less mix: +0.75 ±2.1 under `three` and `two`, +1.0 ±2.0 under `off`. The signature moves neither reading, and no arm leads both beyond the noise, so by its direction the step rises before it closes. LN665's kind additions (built in the fix round) reward the even mix most (+2 for four kinds), so the step is sized after them. Settled by: the signature chunks after LN669's build and the levelling, keeping the arm under which one kind and a splash leads strict and mix beyond the noise. |
| spin-on | `tricks` (built) | The 540 census: under `tricks` 199 of 200 won (2.99 acts), under `all` 196 (2.94): tied inside the noise. Drafted: 200 and 200. The 540 at two spins: 125 under `tricks`, 150 under `all`; two 540s 167 and 170. `all` lifts the weaker spin decks with the Ollies' points, which LN297 forbids. The direction says a 540 that carries under `tricks` is the 540's to mend, not a reason for `all`. All four seats who read it favour `tricks`. |

## Findings, worst first

Each finding with a test has it in `test/probes-t5-r7.test.ts`, named "finding N". Duplicates across seats are merged.

### 1. Hard is far too soft, and no act scales (worst 3; LN640, LN601, LN602, LN575, LN296; `hard.band`)

- **Evidence.** The reference player wins 200 of 200 in every arm; the reference band is `hard.band` in
  `yard/harness/targets.ts`. The starter alone (LN640's level) wins 3 of 100 and ends in Act 3 in 73 of 100; only 24
  die in Act 1 or 2. Plain fights cost 4.05 health in Act 1 and 0.41 and 0.38 after. The bosses hold 120, 120 and 125.
  The boss reading reads Suet the Cook on 4 turns after set-up in 72 fights and Lord Alabaster on none in 69: both die
  before they act twice. Seats: model-a run 1 (every boss by turn 2), model-b run 1 (12 fights in a row at no cost),
  model-c run 1 (the Cook 153, Lord Alabaster 271, on turn 1), model-d run 1 (850 in one landing), first-timer-a (a
  blind run won), first-timer-b (no health lost in Acts 2 and 3).
- **Theory.** The acts were set against a player who builds no deck (LN640: one rule set the level against a Receiver of
  4,500). No act's foes grow with the multipliers a deck reaches by then.
- **Mend.** After finding 8 (it raises every landing), raise Acts 2 and 3: plain foes, hard fights and the bosses, their
  health and their hits (LN601: much more powerful enemies at the end). Read first the starter alone, which must die in
  Act 1 or 2 (LN640's test), then the reference player's Hard rate against `hard.band`, then the boss reading. A boss
  felled on turn 1 by a very strong deck is allowed (LN74); a boss nobody reads is not.
- **Test.** The fork job's `level` and arms, and the boss reading, on the fixed build.

### 2. The codex arm's blessings and its Wheels do nothing (worst 3; promise 49; LN319)

- **Evidence.** Of the codex arm's twelve blessings only Frenzy has a reader. Hunger, Spite, Nerve, Shelter, Bone, Luck,
  Echo, Thorns, Air, Silk and Wings appear only in `mechanics/debt/blessings.ts` (words) and `mechanics/debt/weigh.ts`
  (worth). The codex Dark God's Wheels says "Gain 2 more energy on each fight's first turn", but `landing.ts` reads the
  part in the session arm only and nothing gives the energy. Each blessing costs 6 health and 6 most health. Seats:
  model-a run 2 (Hunger 29, no 60; Nerve, Block 0), model-b run 2 (Nerve, Thorns, the Wheels), first-timer-a run 2
  (Echo), first-timer-b run 2 (Hunger, Luck, the Wheels).
- **Theory.** `CODEX_NUMBERS` was written as words until the codex arm's Bailiff line was built (asks T3-judge-line,
  T3-rest-service, T3-reward-first). But the effects need none of those asks. The weighing prices them as working, so
  it takes 400 of 400 Act 1 offers, and the job's codex readings measure dead gifts.
- **Mend.** Build each effect where its session twin is read: Nerve and Shelter at the turn and fight start (as
  Callus and Overgrowth), Luck at the draw (as More), Wings after a ride, Air on a ride, Silk on a landing, Bone on a turn
  of two kinds, Hunger, Spite, Echo and Thorns in `landingOf`, the codex Wheels in the debt's `afterDraw` on turn 1.
- **Test.** "finding 2": twelve tests, each blessing held in the codex arm against the same fight without it.

### 3. One spin card and Bell-Metal Bearings carry the run (worst 3; LN512, LN296, LN139, LN574, LN663)

- **Evidence.** The 540 census: starter and one 540 win 199 of 200, against 3 for the dead card. Bell-Metal Bearings puts
  a fourth spin on the first spin trick, and the Rest's fix makes the 540 cost 1, so one card is a 720 for one energy
  (model-c 2, model-d 1, first-timer-a, first-timer-b 3). Bearings is in the boss part slot of every run
  (`lab/pool-seen.md`: Trench Wheels, The Dark God's Wheels, Bell-Metal Bearings in 100% of runs). Again doubles the
  first trick each turn and keeps no place, so any spin card played first makes six spins (model-a 3, LN139). The feat
  is also the strongest damage (LN574): Act 1 feat landings deal 76.3 against 22.0 for each fight's strongest other
  landing.
- **Theory.** Spin's cliff (x1.75 to x4 at four spins) is reached from one card plus a part that needs nothing
  arranged.
- **Mend.** Build LN663 on Bell-Metal Bearings first, as the owner gave it: two tricks of one kind played in a turn
  give a third, for any kind. It then needs arranging and serves every kind. Read the 540 census again after findings 1
  and 8. If the lone 540 still wins over `cruise.wins-line`, its fix becomes a clause, not a cost. Again gets a price
  that keeps a place. Never a cap.
- **Test.** The 540 census (`spin-on-tricks`'s `540`, `540-two-spins` and `two-540s` decks) and `balance.no-cruise`.

### 4. The gods' offer is solved in the session arm (worst 3; LN567, LN625, LN642, LN373, LN560, LN561, LN565, LN566)

- **Evidence.** The weighing refuses 98.9%, 100% and 100% of offers by act; the lookahead 94%, 99% and 95%. Weighed and
  never both win 200; always wins 1. No run holds two blessings. Acts 2 and 3 ask the 4x4 and the Groove led by the
  god's kind: model-b met the 4x4 in about one hand in ten, and no seat ever saw the Groove counter. A Rest hands a
  blessing back at no price (model-a 5). A gift taken at Act 3's last Rest costs only a cut after the won run (model-b 4,
  model-d 6). Seats: model-b 4, model-c 7 and 8, model-d 6, first-timer-a 1. The counts reading never saw a debt or
  a blessing in 24 runs (finding 10).
- **Theory.** Past Act 1 the feat outgrows every deck (LN642), so a gift is a sure Bailiff and a cut. Before it, a 720
  deck pays in a turn and the gift is free (LN560). The hand-back makes it a fee, never a gamble.
- **Mend.** Read the offer again after finding 8: four trick cards in the starter and the kind additions put more
  symbols on each bar. Then size the session gifts to be worth their debt to a deck that can pay (LN565), price the
  hand-back, and read refusals by act until they sit well between never and always.
- **Test.** The bargain chunk's q2 to q4 on the fixed build.

### 5. Blood In's price is skipped on a landing that ends the fight (worst 2)

- **Evidence.** `deal()` in `mechanics/line/landing.ts` takes Blood In's health after the hits, and core `loseHp` returns
  once the fight has an outcome. Model-c: 13 of 15 landings after it woke cost nothing; model-d: four winning
  landings free. The existing test reads it only on a foe the landing does not fell.
- **Mend.** Pay it before the hits, or say "each landing that leaves a foe standing".
- **Test.** "finding 5".

### 6. No rule names the feat a debt asks, and the counter hides in Acts 2 and 3 (worst 2; LN615, LN611; ask T7-feat-rule)

- **Evidence.** `debt.feat` says only "Land the feat the gods ask". The counter shows within 3 symbols
  (`COUNTER_REACH`), and the 4x4 is 7 symbols from an empty bar and the Groove 16. First-timer-a paid 28 most health for
  one asleep blessing and never learned what pays. First-timer-b read Velvet's "like a seven-twenty" and landed two
  720s in Act 2 that paid nothing. Model-a and model-b never saw the Act 2 or 3 counter.
- **Mend.** Add the rule `debt.feats` that ask T7-feat-rule asks for: each act's feat with its counts, and in the
  session arm that the god's own kind leads it. LN615 keeps the doubling rule unsaid; this names only the one feat. Then
  show the counter whenever a Bailiff stands: four seats are the evidence to move `COUNTER_REACH`.
- **Test.** "finding 6".

### 7. Write the closed forks into the plan and the pack (worst 2)

- god-tricks on `lead`: the `oneshot` and `off` arms, their words (`words.ts` `godTrickRules`) and their chunks go.
- spin-on on `tricks`: the `all` arm and its chunk go.
- `bible/forks.json` keeps bargain and signature; `players/forks.ts` `POPULATIONS` and the plan's `forks` count follow.
- **Test.** "finding 7".

### 8. LN669: the owner's starter and the line's additions (worst 3; LN661, LN665, LN666; also LN576, LN568, LN513, LN521, LN641)

- **Evidence.** Every seat played five Ollies, four Braces, Boneless and Hard's Pebble, and a landing with no addition
  for its tricks or kinds. Only spin multiplies: model-b run 3 (Hands and grind) landed 11 to 31, model-d run 2 landed
  12 to 37, and model-a run 3 (flip and Hands) lost at Lord Alabaster. The deck plans read strict spin 100, grind 100,
  flip 89, Hands 56 of 100.
- **Mend.** Build both as given, with dated comments naming the rows. Replace four of the Ollies and Braces with one card
  of each kind; promise 18's "the starter prints no symbol" changes with it. Add 0.25 for each trick and 0.5, 1 or 2 for
  two, three or four kinds, on top of each trick's own figure. Amend the mechanic page. Then read wins by lead kind and
  among runs with no 720 (LN641).
- **Test.** "finding 8": the starter's four kinds, and 9, 14 and 19 trick points of one, two and three kinds landing
  11, 28 and 52. Spin's own figure is left out of the test, because "on top of" is the page's to word.

### 9. A ride is free while Block covers the closing-in hit (worst 2; LN502, LN180, LN562, LN563, LN174, promise 37)

- **Evidence.** Model-c: 13 of 15 rides took no health; Last Rail rode the Licensed three turns at Block 26, 32 and 49
  against hits of 2, 4 and 8. First-timer-a: 5 of 5 free. First-timer-b: 5 of 6 free. Points never decay, so each
  free ride is pure gain, which lets a stall on a beaten fight stack a line toward a feat. The counts reading: closing
  in took no health on 555 steps. Grip had little to do (model-c 4): Block made rides safe. In the codex arm the length
  bonus grows with each turn ridden, and first-timer-b stalled two 9-health Crawlers three turns into a 4x4 that let a
  debt go.
- **Theory.** Toe Caps, Wire Pads, Organ Trucks, Brass Kicktail and grind cards lay more Block than 2, 4 and 8.
- **Mend.** Finding 1 first: foes' hits that grow by act leave less Block for the closing-in hit. Read the share of
  rides that cost nothing after it. If rides stay free, the session arm needs the codex rule (the hit passes Block, and
  Grip makes a ride safe, as LN609 and LN618 say). That changes promise 48, so it goes to T3 or the owner. The codex
  stall is the owner's open fork: listed for the side by side.

### 10. The count bands (worst 2; LN172, LN174)

- `content.count-twice`: spin does the line's job (27 of 27 steps), and Hands does flip's (6 of 6). The first pair is
  the check reading a multiplier as its base's stand-in: ask `T5-count-twice-multiplier`. Hands against flip is the
  fixer's: LN609 and LN610 give them different jobs (Grip against decay), and play shows them only in rides.
- `content.counts-explained`, 7 faults. Hands shows what it does in 18 of 212 fights. Flip's sentence does not say it
  saves her health at the turn's end, which play shows in 4 fights. Closing in never cost health (finding 9) and its sentence misses the hand it changes. Hanging, debts and
  blessings were never raised: no Dead Hang and no gift in 24 runs (finding 4).

### 11. Two pairs of offered cards are one card as dealt (worst 2; LN546; pool depth for A3)

- Varial and Body Varial are both 1 energy, 5 points, a spin and a flip. Nosebone and Casper are both 1 energy, 5
  points, a flip and a Hands. (first-timer-a 8, model-d 9.)
- Pool depth is A3's: the rare pool holds 4 cards, each shown in 97% of runs; relics 11, shown in 92%. Model-d's run
  held 13 of 14 parts by Act 3. Seats: model-b 6, model-d 7 and 8, first-timer-a 8, first-timer-b 9 (LN332, LN340,
  LN542, LN558, LN660, LN662).
- **Test.** "finding 11".

### 12. The Levy's words say coin in place of health (worst 2)

- "(whatever your Block doesn't stop, you lose in coin)", but the hit takes the health and that much coin too
  (`mechanics/types.ts` on `loot`). Model-a, model-d and first-timer-a each read it wrong.
- **Test.** "finding 12".

### 13. Walk on says "nothing owed" while a debt is owed (worst 1)

- `hub.ts` prices Walk on "nothing owed" until a gift is taken at this offer. A Rest with an older debt still says it
  (first-timer-b 5; round 1's first-timer 8 again).
- **Test.** "finding 13".

### 14. Smaller words on the fight screen (worst 1)

- In the codex arm a let-go says "The Scab's blessing wakes. It is yours for good." though codex gifts work from the
  taking (model-b 6, first-timer-b 7; LN653's class).
- A 4x4 that let a debt go is announced only as "An Ultimate: four flips." (model-a 8). The feat that paid is not named.
- "Incoming: 10, 8 after Block" counts the closing-in hit on a turn she lands (model-d 9, first-timer-b).
- Long Way Round reads its rides as it is played, while its words read as a count at landing (model-d 9).
- The gods' second sentence is lower case after a capital ("We've got you now. we won't let go."). It is the story's
  style shown half-capitalised (first-timer-a 10, first-timer-b).

### 15. The map and variety (worst 1)

- Row 9 of Acts 1 and 3 is three or four identical Rests, a chooser with one choice (model-b 6, model-d 9).
- Some acts deal no shop, and 223 to 462 coin went unspent (model-a 9, first-timer-b 11; LN538).
- Act 1's line-ups repeat (first-timer-a 9, model-a 9), carried from round 1.

### 16. The story's seams in the text game (worst 1; LN578; ask T7-act3-ending)

- A won run ends on "The run is won." with no Act 3 closing (first-timer-a 11, first-timer-b 13; LN634; ask
  T7-act3-ending, this lane's).
- "I'll make you one out of a door." answers nothing the text game shows. The Bailiffs fight says "We're here about
  what you owe." when nothing is owed (model-d 9). A day's scene plays beside an unrelated fight (model-a 8,
  first-timer-a 11). These are the story's (T2) and the slice's (T7).

## Not this lane's, or by the rules

- Dead Hang's hold unpaid on a landing that ends the fight (model-a 7, model-d) is promise 14 as written, and the job's
  Hands waiter pays (held unpaid 0.01 a run).
- The codex arm's closing-in hit passes Block (first-timer-b 6) is that arm's promise 53. The manual describes the
  session arm only.
- Harness asks filed by the seats: `T5-land-unnumbered` (first-timer-a 12), `T5-mend-words` (first-timer-b 8).
- Act 4, the Last Park and the secret ending are not in whole runs (ask T2-fourth-act). The job's placed kits beat the
  park's Receiver in the session arm and none skated (LN659: no fault for a player who does not build for it).

## Promises play broke

- **Promise 49** (codex): a blessing works from the taking. Eleven of twelve do nothing (finding 2).
- **Promise 37**: lingering earns nothing. A free ride grows the line (session), and the codex length bonus grows by
  the turn ridden. Either way a stall on a beaten fight earns a feat (finding 9).
- **Promise 18** changes on purpose with LN661 (finding 8).
- Blood In's own words (finding 5).

## Routes each closed arm leaves, and what each needs

- **Spin.** One three-spin card (540, Inverted 540, 900) and Bell-Metal Bearings or a second spin card. It is online
  by Act 1's boss, and every run after cruises (with a 720 in 200 of 200).
- **Grind and flips.** Last Rail, Darkslide, Showboat and Four Under with Block parts. It wins Hard at full health
  through free rides (model-c run 2) but has no multiplier.
- **Flips and Hands.** Triple Flip, Showboat, Hold Tight and Nosebone. It wins narrowly or loses at Lord Alabaster
  (model-d run 2, model-a run 3).
- **Hands lead.** Hang On, Hold Tight and Handplant. It is the weakest plan (strict Hands 56 of 100).
- **Codex length.** Any one long kind: the length rule scores it, and a ride adds to it (model-a run 2, first-timer-b run 2).
- **The gods' road.** Not reachable: no session run holds two blessings, and Act 4 is not dealt.

`oneshot` and `off` leave the same routes as `lead` (their readings are the same), and `all` the same as `tricks`. The
other kinds need finding 8 to come together.

## Duplicates merged

- Finding 1: model-a 1, model-b 1, model-c 1, model-d 1 and 2, first-timer-a 3, first-timer-b 3.
- Finding 2: model-a 2, model-b 3, first-timer-a 2, first-timer-b 2.
- Finding 3: model-a 1 and 3, model-b 1, model-c 2, model-d 1, first-timer-b 3.
- Finding 4: model-a 5, model-b 4, model-c 6 to 8, model-d 6, first-timer-a 1 (its cost part).
- Finding 8: model-a 4, model-b 2 and 5, model-d 3, first-timer-a 4, model-c's LN669 note.
- Finding 9: model-c 3 and 4, first-timer-a 5, first-timer-b 4, model-d's free rides.

## No step back

The seats found one strong route, not a solved game: two runs with no spin card won on Hard, and Act 1 asked real
choices. The owner's own mend is placed in this stage's fix round (LN669), and the levelling is T5's (LN640). I ask for
no step back.

## Decisions

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| god-tricks closed on `lead` | Keep it open, or take `oneshot` | `oneshot` reads as `off` to every figure and is words only; both waiters pay under `lead`; `off` breaks LN522 | Reopen the fork in `bible/forks.json` and build `oneshot`'s deeds |
| spin-on closed on `tricks` | Take `all` | Lone 540 199 against 196 (tied); `all` lifts the 540 at two spins 125 to 150 with plain points (LN297) | Set `tuning.mech.line.spinOn` to `all` |
| signature left open as `three` with a raised step | Close on `three` now | No arm moves splash less mix (+0.75 ±2.1); LN665's kind bonus changes what the step must beat | Close it in `forks.json` |
| bargain left open | Pick an arm | LN636: the owner keeps both; codex is unreadable until finding 2 | The owner, at the stop |
| No step back to T3 | One round back | Above | `pnpm yard back --game only-skating --to T3` |
| LN665's test reads a trick as a symbol and sums the additions into one multiplier on trick points | A trick as a card, or the additions multiplied in | "adds 0.25 for each trick"; a 720 is four tricks of one kind (LN509); spin-on `tricks` | Change finding 8's second test with the page |
| The free ride (finding 9) waits for the levelling before a rule change | Give the session arm codex's rule now | Rising foe hits may price the ride. The rule is promise 48, the owner's or T3's | Send the game to T3 |
| Ask `T5-count-twice-multiplier` for spin against the line | Give spin a job the line cannot do | The owner makes spin the multiplier (LN604, LN605) and every kind adds to it (LN665) | The harness's answer |
| I wrote the closed forks as a finding with a test, not into `plan.ts` | Edit the plan myself | My paths are my report, notes and test files | The integrator |

## Late notes

239 rows at my last read, LN257 to LN669, unchanged since the start. Each row's handling is in the result's
`late_notes`.

## Done

- Read the six reports, the forks, the job's 18 chunks, the lab's readings, the asks and the late notes.
- Checked every code defect in the code.
- Ran the six cheap checks.
- Closed two forks and left two open.
- Wrote 20 failing tests.
- Filed one ask.

## Open

- Findings 1 to 16 go to the fixer, finding 8 first, then 2, 5 to 7 and 11 to 13, then the levelling (1), the
  offer (4), the 540 (3) and the ride (9).
- Fork bargain, the owner's. Fork signature, until finding 8 and the levelling.
- The count-twice reading of spin, on ask `T5-count-twice-multiplier`.
- The secret ending, which needs a planner that plans the 8x4 and core's fourth act (ask T2-fourth-act).
- No confirm seeds were played. No lab reading was taken again: each is stale once finding 8 lands.
