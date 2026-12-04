# The combat screen read by eye: a glyph language ("glyphs" design)

One of three independent designs of the encounter screen after BRIEF 5.4. It builds nothing. It answers the owner's "there are way too many words ... I want the combat to be visual. I don't want to read a bunch of language if I don't have to" (2026-12-04, BRIEF 5.4), starting from the symbols.

The answer in one paragraph: every sentence the combat screen shows today becomes a glyph, a number, a colour or a tooltip. A chip over each enemy's head says what it will do: a glyph for what, a number for how much, and a chip colour for whom it touches. A row of chips under every character says what is on them. The case band is a row of symbol tiles with no names. At rest the five photographed moments drop from 87 to 130 words to 22 to 26, and the remaining words are the run bar, END TURN, card names and types, and one step name in the picture. Every number shown is the number that will happen.

Mocks and tools: `art-runs/yard-noir/review/ui-v2/glyphs/` (all paths below are relative to it unless they start at the repo root). The four asked-for screens are `M1-ordinary-case-turn1`, `M2-elite-mid-fight`, `M3-bystander-arrival` and `M4-same-as-today` (with `M4-same-as-today-side-by-side.png`), each at 1440 by 900 and 1024 by 768. The four `redraw-*` screens redraw today's other photographed moments in the same game state so the word count compares like with like. `glyph-sheet.png` shows every glyph.

## 1. Today's screen, counted

`tools/count-words.mjs` opens the built client (`yard/packages/client/dist`, built from the same commit as the screenshots), reaches the five moments of `shots/skin-b/` the way `e2e/skins.spec.ts` does, and counts every visible text node except a hand card's own rules text (`[data-fit-text]`). A word is a token with a letter in it, so the key hints D, X, S and H count. Its photographs are `client-today-*.png`; every string with its region is in `today-words.json`, and each moment's observation is in `tools/today-observations.json`.

| Moment at 1440 by 900 | Today: screen | Today: card furniture (names, types, PAIRED) | Today: all | Glyphs: screen | Glyphs: cards | Glyphs: all |
|---|---|---|---|---|---|---|
| B-encounter (cold open, turn 1) | 74 | 13 | **87** | 11 | 13 | **24** |
| B-encounter-big-sal | 100 | 18 | **118** | 11 | 15 | **26** |
| B-encounter-boss | 111 | 19 | **130** | 11 | 14 | **25** |
| B-encounter-rain | 86 | 11 | **97** | 11 | 11 | **22** |
| B-encounter-crowded | 88 | 13 | **101** | 13 | 13 | **26** |

Nine of the screen words are the run bar in both columns (ACT, THE, PRUITT, GIRL, DAY, GOLD, DECK, CASEBOOK, LOG). The run screens are fine for now, so this design leaves the run bar alone. Without it the encounter's own words go from 65, 91, 102, 77 and 79 to 2, 2, 2, 2 and 4: END TURN, and in the cellar "Calm her". The glyph counts are measured the same way from the mocks (`mock-words.json`, written by `tools/build.mjs`). An open tooltip is left out of both counts, since today's count has none open either.

Words that go by BRIEF 5.4's ruling and not by this design: "TURN 1 · HEAT ON 5" and its track (no timer), and Stalling's line. Words that go by BRIEF 5.3's third drinking design: the bill sentence, REELING and the Blurred stamp. The mocks draw the rules as ruled, so they draw neither.

## 2. The decisions

Each decision names the reason, the real case it was checked on, and what it replaces.

### D1. Three channels: a glyph says what, a number says how much, the chip's colour says whom it touches

| Chip | Colour (skin-b.ts) | Means | Act 1 example |
|---|---|---|---|
| Harm | RED fill, CREAM glyph and number | it costs you HP or a card | Goon's Punch: fist 5 |
| Self | SLATE fill, CREAM | the enemy makes itself harder | Pickpocket's Duck Away: shield 6 |
| Board | PAPER fill, INK | someone comes in | Big Sal's Call the Boys: door, Goon's head, 1 |
| Case | YELLOW fill, SLATE_DARK | the case itself changes | the Butler's Feeds the Fire: meter +1 |
| Nothing now | no fill, dashed CREAM rim | the action would do nothing | Call the Boys with both Goons standing |

Reason: the owner wants to read combat by eye, and the first question at a glance is "who is hitting me this turn". A fixed colour per target answers it before any glyph is read. Slay the Spire does the same with its intent families (an attack, a block, a buff and a debuff each have their own look) for the same reason: a row of monsters is scanned for threats first.

Checked on M2: of the three chips over the Pickpockets and the Peacoat, the two red ones hit and the slate one guards, read at a glance. Replaces: today's paper speech bubbles with sentences ("Grab: 3 damage and 2 Exposed on you").

### D2. The weapon is flavour; harm from the room is a rule

An attack's glyph is the weapon in the enemy's hand: a fist (punch, jostle, swing, shove, grab, Two Swings), teeth (bite), a blade (Razor), a club (bottle, club, hook, hooked pole, the Professor's cane), and later a bullet (Act 2's guns). None of them changes a rule. Damage from the room is a different family, fire or water, because by rules 64 and 66 it is not an attack: no Exposed, Shaken or Grit changes it.

Reason: in Act 1 every enemy attack obeys one rule (65), so a weapon that meant something would be a rule the engine does not have. As flavour it matches the pose the art already has (the Goon punches, the rat bites, the Ragpicker swings his hook) and needs no lesson. The owner's "maybe an arrow to indicate piercing damage" is kept in reserve. If a later act adds damage Block cannot stop, it gets one mark over any weapon (an arrow through the shield), never a new weapon. This is the owner's "unified or significant, later": unified now, with the one difference the rules make.

Not borrowed: Slay the Spire grows its attack icon with the damage so a glance ranks threats. Act 1's hits sit in a narrow band (lint 8: single hits 2 to 8 in ordinary cases), and the number is printed at display size on every chip, so a second scale would say the same thing twice.

Checked on the redraw of Big Sal (fist 5, fist 3), M3 (teeth) and the rain (water 4 over the truck in the harbour). Replaces: the attack fist that today's bubble draws in front of every sentence.

### D3. Several hits read "2×10": the count small, the hit big

