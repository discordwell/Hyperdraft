# HT check: the independent check of harness unit HT, and its merge (2026-12-11)

The owner, 2026-12-10 (BRIEF 5.29): "Play smart. Try to figure out a theory for why this stuff does it." Of a boss:
"It means that he has to do things to threaten you, the player." Of a weak card: "that's good data. It doesn't mean
throw the round out." This seat built none of HT-a, HT-b or HT-c. It merged them on `yard-ht-a`, made the changes each
left for the checker, fixed the defects it found (each with a test, red before and green after), and read each item on
the fixture games and on scratch copies of the live games, read only. The unit's report is `yard/notes/harness-HT.md`.
The progress log, with each theory written before its run, is `yard/notes/ht-check.notes.md`. Scratch:
`yard-ht-scratch/check/` (`tools/`, the readings in `read/`).

Every number names its player and its build. "The driver" is the second game's lane driver
(`notes/delve-balance/drive.ts --beam 60 --ore-share 3 --forge drive,wall,chisel,mattock,pick,sledge,brace`, takes
none). "The strongest player" is P4 with the run search over a module's acts at fights of beam 60 with the two probes
(`--bot p4 --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --beam 60`). "The measuring player" is
what the measures now play by (`measuringRung`, below): the same at the game's own beam, the search's default where
the game states none. "The trunk's delve" is its content as the trunk held it at `9e543a8a3` (T5 r10; T7 r11's merge
since changed the forge's pay, `a0be77a63`, after every delve reading here). "The T4 r4 copy" is `0ef57c4f9`'s delve
with its T5 runWorth note applied (`games/zdelve4`, untracked, never committed, removed after).

## The merge

- `85b358341` merged `origin/yard-ht-b`, `abeef7667` merged `origin/yard-ht-c`, both with no conflict. The trunk had
  not moved past `9e543a8a3`, which A had merged. `a0be77a63` merged it once it had (delve's T7 rounds 9 to 11, the
  regate and theme-page fixes, the live runs' records), with no conflict. `2c6273e80` merged it again at the end: the
  first game's last story wave (`317a6188b`, with its re-recorded trace and text digest) and the trunk's `ca1aafe38`.
  Four conflicts, each kept on both sides: the first game's bible (C's `onePerson` beside the wave's section-7 heal),
  `core/src/text/words.ts` (C's five words and my `opening` beside the wave's `rewriteBy`), `core/src/text/render.ts`
  (C's `standsAsClause` beside the wave's first-sentence `asClause`) and `loops/client.test.ts` (the same line, C's
  comment kept). After it: typecheck clean; the wiki, protocol, core text, digest and story tests green (456 and 53);
  the first game's wiki now passes C's `flag-clauses` (the wave gives both flags a sentence).
- The ledger, row by row: A touched no row. B bound LN73 (`bold.routes`), LN76 (T1's brief line, observed in
  `balance.growth-pays`), LN78 and LN80 (`content.dud-census`), LN89 (`content.player-cause`), each `pending` before,
  and added `B5.29-fights-end` (held by `fights.every-fight-ends`). C touched none. No row was bound twice. This seat
  added none. `pnpm yard ledger check`: ok at the merged head (304 rows, 92 checks, 162 plants; 0 note-id clashes).

## What each builder left for the checker, and what was done

| Asked by | What | Done |
|---|---|---|
| A | B's ladder and census players take the run search where a module lists acts between fights | `cdd3a45ca`: `measuringRung` (below) |
| A | `fights.every-fight-ends` reads three faults and four verdicts | B had merged `0f21202ab`; read, no change |
| A | `FightOut` carries how a cut fight ended; the census and the routes count it apart | not done (not built): `LabOut` carries it, a consumer reads a cut fight as not won |
| A | C's text names the run's own first choice in the game's words | `0dcc15118`: `Words.opening`, absent for a game that gives none (the first game makes no such choice) |
| A | C's words for a stop of one thing or another | already the game's: `Words.dayOffAction` names the actions (`protocol/names.ts`) |
| A | `package.json` `sim:ends` | in A's branch |
| B | `discover:tiers`, the ledger rows, `boss.due-within`, `Slot`'s tier, the lanes test | merged as written |
| B | `endsScript`/`endsArgv` follow A's script and flags | they do (`sim:ends`, `--out`) |
| B | A's `map-either.test.ts` red | the trunk had mended it (`78defc963`) |
| C | `herd.test.ts:146` reads the caged foe by its number | `b47c1bb4c` |
| C | the first game's wiki red until its wave lands | confirmed red (`packages/wiki/test/build.test.ts`, 2 of 13: `letter_found`, `sorkin_tickets`) until the wave; green after `2c6273e80` merged it |
| C | lines in core files for asks answered in part | not done: they are features (`content.ts` Speaker, `RelicDef.says`, `ActDef` for a map, `run.carried`, `EndTurnPayloads.name`), listed as not answered below |

### The measuring player (`cdd3a45ca`, `97463c0ff`)

The census, the growth measure, the boss reading, the player-cause reading, the fight-ends reading and the tier
reading played by the ladder's reference rung, else its search rung: on the second game that is the player that won 0
of 200 bare Hard runs on the T4 r4 build (25 with runWorth) where the driver won 91. `harness/jobs/ladder.ts
measuringRung` now plays that rung as P4 on a module's acts between fights, with the turn search's two probes
(`RUN_SEARCH`), at the beam the game states in `games/<id>/players/search.json` (`{ "beam": N }`, the narrowest `pnpm
sim:cause` reads trusted), else the search's own. `censusPlayers`, `censusPlayerFlags`, T5's job and the fight-ends
maker take it. A game whose modules list no act between fights and grow no row plays it seed for seed as its rung did
(`jobs.test.ts`, on the scaffold: three Hard runs, the rows equal but for their timings), so the first game's and the
third's measures read as before. T5's text names the beam file.

## Defects this seat found and fixed

1. **A play-blocking defect that named an open ask was only listed** (`6f9f5c481`). C's `BLOCKS_PLAY` opens the fix
   ladder at the look rounds' ceiling, but `placeOpen` put an item of worst 4 that names a filed, open ask in
   `waiting`: listed, and the stage passed. That is the one way the third game's S21 could still close a stage ("S21
   waits on T5-search-order"). Now such an item is the lane's: it goes round the look rounds and opens the fix ladder,
   its ask still filed; the fixer's duty says so (`a035af710`). Test: `open-asks.test.ts` (red before).
2. **A note's excuse in other words passed the gate** (`6f9f5c481`). `noteExcuses` caught the beast fixer's own three
   phrasings and five of my eight paraphrases did not: "Out of scope for this round per LN42", "Not addressed this round
   (LN42)", "Per LN42 this round does one thing", "LN42 says this round only reads the routes", "Waiting on LN42's
   routes work first". Each is read now. Against all 192 open items of the two live runs, the rule reads the same 21
   (beast) and 4 (delve) as C's did, and no new one (`tools/excuse-scan.ts`). Test: `open-asks.test.ts` (red before).
   It is still a reading of words: a sixth paraphrase may pass.
3. **The player's reading and the reading of fights that cannot end were stale by content alone** (`7c09b5835`). Both
   game's rules live in module code (`games/<id>/mechanics`), which the content hash does not see. A stage that mended
   Cell Nine's loop in beast's module would have been failed on the old reading for good (the gate makes a reading
   only when missing or stale): the fix ladder, a premise round, a step back, a halt. A stage that made a loop would
   have passed on the old one. Each reading a gate or T5's job makes now carries a code stamp (discover's `engineHash`
   and `playerHash`, and the measuring player's flags), written by the gate's makers and by T5's chunks
   (`harness/jobs/cause-chunk.ts`, new; `ends-chunk.ts`), and is read again when any part differs; an unstamped
   reading (made by hand) is made again at the gate. A census, growth or boss result played by another measuring
   player is stale too (its `players[].what` carries the flags; `playerHash` does not see `ladder.ts`). Tests:
   `fight-ends.test.ts` "a reading made by other code" (red before: `codeStamp` did not exist, and `readEnds` returned
   the reading), `dud-census.test.ts` "a census played by another measuring player" (`dcffa0279`, red with the compare
   turned off).

## The ten items

### 1. The player (`read/item1/`, `read/cause/`; bare starter, Hard, dev 0 to 199)

| Build | Player | Runs won | s a run a thread |
|---|---|---|---|
| T4 r4 copy | the driver | 91 | 2.82 |
| T4 r4 copy | the strongest player | **95** (paired with the driver +2.0 [-3.4, +7.4]: within) | 2.20 |
| the trunk's delve | the driver | 0 (its runs end at its fight 6 or 7) | 0.34 |
| the trunk's delve | the strongest player | 0 (act 2 reached in 189 of 200) | 3.07 |
| the trunk's delve | the measuring player (beam 10) | 0 (act 2 in 189) | 0.82 |
| the trunk's delve | the old census player (t2, prior, beam 10) | 0 (act 2 in 54) | 0.09 |

- **Within the driver's interval: yes**, on the build the driver was written for (T4 r4, with delve's T5 runWorth note):
  95 against 91, both 78, only the driver 13, only the strongest 17. These are A's numbers exactly. On the trunk's
  build (T5 r10) nobody wins a run, the driver included: there the bar is met trivially and says nothing. The driver's
  take and forge lists name T4 r4's cards; on T5 r10 the harness's player reaches act 2 in 189 runs of 200 where the
  driver's runs end in act 1.
- **`pnpm sim:cause` reads it trusted**: the strongest player on the T4 r4 copy, 120 of 11,718 turns beaten (1.0%, line
  2%), runs won 0.460 to 0.465 wider (+0.005 [-0.012, +0.022]); the measuring player on the trunk at its default beam,
  80 of 15,437 (0.5%), runs won 0 both ways (247 s). My theory for the trunk (1.5 to 3%, "player") was wrong: the
  probes and the run search leave fewer beaten turns than A's plateau probe read before them. So the trunk's delve
  needs no `players/search.json` today; the T4 r4 build needed beam 60.
- **`pnpm sim:growth` passes it against the owner's recorded runs** (`--rows` of the T4 r4 reading, his five Hard
  runs): trusted, 47.5% won against his 40%, 15.5 growth acts a run against his 24.0 (the forge 15.5 against 16.4). On
  the trunk's rows it reads "player" (0 won, 3.9 acts), but his runs are of another build (2e351b611) and on T5 r10
  nobody wins: `sim:growth` does not look at the build of the runs it compares.

