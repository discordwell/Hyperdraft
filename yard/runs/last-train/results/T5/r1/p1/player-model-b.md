# T5 r1 p1: player-model-b (a model player with the engine's tools, playing to win)

Two whole runs on Hard through `pnpm play:session`, built arms, in the lane at f4a2596dd. Logs, `report.json` (both pass
`play:session check`) and the arm replays are in the seat's scratch folder (`run1`, `run2`, `probe-*`).

| Run | Seed | Reached | Ended | Lines |
|---|---|---|---|---|
| run1 | 101 | Act 1 boss | Lost, turn 7, Hangman Express at 11/83 | 83 |
| run2 | 202 | Act 3 boss | Lost, turn 8, the Devil at 20/187 | 268 |

Seeds 101 and 202 lie outside all three seed pools (dev starts at 1,000,003). They are not frozen seeds, and they are
not the job's dev seeds either.

Run 2 beat both elites, the Hangman Express and the Company Town. The census's strongest player wins 0 of 200 runs and
its wider player 0 of 200 (`lab/player-cause.json`, verdict "trusted").

## Mechanic actions

| | run1 | run2 |
|---|---|---|
| Whistles (turns) | 20 | 61 |
| Cards played | 55 | 178 |
| Cards laid | 12 | 14, plus 9 free berth couplings |
| Highballs | 2 | 7 (2 ended a boss: [92], [182]) |
| Lays that were a sponge or a Drag soak, not engine | 4 ([3], [33], [49], [20]/[23] held with Block) | 6 ([19], [26], [117], [136], [223], [248]) |
| Damage cars took for Daisy | 25 in 2 hits | 124 in 11 hits; Daisy took 329 |

The engine I built both times was a Heat car ahead of a Steam Hammer. Coal Shovel or Hot Box at 1, Hammer behind it,
gives 12 a turn. Lay plus highball fires a newly laid Hammer twice: 24 for 3 energy.

## Surprises

- run1 [38] and run2 [26]: "The Brand Inspector hits for 16: 16 taken before Block, and you take nothing." A 1-cost
  Brace laid under his opener's boarding took the whole hit.
- run2 [223]: "The Drovers hits for 26: 26 taken before Block, and you take nothing." Ear Tag laid for 1 took it.
- run2 [71]: "The Hangman's hook takes Steam Hammer from flatcar 3." The Third Berth card is the rear car, so the hook
  takes it on turn 1.
- run2 [77]-[79]: killing the Hook Car gave the Hammer back and took the Express from Strength +6 to +3.
- run2 [136]: "Repossessor hits for 10: 5 into Block, and you take 5." Ear Tag laid on car 3, where he had boarded,
  did not take Tag the Car. The boarder had left with the knocked-loose Hammer.
- run2 [182]: the newly laid Hammer fired at coupling and again in the highball: "Car 2 fires: 12 damage." twice.
- run2 [93] and [183]: each act's start healed to about 75 (51 to 77, then 14 to 73).
- run2 [267]: Sixty Miles an Hour on turn 8 was "22 damage twice" ([268]).

## Turns with one plain choice

- run1 [12]-[14]: five Braces against a bull at 2 HP. All I could do was block.
- run1 [81]-[83], run2 [261], [267]-[268]: a hand of 3 or 4 Cinders after a highball, with 1 or 2 live cards.
- run1 [3]-[16], run2 [94]-[113]: under Drag 2 to 4, every lay sat out, so these were hand fights.
- run2 [212]: energy 0. My own batch error.

## Rules read twice

