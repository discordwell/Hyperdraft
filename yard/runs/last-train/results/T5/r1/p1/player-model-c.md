# T5 r1 p1: player-model-c

A model player with the engine's tools, playing to win, on Hard, through `pnpm play:session`. Two runs on dev seeds
my siblings did not use. Each run's log, `report.json` (checked valid) and notes are in my scratch folder,
`yard-trunk-lanes/last-train/scratch/T5/r1/p1/player-model-c/run1` and `run2`. Line numbers below are log lines.

## Results

| Run | Seed | Arm | How far | Ended |
|---|---|---|---|---|
| run1 | 1002103 | as built | 13 fights won: Acts 1 and 2 with both bosses, then Act 3's Outriders, Burning Ties, the Drovers and the Coyotes | Lost to the Devil on turn 5, at 142 of 187, having come in at 28 health (line 268) |
| run2 | 1002110 | `highball:one-energy` | Four Act 1 fights won | Lost to the Hangman Express on turn 7, with its engine at 26 of 83 (line 103) |

run1 by fight: Yard Gate -8, Heelers -7, Brand Inspector -27, Rustlers -9, Hangman -40 (won at 1 health), Rail Gang
-23, Committee -6, Repossession -9, Company Town -32, Outriders -14, Burning Ties -22, Drovers -50, Coyotes 0, Devil -28.

The harness's strongest player wins 0 of 200 runs on Hard (`lab/census.md`). Every fork arm's reference player won
0 of 40 (`jobs/T5/r1/p0/*.json`). I reached the Act 3 boss on my first run.

## Mechanic actions

- run1: 58 turn ends. 34 of them laid a card, 41 lays in all. No highballs. 183 cards played. One Dead Man's Switch
  played. After I took Flying Switch at line 51, 30 turns laid a card, and each turn's first lay was free.
- run2: 22 turn ends. 4 of them laid a card, 5 lays in all. 2 highballs.
- What the lays were for, in run1: decoys that soak a hit on a named car (Ear Tag, Brace, a spent Coal Shovel); sponges
  at the back for Drag; a free deck thinning under Drag 3 to 6, when no car could fire (Burning Ties); and a small
  engine of Coal Shovel, Scalding Jet and Hot Box, at 6 damage a run. With 3 flatcars, a 4th car never stood.

## Surprises

- Line 23: "Ear Tag couples on flatcar 1. / Ear Tag is knocked loose from flatcar 1. / Heeler hits for 9: 9 taken
  before Block, and you take nothing." Hard's curse, laid for 1, took a 9 in full.
- Line 230: "Coal Shovel is knocked loose from flatcar 1. / The Drovers hits for 26: 16 taken before Block, 10 into
  Block, and you take nothing." A 1-cost car took all 26.
- Line 135: "Serve Papers: boards your third car". He boarded car 1, my only car. The code says a boarding with no
  such car takes the nearest one (`foes.ts` `flatcarNamed`). The words do not say so.
- Lines 41, 45 and 49: "Brand the Car: 18 damage (on the car it stands on)". He stood on no car, so the hit came to me.
- Line 169: one Dead Man's Switch, played for 1 energy, ran Jet and Shovel again for 18 damage over three foes, with no
  Cinder.
- Line 237: "You draw Coal Shovel, ... / Coal Shovel couples on flatcar 1." The Berth's card uses one of the five
  draws, so the first hand holds 4 cards.
- Line 243: "Coyote 1 is defeated. / Coyote 2 is hit for 4". The third Rivet Gun+ hit moved to the other foe.
- Line 59 (run2): Bigger Whistle, "A highball costs 1 energy", was offered while the arm already makes every highball
  cost 1.

## Turns with one plain choice

- Every finishing turn: lines 14, 25, 50, 64, 94, 113, 147, 173, 184, 204, 234 and 247.
- Every turn of the Yard Gate (lines 1-14) and Burning Ties (186-204). Drag 2 to 6 sat every car out, so the train
  was not part of the choice.
- Lines 114, 131, 206 and 237: the board's day had one way on and went straight to that fight.

## Rules read twice

- A hit on a named car (3.7). It meets Block, and the car takes the rest and is knocked loose. Daisy takes none of it,
  however big the hit.