The measures made with it, on the trunk's delve (`read/lab/`; the measuring player at its default beam, trusted
there; the census and growth at 100 runs an arm, the strongest player only), against HS's check (the census's old
player, t2 on the prior run policy at beam 10, ore priced at 1, then on the trunk of that day):

| Reading | HS's check | Now | Why it moved |
|---|---|---|---|
| The player-cause reading | "player": 12.5% of turns beaten | trusted: 0.5% | the run search and the two probes (and the build) |
| The starter, runs won | 0 of 200 | 0 of 100 | T5 r10 kills every player by act 2 |
| A place's price | 1.43 fights a run | 1.92 [1.41, 2.43] | the player and the build both changed; not told apart |
| Cards that fail | 8: Raise the Fold, Lampstone, Hone, Topple, Burst the Vein, Mattock, Sledge; Pick fed | 5: Raise the Fold -2.01, Hone -0.90, Lampstone -0.23, Topple -0.20, Sledge -0.14; Burst the Vein and Set a Prop pay in a grown deck | Mattock and Pick pay once the forge is used; B's grown deck |
| Light the Room | pays +0.67 | pays +3.93, second best | T5 retuned it (LN78); the owner's verdict was on his build |
| Struck Lode | pays +1.85 | pays +4.75, and +13.0 points of runs won [+6.4, +19.6], the only card that wins runs | ore the run search spends |
| Growth pays | passes (+1.17 by the table, for a player that does not dig); fails for one that digs | passes: the table +2.05 [+1.56, +2.54] fights by act 2's end, act 2's boss 36% against 0%; every first offer -0.79 | T5 r10's plain starter (LN109) |
| The boss reading | every boss 0%, the King 4% in the lab | every boss and elite under 2%, the King 14% in the lab, 258 fights | B's new reading; the King's set-up turns in the lab |
| The tiers | (not read) | Temper carries at tier 2 (+25.5, 3.4 times Cairn), from 17 boards of act 2's boss | the measuring player reaches act 2's boss |

