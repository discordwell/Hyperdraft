# T5 r1 p1: player-first-timer-a

Seat: a first-timer who has read only the front page. Two whole runs on Hard through `pnpm play:session`, default build, no model runs. I played run 1 blind. I read `bible/forks.json` (ids and arms only) after run 1, to map play to forks.

Run folders (scratch, outside the lane): `yard-trunk-lanes/last-train/scratch/T5/r1/p1/player-first-timer-a/run1` (seed 1001480) and `run2` (seed 1001487). Line numbers below are `[N]` log lines, prefixed `r1` or `r2`.

## Result

| Run | Reached | Ended | Fights won |
|---|---|---|---|
| r1 | Act 1, day 6 | Lost to The Hangman Express on turn 12. The boss had 21/83 left. | 4 of 5 |
| r2 | Act 2, day 6 | Lost to The Company Town on turn 10. The Town had 25/132 left. | 7 of 8 |

| Fight | Run | Turns | Health | Lost |
|---|---|---|---|---|
| The Yard Gate | r1 / r2 | 4 / 4 | 80→67 / 80→72 | 13 / 8 |
| Heelers | r1 | 3 | 70→68 | 2 |
| The Brand Inspector (hard) | r1 / r2 | 8 / 7 | 71→20 / 75→38 | 51 / 37 |
| Rustlers | r1 / r2 | 4 / 3 | 23→14 / 41→40 | 9 / 1 |
| The Hangman Express (boss) | r1 / r2 | 12 lost / 8 won | 17→0 / 69→39 | 17 / 30 |
| The Rail Gang | r2 | 5 | 76→52 | 24 |
| The Steering Committee | r2 | 4 | 55→47 | 8 |
| Repossession | r2 | 5 | 50→39 | 11 |
| The Company Town (boss) | r2 | 10 lost | 68→0 | 68 |

## What the front page gives a new player

Nothing past game.json's title and hook. `new` drops straight into fight 1. `story` says "No story yet." The Act 2 seam prints one line, "ACT TWO: THE STEERWORKS." (r2 [90]). No screen explains how to couple, or what Heat, Drag, highball, Cinders, "Standing" or fittings mean. I learned each one by being refused or by taking it once:

- Laying costs the card's energy, and it is only an end-of-turn action, one a turn. The action list shows no cost. r1 [4]: "rejected by the game: laying Brace costs 1 energy: you have 0". Ear Tag shows no cost and still needs 1 to lay (r2 [11] against [19]).
- Drag stops cars, one car a point, from the rear, and never wears off. r1 [7]: "Flatcar 1: Headbutt. Sits out: Drag."
- Highball costs 2 energy and has no text until you take it. r1 [10]: "a highball costs 2 energy". r1 [39]: "Highball: the whole train runs again, 2 cars, and the Drag is gone. 2 Cinders will land on your next draw." The Cinders come one per car (r2 [103], 3 cars, 3 Cinders).
- A hit aimed at a car spends your Block first. The car then takes the rest and is knocked loose. r1 [61]: "Rustler hits for 9: 2 taken before Block, 7 into Block". The Heeler then hit me for 9 with no Block left.

## Mechanic actions used

There were 77 turns, with 201 plays, 29 lays and 3 highballs (measured from the logs).

- Lays by card: Headbutt 8, Brace 7, Steam Hammer 4, Coal Shovel 4, Ear Tag 3, Bellows+ 2, Cinder 1.
- Foes knocked 12 of the 29 laid cars loose. In Alongside and Aboard fights a car rarely lived three turns.
- I took highball 3 times. r1 [39] was a mistake: no Drag, two small cars, and it cost about 13 health and a flatcar. r2 [103] and [104] were right: a Drag-stalled heat train did 18, the Drag cleared, and the second highball finished the Rail Gang with no attack in hand.
- The train never reached the state where ending the turn with nothing played still wins.

## Surprises (quoted)

- r1 [73]: the Hook Car's turn-1 intent read "“Hook the Back Car: hooks your rear car” does nothing now: it would change nothing". I laid a Brace that turn. Then: "The Hangman's hook takes Brace from flatcar 1. Hook Car: The Hangman Express has Strength +4." Each hooked card gives the boss +3 Strength, and no intent or text says so.
- r1 [82]: "The hook car falls, and its 2 cards drop into your discard pile." The boss's Strength fell from +9 to +3. I liked this once I found it.
- r1 [42], r1 [65], r2 [132]: "Brand the Car: 18 damage (on the car it stands on)", "Pry the Coupling … (on the car it stands on)" and "Tag the Car … (on the car it stands on)" show while the foe stands on no car. The hit lands on the player.
- r1 [21] and r2 [25]: "9 taken before Block, and you take nothing" and "14 taken before Block, 2 into Block". The words say the car took its share before Block, but my Block was spent.
- r1 [14], r1 [28], r2 [105], r2 [122]: "New lead: lead_a1_heelers" and the like. The internal id shows when the day goes straight to that lead.
- r2 [143]: "The Company Town: Model arrives (health 16). The Company Town builds another model." The Town built only one model.