- Drag: "the rearmost N coupled cars sit out". It makes the rear flatcar (the Third Berth's) the worst place for an engine car.
- The bracket: a car hit takes the car named as the foes' turn begins. Read again at run2 [136].
- "Brand the Car / Tag the Car (on the car it stands on)" when the boarder stands on nothing: it hits Daisy (run1 [42], run2 [30], [140]).
- Third Berth: "couples there free after your first draw". The berthed card fills a slot of the opening hand (run2 [231]: a 3-card hand with two berths).
- Long Siding: "two more flatcars, past the cap of eight". It gave 5 at once. The header still said 3 (run1 [46]-[83]).
- Highball: one Cinder for every car that ran. At 4 cars that is a whole hand (run1 [81]).

## Forks: the arm my play favours

| Fork | Arm | The turns |
|---|---|---|
| first-fire | at-coupling | Run2's wins rest on it. Replayed under next-run, the same keys leave the Express at 5/83 on turn 9 at 32 HP, not dead on turn 8 ([92]). Lay plus highball at [182] does 12, not 24, so the Town lives with me at 11 HP against 30 a turn. It is also what makes a mid-fight lay pay the same turn. |
| highball | two-and-cinders | 9 highballs in 81 turns. 6 did not end the fight: 7%, under the third the direction wants. Each was a real choice: damage and clearing Drag now, against a Cinder hand next turn. At 1 energy, laying Hammer plus highball beats every card, and I would take it on most turns with a Hammer and Heat. That arm fails the measure. |
| plays-itself | neither: no evidence | No fight came near playing itself in 2 runs. The train never had more than 3 flatcars (see F2). Berths sit at the rear (F3). |
| car-hit | loose, but both arms keep F1 | Replayed under hold: the Hammer survives the Committee Man's 7 (Hold 10), so Tag the Car hits the car, not Daisy (10 saved at [136], 2 at [122]). Hold makes every sponge stronger. Neither arm passes any of a car hit to Daisy. |
| dining-car | as-worded, weak evidence | Taken once (run1 [59]), passed once (run2 [66]: flatcars were full of Heat cars). It is not picked over other jade cards when flatcars are the limit. |
| hook | for-fight | The hook took a non-starter (the berthed Hammer, run2 [71]). Killing the Hook Car undoes it ([79]). The +3 Strength a card is the price. for-run behaves the same while the engine stands (record.ts `dropHook`). The replay matched every line. |
| stacking, chain, hopper, armour-plate, flying-switch | no evidence | Never drafted two deck-manipulation cards, a Works card, an Ash payoff or Armour Plate. Flying Switch cost 250 at the only shop it appeared in (run1 [28]). |
| town | none | Semaphore on the Town ([164]) sent every train hit to it. Killing a model when two stood turned shelling into building ([166]). The fight ended on turn 8. Under carry, the Hammer's 12 on a 4-HP model ([159]) would have spilled over. |

## Findings

**F1 (worst 3). A car hit never reaches Daisy, whatever its size, under both car-hit arms.** `foes.ts` `carHit`:
Block takes its share, then "the rest falls on the car" and Daisy takes none of it. The intent shows which car, so a
1-energy dead card answers any car hit. Ear Tag is the Hard curse and a Cinder can be laid for 1, so a highball's
Cinders and Hard's penalty become sponges. Examples: Brand the Car 16 (run1 [38], run2 [26]), Drovers 26 (run2 [223]),
Drovers 20 ([212]), Pry 9 ([52]). Cars took 124 in run2. Theory: the Alongside and Aboard marks deal most of their
threat as car hits, so a junk car removes it; the player pays one card a hit. Test: replay run2 with the excess past
the car's Hold carried to Daisy, and read the Alongside fights' health lost. The rule's other half, "Daisy takes none
of it", is the synthesis's 3.7 decision, so the fixer reads LN141 and LN154 against it.

**F2 (worst 3). The played game never gives a Pick-up, so the train stays at 3 flatcars all run. The forks job's
runner grants four.** Run2 reached the Devil with "train: 3 flatcars" ([245]). `players/record.ts` `PICK_UPS`
grants 4 Pick-ups (Act 1 after the first and second wins, Acts 2 and 3 after the first), and `forks.ts` plays them
in every plain plan. The census, growth, strength and boss readings play the pack, which has none. So the fork numbers
(plays-itself, every-flatcar-against-half, LN280) are read on a 7-flatcar train the game does not give, and the other
readings on a 3-flatcar train. The Pick-up stop waits on the harness's open asks `T2-scene-stop` and `T2-herd-count`.
Until then, plays-itself cannot be reached in play, and one of the four growth systems is missing.

**F3 (worst 2). The Third Berth's flatcar is the rear car of a 3-flatcar train.** Every rear move takes the berthed
card first:
- the hook on turn 1 (run2 [71], +3 Strength);
- Drag every Rail Gang and Devil turn ([94]-[113], [252]);
- the Rustlers' boarding ([54]), the Outriders' shots ([193]) and the Coyotes' boarding ([234]);
- the Committee's front-car hit while the Hammer was the only car ([133]).

With F2, the fitting is a liability in every fight with a rear mark. Theory: the berth is meant as an earned head
start, but its place is the most exposed one. Test: berth at flatcar 1 (or the front flatcar), and read the berthed
card's fires by fight.

**F4 (worst 2). The harness's players are the cause, though player-cause reads "trusted".** Both widths win 0 of
200. A model player wins through 2 of 3 acts on the second try, using plays a person sees at once (LN90):
- lay a junk car where a named car hit will land;
- put the Heat car ahead of the Hammer;
- Semaphore on the Company Town;
- follow the elite early, take water late;
- finish with lay plus highball.

Theory (inferred, not traced in the bot's logs): a wider beam on the same prior adds none of these, so both widths
lose alike, and the reading wrongly clears the player. Until the players win through (`players.wins-through`), the
census's dud verdicts are untrusted. That covers Salvage Crew, Mail Car, Dead Man's Switch, Armour Plate and the rest
(LN85, LN86).

**F5 (worst 2). The Devil's ramp is a clock that ends on turn 8.** He gains 2 Strength a move, and the fourth move
hits twice: 28 on turn 4, 44 on turn 8 (run2 [259], [268]). With 187 HP on Hard, a 3-flatcar Heat deck dealt 167 in 7
turns and lost at 20. Reading for the boss band, not a defect by itself (LN74 allows a hard clock). With F2 fixed,
the same deck would have more cars.

**F6 (worst 2). The Act 1 elite costs a starter deck about 40 HP.** The Brand Inspector has 80 HP and +1 Strength a
move, and hits 13 to 20. The fight lasts 7 to 8 turns: run1 58 to 30, run2 75 to 35. The decoy trick works once,
because his boarding is an opener and later Brand the Car hits Daisy (run2 [30], [38]). Against the owner's
"expert walks Act 1", the first elite is the act's steepest step. Reading for the A3 tuner.

**F7 (worst 1). Narration of a car hit puts the car before Block.** "Heeler hits for 9: 8 taken before Block, 1 into
Block" (run2 [58]). The code spends Block first and the car takes the rest. The game's words can set core's
`takenAfterBlock` (core `text/words.ts`) to read "1 into Block, 8 taken by the car".

**F8 (worst 1). Typed two-card or lay-and-highball whistles are logged by key.** Examples: "endTurn:12@2:hb" (run2
[182]), run1 [70], run2 [81] and [159]. Ask `T5-typed-whistle-name` (harness, `packages/players/src/session.ts`).

**F9 (worst 1). Small screen words.**
- The run header says "train: 3 flatcars" with Long Siding's 5 (run1 [46]).
- A coupled Hot Box+ shows on its flatcar as "Hot Box" (run2 [159]).
- An intent "(on the car it stands on)" names a car when it will hit Daisy (run1 [42], run2 [30], [136]). The Incoming
  line is right.

**F10 (worst 1). The pool repeats.** Offered across run2: Steer Into It 3 times, Dead Man's Switch 4 times, Stoker's
Pride 3 times, Steam Hammer 6 times. Both boss rewards offered 3 of the same 4 rares ([93], [183]). This confirms
LN363.

## Strong and flat

Strong:
- A Heat car ahead of Steam Hammer: 12 a turn for 2 energy once.
- Lay plus highball: 24 for 3 energy.
- Junk cars as sponges (F1).
- Semaphore against the Town.
- Killing the Hook Car.
- Hot Box and Hot Box+: Heat and Block in one card.
- Rivet Gun+.

Flat:
- Coupled starters: 2 a turn.
- Ash cards with no Cinder source: Clinker's Rake, Ash Hopper, Blowdown and Open Her Up were offered 7 times and never
  worth a pick.
- Runaway Boiler and Stoker's Pride in a deck with spare Heat.
- Dead Man's Switch's Played face, which knocks loose the rear car, the berth.
- Bigger Whistle on a 3-car train.
- Both boss rare offers: skipped.

## LN280's four numbers, from play (direction, not size)

1. Payback turn:
   - Coal Shovel plus Steam Hammer laid together pay back at the whistle they are laid (12 at coupling, run1 [70]).
   - Brace and Headbutt coupled (2 a turn against 5 or 6 played) pay back on the third run.
   - Hot Box+ coupled pays back on the third run too.
2. Plays itself: never reached in 2 runs, 17 fights.
3. Later turns that differ from doing nothing: every turn I played had a better play than nothing. Every one was a hand
   play.
4. Every flatcar against half: not readable. The train was 3 flatcars all run (F2).

## Late notes

| Rows | Read as |
|---|---|
| LN212, LN214, LN215, LN218, LN223, LN224, LN280, LN287, LN288, LN289 | Taken: read in play above. |
| LN219, LN220, LN277, LN286, LN363 | Taken as observed: all four marks, all three bosses, Rail Gang's race as Drag and growing hits, the hook, model and last-run counts shown, no Pick-up ever reached, repeats. |
| All others | Not mine: placed at other stages. |

## Done and open

Done:
- 2 whole runs on Hard, both `report.json` valid.
- 5 arm replays of run2 by keys.
- Forks read from play.
- Findings F1 to F10.
- One ask filed: `T5-typed-whistle-name`.

Open:
- F2 waits on `T2-scene-stop` and `T2-herd-count` (harness).
- F1, F3, F4, F5, F6, F7, F9 and F10 go to this stage's fixers and A3.
- No play evidence for the stacking, chain, hopper, armour-plate or flying-switch forks.
