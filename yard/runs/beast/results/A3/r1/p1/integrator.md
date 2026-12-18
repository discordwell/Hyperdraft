# A3 r1 p1: integrator, the pool joined

Seat `integrator`, stage A3 (the pool) of `beast`, round 1, part 1, shape `author`. Lane: the gameplay lane of beast
(branch `yard/beast/A3`, base `be1a998f6`, head `6d1fcfa8f`). Notes: `run/notes/A3-r1p1-integrator.md`. Scratch:
`pnpm yard stage scratch A3 --game beast --round r1 --part p1 --seat integrator`. It holds every measure's console, the
second-route reading's script (`second-route.ts`) and its acts (`sr-*.jsonl`, `second-route-table.txt`), the drafters'
scores of every reward card (`take.ts`), and the fire census by beast's own drafter (`coverage-policy.*`).

Every path is under `yard/games/beast/` unless it says otherwise.

## 1. In short

- **Joined.** The contract and the ten parts are joined in the lane as 15 checkpoints; the last three are the
  integrator's.
- **The tests pass.** The beast suite passes 1190 of 1190. Every gate check that reads the code passes. The fire census
  lists 27 cards, but it holds the stage only on a crash, and it found none. The gates that read a measure wait on the
  stage's measures job for this head (3.1).
- **The pool is in.** The pack equals the plan: 122 cards, 56 trophies, 55 scalers and six routes (`POOL_IN` true).
- **Bold list and caps.** The bold list is built whole, and every cap the synthesis named is removed. Two caps are kept:
  60 plays a turn and a hand of 40. With the play limit lifted, the loop finder found no loop in 20,000 decks.
- **`T5-second-route` is answered** on the ask's own measure (fork gate's as-decided arm, decks of 17, Act 2's size,
  health carried, the trusted player, 40 dev seeds):
  - the Giveaway clears 19 acts of 40 (0.47) and the Show 17 (0.42);
  - the Giveaway's causes are tested: with its readers out it clears 7, and with its makers out 2;
  - the Volume clears 10, and the best plain deck 1.
- **27 cards are never played in a whole run.** Each fired in sampled encounters. The cause is the drafter, read two
  ways (section 3.2):
  - the fire census drafts by the sim's default table, which scores every cage card below a skip;
  - beast's own drafter (A2's fit on the probe's faces) plays 22 of the 27, and leaves 20 others unplayed.
- **Two routes clear no act at Act 2's size: the Dread and the Crowd.** Each has a tested theory (section 4.2).
- **The client is red** on the pool's new cards, trophies and marks: 8 client tests and 1 art-table test, all in
  graphics' paths (a ninth client test timed out under load). Ask `A3-client-reds` names each red test and the ask
  that mends it.

## 2. The join

The parts' work stood in the lane uncommitted. Each unit was committed with its own paths:

| Checkpoint | Unit | Paths |
|---|---|---|
| `5a9a12f81` | p0 synthesis's plan | `bible/plan.ts`, `test/plan.test.ts`, `test/scales.test.ts` |
| `9f2c5e7ec` | contract | `mechanics/types.ts`, `mechanics/cage/kind.ts`, `mechanics/cage/cards.ts` (its shrink stated: the kinds moved to `mechanics/cage/pool/`), `mechanics/cage/ops/{family,index}.ts`, `content/pool/skeleton.ts`, `test/pool/{contract.test,kit}.ts` |
| `600d0be56` | P-rules | the cage's rules, words, value, counts, scales, index, port, data and tuning; `mechanics/cage/pool/starter.ts`, `content/index.ts`, `players/`, `examples/`; the 17 tests it rebased; `test/pool/rules.test.ts` |
| `b710dfd69` to `4989bde26` | P-marks, P-show, P-volume, P-dread, P-crowd, P-build, P-giveaway, P-dares, P-trophies | each part's pool file, family file and test, as the contract split them |
| `ea0732d6a` | integrator: the parts joined | 31 files (2.1) |
| `e74ff3b9d` | integrator: loop finder and fire census tools | `yard/packages/sim/src/loops.ts`, `yard/packages/sim/bin/coverage.ts`, `test/loops.test.ts` |
| `6d1fcfa8f` | integrator after the measures | `bible/plan.ts` (`unfired`), `mechanics/cage/ops/show.ts`, `mechanics/cage/counts.ts`, `test/counts.test.ts`, `test/pool/show.test.ts` |