The hit count is printed small with a ×, then the damage of one hit at display size. Rule 67 works each hit on its own, and Block and statuses act per hit, so the per-hit number is the one the player plans with. A count that depends on the board (the Ragman's Foreclose, 4 for each Debtor standing) is printed as it will be (rule 47).

The owner's words go two ways here. "Shooting 2 bullets at you ... 2x10" puts the count first; Slay the Spire writes the damage first ("10x2"). The owner's order is kept, and the size difference settles it: the big number is always one hit. The tooltip says the total ("Two hits of 10, 20 in all").

Checked on M2: the Peacoat's Two Swings is 2×10 by rule 65: (7 + his Grit 2) × 1.5 (you are Exposed, 2 now and 1 after your turn) × 0.75 (he is Shaken 1) = 10.125, rounded down to 10. Replaces: "Two Swings 7x2".

### D4. A status an intent puts on you rides on its chip, drawn as the chip it will become

A rider is the same chip that will sit in your status row (D6): its glyph and its count, on paper with a red rim, butted against the harm chip. An intent that only puts a status on you (the Nightbird's Distract) is the rider alone at chip height.

The owner: "the symbol that shows the status condition that they're going to inflict", and, of Slay the Spire's vague debuff icon, "I'm fine with, if it's not a super complicated thing, showing what the debuff will do". With four statuses (rule 78) nothing is complicated, so the exact status and count show. One glyph per status everywhere also means a rider teaches the status row before it lands.

Checked on the redraw of Big Sal: the second Goon's Grab is fist 3 with a bullseye 2. Replaces: "Grab: 3 damage and 2 Exposed on you".

### D5. "By then" shows only when it changes the number

Every intent number already counts the statuses as they will be when it lands (rule 47). Today the bubble adds "by then: your Exposed 1" whenever a count differs, even when the number does not. In this design a small status glyph sits on the number only when a status the rows do not show yet changes it, and the tooltip says which.

Checked on the redraw of Big Sal: you are Exposed 2 now and 1 when the Goons swing, and both multiply by 1.5, so the two "by then" lines go and no mark shows. Night Court is the case where the mark appears: the Nightbird's Distract puts 2 Exposed on you before the Mack's Razor in the same enemy turn (the tuning note in `content-noir/src/act1/enemies.ts`), so the Razor's 7 carries a small bullseye. Replaces: the "by then" line, 5 words a bubble.

### D6. A status row under every character, fighting-game style

Under each HP bar sits one row of chips, each a glyph and its count. Debuffs are paper with a red rim (Exposed, Shaken, Bleeding). Buffs are slate (Grit). Drunk is paper with a slate rim, and a red rim once it bills (D7). The count is the stacks, and the tooltip says how it moves: Exposed and Shaken count the turns left and drop by 1 at the end of their side's turn; Bleeding is the HP lost as the turn starts and then drops by 1; Grit is the bonus per hit and stays; Drunk is the drinks and drops by 1 as your turn starts. Block is not a status (rule 78), so it sits on the HP bar's left end as a shield and its number.

The owner: "Status conditions ... under your character ... Street Fighter style ... Mostly they decay by one per turn so it shows how long the status lasts or the amount of it. Then you can hover over and it gives a slight tooltip." The count alone does both jobs the owner names, so the chips carry no second "this one decays" mark. The tooltip says it. Slay the Spire puts powers in the same place, under the health bar with a number, and Block as a shield on the bar's left end. It does so because what is on a body belongs at that body: "how hurt" and "how buffed" are one look, and Block is drawn in front of the bar because it is spent before HP.

Checked on M2: Augie has shield 8 on the bar, then bullseye 2, dumbbell 1 and glass 3 with its two chances; the first Pickpocket has tremor 2 and drop 2; the Peacoat has dumbbell 2 and tremor 1. Replaces: the "EXPOSED 2 · SHAKEN 1 · BLEEDING 2" word chips and "BLOCK 6".

A narrow enemy wraps its row to two lines; a fifth status and later fold into a "+N" chip that opens the inspect panel.

### D7. Drunk under the third design is one chip that says both chances

BRIEF 5.3's third design: the screen counts drinks, nothing happens up to 2, and from 3 each Attack drawn may miss and each card drawn may have dead symbols, with the chances read as the next turn starts. "While either chance is above zero the detective carries a debuff that says both numbers." So Augie's row holds one Drunk chip: the glass and the drinks in you, then, once either chance is above zero, the swing-wide glyph with its chance and the struck socket with its chance. At Drunk 3 that is 20% and 0%; the 0% shows because the ruling says both numbers, and it tells the player the second cost is one drink away.

The draw's results are on the cards themselves (the maintainer's reading in 5.3: rolled as a card comes into the hand and shown before you act). An Attack that will miss wears a red round stamp with the swing-wide glyph on its picture. A card with dead symbols shows its symbols faded and a struck socket in its symbol band.

Checked on M2: Drunk 3 now, so the next turn rolls 20% and 0%; this turn's hand was drawn at Drunk 4 (20% and 20%), and the Jab came up missing and the Duck with dead symbols. Replaces: DRUNK and its glasses in the clip, the bill sentence, REELING, and the Blurred stamp's "CAN'T PLAY · CAN'T SPEND".

### D8. Intents over heads; the room's intent where it happens

Each enemy's chips sit over its head, one row, with the number at the head's height. A figure too tall for the stage (the Peacoat at 1440 by 900) has its chips beside its head. The Scene's chips sit in the picture at the place the thing comes from: an arrival at the door, cold water on the water, fire at the window.

Reason: Slay the Spire shows every enemy's next action over its head one turn ahead, because the game is planning against a telegraph: whether the hand holds the Block a telegraphed hit asks for is the skill. That is the owner's own reason for fights that last ("there's a good chance that you just don't draw the block you need"). The Scene's plaque named a place the picture already shows; putting the chip at the door says where and who.

Checked on M3 (the arrival over the cellar door) and the rain (the water over the sunk truck). Replaces: the Scene plaque ("DOT'S ROOM / 1 Ragpicker arrives", "THE COLD WATER / Cold water: 4 damage to you") and the intent lane's bubbles.

### D9. An arrival is a chip and a dark figure where they will come in

The chip is paper: the door glyph, the round head of who comes (cropped from their own idle pose), and how many. "Up to N" adds N hat pips, one filled for each standing. When the cap is reached the chip goes dashed and empty, because the action does nothing now (rule 155). The one who is about to come in also stands in the picture as a dark figure at the place they will enter, with no plate and no bar.

Reason: BRIEF 5.4 takes the clock away and puts the pressure in the people: "around the fifth turn ... more or harder enemies show up". Without a clock the warning has to be someone you can see coming, a turn ahead, the same way an intent is.

Checked on M3 (two rats at the head of the stairs, the chip on the door), M4 (a second Ragpicker in the doorway's shadow) and the redraw of Big Sal (Call the Boys dashed, both hat pips filled). Replaces: "1 Ragpicker arrives", "Call the Boys: 1 Goon arrives, up to 2 Goons", "Open the Ledger: 1 Debtor arrives".

### D10. A bystander is in the picture, breathing, and has no plate

A person a step mentions (the maid, the landlady) is painted into the scene: behind cover or in the background plane, a little less saturated and darker than the fighters, with a slow breathing loop (2 px over 3.2 s). They have no HP bar, no status row, no intent, no hover ring, and a card cannot be aimed at them. In this game every target has a plate under its feet, so the missing plate is the signal. When the current step is about them, the step's tile stands over them with the step's name: the one step name the screen shows at rest. Hovering or long-pressing them says who they are and "not in the fight".

The owner: "they should have slight animation ... while still being clear that they're not interactable with". Sixteen people have portraits only (`art-runs/yard-noir/final/B/manifest.json`), so a bystander is a portrait behind something in the room. M3 puts Bridget behind the near barrel: the barrel is a second copy of the background clipped to its outline and drawn over her.

Checked on M3. The cold open's landlady has no portrait; staging her needs one (art ask, section 8). Replaces: nothing on today's screen; it is new.

### D11. The case band: tiles of symbols, chevrons for "in order", lanes for "together"

A step is a tile: the symbols it accepts (two joined by a slash), and under them one empty pip per symbol it needs, filled yellow as symbols land. The current tile is cream with the red ring and yellow halo the skin already gives it; waiting tiles are slate; a filled tile is yellow with a stamped tick. A small index digit stays in each corner, because the log and a Rewrite name steps by number.

- Defeat a named enemy: a knockout burst with that enemy's head on it.
- Defeat all: the burst with one hat per enemy standing.
- A step with two ways ("Defeat all enemies, or 3 of boot or key"): a split tile, the burst and the symbols divided by a slash.
- Survive N enemy turns: an hourglass and N pips.
- What happens when it fills (rule 138): a tab under the tile in the intent vocabulary, such as the door with the arrow going out, the Debtor's head and two hats for "every Debtor flees", then the pencil and the Ragman's head for his swapped action.
- The optional step: a dashed tile beside the band with its reward (coin +10, heart +4, a clue note) and the "first" arrow toggle (key O).
- A rival: a row of boxes with the rival's head and the result's chips (door, Yard Bull's head, 1).
- A Scene's Rewrite coming next enemy turn: a yellow pencil tag over the tile it will rewrite.

How steps relate: tiles in one row go in order, joined by chevrons. Rows stacked in the band are open together and join a case-file folder through a bracket. The case closes when every row reaches the folder. BRIEF 5.4 asks each case to say which, and ruling 11's default for elites ("the case closes when both are done, in either order") is the first case that needs it. If a case can also be passed by beating every wave (5.4's "you can pass just by fighting"), that is one more row with a knockout tile, joined to the folder with a slashed bracket that reads "either". Which waves the knockout tile may show before they arrive is for the rules design to say.

The owner wrote "whether the actions need to be done concurrently or they can be done in parallel". Read as "one after another, or open together", which is how 5.4's ruling reads it.

Checked on M1 (a split tile and an on-fill tab), M2 (two rows: the symbol steps, and the Peacoat's burst beside them), the redraw of the boss (five tiles and the on-fill tab) and the rain (the optional glovebox). Replaces: each step card's title ("2 THE LOOSE FLOORBOARD"), its goal line ("2 of [lens] or [book]"), the on-fill sentence, and the optional's "OPTIONAL · IF FILLED: gain 10 gold · TAKE SYMBOLS FIRST (O)".

### D12. Augie's plate: no name, no "HP", and one tag for what you will lose

The bar keeps its numbers (70/70) and its dashed stretch for the HP the coming turn takes. At its right end sits one red tag: the heart and what gets past Block if you end now (rule 154's after-Block number). All blocked is a slate shield with a tick. Nothing incoming shows no tag. A "?" follows the number when the preview cannot see past an arrival or a draw.

Reason: the number a turn is planned around is "what I lose if I end now". The total is the sum of the red chips over the heads, so it needs no line of its own. Checked on M2: incoming 24, Block 8 takes the Jostle's 4 and 4 of the first swing, so the tag reads heart −16. Replaces: "AUGIE HP 70/70" and "INCOMING 8 · 8 PAST BLOCK", "ALL BLOCKED", "NOTHING INCOMING" and "SHOWN THREATS ONLY".

### D13. Enemy plates: no names

An enemy's plate is its HP numbers, its bar, a shield for its Block, and its status row. Its name, numbered as the log numbers it ("Goon 3"), is in the tooltip and the inspect panel. Slay the Spire also shows a monster's name only on hover: the picture says who it is, and the name is something a player needs only while learning. Checked on the redraw of the cellar: six rats, six plates, no "SEWER RAT 1" to "SEWER RAT 6". Replaces: the plate titles.

### D14. The table: the burst, two piles, empty slots, the pennant

- The energy burst stays and loses its "ENERGY" label (the owner kept the burst on 2026-12-03).
- The draw pile and discard pile are a glyph and a count each. The window is an eye and a count, shown only when it holds cards.
- The spend clip is its slots: one dashed card slot per spend, with the spend glyph (an arrow up out of a slot) in each. The count of slots is the spend limit, so "0 OF 2 SPENDS", "SPEND 1" and "SPEND 2" go.
- UNDO is the curled-back arrow.
- END TURN keeps its words: the owner asked for that pennant by name (2026-12-03).
- The line under END TURN becomes glyphs: a tick and the count when steps fill, the heart and what you lose, and any status you gain ("bullseye +2" on the redraw of Big Sal).
- The forecast that opens over END TURN on hover, long-press or focus keeps its rows; it is where a player who wants the whole sentence goes.
- Key hints (D, X, S, O, Z, the card numbers) show as keycaps only while the keyboard is the last thing used.

Replaces: ENERGY, WINDOW nothing seen, DRAW 5 UNSEEN D, DISCARD 0 X, SPEND AT END OF TURN, 0 OF 2 SPENDS, SPEND 1, SPEND 2, DRUNK, THEN 5 DISCARDED, UNDO, "fills 0 steps · -5 HP".

### D15. Cards change in two places only

The PAIRED tab becomes two chain links in the card's symbol band, and the drinking marks of D7 are added. The type tag (ATTACK, SKILL) keeps its word, because "Attack" is a term other cards, relics and the drinking rule name. A card's rules text is out of this design's scope.

### D16. Tooltips: a title and one line, on hover, focus or long-press

A tooltip is paper with an ink rim: a title of one to four words, which is the action or status name and its number, then one line. An attack's tooltip adds the arithmetic. It opens after 250 ms of hover, at once on keyboard focus, and on a 400 ms long-press on touch, where it stays pinned until the next tap. Section 4 gives the text for every glyph. Instances fill in names and numbers:

- Hook, 5: "5 damage to you, before your Block."
- Two Swings, 2 × 10: "Two hits of 10, 20 in all. Each: 7, +2 his Grit, ×1.5 you are Exposed, ×0.75 he is Shaken." Then: "Your Block 8 takes the Pickpocket's 4 and 4 of the first swing."
- Exposed 2: "Takes 50% more from attacks. Drops by 1 at the end of its side's turn."
- 1 · Watch his hands: "2 of lens or key. When it fills, the Pickpocket walks off." Then: "Then 2 · The muscle: knock them both down, or 3 of lips or key."
- Bridget: "The Ashworths' maid. In the room, not in the fight: nothing targets her and nothing hits her." Then: "Step 1 · Calm her · 1 of lips."
- The case band: the case's name and its steps in order, by name.

A label mode on the "?" key (and a "?" button at the band's end) prints each glyph's short title under it, for a first run or for anyone who wants the words back. It is off by default; the guided cellar can turn it on.

### D17. The words that stay, and why

| Words | Why they stay |
|---|---|
| The run bar | Shared with the run screens, which are fine for now. Outside this design. |
| END TURN | The owner kept this pennant by name (2026-12-03). |
| Card names and type tags | A card is learned by its name; "Attack" is named by other rules. |
| The current step's name over its bystander ("Calm her") | The one piece of story at rest: it says why she is there. Only when the step has a subject in the picture. |
| The case's name | A title card for 2 seconds as the encounter opens, as a film opens; after that in the band's tooltip and the Casebook. |
| Prompts that ask for an action: "PUT A CARD ON TOP OF YOUR DRAW PILE", "EXHAUST UP TO 2 CARDS", "THIS KILLS YOU. PRESS AGAIN", "CLOSE THE CASE" | Rare, and each asks the player to do something now; a misread costs a run. The exception the brief allows: "Sentences on the combat screen are the exception." |

### D18. The screen may not lie

Every number on a chip, a tag or a tile is the number that will happen if you end your turn now. Intents are rule 47's. Riders are the stacks that land. The heart tag is rule 154's after-Block loss. A multi-hit count is the count as it will be. The drinking chances are the real chances. An arrival's head is the kind that arrives; a Debtor's face is rolled when he arrives, so the chip uses the kind's own picture, which all Debtors share. Where the preview cannot see (an arrival's first intent, a draw), the "?" says so. Nothing on the screen is rounded for looks.

## 3. The Act 1 cast in this language

Every enemy and Scene action in `yard/packages/content-noir/src/act1`, drawn as a chip. This is the check that the set is whole.

| Who | Action | Chip |
|---|---|---|
| Sewer Rat | Bite 2 | red: teeth 2 |
| Pickpocket | Jostle 4 / Duck Away (6 Block) | red: fist 4 / slate: shield 6 |
| Mugger | Size Up (+1 Grit) / Swing 3 | slate: dumbbell +1 / red: fist 3, which counts his Grit |
| Goon | Punch 5 / Grab (2, and 2 Exposed on you) | red: fist 5 / red: fist 2 with bullseye 2 |
| Nightbird | Whistle (Leon Hatch arrives, up to 1) / Distract (2 Exposed on you) / Leave | paper: door, Leon's head, 1, one hat pip / the bullseye 2 rider alone / yellow: door with the arrow going in |
| Mack | Razor (5, and 2 Bleeding) / Patience (8 Block) | red: blade 5 with drop 2 / slate: shield 8 |
| Jungle Buzzard | Swig (+2 Grit) / Bottle 5 | slate: dumbbell +2 / red: club 5 |
| Yard Bull | Lantern Up (8 Block) / Club (8, and 2 Shaken) | slate: shield 8 / red: club 8 with tremor 2 |
| Ragpicker | Hook 5 / Rags (a Bruise into your discard) | red: club 5 / red: cracked card 1 |
| The Butler | Feeds the Fire (Advance 1) | yellow: meter +1 |
| Big Sal | Shakedown 8 / Call the Boys (a Goon, up to 2) / Count the Money (10 Block, +1 Grit) | red: fist 8 / paper: door, Goon's head, 1, two hat pips / slate: shield 10, dumbbell +1 |
| The Peacoat | Two Swings (7 twice) / Laugh It Off (12 Block, +2 Grit) | red: fist 2×7 / slate: shield 12, dumbbell +2 |
| The Professor | Class Is in Session (a Pickpocket, up to 2) / Rap the Knuckles (8, and 2 Shaken) / Hold Forth (12 Block) | paper with two hat pips / red: club 8 with tremor 2 / slate: shield 12 |
| The Ragman | Open the Ledger / Hooked Pole 10 / Foreclose (4 for each Debtor) / Call in a Debt (up to 2) / Count It Twice / Hesitate | paper: door, Debtor's head, 1 / red: club 10 / red: club n×4 with n the Debtors standing / paper with two hat pips / slate: shield 12, dumbbell +1 / dashed: pause bars |
| Debtor | Shove 3 | red: fist 3 |
| The enemy that pours (ruling 19 d, not in content yet) | adds Drunk to you | red: glass +1 |
| Scenes | arrivals (Up the stairs, Closing time, Rats, The Peacoat comes down laughing, ...) | paper at the place they come in, with the dark figure |
| Scenes | Fire (2 a turn, growing) / Cold water 4 | red at the window: flame n / red on the water: wave 4 |
| Scenes | The lights go out / The car barn (Rewrite) | yellow pencil tag over the tile it rewrites |
| Scenes | The wagon / The runner (Advance) | yellow: meter +1, by the rival's boxes |
| Scenes | Quiet | nothing |

## 4. The symbols

Drawn in code on a 24 by 24 grid as flat filled shapes (three as heavy strokes), in the pulp cover style: each glyph is drawn twice, a CHARCOAL copy offset down and right by 1.2 to 2.2 px under the coloured one. Colours are skin-b's only: RED #D2312B, YELLOW #F2D03C, CREAM #F3ECDA, PAPER #F6F1E3, CHARCOAL #26272B, INK #1D1A19, SLATE #3E5268, SLATE_DARK #253140, DEEP_RED #7E2420. Sizes at 1440 by 900: 28 px in an intent chip (44 px tall, numbers 36 px League Gothic), 21 px in a status chip (29 px tall), 22 px in a step tile; everything is ×0.84 at 1024 by 768. The paths are first drafts in `tools/glyphs.mjs`, the one table the mocks, the sheet and this list are made from; `glyph-sheet.png` shows each at 56 px and at 18 px on the chip colour it is used on.

"Flavour" means the difference from its neighbours says only who or how; "rule" means it changes what happens.

| Glyph | Family | Meaning | Drawing brief | Tooltip |
|---|---|---|---|---|
| fist | harm | flavour | A fist seen from the front, knuckles up: four fingers, the thumb across them, a wrist. A punch. | **Punch**. {n} damage to you, before your Block. |
| teeth | harm | flavour | An upper jaw with two long fangs and a lower jaw with two short ones closing between them: a bite. | **Bite**. {n} damage to you, before your Block. |
| blade | harm | flavour | A straight razor opened point-down-left: a long wedge blade, a crossbar, a short grip up-right. | **Blade**. {n} damage to you, before your Block. |
| blunt | harm | flavour | A nightstick swung down-left with two short whack marks behind it: clubs, bottles, poles and hooks. | **Club**. {n} damage to you, before your Block. |
| bullet | harm | flavour | A cartridge flying left: round nose, straight case, a rim. Act 2's guns; drawn now so the set is whole. | **Shot**. {n} damage to you, before your Block. |
| fire | harm | rule | A flame with a hollow core. Damage from the room, not an attack: no status changes it. | **Fire**. {n} damage to you from the room. Your Block stops it; no status changes it. |
| water | harm | rule | Two rolling wave bands. Cold water: damage from the room, not an attack. | **Cold water**. {n} damage to you from the room. Your Block stops it; no status changes it. |
| block | status | rule | A heater shield, plain. Block soaks damage first and is gone when its owner's turn starts. | **Block {n}**. Stops the next {n} damage. Gone when its owner's turn starts. |
| grit | status | rule | A dumbbell, two plates a side: strength. More on every hit; it never looks like a fist, so it never reads as a punch. | **Grit {n}**. +{n} damage on each hit of its attacks. Lasts the whole fight. |
| exposed | status | rule | A bullseye: a ring and a solid centre. The one who wears it is easy to hit. | **Exposed {n}**. Takes 50% more from attacks. Drops by 1 at the end of its side's turn. |
| shaken | status | rule | Two jagged tremor lines over a short bar: the hands shake, the punches land soft. | **Shaken {n}**. Deals 25% less with attacks. Drops by 1 at the end of its side's turn. |
| bleeding | status | rule | A blood drop with a highlight. Its count is the HP lost as the owner's turn starts, then it drops by 1. | **Bleeding {n}**. Loses {n} HP as its turn starts, then Bleeding drops by 1. Block does not stop it. |
| drunk | status | rule | A tumbler with whisky in its lower half and one ice cube. The count is drinks, and it drops by 1 each turn. | **Drunk {n}**. Drinks in you. Drops by 1 as your turn starts. Past 2, your next turn pays the bill. |
| miss | status | rule | A swing that goes wide: a curved arrow off to the upper right with two motion ticks, nothing hit. | **Swing wide {n}%**. Each Attack card you draw next turn misses on this chance. The card shows it. |
| dead | status | rule | A symbol socket struck through: this card's symbols count for nothing this turn. | **Dead symbols {n}%**. Each card you draw next turn loses its symbols on this chance. The card shows it. |
| arrive | board | rule | An open doorway at the right with an arrow coming out of it to the left: someone comes in. | **Arrives**. {n} more come in at the end of the enemy turn. |
| flee | board | rule | The same doorway with the arrow going into it: someone leaves the fight. | **Leaves**. Walks out. Gone from the fight; counts as defeated. |
| junk | board | rule | A card with a crack through it: a Junk card goes into your piles. | **Junk**. Puts a Junk card into your discard pile. It cannot be played or spent. |
| advance | case | rule | Two boxes, the second filled, and a chevron: one more box of a rival's meter. | **Advance**. Fills {n} box of the rival's meter. When it is full, its result happens. |
| rewrite | case | rule | A pencil writing down-left: a step of the case is rewritten. | **Rewrite**. Step {n} becomes a different step. Progress on it stays. |
| hesitate | board | rule | Two pause bars: does nothing this turn. | **Hesitates**. Does nothing this turn. |
| ko | case | rule | A nine-point knockout burst. A head crop sits on it: that one must go down. On hat pips: all of them. | **Defeat**. Fills when nobody it names is left standing. |
| survive | case | rule | An hourglass, sand in the lower bulb. Counts enemy turns you have stood through, up to the step's size. | **Hold out**. Fills after {n} enemy turns with this step current. |
| closed | case | rule | A case file folder with a tick: where every lane of the case ends. The encounter ends when it is reached. | **Case closed**. When every lane is done, the encounter ends at once. |
| check | case | rule | A heavy tick, stamped on a filled step. | **Done**. This step is filled. |
| first | case | rule | An arrow up to a bar: this turn's symbols go to the optional step first. | **Optional first**. This turn's symbols fill the optional step before the case. Key O. |
| heart | you | rule | A plain heart: your HP. With a minus, HP you will lose; with a plus, HP you get back. | **HP**. Your health. At 0 the run ends. |
| coin | you | rule | A coin with a ring and a bar: gold. | **Gold**. +{n} gold when this fills. |
| clue | you | rule | A note pinned up: something the story remembers (a flag). | **Clue**. The story remembers this. It changes a later lead or case. |
| card | you | rule | A card face, a diamond pip in the middle: a card for you (draw, keep). | **Card**. +{n} card. |
| both | you | rule | A play triangle beside the spend arrow: the card is played and spent (the Both keyword). | **Both**. Your next card is played and spent: its symbols go on the case too. |
| next | you | rule | A double chevron, worn as a corner badge: this happens on your next turn. | **Next turn**. Happens as your next turn starts. |
| deck | table | rule | Two cards stacked, the front one hollow: your draw pile. | **Draw pile**. {n} cards, order unknown except your window. Key D. |
| discard | table | rule | Two cards fanned, one tipped over: your discard pile. | **Discard pile**. {n} cards. Key X. |
| eye | table | rule | An open eye: cards on top of your draw pile you have already seen (the window). | **Window**. The next {n} cards you will draw, in order. |
| spend | table | rule | An open card slot with an arrow rising out of it: what you spend goes up to the case. | **Spend**. At the end of your turn, cards here go on the case for their symbols. |
| undo | table | rule | An arrow curling back to the left. | **Undo**. Take back your last action. Key Z. |
| link | table | rule | Two chain links side by side: this card is Paired with the card next to it in your hand. | **Paired**. This card shares a symbol with a neighbour in your hand, so its Paired text applies. |
| hat | board | rule | A fedora in profile, used as a pip: one per enemy standing (Defeat all, "up to N"). | **Standing**. One for each that counts here. |
| head crop | board | flavour | A round crop of the figure's own idle pose, from `tools/heads.json`, in an ink ring: who arrives, who must go down, who leaves. | The enemy's name, numbered as the log numbers it. |
| boot, lens, lips, key, book, wild | symbol | rule | The client's own solid symbol silhouettes (`yard/packages/client/src/shared/theme/glyphs.ts`), unchanged, so the cards and the band agree. | **Boot** (or the symbol's name). "Counts on a step that accepts it." |

Combined glyphs: the Drunk chip (glass, count, then the swing-wide and struck-socket chances); next-turn effects (the effect's glyph and +N, with the double chevron as a corner badge, such as card +1 for Union Card's "Next turn: draw 1 card"); "Your next card has Both" (the both glyph in Augie's row); the plays limit of rule 160 (card 20/30 by the burst, shown from its threshold on); energy kept under energyCarry (+N under the burst, with the chevron badge).

## 5. Where every sentence went

Every sentence and label the encounter screen shows today (the five moments and the strings in `yard/packages/client/src/encounter/`), and where it is now.

| Today | Now |
|---|---|
| Case title ("Somebody's Been in Her Room") | A 2-second title card as the encounter opens; the band's tooltip; the Casebook; the log. |
| "TURN 1 · HEAT ON 5" and the track 1 2 3 4 H | Gone by BRIEF 5.4 (no timer). The log keeps "Turn 3". |
| Step titles ("1 THE LANDLADY") | The index digit on the tile; the name in the tile's tooltip; the current step's name over its bystander when it has one. |
| "1 of [lips]", "2 of [lens] or [book]" | The symbols with a slash, and one pip per symbol needed. |
| "Defeat all enemies, or 3 of [boot] or [key]" | Split tile: burst with a hat per enemy standing, a slash, symbols and pips. |
| "Defeat Big Sal" (title and goal) | Burst with Big Sal's head. |
| "When it fills, every Debtor flees and the Ragman's Call in a Debt becomes Count It Twice." | The tab under the tile (door with the arrow going in, Debtor's head, two hats; pencil, Ragman's head); the sentence in its tooltip. |
| "Survive 1 enemy turn", "SURVIVED 1", "DONE" | Hourglass and pips; filled pips; the stamped tick. |
| "OPTIONAL · The glovebox", "1 of [book]", "IF FILLED: gain 10 gold" | Dashed tile, book and a pip, coin +10; names and reward sentence in the tooltip. |
| "TAKE SYMBOLS FIRST (O)" | The "first" arrow toggle; its tooltip names it and key O. |
| "RIVAL · The wagon pulls up 1 of 3. WHEN FULL: summon Yard Bull" | Boxes, the rival's head, and the result's chips (door, Yard Bull's head, 1); the sentence in the tooltip. |
| Scene plaque name ("DOT'S ROOM", "THE CELLAR") | Gone: the picture is the place. In the Scene chip's tooltip. |
| "1 Ragpicker arrives" | Paper chip at the door: door, Ragpicker's head, 1, over the dark figure. |
| "Cold water: 4 damage to you" | Red chip on the water: wave 4. Tooltip: from the room, not an attack. |
| "Stalling: you lose 2 HP" | Gone by BRIEF 5.4 (no Stalling). |
| "Hook 5", "Punch 5", "Shove 3", "Bite 2" | Weapon glyph and number; the action's name in the tooltip. |
| "by then: your Exposed 1" | Gone where it does not change the number (it did not, in any of the five moments). Where it does, a small status glyph on the number and the tooltip line. |
| "Grab: 3 damage and 2 Exposed on you" | Fist 3 with the bullseye 2 rider. |
| "Call the Boys: 1 Goon arrives, up to 2 Goons" (does nothing now) | Dashed chip: door, Goon's head, 1, two filled hat pips. |
| "Open the Ledger: 1 Debtor arrives" | Paper chip over the Ragman: door, Debtor's head, 1. |
| "Two Swings 7x2", "Duck Away: gains 6 Block" | Fist 2×10 (as it will land); slate shield 6. |
| "AUGIE" | Gone: he is the man on the left. In the plate's tooltip and aria label. |
| "HP 70/70" | 70/70 by the bar. |
| "INCOMING 5 · 5 PAST BLOCK", "ALL BLOCKED", "NOTHING INCOMING", "SHOWN THREATS ONLY" | Heart −5 at the bar's end; shield with a tick; no tag; a "?" after the number. The split by enemy in the tag's tooltip. |
| "EXPOSED 2", "SHAKEN 1", "BLEEDING 2", "GRIT 1", "BLOCK 6" | Glyph and count in the status row; Block as a shield on the bar. |
| Enemy plate titles ("Goon 2", "Sewer Rat 1" to "6", "a yard man Debtor", "The Ragman") | Gone from the plate; in the tooltip and inspect panel, numbered as the log numbers them. |
| "ENERGY" | Gone: the burst is energy. |
| "WINDOW nothing seen" | Gone while empty; an eye and a count when not. |
| "DRAW 5 UNSEEN D", "DISCARD 0 X" | Deck and discard glyphs with counts; keycaps when the keyboard is in use. |
| "SPEND AT END OF TURN", "0 OF 2 SPENDS", "SPEND 1", "SPEND 2" | The slots with the spend arrow; the number of slots is the limit. |
| "DRUNK" and the glasses | The Drunk chip in Augie's row (D7). |
| "Next turn: bill 2, each drawn card 40% Blurred, 50% Reeling; then bill 1" | Gone with the second drinking design. Under the third: the chances in the Drunk chip; the turn after in its tooltip. |
| "REELING", "CAN'T PLAY · CAN'T SPEND", "PLAYS FOR +1 ENERGY", "SPENDS AS 1 WILD" | Gone with the second drinking design. Under the third: the miss stamp and the dead-symbol mark on cards. |
| "THEN 5 DISCARDED", "+1 CARD ADDED", "1 KEPT" | In END TURN's forecast (hover, long-press, focus). |
| "THEN EXPOSED +2" | Bullseye +2 on END TURN's line. |
| "fills 0 steps · -5 HP", "BILL 2" | Tick and count when steps fill; heart −5. The bill is the Drunk chip. |
| "AT THE END OF THIS TURN" with SPEND, CASE, HUNCH, FLOOR, LOST, HAND, KEEP, THEN, YOU, AFTER, BILL rows | Kept as END TURN's forecast: the place for the whole sentence, on demand. |
| "UNDO" | The undo arrow; key Z in its tooltip. |
| "END TURN" | Kept (owner). |
| "THIS KILLS YOU. PRESS AGAIN", "CLOSE THE CASE" | Kept: a prompt for an action (D17). |
| "PUT A CARD ON TOP OF YOUR DRAW PILE", "EXHAUST UP TO N CARDS" | Kept: a prompt for an action. |
| "IN THE CLIP", "FRONT FIRST" (window list) | The spend glyph on a clipped window card; the window's order is left to right, said in its tooltip. |
| "Plays this turn: 20 of 30" | Card 20/30 by the burst, from its threshold on. |
| "Next turn: draw 1 card" | Card +1 with the next-turn badge in Augie's row. |
| Card "PAIRED" tab | Chain links in the symbol band. |
| Card type tags | Kept (D15). |
| The "MISS" stamp as a miss lands | The swing-wide glyph stamped over the target. |
| Key hint letters D, X, S, H and the card numbers | Keycaps only while the keyboard is the last input. |

## 6. What the engine must tell the screen

Today the screen gets sentences: `IntentView.text`, `EnemyView.idle`, `StepView.text`, `StepView.onFill`, the optional's `reward`, the meter's `result`, `BillView.next.text`. It gets structure only for an attack (`attack: { perHit, hits }`) and for "by then" as strings. To draw glyphs that do not lie, the observation needs the parts behind each sentence. The sentences stay, for the tooltips and the log.

1. **An intent as parts.** `IntentView.parts: IntentPart[]` (and the same for `idle`, with why it does nothing):
   ```ts
   type IntentPart =
     | { k: "hit"; weapon: Weapon; perHit: number; hits: number; counts: ByThen[] }
     | { k: "harm"; element: "fire" | "water"; amount: number }              // rules 64, 66: not an attack
     | { k: "status"; status: StatusId; stacks: number; on: "you" | "self" | "allEnemies" }
     | { k: "block"; amount: number }
     | { k: "arrive"; enemy: EnemyId; cast: string | null; count: number; upTo: number | null; standing: number; at: PlaceId | null }
     | { k: "flee"; who: "self" | EnemyId }
     | { k: "junk"; card: CardId; to: "discard" | "draw" }
     | { k: "drunk"; n: number }
     | { k: "advance"; n: number }
     | { k: "rewrite"; step: number; to: StepGoal[] }
     | { k: "swap"; actor: ActorRef; to: ActionId }                         // rule 139's swaps, for on-fill tabs
     | { k: "hesitate" };
   type ByThen = { status: StatusId; who: "you" | "it"; value: number };   // only when it changes perHit (D5)
   ```
2. **A weapon per enemy attack, an element per Scene damage.** Content: `ActionDef.weapon` on the 15 Act 1 attacks, `element` on Fire and Cold water. Flavour, so no rule reads it.
3. **Steps as goals, with their relation and their subject.** `StepView.goals: StepGoal[]` (`{ symbols: { count, accepts } } | { defeat: { target: EnemyId | cast | "all", standing: EnemyUid[] } } | { survive: { turns } }`), `lane: number` (the same lane goes in order; lanes are open together, BRIEF 5.4), `subject: { bystander: CastId } | { place: PlaceId } | null`, and `onFillParts: IntentPart[]`.
4. **Rewards and results as parts.** The optional's reward (`{ gold } | { heal } | { flag }`) and the rival's result, in the IntentPart vocabulary.
5. **Bystanders and places in the content.** A case's `bystanders: { who: CastId, at: point on the background, cover?: outline }[]`, and a Scene's `enters: point`, where arrivals come in and the dark figure stands. These are content and art data; the screen needs them to stage D9 and D10.
6. **Drinking, third design.** `bill: { drunk, next: { miss: bps, dead: bps } | null }` replacing `BillView`'s Blurred and Reeling fields, and on each hand card `misses: boolean` and `symbolsDead: boolean` (rolled as it came into the hand).
7. **Incoming by source.** `incoming.bySource: { actor, total, afterBlock }[]` for the heart tag's tooltip, in the order Block absorbs them.
8. **Status timing for tooltips.** A table in core, `statusInfo[StatusId]: { drops: "endOfSideTurn" | "startOfTurn" | "never" }`, with the wiki's rule sentence. No new state.

Nothing here changes a rule. Items 1 to 4 and 7 restate what `engine/forecast.ts` and the text renderer already compute.

## 7. At 1024 by 768, and without hover

At 1024 by 768 everything scales by 0.84. Intent chips are 37 px tall with 23 px glyphs; status chips are 24 px tall, at the WCAG 2.2 minimum target of 24 by 24; tiles are 50 px. The tightest moment is the cellar with six rats: each rat's chip (teeth 2) and plate fit its 100 px slot (`redraw-crowded-1024x768.png`). The boss's five tiles take 430 px of the band. A tall figure's chips go beside its head when there is no room above it (the Peacoat at 1440; at 1024 there is room above). Long card names step down a size.

A player who cannot hover:

- **Touch.** A long-press of 400 ms on any chip, tile, plate or bystander opens its tooltip and pins it until the next tap. Cards keep their own press-and-drag and their inspect panel, so a long-press on a card is not a tooltip. The "?" button turns on label mode, which prints every glyph's title under it.
- **Keyboard.** Tab goes through the case band, then each enemy (its plate, then its chips), Augie's plate and the hand. Focus opens the tooltip at once. Enter on an enemy opens its inspect panel (today's behaviour). Keycaps show while the keyboard is in use. "?" toggles label mode.
- **Screen readers.** Every chip carries the whole sentence as its label ("Goon 3 intends Grab: 3 damage to you and 2 Exposed"), the sentences the engine already writes.

## 8. Asks outside the screen

- **Art.** The cold open's landlady has no portrait, so she cannot stand in the picture until she has one. Each bystander needs a cover outline per background (the M3 barrel is an ellipse placed by hand).
- **Content.** A weapon on each attack and an element on each Scene damage (section 6, item 2). Steps need short names, since the names now live in tooltips and on the one in-picture marker.
- **The guided cellar** can open with label mode on.

## 9. Colour

`tools/palette.py` photographs each mock again with the art hidden (the stage and card pictures and the head crops become flat grey, which is left out) and measures the interface's pixels, sampled without smoothing so no blended colour is counted. Saturated means S ≥ 0.35 and V ≥ 0.25; near-black means V < 0.2. Results are in `palette.json`.

| Mock | Whole interface: near-black | Whole: saturated by hue, red / orange / yellow / blue-slate | Stage overlay only (chips, plates, band): near-black | Overlay: red / orange / yellow / blue-slate |
|---|---|---|---|---|
| M1 ordinary case | 3% | 8 / 0 / 2 / 90% | 12% | 37 / 0 / 4 / 59% |
| M2 elite | 5% | 10 / 0 / 3 / 87% | 10% | 27 / 0 / 8 / 66% |
| M3 bystander | 3% | 8 / 0 / 2 / 90% | 13% | 34 / 0 / 4 / 62% |
| M4 same as today | 3% | 8 / 0 / 2 / 90% | 12% | 28 / 0 / 3 / 69% |
| redraw Big Sal | 4% | 10 / 0 / 2 / 88% | 14% | 45 / 0 / 3 / 52% |
| redraw boss | 4% | 8 / 0 / 2 / 90% | 13% | 21 / 0 / 2 / 77% |
| redraw rain | 3% | 8 / 0 / 2 / 90% | 8% | 26 / 0 / 5 / 69% |
| redraw cellar | 4% | 12 / 0 / 2 / 86% | 12% | 48 / 0 / 3 / 48% |

The interface is the skin's slate and cream, with red for harm and yellow for the case. Orange is under 1% of the saturated pixels everywhere. A first pass counted 2 to 4% orange; it came from the painted head crops (the Debtor's yellow cap on his red coat) and from smoothing red against yellow, and both are now left out. Near-black is the charcoal offset under every chip and the HP bars' troughs, 8 to 14% of the overlay and at most 5% of the whole. The whole-screen share is mostly the slate table panel. The overlay column is the glyph language itself, where red rises with the number of things hitting you (six rats, 48%), which is its job.

## 10. Readings chosen where the owner's words go two ways

| The owner's words (BRIEF 5.4) | Two readings | Chosen |
|---|---|---|
| "2x10" | count first (as spoken) or damage first (Slay the Spire) | Count first, small; damage big (D3). |
| "Slay the Spire, they don't tell you exactly what it is. I'm fine with ... showing what the debuff will do" | a generic debuff mark, or the exact status | The exact status and count; four statuses are not complicated (D4). |
| "decide whether to make them unified or significant later" | each weapon a damage type, or one meaning | One meaning now; room damage apart because the rules make it so; a pierce mark reserved (D2). |
| "Status conditions ... under your character" | under Augie only, or under everyone | Under everyone, as both fighters' are in a fighting game (D6). |
| "it shows how long the status lasts or the amount of it" | mark which statuses decay, or let the count do both | The count does both; the tooltip says which (D6). |
| "concurrently or ... in parallel" | in sequence or in parallel | One after another, or open together (D11). |
| "slight animation ... not interactable" | a full figure that idles, or whatever art exists | A portrait behind cover, breathing, with no plate (D10). |
| "a debuff that says both numbers" (5.3, the maintainer's reading) | show only the chances above zero, or both | Both, once either is above zero (D7). |

## 11. Files and how to rerun

All under `art-runs/yard-noir/review/ui-v2/glyphs/`. Node 25 and the client's Playwright (`yard/packages/client/node_modules`), Python 3 with Pillow.

| File | What it is |
|---|---|
| `M1-ordinary-case-turn1-{1440x900,1024x768}.png` | The Shell Game, turn 1: a split tile, an on-fill tab, a buff intent, the step's tooltip open. |
| `M2-elite-mid-fight-*.png` | Twelve Dollars and a Watch, turn 3: three enemies, statuses on both sides, 2×10, two lanes, the Drunk chip, a miss stamp and dead symbols, the Two Swings tooltip open. |
| `M3-bystander-arrival-*.png` | The wine cellar, turn 2: Bridget behind the barrel with "Calm her" over her, two rats at the head of the stairs, everything blocked, Bridget's tooltip open. |
| `M4-same-as-today-*.png`, `M4-same-as-today-side-by-side.png` | The cold open on turn 1, the moment of today's `B-encounter-1440x900.png`, beside it. |
| `redraw-{big-sal,boss,rain,crowded}-*.png` | Today's other four moments in the same state, for the count. |
| `client-today-*.png`, `today-words.json` | Today's five moments as the count script saw them, and every string. |
| `mock-words.json`, `palette.json` | The counts and the colour measure of the mocks. |
| `glyph-sheet.png` | Every glyph at 56 px and 18 px. |
| `tools/count-words.mjs` | Counts today's words from the built client. `node art-runs/yard-noir/review/ui-v2/glyphs/tools/count-words.mjs [port]` from the repo root. |
| `tools/glyphs.mjs`, `tools/mocks.mjs`, `tools/build.mjs` | The glyph table, the mock specs, and the renderer that writes the pages, photographs them at both sizes, counts their words and takes the art-hidden photographs. `node .../tools/build.mjs`. |
| `tools/palette.py`, `tools/sheet.mjs`, `tools/heads.py` | The colour measure, the glyph sheet, the head crops (`heads.json`). |