- Drag. It sits out the rearmost N coupled cars, so laying a car at the back moves the sit-out onto that car.
- Which car a boarder takes. "Third car" falls back to the nearest coupled car with no boarder on it.
- Reach. It pulls the car that dealt the most last run, or the front car when none dealt any. Under Drag every car
  dealt 0, so the Devil pulled my front Coal Shovel (line 259).

## Forks: the arm my play favours

The job's numbers come from a reference player that won 0 of 40 runs in every arm. Under `players.wins-through` none
of them is trusted yet. These readings come from play.

- **first-fire: `at-coupling`.** The coupling fire made laying pay on the turn of the lay. A Headbutt's 2 at coupling
  killed the last Committee Man (line 126). A Brace's 2 kept the Committee's front-car hit off a decoy (118). The
  Jet's 6 at coupling came before Drag could sit it out (34, 152).
- **highball: `one-energy`, with Bigger Whistle given a new job.** Under the built arm I took no highball in 58 turn
  ends. A highball cost 2 energy and a Cinder for each car, so a Dead Man's Switch played for 1 always beat it (169).
  Under `one-energy` I took it on 2 of the 3 turns that had a coupled Steam Hammer with Heat to spend. Each time it was
  12 damage for 1 energy and 1 Cinder (run2 71, 103). It was a real choice against Rivet Gun's 9. Under `one-energy`,
  Bigger Whistle does nothing (finding 7).
- **plays-itself: no reading.** No fight came near "end the turn with nothing played and still win". The train was 3
  flatcars all run (finding 2). First Berth, my one Berth, came from the Drovers (line 235). It gave a free car at
  each fight's start and cost an opening draw.
- **car-hit: neither arm as built.** Under `loose`, any card laid for 1, or for 0 with Flying Switch, soaks one
  named-car hit of any size: lines 23, 38, 118, 135, 218 and 230. `hold` makes the same bumper last longer. Both arms
  need what passes the car to reach Daisy.
- **dining-car: no coupled reading.** I played Dining Car+ twice as "draw 3, get the energy back" (241, 264) and
  Dining Car once (run2 95). No flatcar was free to couple it.
- **hook: the built arm asks nothing.** I killed the 28-health Hook Car by turn 3 in both runs (lines 74 and 84), so
  it never hooked a car.
- **stacking, chain, hopper, armour-plate: no reading.** I took one Mail Car and no Double Shift, Coupling Rod, Ash
  Hopper or Armour Plate.
- **flying-switch: a priced arm (`flatcar` or `idle`).** Under `free` it paid on 30 of about 50 turns after I took it.
  It kept no place and refunded the price of every decoy and every Dead Man's Switch bait (LN139).
- **town: `none` holds.** The Town fell on turn 7 (173), with no fight near a cap. A Dead Man's Switch at the back
  turned the Town's shell into an extra run (160). Killing a model made the Town build rather than shell (161-164).

## LN280's four numbers, from play (a direction, not a size)

1. Payback. A coupled Coal Shovel paid back by turn 2 through the Jets it fed. A coupled Scalding Jet paid back on the
   turn it coupled (6, against 7 played). Brace and Headbutt need 2 more runs to pass their played face.
2. Plays itself: 0 of 14 fights.
3. Later turns that differ from doing nothing: every turn.
4. Every flatcar against half: not readable, because the train never passed 3 flatcars.

## Findings

1. **The measuring player is the cause (LN90, LN288, `players.wins-through`).** It wins 0 of 200, while a model player
   reached the Act 3 boss on the first try. These are the plays it misses, each one I made at sight:
   - a cheap car laid where a named-car hit will land (23, 118, 218, 230);
   - killing the Hook Car before its first hook (74);
   - banking Heat over several turns and then cashing it with Firebox Blast, 42 in one hit (232);
   - a Dead Man's Switch played for an extra run (169).

   The census calls Firebox Blast and Dead Man's Switch duds. In play, those two cards killed the Drovers and
   finished the Town. Worst 3.
2. **The train never grows.** It was 3 flatcars in all 14 fights of run1. The board offers no Pick-up, so LN223's
   train that plays itself cannot be reached, and every plays-itself or every-flatcar reading measures a 3-car train.
   Worst 3.
