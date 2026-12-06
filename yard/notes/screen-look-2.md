# Screen look 2: a second independent look at the combat screen (2026-12-04)

The goal of the screen is the owner's (BRIEF 5.4): combat read by eye, an intent as a symbol and a number, statuses under each character, a slight tooltip, people where their action puts them, a bystander plainly out of the fight, no timer, and a screen that shows exactly what the rules will do, because the owner will not playtest. This look tests the screen as T0, T1, T2 and E2E left it, at `083f4895`, without trusting its builders. Nothing was fixed.

Labels: **measured** (read off a run or file named here), **inferred**, **guess**. Shots are in `packages/client/shots/v2/look2/` (gitignored, like the rest of `shots/`). The tools, the action keys of every game and the raw sweep results are in `notes/screen-look-2-tools/`.

## How it was tested

- Built with `YARD_ART_OUT=…/final/B` (283 real images, `dist/art/B/status.json`), served by `e2e/serve.ts` on port 4831.
- One Chromium page held open behind look 1's HTTP driver (moved to port 4833: another session's server holds 4832). Every move in play was a real mouse drag or click, a key press, or a CDP touch event. `__yard.act` was used only to replay finished games for the word count.
- After every settled screen, `lock.ts` matched the page's observation to a Node copy of the game and compared what the page shows with it.
- New for this look: `sweep.py`. At every turn start and again after the turn's plays, it staged **every legal spend** in the page (`__yard.stage`), read what the page then showed from visible text (`look2.js`: every intent row, arrival rows included, the Scene's chips, the heart tag, END TURN's label, the ghost pips, the held and lost tray), and compared it with **the real end of turn** for that spend: the engine's own `step` on the page's state, read from its event log (`outcome.ts`: each actor's hits before Block, the statuses it puts on you, who it brings in, whether the case closes first, the HP past Block). It never reads `endTurnPlan`, so it does not share the plan's code.
- Played: the first case (`v2-first-turn`) at 1024 by touch alone; the wine cellar (`v2-cellar-open`) at 1440 by keyboard alone; Big Sal's office (`v2-sal`) at 1440 by mouse, *Talk terms* filled on turn 1; the Ledger Cage (`v2-boss`) at 1280 by mouse. All four ran to the case's close. Drinking was played from the wiki's `drunk-the-night-after` and `drunk-cap` examples from their first action.

## Defects, worst first