### 2.1 What the integrator joined (the parts' and contract's asks)

- **P-show's three faces.** The power's word now comes first on three faces, so none opens like the Hype cards that
  stay: The Crowd Goes Wild (`wild, hype`), Superfan (`hypeLoud, hype`), and The Front Row's better face
  (`hypeBlock, hype`).
- **Deluxe Cage.** `rules.ts` `addBars` folds a card's bars through the families' `barsPut`, and the Build family gives
  that point. Before this, Deluxe Cage did nothing in play.
- **Cut to Black.** The port gains `counted(uid)`: in `types.ts`, the real port, the dry port and the fake room.
  Before this, Cut to Black left the count on, though its words say it takes it off.
- **Final Round.** `canPlay` asks each family's `refuse`. The Build family refuses Final Round on an empty cage, or
  where the hold would end the run.
- **The fight screen.** The pool's powers and this turn's effects stand in the view's `fight` and `turn`, each said in
  its card's own words (`Family.shown` takes a sayer). They are:
  - Deluxe Cage, Speaker Stack and Up to Eleven;
  - Live Stream, The Front Row and Superfan;
  - the Dread's four powers and Biggest Giveaway Ever;
  - Night Shift, the weld, the hush and Help Me Out.
- **One list of statuses and marks (TT-0.4).** Never Seen This Before and Prop Box count the families' marks too:
  Jittery, On Camera, Creeped Out and Special Guest join the cage's four, and the words name all eight.
- **The search's price of Hype.** It reads Premiere Night's and The Front Row's rate (`Family.hypeWorth`).
- **What the screen draws.**
  - The big noise is drawn with Stage Dive, Ringing Ears or Going Live in hand.
  - Hype is drawn with Premiere Night or The Front Row in the deck.
- **The plan's `scalesSaid`** takes the parts' words, so `mechanic.scales-said` passes. The phrases added:
  - a share of the big noise ("half the big noise this turn");
  - "for each On Camera on a loose thing";
  - "all its Creeped Out";
  - "three quarters of" before Creeped Out and before Fright;
  - "its Fright lands on";
  - "for each of these on it".

  Superfan's "for each Hype it gives" no longer reads as "your Hype".
- **Promise 17.** Its exception for four readers is gone, since each has a floor now: "A converter spends what it
  reads, and a route's reader has a floor." `bible/rules.json` is written again by `bible/sync-rules.ts`.
- **`POOL_IN` is true.** The pack equals the plan. `plan.unfired` names the nine boss trophies (3.2).
- **`probes-r7` finding 6.** The test now reads the four trophies core acts through passives by those passives, as
  P-trophies decided.
- **`CORE_MECHANICS`** gains "used up", the Giveaway's count.
- **The fight's close.** The cells' line says the cells' pay alone. Donation Box's money says its own line.
- **On Camera's count** is read on every thing, 0 where it has none, as Special Guest's is (section 5).
- **Art handoff.** Written again since the stage's base (`run/art-handoff.md`): 110 keys added (69 cards, 41
  trophies), none dropped, none renamed. Its change list is that file's "since" section.

## 3. The gate's words

### 3.1 No gating fault from the pack's tests and the modules' checks

- **The beast suite** (`vitest --project game --project game-isolated games/beast/test`): 1190 pass, 0 fail.
- **`pnpm game --game beast`** on the head: 38 of 40 steps are green. Two are red, both in graphics' paths:
  - `games/beast/client tests`: 9 tests. Eight fail on the pool's new cards, trophies and marks. The ninth,
    `frame-claims`, timed out at 300 s under the machine's load.
  - `games/beast/art tests`: 1 test, on the pool's new cards and trophies.

  The pool's reds are ask `A3-client-reds`. The client typecheck and its test
  typecheck pass. A gameplay stage's end merges with such a red and carries it to the next stage that draws the game
  (`harness/run/client-suite.ts`).
