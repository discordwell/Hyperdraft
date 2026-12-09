# One tuning: notes (measure, then design the dial)

Stage: measure and design only; no game code changes. Deliverable: yard/notes/one-tuning-design.md.

## Progress

- 2026-12-08: started. Read worker.md, BRIEF 5.9-5.11, 5.19, variants (loose, extra-loose).
- 12:00 lab scripts in notes/one-tuning-lab/: cards.ts (both tunings' faces), read-runs.ts (replays run logs: each
  fight's damage, hits, Grit, Block and HP taken by turn, Grit by source, deck and relics at act ends, picks),
  owner_fights.py (prints one run). The owner's run (r-5dd89281, Hard, extra loose, won 53/70) replays on this tree
  (content 585e444188bcfbd9 matches), so it is read here, not on a scratch build.
- Owner's run, measured (read-runs): Grit came from Dead to Rights+ (2 a scry) in every fight from day 8 of Act 1 on;
  Method+ (3 a Hunch) from Act 2; Dutch Courage+ (doubling) in 5 Act 3 fights (8->16->32 at the Civic Ball, 31->62 at
  the last boss); Mean Drunk+ late. Grit peaks: Act 1 boss 14, Act 2 boss 28, Act 3 boss 79. Biggest turns 199 / 385 /
  315. Fights over in 2 turns: 9 of 26, two of them elites (Benny's Envelope 40 then 269; Pour Night 63 then 165).
  Where he was hurt: the School on Cable Street (elite, day 6, 14 turns, -33, no Grit yet, Block 0-10 a turn), the
  Deacon's Furnace (-14), Sluice Gate (-20, 19 on turn 4), the Civic Ball (-15 in one turn 1), the Reading Room (-19,
  25 in one turn), Every Death in Harrow (-18), the Athenaeum Choir (21 -> 5). Took every elite (3 an act).
- Background: sim:runlog --bot expert on the owner's run (compare.jsonl), started 12:05; expert x extra loose x Hard
  x 300 dev runs with run logs (3 workers), started 12:06 (waiting on the worker lock, 8 of 8 held by other runs).
- 12:40 the owner's choices against the expert's run policy on the same states (owner-picks.ts; no rollouts):
  agreement between fights 24 of 97. The policy would have skipped Dead to Rights at 1.6 (it scores -41, under a
  skip's 0), would have avoided every optional elite (Big Sal -105, the School -129, the Deacon's Furnace -143),
  prefers the Fence to Study on most days (194-318 against 188-192), and takes every power but Dead to Rights
  (The Long Con 348-397, Bad Temper 388, Airtight Case 218-225). So the expert does not find the owner's line:
  Dead to Rights x scry draws, Method, Dutch Courage, every elite.
- The machine: the worker lock is full (8 of 8; 4 other runs' frame scans and census runs); my jobs get 1-2 slots.
  An expert run takes 40-60 s of a thread under this load (23 s idle). Sizes cut to 100-150 runs a line.
- lab-runs.ts (own run loop, own worker pool on the lock, partial output per job): the elites' five reward forms
  (two, one, rarer = the take alone, wider = five shown from both screens ranked by the run policy, upgrade = own
  reward plus one Study-chosen upgrade), any dial of games.ts, any skill plus forced flags (--extra).
- greedy (G1), extra loose, Hard, dev[0..100): won 10.0% [5.5, 17.4]; Dead to Rights held at the end 0 of 100 (the
  run policy never takes it); every elite in Act 1 2 of 58.
- 12:41 started: the expert (dev[0..150)) and the owner's line (expert + prefer Dead to Rights, Long Way Round, Method,
  Dutch Courage; dev[0..100)), both extra loose Hard.
- 12:27 the owner's line, first try: --prefer on the nine elite leads makes the player follow an elite on day 3 with
  the starter deck and die (5 of 8 first runs lost in Act 1). Replaced by a route in the loop (--route every): every
  elite, the first from Act 1's day 6 (his was day 6), at half HP or more; the four cards still preferred.
- Lab modules: games.ts (a dial = extra loose's paths with some dropped or set, applied as a variant file is;
  elite content "one"; the Grit study's lab relics lab_grit_t1/t3/t6, 3 Grit at the start of turn 1/3/6, lab only),
  games-export.ts (named exports for the lab's workers), lab-cards.ts (each card added to real decks at the point it
  is offered: shells = the expert's decks as act N's first elite starts, nearest the median size, one a build;
  fights = act N's three elites and boss at 55 HP; HP left, damage a turn, HP kept a turn, paired; resumable cache).
  Lab fight cost measured: 0.7 s a fight on one thread with T2 (48 fights, 33 s).
- The owner's Grit share of his damage (read-runs, an upper bound: the turn's highest Grit times its hits): Act 1
  about 20% (49% at the boss), Act 2 about 50%, Act 3 about 50-67% (the last boss past 100%: Grit 79, overkill).
- 12:40 first readings (partial, n 9 each; whole three-act runs, extra loose, Hard): the expert won 4 of 9; the
  owner's line (his four cards preferred, every elite from day 6) 1 of 9, its Act 1 elites cost 17.9 HP each against
  the expert's 6.8, and it reached the Act 1 boss with 20 HP (median 10): no sim line rests (teeth-check's finding).
  So the harness's players are far below the owner on this mode, whole runs being much harder for them than Act 1
  (tune-extra-loose's 96% was Act 1 alone). The expert stacks powers: 3 to 8 copies of the five by Act 3's end
  (3 Bad Tempers and 2 Long Cons; 3 Long Cons and 2 Airtight Cases), its Grit at the Act 3 boss median 167.
- Bug in my loop (fixed 12:39): a lost fight ends the run with no encounterEnded, so the death fight was not kept.
  The jobs started before 12:39 (expert, owner's line, rarer) lack each run's death fight; deaths by act are right.
- Fixed in the loop: "wider" ranks the five with the line's preferred cards (the owner's line's prefers), else the
  owner's line could never take Dead to Rights from the wider screen.
- 12:42 started: forms rarer and wider on the owner's line (dev[0..60)); the card lab, Act 2, every reward card's base
  face (3 shells from the expert's first 9 runs, 3 shuffles); the Grit lab (3 Grit on turn 1, 3 or 6, and Brass
  Knuckles, acts 1 to 3).
- 12:45-13:03 the Grit lab (3 Grit gained on turn 1, 3 or 6 by a lab relic; Brass Knuckles' 2 at the start; shells
  of the expert's decks at the act's first elite; that act's elites and boss at 55 HP; 36 fights an arm, T2 pilot):
  Act 1: t1 +4.0 HP [0.7, 7.3], +3.6 damage a turn; t3 +4.1, +3.1; t6 +2.6, +0.7; Brass Knuckles +3.8. Act 2: t1 +3.5
  [-0.4, 7.4], +4.2 a turn; t3 +1.7, +2.7; t6 +0.6, +0.1; Brass Knuckles +2.9. A point of Grit on turn 1 is worth
  about 1.2 HP a fight and 1.2-1.4 damage a turn; by turn 6 nearly nothing (the fights are over).
- Grit read off whole runs (grit.py, the expert's first 21 runs): a point gained by turn 1 meets 3.6 / 13.5 / 19.1
  hits in Act 1's ordinary / elite / boss fights, 7.9 / 15.2 / 17.6 in Act 2, 11.4 / 23.7 / 86 in Act 3. Grit's share of
  the damage (upper bound): Act 1 6-22%, Act 2 19-29%, Act 3 46-80%. The owner's line: Act 2 39-62%, Act 3 56-100%.
  Act 3's damage is mostly Grit for every line.
- The expert's growth by act (first 21 runs): every run holds a power by Act 2; by Act 3, 3 to 8 copies of the five.
- 13:05 card sweep, Act 2, greedy pilot (fast; T2 confirms the outliers later), 3 shells (2 bruisers, a grifter: the
  expert's decks at Act 2's first elite, 28 cards), 48 fights an arm, every reward card, both faces: medians HP left
  common -1.2, uncommon -1.1, rare -2.5 (a card added to a 28-card deck mostly dilutes it). Outliers: Dutch Courage
  +5.7 [0.9, 10.5] HP, +3.2 a turn (rare, robust z +14 on HP, +3.6 on damage); Dutch Courage+ +9.0 [4.5, 13.5], +4.9 a
  turn (z +4.8, +6.1); Everybody Freeze +3.5 (z +10, the rares' spread is narrow); Jimmy +4.1 (common, z +3.4); Theory
  +3.8 (z +3.7); Airtight Case+ +4.1 a turn (z +4.1); The Long Con+ +4.4 HP, +2.7 a turn. Dead to Rights -4.1 and Long
  Way Round -3.9 in these decks (build-arounds: a median deck does not scry enough).
- 13:15 started: Dutch Courage's three dials in the lab (gain back to 1; cost 1 on both faces; both), acts 2, 3, 1.
- 13:20-13:35 readings:
  - The expert, extra loose, Hard, whole runs (dev[0..21) and dev[150..162), n 33): won 54.5% [38.0, 70.2]; deaths in
    Act 3 11, Act 2 4. Act 3's elites take 16.8 turns and its boss 34 (arrivals; enemy HP met 3,700 at the boss), for
    5-6 HP. Every run holds a power by its end (Bad Temper 28 of 33, The Long Con 30, Airtight Case 23, On the
    Payroll 15, Dead to Rights 0). Biggest turn at the bosses: median 79 / 110 / 183, P90 121 / 161 / 261, max 385.
    Grit at Act 3's boss median 66 (P90 173). Every elite in an act: Act 1 0 of 33, Act 2 6 of 29, Act 3 14 of 18.
    Deck at the end 42 cards. A run takes 138 s of a thread (Act 3's long fights).
  - mid (T2 at fallible 10), extra loose, Hard, n 39: won 10.3% [4.1, 23.6]. greedy 10.0% (n 100).
  - The expert's Study: by Act 1's day 10 every run has upgraded the same five starters (Case File, both Ducks,
    Gumshoe, Rough Up): the run policy's highest upgrade scores (1080) are the starters' doubled faces.
  - Card sweep, Act 1 (greedy pilot, the expert's decks at the first elite, 18 cards): Dutch Courage again the top
    outlier (+17.6 HP, +4.6 a turn, z +3.7 / +11.0 among rares; Dutch Courage+ +19.5, +6.9, z +3.3 / +12.7). Jimmy
    (common) +12.1 HP, +2.6 a turn (z +3.0 / +3.8), Jimmy+ z +2.1 / +4.3; with Act 2's z +3.4 / +2.9, a common over its
    spread in both acts. The powers (uncommon on extra loose) sit at z +1.6 to +2.3 on HP and +2.6 to +4.5 on damage
    among the uncommons. The Fix Is In (rare, unchanged from loose) z +3.0 / +5.9 in Act 1, not in Act 2's top.
  - The lab's T2 pilot is too slow on built decks under this load (the owner's Act 3 deck: about 30 s a fight); the
    dial study on whole decks runs on the greedy pilot (dials-g1: the owner's two act-end decks and four expert decks,
    8 shuffles, every candidate dial), T2 to confirm the chosen dial on fewer fights.
- 13:36 started: the expert on Regular (dev[0..60)).
- 13:40-14:00 readings:
  - Dutch Courage's dials (greedy lab, the expert's decks): Act 2 extra loose +5.7 / +9.0 (base / upgraded HP left),
    gain back to 1: +2.6 / +4.5, cost 1: -0.5 / +4.9, both: -1.8 / -0.7 (rares' median -2.5); Act 3 gain 1: +2.1 /
    +4.1, cost 1: +0.8 / +1.9. Only both together bring both faces into the rares' spread.
  - The starters' upgrades on extra loose, worth of one (T2, Act 1 shells; an upgraded copy taken back): Case File+
    10.3 HP a fight [5.5, 15.1], Rough Up+ 4.7, Gumshoe+ 4.2, Duck+ 1.1; a copy upgraded: Jab+ 4.0 [1.3, 6.7], Sweet
    Talk+ 1.2, Snoop+ 0.4. (Under the plain step: running.)
  - The powers' second copies (T2, Act 2 shells): Bad Temper -0.6 one, -1.7 two; The Long Con -1.8 and -1.8; Dead
    to Rights -0.5 and -2.3; Airtight Case -2.6 and -5.0 HP (+2.2 and +3.8 a turn); On the Payroll -0.5 and +1.3. No
    second copy adds HP in these fights. Act 3 not measured (T2 too slow on Act 3 fights under this load).
  - Dials on whole decks (greedy, 8 shuffles of the act's elites and boss): the owner's deck leaving Act 1 (the
    first reading lacked the boss's card, re-run as dials-g2): the starters' plain step -3.5 HP [-6.1, -0.8], -5.4 a
    turn; Dead to Rights 1 a scry -3.5, -4.8 a turn, his biggest turn -15 of 87; Dead to Rights costing 2 -1.9,
    -3.3. The expert's deck at Act 2 (holds Dutch Courage): plain step -1.6, Dutch gain 1 -0.6, Dutch both -1.8 (its
    biggest turn -8.8 of 62); plain + Dutch both + Jimmy 3: -4.2 HP, -2.1 a turn, biggest -11.
  - The elites' forms, replayed on the expert's 51 elites (dev[150..161), each pick valued by the Act 2 greedy sweep):
    HP a fight per elite: two +1.3, the take alone +1.5, five shown +0.4 to +1.3 (the rare shown: the take's lower or
    higher scored; mean about +0.85), own reward and an upgrade +0.5, own reward alone -0.2. Powers taken a run: two
    3.36, take alone 3.18, five shown 3.0 to 3.36, own alone 0.18. The value of an elite's cards is in its take; its own
    reward's pick adds about nothing on average (a card added to a 28-card deck mostly dilutes it).
- 14:00 chosen to validate: v3 = the starters' plain step + Dutch Courage costing 1 with its gain back to 1 + Jimmy
  back to 3 (4), with the elites' five-shown form. Started: v3 / wider / expert / Hard on dev[0..60), paired with the
  baseline. Stopped to free slots: the power copies on Act 3, the second expert baseline (11 runs kept), dials-g1's
  last expert decks.
- 14:05 the first v3 runs (the shipped expert, Hard, dev[0..8)): 0 of 8 won, 3 dead in Act 1 (baseline on the same
  seeds: 3 won, none dead in Act 1). Read: under the plain step the run policy stops upgrading Case File and Rough Up
  (its fitted weights read loose's faces as small: it Studies Shot of Rye, Haymaker, Index Cards instead), though the
  lab measures Case File+ (cost 0, draw 2) as the best upgrade in Act 1 under either step (11.5 HP a fight). So
  the shipped expert's drop is its Study misjudging the plain faces, not the game's power (BRIEF 5.11: "none found
  what an upgrade is worth"). Restarted v3 with --upgrade-first case_file and rough_up (what every baseline run
  upgraded by day 10), so the pair differs in the faces only. The 8 runs are kept (v3-...-policy).
- 14:10-14:27 the starters' step, measured on the expert's own Act 1 decks (T2, 16 fights a deck, the same cards and
  upgrades, only the faces changed): loose's plain step -4.8, -3.1, -3.6, -20.9 HP a fight (mean -8.1; the slow
  fixer deck loses 12% of its fights); a middle step (Jab+ 10, Duck+ 9, Rough Up+ 13 / 2, Snoop+ 5 / 1, Sweet Talk+ 3,
  Case File+ 0 / 2, Gumshoe+ 7 / 6) -3.3, -2.5, -2.3, -13.0 (mean -5.3). The greedy line under v3 (plain step + Dutch +
  Jimmy + five shown, Study as the baseline's): 4.0% against 10.0% (-6.0 [-11.4, -0.6]), Act 1 deaths 72 against 42.
  So loose's plain step takes far more than "slightly" from Act 1, where the expert's decks are mostly starters.
- Reading the owner's words again: "making the starting card upgrades double their effects". Doubled or more on extra
  loose: Jab 6 to 12, Duck 5 to 10, Gumshoe's damage 4 to 8, Snoop's draw 1 to 2, Sweet Talk 2 to 5, Rough Up's Exposed
  1 to 3. Not doubled: Rough Up's 14 (from 9), Gumshoe's Block 7, Snoop's Scry 5, Case File+ (cost 0, draw 3 from 2).
  The least move that stops the doubling: "nodouble" (Jab+ 11, Duck+ 9, Gumshoe+ 7 / 7, Snoop+ Scry 5 draw 1, Sweet
  Talk+ 3, Rough Up+ 14 and 2 Exposed, Case File+ as extra loose). v5 = nodouble + Dutch both + Jimmy 3, with five shown.
- 14:27 started: v5 / wider / expert on Hard (dev[0..60)) and Regular (dev[0..60)); nodouble on the Act 1 decks.
  Stopped: v3 with upgrade-first (8 Hard, 9 Regular runs kept), dials-g2 (its Act 3 owner deck not reached).
- 14:48 nodouble on the expert's four Act 1 decks (T2, 16 fights a deck): -2.0 [-5.4, 1.4], +2.2, -1.4, -6.6 [-14.0,
  0.7] HP a fight (mean -2.0; the plain step's mean -8.1, the middle step's -5.3). The least move that stops the
  doubling costs Act 1 about 2 HP a fight: slight. Chosen as item 1.
- 14:47 stopped the two baselines: the Hard one sat on one run for 75 minutes (an Act 3 boss of 30+ turns, inferred),
  holding a slot; 33 Hard baseline runs kept (dev[0..22) and dev[150..161)), 9 Regular.
- 14:50 Act 3 card sweep (greedy, 45 cards: the first twenty by name and every candidate; shells 38-39 cards): Dutch
  Courage +3.1 / +3.8 (top rare on HP), Jimmy inside the spread (-0.5 / +0.1), Airtight Case damage z +6.7 but HP z
  -3.2, The Long Con damage z +4.3, Dead to Rights -1.1. Dutch Courage both: -0.1 / +0.7 (gain 1 +2.1 / +4.1; cost 1
  +0.8 / +1.9).
- Elite forms replay with each act's own sweep: two +2.6 HP a fight (Act 1 +10.3, Act 2 +1.4, Act 3 -1.4), take alone
  +2.8, five shown +1.8 to +2.7 (about +2.25), own + upgrade +0.6, own alone -0.2. Chosen: five shown.
- 14:55 v5 (nodouble + Dutch both + Jimmy 3, five shown), the expert, Hard, first 16 seeds: 6 won (37.5% [18.5,
  61.4]); paired with the baseline on the same 16 seeds -6.2 [-34.4, +21.9]. Act 1 boss: 3 deaths (baseline 0 of 33),
  8.4 turns and 16.9 HP (baseline 7.1, 11.9). Biggest turn at the bosses (median) 51 / 82 / 144 against 79 / 110 /
  183. Its Study is the baseline's (Case File, both Ducks, Gumshoe, Rough Up) on every seed.
- The design doc is written through section 4.1; 4.2 and 4.4 wait on the v5 runs.
- 15:05 greedy under v5, Hard, dev[0..100): 9.0% [4.8, 16.2] against extra loose's 10.0% (-1.0 [-6.9, +4.9]); Act 1
  boss HP +1.5 (v3's plain step had cost it 6.0 points and 30 more Act 1 deaths). The owner's decks under v5 (greedy,
  32 fights each): leaving Act 1 -2.3 HP a fight [-4.7, 0.1], biggest turn 74 against 81; leaving Act 2 -6.0
  [-11.8, -0.1], biggest turn 127 against 143, still 94% of fights won. Started: mid under v5 (Hard, dev[0..60)).
- 15:50 final readings: v5, the expert, Hard, n 38: 52.6% [37.3, 67.5] (paired with extra loose on 22 seeds -4.5
  [-24.8, +15.8]); Act 1 deaths 4 of 38 (3 at the boss); boss biggest turn P90 166 (198), largest 319 (385); decks 36
  (42). Regular n 20: 65.0% [43.3, 81.9]; Regular − Hard on 20 seeds +20.0 [+2.0, +38.0]. mid 13.3% [6.9, 24.2] (n
  60; paired -3.3 [-11.4, +4.7]). The owner's first play of each turn against the expert's (owner-turns.ts, 89
  turns): the same card 34 times; he opens with the engine, it with an attack or a guard. sim:runlog's full compare
  stopped after 80 minutes unfinished.
- The design (one-tuning-design.md) is complete. Jobs still running at the end were stopped.

## Build (the one tuning, as designed)

Stage: build the design. Branch yard-tune; the trunk (8e0fca85) merged first, clean (fde1d0b5).

Plan, each unit ending in a check:
1. Before any change: record saves of both old tunings (a fight, the board, an elite's reward with the take still
   queued) as test fixtures, with their content hashes (loose and extra loose at this tree; main's content-noir is
   the same, so the site's saves carry these hashes too).
2. Fold extra loose into content-noir as written. Check: the content's hash equals extra loose's old hash
   (585e444188bcfbd9), since a tuning replaces values in place and the hash is the content's JSON.
3. The dial's numbers (items 1 to 3), each with a test that fails on the old number.
4. Item 4, the rule change: an elite's take and its own reward become one screen of five.
5. The choice of tuning leaves the game: noir has no named tunings; the new-run screen and the fight bar's "+" follow.
6. A save of either old tuning continues on the one tuning (the game lists the retired tunings' hashes).
7. The take's tooltip and the Retainer; the wiki; rule 100's text.
8. Re-record the trace, digests, frames; 100 dev seeds for the expert on Hard and Regular; the loops.

Progress:
- 4c2ec2a3: six saves of the old tunings recorded (packages/client/test/shared/old-saves/, loose 6e7f6337d7459390 and
  extra loose 585e444188bcfbd9; each a fight, the board, an elite's reward with its take queued). Generator kept as
  notes/one-tuning-lab/old-saves.gen.ts.
- a1706d11: extra loose folded into content-noir as written (153 paths; fold-diff.ts: 0 paths differ and the content
  hash is the tuning's own, 585e444188bcfbd9). noir names no tunings; variants/ deleted; core gains Game.retired and
  continueRetired (a save of a retired tuning's hash continues on the content as it is).
- f544ac3d: the dial (items 1 to 3, exactly the lab's v5: fold-diff lists only those 12 paths) and item 4 in core:
  closeCase joins an elite's own card reward to its take (RewardRoll.joins; slots: the take's power and rare, then
  offerSize at elite odds; soured, the take alone as before). Lead pays carry each take's slots with the run's relics,
  so the board's tooltip says the run's count (the Retainer fault). Offer-size relics say the change ("1 fewer card").
- Lint 1 (a one-symbol deck closes every case) failed for the three Act 1 elites: extra loose's elites (72 / 70 / 90)
  were never linted (the tunings test ran lints 3, 12, 13, 22 only). Enemies stay (the owner), so lint 1 plays an elite
  from 999 HP as it already plays a boss (teeth's reasoning: the lint asks whether the symbols close the case).
- 08ab8f40, 5b4a4638: content-noir's number tests (about 230) moved to the one tuning; retext.ts rewrites the bible's
  and the tests' text rows whose only change is numbers, the rest by hand, each behaviour value worked out from the
  rules first (they all matched the engine). content-noir fast tests green.
- 357f7935: the tuning mechanism's tests in protocol, players and sim moved to a test game (noir's content with a test
  tuning); the elite take test plays the one choice of five on all nine elites (soak) and a soured elite. Real defect:
  runLogFromSave threw "the game has no named tunings" out of loadLogs on a save naming extra loose; it now refuses the
  save with its reason (regression test in runlog-human.test.ts). The hand run re-recorded (record-hand-run.ts, seed 1;
  its Rough Up+ check read 11). The frames test's seed moved (the 30th dev seed's greedy run now reaches Act 3 and stalls
  in Ashworth's Mirrors to the builder's fight cap: probe-frames.ts). The newcomer's fit reads -1.306 / -1.478 on the new
  faces (was over -1.3 / -1.41), thresholds moved with a comment.
- caf7763f, f31d44b7: the wiki: 11 worked examples re-derived (the boss's second shuffle gains Knuckle Up, which no
  longer Exhausts; the elite's last wave adds Brass Knuckles so three Double Crosses still drop a 72-HP Sal), the case
  page states an elite's one choice of five (it had left extra loose's power take out entirely), rules 100's bible and
  player texts. The manual sits at 11,999 words of its 12,000 (rule 96 left as written, rule 100 says the elite's 5).
- Started: the expert on Hard, dev[0..100), 3 workers, out/build/expert-hard-dev100.*.
- 2e732057: the client: readSave moves a save carrying a retired tuning's hash onto the content as it is (core
  continueRetired), its record not carried on (the session rebuilds one from the journal when the journal replays to
  the saved state on the one tuning). old-saves.test.ts plays all six recorded saves on: each loads, keeps its seed,
  day, deck and screen, plays six actions, and its next save carries the one tuning's hash and names no tuning; an
  elite's reward saved with its take queued keeps that elite's two screens. NEW RUN shows no variant (noir lists none)
  and the run bar no mark; variants.test.ts holds the mechanism on a test game; the play page is one link to the game;
  gfx/input/variants.spec.ts now checks NEW RUN offers Regular and Hard alone at both sizes, by mouse and touch, and a
  save of the old extra loose continues in the browser.
- 456dc76a: a 5-card reward at OFFER_K's scale was 1317 px of row at 1440 and 1112 at 1024 (wider than the screen):
  the offers now fit their row (rewardFaceScale, as the Fence fits its six); three are drawn as before.
- f8239cd8: dial.test.ts holds the four items, each against extra loose's number.
- Background: the expert Hard dev[0..100) (sim:runs) and pnpm game:frames wait on the worker lock (8 of 8 held by
  other runs since 16:54).
- The wiki, built (`pnpm wiki:build`: 360 pages, every check ok): Jab+ "Deal 11 damage", Duck+ "Gain 9 Block", Dutch
  Courage cost 1 "Gain 1 Grit, plus 1 for each Drunk you have. Double your Grit.", Jimmy "Deal 3 damage twice ...",
  Bad Temper uncommon "gain 3 Grit", Big Sal 72, the Retainer "Card rewards offer 1 fewer card.", Big Sal's Back
  Office "its take, 1 of 5 cards (a power, a rare and 3 at elite odds), or skip", rule 100 the same in the rules and
  the manual; no page holds "loose", "extra-loose" or "variant=".
- pnpm game --workers 3: ok in 611.8 s (fast tests 3,507 passed; the time is the worker lock, 8 of 8 held by four
  runs). Text digest's sample re-recorded (`node packages/sim/bin/text-digest.ts --sample --out
  packages/sim/test/text/digest.txt`): 4 lines moved.
- The trunk moved again (X5 shell, harness screen checks, loops): merged clean at 50a4cb62, `pnpm install`.
- pnpm game:frames (3,266 s under the lock): loops/frames.jsonl recorded on the one tuning. First pnpm gfx: client unit
  tests 2 failed (the elite reference fight now leaves its Pickpocket at 1 HP bleeding out, so the ducking chip drew
  nothing: its fifth turn marks the Peacoat instead; the stage replay test's 1200 ms was 1.44 px short of a slide in
  run/careless/hard/1056080/94, at rest by 1600), drawn 4 failed (the rarity sheet's rare Habit was Bad Temper, now
  uncommon: Back Alley Rules), frames 24 failed. Of the frames: run/expert/regular/1056003/92 @1440 is an elite's
  five-card reward whose fifth offer and SKIP stood past the window (my first fit left out each offer button's 16 px):
  fixed. The rest are the stage's in states the new frames reach (Acts 2 and 3): chips over faces (the bouncer, the
  pale crawler, the chairman, Hale under the band, the usher), a by-then mark 13.8-16.8 px tall and Exposed 9.2 px at
  1024, "IN PLAY" contrast 1.00, 33 words at rest on a ten-card hand, the room's chips over an enemy's. None is on the
  new-run screen or the run bar; they are the graphics side's, listed for it.
- Second pnpm gfx: client unit tests and drawn ok; frames 22 failed, all the stage's in the new frames' states (listed
  above; the elite reward's overflow and the reference elite's are gone). pnpm gfx:input: 203 of 210 passed, the
  variants spec's five (NEW RUN offers Regular and Hard alone at 1440x900 and 1024x768 by mouse and touch, no run bar
  mark; the old extra loose save continues) among them. Fixed: scry.spec read Eyes Open's window of 3; the marked-Goon
  scenario's Cheap Shot (9 on an Exposed Goon, 4 Bleeding on 4 HP) bled him out before his Grab, so verify-b found no
  by-then mark (Mark marks him now). Left for the graphics side, each deterministic on a rerun alone: notes.spec's
  three-enemy fight at 1024 (a note over the screen's things in the first turn-start frame with three enemies),
  paintings.spec's pickpocket recover (no hit painting seen on the frame aimedAt now finds), peek.spec's Study scroll
  (10 px where 2 is allowed, on the first office frame with Study).
- Started: the expert on Regular, dev[0..100), 3 workers (out/build/expert-regular-dev100.*).
- The trace re-recorded at 50a4cb62's content (`node packages/sim/bin/trace.ts --write --workers 3`: 101 items, every
  line moved, 4,216 s under the lock). The story and players runs re-record it too; whoever merges last records it again.

### Where the build stands (21:50)

Built: the one tuning (extra loose folded in, the dial's four items, no tuning choice), a save of either old tuning
continuing on it, the wiki's numbers, the take's tooltip with the run's count, the records re-recorded (trace, text
digest's sample, frames; no behaviour digest is kept), pnpm game green, NEW RUN and the run bar green in gfx and
gfx:input at 1440x900 and 1024x768.

Not finished: the expert's 100 dev seeds in the content. Hard stood at 10 of 12 tasks and Regular at 5 of 12 when this
stage stopped (each had sat on its last tasks 40 to 120 minutes at full CPU: long Act 3 fights, as the design stage saw).
They keep running; their JSON lands in out/build/expert-{hard,regular}-dev100.json, read with
`python3 notes/one-tuning-lab/build-runs.py out/build/expert-hard-dev100.json out/build/expert-regular-dev100.json`.
The confirm seeds were not played. Duck+ stays at 9 until the Hard file says whether Act 1 deaths stay over 5%.

Open:
- The site's front door (frontend/src/roguelike/visit.ts) offers "continue" only for a save whose hash is the build's,
  so it does not offer an old-tuning save, though the game continues one when it is opened.
- The graphics side's, from the new frames: chips over faces in Acts 2 and 3 (the bouncer, the pale crawler, the
  chairman, Hale under the band, the usher, a goon under the room's chips), a by-then mark and Exposed too small at
  1024, "IN PLAY" at contrast 1.00, 33 words at rest on a ten-card hand; gfx:input's notes over a three-enemy fight at
  1024, the pickpocket's recover painting, Study's scroll (10 px).
- The run policy is still the one fitted on loose; lint 1 plays elites from 999 HP; the manual stands at 11,999 words of
  12,000.