**The failing cards, defended to the owner one by one.** Raise the Fold: yes, as harmful rather than weak: with it the
starter's runs end in act 1 in 53 more of 100 and it costs two fights a run, and it is no first-hand cost (dealt as
any other card it is worse, -3.42); the census names where it costs (act 1), not why, which LN111 asks a probe to
find. Hone: yes: it takes a place in the row and the row deals 2 less a turn with it, so the runs die in act 1.
Lampstone, Topple, Sledge: no: each interval reaches the line (+0.10, +0.13, +0.16) at 100 runs; at the census's own
200 they may pass. My theory (3 to 6 fail, Light the Room among them, a place 0.5 to 1.5) was right on the count and
wrong on Light the Room and the price.

**What it costs at a stage** (thread-hours, delve, the measuring player at beam 10): the player-cause reading 0.14
(247 s on two workers), the census 1.28 at 100 runs an arm for the strongest alone (about 2.6 at the census's 200, plus
the expert's arms at t2's cost), growth 0.30 at 100 (0.6 at 200), the boss reading 0.02, the tiers 0.02, the fight-ends
reading about 0.1 (200 runs; it was 0.52 on beast, 933 s on two workers, most of it the wider replays of 37 long
fights). About 3.5 thread-hours a stage that reads them all, under two hours on two workers: about 9
times the old player (0.09 s a run a thread against 0.82), which no stage could act on. At beam 60 (the T4 r4 build)
it is 2.7 times that again. On beast and the first game the measuring player is the old one, seed for seed, so their
costs do not move.