- **Checks run in the lane on the final head:**
  - Pass, gate: `mechanic.contract`, `mechanic.scales-said`, `engine.text-from-data`, `engine.player-text-words`,
    `engine.promise-examples`, `content.owner-numbers`, `content.map-made`, `page.says-true`,
    `page.every-card-renders`.
  - Pass, band or advisory: `content.card-words`, `content.count-twice`, `content.rare-pity`, `content.player-cause`,
    `research.entries-list`, `research.names-list`.
  - Fail, gate: `content.fire-census` on the 27 cards (3.2). It holds the stage only on a crash, and it found none.
  - Fail, band: `content.counts-explained`, `content.core-share`, `balance.pool-seen` (section 6).
  - Fail, advisory: `page.look-alike` (section 6).
  - Read stale: `content.dud-census`, `balance.no-cruise`, `balance.taking-everything-loses` and `players.wins-through`
    say the census was read by other players' code. My loop-finder fix in `yard/packages/sim` changed the players'
    hash after the census started. Its play is the same, and section 4 reads it. The stage's measures job makes it
    again on this head.
  - Not made by a job for this tree: `fights.every-fight-ends` and `balance.growth-pays`. Both measures were run, and
    section 4 reads them.

### 3.2 The fire census

`pnpm sim:coverage --game beast --out run/lab/coverage.json` played 3000 encounters and 300 runs each for random and
greedy play, and 500 T2 runs (481 won). It found 0 problems, 0 crashes and 0 stalemates, and no run was capped.

**Never fired in a whole run: 27 cards and 9 trophies.**

- **The nine boss trophies:** The Bullhorn, Second Camera, The Seeker's Lamp, Clown Car, Running Commentary, Late
  Checkout, Prize Budget, Found Footage, Clearance Sale.
  - Cause: nothing offers them, since the pack is one act and no boss reward is offered until A4 writes the acts.
  - Each is in `plan.unfired` with that reason (`G2-boss-trophies`).
- **The 27 cards:**
  - Previously On, Bump in the Night, Last One In, Everybody Back In, The Crowd Goes Wild, The Big Reveal, Megaphone;
  - A Hundred Days, Quiet on Set!, Peekaboo, Musical Chairs, Trick or Treat, Like and Subscribe, Going Live;
  - Mosh Pit, Speaker Stack, Mic Drop, Night Terrors, Boo!, Monster in the Vents, Contagious;
  - Nightmare Fuel, Group Photo, Conga Line, Packed House, Empty the Warehouse, Biggest Giveaway Ever.

  **Each one's effect acts and the engine calls it:** each fired in sampled encounters, 125 or more plays each.
  **No player takes it.**
  - Whole runs take almost only Block cards: Take Cover 862 plays, Lean on It 613, Gift Card 599, Wait For It 482,
    Turn It Up 2.
  - The T2 runs draft by the sim's default table (`yard/packages/sim/policy/run-policy.json`). That table scores every
    aimed cage card -40 and every other cage card -16, against 0 for a skip (scratch `take.ts`).
  - The same 500 T2 runs were drafted by beast's fitted drafter (`players/run-policy.json`, the one the dud census's
    strongest player drafts by), through the `--policy` flag added here; 492 were won.
    - 22 of the 27 are played.
    - Five are never played: Quiet on Set!, Like and Subscribe, Going Live, Nightmare Fuel and Group Photo.
    - 20 others are never played: Lights Out, Peer Pressure, Rattle the Bars, Behind the Bars, Squeeze In, Slam the
      Door, Go Viral, Reaction Shot, Louder!, I Bet I Can, Double Dare, Night Shift, Free Samples, Final Round, Live
      Stream, The Front Row, Ringing Ears, Cage Match, Winner Takes All, Triple Dog Dare.
  - The 25 that drafter never plays are exactly the cards it scores below a skip. It was fit at A2 on the probe's
    faces, and several of them changed here (Go Viral no longer used up, Louder! stacking). The new cards it reads by
    their module's worth alone.
  - The dud census deals each card at the run's start and does not draft. In it all of them pay, but four (4.1): Going
    Live is unread, Reaction Shot and Squeeze In sit across the line, and Final Round feeds the run.
  - The fixer's finding: refit beast's drafter on the pool (`pnpm sim:fit --game beast`, as A2 did), then read the
    fire census by it (`--policy players/run-policy.json`). Ask `A3-fire-drafter` asks the harness to make a game's
    own drafter the fire census's default.

### 3.3 Caps

**Removed**, each built and tested by its part (synthesis 2):

- the switches of Make Some Noise!, Louder!, Megaphone and Scaffolding: copies now stack (B2 to B5);
- Go Viral used up (B1);
- Starstruck's one move and its cap of 1 (B6);
- Spooked as a list: it stacks (B7);
- Party Popper's first big card each turn (B8);
- The Bullhorn's first card, The Old Padlock's first door, The Padded Cage's first burst, Stunt Mat's first forfeit;
- every "first ... each turn" or "each fight" of the drafts' trophies.

