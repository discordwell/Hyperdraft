# T5 probes, round 1: player-model-a

Seat: a model player with the engine's tools, playing to win. Game `delve` (The Buried Sun), the gameplay lane's
pack at `5af2e8b98`, the hard setting, through `pnpm play:session`. Tools used beyond the text game: the pack's
source, and a scratch probe that replays my own logs on the real engine (`core.step`) to score each of my rows
against every other order of the same cards (`players/record.ts ordersOf`).

## What was played

| Run | Seed (dev pool) | Folder | Result | Lines |
|---|---|---|---|---|
| 1 | 1000003 (index 0) | `run/results/T5/r1/p1/player-model-a/run-1000003/` | Lost in Act 3, day 3, fight 17 (The Heat-Hungry), turn 2. Acts 1 and 2 cleared. | 113 |
| 2 | 1000010 (index 1) | `run/results/T5/r1/p1/player-model-a/run-1000010/` | Lost in Act 2, day 6, the boss (Maren), turn 5. Act 1 cleared. | 89 |

Each folder holds the session's `log.jsonl` (every line replays with `pnpm play:session replay`), `rejects.jsonl`
and `runlog.jsonl`. Line numbers below are the log's `[N]`.

- **Run 1, the mason line.** Raise the Fold at L3, Pail, Prop, Struck Lode at L19, a second Fold at L30 (the Tor's
  reward), Light the Room at L76 and L108. 14 fights won, 0 health lost in 6 of them. It died to reach hits that
  pass walls: a first hand with no wall in the Kept Rooms (L95, 64 to 26 health) and two Heat-Hungry Reaches of 20
  (L112 to L113) with one Brace in the deck's hand.
- **Run 2, the lode and light line.** No Fold (passed at L22 on purpose, to play another spike). Struck Lode at L12,
  Burst the Vein, Light the Room at L43, two Muffles. 11 fights won, the elite of each act fought. It died to
  Maren's Spear (17x2, reach) at 28 health with no Brace drawn (L89).

## The job's numbers (read before play)

From `run/jobs/T5/r1/p0/*.json` (20 dev seeds an arm, 40 for fell-light).

| Fork | As decided | Other arms | Direction holds in |
|---|---|---|---|
| fell-turn | (a) 13.6%, (b) 38.0%, free 2.54 | five blocks 14.7% / 37.5% / 3.75; first-hand one 13.4% / 40.7%; none 13.4% / 41.5%; flat wall leaves 16.3% / 24.6% / 3.44; open 14.6% / 38.9% | no arm: (a) is under 44.8% and (b) over 8% in every arm |
| fell-light | light costs 4.19 more than never laid, 4.46 more than a Brace; laid in 43.2% | lamp-free: 1.19 and 0.92 less, laid 64.7%; lit-takes-a-tier: 0.39 and 0.69 more, laid 23.3% | lamp-free only |
| spike-bill | bills: Temper 13.85, Fold -2.85, Light the Room -3.25, Lode 6.40; acts cleared less Pick 0, 1, 1, 0.65 | ring-and-a-half: 26.9, -1.4, -3.25, 10.7; spike-two-blocks: 2.15, -2.75, -3.1, 1.35 (and fewer acts cleared) | no arm: Fold and Light the Room bill below zero in all three |
| walls | wall stands 37.0%; mason turns 7.61 | guard-first: 47.0%; 7.66; walls built by deck identical | guard-first (more standing, mason no longer) |
| won-fight | 9.2% of digs on the winning turn; 0.36 health to arrivals an ore | (arm waits on T4-won-fight) | one arm |
| seam-pay | part 28.0%, whole 25.8%, none 46.3% | pays-whole: 21.6%, 26.5%, 51.9% | as decided is nearer the middle |
| course-length | Salt budget 1.7%, order 14.6%, 7 cards, beam 86.7%; Hall 2.4%, 29.2%, 8.0, 63.5% | four-four-five: Salt 2.0%, 9.7%, 6, 95.1%; Hall 3.2%, 24.1%, 7, 77.4% | neither: as decided wins the first two, four-four-five the beam |
| draw | blocks bind 73% / 50% / 38% at 4 / 5 / 6 blocks | fixed five: 66% / 34% / 18% | neither "most turns" at 5 and 6; as decided higher at every length |
| dig-price | best policy's ore share: Fell 47.6% (as priced, +0.14 acts), Salt 6.0% and Hall 5.0% (ore-none) | forge-cheaper: Fell 48.3% (+0.29), Salt 44.4% (ore-twice); forge-dearer: Fell 31.1%; act-step-eight: Fell 0%; act-step-sixteen: Fell 47.6% (+0.29) | all but act-step-eight (its Fell share is 0) |