**The first game's records**: the text digest's sample 2 of 2 at the merged head. No file that plays it changed since
A's trace reading at `0905f7872` (only `core/src/text`, the protocol's words and the bible's two `onePerson` lines),
so A's reading stands: 101 items, 1 moved ("run expert regular 1063003": recorded "won act 3 day 12" on the Act 3
wave's branch before HS's stall cap, `3fbbf26fd`, met that content; the trunk's own code reads the same moved line).
The wave, landed on the trunk and merged here (`2c6273e80`), re-recorded that line itself ("expert regular 1063003 now
stalls in the house, the trunk's 100-turn fight cap"). At the final head (`2c6273e80`): the trace gate reads 101
items, 0 differ, identical (1,313 s on two workers).

### 2. A fight that cannot end

- **My own plant** (`tools/item2.ts`, through the check on the map fixture: every act-1 foe only braces 7, every card
  of the starter only blocks 4): the gate fails, one fault a fight, Scaffold Brawl (run seed 1000003) and Scaffold
  First (1000010, "nor in 3 more runs that met it"), each with its board at turn 101 and why: nobody's health moved over
  its last 20 turns, the board came back every turn from turn 82, the player played nothing. Its fix text is the rules'
  (what repeats costs more), never a cap. The fixture as it is: every fight of 21 ends, it passes. Right.
- **One a wider player ends is the player's.** A's played test (a mend a narrow search cannot outhit, a search five
  times as wide fells it: "player"), B's planted reading (listed, passed), and the faults' own rule (`faultOf`: game
  only when neither ends it). I built no played one of my own on a manifest game: a narrow-only stall needs a module
  whose search a beam can miss, and the plant path changes content, not modules.
- **The third game's S21** (`read/ends/`). What the gate reads at A1 (the measuring player, 200 dev Hard runs, 933 s):
  1,505 fights, the ordinary ones over by turn 3 (fence 10); none cannot end; 36 slow, listed as the game's (Cell Nine
  five times, 19 to 53 turns; the Barricade 19 to 100; the Counting Man), 1 the player's: the gate passes. One slow
  fight is a loop that bleeds the player out: the Barricade on run seed 1000703 is lost by both players in exactly 100
  turns, its board at turn 83 the board at turn 81. On the seed the looker met S21 (dev 216, run seed 1001515, Hard),
  the measuring player plays five fights and dies before Cell Nine (4 s); the expert, the looker's player, meets it
  and it cannot end: both it and a player five times as wide are still going at turn 100 with no health lost, the
  board at turn 84 the board at turn 82 (2,030 s; A's reading, reproduced). So the gate as built does not stop S21 on
  beast's content today: its player never meets the loop that a looker's player meets. That is the first line under
  "Not held".
- **The first game's Graves** (Regular, dev 7, run seed 1000052, the expert, the player A read it with; 754 s): 20
  fights, the ordinary ones over by turn 5 (fence 8). Ashworth's Mirrors cannot end: both widths still going at turn
  100 with no health lost, the Faceless Guest's health coming back between 3 and 26, 17 times; Sluice Gate Nine is slow
  (10 turns, won). The gate fails it as the game's, naming the seed, the board and the count that comes back. A's
  reading, reproduced; my theory (cannot end, a count that comes back) right. The first game's own gate would read its
  measuring player (the reference rung, unchanged) over 200 Hard runs, which costs hours there (B: about an hour for 24
  runs of its boss harvest); it is read at A1 and later stages the first game has passed.

### 3. The boss reading

- **Aldous Stowe on the owner's own boards fails** (B's `tools/owner-steps.ts` and `owner-boss.ts` run again on the
  build he played, `2e351b611`, with this tree's booking: his five Hard delve runs re-stepped through that build's own
  engine, every state hash matched). As he played him: 1 of 1 turns after the set-up did nothing (his third turn moved
  the board and his blow fell whole on a wall laid on turn one; the owner won on his fourth). The build's one-turn
  search on his boards, three times each: 2 of 10, under the line, because Stowe's Great Blow (40) comes due on his
  fourth turn in four of six fights. The boss fails on the people's count alone. My theory (fails, by his own fight) was
  right.
