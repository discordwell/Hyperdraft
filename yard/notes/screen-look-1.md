# Screen look 1: an independent look at the combat screen, C0 to C3 (2026-12-04)

The goal of the screen is the owner's (BRIEF 5.4): combat read by eye, an intent as a symbol and a number, statuses under each character, a slight tooltip, people where their action puts them, a bystander plainly out of the fight, no timer, and a screen that shows exactly what the rules will do. This look tests the screen as built at `1dea95e4`, without trusting its builders. Nothing was fixed.

Labels: **measured** (read off a run or file named here), **inferred**, **guess**. Shots are in `packages/client/shots/v2/look/` (gitignored, like the rest of `shots/`). The tools that took them, with the action keys of every game played, are in `notes/screen-look-1-tools/`.

## How it was tested

- Built with `YARD_ART_OUT=…/final/B` (283 real images, measured from `dist/art/B/status.json`), served on port 4831.
- One Chromium page held open behind a small HTTP driver (`driver.mjs`), so I could look at each screen before choosing the next move. Every move was a real mouse drag or click, a key press, or a CDP touch event. No `__yard.act` was used in play.
- After every settled screen, `lock.ts` matched the page's observation to the legal action a Node copy of the game takes, compared what the page shows (read from visible text, not data attributes) with that observation, and printed the text game's screen. `salcheck.ts` and `last.ts` replay a turn in Node with its narration.
- Played: the first case (`v2-first-turn`) at 1440 by 900 by mouse, the wine cellar (`v2-cellar-open`) at 1024 by 768 by mouse, Big Sal's office (`v2-sal`) at 1280 by 720 by mouse, the cellar again by keyboard alone (1440), and the first case again by touch alone (1024). All five ran to the case's close.
- Every reference and stage state photographed at the three sizes. Contrast and hue measured on eight states that put the chips over the three darkest and three brightest plates I could reach.

Context that is not a screen defect: these cases are staged only in the fixtures (`src/shared/hooks/reference.ts`). A real new run today still shows the unstaged first case, with THE LANDLADY as a step in the fight, no bystander, no line and Augie at 0.17 (`real-first-case.png`). The owner's staging points reach a player only when the content batches land.

## Defects, worst first