## Mechanic actions used, and how often

Counted from the two logs (scratch `count.py` over `log.jsonl`).

| Action | Run 1 (74 Works) | Run 2 (60 Works) |
|---|---|---|
| Works with nothing laid (the standing things alone) | 9 | 6 |
| Swing Through laid | 36 (all but L2 just left of a spike) | 16 |
| Read the Grain / Chisel laid | 11 / 18 | 4 / 9 |
| Picks / Mattock laid | 35 / 15 | 25 / 22 |
| Brace laid | 13 | 9 |
| Things built (a card that stands, built in its Work) | 50 | 28 |
| Spike rings | 214 | 60 |
| Seam digs (ore from the seam) | 18 digs, 49 ore | 9 digs, 30 ore; 12 more digs taken quietly behind a Muffle |
| Seams dug whole / in part / not at all | 6 / 6 / 3 (of 15 fights) | 9 / 1 / 2 (of 12) |
| Lampstone laid | 4 (shied nothing) | 3 (6 shies) |
| Pail of Daylight laid | 8 (12 foes stoned) | 12 (19 foes stoned) |
| Set a Prop laid | 12 (11 blocks gained) | 7 |
| Flat walls that stood again | 13 | 12 |
| Arrivals / tells / told arrivals the win cancelled | 37 / 59 / 29 | 20 / 28 / 10 |
| Forge raises | 15 | 10 |

## Turns: order, the budget turn and free blocks, from my own rows

My rows replayed on the engine; each row scored as Wren's health after the foes' turn less the health and Block of
the foes that stood at its start, against the mean of every order of the same cards (`ordersOf`). This is a
one-turn value, not the reference player's leaf, so it undercounts order that pays later (where a Fold stands for
the fight). Measured.

| Run, place | Turns | Order beats the mean by 5 or more | Budget turns (forks.json's count) | Free blocks, mean | Cards in hand, mean | Blocks bound |
|---|---|---|---|---|---|---|
| 1, Fell | 19 | 6 (31.6%): L2, L10, L17, L22, L26, L28 | 2 (10.5%): L2, L16 | 2.89 | 6.3 | 15 |
| 1, Salt | 30 | 9 (30.0%) | 0 | 2.97 | 7.8 | 26 |
| 1, Hall | 25 | 10 (40.0%) | 0 | 3.60 | 9.6 | 23 |
| 2, Fell | 29 | 2 (6.9%): L26, L27 | 2 (6.9%): L2, L3 | 2.62 | 6.2 | 26 |
| 2, Salt | 31 | 9 (29.0%) | 0 | 3.42 | 7.6 | 28 |

## Each time the game surprised me

1. **A light set down did not shy the wolf behind the front.** Run 1 L11: Lampstone on block 1, then the Fold and
   the flat wall killed wolves 1 and 2. I expected wolf 3, in the dark when the light was set down, to shy (2.11:
   "A night thing standing in the dark when a light is first set down ... shies"). It bit: "A wall took 8.
   Starving Wolf: you take 8". The shy is judged after the Work (`course/index.ts` turnEnd calls `shy` after
   `work`), when wolf 3 had become the front; it is also marked as shied, so it never shies later. With the front
   alive the shy works (run 2 L6: "A night thing shies from the light" twice; L38 the same under the Tor).