**1. The aim tag promises who comes in, and the blow closes the case instead.** Measured.
- Did: the Ledger Cage, turn 5, at 1280. The Ragman alone at 14 HP, three keys held for *Out the rag chute*. Dragged Double Cross onto him and held it there.
- Expected: the tag at the end of his bar shows what the blow brings.
- Happened: the tag showed the door, two Ragpicker faces and "2" (the observation's `ifCleared`: "2 Ragpickers come in"). On release the blow filled *Defeat the Ragman*, opened *Out the rag chute*, the three held keys filled it, and the case closed. Nobody came in (`aimcheck.ts`: "Next: Out the rag chute. Fill: 3 on Out the rag chute (3). Case closed").
- The same lie without held symbols: Big Sal's office with the ledger done and Sal the last one standing (the turn 6 state of my game with the Goons and the Mugger removed, `salalone.ts`). The tag reads "1 Goon and 1 Mugger come in again". Killing Sal fills *Defeat Big Sal* and the case closes. A player who kills the Goons first sees this on the deciding blow of the fight (inferred: that is the line I would take).
- Cause (inferred from the code): `core/src/observe.ts ifClearedView` reads only the waves. It never asks whether the kill fills a Defeat step, what beat that opens, or what held symbols then fill.
- Why no test caught it: `staging.test` and `stage-v2.spec` check the tag's look, place and colour. Nothing compares the tag with what the killing play does. The random-play search in `aimclass.ts` (attacking policy, 9 reference starts, 265 lethal plays on the last one standing) found no case, because random play never holds symbols or leaves a boss alone with the last step a Defeat. The case needs a scripted player.
- Shots: `b-t5-01-aim-ragman.png`, `b-t5-02-after.png`.

**2. Big Sal's arrival chip stands under the opening line when *Talk terms* is staged before any play.** Measured.
- Did: Big Sal's office, turn 1, nothing played yet. Staged Duck and Sweet Talk (any lips or key pair fills *Talk terms*, which calls Sal).
- Expected: Sal's chip, "fist 12" with the Exposed 2 mark, readable over his waiting figure. This chip is the fix for look 1's worst defect.
- Happened: the line "Sloane. You come to pay, or to borrow?" covers two thirds of the chip at 1440 and nearly all of it at 1280. At 1024 the chip clears the bubble. The line stays until the first action, staging is not an action, and the bubble was placed before the arrival's row existed. After any play the line goes and the chip reads (tag −15, and 62 went to 47).
- Shots: `s-01-talkterms-staged.png`, `crop-s01-sal-chip.png`, `crop-sal-staged-1280x720.png`, `crop-sal-staged-1024x768.png`, `s-t1-04-staged-drag.png`.

**3. A scry screen holds 47 to 54 words, and its instructions are not marked as prompts.** Measured.
- Did: the cellar, turn 1, played Snoop (scry 3).
- Happened: the tray reads "REVEALED · DRAG IT, OR PRESS A GAP", "PUT IT IN YOUR WINDOW, OR DISCARD IT · ← → ENTER · BACKSPACE DISCARDS", "2 MORE TO REVEAL", "FRONT", "HERE", "DISCARD". Counted at 1440 by the audit 5.6 rule: 47, 51 and 54 words at rest (38 screen and 16 card words on the last). Neither long line carries `data-words="prompt"`, so `e2e/words.ts` counts both as screen words and reports two five-word blocks outside a prompt. Even with both lines counted as prompts the screen holds 36 words.
- Why no test caught it: words.spec's three played encounters never open a scry (the builders' cellar played no Snoop).
- Shots: `k-t1-07-scry.png`, `k-t1-08-scry2.png`.

**4. Symbols still confused at fight size at 1024.** Measured on a shuffled bare sheet at 22 and 15 px (section 6).
- Grit (a flexed arm) reads as the boot card symbol. Both are an L shape. In play, Sal's and the Mugger's "+1" Grit chips read as "boot +1" (`crop-t3-chips.png`, `m-v2-crowd5-1024x768.png`).
- Dead (a card with its band crossed) and refused (a struck tumbler) swap at 15 px. Both are a struck shape on a red-rimmed cream chip.
- Rewrite (a pencil lying level) and gun (a bullet flying left) are the same horizontal capsule at 15 px. Their chip colours differ (yellow and red).
- Knife and club are still both a diagonal stroke with a cross mark, and the knife's crossguard reads as a strike line, so it also looks like the struck miss.
- Shots: `sym-bare-1024.png`, `sym-pairs-1024.png`.

**5. Augie charges an empty wall for *Down the stairs*, and calms Bridget with his back to her.** Measured. Look 1's defect 13, not fixed.
- The first case is now staged by its content, not a fixture, and *Down the stairs* still puts Augie at the left edge in the force pose, shouldering the bed frame. The picture has no stairs or door there (`h-t2-00.png`, `o-tell-tip.png`).
- The cellar's *Calm her* (content: `at: 0.15, pose: "lips"`) stands Augie facing the rats, his talking hand toward them, Bridget behind his back (`k-t1-00.png`). Mock 2 turned him to her (`art-runs/yard-noir/review/ui-v2/final/2-cellar-turn-1-1440x900.png`). A step has a spot and a pose but no facing, and the art is not mirrored, so he always faces right (inferred from `director.ts` and `wine-cellar.ts`).

**6. On a Grab with a by-then mark, the mark sits on the rider: two "Exposed 2" chips stacked on one number.** Measured.
- Big Sal's turn 3 at 1440: Goon 4's "fist 3" carries the mark "Exposed 2" (the 3 counts it) half over the rider "Exposed 2" (the Grab puts it on you). The same on Goon C in `v2-crowd5` at 1280, where the mark also covers the top of the 3. Two identical glyph-and-2 chips touch, and only the tooltip says which is which.
- Shots: `crop-t3-chips.png`, `crop-m-v2-crowd5-1280x720-goonC.png`.

