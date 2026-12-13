# Her Mark 5, the independent check: working notes

Appended as the check goes. The wave's report is `her-mark-5.md`, its table `her-mark-5-changes.tsv`. This check
changes no game number. Scratch tools and rows: `yard-hm-scratch/tune/check/` (outside the repository).

## Start (2026-12-12 17:14)

- Branch `yard-her-acts` at 86213ac7d (the wave's final report), clean, equal to `origin/yard-her-acts`.
- Load 17 / 31 / 34 at start: 3 workers for every sim.
- Plan: (1) bands and kept changes again on confirm seeds the wave never read (confirm[50..)), paired by seed; (2) the
  table against the proposal gate; (3) the certificate's hardest fights with a wider search and by hand; (4) the text of
  each changed card, enemy and rule; (5) a plant for each test the wave added; (6) `pnpm game`, `game:soak`,
  `typecheck`.

## Tools (17:15 to 17:25)

- A frozen copy of the packages at 86213ac7d for every sim (`check/snap`, resolving its own core and content; checked).
- `check/tools/cm.ts`: my own measure. Whole runs through the sim's `playMeasuredRun`, one line a run with every fight
  (case, tier, act, HP in, HP when it ended, result, turns), and the state as each Act 2 and 3 elite and boss fight
  starts. One Hard run of the expert at load 15 to 23: 75 s (confirm 2000353, won).
- `check/tools/fp.ts`: plays a saved fight board to its end with any sim player. The expert replays 2000353's Hale board
  as the run played it (41 HP in, 16 out before the case's heal of 3).
- `check/tools/queue.py`: 4-seed jobs, 3 at once while the load is 12 or more.
- `check/plant`: a copy of `yard/` for the plants (a look agent works in the worktree at the same time). At HEAD,
  `card-close.test.ts` fails 3 tests in the copy only (it reads the client's pictures, left out); not counted.

## 1. The arms on confirm[50..110) (started 17:19)

Seeds the wave never read. The reference: `--skill expert --hard`. Arms, each paired by seed with A:
- A: the final game.
- B: the run step's hardening undone by override (Hale Gavel 16, Hold Him Under 8 x 2; Act 3's eleven hits as before
  26053ac6d). Checked: the overrides land on every enemy named.
- C: the run step's pricing undone (`--run energy=0 --run spend=0 --run heal=0`, the shipped table before 4db9f91c5).
- D: the read's rest fix undone (`--run restLow=0`).

## 4. The text (first reads)

- `pnpm wiki:check` at HEAD: every check ok (62 of 62 examples, 172 of 193 rules covered, 119 of 119 statements over
  400 seeds, the manual 11,916 words).
- Hale's page says Gavel 19 and Hold Him Under 14x2 (HP 210, 231 on Hard); the house's Scene says "7 damage to you and
  4 Bleeding on you, then 1 Faceless Guest arrives", nothing once beat 2 opens. Both as the engine has them.
- **Rule 182's growth says more than the engine does, on the first return.** The rule (bible 01-mechanics.md:89,
  `wiki/data/rules.json`, the manual): "Each time it comes in again with no step filled since it last came, its enemies
  come with 2 more Grit and half again the health of the time before". The engine (`core/src/engine/waves.ts` bringIn)
  counts the streak only from one return to the next: `w.again` is unset at the first return, so the first return always
  comes as the wave first came, even when no step has filled since the wave first came. The wave's own test states it
  (`waves-182.test.ts`: "the k-th return in a row (the first is the wave as it first came)", grit `k === 0 ? []`). The
  case pages say "stronger each time no step has filled in between", which reads the same way.

## 5. Plants (in `check/plant`, restored from HEAD after each)

| Plant | Broken | Result |
|---|---|---|
| P01 | `restLow` 120 -> 0 | red: run-policy "rests on a day off when hurt" |
| P02 | `heal` 8.2526 -> 0 | red: "prices the heal after a case a boss relic takes away" |
| P03 | policy.ts reads a relic's heal `set` as before (delta only) | red: same test |
| P04 | `energy` 28.194 -> 0 | red: "prices an energy a turn, and a spend" |
| P05 | `spend` 28.194 -> 0 | red: same test (by its pin on the number) |
| P06 | rule 182's streak never resets on a fill | red: "a step filled between two returns puts the next one back" |
| P07 | rule 182's Grit not given | red: the Mirrors growth test |
| P08 | rule 182's health not grown | red: both growth tests |
| P09 | `lastWaveGrows.grit` 2 -> 3 | red: tuning.test and the growth tests |
| P10 | the glass's Bleeding 4 -> 0 | red: waves-182 "bled out by the glass before the bound" |
| P11 | Hale's Gavel 19 -> 16 | red: lint 8's Sluice Gate Nine pin (top 39) |
| P12 | Hold Him Under 14 x 2 -> 8 x 2 | red: flood.test (28 + 10 + 9) |

## 6. The loops at the head (first pass)

- `pnpm typecheck` (17:31, load about 30): 37 projects clean, 17 s.
- `pnpm game --workers 4` (17:32 to 17:48, load 25 rising to 101, other worktrees' tsc and eslint): 1 of 38 steps
  failed in 936 s. The one: the fast tests' `packages/sim/test/runlog-read.test.ts`, two rollout tests over their 60 s
  timeout, and again when the loop ran the file alone (287 s, load about 90). The art tool's tests failed once and
  passed on the loop's own retry. To run again alone at a quieter hour before it is called a failure.

## 2. The table against the proposal gate (first reads)

- **Lint 8's waiting list grew.** `lints.test.ts` OVER_THE_BAND_UNTIL_TUNED says each entry "must read exactly this
  until then [the tuning wave], so the list only shrinks". The wave kept all three of its tuning entries and raised two
  in the commits that raised the hits: Sluice Gate Nine's top 36 -> 39 (26053ac6d, Gavel 19) and the Ashworth House's 34
  -> 40 (26053ac6d, Act 3's hits; its `average` dropped as now inside the band). Down Number Nine's fell 45 -> 31 and
  stays over. The reason given in each entry is the reference's cost or death rate (a tuning band), not lint 8's own
  band. The pin is a test number moved in the same commit as the content it pins.
- **Down Number Nine's band is the newcomer's.** The Act 2 step eased Down Number Nine toward "the midpoint's band,
  median 7 to 10.5 HP", which the Act 2 notes' baseline labels "the bible's newcomer bands in brackets"
  (`her-mark-5.act2.notes.md` 27 to 29). The run step then sets Act 3's elites aside against 14 to 21 HP because "the
  elite band 14 to 21 is the newcomer's" (report, Open 6). The same kind of band is a target when it eases and set aside
  when it would harden. The change has a cause of its own that holds: lint 25 (the last wave at least the first; BRIEF
  5.4), whose list is now empty.
- **Act 3's health a fifth more (fdf47a13c) has no interval of its own.** Its row reads "Act 3's turns 4.25 -> 4.51 for
  won runs" with no interval; its runs were read only with the rest of the step (the two player fixes, rule 182's
  growth, the glass) on confirm[0..40). The glass's 4 Bleeding was never read alone either: the boards read 3 and 5, the
  runs 2 and 3; 4 is the pick between them, read only in the joint arm.
- **The hardening (26053ac6d) was read as one arm.** Hale's numbers and Act 3's hits are two changes; on whole runs only
  their sum was read (-13.3 [-24.2, -2.4] against the priced reference, dev 60), and the whole-run arm before it carried
  a different Hale (Gavel 24, Hold Him Under 12 x 2). Each has a fight-level interval of its own (Hale +4.35 HP [+1.76,
  +6.93] on 26 boards; Act 3's elites +1.78 [+0.50, +3.05] on 121).
- **No mark "toward a carried centre".** F3: growth toward the hard band's centre carried from another game is marked so.
  The hardening rows aim at `hard.band`'s proposed top and are marked only "hardens".
| P13 | Lamplighter's Brass Pole 11 -> 9 | **green**: no test holds it |
| P14 | Usher's Show You Out 11 -> 9 | red: lint 8's house pin (40) |
| P15 | Chorister's Hymnal 11 -> 9 | red: content, samples and the wiki's behaviour test |
| P16 | Dead Man's Reaches for You 15 -> 12 | **green** |
| P17 | Faceless Guest's Strikes 9 -> 7 | red: lint 8's house pin |
| P18 | Pale Crawler's Bite 15 -> 12 | **green** |
| P19 | Vail's Crescendo 8 x 3 -> 6 x 3 | **green** |
| P20 | Graves's Carving Knife 18 -> 14 | red: act3.test |
| P21 | the Recorder's Strike Through 21 -> 17 | **green** |
| P31 | receipt.ts drops the close's flags | red: receipt-exhibit |
| P32 | receipt.ts drops the optional step's flag filled earlier | red: receipt-exhibit |
| P33 | Reward.tsx draws no exhibit | red: receipt-exhibit |
| P34 | Reward.tsx's exhibit tooltip loses its meaning | red: receipt-exhibit |

P13 to P21 are numbers, not tests the wave added: five of the run step's nine Act 3 hits are held by no test (the
commit's "tests that pin the numbers updated" updated the pins that were there). Act 3's health plants (P23 to P30) and
the Act 2 midpoint (P22) were left for later to spare the machine (load 90 to 110).

## 3. The certificate: Hale's boards (first look)

- **Confirm 2000409, Hale at 30 HP, the expert dies on turn 2 with Duck+ in hand** (`check/hand/h409-expert.txt`).
  Turn 1 it deals Hale 76 (Rough Up+, Haymaker+, Jab), fills beat 1, and scries Duck+ and Crowd Control to the discard
  to draw Gumshoe+; Block from turn 1 does not last. Turn 2 its hand is Flurry, Needle Beer+, Duck+, Shot of Rye, Bad
  Temper+ against Hale 20 and two Divers' 8 with 2 Block: it ends the turn without a play and is dead. Its leaf sees one
  enemy turn ahead, and enemy turn 1 here is only the Scene's 3. Hale's threat is his enemy turn 2 (the Act 2 notes:
  14.4 of a mean fight's HP falls there), which the expert's turn 1 does not price.
- **Played by hand from the same board, Hale falls on turn 4 and the deck lives** (`check/tools/bp.ts`: the text
  game's screen and commands on a saved board; the moves are in `check/hand/`). Turn 1 the same first plays (Rough Up+
  on Hale, Case File+, Sacramental Wine), then Haymaker+ and Jab on a Diver (dead; Lead Pipe +2 Grit), and the scry keeps
  Duck+ and Crowd Control on top for turn 2; the book filled as the expert filled it. Turn 2 Flurry and Needle Beer+ kill
  the Deep Shift (+2 Grit) and two Duck+ hold Hale's Gavel 20: 7 lost (23 HP). Turn 3 (Speech, Stand Between) Theory on
  the Exposed Hale (215 -> 155), Bad Temper+ down, the gate kept at 3 of 4 so his Open the Gate stays harmless. Turn 4
  at Grit 10: Sucker Punch and Haymaker+ (120) kill Hale, and the spend of Sweet Talk and two Long Cons closes the gate,
  gets the men out and cracks the case: 23 HP (26 after the heal). The expert died on turn 2 at 30 HP in. One board:
  a line the reference misses, not a rate.

## 4. The text in play (the expert's house on confirm 2000402, `check/hand/house402-expert.txt`)

- **The glass:** turn 1 "Scene: your Block stops all 7 ... you have 4 Bleeding"; turn 3 "you have 6 Bleeding" (2 left
  and 4 more); nothing on turns 2 and 4; none after Ashworth comes through on turn 5. As its words say.
- **Rule 182's first return, in play:** turn 4 the room clears and the last wave comes in as it first came (Guests 4
  and 5, HP 31). Turn 5 the room clears again with no step filled since (Read the names went to 1 of 2 on turn 4 and
  filled only at turn 5's spend): the rule says the Guests come back with 2 more Grit and half again the health; they
  came back at HP 31 with no Grit ("Faceless Guest 6 arrives (HP 31)", "Strikes: 9 damage"). The next return, after
  Read the names filled, comes as first came, as the rule says. The growth is there from the second return in a row
  (Guest 18 later strikes for 15 at 6 Grit).
- **Act 3's numbers on the screen:** the Usher 46 HP, the Faceless Guest 31 HP and "Strikes: 9 damage", Ashworth 286
  on Hard; at Hale "intends Gavel 20" with his 1 Grit (Gavel 19).

## 5. Plants, continued (the tests the wave added for its player and its words)

| Plant | Broken | Result |
|---|---|---|
| P35 | eval.ts: a beat's onOpen arrivals off the track again | red: opens-the-beat, the house |
| P36 | eval.ts: `stepFilled` 40 -> 14 | red: opens-the-beat, the house and Graves's Regular board |
| P37 | eval.ts: the player's Bleeding priced 1.5 a stack again (before f08bf2990) | **green: missing test** |
| P38 | wiki cases.ts: the waves' "stronger each time" clause dropped | red: cases.test |
| P39 | rules.ts: rule 182's text as before the growth | red: build.test, player.test (the figures the bible states) |

P37: the changes table's row for f08bf2990 says "test red before, green after" on `opens-the-beat.soak.test.ts`, but
the same commit loosened that test: the house is dealt at 70 HP (was 27) and "cracked" became "cracked or lost". With
the old pricing back, all three of its tests pass (99 s). Nothing holds the Bleeding fix.

## 3. Hale's boards, the expert's scry (16 boards of A so far, `check/hand/*-sluice_gate_nine-expert.txt`)

- The expert's scry (`turn-search.ts` scryChoice) values the window by `handCardValue`: a card's own worth and its
  symbols' use to the open steps. It does not read the next enemy turn's incoming, so a Block card is worth what it
  is worth on a quiet turn. It scried Block away on 5 of 16 Hale boards (Duck+, Crowd Control, Index Cards+, Fire
  Escape). Of the two boards it lost, 2000409 was this (above); 2000423 was a deck with no Grit that could not hurt
  Hale (34 HP in, 7 turns), no scry of Block.
- A probe of it (`fp.ts SCRY=block`: whatever Block the expert's scry would discard is kept second in the window):
  2000409 still lost, on turn 4 not turn 2. The hand line also killed the Diver and the Deep Shift; the scry alone does
  not save that board.
- **The house by hand: confirm 2000402, 39 HP in, won on turn 8 at 12 HP** where the expert died on turn 9
  (`check/hand/house402-expert.txt` is the expert's; the moves below). The difference, turn by turn: three Long Cons
  on turn 1 as the expert did, but the bell filled by the spend (Spit, Jab, Inside Man); turn 2 Bad Temper+ and Every
  Angle spent (candle done, words 1 of 2), the energy kept (Thermos carries it); turn 3 Snoop keeps a fourth Long Con
  and Haymaker+, Airtight Case down, 25 Block against 27 incoming, Everybody Freeze spent (words done, names 1 of 2);
  turn 4 Haymaker+ and Flurry kill two Guests (Grit 13 to 21), Cheap Shot+'s wild finishes the rite, so the glass
  reaches only on turns 1 and 3 and Ashworth comes through a turn sooner than for the expert; turn 5 Rough Up+ and
  Every Angle (Ashworth 271 to 141 by his bleed and Airtight), 11 Block; turn 6 Flurry kills him (192 x 1.5);
  turns 7 and 8 the windows and the glass by spends, Throw Him Out+'s kill Fill, the case closed. The expert's turn 2
  scried Duck+, Sleeve Card and Fire Escape+ away and its rite finished on turn 5.
- Rule 182 as played: Guests 6 and 7 (the first return in a row, no fill since the wave came) came back at 31 with no
  Grit; Guests 15 and 16 (the second in a row) at 46 with 2 Grit. The growth starts one return later than its words.

## Plants, the numbers (18:12)

P23 to P29, each Act 3 health a fifth more taken back (the Lamplighter 41 -> 34, the Masked Guest 38 -> 32, the Usher
46 -> 38, the Dead Man 96 -> 80, the Faceless Guest 31 -> 26, the Pale Crawler 50 -> 42, Vail 120 -> 100): **all
green**. Of fdf47a13c's nine health numbers only the Chorister's 48 is held (samples.test). P22 (Down Number Nine's
waves as before): red, acts-2-3.test.

## The queue (18:12)

Load 56 to 190 since 17:20 (other worktrees' tsc, eslint, sims). At about 15 minutes a job of 4 runs a worker, the
arms are cut: A and B keep confirm[50..110); D and C confirm[50..74); E (Regular) and F (the newcomer, Hard)
confirm[50..66); G (`restLow` 240, a stronger line to try) confirm[50..66). Three workers.

## 3. The strongest line the sim has, at Hale (first read, 18:22)

- **The rollout player (`--bot c3`, the expert's leaf with rollouts of the fight, horizon 12) against the expert on
  the same Hale boards** (confirm, arm A's first 7 boards, `fp.ts`, the expert first): HP lost 24.9 -> 10.7, **-14.14
  [-23.93, -4.36]**, no death either way. A search five times as wide (beam 50, 600 nodes) on 8 boards: -3.62 [-12.91,
  +5.66]. measured; 7 boards, all running on every Hale and house board of A next.
- **Hale's own change, before and after, fight by fight** (22 confirm boards of A, the expert; before = Gavel 16 and
  Hold Him Under 8 x 2 by override): the change costs +2.32 HP [-0.71, +5.35] and 3 deaths against 2. The wave read
  +4.35 [+1.76, +6.93] on 26 dev boards of the priced reference. measured; on these boards the interval holds zero.
- c3 on all 8 of the first boards: HP lost 27.8 -> 14.6, **-13.12 [-21.83, -4.42]**; 7 of 8 boards end with more HP
  (one equal); no death either way. c3 takes 40 to 420 s a Hale fight at this load. Next: c3 on every Hale and house
  board of A (`probe-c3.sh`), and arm H: whole runs on confirm[50..74) with the expert everywhere but the boss fights,
  which c3 plays (`cm.ts BOSSBOT=c3`), paired with A.

## Housekeeping (18:27)

- Three copies of an earlier queue were left running by two failed stops (a `pgrep` that matched its own shell);
  together they had 9 jobs going at load 95. Stopped them by PID, stopped the six newest jobs (4 minutes in, their
  rows deleted), and requeued those six. `queue.py` now caps the check's jobs across every queue (it counts the running
  `cm.ts`), so the cap of 3 holds whichever queue starts a job.
- **What c3 sees at Hale, one board** (confirm 2000367, 62 HP in; `check/hand/2000367-sluice_gate_nine-{expert,c3}.txt`):
  the expert plays Everybody Freeze ("every enemy's intent to Hesitate") on turn 1, when every enemy already hesitates
  (rule 54), and takes Hale's turn 2 whole: Gavel 19, Shove 7, Dig 10, Rising 3, 39 HP. c3 holds Everybody Freeze for
  turn 2, kills a Diver with Sucker Punch and Needle Beer, and loses nothing through turn 7 (62 -> 62; the expert 62 ->
  23). The same shape as 2000409 by hand: the answer to Hale's turn 2 spent or scried away on turn 1.

## 1. Kept changes, fight by fight on confirm boards (arm A's boards, the expert, before by override; 18:56)

- **Act 3's hits a quarter more (26053ac6d), on Act 3's elites:** 46 boards (the Mirrors 19, Every Death 15, the Choir
  12): +4.78 HP [+2.67, +6.89] a fight (5.3 -> 10.1), deaths 0 -> 1. The wave read +1.78 [+0.50, +3.05] on 121 dev
  boards of the priced reference before its Hale change. Reproduces in direction, larger here.
- **The Mirrors on the final game cost 13.9 HP a fight on these boards (7.4 before the hits).** The report's question 8
  says "It costs a built deck 4 to 8 HP": that is the Act 3 step's reading, before the run step's hits. Arm A's whole
  runs so far: 16.8 HP (median 16), 6.9 turns, 18 fights.

## 1. Whole runs, first half (A 41 seeds, B 39; 18:50)

- A (the final game, the expert, Hard, confirm[50..91)): won 48.8% [34.3, 63.5]. Act 1 92.7%, Act 2 78.9% (Hale 8 of 38,
  21.1%), Act 3 66.7% (the house 6 of 26, 23.1%).
- B - A (the run step's hardening undone): **+20.5 points [+5.8, +35.2]** (39 pairs; A 19, B 27), reached Act 3 +10.3
  [+0.6, +19.9]; Hale kills 19.4% -> 8.3%, his fight -2.64 HP [-4.55, -0.72]; the house 24.0% -> 6.9%. The wave read
  -13.3 [-24.2, -2.4] for the hardening on dev 60. Reproduces, larger.
- **c3 on all 22 Hale boards of A** (19:08): HP lost 22.3 -> 14.5, **-7.77 [-12.43, -3.12]**; deaths 3 -> 1 (13.6% ->
  4.5%). c3 wins 2000409 at 8 HP (the board I won by hand at 23) and 2000423 at 29 HP (the expert's deck "could not hurt
  Hale": it can, with the right turn 2); both lose 2000493 (29 HP in). measured.
- `runlog-read.test.ts` alone at load 18: 12 of 12 pass in 62 s. `pnpm game`'s red at 17:48 was the load.

## 1. Arm A whole (the final game, the expert, Hard, confirm[50..110), 60 runs; 19:19)

- Won **50.0% [37.7, 62.3]** (report: confirm[0..50) 45.8% [32.6, 59.7]). `hard.beatable` holds; `hard.band`'s point
  sits on its proposed top, the interval to 62.
- Act 1 93.3% (boss kills 1 of 57), Act 2 80.4% (Hale 11 of 56, **19.6% [11.3, 31.8]**, met at 48.2 HP), Act 3 66.7%
  (the house 10 of 40, **25.0% [14.2, 40.2]**, met at 38.6). Acts 2 and 3 start at 67.2 and 65.9 HP.
- Fights: ordinary P90 9, 15, 20 HP by act; clean 32%, 35%, 40%; median turns 3, 4, 4; healthy-run deaths 0 of 716.
  Elites 10.9, 6.5, 9.6 HP mean. Hale 23.2 HP, the house 19.0 (median 15.5). No fight of 20 turns or more.
- Won runs' ordinary fights 3.54, 4.08, 4.70 HP and 3.21, 3.85, 3.71 turns by act.
- Down Number Nine 6.9 HP (median 5; the report's 8.7 to 10.5); Coyle's Furnace 0 of 56 deaths; **the Mirrors 11.8 HP
  (median 11), 6.6 turns, 1 death in 45** (the report's "4 to 8 HP"); the Reading Room 10.6 HP, 2 of 42; the Ball 6.6.
- Head Start held at the end in 3 of 40 runs.
- **B - A, the hardening undone, 60 pairs: +18.3 points [+6.5, +30.2]** (A 30, B 41); Hale kills 19.6% -> 10.7%, his
  fight -2.62 HP [-4.14, -1.11]; the house 25.0% -> 6.8%.
- `pnpm game --workers 3` again at 19:08 (load 18 rising to 88): 2 of 38 red, both timeouts: `runlog-read.test.ts`
  again, and the harness's screen `registry.test.ts` (a 10 s hook). Alone: 12 of 12 in 62 s (load 18) and 2 of 2 in 4
  s (load 66). Neither file is the wave's.

## 1. The house's changes, fight by fight (15 confirm house boards of A, the expert; 19:24)

(`fpair.py` first counted a won run's last fight as a death; fixed: a death is a fight lost.)
- **The glass's 4 Bleeding (fdf47a13c):** taken away, the house costs -21.40 HP [-27.76, -15.04] (23.7 -> 2.3), deaths
  4 -> 1 of 15. The wave read 3 Bleeding +15.1 [+10.9, +19.4] and 5 +31.5 on 14 dev boards. Reproduces.
- **Act 3's hits at the house (the Ushers and the Guests):** -2.27 [-5.02, +0.48], deaths 4 and 4. The house's threat
  is the glass.
- Act 3's elites with all 50 boards: +4.52 HP [+2.55, +6.49] for the hits (9.2 against 4.6).
- **Disproved: the expert's scry is the cause.** Keeping every Block card its scry would discard (`SCRY=block`) on the
  22 Hale boards: +0.36 HP [-0.99, +1.71], deaths 3 -> 2. The scry is one face of it at most; what c3 finds is the turn
  after next as a whole (what to hold for Hale's turn 2, whom to kill first), which a one-turn leaf cannot price.

## 3. The rollout player, more boards (19:58)

- **Hale, 31 boards of A** (the expert replayed on all 56; c3 on 31 so far): HP lost 23.0 -> 14.8, **-8.16 [-12.00,
  -4.32]**; deaths 5 -> 1 (16.1% -> 3.2%), **-12.9 points [-24.9, -0.9]**. measured.
- **The house, 11 boards:** -3.55 HP [-6.94, -0.15]; deaths 2 -> 1 (c3 wins 2000402 at 11 HP, the board I won by hand).
- **Arm H, whole runs with c3 at every boss (18 of 24 seeds):** won -5.6 points [-24.8, +13.7] (A 10, H 9); Hale kills
  3 -> 2 of 18, his fight -6.06 HP [-13.18, +1.07]; the house 2 of 12 -> 4 of 13, its fight -6.10 [-11.12, -1.08] but
  met 7 HP lower [-15.1, +1.1]. On 24 seeds a run-level effect of the size the boards imply (a few points) is inside the
  interval: the stronger line is measured at the fights, not resolved on whole runs.
- **Act 3's health a fifth more (fdf47a13c), its own fight-level read** (50 Act 3 elite boards, the board's enemies and
  later arrivals scaled back by type, `fp.ts HPREV=1`): +3.36 HP [+0.88, +5.84]. The row's missing interval, measured
  here on confirm boards: it holds.

## 1. The player's kept changes on whole runs (confirm[50..66), paired with A; 20:15)

- **Arm H complete (24 seeds, c3 at every boss):** won -4.2 [-18.5, +10.2] (A 14, H 13); Hale kills 3 -> 2, his fight
  -6.12 HP [-11.50, -0.75]; the house 4 of 18 -> 6 of 19, its fight -4.38 [-7.73, -1.02], met 4.2 HP lower. The fight
  gain is measured; on 24 seeds it does not reach the run's result.
- **C, the pricing undone (4db9f91c5's table weights back to 0), 16 seeds:** won **-31.2 [-54.7, -7.8]** (A 10, C 5),
  reached Act 3 -31.2 [-60.8, -1.7]; Hale met 12.9 HP lower [-22.8, -3.0] and kills 5 of 14 against 2 of 16; Head Start
  held at the end in 5 of 8 runs (A: 3 of 40). The wave read +18.0 [+6.7, +29.3] on dev before its hardening.
  Reproduces: the priced player is the stronger on the final game too.
- **D, the rest fix undone (`restLow` 0), 16 seeds:** won -18.8 [-38.5, +1.0], reached Act 3 -6.2 [-18.5, +6.0], HP at
  Hale -1.56 [-4.62, +1.50]. The wave read reached Act 3 +15.3 [+7.6, +23.0] on 85 dev seeds (before the pricing). On
  16 confirm seeds of the final game the direction holds and the interval holds zero: not reproduced at this size.

## 1. Regular and the newcomer (confirm[50..66), 16 seeds, paired with A; 20:34)

- **E, the expert on Regular:** won 68.8% [44.4, 85.8]; Regular - Hard on the same seeds **+6.2 points [-21.9, +34.4]**
  (A 10, E 11); Hale met at 63.5 HP (Hard 48.2), +12.75 [+6.82, +18.68]. The report: +25.0 [+5.5, +44.5] on dev 20.
  Not reproduced at 16 seeds (A won 10 of these 16 on Hard).
- **F, the newcomer on Hard:** won 1 of 16 (6.2% [1.1, 28.3]); cleared Act 1 in 9 of 16 (56% [33, 77]); Act 1 deaths
  spread (the Jungle's coffee 2, the Roofs 2, three others 1); Hale kills 4 of 5 it meets. The report: 0 of 20, Act 1
  cleared in 4 of 20, most Act 1 deaths at Big Sal's office. A blind first run on Hard loses: holds. The Act 1 shape
  differs (the rung is uncalibrated, the report says so).
- C (pricing undone) and D (rest undone) ended at 16 seeds each; G (`restLow` 240) dropped for time once c3 gave the
  stronger line.
- **The house, 30 boards** (the expert replayed on all 40 house boards, c3 on 30): -2.30 HP [-4.06, -0.54], deaths 8
  -> 6 (26.7% -> 20.0%). The house's threat holds against the rollout player; Hale's does not.

## 3. c3, more boards (21:21)

- The house, all 40 boards: -2.02 HP [-3.77, -0.28], deaths 10 -> 9 (25.0% -> 22.5%).
- Hale, 37 of 56 boards: -7.14 HP [-10.45, -3.82], deaths 8 -> 4 (21.6% -> 10.8%), -10.8 points [-21.0, -0.7]. The
  last 19 boards running.

## 6. `pnpm game:soak --workers 5` (from 20:30; load 16 to 65)

- Waited on the machine's worker lock (other worktrees' beast sims, a lab, another trace gate) for its slots.
- ok: machine tests, stage tests, lanes-run tests, harness dry run.
- FAIL slow tests (2,631 s): 1 of 88 failed. FAIL trace gate (3,002 s): both tests failed. Details at the end.
- **Hale, all 56 boards of A (21:52):** c3 against the expert: HP lost 21.0 -> 14.9, **-6.05 [-8.51, -3.60]**; deaths
  11 -> 7 (19.6% -> 12.5%), -7.1 points [-15.6, +1.3]. The first 31 boards read -12.9 [-24.9, -0.9]; the whole set
  keeps the HP and loses the deaths' interval. measured.
- **The slow tests' one red is the wave's.** `fight-log-runs.soak.test.ts` "counts the turns by the Drunk they read,
  the cards with dead symbols and the misses the screen shows" timed out in the soak, again when the soak ran it alone
  (266 s), and again alone in the plant copy at load 11 (65.3 s against its 60 s). Side by side at load 11, the copy at
  HEAD and a copy with the 42 files the wave changed under `yard/packages` put back to 158c3b960: HEAD 64.5 s, red; the
  base passes (the file's tests 35 s of 131 s against 64 s of 228 s). The wave roughly doubled it (its runs are longer:
  the report's own trace notes say the priced expert wins more and plays longer runs). measured.
- **The soak's end (22:25):** 2 of 8 steps red in 6,919 s. The trace gate's rerun alone (2,391 s): the behaviour digest
  passed, `trace.soak.test.ts` timed out at 600 s again: red before the wave and after it.
- The report: `her-mark-5-check.md`.