No narrow condition and no scaling once a fight is in the pool.

**Kept**, each with the number that keeps it:

- **60 plays a turn** (`content/index.ts` `playsPerTurn.limit`, rule 160). It is the guard against a true infinite,
  the one cap a true infinite may keep. With it lifted, `pnpm sim:loops --game beast` read 20,000 random decks of 2 to
  6 cards and up to 2 trophies: 0 loops. It answers nothing today.
- **A hand of 40** (`handCap`). No card is played twice a turn, and no deck reaches it.
- **Never his last health**, on Clearance Sale's price and on a dare's forfeit in the run's last fight. This is
  promise 19's rule, not a cap on a payoff.
- **A burst halves Creeped Out.** This is the soft-lock mend of LN152 and LN154 (synthesis 9.1), a cost, not a cap.

### 3.4 The bold list, item by item

All fourteen are built, and each one's rule has a test in its part's file.

| Item | Built as |
|---|---|
| B1 Go Viral | not used up: Loud 4, doubles Hype; better face Hype 2, then double, Loud 3 |
| B2 Make Some Noise! | a big card's landed Loud is times 1 + the copies down this fight; Loud 3 and 4; draws 1 |
| B3 Louder! | landed Loud times 2 for each copy this turn; its better face draws 1 |
| B4 Megaphone | an aimed card frightens its target his Hype once for each copy this turn; draws 1 |
| B5 Scaffolding | each copy past the first puts up 4 bars at a door that keeps its surplus; uncommon |
| B6 Starstruck | never ticks, no cap, until caged; Short Circuit reads the stacks |
| B7 Spooked | stacks; each Loud lands once more for each |
| B8 Party Popper | every card of Loud 3 or more draws; uncommon |
| B9 Lights Flicker | every loose thing takes three times its Creeped Out, then has none |
| B10 The Front Row | at each turn's start, all your Hype is spent for Block |
| B11 Second Camera | boss: every card that reads Hype reads twice your Hype; price: every aimed card is Loud 1 more |
| B12 Everybody Back In | an echo of exactly a third, half at the better face |
| B13 Double Feature | each landing lands once more for each copy; rare power |
| B14 The Bullhorn | boss: every card of Loud 3 or more as printed is Loud 2 more; an aimed card after one this turn is Loud 1 more |

### 3.5 The routes

**The routes measure was not finished.** `pnpm discover:routes --game beast` and its reading at the tier a run reaches
(`--tier reached`) ran 3.5 hours. They had two of the machine's workers, shared with delve's census and fights. Neither
finished its first phase: each of the 55 scalers alone and among filler, up to 96 hands each. Both were stopped when
this report was written. `bold.routes` and `bold.spike-proved` are therefore not read here; the stage's measures job
reads them on this head.

The six routes as built (synthesis 8.1), each with its scaler, its partners and what arranging it costs, beside what
the act reading measured (4.2):

| Route | Scaler | Partners: makers; multipliers; readers and converters | What arranging it costs | Acts of Act 2 cleared, of 40 |
|---|---|---|---|---|
| the Show | Hype | Turn It Up, Hype Man, Thumbnail Face; Megaphone, Go Viral; The Unboxing, Crowd Barrier, The Big Reveal | a big aimed scare overshoots into panic, and the spenders empty the count | 17 |
| the Volume | the big noise this turn | Encore, Lights Out, Jump Scare; Make Some Noise!, Louder!; Air Horn and Wall of Sound held in hand, Mosh Pit | every big card's noise is panic on what is in, so the order is exact | 10 |
| the Dread | Creeped Out | Under the Bed, Cold Spot, Overnight Challenge; Night Terrors, Double Feature; Lights Flicker, Boo! | slow while the stacks build; the landing runs things in before the hand | 0 |
| the Crowd | heads in the cage, and the run-in chain | Bump in the Night, Plus One, Last One In; Everybody Back In, Special Guest; Head Count, Help Me Out, Packed House | one set of bars for the room, and the whole room out Cornered if they fail | 0 (2 with its Act 3 payers) |
| the Build | bars kept past a door | Steel Bars, Scaffolding, Measure Twice; Double Up, Deluxe Cage; Rattle the Bars, Cage Match | a turn of building is a turn of the room's hits, and every spender leaves the cage bare | 5 |
| the Giveaway | cards used up this fight | Give It Away, Gift Card, the prizes, the dares, Free Samples; Clearance Sale; Bargain Bin, Bars on the House, Empty the Warehouse | the count is the deck itself: a long fight thins the draw pile | 19 (readers out 7, makers out 2) |