**1. The heart tag shows −3 and the end of turn takes 15 (Big Sal's office, turn 1).** Measured.
- Did: staged Duck and Sweet Talk on *Talk terms* (its on-fill calls Big Sal), played Jab and Gumshoe on Goon 1, ended the turn.
- Expected: the tag shows what lands. Sal's pattern opens with Shakedown 8 (`content-noir/src/act1/elites.ts`, a cycle opener), so the number is knowable. Core's `spendLanding` for this spend returns `certain: true`.
- Happened: the tag read "−7?" with the spend staged and "−3?" after Gumshoe's Block. HP went 62 to 47. Node's narration: the Goon 1 into Block, 2 from the Grab, 2 Exposed on you, then "Big Sal: you take 12". The client's preview cuts at the arrival (`encounter/forecast.ts`, `PlayerPlate.tsx heartNow`) and falls back to the unstaged incoming with a "?". The tag's tooltip reads "−3 IF YOU END NOW. Goon 1: 5 and Goon 2: 2; your Block takes 4." and says nothing about Sal or why there is a "?".
- Why the tests missed it: C1's truth test checks staged tags only at the ends of turn of SearchBot runs, and C3's notes say the SearchBot never fills *Talk terms*.
- Shots: `s-01-staged.png`, `s-04-tip-heart.png`, `s-08-before-end.png`, `s-10-turn2.png`.

**2. With a closing spend staged, every chip still shows a hit that will not land.** Measured. Already asked of core (`screen-core-asks.md` item 2).
- Did: on the cellar's turn 3 I staged Gumshoe and Shot of Rye, which fill the door and *Get her out* and close the case.
- Happened: the tag and the hatch went (correct) and END TURN read CLOSE THE CASE. The three rats still showed bite 1, 2 and 2, and the drain chip still showed 1. The same happened at Big Sal's on turn 6.
- Shot: `c-12-closing-staged.png`.

**3. The "?" on the heart tag is never explained, and it shows on certain numbers.** Measured.
- Big Sal turn 2: after Jab killed Goon 1, Sal's *Call the Boys* starts to do something, so the preview cut at an arrival. The tag read "−2?". It took exactly 2, because the new Goon acts next turn.
- No tooltip says what the "?" means. The only words for it are C4's END TURN line ("SHOWN THREATS ONLY"), which C4 is due to delete.
- Shot: `s-12-duck.png`.

**4. The stage's Block guard covers the neighbour.** Measured.
- `stage/effects.ts guardPath` draws a large heater shield in front of any figure with Block, on its threat side. In a row at story size it lands on the next figure.
- In `v2-elite` at 1024 by 768 the Peacoat's guard (Block 12) covers the second Pickpocket's head completely. It reads as that Pickpocket's Block, and the Pickpocket really has a slate "shield 6" chip of its own. At Big Sal's turn 4 (1280) Sal's guard (Block 10) sits on Goon 2's chest. The plates already show Block as a shield at the bar's left, so the guard repeats it.
- `stage-v2.spec`'s "no face covered" check does not include the guard.
- Shots: `ref-v2-elite-1024x768.png`, `ref-v2-elite-1440x900.png`, `s-18-turn4.png`.

**5. A no-target card dropped in the PLAY zone springs back when a person stands under the pointer.** Measured.
- Did: dragged Case File (a Skill with no target) over waiting Sal at 0.49. The whole stage was framed as PLAY. Released there.
- Happened: the card went back to the hand and Sal's "Not in the fight yet." tooltip opened over the "SPEND ON THE CASE" label. The same drop beside him played the card. D15's spring-back is meant for an aimed card. Sal and the landlady stand where a player naturally drops a Skill.
- Shot: `s-06-drop-on-sal.png`.

**6. The aim preview reads as one more tell.** Measured.
- On a lethal blow at the last enemy standing, the tag at the end of its bar is the same paper door chip, face and count as the window's tell. The mock (`a1-aim-next`) gave it a yellow rim, a red ring under the target and an aim line. The client draws none of those.
- While dragging, the card sits under the pointer and covers the target's plate and chip. In the cellar at 1024 the only "5/5 → 0" preview a player can see is the other rat's (`c-04-aiming.png`, `crop-c04.png`).
- A tap selection shows the tag too (`h-12-aim-selected-touch.png`), so touch players get it.
- Shots: `aim-drag-1440.png`, `ref-v2-first-turn-1440x900.png`.

**7. The inspect panel contradicts the chip and the plate's tooltip.** Measured.
- It prints "Two Swings 8x2", damage first. The chip prints 2×8, count first (the owner's order, D3).
- The plate's tooltip says "Click for its pattern." The panel shows only the current move.
- At 1440 the panel is about 150 px wide, wraps at two or three words a line, and covers Augie's plate, his heart tag and two cards.
- Shot: `inspect-peacoat.png`.

**8. Turn numbers are still on the screen's drawers and the receipt.** Measured.
- The LOG drawer prints "Turn 6." at every turn and "Case closed on turn 6." The reward receipt reads "CLOSED ON TURN 6". The narration is the protocol's (`narrate.ts`), so the fix belongs to the other run or to a client-side filter.
- At rest, no settled screen of the three encounters showed a turn number, Heat, a countdown or a timer (40 screens, measured).
- Shots: `log-drawer-2.png`, `s-29-reward.png`.

**9. Room chips and arrivals float in the lane, not where they happen.** Measured. Asked of core (item 4).
- The cellar's drain trickle (1 rat, then dashed 0 at six rats) stands mid-wall beside the green door. The drain is at 0.94. A player reads the rat as coming through the door.
- The Pier Nine cold water "4" stands in the sky over the crane. The mock put it on the water.
- No figures stand in the window for the room's tell (the mocks drew them).
- Shots: `ref-v2-cellar-open-1440x900.png`, `ref-v2-cellar-1440x900.png`, `meas-client-pier-nine-1440x900.png`.

**10. Several symbols are confusable at 1024, and several mean nothing before the tooltip.** See section 5. Worst pairs: knife and club, water and shaken, arrive and flee. The by-then mark is about 7 px and does not say which way the status moved. On the boss's *Read the debts* tab at 1024, the faces are 10 px blobs.

**11. Lines and chips crowd faces with four or more figures.** Measured.
- At 1280, Sal's "That's enough talk." bubble covers Goon 2's jaw (`crop-s10-bubble.png`).
- At 1024, the Ragman's bubble tail lands on his own chip, not his face (`ref-v2-boss-1024x768.png`).
- At Big Sal's turn 5 (five enemies, 1280), Sal's dashed chip stands left of his head, between Goon 2's chip and Sal. Augie's heart tag ends 5 px from Goon 2's "14/14", so "−13 14/14" reads as one run (`s-21-turn5.png`).

**12. Contrast falls below 3:1 for some chips.** Measured (section 7).
- The dashed "does nothing" chip on the cellar's cream wall: edge 2.1:1 at the worst decile.
- Red intent chips over bright parts of a picture: 2.3 to 2.8:1 on the Ledger Cage, Twelve Dollars and Closing Time at the Anchor's yellow wall. Each still has its charcoal offset, so it is visible, but the fill and rim alone do not reach 3:1 there.
- The number on every red chip is cream at 4.31:1. That passes 3:1 for large text and misses 4.5:1.

**13. A fixture stages the stairs where there are none.** Measured. The fixture is C0's and goes when the content stages the case.
- *Down the stairs* puts Augie at 0.12 in the force pose. He shoulder-charges an empty wall at the left edge of a room with no stairs, and his back foot is cut at about x 20 (`t-05-turn2.png`, `ref-v2-tell-1440x900.png`).

Not counted as defects because C4 owns them, but seen:
- The table's words: 21 to 24 a screen.
- A click on an unselected card's symbol band selects the card. PLAY then sits where the band was, so a second click plays the card (`crop-duck-selected.png`).
- At 1024, the END TURN line "… SHOWN THREATS ONLY" runs off the screen's right edge on the boss.
- The keycap numbers on cards show even with no keyboard used.
- With only a Defeat step open, nothing says spends are lost until a card is staged ("1 LOST").

## 1. The owner's sentences (BRIEF 5.4)

| The owner | Verdict | Shot |
|---|---|---|
| "I don't want a timer." | Partly. Nothing counts at rest on any of 40 settled screens. The LOG prints "Turn 6." and the receipt "CLOSED ON TURN 6" (defect 8). | `ref-v2-tell-after-1440x900.png`, `log-drawer-2.png` |
| "You gain nothing by continuing to fight … we don't need to make it explicit." | Yes. The fist appears only once the last wave is in (ruling 5). Its tooltip: "Beat these 4 and the case is passed. Nothing extra for it." | `ref-v2-tell-after-1440x900.png`, `tip-fist.png` |
| "Maybe around turn 5, more or harder enemies show up." | Yes. The door chip with two faces and "2" shows the turn before the last wave. Partly: no figures at the window. | `ref-v2-tell-1440x900.png` |
| "you can pass just by fighting." | Yes, the fist and its tooltip. PASSED itself I did not reach in play. | `tip-fist.png` |
| "the characters will need to change their positions relative to what they're doing." | Yes in the fixtures. Augie leans to the picker, shoulders the stairs, crouches at the rack, climbs to the door, reads the ledger. Partly: the stairs spot has no stairs (defect 13), and the real game is unstaged. | `t-00.png`, `t-05-turn2.png`, `c-06-turn2.png`, `c-11-turn3.png`, `s-10-turn2.png` |
| "someone's mentioned in the background … slight animation … not interactable with." | Yes. The landlady, Bridget and waiting Sal stand upstage and have no plate. The landlady sways (the stage probe: x 56 to 59 px and height 269 to 271 px over 4 s), and hover or focus says "Not in the fight." Partly: they stand in front of the bed, the barrels and the desk (no occluders), and a no-target card springs back off them (defect 5). | `c-01-tip-bridget.png` (via `c-00.png`), `ref-v2-sal-1440x900.png`, `s-06-drop-on-sal.png` |
| "start the confrontation afterwards … sweet-talk her." | Yes in the fixture. The landlady's line is the opening bubble, gone at the first action. | `ref-v2-first-turn-1440x900.png` |
| "often this might mean changing the background." | Yes. Big Sal's office cuts to the reverse shot when Sal comes in. | `s-10-turn2.png` |
| "whether the actions need to be done concurrently or … in parallel." | Yes. "+" joins steps open together, chevrons join beats. | `ref-v2-first-turn-1440x900.png` |
| "Oh yeah there are way too many words." | Partly. 46 to 57 words at rest across the three encounters, against 30. Everything over 30 is C4's table. | section 4 |
| "Damage can be indicated by a symbol … show if they're going to inflict a debuff." | Yes. The Grab chip is a fist 2 with an Exposed 2 riding on it. | `ref-v2-sal-1440x900.png` |
| "if you hover over it you get a tooltip." | Yes, by hover, keyboard focus and long-press. | `tip-elite-grab.png`, `k-focus-tile.png` |
| "a bullet symbol and then 2x10" | Yes on the chip ("2×8"). No: the inspect panel says "8x2" (defect 7). | `tip-elite-2x8.png`, `inspect-peacoat.png` |
| "different symbols to represent what they're doing" | Yes, seven weapons. Knife and club look alike at 1024 (section 5). | `symbols-sheet-1024.png` |
| "the symbol that shows the status condition that they're going to inflict." | Yes, as the rider chip. | `tip-elite-grab.png` |
| "Street Fighter style … status conditions under your character." | Yes, under everyone. | `ref-v2-elite-1440x900.png` |
| "Mostly they decay by one per turn so it shows how long … or the amount." | Yes. The count, and the tooltip says which ("Drops by 1 at the end of its turn."). | `tip-elite-exposed.png` |
| "Then you can hover over and it gives a slight tooltip." | Yes. A title and one or two lines. | `tip-elite-exposed.png` |
| "I want the combat to be visual. I don't want to read a bunch of language." | Partly. The stage and band carry no sentence. The table still does (C4). | `ref-v2-elite-1440x900.png` |

## 2. Against the mocks

| Mock | Client state | Lost | Better |
|---|---|---|---|
| 1 same moment | `v2-first-turn` | The dark picker in the window. | The landlady as a full figure at the left edge (ruling 2), not Ida Pruitt's bust on the bed. Band identical. |
| 2 cellar turn 1 | `v2-cellar-open` | The drain chip at the drain (floats mid-wall). Bridget behind the barrels (in front, no occluder). | A full-figure Bridget. Ghost pips cross beats correctly. |
| 3a / 3b | `v2-tell`, `v2-tell-after` | Figures at the window. Dim fist (dropped by ruling 5, correctly). | The force pose (ruling 4) in place of a jab, but at a spot with no stairs. |
| 4 elite | `v2-elite` | Drunk's percentages (the observation still has the bill model). | Story-size Peacoat, the by-then mark on the Goon whose number it changes, statuses on all. Adds the guard that covers a Pickpocket (defect 4). |
| 5a / 5b tooltips | `v2-elite` hovered | The arithmetic line has no base number ("Counts its Grit 4 (+4 a hit) and its Shaken 1"), so 2×8 cannot be rebuilt from it. | The tooltip covers no other chip (the mock's covered the Goon's, audit item 21). |
| 6 five drinks | `v2-sal` | Sal behind the desk (he stands in front of it). Drunk's chip and card marks. | Sal's opening line over him. |
| 7a / 7b | none | Not compared. The Gray Homburg is not staged in any fixture. | |
| r-big-sal | Big Sal turn 2 (played) | | Reverse shot, Sal at the row's end, dashed "door, Goon, 0", by-then marks on both punches. |
| r-boss | `v2-boss` | No cast face on the Debtor's plate (its cast "a yard man" has no bust). | The Ragman's line. |
| r-crowded | `v2-cellar` | The drain chip's place. | Same reading otherwise. |
| r-rain | `client-pier-nine` | The optional's coin and "+10" (core ask 3). The water chip on the water. | |
| additions a1 aim | `v2-aim` dragged | Target ring, aim line, the tag's yellow rim (defect 6). | Shown on tap selection too. |
| additions b, c | `client-two-way`, `client-sorkin-runner` | The meter's face and result glyph (core ask 1). | The two-way tile reads as drawn. |

## 3. Three encounters, played reading only the screen

**The first case** (1440, mouse, 3 turns, 70 to 70 HP). Turn 1: hook 5 and −5. Two named steps joined by "+", then three pips. The window's door chip says one picker comes in. Staged Case File and Shot of Rye. The ghost pips showed both steps filling. Two Jabs left the picker at 2 and Duck blocked all ("shield ✓" tag). Turn 2: the landlady gone, Augie at the stairs. The 2-HP picker's junk chip and the new picker's hook 5. Gumshoe killed the first, Sweet Talk turned the hook to 3, Block 4 covered it. Turn 3: nothing coming (no tag), one key closed the case. Tooltips needed: none. Disagreements: none (9 settled screens equal to the observation).

**The wine cellar** (1024, mouse, 3 turns, 70 to 68). Turn 1: three bites and −6. One named step, then three locked tiles. A door chip with a rat face and "1". I could not tell from the screen whether that rat is the trickle or a wave, or where it comes in. The tooltip ("RATS · 1 SEWER RAT COMES IN") answered the first. Killed two rats and kept one standing. Turn 2: Augie crouched at the rack, two rats in, the drain promising 2. Turn 3: Augie on the stairs at the door, Bridget at the stair foot. The closing spend's chips disagreed with the tag (defect 2). Disagreements: that one, while staged. The settled screens were equal to the observation (8 screens).

**Big Sal's office** (1280, mouse, 6 turns, 62 to 19, then healed 5). Turn 1: fist 5, and fist 2 with Exposed 2 riding, −7. *Talk terms* has a tab with Sal's face, so the talk brings him. The tag said −3? and 15 landed (defect 1). Turn 2: reverse shot, Sal's dashed "door, Goon, 0", punches of 7 with by-then marks, −14. Killing Goon 1 made Sal's call live, and the tag picked up an unexplained "?" (defect 3). Turn 3: both Grabs carry the same Exposed mark, one for "your Exposed will be gone" and one for "will be 2". I needed the tooltips to see why. The numbers were right. Turns 4 and 5: the collectors' tell (two faces), then five enemies at once, crowded (defect 11). Turn 6: Sal at 1 with Bleeding 2. The screen showed Goon 2's 7 live and every chip after Sal dashed at 0 ("the case closes first"). The tag said −7. It took 7, then healed 5. Tooltips needed: the heart tag on turn 1 (it did not help), the by-then marks on turn 3. Disagreements: turn 1's tag. All 23 settled screens were otherwise equal to the observation.

## 4. Words on every settled screen

Counted at 1440 by 900 by the audit 5.6 rule (my own counter, `look.js words()`; it agrees with `words.spec` on the six reference states: 55, 54, 56, 52, 61, 50).

| Encounter | Settled screens | At rest (screen + cards) | Screen alone | Line |
|---|---|---|---|---|
| First case | 9 | 49 to 57 | 39 to 44 | 12 on the first |
| Wine cellar | 8 | 46 to 51 | 38 to 41 | 5 on the first |
| Big Sal's office | 23 | 40 to 57 | 34 to 41 | 8 on the first, 3 at the cut |

Worst screens: the first case after turn 2's end (57 = 43 + 14) and Big Sal's turn 3 (57 = 39 + 18, six PAIRED tabs). On every screen C0 to C3's own words are the run bar's 9, the open steps' names (2 to 6) and END TURN's 2. The rest are C4's: ENERGY, "WINDOW nothing seen", the piles' 5, "SPEND AT END OF TURN", "0 OF 2 SPENDS", SPEND 1 and 2, the THEN chips and the END TURN line (21 to 24 a screen). The open-step names are the only blocks of five or more words outside C4 that I found ("Through the payday crowd" is four). No settled screen showed a turn number, Heat, countdown or timer. The LOG and the receipt do (defect 8).

## 5. Symbols at fight size, 1024 by 768

Read from `symbols-sheet-1024.png`, `sym-row0..3.png` and `sym-chips.png`, and from the fights.

Pairs I confused:
- **knife and club.** Both are one diagonal stroke on a red chip at 15 to 22 px. The Mugger's club read as a slash.
- **water and shaken.** Both are stacked wavy lines. One is a red room chip and the other a cream status chip, but the glyphs alone are the same idea.
- **arrive and flee.** Mirror images. On the boss's tab at 10 px only the arrow's direction differs.
- **arrive and again.** The loop of "again" is a smudge at 15 px.
- **by-then mark and the rider.** Both are the status glyph. The mark is about 7 px on the number's corner and does not say which way the status moved.

Meaning I could not guess before the tooltip: hook (a "?"), gun (a capsule), grit (a bone), shaken, junk (a cracked card read as lightning), advance (a battery), miss, dead, again, the fist tile's hats, the dashed 0 (it reads as "empty", not "does nothing now"), the heart tag's "?". Fist, bite, bottle, flame, shield, exposed, bleeding, drunk, hesitate, rewrite, swap, the KO burst, tick, chevron and plus read without help.

## 6. Without a mouse

**Keyboard alone** (the cellar, 1440). Closed in 3 turns. Number keys selected cards, S staged, P aimed with numbered plates ("PICK A TARGET"), Enter played, E ended. Tab reaches the run bar, the case's panel, every tile, the bystander, the Scene's chip, each enemy's plate then its chips, status chips, Block, the fist, waiting Sal, the heart tag, piles, cards and their spend bands, and END TURN. Focus opens each tooltip at once with a visible ring. Not reachable: the "Then" and "Together" joins (`tabindex -1`; the case panel's tooltip says the same in words), the line bubble (no focus; it is in the LOG in a real run), and the spend slots. The Relics button comes after END TURN in the tab order.

**Touch alone** (the first case, 1024). Closed in 3 turns. Tap selects, PLAY and SPEND ▸ appear under the card, a touch drag onto an enemy plays, and long-press opened every chip, tile, join, the bystander, the tell and the heart tag. A long-press or tap on an enemy plate opens the inspect panel, not a tooltip (`h-02-plate-press-after.png`). The aim tag shows on tap selection. Nothing needed for play was out of reach.

## 7. Measures

**Contrast** (`meas_edge.py`, `contrast.json`). The darkest chip-band plates are Sorkin Writes Everything Down, the Ledger Cage and the Roofs. The brightest are Fulton Street, Closing Time at the Anchor and the Gray Homburg. Fixtures reach Sorkin, the Ledger Cage, Pier Nine (fourth darkest), Closing Time, the Jungle under the Viaduct and the Ragman's Cart (fourth and fifth brightest). The Roofs, Fulton Street and the Gray Homburg have no fixture. I added the cellar and Twelve Dollars for their bright walls. Edge contrast is the best of the chip's fill or its light rim against the picture around it, at the worst decile:

| Where | Worst edge | Count inside |
|---|---|---|
| Red chips (intents), all plates | 2.3 to 16; 10 to 16 for the cellar's bites, 6.4 to 6.7 for Pier Nine's water | 4.31 (cream on red) |
| Red chips under 3:1 | the Ledger Cage's fist 3 (2.3, 2.8), Twelve Dollars' fists (2.3 to 2.8, over the bright stair and the Peacoat's cap), Closing Time's fist 5 on the yellow wall (2.6, 2.8) | 4.31 |
| Slate chips (Block, Grit), any plate | 3.7 to 11 | 7.08 |
| Cream chips (tell, statuses) | 4.4 to 13 | 15.0 |
| Dashed "nothing" chip, cellar wall | 2.1 | 3.9 |
| Heart tag | 7.1 to 13 | 4.31 |
| Bare HP numbers on the floor band | 2.3 to 10.7 (p10); median 6.8 to 14.8 | cream text |

The lowest bare-number case is Closing Time at 1024 (2.3 at the p10 of its ring, a "14/14" near the Goon's light trousers). Every other measured HP number's worst decile is 3.9 or above.

**Hue of the interface parts** (`hue.py`; chips, tags, statuses and the band only, from the eight states at 1440 and 1024). Saturated pixels by hue: blue-slate 57.7%, red 28.6%, yellow 12.1%, orange 1.4%, green 0.1%. Orange peaks at 4.3% on the boss, from the face portraits in its chips and tab. Near-black is 1.3 to 3.8%. No drift to orange and black.

**Cut or overlapping text** (`look.js cut()` and `overlaps()` on every reference state at three sizes). Only one cut: C4's END TURN line on the boss at 1024. The overlaps found are the energy burst's own shadow copy, the line bubble's own copy, and 2-px line touches inside card rules text at 1280. The crowding in defect 11 is between boxes, not text.