- **The owner's words as patterns** (`tools/item3.ts`, `judgeBoss` at the line in `targets.ts`, my cases, not B's): a
  boss that sets up two turns then takes 6, 10, 14, 18 a turn, felled on the player's first turn in 1 run of 50,
  passes (0 of 196 turns idle); one that starts at once and burns slowly, every blow blocked by Block laid that turn,
  passes; one felled on the first turn in 10 of 50 passes (the first-turn line is a listing, never a fault); one that
  pauses two turns and then raises and does nothing fails (300 of 300). One case is strict: a boss that raises on its
  third turn in every fight and is felled on the player's fourth fails (50 of 50), since the raise never comes due. That
  is three turns of set-up where the owner allowed two, so it is defensible, and it errs toward failing.
- **Every boss of the three games.** The second game (the trunk's T5 r10, the measuring player, 258 fights): the Ice
  Cave 1%, the Great Tor 1%, the Thing in the Lake 1%, the Mason 0%; read in the lab, the Shield-bearer 0% and the King
  14%: every one passes. On the owner's build (`2e351b611`, t2 on his boards): Stowe fails as above, and so do Maren
  (77%), the Sea Serpent (51%), Two Cage-Tenders (89%) and most act-2 and act-3 rooms, whose hits fall whole on walls
  laid turns before. The third game and the first: B's readings stand, since the measuring player there is the old
  one seed for seed: the third game's every boss and elite passes (the Counting Man 0%; A Thousand Eyes, the Hall
  Monitor and Side by Side 0% in the lab); the first game's act-1 and act-2 bosses pass (Hale's Sluice Gate Nine 11%)
  and Ashworth's Mirrors (Graves's fight, 62%), the Ashworth House (38 to 63% in the forms the runs reached), the
  Athenaeum Choir (53%), Pour Night (33%), Benny's Envelope (31%) and Every Death in Harrow (29%) fail.

### 4. The strength check at a worked tier

