# A1 r1 p0: unit-6-examples-foes

Stage A1 (rules and engine) of `last-train`, round 1, unit examples-foes of the architect's plan. Lane: the gameplay
lane of `last-train`. My one path: `yard/games/last-train/examples/foes.ts`. It is uncommitted, as the brief says.

**In one line.** The 13 foe examples the architect's header owes are written as core `ModuleExample`s. Each plays a
fight of the pack on Regular through the real `step`. All 13 pass in the lane through `test/examples.test.ts`.

## The examples

Each one plays a fight of the pack with its deck dealt in a stated order. A reshuffle, where an example reaches one, is
stated too. Checks read what the player sees: health, Block, a foe's health, intent and incoming, the train's view
(`flatcars.<n>.sits`, `boarded`, `card`, `drag`, `hook`, `named`, `built`), and the train's events of the last action.

| Example | Rule | Promise | Fight | What it shows |
|---|---|---|---|---|
| boarder-sits | train.sit-out | 6 | a1_rustlers | The Rustler boards the rear car. That car sits out the next pass, and the car ahead fires (`run:1`, Block 0). |
| drag-two | train.sit-out | 6 | a1_gate | The Yard Bull lays 2 Drag. Of three cars, flatcars 2 and 3 sit out and flatcar 1 fires (Bull 40 to 38). |
| aim-aboard-first | train.aim | | a1_rustlers | The car hits the Heeler alongside while no foe stands on a car. Once the Rustler boards, it hits him. |
| aim-played | train.aim | | a2_town | The car hits the model ahead, not the Town alongside. A Headbutt aimed at the Town hits the Town. |
| ahead-lays-drag | train.foes | | a2_gang | Each Spike the Line lays 1 Drag. The Drag goes 0, 1, 1, 2, and the one car sits out under it. |
| alongside-hits-car | train.foes, train.car-hit | | a1_heelers | Both Heelers name the rear car. The first Nip (9) meets 2 Block, the car takes 7 and goes to the discard pile. The second finds no rear car and hits Daisy for 9. |
| aboard-boards | train.foes | | a3_coyotes | Two Coyotes board at the back: the first boards the rear car, the second the car nearest it. Neither car fires. |
| hit-held | train.car-hit | 12 | a1_inspector | The brand hits the car he stands on for 16, and 16 Block holds all of it. The car stays and Daisy loses nothing. |
| hit-past | train.car-hit | 12 | a1_inspector | The same 16 against 5 Block: 11 get past. The car takes 10 and goes to the discard pile, and Daisy takes 1. |
| hook-takes-rear | train.leaves | | a1_hangman | The hook takes the rear Brace, so the engine has 2 Strength and its intent shows 7. When the Hook Car falls the Brace drops into the discard pile, Strength 1, intent 6. |
| smoke-lifts | train.smoke | 19 | a3_drovers | The intent is hidden, then shows once a Headbutt hits. The next turn the car's pass hits first and it shows. Under 1 Drag the car sits out, nothing hits, and it is hidden again. |
| town-falls | train.end | 20 | a2_town | 20 Heat from Coal Shovel+, Bellows+ and Runaway Boiler+. Firebox Blast+ deals 80 to the Town while its model stands. `sendOff:1`, and the fight is won. |
| cars-home | train.end | | a1_hangman | The Brace is hooked, the engine falls to Firebox Blast+, then the Hook Car falls. After the win the coupled Headbutt and the hooked Brace are both in the deck (`inDeck`). |

Each example breaks when its rule breaks. I planted each break below in a scratch copy of the lane, and an example
failed every time:

- boarders do not sit out: boarder-sits, aboard-boards, hit-held;
- Drag ignored: drag-two, ahead-lays-drag, smoke-lifts;
- a boarder not first in the aim: aim-aboard-first;
- a car hit passes whole to Daisy: alongside-hits-car, hit-past;
- a car knocked loose with nothing past Block: hit-held;
- the hook's Strength kept: hook-takes-rear;
- the smoke kept after a hit: smoke-lifts;
- the models left standing: town-falls;
- the hooked card not dropped: hook-takes-rear;
- fork F6's arm `run`: cars-home;
- fork F4's arm `hold`: alongside-hits-car.

## Found for other units

