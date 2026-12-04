# The combat screen, version 2: the one to build

Judged 2026-12-04 from the three designs in this folder (`ui-glyphs.md`, `ui-stage.md`, `ui-codex.md`) and fitted to the encounter model the maintainer is ruling on (`encounter-v2.md`). Nothing is built. No file under `yard/packages`, the bible or the UI spec changed.

**The goal.** The owner looked at the running game and said "there are way too many words ... I want the combat to be visual. I don't want to read a bunch of language if I don't have to" (BRIEF 5.4). He wants an enemy's intent as a symbol and a number ("a bullet symbol and then 2x10"), the status it will inflict as a symbol, statuses under each character "Street Fighter style" with a count, "a slight tooltip" on hover, people standing where their action puts them, a person a step mentions in the picture, moving slightly and plainly not a target, and no timer. On any turn a player must tell at a glance what will hit him and for how much, what he can do, what the case still needs, and who is about to arrive.

Mocks: `art-runs/yard-noir/review/ui-v2/final/` (open `index.html`). Paths below are relative to it unless they start at the repo root.

## 0. The answer on one page

- **The base is `glyphs`.** It is the only design built outward from the owner's sentence about words. It has a complete symbol vocabulary with one colour per target, the owner's "2×10", the status an intent inflicts drawn as the chip it becomes, a status row under every character, the drinking chip and card marks of BRIEF 5.3, and a screen in which every number is the number that will happen. It keeps the two things the owner kept by name, the END TURN pennant and the energy burst.
- **Grafted from `stage`: the staging.** Augie stands at the step he works and takes its pose. Bystanders stand behind the plate's own foreground. The staged spend shows as pips before it happens. The background changes when a beat moves the action.
- **Grafted from `codex`: the case's grammar and the engine contract.** A beat of open steps sits on one tray joined by "+", with a required Defeat beside its symbol step. The screen draws facts the engine computes and never parses a sentence. The forecast is one answer per staged plan.
- **Changed from all three.** The open steps keep their two-to-four-word names, because the encounter model keeps them and the owner's "it should still make sense" needs the story on screen. The fist at the end of the case band shows the way through by fighting as a state, dim until the last wave is in. Waiting and arriving people are the existing sprites darkened with a thin yellow rim, never solid black holes and never a tiny portrait at the edge.

At rest, today's first-turn screen shows 87 words. This one shows 30: the run bar's 9, "WHO SENT YOU", "THE LOOSE FLOORBOARD", END TURN, and the cards' 13 names and type words. Across today's five photographed moments the drop is 87 to 101 words down to 25 to 30 (measured, section 6).

## 1. Judging the three designs

Each design was read in full and every one of its screenshots looked at, at both sizes where they exist.

### 1.1 Against the owner's sentences

