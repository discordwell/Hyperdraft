# T5 r2 p0: looker-screen

Stage T5 (probes) of `only-skating`, round 2, a look-fix round. My lens is the screen at every size of the size grid,
with every control and every state shown. I changed no code.

- **Lane:** gameplay (`yard-trunk-lanes/only-skating/gameplay`) at `78c6c7500`, the trunk merged over the T5 r1
  checkpoint. Its tree was clean from start to end.
- **Scratch:** `yard-trunk-lanes/only-skating/scratch/T5/r2/p0/looker-screen/`, called `scratch/` below. Every command
  below runs in the lane's `yard/` folder.

## What the screen is at T5

`game.json` names no client. `node loops/facts.ts --game only-skating` stops with "only-skating has no client", so the
size grid (1024x768 to 2560x1440) cannot be walked. T7 builds the client. The screen a player meets now is the text
game (`pnpm play:session`), and I read that.

- **By hand.** A Hard session on dev seed 1035003 (`scratch/run1`), its two ends of turn 1 played apart (`run1a` rode,
  `run1b` landed), and typed commands: good ones, malformed ones, short forms, and commands the menu leaves out
  (`probe1` to `probe3`).
- **Whole runs.** 11 runs on dev seeds 1035010 to 1035087: greedy on Hard (6) and Regular (2), the first-time player
  on Hard (3), random on Hard (1). 3,694 screens in `scratch/runs/`. `scratch/lines.py` folds every line to its form
  (`scratch/forms-*.txt`).
- **Chosen fights.** `scratch/fight.ts` plays one fight by a typed script: the 720 let-off owing two gifts, a bare
  debt's Bailiff at a boss, the last boss owing three, the Forewarned masks with and without Hold, Penance.
- **Chosen stops.** `scratch/drive.ts` plays greedy to a screen, then a script: the stash left before the gods are
  answered, and a Rest where both gifts are taken.
- **A count.** `scratch/incoming.py` holds each screen's "Incoming" against the health the foes' turn then took.

Every run held one worker-lock slot.

## The gate, part by part

My lens moves no check. The last gate (`run/verdicts/T5.json`) reads `content.counts-explained` failing on Ridden
("a person plays a run and does not see what it is for"). Findings S1 and S12 are what the screen does to that count.

## What holds on the screen

- Every control the menu lists works by its number, its name or a short form ("ride", "4", "land on 2"). "End turn"
  with a line open is refused in the game's words: "Your line holds 6: land it on a foe, or ride on."
- "Ride on" is never listed with an empty line, nor while Grabbed or Whistled (0 of 254 such screens).
- A landing's number is what it deals (promise 3), and the rest of a felled foe's share now goes on, and is told
  ("Trooper 2 is hit for 19").
- The 720 shows as it builds ("Lands for 32 (line 8 ×4, a 720)"). The let-off says the owner's line word for word,
  and the screen then lists the gift as "Yours for good" (LN263, LN264).
- The boss lists every debt still to come and what the next Bailiff is ("a Bailiff (60 health, hits 18) still to
  come").
- Round 1's mends show: the stash's gift is not on Act 1's first card screen, five half turns read "a 900", a fight
  screen names the gifts owed, and the top bar counts debts.
- No screen names Trazyn, the Orks, the Imperial Guard, Chaos or any other name that belongs to others.

## Findings

"Again" says how to see it. "Cause" names the path. "Test" says what the regression test must hold. Nothing here is
fixed.

**S1 (worst 3). Before she chooses, the fight screen shows only what riding on costs, unlabelled, and never says a
ride would bail.**
- **Shows.** With a trick in the line, every intent and the Incoming line are the ride's numbers: "(counts its Ridden
  +2 by then)" on each foe that hits before the ride would bail, and the bail's own numbers after it. What a landing
  would cost is never shown, and "Ride on" never says the line would be lost.
  - A 540 and a Frontside 180 against three Pressed Men: "Incoming: 22, 20 after Block". The 720 fells two foes and
    she takes 4.
  - Block 10 against two Long Masks: "Incoming: 22, 12 after Block". She rides, and Long Mask 1's hit of 12 bails the
    line. Nothing before the choice said so.
  - In 11 whole runs the Incoming after Block was what a landing then cost in 255 of 673 landings. It overstated it
    in 418. It was right on all 59 rides and all 32 plain ends.