3. **Any car absorbs a named-car hit in full.** The Drovers' Crack the Whip at 20 and 26 went into an Ear Tag and a
   Coal Shovel (218, 230). Every "on your car" intent becomes a 1-energy question and never a threat (LN74, LN219).
   Worst 3.
4. **Dead Man's Switch played beats the highball.** For 1 energy it gives a whole extra run with no Cinder. Its cost
   is the car at the back, which is a starter bait, and Flying Switch re-lays that bait free. Theory: rule 4 ("gives up
   a car") is paid with a car that is worth nothing. `bold.far-stronger` should read it beside the highball. Worst 2.
5. **Flying Switch is a free energy most turns (LN139).** 30 turns in run1. It is also what makes decoys and the Dead
   Man's Switch bait free. Worst 2.
6. **The built highball is never worth it.** 0 highballs in 58 turn ends. The fork's own direction fails this arm.
   Worst 2.
7. **Bigger Whistle is a dud under `highball:one-energy`** (run2 line 59; `tuning.ts` `biggerWhistle: 1` equals
   `highball: 1`). If that arm is kept, the fitting needs another job. Worst 2.
8. **The Devil outruns a good Act 3 deck.** He had 187 health, gained 2 Strength a move and hit 14 twice on turn 4.
   My deck dealt about 20 a turn. From 28 health I lasted 5 turns (lines 249-268). The board also put the Drovers
   and the Coyotes on days 4 and 5 after a day-3 stop, so no stop came before him. This is tuning for A4, read
   against stronger players than the census's. Worst 2.
9. **A Berth's card takes an opening draw.** The first hand of every fight is 4 cards (237, 248). The words "starts
   every fight on top of your draw pile" are accurate, but a first-timer reads the Berth as a free extra. Worst 1.
10. **Car-hit line wording.** "11 taken before Block" (38, 118, 218, 230) reads as damage to Daisy. Ask
    `T5-car-took-words`. Worst 1.
11. **Boarding words.** "boards your third car" boards the nearest car when no third car stands (135). Worst 1.
12. **Intents name a car the foe is not on.** "Brand the Car (on the car it stands on)" and "Tag the Car" were shown
    while the foe stood on no car, and the hit landed on Daisy (41, 45, 146). Worst 1.
13. **No Heat line for a played Heat card.** A played Coal Shovel, Bellows or Clinker's Rake prints no Heat line
    (183, 217, 227; run2 33, 69). Worst 1.
14. **The Cinder's face is wrong with Asbestos Gloves.** It says it burns for 2, while the train line above it says 1
    (run2 71). Worst 1.
15. **Tier dropped in the coupling line.** "Cowcatcher couples" for Cowcatcher+ (233). Worst 1.
16. **First Berth never names its card.** The fittings list shows only "Choose a card for flatcar 1" (236). Worst 1.

Already filed by other seats, and seen here too: `T5-lead-id` ("New lead: lead_a1_rustlers", line 29),
`T5-standing-word` ("Standing: 3"), `T5-typed-whistle-name` ("endTurn:10@1,14@2", line 31) and
`T5-nothing-now-lay`.

## What felt strong, what felt flat

- Strong: Firebox Blast on banked Heat, Scalding Jet with a coupled Coal Shovel against the Town's models, Dead Man's
  Switch played, Cowcatcher+, Rivet Gun+, Flying Switch, and decoys.
- Flat: the train in the three Drag fights, where cars only sat out or thinned the deck. Starter coupled faces were
  never worth a lay except as decoys. Highball under the built arm. Mail Car, which turned cards into cards while
  energy was short.
- The boss heal (90% of what is missing on Hard) made winning at 1 health cost nothing (lines 94-95). So in a boss
  fight, once the kill is sure, any amount of health is the right price.

## Done and open

Done: two whole runs, run1 to the Act 3 boss and run2 through Act 1's boss, with both `report.json` files checked
valid. A reading for each fork. One ask, `T5-car-took-words`. I changed no code.

Open: findings 1 to 16 go to the fixer and the referee. Findings 1 to 3 block trusting any measure this round.