## Turns with one plain choice

- Lethal turns: r1 [12], [22], [51], [66] (Coal Shovel then Steam Hammer then Headbutt, exactly 18). r2 [13], [38], [56], [118], [137], and [104] (highball was the only way to deal damage).
- Days with no choice:
  - r1: day 2 (one way on), day 4 (lead expired), day 5 (lead expired), day 6 (boss).
  - r2: Act 1 day 6, and Act 2 days 1, 2, 4 and 6.
  - Act 2 in r2 offered no choice of fight on any day, and no harder fight at all.

## Rules I read twice

- Drag (not explained anywhere).
- The car-hit lines.
- "(on the car it stands on)".
- "this run" on Bellows, Flywheel, "Repeat fires this run" and "Last run it dealt". It means one pass of the train, but "run" also means the whole game.
- Dining Car's "third card this turn".
- Third Berth's text, which never names the berthed card.
- "Leads (1 stops left)". The count stayed the same on days 4 and 5 (r2 [45], [59]).
- "It never goes cold, but on day 4 it must be followed". Also "cold open".
- Pressure Gauge's "three paints". Paints are never shown.
- Steer Into It's "deal half again as much damage".
- "Standing: 1" in the piles line against "Beat the 1 standing".

## Where a first-timer gets lost

1. The board never shows the act ahead: how many days are left, when the boss comes, or what a lead's deadline forces. In r1 I chose the shop on day 3. Days 4 and 5 then forced two fights, and I met the boss at 17/80 with no rest. In r2 the water tower was listed on day 4 but could not be taken ("No day off two days running").
2. Highball and Drag have no words before use, and highball is the game's main way to overload the machine (LN224).
3. Block is wasted on car-aimed hits, and the log line says the reverse.
4. Third Berth puts the chosen card on flatcar 3, the rear car. Rear-car attacks land there: the Rustler boarded it (r2 [50]), and the Hook Car hooked it on turn 1 of the boss (r2 [64]). The berth was hit, boarded or hooked in 4 of 6 fights.

## The forks: the arm my play favours

Each fork is read from two runs. A direction, not a size.

- **first-fire: at-coupling.** A lay gives up a play this turn, and 12 of 29 cars were knocked loose before their third fire. The fire at coupling is often the only pay a car gets. At coupling: a Brace gave its 2 Block the same turn (r1 [61], r2 [109]), and a Steam Hammer did 12 (r2 [136]). Under next-run, the Headbutt and Brace cars would mostly never pay back.
- **highball: one-energy.** I took it on 3 of 77 turns, far under a third. At 2 energy plus a Cinder per car, it is right only on a Drag-stalled heat train (r2 [103]). One energy brings it nearer a third. Cinders-stay would make it rarer still. Conflict: the shop's Bigger Whistle ("A highball costs 1 energy", 250 scrip) would be worth nothing under one-energy, so it needs new words with that arm.
- **plays-itself: no evidence either way.** I never reached the state in 13 fights across Acts 1 and 2. The nearest: the r2 Act 1 boss died to the train at the start of turn 8 (r2 [89]), after seven turns of hand play. This is the reverse of the simulation's "69 of 160 runs in Act 1" (LN287), and it fits LN288: that number is the sim's player and drafter, not the rules. Against berth-a-boss: a Berth puts its card where the hook takes it (r2 [64]).
- **car-hit: hold.** Under loose, the Company Town's three rear-car hits a turn knocked Scalding Jet (r2 [162]), Coal Shovel ([166]) and Bellows ([171]) loose in three turns. One lay a turn cannot keep up, and the train dealt 0 after turn 6, which lost the run. Loose also makes any car a free shield that absorbs one whole hit: a 1-energy Ear Tag car took 14 (r2 [25]), and a Steam Hammer car took 16 (r1 [37]). That is defense that pays twice (LN141). Of the cars' damage in the Town fight, 66 of 107 came before turn 6 and none after.
- **dining-car: no evidence.** I bought it (r2 [44]) and never coupled it. With 3 flatcars it never beat Coal Shovel or Steam Hammer for a place. Played, it is a free draw 2 (1 energy back), and I played it 7 times. It is never a wrong play, so it is a candidate for the strength measure (a guess).
- **hook: for-fight.** The hook took Brace and Ear Tag in r1 and the berthed Scalding Jet in r2, so 1 of 3 was a starter. Bait has a price: +3 Strength per card (r1 [73], [81]). The answer is in reach: killing the Hook Car returns the cards and strips the Strength (r1 [82], r2 [68]). Under for-run, a first-timer whose berth is hooked on turn 1 loses it for the run to a rule no screen states.
- **stacking: no evidence.** I never held two copies of a deck-manipulation card.
- **chain: no evidence.** Dead Man's Switch was played once (r1 [114], "Repeat fires this run: 2").
- **flying-switch: free.** I held it in r1 from day 4: 6 free lays in 3 fights. Each fight's 3 flatcars filled by turn 4 or 5, and after that it did nothing. The flatcar cap keeps it from lifting every card (LN139).
- **hopper, armour-plate: no evidence.** Not offered in play.
- **town: none.** My Town fight ended (I died, no turn cap). I played no train-only deck.