- **Why it matters.** Land or ride is the turn's one choice (promise 2). The screen gives one side's price as if it
  were the turn's, and hides the risk the mechanic is built on (promise 9). This is part of why riding is rare
  (LN350): from the screen a ride and a landing look the same price, and the bail comes unannounced.
- **Again.** `node scratch/fight.ts a1-sacks five_forty,five_forty,five_forty,frontside_180,frontside_180,frontside_180,brace,brace - nerve,speed 1000003 70 "play 540;play Frontside 180;Land on"`.
  `node scratch/fight.ts a3-masks starter - - 1000003 70 "play Brace;play Brace;play Ollie;Ride on"`.
  `python3 scratch/incoming.py scratch/runs/*.txt`.
- **Cause.** `games/only-skating/mechanics/line/payload.ts` `noneOf` makes the ride the screen's `none`, and core's
  forecast (`packages/core/src/plan.ts` `endTurnPlan`) is drawn for `none` alone. Core can already plan any payload.
- **Test.** With a line that a hit would bail, the fight screen names the bail on the ride, and shows what each end of
  the turn costs (a landing's Incoming apart from the ride's). After a landing the health taken is the landing's
  shown number.

**S2 (worst 2). A bail and a spent Hold are told before the hit that causes them, with a garbled line.**
- **Shows.** "Sister of the Stair 1's Ridden ends." / "Sister of the Stair 1: Sister of the Stair 2's Ridden ends." /
  "Bail: the line of 12 is lost." / then "Sister of the Stair 1 hits for 5 and you take 5.", a hit that still counts
  the Ridden just said to have ended. "Hold keeps the line: 0 Hold left." comes before "Long Mask 1 hits for 12". In the
  walked runs 5 of 6 Hold lines and the one bail came before their hit.
- **Again.** `node scratch/fight.ts a1-first-bell starter - - 1000003 70 "play Brace;play Ollie;play Ollie;Ride on"`.
  Add `slate_grip_tape` as the parts to the a3-masks line in S1 for the Hold.
- **Cause.** `games/only-skating/mechanics/line/ride.ts` `lineStep` and `bail` emit inside `beforeBlock`, before core
  emits the hit. The prefix "X:" is the narration's actor mark (`packages/protocol/src/narrate.ts`).
- **Test.** A ride bailed by a hit narrates the hit, then the bail, and no line carries a second foe's name after
  another's colon.

**S3 (worst 2). The gods' offer says "Walk on (nothing owed)" after a gift is taken, and taking a gift says nothing.**
- **Shows.** At a Rest, "Grip (a debt)" is taken: no line follows, the top bar reads "debts: 1", and the offer still
  lists "Walk on (nothing owed)". On the board after the stash the offer sits as "Walk on (nothing owed)" beside
  "go to 2a (Fight)", where it walks nowhere: it only ends the offer.
- **Again.** `node scratch/drive.ts hard 1035024 "you stand on [0-9]+[a-d], Rest\)" "Grip;Nerve;rest"`.
- **Cause.** `games/only-skating/mechanics/debt/hub.ts:128` (`WALK`, price "nothing owed" always); taking a gift
  emits no narrated event.
- **Test.** After a gift is taken, the offer's way out does not say "nothing owed", and the step narrates the gift and
  the debt it opened.