2. **The forge is printed but cannot be used on a forced day.** Run 1 L19: "Between fights (does not end the day):
   Raise Mattock #3 ..." and "Rejected command 1 of 1, "5": no action 5: choose 1 to 1"; again at L60 by name and
   by key ("unknown command "mech:course:raise:1""). Filed by another seat as T5-hub-days.
3. **No forge between the midpoint and the boss, or across an act seam.** Run 1 L24: "skip the card > Act 1, day 6.
   A fight begins: The Great Tor." L30: "take Raise the Fold > ACT TWO: THE SALT. ... A fight begins: Salt-Eels."
   L76 the same into Act 3. 18 bluesilver ore crossed into Act 2 unspent and about 30 salt-iron into Act 3
   (spent at L36 to L39 and L88 to L93). T5-hub-days covers it.
4. **The day the rule names is the first game's.** Run 1 L19 and L60: "the act's midpoint lead must be followed on
   day 11" on day 5; run 2 L73: "must be followed by day 10 (rule 132)" on day 5. T5-must-follow covers it.
5. **No elite in run 1.** Neither The Ice Cave nor The Sea Serpent was ever offered on Hard. Root cause found with
   the engine (ask T5-elite-day): core rolls the first elite on day 2, 3 or 5 and a 6-day act takes new leads only
   on days 3 and 4; seed 1000003 rolls day 5 in all three acts.
6. **The cleared room brought its wave in mid-Work, and the Work went on.** Run 1 L33: "The room is cleared: more
   come in. Salt-Eel 3 arrives (HP 50). Salt-Eel 3 takes 5." The told arrivals stayed due after it.
7. **The Hall's arrivals outgrew the spikes.** Run 1 L77 to L86 (10 turns) and L94 to L107 (13 turns): one arrival
   a Work at a level that climbed about 1.7 a Work, 28 health a level ("the next mark wakes Household at noise
   level 21 (658 health, 40 more a hit)"). Each Work's first Fold strike died on the last arrival's scrap. The room
   cleared only on a turn the arrival roll skipped (L86, L99, L103, L107).
8. **A Muffle quiets Struck Lode.** Run 2 L65: "1 ore taken quietly. ... 6 ore taken quietly." The spike's ring is
   its ore falling (section 3), so a common card left of the Lode removes the spike's bill.
9. **Rime locked the course for three turns.** Run 2 L17 to L20: "Course: 1 Struck Lode | 2 Drystone Wall, flat |
   3 rime | 4 rime". The Ice-Cave Thing's Breath of Rime three times running left no free block; only built
   things worked.
10. **A refused row gives no reason.** Run 1 rejects after L27, L62, L76: "rejected by the game: illegal" for a row
    naming a card not in hand (ask T5-row-reason).
11. **The elite's lead promises a relic.** Run 2 L73: "Reward: 30 gold, a relic and a card"; L83 gave gold and a card
    offer. T5-board-words covers it.
12. **The seam line says a card reaches a covered face.** Run 1 L26: "Seam: 2 ore of bluesilver left; ... #1 reach it"
    with Struck Lode on the last block; run 2 L26 the same under a Drystone Wall. And L31 (run 1) said "no card in
    hand reaches it" while Read the Grain before a Pick did reach it at L32. `course/index.ts` line 172 lists
    reach from each card's own tier and never checks `faceOf`.

## Turns where one choice was plainly the only one

- **The standing things finish the room.** Run 1 L12, L18, L23, L29, L34, L51, L59, L75, L86; run 2 L42, L51, L66.
  The screen said so ("“Bite 8” does nothing now: it will not live to act"), and nothing to the right of the kill
  fires, so a dig there is wasted.
- **Rime lock.** Run 2 L18, L19, L20: no free block.
- **The Hall treadmill.** Run 1 L100 to L107: Swing Through before the first Fold, the Mattock in the last two
  blocks; I sent them with a helper script.
- **No line lives.** Run 1 L113 (two Reaches of 20 at 11 health, no Brace in hand) and run 2 L89 (Spear 17x2 at 28
  health, no Brace): reach passes walls and no card in hand gave Guard.

## Rules I had to read twice

1. **Block numbers.** The screen and the action list count blocks from 1 ("4 free (the face)", "on 4"); the row
   command counts from 0 ("blocks counted from 0"). Every row was translated.
2. **"The next card gains a tier" lands on whatever is next.** Run 2 L2: Chisel then Read the Grain then a Pick;
   the Chisel's tier went to Read the Grain, which has no number, and the Pick hit for 8, not 12.
3. **Walls first, then Guard.** A Brace behind a standing wall did nothing (run 1 L10: "You gain 6 Block" and every
   hit went into the wall). Guard matters only against reach and, on the Fell, never against the dark's hits.
4. **The shy** (surprise 1): "in the dark when a light is first set down" against the code's after-the-Work check.
5. **A won fight against a written wave** (surprise 6): the room's first clearing is not a won fight.
6. **The forge's metal.** "A tier is paid in the lowest metal at or past it": run 1 L52 priced slate to bluesilver
   at 6 salt-iron once bluesilver ran short.
7. **One forge offer a card and tier.** Pick #2 cannot be raised while Pick #1 sits at the same tier (run 1 rejects
   after L37); the menu lists the first copy only.