## Defects and findings

Each one is a finding for the fixer, worst first. "Mine" means the gameplay lane.

1. **The board does not show the act ahead (3).** The day count, the boss day and the forced days are not shown. "Leads (1 stops left)" stays the same on two days. A route cannot be planned, and r1 met its boss at 17/80 by a choice the screen did not explain.
2. **The Hook Car's cost is hidden (3).** Its intent says "does nothing now" on a turn whose lay it then hooks (r1 [73]), and no intent or text shows the +3 Strength per hooked card.
3. **Highball has no words before use (3).** No cost, no effect and no Cinders are shown in the action list (r1 [10], [39]).
4. **Car-aimed hits spend Block first, and the line says the reverse (3).** r1 [61]: "2 taken before Block, 7 into Block". The game's words should state `takenAfterBlock` (core `Words`). The rule a player meets is that Block played on a turn whose hits go at cars is wasted.
5. **Wrong intent text (2).** "(on the car it stands on)" shows when the foe stands on none: r1 [42], [65], r2 [132].
6. **Car-hit loose against Act 2's rear-hitters (2, tuning).** Three rear-car hits a turn against one lay a turn strips a 3-car train in three turns (Company Town, r2 [162] to [171]). Cars also serve as free whole-hit shields (r2 [25]). See the car-hit fork above.
7. **Act 2's board had no fight choice and no harder fight (2).** On r2's seed, days 2 and 4 went straight to their only lead, and days 3 and 5 had none (B5.24-harder-offered, B5.21-one-way-board).
8. **Third Berth targets the rear car (2).** It puts its card where rear-car attacks land. No screen says which card is berthed. The choice is offered once, inside the next card reward, with no line confirming it (r2 [41]).
9. **Internal lead ids on screen (2).** "New lead: lead_a1_heelers" and three more. This is harness narration, ask `T5-lead-id`.
10. **Drag is never explained (2).** Laying costs the card's energy, and the action list does not show it (r1 [4]). Ear Tag shows no cost but needs 1.
11. **First offers need what no offer gives (2).** r1's first two card rewards were all Heat or Cinder payoffs: Steam Hammer, Scalding Jet, Runaway Boiler and Spark Shower. No Heat source was offered before the day-3 shop, and Steam Hammer without Heat (4) is weaker than the starter's Headbutt (6), against LN77.
12. **Counts a first-timer cannot explain after two runs (2, LN172).** Drag had no page until I met it. I still cannot say what "Models the Company Town has built: N" does for me. "Standing" has two meanings (ask `T5-standing-word`). "Repeat fires this run" uses "run" for one pass of the train.
13. **The pool repeats within a run (2, LN332).** r2 offered Steam Hammer 3 times and Dead Man's Switch twice in 13 card offers. Pressure Gauge was the hard-fight fitting offer in both runs.
14. **Wording (1).**
    - "carriage" and "destroyed" (Dead Man's Switch, Salvage Crew, Stoker's Pride) against "car" and "knocked loose" everywhere else.
    - "fitting" against "Relics:" in `show --all`.
    - Pressure Gauge's "paints", which no screen shows.
    - Steer Into It's "half again as much damage".
    - The duplicate "builds another model" (r2 [143]).
15. **Silent effects (1).** Playing Coal Shovel, Runaway Boiler or a berth choice prints no line. A Heat car's fire prints "Car 1 fires." with no amount.

## What felt strong

- Coal Shovel on car 1 with Steam Hammer behind it: 12 a turn from two cards. It killed the Act 1 boss by itself (r2 [89]).
- Highball onto a Drag-stalled heat train (r2 [103]).
- Killing the Hook Car (r2 [68]).
- Laying a curse as a decoy car.
- Dining Car played as a free draw 2.
- Rivet Gun's spill-over hit (r2 [153]).
- Every boss and elite threatened from turn 1, and each foe gained Strength every turn. Waiting was never safe in my play (LN180, LN74, LN289's "waiting cheap" not seen).
- Every turn had a decision even with the engine running: play or lay, which car to protect, and when to highball (LN224).

## What felt flat

- The starter's cars, 2 a turn. They need three fires to pay back, and they rarely get them.
- The Act 1 hard fight costs 37 to 51 of 80 health with a starter deck.
- Three flatcars all game. I never saw a way to add one, and one of the three is the berth's.
- Act 2's forced days.

## Late notes

Read at start, at each notes append and before finishing: 47 rows, unchanged. Rows placed on T5 (LN287, LN288, LN289) are answered in the forks section. My result lists every row.

## Done and open

Done:
- Two whole runs on Hard, logged turn by turn in the notes file.
- Every fork read from play.
- 15 findings.
- Two asks filed to the harness: `T5-lead-id` and `T5-standing-word`.

Open:
- Every finding above. I change no code.
- The fork readings are from two runs and need the job's numbers beside them.
