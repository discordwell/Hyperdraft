# A3 r2 p0: revise

Seat `revise`, stage A3 (the pool) of `beast`, round 2 (critics and a revision), shape `several`. Lane: the gameplay
lane of beast, branch `yard/beast/A3`, base `000dfe21d` (the trunk merged in). The work stands uncommitted in the lane
for the stage's end. Notes: `run/notes/A3-r2p0-revise.md`. Scratch: `pnpm yard stage scratch A3 --game beast --round r2
--part p0 --seat revise` (the census logs, the act readings, the suite logs, the client suite's list).

Every path is from the lane's root (`yard/...`) or the run folder (`run/...`).

## 1. In short

- **The gate's two holds.**
  - `content.fire-census` now passes, read in the lane against `run/lab/coverage.json`.
    - Read again on the game's own drafter (`coverage.ts` drafts its T2 runs by
      `yard/games/beast/players/run-policy.json` since the merge), the 27 never-played cards were 7.
    - After the retunes, the census on the final pool has every card played in a whole run.
    - 11 trophies never fire, each named in `plan.unfired`: the ten boss trophies, and Double or Nothing (section 3.3).
  - `fights.every-fight-ends`: the one soft lock is a lost race that ends (section 3.1). Ask `A3-trap-race` to the
    harness. The boss is not resized (LN432).
- **What a player meets (LN432).**
  - The Dread clears 3 acts of 10 at Act 2's size, where it cleared none. Lights Flicker now puts up bars for what it
    runs in (B15).
  - The Crowd still clears none of 10. Peer Pressure now lands the cage's heads on a lone big thing (B21), and the Crowd
    now dies at the guards instead of the Eyes. It stays open, with the cause measured (section 4).
  - Going Live now waits in the hand for the loud turn, reads all the noise and draws a card (B18).
  - The opening draws three of Nan's ten trophies by the run. Core's first choice now draws relics
    (`FirstChoice.drawRelics`, built in the lane: core is the gameplay lane's).
  - On Camera now shows: Thumbnail Face reads Hype, so a deck of its makers holds a reader of what it makes.
  - Starstruck is unchanged. A second job, a lighter push in the cage (judge-buildable's mend), was built and measured.
    `content.count-twice` read it as the bars' job, so it was taken out again (section 3.5).
- **The critics' lists.**
  - The bold list B15 to B21 is built whole.
  - Of the sameness list, the four twins (1.1 to 1.4) are parted and the tally has a job (section 5).
  - Of the true-text list, TT-1 to TT-10 and all but one minor item are mended. TT-4 is mended for every number a
    trophy sets on the cage's words for the whole run; the dare's stakes under its trophies are left. Each defect has a
    test.
- **Measures.**
  - The routes measure runs on the final pool, niced, on two workers, into `run/lab/routes.json` (LN432). It runs for
    hours, detached from this seat so it finishes after it: section 5 gives its state and how to stop it.
  - The pack's tests: 1204 pass, with 1 expected fail that waits on ask `A3-held-falls-walks`.
  - The modules' check passes. The loop finder finds 0 loops in 20,000 decks.
- **Asks filed.** Four to the harness and three to graphics (section 7).

## 2. Card by card, what changed and why

Every change is in its pool file (`yard/games/beast/mechanics/cage/pool/*.ts`) and in `content/pool/skeleton.ts`, so the
plan and the pack agree. Every number is a draft number, set high.

| Card or trophy | Was | Now | Why |
|---|---|---|---|
| Lights Flicker | Creeped Out cashed in three (four) times over | and what this card runs in puts up bars equal to all its push (new word `barsOnOwnRun`, dread family) | judge-bold B15: the Dread ran the room in at once with no door; the fixer's traces held that door for 20 to 42 health |
| Peer Pressure | every loose thing 2, and half (three quarters of) the push in the cage | aimed: a thing 2, and 3 (4) more for each head in the cage (new word `scareByHeads`, crowd family) | judge-bold B21: no Crowd reader landed its own count on a lone big thing; judge-sameness 1.2: on the room by the push it was Mosh Pit's act. Aimed and by heads answers both |
| Domino Effect | the thing to its right takes its Fright | and on down the row past each thing it brings to its nerve; "All its Fright lands on..." | judge-bold B16 (one link only); judge-true-text TT-3 ("too" read as the 5 twice) |
| The Crowd Goes Wild | 2 Hype a thing a door shuts on | 2 Hype a head a door shuts on | judge-bold B20: a Special Guest now raises it, the Crowd's multiplier into the Show |
| Going Live | Hype 1 (2), half the noise | stays in the hand; Hype 1 (3), and Hype equal to all the noise; draws a card | judge-bold B18 (the gate's one dud: played on the quiet turn); the census on the game's drafter still never played it, so it draws the card it holds the place of (LN88) |
| Thumbnail Face | a thing 6 (9), On Camera | a thing 4 (6), and 1 more for each Hype; On Camera | `content.counts-explained`: On Camera showed in 2 fights of 49, for a deck of its makers held no Hype reader |
| Slam the Door | the door now | the door now, then every loose thing 4 (6) | judge-sameness 1.1: Final Round's door contained it; the new cage can fill again the same turn |
| Final Round | the door now, held at its price | and draws 2 cards | the fire census on the game's drafter: never played. Its mid-turn door now refills the hand for a second door |
| Musical Chairs | 2 (3) Jittery on the room, Loud 1 | 3 (5) Jittery, quiet, draws a card | `content.fire-census`: the fit's lookahead found a skip better (-9.9 health an act, LN88) |
| Quiet on Set! | a calm and a quiet next card | and draws a card (Block 5 on the better face) | the same: a skip better by 10.0 health an act |
| Reaction Shot | Hype 2 (4) and the panic as Hype | 5 (7) Block, Hype 2 (4), and the panic as Hype | the fire census on the game's drafter: never played, then never played with Hype 4 (7). Out of a Show deck it was a Duck with no Block; it now guards as Duck does and pays the Show for the panic it calms |
| Crowd Pleaser | 2 Hype a dare taken | 5 Hype a dare taken (`CAGE_TUNING.pleaser`) | the fire census: no whole run took it. Priced deck-blind at 0.3 dares a fight, it was the pool's lowest trophy |
| Studio Audience | 2 Hype a cell of 3 heads or more | 2 Hype a head of the block's biggest cell | judge-bold B17: a threshold (L124) |
| Feedback Loop (new, boss) | | the big noise never falls in a fight; price: a card of Loud 3 or more lands its noise once more on the cage | judge-bold B19 (L21: a relic that takes a limit off) |
| The Seeker's Lamp | 4 Fright on every aimed card | each Jittery counts three times; its price stands | judge-sameness 1.3: it was Jittery's act whole, and paid for the starter's Surprise! (LN297) |
| Foam Finger | 1 Hype a run-in | 2 Hype a run-in after another this turn | judge-sameness 1.4: every run-in was The Crowd Goes Wild's count |
| The Tally Wall | 3 bars a cell A Hundred Days shut | 4 Block a cell A Hundred Days shut | judge-sameness 5, LN171: with Tally Marks the tally read as a store of bars |
| Nightmare Fuel (worth) | its stacks priced as Fright that lands once | priced at the landings a stack meets | judge-buildable 3.2: a measuring-player defect; the drafter read it under Steel Bars |

The rules and words, beside the cards:

- **The Bullhorn** reads the Loud as printed, as its words say (TT-1). Up to Eleven had made it lift a Hello, Everybody!.
  Its price, an aimed card after a big one, counts the big cards as printed.
- **Words (TT-2 to TT-10, the minor items)**:
  - Biggest Giveaway Ever says "each time a card is used up".
  - Give It Away, Bargain Bin, Clear the Shelves and Bury the Tape say "you may use up" (TT-5, LN356). The cage words
    core's give-away itself; it need not wait on ask `A3-used-words`.
  - Gift Card is one sentence, "Draw a card and gain 6 Block." (TT-6).
  - Each count's sentence names its makers from the pack's cards (TT-7).
  - Creeped Out "stays until it is shut in or a card cashes it in" (TT-8).
  - `cage.nerve`, `cage.hype` and the Hype sentence say what the pool made true (TT-9; `bible/rules.json` synced).
  - The Bullhorn, Found Footage and Clearance Sale mark their price (TT-10).
  - Final Round says its price a bar. Bring a Friend says "it and every other loose thing".
  - A card that stays in hand says "Not played, it stays in your hand as your turn ends."
  - Reading Glasses says "Choosing Read at a Rest stop". Sneak Peek says its look in the game's words.
  - The families' and trophies' gains of Hype tell their total.
- **TT-4, faces under the trophies held.** `cageCardText` takes the relics core hands it. It words every number a
  trophy sets for the whole run:
  - Collector's Shelf's heads, Confetti Cannon's half, and The Seeker's Lamp's times.
  - Second Camera's twice and its aimed Loud. The Bullhorn's lift on a card of Loud 3 or more as printed.
  - Indoor Voice's silence, and Clearance Sale's twice.
  - What changes within a turn stays the page's dry play (asks `A3-loud-lift`, `A3-aim-lift`). That covers The
    Bullhorn's price and Running Commentary.
- **The opening.** `content/index.ts` lists Nan's ten and draws three (`NAN_DRAWS`). `NAN_THREE` is gone.
- **The census's decks** (`players/census.ts`):
  - Like and Subscribe joins the Show's deck.
  - Two bridge decks hold both halves of a card that turns one count into another: `volume-show` (Going Live) and
    `crowd-show` (Group Photo, The Crowd Goes Wild).

## 3. The gate's faults, one by one

### 3.1 `fights.every-fight-ends` (gate): a lost race that ends

LN432's probe is in the reading itself (`run/lab/fight-ends.json`, `first.traps`, seed 1000080):

- From turn 2, the strongest player and the player five times as wide each lost in 9 turns, spending the hero's 36
  health and taking 72 of the room's 91 nerve.
- `why` is empty: nothing repeats, and no count undoes work.
- From the fight's start, the strongest player won in 10 turns.

So the fight ends: it is a race lost by about one turn. `trapOf` (`yard/packages/sim/src/soft-lock.ts`) calls it a
soft lock because the hero stood at half health or more. Ask `A3-trap-race` asks the harness to read such a state as
lost. The boss is A4's to size.

The reading is made again on this content at the gate. The first-time player's runs then differ, so this seed may not
recur.

### 3.2 `bold.routes`, `bold.spike-proved` (bands): the measure had never finished

Run as LN432 says: once, after the last card change, niced, two workers, into `run/lab/routes.json`. Its state is in
section 5.

### 3.3 `content.fire-census` (gate): passes

On the game's drafter, on the pool as the critics read it, 7 cards and 2 trophies were never played (judge-buildable
3.2). The census was read three times as the pool moved:

- after this round's changes: 3 cards (Reaction Shot, Final Round, Going Live);
- after their retunes: 1 (Reaction Shot);
- on the final pool: none. Its reading is `run/lab/coverage.json`: 500 T2 runs, 491 won, 0 problems.

`pnpm yard check --check content.fire-census --game beast --runs <the run folder>`, run in the lane: pass, gate. Each of
the 7:

| Card | Cause | Now |
|---|---|---|
| Squeeze In, Nightmare Fuel | the drafter read their module worth under a skip | Nightmare Fuel's worth mended (a defect, with its test); both played |
| Going Live | a bridge the drafter cannot price (`A3-deck-worth`) | retuned (section 2) |
| Like and Subscribe, Group Photo | bridges in no census deck | in the census's decks; both played |
| Quiet on Set!, Musical Chairs | held a place for little | retuned (section 2); played |

The trophies never fired:

- The ten boss trophies are in `plan.unfired`, Feedback Loop among them: the one-act pack offers no boss reward.
- Crowd Pleaser and Double or Nothing were priced at a fixed 0.3 dares a fight, the pool's two lowest trophies; the
  worth cannot read the deck (ask `A3-deck-worth`).
  - Crowd Pleaser's number is raised (section 2), and it fires.
  - Double or Nothing is named in `plan.unfired` with that reason. Doubling a win's pay has no number to raise that
    keeps its name.

### 3.4 `balance.pool-seen` (band): the opening

The opening draws three of ten by the run's key, so a given opening trophy shows in about 30% of runs, under the 67%
line. Core's `FirstChoice.drawRelics` holds it, with its test (`packages/core/test/run/first-choice-draw.test.ts`). It
is held in beast too (`test/pack.test.ts`: two runs' openings differ). Ask `A3-nan-draw` is answered by this build;
the harness may close it.

### 3.5 `content.counts-explained` (band): Starstruck and On Camera

- **On Camera.** Its makers now include a Hype reader (Thumbnail Face), so the reading's deck of its makers reads what
  it makes. It is read again at the gate. Ask `A3-count-feeds` still stands for the harness's own reading.
- **Starstruck: still open, measured.** judge-buildable's mend was built: the marks family's `push` point, a Starstruck
  thing pushing 3 less in the cage for each stack. Then `content.count-twice`, which passed on the base, failed: "Starstruck
  does the job of bars ... raising bars gives back what taking Starstruck away takes on 25 of 30 steps." A lighter push
  is a bar by another name (LN174). The mend was taken out, and count-twice read again (section 5).
  - The next theory, not built: a job at the door that is no bar's, such as a card next turn for each Starstruck thing a
    door shuts on. Its words do not fit Cut to Black's face inside `cards.words` (35 words now, 42 with it). Cut to
    Black's face must shrink first.
  - In the gate's last reading it showed in 23 fights where the line is 24. On this pool, read in the lane, it shows in
    38 of 69 (section 3.9).

### 3.6 `content.dud-census` (band): Going Live

Going Live is retuned (section 2) and read in a deck that holds both its halves (`volume-show`). The census is made
again at the gate.

### 3.7 `content.core-share` (band): "used up"

Not mended. The band wants a trophy that makes or spends cards used up. That needs a port verb that uses up one card,
and the census of the four payers waits on ask `A3-share-heard`. Left (section 8).

### 3.8 `page.look-alike` (advisory)

Read in the lane: 6 pairs. Five were Going Live's new opening, "Gain # Hype.", beside cards that do not stay. Its floor
and reader are now one clause ("Gain 1 Hype, and Hype equal to all the big noise this turn."). The sixth is Give It Away
and Bargain Bin, ask `A3-fate-count-words`. Gift Card's pair is gone (TT-6). Read again on the final words: 1 pair, Give It Away and Bargain Bin.

### 3.9 `content.counts-explained` and `content.count-twice`, read in the lane

- `content.count-twice` passes on the final code. It failed while Starstruck's push job stood (section 3.5).
- `content.counts-explained` fails on two counts:
  - **On Camera:** play showed it taking a foe's health as a card is played, through Thumbnail Face's Hype reader, and
    its sentence did not say so. Its sentence and claims now say it.
  - **The big noise:** "it says the turn raises it, and no turn did in 46 fights." Its turn makers are trophies (Old
    Boombox, Echo Chamber, Feedback Loop). The reading's runs held none, for the opening no longer offers Old Boombox in
    every run. The claim is the rule's, so this is ask `A3-noise-turn-makers`, the case of `A3-count-turn-makers` for a
    third count.
  - Starstruck showed in 38 fights of 69, and On Camera in 46 of 55. Neither is a "shows nothing" fault now.

## 4. The Dread and the Crowd at Act 2's size

The round-1 fixer's reading (scratch `act-var.ts`): an act at Act 2's size, the gate fork's as-decided arm, the trusted
player with the boss searched four turns ahead, 10 dev seeds, synthesis 8.3's decks. It holds one worker slot.

| Deck | Cleared of 10 | Fights | Held | Hit | Where it lost |
|---|---|---|---|---|---|
| the Dread, round 1 (fixer) | 0 | 3.6 | 40.0 | 30.0 | the drain 4, the guards 6 |
| the Dread, this pool (B15) | **3** | 6.1 | 27.6 | 45.9 | the Eyes 4, the boss, the guards, the drains 1 each |
| the Crowd as in round 1 | 0 | 5.5 | 25.8 | 44.2 | the Eyes 6, the drains 3, the guards 1 |
| the Crowd, Peer Pressure for Lean In Hard | 0 | 5.0 | 32.8 | 39.3 | the guards 5, the Eyes 3 |
| the Crowd, Peer Pressure for Head Count | 0 | 4.6 | 31.0 | 39.0 | the guards 4, the drains 3, the Eyes 2 |
| the Crowd with Domino Effect and two Plus Ones | 0 | 4.4 | 37.8 | 32.2 | the guards 7 |

- **The Dread's theory holds.** With a door on its run-in it holds the room for 27.6 a run, not 40, and reaches the
  boss.
- **The Crowd's theory moved where it dies, not whether.** At the Eyes, Peer Pressure lands the heads. The Crowd then
  meets the guards, whose cut takes the bars a door of many heads needs. Steel Bars' weld is the pool's answer to a cut;
  the fixer read two Steel Bars in a Crowd deck at 0 of 10 before Peer Pressure.
- No further Crowd retune is built. A card change now would leave the routes measure stale. The cause is the guards'
  cut against the Crowd's big doors. Carried open (LN385).

## 5. Checks and measures run (A3.md's list)

| What | Result |
|---|---|
| `pnpm game --game beast` (the pack's tests and the gameplay loop) | Every gameplay step passes. The fast tests pass: 7814, and delve's `game.test.ts` timed out under load and passed alone. The beast suite alone, on the final code: 1204 pass, 1 expected fail. Red, and the graphics lane's: the beast client suite (18 of 450; ask `A3-r2-client-moved`), the client's test typecheck (`family` on `CageThing`, since A3 r1), the beast art test (A3-client-reds item 5). |
| `pnpm yard check --check mechanic.contract --game beast` | pass, gate |
| `engine.text-from-data`, `engine.player-text-words`, `engine.promise-examples`, `content.owner-numbers`, `mechanic.scales-said` | pass, gate |
| `content.card-words` | pass, band; the longest face is 40 words (Lights Flicker) |
| `page.look-alike` | advisory: 1 pair on the final words (Give It Away and Bargain Bin, `A3-fate-count-words`), 6 before the Going Live words mend; section 3.8 |
| the fire census, `node packages/sim/bin/coverage.ts --game beast --out run/lab/coverage.json` | 500 T2 runs (491 won), 300 random and 300 greedy, 0 problems. No card unplayed. The trophies never fired are all named in `plan.unfired`. The check passes. |
| `page.says-true`, `content.map-made` | pass, gate (149,780 claims; 500 maps, no fault) |
| `content.count-twice`, `content.counts-explained` | count-twice passes; counts-explained, section 3.9 |
| the loop finder, `node packages/sim/bin/loops.ts --game beast` (rule 160's limit lifted) | 0 loops in 20,000 random decks of 2 to 6 cards and up to 2 trophies, alone and beside the held starters |
| the routes measure, `node packages/discover/bin/routes.ts --game beast --workers 2 --out run/lab/routes.json`, niced | Running at this report, on the final pool (content `00197ce90cae214f`): started 13:36Z, 1,007 chunks done by 14:06Z, about 35 a minute. Its first phase is about 6,000 chunks (round 1's runs), and the partner search follows for hours. It runs from a working copy in this seat's scratch, so it leaves no process in the lane, and it writes `run/lab/routes.json` and `.md` when it ends. Its progress, with its pid, is `run/lab/routes.progress.json`. `kill <that pid>` stops it; started again, it resumes from its cache (`run/lab/routes-cache`). `bold.routes` stales it only by the content hash (`harness/checks/bold/routes-result.ts`). |
| titles (LN30): `python3 yard/tools/research/titles.py lint` and `check` | 10,425 titles, no problem; Feedback Loop is no title |

The census, growth, pool census and fight-ends readings are not made here: each is stale on this content, and the
gate makes it.

## 6. The referee's table of the last round

The round-1 referee's findings were the round-1 fixer's and author round's (F1 to F10, O1 to O7). This round takes the
ones still open as the critics found them:

- F1, the caps list: every cap the bold critic named is changed (B15 to B21) or kept for a reason, as judge-bold 3
  lists.
- O3, the days doing nothing: The Tally Wall now gives Block, a job of the tally's own (LN171).
- F9, Gift Card's opening: TT-6.
- O1, O2, O5, O6 are the owner's readings and stand as the referee put them.

## 7. Asks

Filed this round (`run/asks.jsonl`):

- to harness:
  - `A3-trap-race`: a close lost race read as a soft lock.
  - `A3-deck-worth`: module worth given the run's deck and trophies.
  - `A3-held-falls-walks`: the held-falls plant needs a walk that seeks the state, not a seed's luck.
  - `A3-noise-turn-makers`: the counts reading should play a run that holds the big noise's turn makers.
- to graphics:
  - `A3-card-feedback-loop`: the new trophy's picture.
  - `A3-card-peer-pressure-aimed`: Peer Pressure is aimed now.
  - `A3-r2-client-moved`: the client tests this round's pool moved, each with its cause.

Answered by this build, for the harness to close: `A3-nan-draw`. No longer needed: `A3-used-words` for this game's
cards, which the cage now words.

The art handoff was written again (`pnpm art:handoff --game beast`, out to `run/`). Its change list: one added,
`relic.beast_feedback_loop`. Nothing was dropped, renamed or reworded.

## 8. Open and left

Open, worst first:

1. **The Crowd clears no act at Act 2's size** (section 4). It dies at the guards' cut. worst 2.
2. **The routes measure may not have ended at this report** (section 5). bold.routes and bold.spike-proved read it
   when it ends. The tier reading (`--tier reached`, Turn It Up's watch, judge-bold 5) is not run: two workers at most.
3. **`fights.every-fight-ends`** waits on `A3-trap-race` for the reading's own rule.
4. **Starstruck has one job.** Its second job is not built (section 3.5): a door job needs Cut to Black's face
   shortened first. It shows in 38 fights of 69 on this pool's reading, over the line, so no band faults it now. worst 1.
5. **`content.counts-explained`** fails on the big noise's turn claim (`A3-noise-turn-makers`).
6. **`content.core-share`** wants a trophy that makes or spends cards used up, which needs a port verb that uses up one
   card. The probe's half waits on `A3-share-heard`.
7. **Double or Nothing fires in no whole run** (`A3-deck-worth`). It is named in `plan.unfired`.
8. **The beast client suite is red on this pool** (`A3-r2-client-moved`, `A3-client-reds`).
9. **The dare's faces under Stunt Mat, Prize Budget and Double or Nothing** (TT-4's last part) still print base stakes.
   The dare's `cardOp.text` has no game or trophies to read.

Left:

- No Holding the Door's words: `CAGE_RULES` reads the tuning constant. This matters only if a player can choose that
  variant (F4's).
- The Crowd's next mend is not built (section 4).

## 9. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Peer Pressure aimed and by heads (B21 and sameness 1.2 together) | B21 as written, on every loose thing by heads | B21 on the room is Mosh Pit's shape, which sameness 1.2 flags; the Crowd's fault is the lone big thing, where aimed loses nothing | `pool/crowd.ts` `peer_pressure`: `scareLoose` and a `scareLooseByHeads` word |
| Core's first choice draws relics in the lane | wait on ask `A3-nan-draw` | `yard/packages/core/**` is the gameplay lane's (`harness/run/lanes.ts`); the change adds one optional field and leaves every game without it unchanged | drop `drawRelics` and set the opening back to three named trophies |
| Starstruck keeps one job; its lighter push was built, measured and taken out | keep it, and fail count-twice | count-twice read the push as the bars' job (25 of 30 steps); a band that passed on the base would fail | build a door job for it (section 3.5), with Cut to Black's face shortened |
| Double or Nothing is named in `plan.unfired` | raise its pay | it fires in sampled encounters; its worth is a dare deck's, which the deck-blind drafter cannot price (`A3-deck-worth`); no number raises it and keeps its name | retune it in `mechanics/dare` and drop its `unfired` line |
| Going Live, Final Round, Musical Chairs and Quiet on Set! draw a card | larger numbers in their own coin | the cause was the place each held (LN88); a draw pays that place back | each pool file's face |
| No Crowd retune after the readings | build one now | a card change would leave the routes measure stale, and no tried deck moved it off 0 of 10 | build a Crowd change and run the routes again |
| The forfeit-at-start test sets the owed forfeit | keep a seed | the pool's changes moved seed 1000129's run; no dev seed of 1000000 to 1000160 meets the case now | find a seed by `forfeit-seed.ts` in scratch |
| The held-falls plant test is `it.fails` on ask `A3-held-falls-walks` | leave it red | the plant is caught by seed luck (the harness's own note: one run in three); content moved the seeds | flip it when the harness answers |

## 10. Late notes

135 rows at every read (LN6 to LN432, S1-Q1, S1-Q2), read at the start, at each append to the notes, and before this
report. None came while I worked. The result lists every row. Those taken here:

- LN432: section 1 and sections 3 to 5, item by item.
- LN176, LN183: new cards act on the pen, the bars, Fright, Hype and the block (section 2).
- LN247: the pool grows by a trophy.
- LN256: the Crowd and the Dread measured (section 4).
- LN364: the opening draws three of ten.
- LN30: the titles list linted, and the new name checked.
- LN170, LN171, LN172, LN174, LN175: the counts' sentences and the tally's job.
- LN153, LN154: the soft lock read and asked.
- LN356: the "use up" words.
- LN384, LN385: nothing thrown away; what stays open is carried.
- LN412: a name raised no question.