| The owner's sentence | `glyphs` | `stage` | `codex` |
|---|---|---|---|
| "way too many words" | **Best.** 22 to 26 words at rest with the run bar kept (its section 1). | 2 words plus card names, but only by cutting the card type words that the drinking rule names ("each Attack misses") and turning the run bar into icons, neither asked for. | **Worst.** Keeps the case title, every step name, every actor's name plate ("AUGIE", "PICKPOCKET 1", "RAT 1") and "SPEND 0/2" (`codex/elite-three-1440x900.png`). |
| an intent is "a symbol and a number" | **Yes.** A red chip, the weapon, a big number. Reads at 1024 (`glyphs/M2-elite-mid-fight-1024x768.png`). | Yes, but the weapon sits inside a small red burst and is lost in it at 1440 (`stage/c-boss.png`, the Debtor's "3"); the cold water "≈4" is a dashed ghost over the water (`stage/c-rain.png`). | Yes, on cream chips, so a hit and a Block look alike at a glance (`codex/elite-three-1440x900.png`, "6" beside "2×7"). |
| "2x10" | Count small, hit big, the owner's order. | Same. | Same. |
| the status it will inflict as a symbol | **Yes**, as the very chip it will become (`glyphs/redraw-big-sal-1440x900.png`, fist 3 with the bullseye 2). | Yes. | Yes, as "+2". |
| statuses under the character with a count | **Yes**, under everyone, readable (`glyphs/M2`). | Yes, but small dark ovals with low contrast (`stage/2-elite-mid-fight.png`, "20% 20%" grey on slate). | Yes. |
| "a slight tooltip" | A title and one line. | A title and one sentence. | Longer, often two or three sentences. |
| characters where their action puts them | **No.** Augie stands at 17% in every mock; in the cellar Bridget peers over his shoulder (`glyphs/M3`). | **Best.** He leans in to the landlady, crouches at the wine rack, stands at the cab (`stage/1`, `stage/3`, `stage/c-rain`). | No. |
| a bystander, moving, not a target | Bridget behind a barrel, breathing (`glyphs/M3`), but the landlady is missing from the same-moment mock (`glyphs/M4`). | The landlady behind the bed and Bridget behind the barrels, both convincing; the landlady is Ida Pruitt's bust, who is Dot's mother. | The landlady is gone, and Bridget's bust floats mid-room in front of the stairs (`codex/bystander-arrival-1440x900.png`). |
| "I don't want a timer" | No turn track. | No turn track. | No turn track. |

### 1.2 Against the four glance questions

| | `glyphs` | `stage` | `codex` |
|---|---|---|---|
| What will hit me, how much | Red chips over heads, the heart tag at Augie's bar (`glyphs/M2`, −16). | The burst and the hatched bar, but small. | Cream chips and "♥ −9" under END TURN, away from Augie. |
| What can I do | The hand, unchanged. | The hand, but type words gone. | The hand, plus a bright edge on cards that move a step. |
| What the case still needs | Symbol tiles and pips with no names at all; the only name on screen floats over the bystander ("CALM HER", `glyphs/M3`). | Tiles with a roundel of the subject, which is a muddy swatch for any place (`stage/1`, a pink smear for the floorboard). | Names and "0/2" counts: clear, wordy. |
| Who is about to arrive | A paper chip at the door with the face and count, and a dark figure in the doorway (`glyphs/M4`). The two rats on the cellar stairs are nearly invisible dark on dark (`glyphs/M3`). | A solid black sprite at full size, which reads as a hole cut in the painting (`stage/1`). | A small tile at the right edge with a 20-pixel portrait (`codex/turn1-1440x900.png`). |

### 1.3 What each got wrong that the others did not

- **`glyphs`.** The bite glyph reads as a bar code and the blunt glyph on the Ragpicker's hook reads as a pencil (`glyphs/M4`). Head crops of 14 pixels in the on-fill tabs are noise (`glyphs/redraw-boss`). The heart tag repeats under END TURN. A wide dead zone separates the piles from the hand.
- **`stage`.** It redrew END TURN as a flat banner, losing the stylised pennant the owner asked to keep (BRIEF 5.1). It keeps the landlady as an in-fight step (its S6), which the encounter model rejects (talk is the opening line, never a turn). It reads Augie's pose from the staged symbol, where the encounter model authors a pose per step (`StepView.pose`).
- **`codex`.** It answers the words complaint least. Its real strength is the engine contract (section 7 borrows it) and the grammar of open and required steps.

## 2. The screen to build: every element

| Element | What it shows | What today's element it replaces |
|---|---|---|
| Run bar | Act, day boxes, gold, deck, Casebook, Log, menu. Unchanged. | Itself. The run screens are out of scope. |
| Case band (top left) | Beats left to right joined by chevrons. A beat of several steps is one tray, its tiles joined by "+". Open tile: cream, red ring, yellow halo, its name in two to four words, its symbols, one pip per symbol. Locked tile: slate, symbols and pips, no name. Done: yellow with a tick. Defeat: a red burst with the enemy's face. On-fill: a paper tab of glyphs under the tile. Optional: a dashed tile and its reward. Ghost pips: what the staged spend will place. | The case title block, "TURN 1 · HEAT ON 5" and its boxes, each step card's number, title, "1 of", "or", "Defeat all enemies, or 3 of", the on-fill sentence, the optional's three lines, "fills 0 steps". |
| The fist (band's end) | Ordinary cases only. Dim and dashed while a wave is still to come; lit with one hat per enemy standing once the last wave is in. | Nothing today. New (`fightThrough`). |
| Case title | A title card for 1.5 seconds as the encounter opens, then the band's tooltip and the Casebook. | The case title block. |
| The picture | The plate, mirrored for a reverse shot, rain where it rains. | The same, plus a background that changes by beat. |
| Augie | At the spot of the step he last worked, in its pose, facing its subject. | Fixed at 17%, fists up. |
| Bystanders | The people a step names, behind the fight line and the plate's foreground, darker, breathing, with no plate, ring or intent. | Nothing today. New. |
| Waiting figures | Enemies of a later wave drawn where they wait (Sal behind his desk), darkened, at 85%. | Nothing today. New. |
| The tell | One turn before a wave comes in: the Scene's paper chip at the way in (door glyph, faces, count), and the figures at the way in darkened with a thin yellow rim. | The Scene plaque ("DOT'S ROOM / 1 Ragpicker arrives"). |
| Intent chips (over heads) | Glyph, number, riders; colour says whom it touches. | The paper speech bubbles with sentences. |
| Room chips (in the picture) | Water or flame and the number, where the hazard is. | "THE COLD WATER / Cold water: 4 damage to you". |
| Plates (under feet) | HP as "14/14", the bar, a Block shield at its left; the status row beneath. No names. | "RAGPICKER 14/14", "Sewer Rat 1", the word chips "EXPOSED 2 · SHAKEN 1". |
| Augie's plate | Block shield, HP, the bar hatched for what the enemy turn will take, and the heart tag. Status row beneath, with the Drunk chip. | "AUGIE HP 70/70", "INCOMING 5 · 5 PAST BLOCK", "ALL BLOCKED", "SHOWN THREATS ONLY", DRUNK and its glasses. |
| A line | The opening line or a beat's line, at most 12 words, over the speaker, until the next action. | Nothing today. New. |
| Energy burst | "3/3", B's stylised star. | The burst plus "ENERGY". |
| Piles | A glyph and a count for the draw and discard piles; the window's eye only when it holds cards. | "WINDOW nothing seen", "DRAW 5 UNSEEN D", "DISCARD 0 X". |
| Hand | Cards with name, cost, art, type word, rules text and symbol band. Paired is a chain link. Drinking stamps a miss on an Attack and strikes dead symbols. | The same cards, "PAIRED", "REELING", the Blurred stamp. |
| Spend slots | One dashed slot per spend; a staged card moves into its slot as a small card with its symbols. | "SPEND AT END OF TURN", "0 OF 2 SPENDS", "SPEND 1", "SPEND 2". |
| Undo | A curled arrow. | "UNDO". |
| END TURN | B's stylised pennant, kept. Nothing under it. | The pennant plus "THEN 5 DISCARDED", "THEN EXPOSED +2", "fills 0 steps · −5 HP". Its hover forecast keeps its rows. |
| Tooltip | A title and one line, a small second line of arithmetic for attacks. | Nothing today. |
| Label mode | The "?" key or the menu's Labels prints each glyph's title under it. | Nothing today. |

## 3. The decisions

Each says what it decides, why, and the case it was checked on.

**D1. An intent chip has three channels.** The fill says whom it touches: red costs you HP, a card or a drink; slate makes the enemy harder; paper brings someone in or sends someone out; yellow changes the case; a dashed rim does nothing now. The glyph says how. The number says how much, in League Gothic at 34 pixels. The first question at a glance is "who is hitting me", and colour answers it before a glyph is read. Slay the Spire gives its intent families (attack, block, buff, debuff) distinct looks for the same reason: a row of monsters is scanned for threats first, then read. Checked on `4-elite-mid-fight`: two red chips and their numbers read before the faces do. Replaces the speech bubbles.

**D2. The weapon is drawn, and means nothing yet.** The content's `how` has nine values. The screen draws seven attack glyphs (fist, knife, club, hook, bite, bottle, gun) on the same red chip, so the scan is by colour and the glyph says who is swinging and with what, matching the sprite. Flame and water are damage from the room (rules 64, 66), on the same red chip because they cost HP, with their tooltips saying that no status changes them. The owner's "decide whether to make them unified or significant later" is answered "unified now": no rule reads a weapon in Act 1. If a later act adds damage Block cannot stop, it gets one mark on the chip (an arrow through a shield), not a new weapon. Checked on `1-same-moment` (hook 5), `2-cellar-turn-1` (bite 2), `r-rain` (water 3).

**D3. Several hits read "2×10", the count small and the hit big.** Rule 67 works each hit on its own, so the per-hit number is the one a player plans Block against. The owner said "2x10", count first; Slay the Spire writes "10x2", damage first, because the damage is the number the eye looks for. The owner's order is kept and the type size settles the doubt: the big number is always one hit. Checked on `4-elite-mid-fight`: the Peacoat's Two Swings, 7, plus his Grit 2, ×1.5 because the Goon's Grab before him leaves Augie Exposed, ×0.75 because he is Shaken 1, is 10.125, so 10.

**D4. The status an intent inflicts rides on its chip, drawn as the chip it will become.** Slay the Spire shows a generic debuff icon and makes you hover. Our reading of why: it has some twenty debuffs and wants a compact intent row, and some uncertainty is part of its texture. This game has four statuses, so the exact one costs one small chip and spares a hover every turn, which is what the owner allowed ("if it's not a super complicated thing, showing what the debuff will do"). Checked on `4-elite-mid-fight`: the Goon's fist 2 with the bullseye 2 beside it, the same bullseye that sits under the Goon now.

**D5. A small status mark sits on a number only when a status not yet shown changes it.** Every number already counts the statuses as they will be when it lands (rule 47), so today's "by then: your Exposed 1" goes whenever it changes nothing. When something earlier in the same enemy turn changes the number, the status's glyph sits on the number's corner and the tooltip says which. Checked on `4-elite-mid-fight`: the bullseye on the Peacoat's 10, put there by the Goon's Grab.

**D6. A status row under every character.** Each status is a chip with its count. A status that hurts its owner is cream with a red rim (Exposed, Shaken, Bleeding); one that helps is slate with a yellow rim (Grit). The count is how long for the statuses that drop one a turn and how much for Bleeding and Grit, so one number does the owner's two jobs ("how long the status lasts or the amount of it"), and the tooltip says which. Block is not a status (rule 78) and sits as a shield at the bar's left, because it is spent before HP. Slay the Spire puts powers in the same place for the reason the owner gave by naming Street Fighter: what is on a body belongs at that body, where the eye already is when it reads that body's health. Checked on `4-elite-mid-fight`: Augie has Block 8, Grit 1 and Drunk 3; the Pickpocket Bleeding 2; the Goon Exposed 2; the Peacoat Grit 2 and Shaken 1.

**D7. One heart tag says what you lose if you end now.** It sits at the end of Augie's bar: the heart and what gets past his Block (rule 154). The bar is hatched for the same amount. All blocked is a shield with a tick; nothing coming shows nothing; a "?" follows the number only when a hidden intent or a draw can change it. Slay the Spire shows no total, so its players add the intents in their heads every turn; the sum is busywork, not a skill, and the tag puts the answer where the player looks to see whether he can afford it. It is not repeated under END TURN. Checked on `4-elite-mid-fight`: 4 + 2 + 10 + 10 = 26, Block 8 takes the 4, the 2 and 2 of the first swing, so −18.

**D8. Plates carry no names.** The picture says who it is. The name, numbered as the log numbers it ("Sewer Rat 4"), is in the plate's tooltip and the inspect panel. Slay the Spire also shows a monster's name only on hover, because a player needs it only while learning. Checked on `r-crowded`: six rats, six plates, no "SEWER RAT 1" to "6".

**D9. The case band draws the encounter model's beats.** Beats go left to right joined by chevrons, so "in order" is one tile after another. A beat of several steps sits on one tray with "+" between its tiles: open together, in any order, all needed (rule 183). The open beat's tiles are cream and carry their name; locked beats show their symbols and pips so the plan is visible, and no name, which comes with the beat. A Defeat step is a red burst with the face of the one to beat, beside its symbol step in the same tray, which is ruling 11's "defeat the elite and also resolve the symbols". On-fill effects are a tab of glyphs under the tile (`StepView.onFill`: flee, call, rewrite, swap). Ghost pips (yellow, dashed ring) show what the staged spend will place, from the engine's own preview. Checked on `1-same-moment` (two steps open together), `4-elite-mid-fight` (the Peacoat's burst + "Who paid him"), `6-five-drinks` (Talk terms brings Sal: door glyph and his face on the tab), `7b-warehouse-beat-2` (two ghost pips), `r-rain` (the optional glovebox and its coin +10).

**D10. Open step names stay, everything else on a step is a glyph.** The encounter model keeps step names at two to four words (its 2.6) and the owner wants a scene that makes sense. The name says why Augie is kneeling at the bed; the symbols and pips say what it takes. Only the open beat's names show, so at most two or three names are on screen (`1-same-moment`: "WHO SENT YOU", "THE LOOSE FLOORBOARD", six words). `glyphs` drew none and floated one over the bystander; `codex` drew all of them. Label mode prints the rest.

**D11. The fist shows the way through by fighting as a state.** For an ordinary case with enemies, the band ends in a slanted "or" rule and a fist tile (`fightThrough`). While a wave is still to come it is dim and dashed with no number; once the last wave is in it lights and shows one hat per enemy standing. It never shows a turn or a count of waves left. The owner said of the hard enemies "we don't need to make it explicit": the fist does not announce when they come (the one-turn tell does that, like any intent), it shows that a way through exists and whether it is open now. Null in elites, bosses and cases with no enemies, so it never tempts a player where fighting cannot close the case. Checked on `3a-they-are-coming` (dim, the last two at the window) and `3b-they-are-in` (lit, three hats). If the owner reads it as too explicit, it goes and the aim preview (D13) stays.

**D12. Who is about to arrive: the Scene's chip at the way in, and the people there.** A wave's tell (rule 179) is a paper chip placed where they will come in (a window, a door, a drain, the edge of the frame): the door glyph, their faces, the count. Where they come from out of sight, their sprites stand at the way in darkened to a fifth of their value with a thin yellow rim, clipped to the window or doorway, so they read as people at the glass and not as holes. A waiting figure (rule 184) stands where it waits, darkened, and its rim lights when its wave's tell shows. Nothing shows before the rules have decided (rule 178's coin is tossed as the tell would first show). Slay the Spire shows each enemy's next move one turn ahead because the turn's real decision, Block or hit, needs that move, and hides the rest so fights do not become solved scripts; an arrival is a move like any other, so it gets the same one-turn telegraph. Checked on `1-same-moment` (one picker at the window), `3a-they-are-coming` (a ragpicker and the yard man), `2-cellar-turn-1` (one rat at the drain), `6-five-drinks` (Sal waiting behind his desk).

**D13. The aim preview says what a killing blow brings.** When the aimed card would kill the last enemy standing, beside the target: the door glyph with the faces that come in now (`ifCleared.comes`), or the folder with a tick for "passed", or the door glyph and a circular arrow for an elite's or boss's last wave again (`again`). It is the one place the screen warns that a kill is not free. Not in the mocks; it uses the chip of D12 on a paper tag at the target's plate.

**D14. Augie stands where the step is.** He stands at the spot of the step he last put symbols on, in that step's authored pose (`stage.augie`), facing its subject, and walks when symbols land elsewhere or a beat opens. He lunges to a target to play an Attack and comes back; he takes the hurt pose where he stands. Checked on `1-same-moment` (lips, leaning to the picker), `2-cellar-turn-1` (lips, turned to Bridget), `3a-they-are-coming` (boot, at the door), `6-five-drinks` (lips, at Sal's desk), `7a-padlock-beat-1` (key, at the padlock), `7b-warehouse-beat-2` (lens, crouched at the crates), `r-big-sal` (book, reading the ledger).

**D15. A bystander is in the picture and plainly not in the fight.** They stand behind the fight line and behind the plate's own foreground (an occluder cut from the plate: the bed, the barrels, the desk), 14% darker than the fighters, breathing. They have no plate, no bar, no ring, no intent; an aimed card gives every enemy a red ring and them none; a card dropped on them springs back. The missing plate is the signal, because every target in this game stands on one. Hover gives their name and "Not in the fight." Checked on `1-same-moment` (the landlady behind the bed) and `2-cellar-turn-1` (Bridget behind the barrels). The busts stand in for the six full-figure people the encounter model's art list asks for; the landlady has no picture yet, and the mock stands Ida Pruitt's bust in her place, which must not ship.

**D16. A line is a bubble over the speaker.** The opening line and a beat's line, at most 12 words (lint 20), in italic serif on paper, gone at the next action and kept in the log. Checked on `2-cellar-turn-1`: "It locks behind you, mister."

**D17. The background cuts when a beat moves the action.** A beat with a new place cuts in 300 ms (section 9); the band, the hand and Augie's health do not move; enemies keep their slots because they followed. A reverse shot is the plate mirrored. Checked on `7a-padlock-beat-1` and `7b-warehouse-beat-2` (the quay, mirrored so the warehouse door is on Augie's side, then inside the warehouse) and `r-big-sal` (the office mirrored, the ledger on Augie's side).

**D18. Drinking's third design is one chip and two card marks.** The Drunk chip under Augie is the glass and the drinks in him, slate-rimmed up to 2. From 3 it turns red-rimmed and adds the miss glyph with its chance and the dead-symbol glyph with its chance, both shown even when one is 0, as BRIEF 5.3 asks ("a debuff that says both numbers"). The chances are the ones the count now will roll as the next turn starts, which is when it is read (5.3), so a drink played this turn moves them at once and the player sees the bill before he pays it. What this turn's draw rolled is on the cards themselves: an Attack that will miss wears a red round stamp of the miss glyph on its picture (it can still be spent); a card with dead symbols shows its symbols faded and a red struck-socket mark in its symbol band (it can still be played). At 10 the glass becomes the refused glyph and every drink card in hand wears it. Checked on `4-elite-mid-fight` (3: 20% and 0%) and `6-five-drinks` (5: 40% and 20%, the Jab stamped, the Duck's key faded).

**D19. The table.** The burst keeps "3/3" and loses "ENERGY". The piles are a glyph and a count each at the bottom left. The spend limit is the number of dashed slots; a staged card leaves the hand and sits in its slot as a small card with its symbols (`7a-padlock-beat-1`). Nothing sits under END TURN, because the heart tag and the ghost pips already say what ending does; its hover forecast keeps every row for a player who wants the sentence. Card names and type words stay: a card is learned by its name, and "Attack" is named by the drinking rule. Key hints show as keycaps only while the keyboard was the last input.

**D20. The words that stay.** The run bar; END TURN (the owner's pennant); card names and types; the open steps' names; a line while it shows; the case title for 1.5 seconds; and the prompts that ask for an action now ("THIS KILLS YOU. PRESS AGAIN", "PUT A CARD ON TOP OF YOUR DRAW PILE", "EXHAUST UP TO 2 CARDS", "CLOSE THE CASE"), because a misread one costs a run. Everything else is a glyph, a number or a tooltip.

**D21. The screen does not lie.** Every number on a chip, tag, tile or pip is the number that will happen if the turn ends now, from the engine (rules 47, 154, the spend preview). Nothing is rounded for looks and nothing is guessed in the client.

## 4. The symbols

Fifty glyphs on a 24 by 24 grid, flat fills in skin B's colours, each drawn twice with a charcoal copy offset 1.2 by 1.4 pixels under it for the pulp-cover look. Cut lines take the colour of whatever the glyph sits on. Sizes at 1440 by 900: 28 pixels in an intent chip, 19 in a status chip, 22 in a step tile, 17 on a card. `symbols.png` shows each at 52 and 18 pixels; the paths are in `tools/glyphs.js`.

| Glyph | Family | Drawing brief | Tooltip title and line |
|---|---|---|---|
| fist | attack | A fist from the front, four knuckles up, the thumb across them. | **Punch {n}.** {n} damage to you, before your Block. |
| knife | attack | A blade point down-left, a gap, a short grip up-right. | **Blade {n}.** {n} damage to you, before your Block. |
| club | attack | A thick baton on the diagonal with a knob and two whack ticks. | **Club {n}.** {n} damage to you, before your Block. |
| hook | attack | A cane with a crook, drawn as one heavy stroke. | **Hook {n}.** {n} damage to you, before your Block. |
| bite | attack | Two jaws, an upper with two long fangs and a lower with two short. | **Bite {n}.** {n} damage to you, before your Block. |
| bottle | attack | A bottle with a label cut. | **Bottle {n}.** {n} damage to you, before your Block. |
| gun | attack | A cartridge flying left, nose, case and rim. Act 2. | **Shot {n}.** {n} damage to you, before your Block. |
| flame | room | A flame with a hollow tongue. | **Fire {n}.** {n} damage to you from the room. Block stops it; no status changes it. |
| water | room | Two rolling wave bands. | **Cold water {n}.** {n} damage to you from the room. Block stops it; no status changes it. |
| shield | Block | A plain heater shield. | **Block {n}.** Stops the next {n} damage. Gone when its owner's turn starts. |
| exposed | status | A bullseye: ring and solid centre. Never a shield, so it never reads as Block. | **Exposed {n}.** Takes 50% more from attacks. Drops by 1 at the end of its turn. |
| shaken | status | Two jagged tremor lines over a short bar. | **Shaken {n}.** Deals 25% less with attacks. Drops by 1 at the end of its turn. |
| bleeding | status | A blood drop with a highlight cut. | **Bleeding {n}.** Loses {n} HP as its turn starts, then drops by 1. Block does not stop it. |
| grit | status | A dumbbell, two plates a side. Never a fist, so it never reads as a punch. | **Grit {n}.** +{n} damage on each hit of its attacks. Lasts the whole fight. |
| drunk | drinking | A tumbler, whisky in its lower half, one ice cube. | **Drunk {n}.** As your next turn starts, each Attack you draw misses on {m}% and each card loses its symbols on {d}%. Then one drink wears off. |
| miss | drinking | A swing that goes wide: a curved arrow over a small empty ring. | **Misses this turn.** This Attack deals no damage this turn. You can still spend it. |
| dead | drinking | A symbol socket (diamond) struck through. | **No symbols this turn.** This card can't be spent this turn. You can still play it. |
| refused | drinking | The tumbler, faded, struck through. | **He refuses.** Ten drinks in, he won't take another. |
| arrive | board | A doorway at right with an arrow coming out of it to the left. | **{Names} come in.** At the end of the enemy turn. They act next turn. |
| flee | board | The doorway with the arrow going in. | **Leaves.** Walks out of the fight. |
| junk | board | A card with a crack through it. | **Junk.** Puts a {card} into your discard pile. It can't be played or spent. |
| pour | board | A small tumbler with a plus. | **Pours you one.** +{n} to your drinks. |
| hesitate | board | Two pause bars, on a dashed chip. | **Hesitates.** Does nothing this turn. |
| advance | case | A filled box, an empty one, a chevron. | **Advance.** Fills {n} box of {rival}'s meter. Full: {result}. |
| rewrite | case | A pencil writing down-left. | **Rewrite.** {Step} becomes {new step}. Progress on it stays. |
| swap | case | Two opposed arrows. | **Changes his move.** When this fills, {action} becomes {action}. |
| ko | case | A nine-point burst, the target's face on it. | **Defeat {name}.** Fills once {name} is down, before or after this opens. |
| tick | case | A heavy check. | **Done.** |
| chevron | case | A heavy right chevron, yellow once the beat before it is done. | **Then.** The next steps open when these are done. |
| plus | case | A heavy plus between tiles in one tray. | **Together.** These steps are open at once. Do them in any order. |
| hat | case | A fedora in profile, one per enemy standing. | **Standing.** {n} left to beat. |
| folder | case | A case folder with a tick. | **Passed.** Beating everyone here closes the case. Nothing extra for it. |
| coin | reward | A coin with a dollar sign cut through it. | **{n} gold** when this fills. |
| heart | you | A plain heart; with a minus, HP you will lose. | **−{n} if you end now.** {Who: how much} after your Block takes {b}. |
| first | you | An arrow up to a bar. | **Fill this first.** This turn's symbols go here before the case. Key O. |
| clue | you | A pinned note. | **Clue.** The story remembers this. |
| next | you | A double chevron, worn as a badge. | **Next turn.** Happens as your next turn starts. |
| deck | table | Two cards, a diamond on the front one. | **Draw pile, {n}.** Order unknown except what you've seen. Key D. |
| discard | table | Two cards fanned, one tipped. | **Discard pile, {n}.** Key X. |
| eye | table | An open eye. | **Seen on top, {n}.** The next {n} cards you will draw, left to right. |
| exhaust | table | A card with a flame cut in it. | **Exhausted, {n}.** Gone until the case ends. |
| spend | table | A tray with an arrow rising out of it. | **Spend.** Cards here put their symbols on the case when you end your turn. Key S. |
| undo | table | An arrow curling back left. | **Undo.** Take back your last action. Key Z. |
| link | card | Two chain links. | **Paired.** Shares a symbol with a card beside it, so its Paired text applies. |
| boot, lens, lips, key, book, wild | symbol | The client's own card symbols, unchanged, so cards and tiles agree. The mocks draw stand-ins. | **Boot.** Brute strength. (**Lens.** Looking. **Lips.** Talking. **Key.** Getting in. **Book.** Knowing. **Wild.** Counts as any one symbol.) |

Instance tooltips (a title, one line, and for an attack a small line of arithmetic):

| On | Title | Line |
|---|---|---|
| An intent, one hit | **Hook 5** | 5 damage to you, before your Block. |
| An intent, two hits (`5a-tooltip-intent`) | **Two Swings · 2×10** | Two hits of 10, 20 in all, each before your Block. *7, his Grit +2, ×1.5 as the Goon's Grab leaves you Exposed first, ×0.75 as he is Shaken.* |
| An intent with a rider | **Grab 2 · Exposed 2** | 2 damage to you, then 2 Exposed on you. |
| An intent that does nothing now | **Call the Boys** | A Goon would come, but two are here. Nothing this turn. |
| A status (`5b-tooltip-status`) | **Exposed 2** | Takes 50% more from attacks. Drops by 1 at the end of its turn. |
| The Drunk chip (`6-five-drinks`) | **Drunk 5** | As your next turn starts, each Attack you draw misses on 40% and each card loses its symbols on 20%. Then one drink wears off. *At 10 he refuses another drink.* |
| An open step | **Who sent you** | 1 of lips or boot. Together with The loose floorboard. |
| A locked step | **Down the stairs** | 3 of boot or key. Opens when the first two are done. |
| A step with an on-fill | **Talk terms** | 2 of lips or key. When it fills, Big Sal stands up. |
| The fist, dim | **Or fight through** | Once nobody else is coming, beat everyone here and you're through. |
| The fist, lit | **Fight through: 3 standing** | Beat these three and the case closes. Nothing extra for it. |
| A bystander | **The landlady** | Not in the fight. |
| A waiting figure | **Big Sal** | Not in the fight yet. |
| An enemy plate | **Ragpicker 2** | 14 of 14. Click for its pattern. |
| The heart tag | **−18 if you end now** | Pickpocket 4, Goon 2, Peacoat 10 and 10; your Block takes 8. |
| The band | **Somebody's Been in Her Room** | Who sent you and The loose floorboard, then Down the stairs. |

## 5. The Act 1 cast in this language

The check that the set is whole. Every enemy and Scene action in `content-noir/src/act1`, with the encounter model's changes.

| Who | Actions as chips |
|---|---|
| Sewer Rat | red bite 2 |
| Pickpocket | red fist 4 / slate shield 6 |
| Mugger, the yard man | slate grit +1 / red club 3 (counts his Grit) |
| Goon | red fist 5 / red fist 2 with a bullseye 2 rider |
| Nightbird | paper door, Leon's face, 1 / red bullseye 2 alone / paper flee |
| Mack | red knife 5 with a drop 2 rider / slate shield 8 |
| Jungle Buzzard | slate grit +2 / red bottle 5 |
| Yard Bull | slate shield 8 / red club 8 with a tremor 2 rider |
| Ragpicker | red hook 5 / red junk 1 |
| The Butler | yellow advance +1 |
| Big Sal | red fist 8 / paper door, a Goon's face, 1 (dashed 0 at two Goons) / slate shield 10 and grit +1 |
| The Peacoat | red fist 2×7 before statuses / slate shield 12 and grit +2 |
| The Professor | paper door, a Pickpocket's face, 1 / red club 8 with tremor 2 / slate shield 12 and grit +1 |
| The Ragman | paper door, a Debtor's face, 1 / red hook 10 / red hook 2×7 (Count It Twice) / slate shield and grit |
| Debtor | red fist 3 |
| The enemy that pours (ruling 19 d) | red pour +1 |
| The runner (new) | yellow advance +1 |
| Scenes | paper door with faces at the way in (every wave's tell) / red flame n at the window / red water n on the water / yellow rewrite over the tile (the lights, the car barn) / nothing |

## 6. Words at the five reference moments

Counted from the rendered mock pages by `tools/build.mjs`: every visible text token with a letter in it, card rules text left out, an open tooltip and a line counted apart. Today's counts are `glyphs`' measurement of the built client with the same rule (`ui-glyphs.md` section 1), so the columns compare. The four moments other than the first are redrawn in the same state as today's photographs (`r-big-sal`, `r-boss`, `r-rain`, `r-crowded`), as the encounter model would have them at that point: Big Sal's talk done and the reverse shot, the boss's beats, the rain's cold water at 3.

| Moment at 1440 by 900 | Today: screen + cards = all | This design: screen + cards = all | Of the screen, the encounter's own words |
|---|---|---|---|
| B-encounter, the cold open, turn 1 (`1-same-moment`) | 74 + 13 = **87** | 17 + 13 = **30** | 8: WHO SENT YOU, THE LOOSE FLOORBOARD, END TURN |
| Big Sal's back office (`r-big-sal`) | 100 + 18 = **118** | 13 + 15 = **28** | 4: THE LEDGER, END TURN |
| The Ledger Cage (`r-boss`) | 111 + 19 = **130** | 14 + 14 = **28** | 5: READ THE DEBTS, END TURN |
| A Truck off Pier Nine (`r-rain`) | 86 + 11 = **97** | 14 + 11 = **25** | 5: THE CAB DOOR, END TURN |
| The wine cellar, six rats (`r-crowded`) | 88 + 13 = **101** | 13 + 13 = **26** | 4: CALM HER, END TURN |

Nine of each screen count are the run bar in both columns. The card column drops by the PAIRED tabs, now a link glyph. The first moment of a case adds its opening line until the first action (the landlady's is 11 words; the cellar's, in `2-cellar-turn-1`, is 5). An open tooltip adds 13 to 29 (`5a`: 25, `5b`: 13, `6`: 29). Counts are in `words.json`, with every word listed.

## 7. What the rules engine must tell the screen

The encounter model's new observation fields are the base (`encounter-v2.md` section 5). How each is drawn, and what the screen still needs on top. The rule throughout is `codex`'s: the client draws facts and sends actions; it never parses `IntentView.text`, evaluates a card, rounds damage or guesses a future enemy from a picture.

| Field (encounter-v2) | Drawn as |
|---|---|
| `stage.place {plate, mirror, raining}` | The plate, flipped for a mirror, the rain layer. A change between observations is the 300 ms cut. |
| `stage.augie {at, pose}` | Augie's spot and pose; a change is the walk. |
| `stage.people [{who, name, at}]` | Bystanders; `name` is the hover. |
| `stage.waiting [{enemy, cast, at}]` | Waiting figures. |
| `stage.line` | The bubble. |
| `beats [{state, steps}]` | The band's trays and tiles; `StepView.at` is where a hovered tile lights its spot; `goal` is symbols and pips or the burst; `onFill` is the tab. |
| `scene.intents` | Room chips and tells. |
| `IntentView {how, hits, perHit, block, applies, arrives}` | The chip, its glyph, "2×10", riders, the door with faces. |
| `ifCleared` | The aim preview (D13). |
| `fightThrough {open, standing}` | The fist (D11). |
| `beatOpened`, `waveIn`, `stepWorked`, `encounterEnded.way` | The cut and the line, the walk-in, Augie's walk, the end card ("Cracked" or "Passed"). |

What the screen needs beyond that:

1. **Intent parts the model's `IntentView` does not yet name.** `nothing: reason | null` (rule 155: an action that does nothing now, drawn dashed with its true 0); `adds: {card, pile}` (junk); `drinks: n` (pour); `flees: true`; `hesitates: true`; `advance: n`; `rewrite: {step, to}`; and `byThen: StatusId | null`, the status not yet on anyone that changes `perHit` (D5). In the order the action does them.
2. **Where a tell stands.** `scene.intents[i].at: Mark` for any intent with `arrives`, from a new `Place.ways: {id, at: Mark, clip?: polygon}` (the window, the drain, the stair head) and a `WaveDef.via` naming one. The clip lets the dark figures stand in the glass.
3. **Which waiting figures a tell is about.** `stage.waiting[].due: boolean`, true while their wave's tell shows, so the rim lights.
4. **Incoming, with its parts.** `incoming {total, afterBlock, unknown, bySource: [{actor, total, afterBlock}]}` in the order Block absorbs them; `unknown` is true only for a hidden intent or a draw that changes the sum. Stalling's term is gone.
5. **The spend preview keyed by step.** `preview.placed: Record<StepKey, number>` for the ghost pips, from one forecast per staged plan (`codex`'s contract: real HP, the stop conditions, certainty per value). Today the preview counts by name and stops at an arrival.
6. **Drinking's third design.** `drunk {count, next: {miss, dead}, refuses}` with `next` the percentages `count` will roll as the next turn starts; on each hand card `misses: boolean` and `symbolsDead: boolean`, rolled as it came into the hand; on a drink card `refused: boolean`. Blurred and Reeling fields go.
7. **Names for tooltips.** `EnemyView.name` as the log numbers it, with `cast`; a short status-timing table in core (`statusInfo[id].drops: endOfTurn | startOfTurn | never`) for the tooltip lines. No new state.
8. **Art data.** The manifest's `people` (one image each with height, canvas, baseline, anchor, as `characters`) and per plate `occluders: polygon[]` (the bed, the barrels, the desk). The mocks cut them by hand from plate fractions.
9. **Not drawn.** `turn` stays for the log and is never on the screen; the coin is not observable until its tell shows.

## 8. At 1024 by 768, and without hover

**1024 by 768.** One scale, `u = max(0.8, min(W/1440, H/900))`, so 0.8 here. Intent chips are 34 pixels tall with 22-pixel glyphs and 27-pixel numbers; status chips 22 pixels with 15-pixel glyphs, each given an invisible 44 by 44 hit area; tiles 54 pixels; cards 114 by 163; END TURN 189 by 74. The plate scales to cover the stage with its feet line kept (the manifest's 0.82). Six rats fit with a chip and a plate each (`r-crowded-1024x768.png`). A figure whose chips would leave the top or cross the band takes them beside its head (the Peacoat, `4-elite-mid-fight-1024x768.png`). The smallest text is a card's rules text at 10.8 pixels; it should get a 12-pixel floor.

**Touch.** A 400 ms long-press on any chip, tile, plate, person or pile opens its tooltip pinned beside it; the next tap anywhere closes it. Cards keep press-and-drag and their inspect panel. The menu's Labels item turns on label mode, which prints every glyph's title under it until turned off.

**Keyboard.** Tab goes through the band's tiles, each enemy (plate, then its chips), the room's chips, Augie, the people, the hand, the slots, undo and END TURN; arrows move within a group. Focus opens the tooltip at once. Today's keys keep their jobs and show as keycaps on their controls only while the keyboard was the last input. "?" toggles label mode.

**Screen readers.** Every chip's label is the engine's own sentence (`IntentView.text`, the step's text), the same sentences the log keeps.

## 9. What moves, and when

| What | When | How, in milliseconds |
|---|---|---|
| Title card | The encounter opens | Case name fades in 200, holds 1100, out 200. Any input skips it. |
| Opening line | With the title card | Bubble in 180 (rises 6 px); stays until the first action; out 200. Turn 1 starts on the first input or after 2500. |
| Augie's walk | `stepWorked` to a new spot, or `beatOpened` | 200 plus 600 per half screen, capped at 900, ease in-out, a 3 px bob every 280; turns to face the subject in 80 at the start; pose cross-fade 120 on arrival. |
| Attack | An Attack is played | Lunge to a figure's width from the target 160, hit frame 90, back 200. Target: hit pose 250 and 6 px knockback. A miss: the stamp flies off the card 150, the swing passes. |
| Hurt, drink | Augie is hit, a drink is played | Hurt pose 300 with a 5 px shake; drink pose 450. |
| Intent chips | Intents are shown (rule 53) | Old chips out 100; new ones pop from 85% to 100% in 150, left to right 40 apart. |
| A tell | A wave's tell shows | The Scene's chip pops 150; the dark figures fade in at the way in over 400; a waiting figure's rim lights over 300. |
| A wave comes in | `waveIn` | The figures brighten to full colour over 250 while walking to their slots at Augie's walking speed (about 700 across a third of the screen); the others re-space in 300; plates and chips fade in 150 after they stop. A cleared room's pull starts at once after the last hit. |
| Bystander idle | Always | Height +1.2% from the feet and back over 3200 (sine); sway ±1.5 px over 5000; phase offset 0 to 1600 per person. Nod 6 px over 250 when a symbol lands on their step. Flinch 4 px over 200 when a hit lands within a figure's width. Exit: slide 30 px to the nearest edge and fade over 600 when the beat that drops them opens. |
| Waiting-figure idle | Until their wave | The bystander idle at half the amplitude. |
| Background change | `beatOpened` with a place | Dip to SLATE_DARK in 120, hold 60 while the people are restaged, up on the new plate in 120: 300 in all. Play does not stop; band, hand and HP do not move. A mirror is the same cut. |
| Status chips | A status changes | The count flips in 150; a new chip slides in 150; a chip at 0 fades out over 200. |
| Plan feedback | A card is staged, played or undone | Heart tag number rolls in 120; hatch moves in 120; ghost pips fade in 120. |
| The fist | `fightThrough.open` turns true | Dim to lit over 300, one pulse to 115% and back in 200. |
| Drinking marks | A card is drawn | The card lands in 250; its miss stamp thumps on 150 after; dead symbols fade to 28% over 200. |
| Tooltip | Hover, focus, long-press | Hover opens after 250, fades in 120; focus at once; long-press at 400. |
| Reduced motion | The system setting | No idles, no walks (Augie cuts to his spot), cuts are instant, tooltips at once. |

## 10. The mocks, and the colour

Static HTML and inline SVG over the finished art by path (`art-runs/yard-noir/final/B/`), laid out by `tools/screen.js` from a spec shaped like the observation (`tools/specs.mjs`), photographed with Playwright by `tools/build.mjs` at 1440 by 900 and 1024 by 768 with no console errors or failed requests. `node art-runs/yard-noir/review/ui-v2/final/tools/build.mjs`, then `tools/side.mjs` and `python3 tools/palette.py`, rebuild everything.

| File | What it shows |
|---|---|
| `1-same-moment-*.png`, `1-side-by-side.png` | The moment of today's `B-encounter-1440x900.png` under the new case: the landlady behind the bed, Augie questioning the picker, a second picker at the window. Beside today's. |
| `2-cellar-turn-1-*.png` | A case on its first turn with a bystander and her line: Bridget behind the barrels, Augie turned to her, the drain's tell. |
| `3a-they-are-coming-*.png`, `3b-they-are-in-*.png` | The turn the last wave is at the window, and the turn after, with the fist lit. |
| `4-elite-mid-fight-*.png` | Twelve Dollars and a Watch, turn 6: statuses on both sides, 2×10 with its by-then mark, the Goon's Grab with its rider, the Peacoat's burst beside "Who paid him". |
| `5a-tooltip-intent-*.png`, `5b-tooltip-status-*.png` | The same with a tooltip open on the Peacoat's intent, and on the Goon's Exposed. |
| `6-five-drinks-*.png` | Big Sal's office, beat 1, five drinks: the Drunk chip and its tooltip, a Jab stamped to miss, a Duck with dead symbols, Sal waiting behind his desk. |
| `7a-padlock-beat-1-*.png`, `7b-warehouse-beat-2-*.png` | The Gray Homburg: the quay (mirrored) for the padlock, then the warehouse for the crates, with a staged spend and its ghost pips in each. |
| `r-*.png` | Today's other four moments, redrawn for the word count. |
| `symbols.png` | Every glyph. |

Looked at, and fixed before this was written: the landlady's bust was half again Augie's size (now seated behind the bed at his scale); the window tell was a black blob above the frame's top (now darkened figures in the glass and a chip beside the window); the Drunk tooltip covered the very cards it explains (now above the chip); the drinks tooltip and the intent tooltip covered other intents (moved); a staged card showed twice (it now leaves the hand); Augie's Block shield vanished on the blue plate (now rimmed in cream); the coin glyph read as a power button (now a dollar sign).

**Colour.** `tools/palette.py` photographs each mock again with every painting, sprite, card picture and face hidden as flat grey, then classifies each remaining pixel (`palette.json`). Saturated means HSV saturation at least 0.35 and value at least 0.25; near-black means value under 0.2. Hue buckets: red 345 to 15 degrees, orange 15 to 45, yellow 45 to 70, blue-slate 170 to 260.

| Mock | Near-black | Saturated | Saturated by hue: blue-slate / red / yellow / orange | Within RGB distance 40 of a skin token | Stage overlay only: blue-slate / red / yellow / orange |
|---|---|---|---|---|---|
| 1-same-moment | 3.6% | 76% | 88.2 / 8.3 / 3.1 / 0.3 | 97.3% | 70.0 / 23.1 / 6.8 / 0.1 |
| 2-cellar-turn-1 | 3.9% | 75% | 87.5 / 9.6 / 2.6 / 0.3 | 97.2% | 68.0 / 29.8 / 2.2 / 0.0 |
| 3a-they-are-coming | 3.9% | 77% | 87.4 / 7.3 / 5.0 / 0.3 | 97.7% | 54.7 / 22.6 / 22.7 / 0.1 |
| 3b-they-are-in | 3.4% | 77% | 85.5 / 9.2 / 5.0 / 0.3 | 97.6% | 50.3 / 28.0 / 21.7 / 0.1 |
| 4-elite-mid-fight | 4.3% | 75% | 84.9 / 10.4 / 4.4 / 0.3 | 97.3% | 37.0 / 44.8 / 18.1 / 0.1 |
| 6-five-drinks | 4.6% | 68% | 88.1 / 8.7 / 3.0 / 0.3 | 96.7% | 56.8 / 37.7 / 5.3 / 0.1 |
| 7b-warehouse-beat-2 | 3.1% | 80% | 87.6 / 8.1 / 4.0 / 0.3 | 97.9% | 53.1 / 33.6 / 13.2 / 0.1 |
| r-crowded | 3.4% | 77% | 86.8 / 10.3 / 2.6 / 0.3 | 96.9% | 59.0 / 39.1 / 1.9 / 0.0 |

The other six pages fall inside these ranges. The interface is skin B's slate first, red for harm, yellow for the case and for help. Orange is 0.3% of the saturated pixels everywhere, the anti-aliased edge where red meets yellow in the burst and the pennant; it is not orange and black. Near-black is 3 to 5%, the charcoal offset under each glyph and chip and the bars' troughs. 96 to 98% of all interface pixels are within a small distance of one of the nine tokens; the rest are anti-aliased edges against the grey stand-in. Over the picture red rises with the number of things about to hit you (45% in the elite fight), which is the channel doing its job.

## 11. Where the owner's words go two ways

| The words (BRIEF 5.4) | The two readings | Chosen |
|---|---|---|
| "2x10" | Count first as spoken, or damage first as in Slay the Spire | Count first and small, the hit big (D3). |
| "they don't tell you exactly what it is. I'm fine with ... showing what the debuff will do" | A generic debuff mark, or the exact status | The exact status and count (D4). |
| "decide whether to make them unified or significant later" | Each weapon a damage type, or one meaning | Seven drawings, one meaning; room damage apart because the rules make it so (D2). |
| "Status conditions ... under your character" | Under Augie only, or under everyone | Everyone, as in a fighting game (D6). |
| "it shows how long the status lasts or the amount of it" | Mark which statuses decay, or let the count do both | The count does both; the tooltip says which (D6). |
| "we don't need to make it explicit" | No mark of the way through, or no mark of when the hard enemies come | The fist shows whether the way through is open, never when anyone comes (D11). |
| "slight animation ... not interactable" | A full figure that idles, or the art that exists | Busts behind the plate's foreground now, full figures when painted (D15). |
| "concurrently or ... in parallel" | One after another or together | The encounter model's beats: chevrons for in order, "+" for together (D9). |
| "a debuff that says both numbers" (5.3) | This turn's chances, or the next turn's | The next turn's, which the count now will roll; this turn's results are on the cards (D18). |

## 12. Open for the maintainer

1. **Open step names on screen** (D10). The alternative is `glyphs`' none. Recommend the names: six words at most, and the scene reads as a story.
2. **The fist** (D11). Recommend showing it; the fallback is the aim preview alone, as `encounter-v2.md` decision 3 says.
3. **The Drunk chip's chances are next turn's** (D18). If the owner means a roll when the card is played, the chip and the card marks change; the maintainer's reading in BRIEF 5.3 rolls on the draw.
4. **Art.** The six full-figure people of `encounter-v2.md` section 7, the landlady first (the mock's Ida Pruitt bust must not ship), and an occluder polygon per plate for each person who stands behind its foreground.
5. **The card symbols.** The mocks draw stand-ins; the build uses the client's own `glyphs.ts` silhouettes so cards and tiles agree.
6. **Rules text floor.** A 12-pixel floor for card rules text at 1024 by 768.