The Giveaway's two ablations show its height is arranged: neither its readers nor its makers carry it alone.

## 4. The measures

Each was run in the lane on the joined pool (`ea0732d6a`, then `e74ff3b9d`, which play alike), written to `run/lab/`,
on Hard with dev seeds.

### 4.1 The dud census and growth

**The dud census** (`run/lab/census.md`). The strongest player is the ladder's reference: the search with the game's
leaf and its fitted drafter. It ran to its 4 thread-hour budget (148 arms not widened to 200 runs).

- **The starter alone wins 97 of 110 runs** of the one-act pack. A place costs +0.61 [+0.46, +0.76] fights a run.
- **No card fails the pay line (0.1).**
- **Six are not settled across it:** Squeeze In +0.16, Mixed Company +0.13, Reaction Shot +0.06, Last to Leave +0.16,
  Tally Marks +0.13, Not You +0.13. Final Round (+0.13) feeds the run.
- **Going Live is unread.** No route deck the census holds carries it (it reads the big noise). The fixer adds it to
  the Volume's census deck (`players/census.ts`).
- **Cards that play the same in every run:** their own effect does nothing the census's runs see:
  - Double Up and Bars on the House;
  - Slam the Door, Hype Man, Air Horn and Premiere Night;
  - Go Viral, The Big Reveal and Lights Flicker;
  - The Crowd Goes Wild and Live Stream;
  - Got You Again and Shout-Out.

  Most read a count the starter does not feed. They pay through their Loud and their floor alone.

**Growth** (`run/lab/growth.md`). Growing pays. Taking the first offer, at random, or by the census's table each beat
taking none: +0.13, +0.23 and +0.23 fights a run. Act 1's boss is beaten in 88% of runs taking none and in 93.8% by the
table.

### 4.2 `T5-second-route`: the ask's measure on the built pool

The reading is fork gate's as-decided arm, by the trusted player (the turn search with probes and distinct, the boss
searched four turns ahead). It is an act of Act 2's size with health carried, decks of 17, on 40 dev seeds. Each route
deck is synthesis 8.3's Act 2 deck: the starter less a Surprise!, then the route's eight. The fork's own decks stand
beside them. Script: scratch `second-route.ts`.