**7. The cellar's drain chip stands on top of the rat at the drain and reads as that rat's.** Measured. Look 1's defect 9, partly fixed.
- The room's chip now stands on the drain (`scene.at` 0.9). Rat 3 stands on the same spot, so the column reads "door, rat face, 1" over "bite 2", and both seem to be Rat 3's. The chip families differ (paper and red).
- Shots: `k-t1-00.png`, `k-t2-03-staged.png`.

**8. Keycaps add five words to every screen once a key is pressed.** Measured. D, X, S, Z and E are one-letter tokens, which the audit rule counts. The cellar's turn 3 by keyboard counts 31 (19 + 12). The first case's first screen, at 30 by mouse, would be 35. Shot: `k-t1-01-aiming.png`.

**9. The held, lost and Hunch trays are 14 to 20 px glyphs, faded, alone under the slots.** Measured. At 1024 the struck lens is close to invisible (`h-t2-03-staged.png`). With no step taking symbols, the Floor's "+1 wild" stands after the struck wild it turns into, so it reads as a gain (`s-t4-03-staged.png`). They say what the engine does (every sweep agreed), but a player can miss them.

**10. While an aimed card is dragged, the drop zone's frame and label cross the chips.** Measured. The dashed "SPEND ON THE CASE" frame runs through Sal's shield and Grit chips, and "PLAY ON A TARGET" sits under them (`s-t6-02-aim-sal.png`). The same over the Ragman's hook chip (`b-t5-01-aim-ragman.png`).

**11. Small things.** Measured. Touch tooltips name keys ("Key D", "Key S"). The energy burst has no tooltip by hover or long-press. A tooltip names the rule ("(rule 28)") in the held tray. The heart tag's words drop the Goon's number when one Goon is left ("Goon: 7").

## 1. Look 1's thirteen defects and five notes

| Look 1 | Now | How I tried to break it | Shot |
|---|---|---|---|
| 1. Tag −3 while Talk terms brings Sal for 12 | Fixed. Staged, Sal's chip 12 and the tag −15. HP 62 went to 47. | 163 staged spends at Big Sal's, 0 differ. Broken another way: the chip is under the line before the first play (defect 2). | `s-t1-04-staged-drag.png` |
| 2. Chips stay with a closing spend | Fixed. No chip, no tag, CLOSE THE CASE. | 20 closing spends across the first case and the cellar, every chip and tag checked. | `h-t3-05-closing-staged.png`, `k-t3-01-closing.png` |
| 3. An unexplained "?" | Fixed. No "?" on any tag. A floor reads "0+" with the Goon's face, and its tooltip says why. | `client-jungle-goon` with *Not a bull* staged. | `j-floor-tip.png` |
| 4. The Block guard on a neighbour | Fixed. No guard drawn. Block is the plate's shield. | The Peacoat's Block 12 in a row of five at three sizes. | `m-v2-elite-1024x768.png` |
| 5. A Skill dropped on Sal springs back | Fixed. Case File dropped on waiting Sal plays. Jab dropped on him springs back with "Not in the fight yet." | Both drops at 1280. | `n5-jab-on-sal.png`, `n5-casefile-on-sal.png` |
| 6. The aim preview reads as a tell | Fixed in look: rings, a line to the chest, the card lifted in its place, a yellow-rimmed tag, also by touch. Broken in content: the tag lies when the blow closes the case (defect 1). | Mouse at 1440 and 1280, touch at 1024. | `h-t3-02-aim-touch.png`, `s-t6-02-aim-sal.png` |
| 7. The inspect panel | Fixed. "2× 8" count first, the pattern (repeats 2×, then shield, then Grit), beside the stage, clear of Augie. | 1440 and 1024. | `i-peacoat-1440.png`, `i-peacoat-1024.png` |
| 8. Turn numbers in the LOG and receipt | Fixed. The LOG draws a rule per turn, the receipt says CASE CLOSED. The Casebook and deck drawers hold none. | Searched the page text of every drawer after two closes. | `h-t4-log.png`, `h-t4-reward.png` |
| 9. Room chips float | Partly. The drain chip stands at the drain and the cold water on the water. The drain chip sits on a rat (defect 7). No figures in the window: a dark rim-lit figure stands by it. | Cellar, Pier Nine, the first case's tell. | `k-t1-00.png`, `n9-pier-nine.png`, `h-t1-00.png` |
| 10. Symbols confusable at 1024 | Partly. Knife and club now cross, arrive and flee no longer share a door. New confusions: grit and boot, dead and refused, rewrite and gun (defect 4). | A shuffled bare sheet at fight size. | `sym-pairs-1024.png` |
| 11. Crowding with four or more | Fixed for chips over heads and the line. Sal's line in `v2-crowd5` clears every face at three sizes. The by-then mark sits on the rider (defect 6). | `v2-crowd5` and `v2-elite` at three sizes. | `m-v2-crowd5-1280x720.png` |
| 12. Contrast under 3:1 | Fixed. 159 chips on 30 shots: the worst edge pixel 3.18:1 (a Grit chip on Twelve Dollars). | Section 8. | `m-v2-elite-1440x900.png` |
| 13. Stairs where there are none | Not fixed (defect 5). | The content-staged first case. | `h-t2-00.png` |
| Note: the table's words | Fixed. 30 or fewer at rest, except a scry (defect 3) and keycaps (defect 8). | | |
| Note: a click on the band then PLAY under it | Fixed. A click at 92%, 50% and 15% of a card's height selects it and leaves its own select area under the pointer. | | `n2-click-92.png` |
| Note: the END TURN line cut at 1024 | Gone. Nothing stands under END TURN. | | |
| Note: keycaps with no keyboard | Fixed. None in any mouse or touch shot. They appear after a key. | | `k-t1-01-aiming.png` |
| Note: a Defeat-only beat says nothing about lost spends | As designed: nothing at rest, struck symbols once staged. | Big Sal turn 4. | `s-t4-03-staged.png` |