- **My planted card** (`tools/item4.ts`): the scaffold's Brace made Block 2 as found and Block 60 and a draw raised,
  against the scaffold's foes at eight times their health, judged at `targets.ts`'s line. At the starter's tier it adds
  +0.6 health a fight (ordinary; the scaffold's own Guard carries this hard fixture as found); a tier up it adds +15.5,
  2.95 times the next, and carries: the check names it at tier 1. Right. My first try (Brace as found, Block 4 and a
  draw) was already the strongest card at tier 0, under the line, so it was not an ordinary card: rerun as above.
- **The second game's Temper** (`pnpm discover:tiers`, the trunk's delve, 42 s): the measuring player's decks at act
  2's boss (17 boards of 24 runs; B's player reached none and read every tier off the top) hold tier 2. There Temper
  carries the starter: +25.5 [+20.3, +31.2] health a fight, 3.4 times Cairn (+7.5), bound 2.5. At the starter's tier the
  census reads it +2.99 fights a run, sixth of 22, and the first-hand rule deals it first in 91% of fights, which costs
  it 3.57. `bold.far-stronger` fails it at tier 2 and asks for what it lifts to need arranging, or two rivals raised
  to it, never a cap. B read the same numbers. Right.

### 5. The run's first choice (`tools/item5.ts`, the X4 fixture with `firstChoice` at "start", three cards)