| Deck | Acts cleared of 40 | Health left when cleared | Where it lost |
|---|---|---|---|
| the Giveaway (8.3) | **19 (0.47)** | 12.1 | the boss 11, the Eyes 5 |
| the Show (8.3) | **17 (0.42)** | 17.2 | the Eyes 8, the drains 7, the guards 5 |
| the Show (the fork's deck) | 12 (0.30) | 12.1 | the boss 12 |
| the Volume (8.3) | 10 (0.25) | 14.7 | the boss 11, the Eyes 10 |
| the Giveaway, its readers out (Bargain Bin x2, Bars on the House as Found You! x2, Steel Bars) | 7 (0.17) | 12.0 | the boss 24 |
| the Volume, Mosh Pit and Make Some Noise! out (Found You!, Steel Bars) | 7 (0.17) | 11.6 | the boss 20 |
| the Volume (the fork's deck; T5 read 0) | 6 (0.15) | 8.3 | the boss 14, the Eyes 12 |
| the Build (8.3) | 5 (0.12) | 7.8 | the boss 16, the Eyes 11 |
| the Giveaway, its makers out | 2 (0.05) | 4.0 | the boss 17, the Eyes 15 |
| plain-fright (T5's best plain) | 1 (0.03) | 11.0 | the Eyes 14, the boss 13 |
| the Crowd (8.3) | 0 | | the Eyes 18, the drains 12 |
| the Dread (8.3) | 0 | | the first drain 21, the guards 14 |

What this shows:

- **The Giveaway is a second route that clears three acts in ten.** Its causes are tested: its readers out cost it 12
  acts, and its makers out cost it 17. The Show is uncut beside it.
- **The Volume moved.** The fork's own Volume deck went from 0 (T5) to 6. Its cards are the probe's, so the move is
  their rewrite: Air Horn and Wall of Sound stay in hand until the loud hand comes. On its 8.3 deck it clears 10.
  Mosh Pit and Make Some Noise! are worth 3 of those.
- **The Dread clears none, and dies early:** 3.62 fights on the mean, at the first drain and the guards. Two theories
  were tested:
  - Overnight Challenge out (its every-turn give is what lands on the room before his hand): 0, at 3.60 fights. So
    that landing is not the cause.
  - Steel Bars for Cold Spot and Boo!: still 0, but at 5.05 fights. So the cause is a deck with no defense while its
    stacks build: its makers are small aimed scares.
- **The Crowd clears none.** It dies at the Eyes and the drains. Two theories were tested:
  - Its Act 3 payers (Help Me Out, Packed House) for Head Count and Lean In Hard: 2 of 40, and its deaths move to the
    boss (4 to 21). So the chain pays only when the bars pay with it.
  - Two Steel Bars there instead: 0. So bars alone do not do it.

  The lone boss then beats it: with one thing in the room, its heads readers read one head.
- The reading met a defect of the players' act runner (section 6, item 9). The script counts such an act as lost at
  that fight.

### 4.3 The pool, fights that end, strength

- **Pool census** (`run/lab/pool-seen.md`; 300 Hard runs, greedy rung). Each figure is the chance a given card or
  trophy is shown in a run, with the reference's in brackets:
  - uncommon 17% (62% to 65%), rare 9% (44% to 50%), relic 9% (15%);
  - no uncommon, rare or relic a player can count on;
  - commons 34% (92% to 94%).

  The opening's three (The Biscuit Tin, Old Boombox, Toolbox) are shown in every run: the `balance.pool-seen` fault,
  LN364. It waits on ask `A3-nan-draw`, the opening drawn from Nan's ten.
- **Fights that end** (`run/lab/fight-ends.json`; 200 Hard runs, the strongest player and one five times as wide):
  - verdict slow: The Counting Man ends in 11 to 13 turns where the ordinary fights end by turn 6;
  - every long fight was won by both players, and none stalled;
  - the first-time player's trap list is in the file.
- **Strength with nothing arranged** (`run/lab/strength.md`):
  - Jump Scare does the starter's work: 37% of the damage for 19% of the effort, +18.5 points;
  - after it come Bring a Friend (+15.3), Empty the Warehouse (+14.1) and Found You! (+11.9);
  - no card carries a deck with nothing arranged.
- **At the tiers a run reaches** (`run/lab/strength-tiers.md`, tier 1): the median card is +0.8 health a fight, and
  no card carries the raised starter. The strongest are Head Count +3.2, Bury the Tape +3.0, Help Me Out +2.5 and Wall
  of Sound +2.5.

## 5. Defects found and mended here, each with its regression test

Each test was seen to fail with its mend taken out.

1. **Deluxe Cage did nothing in play.** No point was called where a card's bars go up. Test: `test/pool/build.test.ts`
   "Deluxe Cage lifts every card's bars in play: Put Up Bars' 6 go up as 9".
2. **Cut to Black left the count on** where its words say it takes it off: the port had no read of the count. Test:
   `test/pool/marks.test.ts` "Cut to Black in a real fight, through the port's read of the count".
3. **Final Round could be played on an empty cage** for its Loud alone: `canPlay` asked no family. Test:
   `test/pool/build.test.ts` "Final Round cannot be played on an empty cage in a real fight, and can with a thing in
   it".
4. **Never Seen This Before and Prop Box counted four of the eight marks** (TT-0.4). Test: `test/pool/rules.test.ts`
   "TT-0.4: the families' marks join the list, in the words and in the count".
5. **A pool power down showed nowhere after its card's line.** Test: `test/pool/rules.test.ts` "the fight screen lists
   the pool's powers down and this turn's effects, in their cards' words".
6. **With Donation Box held, the cells' line said one number and paid another.** Test: `test/pool/giveaway.test.ts`
   "with Donation Box, the cells' line says the cells' pay alone, and the gold takes both".
7. **The loop finder threw "no way to end the turn" on every beast deck.** The cage ends a turn only on press or hold,
   never the empty payload. It now ends on the first end the game lists (`yard/packages/sim/src/loops.ts`). Test:
   `test/loops.test.ts`.
8. **On Camera's count was read only where it stood**, so the sim set it on no thing and `content.counts-explained`
   found "no card of the pool makes it". Test: `test/pool/show.test.ts` "the sim sets it on every thing and sees
   Thumbnail Face raise it".

## 6. Findings for the fixer, worst first

1. **The drafter is stale against the pool** (3.2). Beast's fitted drafter never plays 25 cards: the probe's cards it
   was fit against in their old faces, and the pool's cards, which it reads by module worth alone. The fire census's
   default drafter takes only Block. Mend: refit (`pnpm sim:fit --game beast`), then read the fire census by it.
   LN90 and LN323 read the measures of a player who misses such picks as untrusted.
2. **The Dread clears no act at Act 2's size** (4.2): it dies at fight 3.6. With bars in its makers' places it lasts to
   fight 5.05, and Overnight Challenge is not the cause. Theory to build on: its makers frighten little now and pay
   later, and nothing in the route defends while the stacks build. Mend: a defending maker or a floor of Block on its
   makers (Under the Covers sits outside its 8.3 deck), then read the reading again.
3. **The Crowd clears no act at Act 2's size** (4.2). Help Me Out and Packed House carry it to the boss, where it dies.
   Theory: a lone boss gives the heads readers one head. Mend: a Crowd card that pays on a lone thing, or the payers at
   a rarity an Act 2 deck holds (Help Me Out and Packed House are rares), then read again (LN256).
4. **`content.counts-explained`** (band, LN172) faults six counts:
   - **Starstruck shows what it does in 23 of 54 fights.** A quarter softer hit is seldom the move that decides a
     step.
   - **Creeped Out claims the turn raises it**, and no turn did in 62 fights. Its turn raises come from Nightmare
     Fuel's door and Glow Stick's burst, and the reading's deck holds neither.
   - **The big noise:** the turn raised it in 2 fights. Echo Chamber carries the noise into the next turn, and the
     sentence says "It is gone when the turn ends."
   - **Used up:** the turn raised it in 10 fights, and the sentence does not say so.
   - **Hype:** a turn claim I added for Live Stream and The Front Row failed the same way as Creeped Out's, so the claim
     is back to the parts' (card only). The claim and the reading's deck disagree whichever way it is set.
   - **On Camera** is mended (section 5, item 8).
5. **`content.core-share`** (band): the engine's probes find 0 trophies acting on "used up". Gift Bag, Donation Box, The
   Prize Wheel and Clearance Sale act on it by hearing the pile's gain at a card's `beforeLoud`. The probe does not see
   that. Read why, in the probe or in the family.
6. **`page.look-alike`** (advisory). These open alike and differ in what stays or leaves:
   - Packed House and Bars on the House open "Put up # bars." as Put Up Bars, Steel Bars, Double Up, Lean In Hard and
     Cardboard Box do;
   - Gift Card opens "Draw a card." as Check the Locks and Encore do.

   Mend in `mechanics/cage/words.ts` `MORE`: say `barsByUsed` and `scareByUsed` as one clause with their floor
   (P-giveaway's 4.4). Gift Card needs a third word, or its picture, to tell it apart.
7. **Same play in every run** (4.1): fourteen cards whose own effect the census's runs never see. They are tuning data
   for the census's route decks, which hold few of them.
8. **The Counting Man is slow**: 11 to 13 turns, where the ordinary fights end by turn 6 (fights end; A4 sizes the
   bosses).
9. **`players/forks.ts` `playUnit` throws "playFight: the start is not a fight"** where a dare's forfeit owed from the
   fight before ends the run as the next fight starts (seed 1000129, the Giveaway with its readers out, at the guards).
   The gate fork's populations hold no dare, so no fork met it. Mend: read such a start as the act lost at that
   fight.
10. **Reading Glasses makes four cards better, but the Rest stop says "make three cards better"**
    (`content/index.ts` `dayOffAction.study`; L52; P-trophies' 4.4).
11. **Found Footage costs about 6 health a fight as built** (P-dread's reading). It is a boss trophy, offered once A4
    writes the acts.

## 7. Asks

- **Answered:** `T5-second-route` (section 4.2).
- **Filed to graphics:** `A3-client-reds`. It names the 8 red client tests and the red art-table test, and the parts'
  asks that mend each.
- **Filed to harness:** `A3-fire-drafter`. The fire census should draft by the game's reference drafter, as the dud
  census does.
- **Open from the parts, unchanged:**
  - to harness: `A3-replay`, `A3-tier-up`, `A3-give-choice`, `A3-used-words`, `A3-spend-money`, `A3-nan-draw`,
    `A3-run-trophies`;
  - to graphics: about 100 asks, one for each card, trophy, chip and client line.

## 8. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| `Family.shown` takes a sayer, so each family says its powers in its card's own words | each family writes screen lines of its own | the families' `text` already holds each card's words; a second wording would part from them | give `shown` back its two arguments and write each line in the family |
| Hype's count claims stay card only | add the turn (Live Stream, The Front Row) | with the turn claimed, `content.counts-explained` read it on a deck holding neither and failed it | claim the turn, and have the check read Hype on a deck holding Live Stream |
| The loop finder ends a turn on the first end the game lists, when the game has no empty end | file it to the harness and leave the loop finder unrun | the sim is the gameplay lane's path, and the brief asks the integrator to run the loop finder | revert `yard/packages/sim/src/loops.ts` and its test |
| The fire census gained an opt-in `--policy`, with its default unchanged | change its default to the game's drafter | the gate's command and the default are the harness's (B5.18); other games' fire census must not move under them | the harness takes `A3-fire-drafter` and sets the default |
| The second-route reading used synthesis 8.3's Act 2 decks for all six routes, with the fork's two decks beside them | read only the fork's decks | the fork has decks for the Show and the Volume only; the ask names "each of the four new routes at its 8.3 deck" | read the routes in the fork's own runner once `players/decks.ts` holds six |
| The nine boss trophies go in `plan.unfired` | leave them as faults | no boss reward is offered in a one-act pack | remove the entries once A4's acts offer them |
| The routes measure and its tier reading were stopped unfinished when this report was written | let them run to their end | 3.5 hours on two shared workers did not finish their first phase; a process left in the lane refuses the stage's end | run `pnpm discover:routes --game beast` to its end (its cache is under `run/lab/`) |
| The lane's two art-handoff files (`yard/runs/beast/art-handoff.*`, written there by the parts) were put back to the lane's committed copy | leave them changed | `yard/runs/` is no lane's path, so a stage end refuses them as a dirty lane; the run folder's handoff holds every key they held (179 of 179), and their copy is in scratch | write the handoff again in the lane with `pnpm art:handoff --game beast` |

## 9. Open, worst first

1. The drafter is stale against the pool (6.1; ask `A3-fire-drafter`).
2. The Dread and the Crowd clear no act at Act 2's size (6.2, 6.3).
3. The client and the art tables are red on the pool's new things (ask `A3-client-reds`).
4. `content.counts-explained` and `content.core-share` (6.4, 6.5).
5. The opening's three trophies in every run (`balance.pool-seen`; ask `A3-nan-draw`).
6. The routes measure and its tier reading are unread (3.5): `bold.routes` and `bold.spike-proved` wait on the
   stage's measures job.
7. The census-read checks read the census as stale until the stage's job makes it again on this head.

## 10. Left

- `pnpm discover --game beast` (the lab) was not run: every bold item is built into the base, so the lab had no item
  of the list to measure apart. The routes measure reads them (3.5).
- The pool's numbers kept outside `CageTuning` stay where their parts put them: `CAGE_POOL`, `DREAD_TROPHY`,
  `CROWD_TROPHIES`, `TROPHY_NUMBERS`, and the dare's constants. Until they move, a variant cannot reach them by path.
- The dead fields stay in `types.ts`: `DareState.mat` (the client reads it), `CageState.spent`, `popperCount` and
  `popperNth`.
- No family uses the `afterDraw` and `echoed` points. Night Shift and Teleprompter draw at the turn's start, before the
  deal; the hand ends the same, and their words say "at the start of each turn". Name Tags reads the chain its own way.

## 11. Late notes

134 rows at my last read (LN6 to LN425, S1-Q1, S1-Q2). I read them at the start, at each append to the notes, and
before this report. LN423, LN424 and LN425 came while I worked; they are placed at G4 (screen checks), so they are not
mine. The rows placed at A3 are taken:

- **LN176, LN183:** the pool is joined. Every new card that acts on the pen, the bars, Fright, Hype, the pot and the
  tally is in the pack, and each fires in sampled encounters. Whole runs play 27 of them only once the drafter is refit
  (6.1).
- **LN247:** 122 cards and 56 trophies, well past the probe's floor.
- **LN256:** a deck of the bars (the Build) and of the crowd (the Crowd) was read: the Build clears 5 of 40, the Crowd
  none, each with a theory (6.3).
- **LN30:** the contract seat filled and linted the titles list and checked every name. `research.names-list` and
  `research.entries-list` pass on the pool.
- **LN364:** read by the pool census. The opening's list waits on `A3-nan-draw`.

The result lists every row.