- **train.leaves says less than the game does (L52).** The sentence is "A car leaves the train only when it is knocked
  loose, hooked, or uncoupled by a card". The Devil's Reach is a fourth way: it pulls a car off to the discard pile
  (`mechanics/train/foes.ts` `pull`, through `run.ts` `leave`). A scratch probe on a3_devil showed it on turn 3: events
  `[pull:0@0/Butt, run:0]`, and flatcar 1 free. The sentence is `mechanics/train/words.ts` `trainRules` (unit words)
  and `bible/rules.json` (unit rules). None of my examples plays the Devil, so the mend and its test belong to those
  units.
- **Edges the rules unit's sibling-edge measure can use.** Each is seen in an example:
  - A hit on a named car that left earlier in the same foes' turn lands on Daisy (alongside-hits-car).
  - The Inspector stands on no car once his car is knocked loose, and his next "on the car it stands on" says it hits
    Daisy (hit-past).
  - A second boarder takes the nearest car with no foe on it (aboard-boards).
  - Drag past the cars sits every car out (ahead-lays-drag: Drag 2 on one car).
  - train.aim names no case for a foe that stands on no car with no foe ahead or alongside. The cars hit him (the
    Inspector before he boards, hit-held turn 1). The Rustler, before he boards, is hit after the Heeler alongside
    (aim-aboard-first). So "a foe aboard" in the sentence means a foe standing on a car, and the fallback is unsaid.
- **The damage preview (LN446).** I compared the screen's incoming-after-Block with what Daisy then lost on the 22 ends
  of turn in these examples. They are equal on 16 and differ on 6. On each of the 6, a car laid that turn gave Block at
  the whistle, or Runaway Boiler took health as the turn ended. The end's forecast (`forecastWork`) carries both. The
  incoming line cannot, before a payload is picked. On a car hit the line is exact: hit-past's "16, 1 after your Block
  and cars" is what lands. I filed no ask: a defect here would be the screen's, and the forecast has the numbers.

## Verification

- `test/examples.test.ts` in the lane: all 13 foe examples pass, with 42 of the 45 examples there. The 3 failing are the
  stop examples (`pick-up`, `pick-up-cap`, `offer-pays`), which wait on the chart and core-stops units.
- `tsc -p games/last-train/tsconfig.json`: no error in `examples/`. Its one error is in `test/rules-file.test.ts`
  (unit rules, in progress).
- The text game plays an example from its setup: `pnpm play --game last-train --example hit-past` plays to "The Brand
  Inspector hits for 16: 5 into Block, 10 taken by your car, and you take 1."
- I did not run `pnpm game --game last-train` (the integrator's loop) or the stage gate. Neighbours are still writing the
  lane.

## Decisions

- **hit-held and hit-past are built on the Brand Inspector's brand (16, turn 3), not the header's "hit of 8 at Block 8,
  and at Block 7".**
  - Evidence: no foe hits a car for 8 on the first turn that it can. The Heeler's Nip is 9 by then (its ramp).
  - A hit within the Hold leaves Daisy nothing, so promise 12's "Daisy takes the rest" would show as 0.
  - At 16 against 5 Block the car takes 10 and Daisy 1.
  - The alternative: a1_heelers at Block 9 and 8.
  - To overrule: rewrite the two examples on a1_heelers. The header in foes.ts says what they owe.
- **aim-played is played on the Company Town.** The car hits the model ahead, and the played Headbutt hits the Town.
  This also shows ahead before alongside, and it is promise 18's answer to the models.
  - The alternative: a Headbutt aimed at the Heeler in a1_rustlers.
- **cars-home uses the Hangman fight.** It shows a coupled card and a hooked card. It checks them with core-stops'
  `inDeck`, which reads the run's deck.
  - The alternative: a one-foe fight that shows only the coupled card.
- **No check reads a foe's, a move's or a model's name, or an intent's text.** Unit words is renaming them (T7-cold-words:
  Spot Check already reads "climbs onto"). A shown or hidden intent is checked by `incoming` and by "none". The hook's
  card name is read from `KINDS`.

## Open

None of my own.

## Left

- The train.leaves sentence and the Devil's pull: units words and rules (above).
- The final promise table and the three measures are unit rules' work. My rows: promise 6 (boarder-sits, drag-two),
  12 (hit-held, hit-past), 19 (smoke-lifts) and 20 (town-falls), each run by `test/examples.test.ts`.
- No art handoff: the change adds, renames and drops no card, relic, foe or place.