8. **"you take 8: 8 taken before Block, 0 into Block, 0 off your HP"** (run 1 L5): "taken before Block" means the
   walls took it.

## Each fork: the arm my play favours, and the turns that show it

- **fell-turn: favours fell-five-blocks, with the flat wall kept (as decided).** My Fell turns on four blocks with
  two things standing had two free blocks: run 2's Three Wolves took 6 turns of two one-block hitters (L6 to L11),
  and its Ice Cave sat under rime with no free block at all (L18 to L20). In every Fell fight where a Prop gave a
  fifth block, one row could build and hit, and dig where ore was left (run 1 L17, L22, L28; run 2 L38). The flat
  wall standing again was the mason line's swing: 13 times over run 1 (L11 "A flat wall stands again with health
  20. Starving Wolf 2 is defeated") and the only cover in run 2's rime lock (L17 to L20); flat-wall-leaves would
  remove both. First hand:
  as decided; the job's first-hand-one and -none raise the budget share. My budget share: 10.5% and 6.9%, both
  from fight 1 before anything stood (L2, L16; L2, L3). No arm meets both lines in the job.
- **fell-light: favours lamp-free.** The light shies only while the front lives (run 2 L6: two shies and nothing
  lost; L38: two shies, only the Tor's Hail landed; L8 and L40: an arrival shied as it came in) and then holds a
  block for the fight: run 2 L6 to L11 played on two free blocks behind Lampstone and
  Wall. In the Salt the light paid at once (run 1 L41: crawlers' 61 incoming became 40 when "Road-Crawler 1 has no
  Ravenous"). The job: lamp-free is the only arm where the light lowers health lost against both controls (-1.19,
  -0.92) and it is laid in 64.7% of fights.
- **spike-bill: leave open; no arm meets the direction and the measure misses where the bill lands.** On the Fell and
  in the Salt the Fold's arrivals cost me nothing: walls took every hit (run 1 Tor L25 to L29, two arrivals at
  levels 3 and 4, 0 health lost; Shell-Beast L45 to L51, four arrivals, 0 lost). The bill came later and in turns:
  the act's count opened later fights at noise level 3 (L55), 8 (L111, a 291-health arrival told on turn 1); the
  Hall's fights ran 10 and 13 turns (surprise 7). A Muffle cancels Struck Lode's bill (surprise 8). The measure
  reads health lost to arrivals over the Fell act only.
- **walls: favours guard-first.** With walls first a Brace was dead whenever a wall stood (run 1 L10). It counted
  only against reach (run 1 L67, L70; run 2 L78, L85, L88) and on first turns before a wall stood (run 1 L31,
  L41). The job: guard-first raises the share of turns a
  wall stands (47.0% against 37.0%) and leaves the mason's fights as long (7.66 against 7.61).