The run opens on it: a reward screen marked `opening`, three takes and a skip. Every player the harness plays takes
it by its own policy: random skips it; greedy, t2, c3, P4 with every kind and the measuring player take Brace; the
`none` drafter skips it, the `first` and `random` drafters take Heavy. The text game lists it (and titles it in the
game's words where the game gives `Words.opening`: `first-choice.test.ts`, mine). The fixture with no `firstChoice`
opens on its first fight, with no opening. A's tests hold the "firstFight" form on the first game's content (after
the first fight's own rewards, once). My theory, that every searching player takes the same card, was right.

### 6. The runner (`tools/item6.ts`, `open-asks.test.ts`, the dry run)

- A fixer's open item that gives a note as its reason is refused: the beast fixer's own words ("Not taken: LN42 holds
  this round to the routes", "Not taken (LN42)") fail the round. Five paraphrases of mine passed until `6f9f5c481`
  (defect 2). All 192 live open items read as before: 21 of beast's and 4 of delve's are excuses, every one real.
- An item of worst 4 opens the fix ladder at the look rounds' ceiling and is never only listed (C's test), now also
  when it names an open ask (defect 1, `6f9f5c481`).
- The earlier placements hold: an item waiting on an ask is listed with it (`waiting`), a band the gate could not read
  waits with its asks, a passing band the item contests is `settled` (my probe; HS-era tests in `open-asks.test.ts`
  pass, 26 of 26 with my two). The dry run's stub session carries a play-blocking defect through G4 (C's): 38 of 38 at
  the head, with my placement change in it.

### 7. The chassis's words (`tools/item7.ts`: the map fixture given its own words, 12 greedy runs, 2.07 M characters read)

Printed where the runs met them: the game's money word 1,936 times, the "reached" form ("Scaffold Dummy hits for 6: 5
into Block, and you take 1."), the opening title 24 times; no "has no" and no "into Block, 3 off your HP" form. Not on
every line: the map's Ahead line still says "Fight, 15 gold and a card; Shop, spend gold on cards" (core `run/map.ts
saysOf`, which takes no game word: C's T4-money-words rest), and the text game's reward says "Choose a relic:" and the
run line "relics:" whatever `Words.relic` says (only the screen check reads it). A status falling to 0, the day-off
actions and a relic offer were not reached by these runs; C's `chassis-lines.test.ts` holds them. The first game's text
digest's sample: 2 of 2 at the merged head.

### 8. The story reader (`tools/item8.ts`, the rule API on the first game as this tree holds it)

The house's ten forms read as one boss scene (the trunk's code: ten); three step lines, none unread (the trunk's: three
unread); Act 2's late case, the Last Rally on day 11 (the trunk's: none). Rule 9 with the bible's two rulings: neither
pair is faulted; with `onePerson` emptied both are; with the first ruling alone only Ashworth's is. Five other pairs
are faulted on the first game, as on the trunk's code before this unit (mugger and Fritz Haller, pickpocket and
Stanley Kowalczyk, mack and Leon Hatch, pale_crawler and Pale Crawler, benny_lusk and Benny Lusk): the last two read a
picture's id beside its own display name as two people, a reader fault that predates the unit (one line, not fixed).
The gate's own path (`pnpm yard check --check story.one-face-one-person --game four-dollars`) throws here on the
pictures, which this checkout holds as LFS pointers.

### 9. Every new check on its plant (`tools/item9.ts`, through the registry, on the stub)

| Check | Class, stages | Plant | Reads |
|---|---|---|---|
| fights.every-fight-ends | gate: T5, A1, A3, A4, A6, A7, F1, F3, F4, F6 | fights.both-block; fights.only-wide-ends (control) | fail (fights.never-ends); pass, listed |
| content.boss-threatens | band: T5, A4, F1, F3 | content.boss-waits; content.boss-walled | fail (content.boss-idle); fail |
| bold.far-stronger | band: T5, A3, A6, F3 | -card, -starter, -work, -tier | fail; fail; fail (bold.does-the-work); fail |
| content.dud-census | band: T5, A3, A6, F3 | content.dud-card; content.dealt-first-dud | fail; fail (with content.first-hand-rule) |
| balance.growth-pays | band: T5, A3, A6, F3 | balance.growth-never-pays | fail |
| content.player-cause | advisory: T5, A2, A3, A6, F3 | content.player-is-cause | listed |

My own plants beside them: item 2's walls (stub-map), item 4's raised Brace (the scaffold), item 3's six patterns.

None of these gates a stage either live game has finished: both passed T5 before the checks changed, and both are in
T7, which none of them gates. Each meets them at the stage that can mend them: `fights.every-fight-ends` at A1 (rules
and engine: the lane that can mend a loop), `content.player-cause` at A2, the census, growth and tier bands at A3, the
boss band at A4. The runner's two changes (C's note excuse and play-blocking gate, and my two widenings) do reach both
running T7s at their next gate: a T7 item that gives a note as its reason, or a play-blocking item, now fails the gate
into a fix round. That is right: T7's lanes can mend what its own lookers find, and the scan of every live open item
reads no excuse among T7's current rounds (delve's one, LN48, is in T7 r7, closed).

### 10. The live games, read only (`yard-trunk/yard/runs/beast`, `.../delve`)

Both are in T7 (delve round 11, beast round 2), T8 pending, then A1 and G1. What their next stages meet once the trunk
holds this merge:

- **The briefs that change.** Every brief: the late-notes head and a line under "Late notes at launch" say a note adds
  work and never narrows a round (C). The fixer's duty: no open item gives a note as its reason; a defect a player
  cannot go on past takes the schema's top `worst` and, left open past the look rounds, fails the gate whatever ask it
  names (C, and `a035af710`). The lookers' duty names the play-blocking value. The result schema of every shape:
  `worst` 1 to 4 (C). These reach both running T7s at their next round. T5's text (B's readings and the beam file) is
  read by neither live game again; A2's and A4's texts (B: `pnpm sim:ends` with the pilot, a boss's threat) reach both
  at A2 and A4.
- **The gates.** At T7's next gate: an open item that gives a note as its reason, or a play-blocking item left at the
  ceiling, fails into a fix round (none of either is open now: the excuse scan reads none in T7's current rounds). At
  A1: `fights.every-fight-ends` (both games), made at the gate by the measuring player over 200 Hard runs. At A2:
  `content.player-cause` (delve's measuring player reads trusted at its default beam on today's build). At A3:
  `bold.far-stronger` at the tiers (delve: Temper fails at tier 2), the census and growth bands. At A4:
  `content.boss-threatens`.
- **What the measures cost at a stage now** (the measuring player on delve, beam 10; the T4 r4 build at beam 60 for
  comparison): as item 1 says, about 3.5 thread-hours a stage that reads them all, about 9 times the old player. On
  beast and the first game the measuring player is the old one seed for seed (no module lists an act between fights
  or grows its rows), so their costs do not move.
- **By hand at the merge**: nothing is needed for a stage to run. The session files the answers and notes below. No
  live reading goes stale by hand: `runs/<game>/lab/` holds only `strength.json`, which this unit's sim changes make
  stale, and the next gate that reads it makes it again.

## Suites at the merged head

At the final head (`2c6273e80`, after the wave; every later commit is notes), at two workers: `pnpm typecheck` 37
projects clean; `harness/test` 492 of 492 (my four new tests among them); `harness/brief/test` 91;
`harness/checks/story/test` 53 and 1 skipped; `harness/intake/test` 130 (it runs `harness/stop/test` too);
`harness/test/stage` 69; `harness/test/lanes-run` 25; `harness/checks/screen/test` 235; `harness/test/dryrun` 38 of 38;
`pnpm yard ledger check` ok; the first game's trace gate 101 of 101 identical; the wiki, protocol, core text, text
digest and loops tests 456 of 456. Earlier, at `a0be77a63`:

- `harness/test/stage` and `harness/test/lanes-run` read 25 and 24 fails on a first run, every one "the lane is not
  made: this volume has 4.1 GiB free" against the lanes' 5 GiB floor, while other sessions filled the disk; run again
  with 20 GiB free, 69 of 69 and 25 of 25.
- The packages' fast tests (`vitest --project game`, one worker, before the wave's merge): 4,668 passed, 2 failed,
  both in `packages/wiki/test/build.test.ts` on the first game's two noun-phrase flags (C's `flag-clauses`); after
  `2c6273e80` merged the wave, the wiki, protocol, core text, digest and loops tests 456 of 456.
- `pnpm yard ledger check`: ok. The first game's text digest's sample: 2 of 2.
- Before this seat's own changes, at the two merges (`abeef7667`): the same suites at two workers, all green
  (`harness/test` 487, the dry run 38).

## Not held

1. **A fight that cannot end where the gate's player never goes.** The gate reads the measuring player's own runs. On
   beast's seed 1001515 the expert (the looker's player) meets Cell Nine and it cannot end; the measuring player dies
   a room before it (the expert: still going at turn 100 for both widths, the board at turn 84 the board at turn 82).
   The gate is only as good as where its player gets: the people's and the lookers' own recorded runs are not read for
   long fights, as the boss reading reads people's fights. Not built.
2. **A boss verdict from people's fights rests on very few turns.** Stowe fails on 1 idle turn of 1, from one fight of
   the owner's. Any single person's fight whose third turn sets up something the player's kill never lets land fails a
   boss (my pattern 5); so does a player's whole reading whose every fight ends so. Defensible as written (two turns of
   set-up are what the owner allowed), and it is a false fail, never a false pass.
3. **On the second game's own build today, every number is read where nobody wins.** The driver, the strongest player
   and the measuring player win 0 of 200 bare Hard runs on T5 r10; pay is in fights a run. The driver's lists are T4
   r4's. The 95-to-91 parity is on T4 r4.
4. **`noteExcuses` is a reading of words.** The fixer's own three phrasings and my eight paraphrases are read; a ninth
   may pass. The structural mend (a note named only in a field of its own, never in an item's words) is not built.
5. **Asks not answered** (`harness-HT.md` lists each with what it waits on): delve T3-routes-tier, T3-wave-leaf,
   T5-unless-held, T5-census-smith, T7-browser-slot and thirteen T7 asks filed while this unit ran; beast
   T4-hero-speaker, T4-relic-words, T4-money-words (the map's and the plan's words), T4-map-act-leads, T4-owed-line,
   T4-door-heads, T4-probe-held, T4-probe-dares, T4-cage-words (the rest), T5-clear-line, T5-status-count,
   T5-trophy-leave, T5-close-speaker, T5-card-now, T5-offer-gloss, T5-relic-value, T5-search-order, T7-unknown-ahead,
   T7-junk-words, T7-style-screens-scenes, T7-batch-floor, T7-cold-open-plan and six T7 asks filed while this unit
   ran.
6. **The text game's words a game gives but the chassis does not read**: the map's Ahead line ("15 gold", "spend gold
   on cards") and the reward's "Choose a relic:" and the run line's "relics:" (beast's trophies). No ask is filed for
   the relic word; the money word's map part is T4-money-words' rest.
7. **`FightOut` does not carry a cut fight** (A's note): the census and the routes read a fight cut at the cap as not
   won, not apart.
8. **`sim:growth` is a command, held by no check**, and it compares a player with people's runs of another build.
9. **The story reader reads a picture's id beside its own display name as two people** (pale_crawler and Pale
    Crawler, benny_lusk and Benny Lusk on the first game), from before this unit.