**S4 (worst 2). The offer's price is the same for the first gift and the fifth.**
- **Shows.** Every gift reads "The debt: its Bailiff comes for it at the boss, or after a bail, and while you owe, a
  turn they hurt you leaves you Winded, a card short." whatever she owes. Promise 16 makes each Bailiff half again
  bigger for each other debt (round 1's fixer: a third debt costs 7.5 times the first). The map screen shows only
  "debts: 2", not which gifts or what the next Bailiff would be. LN262 asks that the power always costs later, and
  LN324 that taking everything is the worst way to play. A person needs to see the growing price at the offer.
- **Again.** The S3 command: the Nerve line is the same before and after Grip is taken.
- **Cause.** `games/only-skating/mechanics/debt/hub.ts` `debtCost` (lines 117 to 122).
- **Test.** With one debt owed, a gift's offer line states the Bailiff it would bring at the boss (health and hit), and
  that number grows with each debt owed.

**S5 (worst 2). The scene that brings in the stash and the gods' gift plays after both.**
- **Shows.** After the stash is chosen or left, the map opens on Velvet: "The stash is under the rail. Take one,
  everybody does." and the dark gods: "Take the wrapped one. You can pay us later." The stash screen showed no
  wrapped thing. It showed two parts and "Speed (a debt)". Round 1 left this open (triage 15).
- **Again.** `node scratch/drive.ts hard 1035010 "^The stash under the rail" "leave them"`.
- **Cause.** The home scene is a row scene (`games/only-skating/content/map.ts` `SCENES`, slot `office`), played on
  the next row after the stash. The stash's screen words are `content/index.ts:187`.
- **Test.** The stash's scene lines come before its choice, and the gift the gods name is the one the screen lists.

**S6 (worst 2). A felled foe "takes" the whole landing, and the rest is told again on the next foe.**
- **Shows.** "Bailiff is hit for 30 and it takes 30." on 20 health, then "The Pay Wagon is hit for 10". "Lord Alabaster
  is hit for 48 and it takes 48." on 20 health, then "Bailiff is hit for 28". The line tells 30 and 48 where 20 went to
  each foe. Round 1 left this open (triage 17).
- **Again.** `node scratch/fight.ts a1-boss ask_them,ask_them,ollie,ollie,ollie,ollie,ollie,ollie - - 1000003 70 "play Ask Them;play Ollie*;Land on Bailiff"`.
- **Cause.** `games/only-skating/mechanics/line/landing.ts:161` deals all of `left` to each foe in turn. The narration
  says "takes" for what passed Block, not capped at health (`packages/protocol/src/narrate.ts` `reachedLine`).
- **Test.** A landing that fells a foe and goes on tells, for each foe, health taken that adds up to the landing.

**S7 (worst 2). Penance reads as one hit that grows. It is two hits, and a bail is decided per hit.**
- **Shows.** "intends Penance: hits 1 more for each trick you played this turn and 3 damage". With Block 5 and two
  tricks she rides: "Sister of the Stair 1 hits for 4: 4 into Block", then the 5 bails the line. The first hit's number
  is never on the screen.
- **Again.** The S2 command.
- **Cause.** `games/only-skating/mechanics/line/foes.ts:159` (the words) against `penance` at line 304 (its own hit).
- **Test.** Penance's intent names two hits and the number of each.

**S8 (worst 1). Each act's seam prints its scene key.**
- **Shows.** "[scene/a1-close] Scuff: ...", "[scene/a2-open] Nibs: ...", and so on at every seam (9 runs). Each two
  lines of a scene are a picture, and every picture of a scene carries the same key, so the key names no picture.
  beast's T5 r2 looker found the same (its S8).
- **Again.** `scratch/runs/run-hard-greedy-1035010.txt` lines 3143 to 3148.
- **Cause.** `games/only-skating/content/map.ts:122` (`panel: \`scene/${key}\``); `packages/protocol/src/narrate.ts`
  lines 629 to 637 print the panel.
- **Test.** No narrated line of a seam holds "scene/".

**S9 (worst 1). A fight's closing line has no speaker.**
- **Shows.** "Sorry, Sister!", "Eat something else.", "I'd have ridden it too.", "Tell him I said no." and seven more
  stand alone between "Fight won on turn 5." and the coin. Round 1 left this open (triage 17).
- **Again.** `scratch/runs/run-hard-first-1035066.txt` line 771.
- **Cause.** The game's words set no `toldBy` (`games/only-skating/content/index.ts`; `narrate.ts` "told").
- **Test.** A case's closing line names its speaker.

**S10 (worst 1). The seize line names a Wright whoever seizes.**
- **Shows.** "A trick is seized from her discard pile until its Wright falls." when The Walking Cathedral seized. The
  fight screen says "held by The Walking Cathedral".
- **Again.** `scratch/runs/run-hard-greedy-1035010.txt` lines 1057 to 1075.
- **Cause.** `games/only-skating/mechanics/line/foes.ts:299`.
- **Test.** The Cathedral's seize narrates the Cathedral.

**S11 (worst 1). A stop dealt as it is entered is mostly a fight already named elsewhere on the map.**
- **Shows.** 15 of the 16 unnamed Fight stops entered dealt a fight the same map named at another stop. On seed
  1035010, 4c dealt "The Holy Stair", also at 5b. A player planning a route cannot tell the unnamed stop is that fight.
  No run fought one twice in an act.
- **Again.** `scratch/runs/run-hard-greedy-1035010.txt` lines 1 to 60 of the first map, against "go to 4c".
- **Cause.** The `again` kind in `games/only-skating/content/map.ts` deals from the act's follow-ups and its plain
  pieces, the pieces already on the map included. Ask `T4-follow-marks` covers the missing marks, not this.
- **Test.** A stop dealt as it is entered never deals a case that stands named elsewhere on the same map.

**S12 (worst 1). "Ridden" names two numbers and a third by then.**
- **Shows.** "Rides on with 12 in the line: Ridden 1, every hit on you is 2 more." beside each foe's "Ridden +2", and
  the intent's "(counts its Ridden +4 by then)". The band `content.counts-explained` fails on Ridden.
- **Again.** Any riding line: `scratch/runs/run-hard-first-1035066.txt` lines 653 to 673, the screen after "[24] Ride on".
- **Cause.** `games/only-skating/content/index.ts:128` (the status) and `mechanics/line/words.ts`.
- **Test.** One fight screen calls one number Ridden.

**S13 (worst 1). Smaller words.**
- The Pay Wagon's note: "its hits are 1 more for each stack: the coin it has taken from you" (`mechanics/line/foes.ts:47`).
- "The Bailiff is beaten. The debt is paid, and he takes its gift with him." for a debt with no gift (the S6 command).
  "You owe the gods 3 debts: a debt with no gift, a debt with no gift and a debt with no gift." "You owe the gods one
  more debt: 1 now."
- "you" and "she" for the hero on one screen: "Sand: her next landing", "She is grabbed: she cannot ride", "10 of her
  coin into the strongbox" (`foes.ts:314`).
- A seized trick is counted as "Exhausted: 1", a word the game uses nowhere else.
- "[cannot play: You are Roped: no grinds this turn.]" (capital and stop, unlike every other refusal).
- The map's "Ahead" says "Boss, 60 coin and a card"; every boss also gives a part ("Part, drawn at random").
- Row 9 offers two to four Rests that all lead to the boss: "1. go to 9a (Rest) 2. go to 9b (Rest) 3. go to 9c
  (Rest)" is one choice. Round 1 undid its mend (triage 18).
- "Take a Bite: 10 damage and mends 3" does not say who is mended. "Gun Crew (Its cannon hits 2 more each time round
  its moves)".

## Still as round 1 left it, filed elsewhere

- A typed landing with a wrong number runs the listed one: "Land on Sister of the Stair 2 for 99" ran "for 6" (ask
  `T5-land-match`).
- The map shows no party or spot for a fight (asks `T2-party-mark`, `T4-follow-marks`; LN361 at A1).
- The fix list at a Rest has no way back (ask `T5-fix-back`). Scout the Spot takes for her (ask `T4-pick-shown`).

## Not this stage's

- The run opens in its first fight with no Act 1 card or intro, and the win and the loss are one line each, with no
  run summary of the bargains (`bible/screens.json`, "Death and victory"). The manifest names no story yet (T7).
- "Gristle the Cook" is still the name on screen (LN282, T7).

## Done and open

Done: the text game read in 11 whole runs, one hand session and 9 chosen fights and stops; 13 findings with where they
show and how to see them again. Open: all 13 findings, for the fixer. The size grid waits on T7's client.