- **won-fight: the as-decided arm alone can be read; its measure undercounts the free dig.** The face is the last
  block and the Work stops at the killing blow, so a dig on the winning turn happens only when the dig is the kill
  (Struck Lode's ore hits: run 2 L59 and L72; at L65 the dig killed the shell with an eel still standing). The free dig is the turn before the win: the tell shows and the win
  cancels it (run 1 L1 to L2, L5 to L6, L17 to L18, L22 to L23; 29 told arrivals cancelled in run 1, 10 in run 2).
  The other arm waits on ask T4-won-fight.
- **seam-pay: favours as decided.** I dug 15 seams whole, 7 in part and none in 5 (of 27). I refused the dig when the
  last block was worth more as a wall or a light (run 2 L26, L31; run 1 L41) and when noise would bring heavier
  arrivals into a long fight (run 1 L48). The job's as-decided shares are the nearer the middle.
- **course-length: favours as decided (4, 5, 6).** In the Salt and the Hall no turn of mine was a budget turn, and my
  order mattered in 30% and 40% of turns. Hand size is the cost: 7.8 and 9.6 cards a turn on 5 to 8 blocks
  (ask T3-course-screen-r2 must hold ten hand lines). The beam share falls in the job (86.7% against 95.1% in the
  Salt), which the referee weighs.
- **draw: favours as decided (two more than the blocks).** My blocks bound in about 79% to 92% of turns at every
  length (Rubble counted as unlayable); a free block left empty was a choice (a dig refused, a card saved), never a
  short hand. The draw counts
  blocks, not free blocks, so with five things standing on eight blocks I held ten cards for three free blocks.
- **dig-price: favours forge-cheaper, but the forge's reach decides more than its price.** My ore paid late: no forge
  across the midpoint-to-boss days or the act seams (surprise 3), so tiers bought in one act landed in the next.
  forge-cheaper is the arm that gives the Salt a real dig share (44.4%) and the Fell its best clear rate (+0.29 acts)
  in the job; act-step-eight fails (the Fell's best share is 0).

## The gate's words, part by part

"Each fork has a named measure and direction": `bible/forks.json` names both for all nine forks; the table above holds
the job's number against each direction, and the section above adds my play per fork. "At most two forks stay open":
from my play, the two I would keep open are **spike-bill** (no arm holds; the measure reads Fell health, while the bill
lands in later fights and in turns) and **won-fight** (its second arm waits on T4-won-fight). The other seven have an
arm my play and the job agree on or that the job's direction picks: fell-turn (fell-five-blocks, from play; the job
meets neither line in any arm), fell-light (lamp-free), walls (guard-first), seam-pay (as decided), course-length (as
decided), draw (as decided), dig-price (forge-cheaper). Closing them is the referee's; this is a player's reading.

## Findings for a fixer

Each needs a regression test that fails without its fix; I changed no code (the brief's rule), so none is written.

1. (worst 4) **The Hall's arrival treadmill.** At noise levels above about 10 an arrival a Work outgrows the spikes' growth;
   fights ran 10 and 13 turns and end only when the arrival roll skips a turn (run 1 L77 to L107). The sim's
   TURN_CAP of 30 calls such a fight lost. A design limit for A3 and tuning, and the spike-bill measure's blind spot.
2. (worst 3) **Shy judged after the Work** (`games/delve/mechanics/course/index.ts` turnEnd, `shy`): the words (2.11, rule
   `light.fell-shy`) say a night thing in the dark when the light is set down shies; a foe that becomes the front
   during the Work does not, and is marked so it never will (run 1 L11).
3. (worst 3) **The first hand's two built things may hold no wall.** Two lights, or a light and a Lode, crowd out every wall
   in a fight whose foes hit hard (run 1 L94 to L95: 38 health lost on turn 1; L111 to L113: death). The rule as decided
   counts a light as a built thing.
4. (worst 2) **The seam's reach line** (`course/index.ts` line 172, `words.ts` line 171): lists reach for a covered face and
   ignores tiers from cards to the left (surprise 12).
5. (worst 2) **Forge offers that do nothing** (`course/forge.ts` forgeMenu): it offers raises on Swing Through, Read the
   Grain, Lampstone, Pail of Daylight, Set a Prop, Struck Lode, Light the Room, Muffle and Burst the Vein, whose numbers do
   not read a tier (run 1 L8 list; run 2 L52 list), and the offer never shows the card's next face (4.2, L118).
6. (worst 2) **Muffle cancels Struck Lode's bill** (run 2 L65, L72, L75, L82): a design question for the spike-bill fork,
   not a code fault.
7. (worst 1) **One forge offer a card and tier** (forgeMenu's `seen`): the player cannot choose which copy to raise.

Asks filed: **T5-elite-day** and **T5-row-reason** to the harness (in `run/asks.jsonl`). Covered already by other seats:
T5-hub-days, T5-must-follow, T5-board-words.

## Turn log

Blocks are counted from 1, as the screen shows them. "Why" is the reason at the time.

### Run 1 (seed 1000003): the mason line

- **Wolves at the Fold.** L1: Read the Grain 1, Mattock 2-3, Pick 4. The tiered Mattock (18) kills wolf 1; the Pick digs
  3. L2: Swing 1, Chisel 2, Pick 3, Brace 4. Chisel twice (10) and two tiers on the Pick (12) kill wolf 2; the told
  arrival never came. L3: took Raise the Fold (rare spike; job: Fold clears the Fell act in every seed).
- **The Stones Get Up.** L5: Chisel 1, Fold 2, Wall 3, Pick 4. Built things in the middle leave block 1 for a Swing and
  the face free. L6: Swing 1: the Fold fires twice (11, 15) and the wall mends 17; 43 kills the Stone. L7: Pail. L8:
  Wall to bluesilver (one raise affordable; the Swing, Read the Grain and Lampstone raises do nothing).
- **Three Wolves.** L10: Swing 1, Fold 2, Wall 3, Brace 4: the Fold's second fire hits for 11 on its build turn. L11:
  Lampstone 1, Pick 4: Fold and the flat wall kill two wolves; the light shied nothing (surprise 1). L12: empty Work.
  L13: Set a Prop.
- **The Bread Store** (opened at act noise level 1 with a tell). L15: Chisel 1, Pick 2, Wall 3, Pick 4 (dig 2); no Fold
  in hand. L16: Mattock 1-2, Prop 4: the hidden Noonman's hits pass Guard; 12 lost. L17: Swing 1, Fold 2, Chisel 4,
  Pick 5: Fold twice kills Noonman 1, the flat wall stands again and hits 16, dig 2. L18: empty Work kills both.
  L19: Struck Lode.
- **The Woken Bear** (forced day 5; forge refused). L21: Chisel 1, Fold 2, Lode 3, Prop 4. L22: Swing 1, Pick 4, Pick 5:
  Fold twice, Lode, a Pick hit, and the dig's Lode hits kill the bear. L23: empty Work. L24: skipped the card; the Tor
  began at once.
- **The Great Tor** (143). L25: Pail 1 (cancels Slam 18), Fold 2, Wall 3, Pick 4 dig. L26: Swing 1, Lode 4: 46 to the Tor.
  L27: Prop 1 (a fifth block brings the face back). L28: Swing 1, Pick 5: the Tor dies to the Fold's second fire; the
  wall's 32 kills a wolf; dig 2. L29: empty Work: two arrivals die. 70 of 70 health.
- **Act 2, Salt-Eels.** L30: took a second Fold. L31: Chisel 1, Fold 2, Brace 3, Wall 4, Brace 5. L32: Pail 1, Read the
  Grain 3, Pick 5: stones both eels, the tier lets a slate Pick dig salt-iron. L33: Swing 1, second Fold 3, Pick 5: the
  room clears and the wave comes in mid-Work (surprise 6). L34: empty Work. L35 to L39: forge: both Folds to slate, both
  Picks to bluesilver.
- **Road-Crawlers.** L41: Brace 1, Fold 2, Wall 3, Lode 4, Lampstone 5: the light took Ravenous off before 61 came in (40).
  L42: Pail 1: all three stoned. L43: Swing 1: Fold twice and the wall kill two. L44: second Pail.
- **The Shell-Beast.** L46: Swing 1, Fold 2, Lode 3, Prop 4, Lampstone 5 (the Prop moves the face past the lamp). L47:
  second Fold 1, Wall 4, Pick 6 dig 3. L48, L49: a Pail on the face each turn: no extra noise, stones the eels. L50:
  Pick 6 dig 3 (the next turn would clear the room). L51: empty Work. Shell and four arrivals, 0 health lost.
- **Shell and Eel** (act noise level 3). L53, L54: Wall to salt-iron, first Fold to bluesilver. L56: Pail 1, both Folds 2
  and 3, Prop 4, Lampstone 5. L57: Chisel 1, Prop 4, Pick 6 dig. L58: Swing 1, Wall 4, Lode 6, Pick 7 dig. L59: empty Work.
- **Watch on the Shelf** (forced day 5; forge refused at L60). L62: Read the Grain 1, both Folds, Lode 4, Brace 5. L63:
  Swing 1, Pick 5 dig: Thrust (reach) cost 16. L64: Chisel 1, Wall 5. L65: Swing 1: both eels die and the room clears.
- **Maren** (413). L67: Chisel 1, Fold 2, Prop 3, Brace 4, Pick 5: Spear (reach) cost 22. L68: Read the Grain 1, Lode 3,
  Prop 4, Pail 5, Pick 6. L69: Swing 1, Fold 4, Wall 5, Chisel 6, Pail 7. L70: Swing 1, two Braces: Watch's Thrust
  mostly guarded. L71: Swing 1, Mattock 6-7: Maren dies with one point to spare (55 left before the wall's 56); the
  Mattock was the cover if she lived. L72 to L74: Swing 1 and the right-hand hitters into eels of 185 to 230. L75: empty
  Work clears the room.
- **Act 3, The Household.** L76: took Light the Room (it lights the Hall). L77: Swing 1, Fold 2, Light 3, Prop 4, Brace 5
  (13 lost to hidden intents). L78: Read the Grain 1, Fold 4, Wall 5, Prop 6, Pick 7 dig 4 roots-metal. L79 to L85: the
  treadmill: Swing (or Read the Grain) on block 1, hitters on 7 and 8; arrivals 150 to 404. L86: an arrival skipped;
  the Fold clears the room. L88 to L93: forge: Wall to roots-metal, Folds to salt-iron, Braces to bluesilver.
- **The Kept Rooms.** L95: two Props, Brace, Pick, Light, Lode: no wall in the first hand; hidden Hammer and two Strikes
  cost 38. L96: Swing 1, both Folds, Wall 4, Pick 7, Brace 8. L97 to L106: the treadmill again (arrivals 179 to 602).
  L107: cleared on an arrival gap. L108: second Light the Room. L109, L110: both Folds to roots-metal.
- **The Heat-Hungry** (the only lead the board let me follow; act noise level 8). L112: Swing 1, both Lights, Lode,
  Chisel, Brace: no Fold or Wall drawn; three Grasp hits cost 27. L113: Read the Grain 1, Mattock 5-6: two Reaches of
  20 at 11 health. Lost.

### Run 2 (seed 1000010): the lode and light line

- **Wolves at the Fold.** L1: Swing 1, Mattock 2-3 (both fires on wolf 1), Pick 4 dig 2. L2: Chisel 1, Read the Grain 2,
  Pick 3, Brace 4 (the Chisel's tier wasted on Read the Grain). L3: Pick 1. L4: Pail.
- **Three Wolves.** L6: Lampstone 1, Wall 2, Mattock 3-4 dig 4: wolf 1 lives, so wolves 2 and 3 shy: 0 lost. L7: Pail 3,
  Pick 4. L8 to L11: two free blocks behind Lampstone and Wall: Swing and Picks, one or two kills a turn; the arrival
  shied as it came in (L9). L12: Struck Lode. L13: Mattock to bluesilver.
- **The Ice Cave** (elite, arrived on its rolled day 3). L15: Pail 1, Wall 2, Swing 3, Pick 4: dig twice (4 ore), Shards
  cancelled. L16: Chisel 1, Mattock 3-4. L17: Lode 1, Mattock 3-4. L18 to L20: rime on both free blocks: empty Works;
  the hidden wolf's hits pass Guard. L21: Mattock: done in 7 turns, 70 to 44. L22: Set a Prop. L23, L24: Wall and
  Pick #1 to bluesilver.
- **The Woken Bear on day 4**, so day 5 stays free for the forge. L26: Swing 1, Mattock 2-3, Wall 4 (covers the face; the
  wall takes Maul). L27: Pail 1, Lode 2, Pick 3: both foes die. L28: Burst the Vein. L29: Pick #2 to bluesilver.
- **The Bread Store.** L31: Chisel 1, Mattock 2-3 (salt-iron, 26), Wall 4: the face given up for the wall. L32: Pick 1,
  Swing 2, Pick 3. L33: two Picks.
- **The Great Tor.** L35: Read the Grain 1, Wall 2, Mattock 3-4 dig 4. L36: Pail 1, Swing 3, Burst 4. L37: Lode 1, Prop 3,
  Burst 4. L38: Lampstone 3, Mattock 4-5: the Tor is the front, so both wolves shy. L39 to L41: Mattock or Chisel and
  Pick; Hail, Slam and Batter through a wall of 8 cost 25. L42: empty Work. 8 turns. L43: Light the Room.
- **Act 2, Salt-Eels.** L44: Lampstone 1, Wall 2, Brace 3, Mattock 4-5 dig 6. L45: Light 3, Lode 4, Pail 5. L46: Prop 5.
  L47, L48, L50: Mattock; L49: Swing 5, Burst 6. 8 turns: three eels and three arrivals. L53 to L56: Mattock and Wall
  to salt-iron, both Braces to bluesilver.
- **Road-Crawlers.** L58: Light 1, Mattock 2-3, Pick 4, Prop 5: kills crawler 1; 25 lost. L59: Pail 2, Lode 3, Wall 4,
  Swing 5, Pick 6: the dig twice with Lode's ore hits kills both: a dig on the winning turn. L60: Muffle.
- **Shell and Eel.** L63: Light 1, Read the Grain 2, Mattock 3-4 (roots-metal, 50), Chisel 5. L64: Pail 2, Lode 3, Prop 4,
  Brace 5. L65: Muffle 2, Wall 4, Mattock 5-6: the dig's ore hits kill the shell, all quiet. L66: empty Work.
- **Watch on the Shelf** (day 4). L70: Light 1, Chisel 2, Pick 3, Prop 4, Brace 5: 19 lost. L71: Read the Grain 2, Swing 3,
  Mattock 4-5 (two fires at roots-metal kill both Watches before their reach Thrust), Pail 6. L72: Muffle 2, Pail 3,
  Lode 4, Chisel 5, Pick 6: the dig kills the eel, quietly.
- **The Sea Serpent** (forced day 5). L75: Muffle 1, Lode 2, Wall 3, Mattock 4-5 dig 6 quietly. L76, L77: a Pail each turn
  (Strike 35 and Thrash cancelled). L78: Swing 1 on the Lode, Brace 5 (Lunge, reach: 6 lost). L79 to L81: Swing on the
  Lode; Burst and Pick. L82, L83: Muffle on block 1. 9 turns.
- **Maren** (413). L85: two Braces, Lode, Chisel, Pick dig: Spear guarded to 6. L86: Muffle, Swing on the Lode, Prop,
  Pick dig. L87: Muffle, Light, Wall, Pail, Burst: a Watch and two eels arrive. L88: Swing on the Light kills the Watch
  before its Thrust; Break through the wall cost 14. L89: no Brace in hand against Spear 17x2 at 28 health. Lost.

## What was done, what is open

Done: the job's 26 arms read against each fork's direction; two whole runs on the hard setting (one to Act 3, one to
Act 2's boss); every Work of mine scored for order and the budget turn on the real engine; per-fork readings from play;
two asks filed.

Open: spike-bill and won-fight, as above; the seven findings for a fixer, none with a test yet; Acts 3 of run 2 and the
Noon Hall's last fights (Stowe) unplayed by this seat.