## 2. The plan against what happens

Measured, `sweep.py` against `outcome.ts`, every legal spend staged at each turn start and after the turn's plays:

| Encounter | Turns | Spends staged | Closing | Differ |
|---|---|---|---|---|
| The first case (touch, 1024) | 3 | 63 | 7 | 0 |
| The wine cellar (keyboard, 1440) | 3 | 59 | 13 | 0 |
| Big Sal's office, *Talk terms* on turn 1 (mouse, 1440) | 6 | 163 | 0 | 0 |
| The Ledger Cage (mouse, 1280) | 5 | 70 | 0 | 0 |

Compared on each: every hit of every acting enemy and arrival (before Block), the statuses each puts on you, who each brings in, the Scene's hits and arrivals, the heart tag against the HP past Block, no tag when the case closes first, END TURN reading CLOSE THE CASE exactly when it closes. No difference in 355 staged spends. The spends cover Sal called in by *Talk terms* (his 12 with Exposed), *Read the debts* sending the Debtor out and swapping the Ragman's moves (one spend filled three beats, with Hunch's two wilds), a Goon that falls to his own Bleeding before he acts, and held symbols. At each of the 17 ends of turn I played, the HP lost equalled the tag.

The plan's own copy is not where the screen lies. The aim tag is (defect 1).

## 3. Drinking

Measured, by drags at 1440. The chip and the card marks equal the observation, and the cards do what the marks say.

- `drunk-the-night-after` from its first action: Gin to Drunk 2 (chip "2", slate, no chances), Gin to 4 ("20% 20%", red rim), Rye to 5 ("40% 20%"). Turn 2 read 5 and dropped to 4. Needle Beer wore the miss stamp and its text read "Miss. Drink." Case File's lens and book were faded with the red socket. Needle Beer played at the Mugger: 26 stayed 26, and its drink still happened (4 to 5). Case File dragged to a slot sprang back, and no legal spend includes it. Turn 3: Haymaker, Needle Beer and Jab stamped. Turn 4: **Drunk 3**, "3 20% 0%" (both numbers, as BRIEF 5.3 asks). Shots: `d-t1-02-five.png`, `d-t2-00.png`, `d-t3-00.png`, `d-t4-00.png`.
- `drunk-cap` from its first action (Gin Mill's 5 read to 4): Gin to 6 ("40% 40%"), Gin to 8 ("60% 60%"), Bourbon to 9 ("80% 60%"), Absinthe to **10**: the refused glass, "80% 80%". The owner's table, exactly. Shot of Rye and Rotgut wear the refused stamp, are not legal plays, and a drag of the Shot onto the stage does nothing. Jab's boot was struck this turn (faded, with the red socket). Shot: `d-cap-10.png`.
- **Drunk 5** in Big Sal's office was not reachable: the fixture deck holds one Shot of Rye. Five came from the wiki's night.

## 4. Reading only the screen, as an expert

**The first case** (touch, 1024). Turn 1: hook 5 and −5; "Who sent you" + "The loose floorboard", then a locked boot or key tile; the window's door chip says one picker comes in. No tooltip needed. Turn 2: the crossed card "1" on the first picker (junk); I knew it, a new player would need its tooltip ("Puts a Bruise into your discard pile"). Turn 3: the aim tag (door, two faces, 2) said the kill brings two, and it did. Then the fist lit with two people.

**The wine cellar** (keyboard, 1440). Turn 1: three bites of 2, −6. The door chip "rat, 1" stands over the third rat, so I read it as that rat's until the tooltip ("1 SEWER RAT COMES IN", defect 7). Turn 2: Augie crouched at the rack, the drain's 2. The ghost pips showed Case File's lens and book going onto *Find the bottle* in the same spend that filled *Calm her*. Turn 3: five rats, −9; one boot staged closed it.

**Big Sal's office** (mouse, 1440). Turn 1: fist 5, and fist 2 with Exposed 2 riding, −7. *Talk terms* has a tab with the door and Sal's face, so the talk brings him. Staged before any play, his chip was under the line (defect 2). Turn 2: reverse shot, Sal's struck "door, Goon, 0", two punches of 7 with an Exposed 1 mark, −14. Killing Goon 1 turned Sal's call live (door, Goon, 1) and the tag read −7, no "?". Turn 3: the two Grabs' marks, one struck (Exposed gone by then) and one 2, stacked on the riders (defect 6); I needed the tooltips. Turn 4: the tell at the right edge, two faces, 2. Turn 6: four enemies, −20. Sal had 0 Block and 19 HP, so Haymaker and Jab closed it. Tooltips needed: the by-then marks.

**The Ledger Cage** (mouse, 1280). Turn 1: the Debtor's fist 3 and the Ragman's door, Debtor face, 1. The *Read the debts* tab shows a runner with the Debtor's face and two arrows with the Ragman's; which move becomes which I read from the tile's tooltip. Staged, the Debtor's chip went and no tag showed: right. Turns 2 to 5: hook 10, 2×7 with Grit +1, hook 11, and the held keys in their dashed tray. Turn 5: the aim tag promised two Ragpickers and the case closed (defect 1).

## 5. Words on every settled screen

Counted at 1440 by the audit 5.6 rule (`look.js words()`, replayed with each game's keys, `wordsplay.py`):

| Encounter | Settled screens | At rest (screen + cards) | Line |
|---|---|---|---|
| The first case | 11 | 19 to 30 | 12 on the first |
| The wine cellar | 12 | 18 to 30, and 47, 51, 54 during the scry | none after the first action |
| Big Sal's office | 22 | 16 to 29 | 8 on the first |
| The Ledger Cage | 17 | 13 to 28 | 6 on the first |

Worst: the cellar during Snoop's scry, 54 (38 + 16), with the two untagged five-word blocks (defect 3). Otherwise the most is 30 (the first case's first screen: the run bar 9, two step names 6, END TURN 2, five cards 13). Reference states at 1440, 1280 and 1024 alike: first turn 30, boss 28, the Roofs 28, Fulton Street 27, the Gray Homburg 27, drunk 26, cellar 25, crowd of five 25, the turn after the last wave 25, elite 23. With keycaps, add 5 (defect 8).

No turn number, Heat, countdown or timer on any of the 62 settled screens, in the LOG (a rule per turn), the Casebook, the deck drawer, the receipt or the inspect panel. The LOG's "DAY 1 ·" headings are the calendar, not a clock.

## 6. The symbols at fight size, 1024 by 768

Read from a shuffled sheet with no names (`bare22.js`: each symbol at 22 px and on its chip at 15 px, as the fight draws them at 1024), at true size, before looking at the key. Not cold: I had played four fights with these symbols first.

Pairs I confused: grit and boot; dead and refused; rewrite and gun; knife and club, and knife and miss (defect 4). The dashed ghost pip read as a gear. Meaning I could not guess: the meter (four squares), the ghost pip, the gift (a card with a spark), and the "or" slash alone. Read without help: fist, bite, hook, bottle, flame, water, shield, exposed, bleeding, shaken (the frightened face), drunk, the struck punch, junk, arrive, flee, again, hesitate, swap, advance, the person, the KO burst, tick, chevron, plus, next, first, coin, heart, heal, pour, link, eye, deck, discard, exhaust, spend, undo and the six card symbols.

## 7. Without a mouse

**Keyboard alone** (the cellar, 1440). Closed in 3 turns with number keys, P, S, E, and Enter and Backspace in the scry tray. While aiming, the plates carry numbers and a yellow frame. Tab reaches the relics, the run bar, the case panel, each tile, waiting Sal, each enemy's plate then its chips, the heart tag, the piles, each card and its spend band, both slots, undo and END TURN, then wraps. Not in the Tab order: the "+" and chevron joins (their words are in the tiles' labels) and the line bubble (its words are in the LOG). One trap of my own: a played card's place closes up, so the number keys of the cards after it change. Staged outlines keep theirs.

**Touch alone** (the first case, 1024). Closed in 3 turns with taps, touch drags and long-presses. Long-press opened every chip, tile, join, the tell, the landlady, the piles, the slots, the heart tag and END TURN's forecast (and did not end the turn). A long-press on a plate opens the inspect panel. The energy burst opens nothing. The aim tag shows on a touch drag.

## 8. Contrast, hue, cut text and crowding

Ten states (`v2-crowd5` with five enemies and Big Sal, `v2-elite` with the Peacoat, the cellar, the boss, the three brightest and darkest plates the fixtures reach, the first turn, the turn after the last wave, drunk) at 1440, 1280 and 1024 (`meas2.py`).

- **Contrast** (`meas_edge2.py`): each chip's best tone of its fill, its rim and the dark ring just outside it, against every picture pixel 5 to 12 px round it. 159 chips: the worst pixel 3.18:1, the worst decile 3.62:1. None under 3:1.
- **Hue** (`hue2.py`, the interface parts' boxes): saturated pixels blue-slate 49.3%, red 34.1%, yellow 14.1%, orange 2.3%, green and magenta 0.1% each. Orange peaks at 5.9% on the boss (the face portraits in its tab and the Ragman's chip). Near-black 1.6 to 5.7%. No drift to orange and black. These boxes include picture behind the line bubble and the faces, so they run warmer than T2's grey-copy measure.
- **Cut text**: none on any of the 30 shots.
- **Overlaps**: only the energy burst's own shadow copy and 2 px line-box touches inside card rules text at 1280.
- **Crowding**: every chip row over its own head, the line clear of faces at three sizes. The by-then mark on a rider (defect 6) is the one crowded part left.

## 9. The owner's sentences (BRIEF 5.4)

| The owner | Verdict | Shot |
|---|---|---|
| "I don't want a timer." | Yes. Nothing counts on 62 settled screens, the drawers or the receipt. | `h-t4-log.png`, `h-t4-reward.png` |
| "You gain nothing by continuing to fight … we don't need to make it explicit." | Yes. The fist appears only once the last wave is in. Its tooltip: "Beat these 4 and the case is passed. Nothing extra for it." | `o-fist-tip.png` |
| "Maybe around turn 5, more or harder enemies show up." | Yes. The door chip with faces and a count, one turn ahead (Big Sal's turn 4, the room's window). No figures in the window. | `s-t4-00.png`, `o-tell-tip.png` |
| "you can pass just by fighting." | Yes, as the fist and its tooltip, and in Node (27 passes in `aimclass.ts`). Not reached in the browser. | `h-t3-05-closing-staged.png` |
| "the characters will need to change their positions relative to what they're doing." | Partly. He leans to the picker, crouches at the rack, reads the ledger. He charges an empty wall for the stairs and talks to Bridget with his back to her (defect 5). | `h-t1-00.png`, `k-t2-03-staged.png`, `s-t2-00.png`, `h-t2-00.png`, `k-t1-00.png` |
| "someone's mentioned in the background … slight animation … not interactable with." | Yes. The landlady, Bridget, waiting Sal and Old Tuesday stand upstage with no plate; "Not in the fight"; an aimed card springs back off them. They stand in front of the bed, barrels and desk (no occluders yet). | `h-lp-person.png`, `n5-jab-on-sal.png` |
| "start the confrontation afterwards … sweet-talk her." | Yes. The landlady's line opens the case and goes at the first action; she is not a step. | `h-t1-00.png` |
| "often this might mean changing the background." | Yes. Big Sal's office and the Ledger Cage cut to the reverse shot. | `s-t2-00.png`, `b-t3-00.png` |
| "whether the actions need to be done concurrently or … in parallel." | Yes. "+" inside a tray, chevrons between beats. | `h-t1-00.png` |
| "Oh yeah there are way too many words." | Partly. 30 or fewer at rest on every reference state and every settled screen but a scry (54) and keycaps (+5). | section 5, `k-t1-08-scry2.png` |
| "Damage can be indicated by a symbol … show if they're going to inflict a debuff." | Yes. The Grab's fist 2 with Exposed 2 riding. | `s-t1-04-staged-drag.png` |
| "if you hover over it you get a tooltip." | Yes, by hover, keyboard focus and long-press. | `o-elite-chip-tip.png`, `h-lp-chip.png` |
| "a bullet symbol and then 2x10" | Yes. "2×8" on the chip and in the inspect panel, count first. | `o-elite-chip-tip.png`, `i-peacoat-1440.png` |
| "different symbols to represent what they're doing" | Partly. Seven weapons; knife and club still alike at 1024 (defect 4). | `sym-pairs-1024.png` |
| "the symbol that shows the status condition that they're going to inflict." | Yes, as the rider. | `crop-t3-chips.png` |
| "Street Fighter style … status conditions under your character." | Yes, under everyone. | `m-v2-elite-1440x900.png` |
| "Mostly they decay by one per turn so it shows how long … or the amount." | Yes. The count, and the tooltip says which ("Drops by 1 at the end of its turn."). | `o-elite-status-tip.png` |
| "Then you can hover over and it gives a slight tooltip." | Yes. A title and one or two lines. | `o-elite-status-tip.png` |
| "I want the combat to be visual. I don't want to read a bunch of language." | Yes, but for the scry tray's instructions. | `k-t1-07-scry.png` |
| BRIEF 5.3: "a debuff that says both numbers"; "You refuse to drink any more once you've hit ten." | Yes. "3 20% 0%" up to "10 80% 80%", the refused glass on the chip and the drinks. | `d-t4-00.png`, `d-cap-10.png` |

## Tools

`notes/screen-look-2-tools/`: `driver.mjs` (held page, port 4833), `dr.py`, `look.js` (look 1's reads), `look2.js` (the plan as the page shows it), `outcome.ts` (the real end of turn for every legal spend), `sweep.py` (stage, read, compare; also touch and keyboard helpers), `lock.ts` (lockstep, heart check for `unknown` as a list), `aimcheck.ts` and `salalone.ts` (defect 1), `aimclass.ts` (the aim tag against every lethal play on the last one standing in policy play), `wordsplay.py`, `meas2.py`, `meas_edge2.py`, `hue2.py`, `bare22.js` with its key, each game's keys (`keys-t`, `-c`, `-s`, `-b`) and the raw sweeps (`sweep-*.jsonl`). Run from that folder with the build served on 4831 and `node driver.mjs` started.
