# Act 2, Dry Work, staged on the encounter model

> **Superseded (Her Mark stage 4, wave d, 2026-12-11).** This is the first pass's Act 2 (2026-12-06), kept as history. Act 2 as built is **Black Water**: the Hale Colliery and its Number Nine shaft, not a subway dig; Mayor Hale is its boss at Sluice Gate Nine, not Harlan Dunne, who stands as a person and goes under at the wheel; the Sandhog is the **Miner** and the Picket Captain is **Union Man**, Dunne's delegate; Section Four (day 1), Down Number Nine (the midpoint), the Last Rally (the late case, day 11), the Deep Shift, the Diver and the Pale Crawler are new; and the old hook's money is gone. The game is `yard/packages/content-noir/src/act2/` (`spine.ts`, `cases.ts`, `enemies.ts`, `street.ts`, `flags.ts`, `leads.ts`); the plan is `../../story-v3/STORY.md` sections 5.2, 6.2 and 9 with story v2's C2 to C7; the act as built is `../02-story.md` section 5. Every line a player reads is the words table's (`../../words/words.json`). Names in this file such as Dry Work, the Crown Line, the Treasury men and the Gilded Bell's coat check are this pass's, not the game's.

A first pass at Act 2 written in the shape of Act 1's content (`yard/packages/content-noir/src/act1/`), so it can be built, painted and played from the cold open to the boss. The story is `02-story.md` sections 5 to 10. Its Act 2 was written before the encounter model, so this file keeps the story and redoes the staging. Numbers are sized to make sense. Fine tuning waits for Act 1's retuning to finish, and lint 8 is measured at the build, not here.

The owner's binding sentences are in BRIEF 1.4 and 5 to 5.6. Section 11 checks the act against them one by one, and section 12 lists every change from the story bible.

Notation follows Act 1's code. A spot is a share of the plate's width; `{x, lift}` raises it. A step is "N of a or b". Augie's poses are idle, boot, lens, lips, key, book, drink, hurt, force and look, and the painted left-facing ones are lips, force, boot, book, lens and look. There is no key facing left, so every key step faces right. "Turn 4 or 5" is rule 178's coin. "Waits" means a waiting figure (rule 184). "Via" names the way in the picture that a wave comes in by.

## 1. What Act 2 is

The run turns from the street to the mob. Act 1 ended on the Ragman's laugh: he sold Dot's book to "the Dunne people from the Cut". In Act 2 Augie finds Dot checking coats at Leland Coyle's Gilded Bell, loses her in a raid, and follows the book through Coyle's liquor, Harlan Dunne's union and the Crown Line dig to Sluice Gate Nine. The people are harder, there are more of them, and money and the city stand behind them. Guns appear: the Torpedo's bullets are the act's new glyph. Cops are now on the other side. Drink is in the room as well: the Bootlegger's bottle adds Drunk to you, Rosa pours, and Benny buys.

Three things are new to the act and nowhere else:
- **People who can be talked off the fight.** The Sandhogs are honest men leaned on. Every case that has them has a step that sends them home. Act 1 had this once, with the Ragman's Debtors. In Act 2 it is the union's whole story.
- **Steps that people in the room make harder.** The Bouncer bars a step (it asks 1 more), and the Bookkeeper cooks one (it becomes "Defeat the Bookkeeper, or" one more). Each acts on turn 1 and shows it a turn ahead, so the player sees the step grow and knows who did it.
- **A flood that someone opens.** At Sluice Gate Nine the water rises only when Dunne turns his wheel. The player sees it rise, sees who raises it, and can answer it four ways (section 6).

## 2. How the numbers were scaled

The sources are Act 1 as committed: `act1/enemies.ts` and `elites.ts` after tune-attrition (2026-12-05), and `yard/notes/tune-attrition.notes.md` and `act1-rulings.md` in `yard-core2`.

**The deck that arrives.** The expert's deck at the Ragman holds about 18 cards, three relics and six to eight upgrades (encounter v2 6.5). The street-case note (`act1/street.ts`) measures a late Act 1 deck placing about 4 symbols a turn, against the starter's 2 to 2.5. The heal after the boss (75% of missing) means Act 2 is met near full health. So Act 2 opens against a deck that places 3.5 to 4 symbols a turn, deals about 1.5 times the starter's damage and blocks about 1.4 times as much.

**The rule of thumb.** Each number was scaled from its Act 1 counterpart. Where the bible's Act 2 table (part 1 section 3.3) disagreed, the measured Act 1 number won, because the bible's table was written before Act 1 was tuned.

| | Act 1, as committed | Act 2, here | Factor and why |
|---|---|---|---|
| Regular HP | 18 to 32 (mean about 21) | 20 to 40 (mean about 29) | ×1.4. The Act 1 tuning found the cost lies in how long enemies stand, not in the size of one hit (tune-attrition: "the cost is enemy turns times the enemies standing"). |
| Regular single hit | 5 to 11 | 8 to 12, and the Torpedo's 3×4 | ×1.3. It stays under 1.5 times the Act 1 top, so one Block card of a grown deck (6 to 8) still answers one hitter and not two. |
| Ordinary case | 6 to 8 symbols in 2 or 3 steps (street 7) | 8 to 10 symbols in 2 or 3 steps, plus the Bouncer's and Bookkeeper's +1 | +2. Three turns of a deck placing 3 to 3.5 a turn. Act 1 lengthened every case the expert closed in two turns. |
| Elite HP | Big Sal 36, Peacoat 42, Professor 44 | Coyle 72, Gus 80, Benny 84 | ×1.9. The expert skipped Act 1's elites as too cheap for what they pay (rulings 22 and 23), and Act 2's elites have to cost what Spire's do: a quarter of a bar. |
| Elite case | 6 to 8 symbols and a Defeat | 10 symbols and a Defeat | The bible's 9 to 11. |
| Boss | the Ragman 140 HP, 12 symbols and a Defeat | Dunne 230 HP, 15 symbols and a Defeat | ×1.65 HP. The case is the bible's 15 to 17. |
| Lint 8 band, ordinary | 5 to 12, with calendar tops 30 and 45 | **9 to 18**, with calendar tops 40 and 55 | The floor is 9 because one grown Block card covers 6 to 8, and incoming under it costs nothing (tune-attrition's first finding). The top is 1.5 times Act 1's. |
| Lint 8 band, elite | 9 to 20 | **14 to 28** | ×1.4 |
| Lint 8 band, boss | 10 to 16 | **16 to 26** | The bible's 16 to 24, and the flood's top level pushes the top to 26. |
| Hazard (no enemies) | fire 5 then 8; water 5 then 7 | 7, falling to 4 (Section Four); 7 then 10 (the street's harbor) | ×1.4 |
| Calendar | *word_out* day 5, *ragman_paying* day 9 | *coyle_asking* day 5, *dunne_paying* day 9 | The same shape as Act 1 (rule 185). |

Every first-wave incoming line in this file (turns 1, 2, 3 with nothing killed and no wave pulled early) was worked from the patterns in section 7. Each one stays inside the band above. The build measures them with `incoming.ts`, which today knows one band per tier. It needs a band per act (section 13).

## 3. The calendar: when the street hears of Augie

Rule 185, as Act 1 has it, written for Act 2 (`ActDef.calendar`).

- **Day 5, *coyle_asking*.** "Coyle's people are asking who Sloane works for." Every ordinary case with people brings one more person in its first wave and one in its last. The case says who.
- **Day 9, *dunne_paying*.** "Dunne thinks Augie Sloane has the book, and has put fifty dollars on his head." (`run-whole.md` R1: the price is for the black book Dot took back on day 1.) Every ordinary case with people brings a Torpedo on turn 2, told a turn ahead. Where the case already has a turn-2 wave, the Torpedo joins it.
- The hazards have no people and are not sized by the day: Section Four, and the street's whiskey truck. Nor are the cold open, the elites or the boss.

Each lead that reads them shows the flag's sentence (rule 105). The tell shows who comes.

## 4. The cold open (day 1): Last Call at the Gilded Bell

**One cold open, not three.** Rule 107 gives Act 1 three cold opens because every run meets Act 1, four or more times at one win in four. An Act 2 cold open is met two or three times per player (part 1 section 5's exposure split, 4 : 3.1 : 1.7), and the plan budgets Act 2 three spine cases. So it has one form. If the owner wants variants, the second is the Bell's front door (section 14).

- **Place.** `bg/case/last_call_at_the_gilded_bell` (new). The club floor: the coat-check half-door at the left, a swing door to the kitchen at the left edge, tables across the floor, the bandstand under the bronze bell at the right.
- **Opening.** Lieutenant Strand, a voice with his bust at the front door: "Raid at midnight, Sloane. Be somewhere else." After a death in Act 2 the profile shows "Raid at midnight. And stay out of the Cut." (`run-whole.md` R2: Strand's in-run warning, and Room 9's *Another Dollar* naming the Cut.)
- **People.**
  - Dot behind the coat-check half-door at 0.12, in a coat-check girl's black dress and a black bobbed wig, holding a little black book to her chest: she has just lifted it back out of a coat she was checking (`run-whole.md` R1).
  - Sergeant Benny Lusk at the front door, {x: 0.96, lift: 0.1}, the envelope's sergeant, watching. A bystander drawn with his elite idle at bystander scale, with no line (R2).
- **First wave.** A Bouncer at 0.62. His Bar the Door aims at *Out the back*. A Precinct Dick of the dry squad, plainclothes, at 0.77.
- **Wave 2, turn 2.** A Flatfoot on the Take comes in the front at the right. The tell is a whistle glyph over the front door with one face.
- **Last wave, turn 4 or 5.** The raid's muscle and Coyle's man: a Flatfoot and a Torpedo covering the back. They come through the front at the right. The tell is the bandstand lights cutting out and two faces at the door.
- **Scene.** The Bell. It does nothing.

| Beat | Step | Augie | On fill |
|---|---|---|---|
| 1 | *Get Dot talking*: 4 of lips or lens | 0.24, lips facing left, toward Dot | Dot slips out by the coat room with the book. Beat 2's line is hers, "Nobody looks for girls like me, mister.", and she leaves the picture. |
| 2 | *Out the back*: 4 of key or boot (5 once the Bouncer bars it) | 0.10, force facing left, at the kitchen door (0.03) | |

- **In order.** She has to talk before she can run, and he leaves after her.
- **Incoming.** 8, 11, 17.
- **Passing by fighting.** Yes: beat all five. Dot slips away whatever happens, because she is not in the fight, and a cleared room still loses her: the opening's "Raid's coming" is the fight.
- **Pays.** 15 gold and a card, as a cold open pays.
- **Its question.** Get the girl talking before the raid fills the room, knowing she runs either way.
- **What only it asks.** A step whose on-fill takes away the person it was worked on. Talking is the only way to hear her, and hearing her is what lets her go.

## 5. The midpoint (day 4): Union Hall, Thursday Night

Never cold. Hint lips (rule 113: lips 2, lens 1, book 1, boot 1).

> After the cave-in on Section Four, Local 12 votes tonight on walking out. Dunne's men will be standing along the walls, and the men in the seats know their faces. Somebody has to get the floor and hold it.

- **Place.** `bg/case/union_hall_thursday_night` (new). A hall with a dais at the right, three portraits of Mayor Hale above it (grandfather, father, son), and rows of folding chairs. The seated men are painted as dark silhouettes in the low band. A floor microphone stands at the left.
- **Opening.** The chairman, standing on the dais: "Chair don't recognize you, mister. Sit down."
- **People.** The chairman at {x: 0.9, lift: 0.18}, on the dais behind the fight line.
- **First wave.** A Picket Captain, one of Dunne's men off the wall, at 0.62. A Sandhog, a man out of the seats he called up, at 0.77.
- **Last wave, turn 4 or 5.** Dunne's goon squad, a Torpedo and a Goon, through the doors at the back (the right edge). The tell is the doors' glass lit with two faces.
- **Calendar.** From day 5 a second Captain stands in the first wave and another Goon comes with the squad. From day 9 a Torpedo comes on turn 2. The midpoint is met on day 4 or later, so a late midpoint is a harder one.
- ***cave_in_unanswered*** (A2-9 went cold). The hall lost men under Section Four and nobody came. Its Sandhogs do not sit down when the reports are read: *The buried safety reports* loses its on-fill. That changes no turn's incoming, so lint 8 holds.

| Beat | Step | Augie | On fill |
|---|---|---|---|
| 1 | *Get the floor*: 3 of lips | 0.20, lips, at the floor microphone | none |
| 2 | *The buried safety reports*: 3 of book or lens | 0.12, book, at the steward's file box at the dais foot. The reverse shot brings the dais to the left. | Every Sandhog sits down (flee), and the Captains' Call the Line becomes Sign: no man in the seats stands for them now. Without *cave_in_unanswered* only. |
| 2 | *Hold the floor*: 4 of lips or boot | 0.30, lips facing right, to the hall | none |

- **Beat 2.** The beat holds both steps, open together. The picture becomes the reverse shot (the hall mirrored, dais at the left). The chairman moves to {x: 0.08, lift: 0.18}. The beat's line is his: "Three Hales up there. Family resemblance, they say." (the plant "Hale is one man").
- **Optional.** *The lamp on the floor*: 1 of key, a brass lamp pin under the front row. It sets *lapel_lamp*, which the Act 3 cold open reads.
- **In order, then together.** He has to have the floor before anyone listens. Then reading the reports to the hall and holding the floor against the wall men are two jobs in one place.
- **Incoming.** 10, 18, 10. The Captain's call brings a second Sandhog, who picks on turn 2.
- **Passing by fighting.** Yes: the Captain, every Sandhog he calls, and the squad. Fighting the men from the seats is the loud way, and it sets nothing worse. The vote is lost, and the story goes on (rule 59).
- **Its question.** Read the reports to send the men home, or hold the floor against all of them?
- **What only it asks.** Talking does the fighting. One spend of book or lens takes half the room off the board.

## 6. The boss (day 12): Sluice Gate Nine

Dunne opens the sluice to drown the evidence. The owner allowed "a burning building that deals damage until the symbols are done" (BRIEF 1.4). The owner also said "I don't want a timer" (5.4). So the flood is a place that hurts, and the water rises only when someone in the picture makes it rise.

**One form.** The plan budgets Act 2 one boss case, and part of its players never reach it. Its faces change by three flags the act's leads set (below), as the Ragman's Hesitate changes with *cufflink*.

- **Place.** `bg/case/sluice_gate_nine` (new). A brick vault under the Cut. At the left is the sluice gate, an iron door with a valve wheel as tall as a man, and depth marks chalked on the brick beside it (1 to 4). On a ledge at about 0.28 sits the paymaster's desk with the payroll book. At the right, on a catwalk behind the fight line, is the upstream gate and its wheel (0.88). A channel crosses the floor.
- **The water** is a procedural plane drawn across the floor band, at the height its level gives: ankles, knees, waist, chest. It is a rival meter of 3, drawn as the waterline on the chalked marks, never as boxes.
- **Opening.** Dunne, on the catwalk with his hands on the upstream wheel: "Union business, Sloane. Members only."
- **First wave.** Harlan Dunne at 0.77, by his wheel. A Sandhog at 0.62.
- **Last wave, when the room is cleared and again each time.** Coyle's guns, two Torpedoes down the catwalk ladder.
- **Scene: the Flood.** Damage to you every enemy turn: 4 + 3 × the water's level. That is 4 at the ankles, then 7, 10 and 13. It is not an attack, and Block absorbs it. Its glyph is water and its number. Once *Close it* fills, rule 139 swaps it to "Draining: 3".
- **The rival: the water rises.** Meter 3, advanced only by Dunne's Open the Sluice (lint 18). When full (chest-high), it does its result once: the desk goes under, and *The payroll book* is rewritten to 6 of book or lens, keeping its progress. That is rule 44's Rewrite, aimed at a step that can still be open (lint 4).

**How the player answers the water, all by eye.** Dunne's intent shows a wheel glyph with a rising-water glyph a turn before he turns it. The player can:
1. Turn the intent to Hesitate (the Grifter's changeIntent cards; rule 56 stops that one rise).
2. Put Dunne down, a long job at 230 HP.
3. Close the gate, which stops every later rise and drains the water to 3.
4. Block the water.
A turn passes with no change to the water unless Dunne turned his wheel, so the level is a picture of what people did, not a count.

| Beat | Step | Augie | On fill |
|---|---|---|---|
| 1 | *To the valve wheel*: 3 of boot or key. Starts with 1 if *survey_read*: the survey marked the gate. | 0.14, force facing left, wading to the wheel (subject: the valve wheel at 0.05) | none |
| 1 | *The payroll book*: 4 of book or lens. Starts with 2 if *payroll_figure*: Augie knows which page. | 0.32, book facing left, at the paymaster's desk (subject: the desk at 0.27) | none |
| 2 | *Close it*: 5 of key. Starts with 1 if *plates_read*: the plates showed the gate's gearing. | 0.12, force facing left, at the wheel | The Flood becomes "Draining: 3". Dunne's Open the Sluice becomes Sinker (10 twice). The water plane drains to the ankles over the next enemy turn. |
| 3 | *Who paid*: 3 of lips or book | 0.30, lips facing right, to the Sandhogs | Every Sandhog walks out: their own pay went down the tunnel. |
| 3 | *Defeat Harlan Dunne* | 0.36, boot | |

- **Beat 1** is together: the wheel or the book first, the room or the evidence. **Beat 2** follows, because the wheel is reached before it is turned. **Beat 3** is together, because the owner's rule asks for both. Its line is Dunne's, "Then you go down with the books.", as he comes off the catwalk. The picture holds throughout. The water and the people change it.
- **Steps.** 15 symbols and a Defeat in 5 steps: part 1 section 3.3's 15 to 17.
- **Incoming.** 17, 23, 17: Dunne opens the sluice on turn 1 and the water reads 7 when the Scene acts, then the Valve Key, then Men in the Water. That is inside the boss band of 16 to 26.
- **No way through by fighting.** Dunne down with the gate open leaves the room clearing, and Coyle's guns come back each time.
- **The expert's line, turn by turn (inferred).**
  - Turns 1 and 2: keys to the wheel while blocking 17 and 23. A Grifter turns turn 4's Open the Sluice to Hesitate.
  - Turns 3 and 4: the payroll book, or the gate if the water is at the waist.
  - Turns 5 and 6: *Close it*, and the water drains.
  - Turns 7 to 10: *Who paid* sends the Sandhogs out, then the race against Dunne's Sinker and his Grit.
  - The estimate is 9 to 10 turns for 25 to 35 HP, the bible's 40 to 50% of a bar for an expert who answers the water.
- **Its question.** Close the gate or save the book, and how many times do you let Dunne turn his wheel?
- **Twist.** Played as the case closes, in the log, never on the combat screen: "The dig's money came from City Hall. The tunnel bends under Crown Hill, to no station. Dot has walked up the Hill to sell the book back." The Act 3 act card carries its last sentence alone (`run-whole.md` R8).
- **Pays.** 100 gold, the heal of 75% of missing HP, a choice of 3 boss relics and a card from 3 rares (rules 100 and 101).

## 7. Enemies

Eight regular types, as part 1 section 5 budgets for Act 2, plus the Goon carried over from Act 1 (`acts: [1, 2]`). There are three elites and the boss. Every pattern is in the existing op vocabulary (part 1 section 8). Every hit names its `how`. "Grows" says what makes him worse the longer he stands: the maintainer's ruling 17 ("an ordinary enemy left alive gets worse with time").

| Enemy | Role | HP | Pattern | Grows |
|---|---|---|---|---|
| **Bootlegger** | bruiser | 30 | Bottle (8, and 1 Drunk on you, rule 143; bottle) alternating with Stack Crates (8 Block, 1 Grit). | 1 Grit every other turn, and the Drunk he pours. Two bottles in a row read at your next turn's start (rule 165). |
| **Torpedo** | gunner | 26 | Spray (3 × 4 and 1 Grit; gun) alternating with Reload (Hesitate). | Each Spray adds 1 to every bullet: 12, then 16, then 20. A Torpedo left standing is the act's ruling-17 lesson. |
| **Sandhog** | honest man | 34 | Pick (10; club) alternating with Shore Up (10 Block). | Never. He is worth talking off: every case he is in has a step that sends him home (section 1). |
| **Picket Captain** | caller | 28 | Call the Line (a Sandhog, up to 2), then Sign (8; club), then Rally (every enemy 1 Grit), repeating. | The room's Grit, every third turn. |
| **Flatfoot on the Take** | minion | 24 | Look the Other Way (Hesitate) to open, then Nightstick (9; club) alternating with Collect (10 Block, 1 Grit). | 1 Grit with every envelope he collects. |
| **Precinct Dick** | nuisance | 28 | Rabbit Punch (8; fist) alternating with Book Him (a Bruise on top of your draw pile). | Your next hand: each Book Him is one dead card in it. |
| **Bouncer** | blocker | 40 | Bar the Door (his case's step asks 1 more, once; rule 142) to open, then Bounce (11; fist) alternating with Fold Arms (12 Block, 1 Grit). | 1 Grit every other turn behind a wall of Block. |
| **Bookkeeper** | rival of a step | 20 | Cook the Books (his case's step becomes "Defeat the Bookkeeper, or" that step plus 1, once) to open, then Send for the Boys (a Bootlegger, up to 1) alternating with Ledger Swat (5; club). | Nothing, but he keeps one Bootlegger in the room. Killing him fills the step he cooked. |
| Goon (Act 1's) | minion | 18 | Punch (7) or Grab (3, 2 Exposed), never Grab twice. | Kept for the Act 2 street, never in a first wave beside another hitter: his Grab's Exposed puts the next turn over the band. |

Lint 16 holds for each: no pattern shows two harmless actions in a row. A Rewrite (Bar the Door, Cook the Books) acts once, on turn 1, at a step of a later beat (lint 4). The Torpedo's Reload is Hesitate. Its tell is the drum on the sprite turning, which gives the owner's "bullet and 2x10" its picture: a bullet glyph with "3×4".

**Elites.**

| Elite | HP | Pattern | Grows (lint 17) |
|---|---|---|---|
| **Leland Coyle, the Deacon** | 72 | Execution Shot (14; gun) alternating with Sermon (every enemy 2 Grit). | His whole room, every other turn. |
| **Gus the Bricklayer** | 80 | Pour (Advance 1 on the concrete truck's meter, and 1 Grit), Trowel (8 twice; knife), Pour again, Hod (16; club), repeating. | 1 Grit with every pour. |
| **Benny Lusk** (Hard) | 84 (92 on Hard, rule 137) | Have a Drink, Augie (a temporary Bourbon into your hand, rule 144) to open, then Pistol-Whip (12 and 2 Shaken on you; club), Call It In (a Flatfoot on the Take, up to 2) and Count the Envelope (12 Block, 2 Grit), repeating. | 2 Grit every third turn. |

**Boss, Harlan Dunne.** 230 HP.
- Open the Sluice (Advance 1 on the water, and 1 Grit) to open, then Valve Key (16; club), Men in the Water (a Sandhog, up to 2), and Open the Sluice, repeating.
- When *Close it* fills, rule 139 swaps Open the Sluice for Sinker (10 twice and 1 Grit; club).
- He grows by 1 Grit every third action, before and after the swap (lint 17).
- His meter is the water (section 6). He is the only enemy who raises it.

**Counts.** Act 2 has 8 regular types and 3 elites (part 1 section 5's 8 and 3), and 1 boss. Coyle's and Dunne's men are regulars under cast names (rule 146), so no other figure is drawn.

## 8. The variant cases

Nine cases, as part 1 section 5 budgets: six ordinary and three elites. The story's seven are A2-1 to A2-7. Two are new: A2-8 *Glass Plates*, a lens case, because the story's only lens case was an elite, and A2-9 *Section Four*, the act's place that hurts with no enemies, the cave-in the midpoint names.

Every ordinary case can be passed by fighting (rule 181) and pays 15 gold and a card. Every elite pays 30 gold, a choice of 2 relics and a card at elite odds (rules 100, 123), and is never passed (rule 182). The calendar's people (section 3) are given per case.

A row of 4 or more puts Augie's spots at 0.38 or less, and a row of 3 at 0.52 or less (lint 20). Every spot below meets the larger row its case can hold.

### A2-1. Crates Off the *Molly B.* (hint boot)

- **Place.** `bg/district/narrows`, mirrored, so the loading door in the pier wall is on Augie's side (0.27 to 0.49), with the crane and the ship beyond the wall. The dock lights are off.
- **Opening.** A Bootlegger shown as "the dock boss": "Fish, mister. Canadian fish. Keep walking."
- **First wave.** The dock boss (a Bootlegger) at 0.62, a crate at his chest. A Precinct Dick shown as "the harbor dick", on Coyle's payroll for the night, at 0.77.
- **Wave 2, turn 2.** A Torpedo over the ship's rail. The tell is a face at the rail and a gun glyph.
- **Last wave, turn 4 or 5.** The truck crew along the pier from the right: a Bootlegger and a Torpedo. The tell is headlights sweeping the wall.
- **Calendar.** From day 5 a second Bootlegger is in the first wave and a Goon comes with the crew. From day 9 a Torpedo joins the turn-2 wave.

| Beat (in order) | Step | Augie |
|---|---|---|
| 1 | *The loading door*: 3 of boot or key | 0.30, force, his shoulder to the door (subject: the loading door at 0.38) |
| 2 | *A crate, cracked*: 3 of boot or lens | 0.24, boot, putting a heel through a dropped crate: bottles under the fish |
| 3 | *The stencil*: 3 of lens or book | 0.22, look, reading the crate's stencil: "COYLE BROS. CROWN LINE SEC. 4" |

- **In order.** The door stops the line, the crate shows what is in it, and the stencil says where it goes.
- **Incoming.** 16, 12, 17.
- **Fight.** All five. This is the act's straight fight, the one a pure boot deck closes by fighting (story section 9).
- **Its question.** Stop the line at the door, or stand and meet the guns as they come?
- **What only it asks.** A gun in the room from turn 2. A Torpedo left standing grows every other turn, so the kill order is the case.

### A2-2. The Steward in the Footing (hint key)

- **Place.** `bg/district/cut`, mirrored, so the site office's brick front is at the left. The trench's timber shoring and the crane are behind.
- **Opening.** A Picket Captain shown as "the walking delegate": "Site's closed. Local Twelve men only."
- **First wave.** The walking delegate (a Picket Captain) at 0.62. A Sandhog at 0.77, one of the men who worked with Walt Pacek.
- **Last wave, turn 4 or 5.** Down the trench ladder at the right: a Goon shown as "the shift boss" and a Torpedo shown as "Dunne's gunman". The tell is the ladder shaking and two faces.
- **Calendar.** From day 5 a Flatfoot on the Take is in the first wave as "the dig's cop", and a second Captain comes with the shift boss. From day 9 a Torpedo comes on turn 2.

| Beat | Step | Augie | On fill |
|---|---|---|---|
| 1 | *The site office*: 2 of key | 0.06, key, at the office door (subject: the door at 0.14) | none |
| 1 | *The men who won't say his name*: 3 of lips | 0.30, lips, to the Sandhogs | Every Sandhog walks off the job (flee). The delegate's Call the Line stays, so a delegate left standing calls men back (`run-whole.md` R10). |
| 2 | *The survey*: 4 of book or lens | 0.12, book facing left, at the drafting table inside the office door (subject at 0.06) | none |

- **Together, then in order.** The office and the men are two jobs in one yard. The survey is inside the office.
- **Incoming.** 10, 18, 10.
- **Fight.** The delegate, every Sandhog he calls, and the last wave.
- **On close.** Sets *survey_read*: "The tunnel bends under Crown Hill, to no station." Its follow-up is A2-8.
- **Its question.** Talk the men home before their delegate calls more of them, or break the man who calls them?
- **What only it asks.** A caller who refills the room against a talk that empties it. Each turn the player chooses the man or the men: put the delegate down first and talk once, or talk first and meet the men he calls back. The midpoint's reports silence their callers, and this talk does not, so the two cases ask different things.

### A2-3. Rosa Hears Things (hint lips)

- **Place.** `bg/case/rosa_hears_things` (new). The Bell's back room: a card table under a green-shaded lamp at the centre-left, Rosa's little bar at the left, a safe and a door with a peephole at the right.
- **Opening.** The Bookkeeper, at the table: "Deal the stranger in. His money spends."
- **People.** Rosa behind her bar at 0.06, a bar towel on her shoulder.
- **First wave.**
  - A Bouncer at 0.62. His Bar the Door aims at *Read his tell*.
  - The Bookkeeper at 0.77. His Cook the Books aims at *The payroll figure*.
  - A Precinct Dick shown as "the sergeant" at 0.92, the stud game's fourth hand.
- **Last wave, turn 4 or 5.** Coyle's boys come in for the count by the peephole door: two Torpedoes. The tell is the peephole opening on two faces.
- **Scene: Rosa Pours** (at 0.06). A Round (a temporary Shot of Rye into your hand, rule 144) alternating with Wipes the Bar (nothing). It is the jungle's bottle made a person (2026-12-04, drinking's third design: "a choice and not a tax").
- **Calendar.** From day 5 a Bootlegger sits in at the table (the Bookkeeper's Send for the Boys then does nothing while he stands), and a Flatfoot comes with the count. From day 9 a Torpedo comes on turn 2.

| Beat (in order) | Step | Augie |
|---|---|---|
| 1 | *Keep up with him*: 2 of lips | 0.18, drink, at the table |
| 2 | *Read his tell*: 3 of lens or lips (4 once barred) | 0.24, look, at the table |
| 3 | *The payroll figure*: 3 of book (cooked: "Defeat the Bookkeeper, or 4 of book") | 0.30, book, his hand on the Bookkeeper's ledger |

- **Lines.** Beat 2's line is Rosa's: "He's on his fourth. Watch his left hand." Beat 3's is Mayor Hale on the radio behind Rosa's bar, a voice with `bust.hale` at the left edge: "Harrow endures. Harrow improves. Harrow remembers its own." (`run-whole.md` R3: the third plant of "Hale is one man", and the words his Act 3 intents are named from.)
- **In order.** He drinks to sit in, reads the man once he is drunk enough, and then takes the figure off him.
- **Incoming.** 8, 11, 13.
- **Fight.** All, the Torpedoes included. The Bookkeeper's death also fills the figure.
- **On close.** Sets *payroll_figure*, read at Sluice Gate Nine.
- **Its question.** Drink with him for the energy and pay tomorrow, or keep a clear head and a slower hand?
- **What only it asks.** The act's drinking case. The first step is the drinking pose, the room pours, and two people in it make the steps longer on turn 1, where the player can see who did it.

### A2-4. The Hill Account (hint book)

- **Place.** `bg/case/the_hill_account` (new). The Lantern Row Savings Bank after hours: the marble counter and a brass teller's cage at the left, a green desk lamp, and the vault door standing open at the right.
- **Opening.** A Bouncer shown as "the night man": "Bank's closed. I went ten rounds with Greb once."
- **First wave.** The night man (a Bouncer) at 0.62. His Bar the Door aims at *The deposit books*. A Precinct Dick, moonlighting as a guard, at 0.77.
- **Last wave, turn 4 or 5.** Coyle's Friday silver, by the side door at the right: a Torpedo and a Bootlegger with a strongbox. The tell is the side door's bell glyph and two faces.
- **Calendar.** From day 5 a Flatfoot shown as "the beat cop" is in the first wave, and a Precinct Dick comes with the silver. From day 9 a Torpedo comes on turn 2.

| Beat (in order) | Step | Augie |
|---|---|---|
| 1 | *The teller's cage*: 2 of key | 0.10, key, at the cage door (subject: the cage at 0.16) |
| 2 | *The deposit books*: 4 of book (5 once barred). Starts with 1 if *letter_found*. | 0.18, book, at the counter |
| 3 | *The signature*: 3 of lens or book | 0.22, lens, a deposit slip under the lamp: silver, signed "C. Ashworth, for the C.I.L." |

- **In order.** The books are in the cage, and the name is in the books.
- **Line.** Beat 3's line is Augie's, reading the slip: "The Civic Improvement League. Rich men who like the old lamps." (`run-whole.md` R3: the third plant of "the lamps are the working", with its cover story spoken.)
- **The lead.** With *letter_found*, the second line shows (story A2-4).
- **Incoming.** 8, 11, 8 (the band's floor of 9 on average).
- **Fight.** The night man's 40 HP behind Fold Arms is the act's wall.
- **Its question.** Read through a wall, or knock it down?
- **What only it asks.** The book deck's case: book alone on its largest step, which the night man makes larger on turn 1. A deck without books meets the wall.

### A2-8. Glass Plates (hint lens; the follow-up of A2-2)

- **Place.** `bg/case/glass_plates` (new). The darkroom over a camera shop on Lantern Row: a red safelight at the left, developing trays on a bench, wet glass plates hung on a line across the right, and the stair door at the right edge, its lock broken.
- **Opening.** The inspector: "They broke the door. They want my plates."
- **People.** Emil Ostrow, the city's tunnel inspector, at 0.04 under the safelight, sleeve garters, his hands up.
- **First wave.** A Precinct Dick at 0.62, smashing plates off the line. A Picket Captain at 0.77, Dunne's.
- **Last wave, turn 4 or 5.** Up the stairs: a Bootlegger with a can of kerosene and a Torpedo, Coyle's lent to Dunne. The tell is two faces at the broken door.
- **Calendar.** From day 5 a Sandhog is in the first wave and a Goon comes up the stairs. From day 9 a Torpedo comes on turn 2.

| Beat | Step | Augie |
|---|---|---|
| 1 | *Develop the plate*: 3 of lens or book | 0.14, lens facing left, at the trays (subject: the trays at 0.08) |
| 1 | *Keep them off the line*: 3 of boot or lips | 0.30, boot, between the men and the hanging plates |
| 2 | *Read the bearings*: 3 of lens | 0.18, look facing left, holding the plate to the safelight (subject at 0.05) |

- **Lines.** Beat 2's line is the inspector's: "Eighteen eighty-nine. The mayor's grandfather. Spitting image." The plate shows the Crown Line's first dig, Hale cutting the ribbon, and the bearings: the heading turns north under Crown Hill.
- **Together, then in order.** The tray and the line are two halves of one job. The bearings are read off the plate the tray brings up.
- **Incoming.** 8, 18, 9.
- **On close.** Sets *plates_read*, read at Sluice Gate Nine.
- **Its question.** Each turn, is the hand for the trays or for the line?
- **What only it asks.** A beat whose two steps are one job: one half develops the evidence and the other keeps it from being smashed. Plants two truths at once ("Hale is one man", "the tunnel leads to the chamber").

### A2-9. Section Four (hint key; no enemies)

- **Place.** `bg/case/section_four` (new). The Crown Line's heading: timber sets receding into the dark, a cracked set at the centre, the fall of earth and broken timber at the right with a carbide lamp still lit under it.
- **Opening.** The shift boss, a voice with no figure: "Four men under it. They're still tapping."
- **People.** A trapped Sandhog in the fall at 0.72, one arm and his helmet lamp showing, painted into the plate as Act 1's truck driver is painted into his (`run-whole.md` R12), so he is in the picture from beat 1.
- **Scene: the Fall** (at 0.6). "The Fall: 7 damage to you" every enemy turn. Rule 139 swaps it to "Settling: 4" once *Shore the set* fills. It is not an attack, and Block absorbs it. Its how is a new `earth` glyph (section 13); `club` is the fallback.
- **No enemies, no waves, no way through by fighting** (lints 14 and 19). Cards that target an enemy cannot be played (rule 71).

| Beat | Step | Augie |
|---|---|---|
| 1 | *Shore the set*: 3 of key | 0.34, force, a jack under the cracked set (subject: the set at 0.42) |
| 1 | *The tapping*: 3 of lens or lips | 0.52, lens, his ear to the fall |
| 2 | *Dig them out*: 4 of key or boot | 0.62, force, at the fall (subject: the fall at 0.72) |

- **Together, then in order.** Shoring and listening are two jobs in one heading. The digging needs both.
- **Incoming.** 7, 7, 7, or 7, 4, 4 if the set is shored on turn 1.
- **Lead.** Open 2 days. Cold: consequence, sets *cave_in_unanswered* (the midpoint).
- **Its question.** Spend the keys on the set and make it safe, or on the men and be quick?
- **What only it asks.** The inverse of Tar Street: the room hurts less once you work on it, so the order is a trade between health and speed that the player can see.

### A2-5. The Deacon's Furnace (elite, early; hint lens)

- **Place.** `bg/case/the_deacons_furnace` (new). The Coyle Brothers bottling plant at night: the loading dock's roller door at the left, a bottling line across the middle, and the furnace mouth glowing at the right.
- **Opening.** Coyle, waiting at the furnace mouth with his Bible open at {x: 0.9, lift: 0.1}: "How doth the city sit solitary. Feed the fire, boys."
- **First wave.**
  - A Bootlegger, the stoker, at 0.62.
  - The Bookkeeper, feeding pages, at 0.77. His Cook the Books aims at *The pages that haven't burned*.
  - A Precinct Dick on Coyle's payroll at 0.92.
- **Wave 2: Leland Coyle.** He comes on turn 2, told on turn 1, or when *The loading dock* fills (the call), or the moment the room is cleared.
- **Last wave, turn 5 or 6, and again each time the room is cleared.** His choir: two Torpedoes.

| Beat | Step | Augie | On fill |
|---|---|---|---|
| 1 | *The loading dock*: 3 of key or lens | 0.08, key, at the roller door | Calls Coyle. |
| 2 | *The pages that haven't burned*: 4 of lens or book (cooked: "Defeat the Bookkeeper, or 5 of lens or book") | 0.14, lens facing left, at the furnace mouth (subject at 0.06) | none |
| 2 | *Defeat Leland Coyle* | 0.36, boot | |
| 3 | *Out of the fire*: 3 of lens or boot | 0.20, look, finding the way out through the smoke | |

- **Beat 2** is together, on the reverse shot: the furnace is on Augie's side. Its line is Coyle's: "Ashes to ashes, Mr. Sloane."
- **Steps.** 10 symbols and a Defeat.
- **Incoming.** 16, 14, 22.
- **Its question.** Do you pull pages out of the fire, or put down the man feeding it (the Bookkeeper's Defeat way), while every Sermon makes the room worse?
- **What only it asks.** A buffer elite: Coyle hits once every other turn, and his Sermon grows everyone around him, so the order of the kills matters more than his own HP.

### A2-6. Pour Night (elite, late; hint boot; open 2)

- **Place.** `bg/case/pour_night` (new). The Cut at night under two floodlights: the site fence at the left, timber forms of a footing with rebar standing out of them, three men standing in the forms, and the concrete truck's chute swung over them from the right.
- **Opening.** Gus: "Ten o'clock. I ain't never been late for a pour."
- **People.** The three men in the forms at {x: 0.10, lift: 0.04}, to their shins in wet concrete, the Treasury's talkers.
- **First wave.** Gus the Bricklayer at 0.62. A Sandhog at 0.77. A Precinct Dick at 0.92, the inspector Gus paid off.
- **Rival: the pour.** Meter 3, advanced only by Gus's Pour (lint 18). When full, *Get the men out of the forms* is rewritten to 6 of boot or key: the concrete is at their waists.
- **Last wave, turn 5 or 6, and again each time the room is cleared.** A Picket Captain and a Torpedo from the site gate.

| Beat | Step | Augie | On fill |
|---|---|---|---|
| 1 | *Over the site fence*: 3 of boot or key | 0.14, force, at the fence (subject: the fence at 0.20) | none |
| 2 | *The night roster*: 3 of lens or lips | 0.26, look, the roster on the truck's clipboard | Every Sandhog walks off: the men in the forms are his own. |
| 3 | *Get the men out of the forms*: 4 of boot or key | 0.18, force facing left, at the forms (subject: the forms at 0.10) | none |
| 3 | *Defeat Gus* | 0.36, boot | |

- **Order.** In order to beat 3, then together: over the fence, then who is in the forms, then the men and Gus at once.
- **Steps.** 10 symbols and a Defeat.
- **Incoming.** 18, 18, 18.
- **Its question.** Stop Gus's pour, or race the truck to the men?
- **What only it asks.** An elite who is the race. Every Pour is shown a turn ahead and makes the last step larger, and killing him or turning his Pour to Hesitate is the answer.

### A2-7. Benny's Envelope (elite, Hard; hint key)

- **Place.** The Bell's floor, `bg/case/last_call_at_the_gilded_bell`, unmirrored. Benny waits in his booth under the bandstand at {x: 0.88, lift: 0.08}.
- **Opening.** Benny: "Sit down, Augie. Let's talk about your pension."
- **First wave.** Two Flatfoots on the Take at 0.62 and 0.77, and a Precinct Dick at 0.92.
- **Wave 2: Benny Lusk.** He comes on turn 2, told on turn 1, or when *The envelope* fills, or the moment the room is cleared.
- **Last wave, turn 5 or 6, and again each time the room is cleared.** The squad car: a Flatfoot and a Precinct Dick.

| Beat | Step | Augie | On fill |
|---|---|---|---|
| 1 | *The envelope*: 3 of key or lips | 0.24, key, at the table where Benny left it | Calls Benny. |
| 1 | *Count the men*: 3 of lens or key | 0.20, look | none |
| 2 | *Defeat Benny Lusk* | 0.36, boot | |
| 2 | *Out of the Bell*: 4 of key or boot | 0.10, force facing left, at the kitchen door (subject at 0.03) | none |

- **Lines.** Beat 2's line is Benny's: "Three kids, Augie. You got a flask."
- **Order.** Together, then together. What is in the envelope (Augie's old shield number and Dunne's fifty) and how many men stand behind it are one look at one table. Then the man and the way out.
- **Incoming.** 8, 18, 20.
- **Its question.** Open the envelope and stand Benny up, or count the men first?
- **What only it asks.** An old friend who pours you a drink before he hits you. His opener is a temporary Bourbon, and the bill comes on the turn he swings.

### The street cases, scaled for Act 2

Each of Act 1's eight street shapes keeps its one idea (`act1/street.ts`), restaged with Act 2's people, places and numbers. Each asks 9 symbols in two steps, because a street case is met late in its act. Each reads the calendar and sets no flag. Their ids end `_act2`. The last wave comes on turn 4 or 5 and holds at least the first wave's HP or hits harder (lint 25). Spots follow lint 20.

1. **The Policy Writer** (talk one man away).
   - Place: `bg/district/lantern_row`, mirrored, the bell sign over the street.
   - Opening, a Bookkeeper shown as "the policy writer": "Play a number, mister. Nickel gets you sixty."
   - First wave: the writer and a Bootlegger shown as "his muscle". The writer's Cook the Books aims at *Spot the slips*, so it becomes "Defeat the policy writer, or 4 of lens or key". His running fills it either way, since a man who flees is defeated (rule 58).
   - Steps in order: *Spot the slips* (3 of lens or key; on fill the writer runs, `fleeCast`), then *The day's take* (5 of lips or key).
   - Last wave: the beat cop (a Flatfoot) waiting at the lamp post, and a Precinct Dick.
   - Question: catch the writer before the cop decides whose side he's on.
2. **The Tunnel Mouth** (a swarm stopped at its source).
   - Place: `bg/district/cut`. Bootleggers carry crates up out of the Crown Line's mouth.
   - Scene: a Bootlegger comes up the tunnel each turn while fewer than 3 stand. *Drop the gate* swaps it to nothing (rule 139).
   - First wave: two Bootleggers.
   - Steps in order: *Drop the gate* (4 of boot or key, force at the timber gate), then *The crates* (5 of boot or lens).
   - Last wave: the night foreman (a Picket Captain) and a Torpedo.
   - Question: drop the gate or out-fight the tunnel?
3. **Rye Under the Bread** (cold water and a greed; no enemies).
   - Place: `bg/case/a_truck_off_pier_nine_act1`. The painted bakery truck was running rye under the loaves.
   - The driver is in the cab (person `driver`).
   - Scene: Cold water 7, then 10 once the cab door is open.
   - Steps in order: *The cab door* (3 of boot or key), *The driver's belt* (3 of lens or lips), *Up the ladder* (3 of boot or book).
   - Optional: *A case of rye* (1 of book), 15 gold.
   - Question: do you take the rye with the water this cold?
4. **The Wake at the Anchor** (a room that stands you drinks).
   - Place: `bg/case/closing_time_at_the_anchor`. A sandhog's wake.
   - Opening, the brother: "He drank your gin, Feeney. Now he's dead."
   - First wave: the brother (a Sandhog) and Feeney the bootlegger (a Bootlegger).
   - Scene: the wake pours, a temporary Bourbon every other turn.
   - Steps in order: *Get between them* (4 of lips or key), then *Break it up* (5 of boot or lips).
   - Last wave: the widow's brothers, a Sandhog and a Goon.
   - Question: talk them apart, or flatten both before the brothers come?
5. **The Raid Wagon** (a person to get clear before the wagon's men climb down).
   - Place: `bg/case/the_paddy_wagon_act1`, in the rain.
   - People: Rosa against the wagon, at the left.
   - Opening, Rosa: "Sloane! Tell him I only pour the stuff!"
   - First wave: the dry squad, a Flatfoot and a Precinct Dick.
   - Steps in order: *Rosa's story* (4 of lens or lips, lips facing left to Rosa), then *Get her clear* (5 of boot or key).
   - Last wave: by the wagon, a Flatfoot shown as "the wagon cop" and a Torpedo.
   - Question: hear her before the wagon's men climb down.
6. **The Bag Man** (pick the right enemy).
   - Place: `bg/district/lantern_row`.
   - First wave: a Precinct Dick shown as "the bag man", carrying Coyle's Friday bag, and a Bootlegger.
   - The night man (a Bouncer) waits under the bell sign as a waiting figure.
   - Steps in order: *Which bag* (5 of lens or book), then *The bag* ("Defeat the bag man, or 4 of lips or book").
   - Last wave: the night man and a Goon.
   - Question: take the bag man early, knowing the night man steps in the moment the street is clear.
7. **Coffee on the Picket Line** (coffee on the side).
   - Place: `bg/district/cut`, mirrored, a burn barrel at the left.
   - People: the old sandhog at his barrel, drawn with the Sandhog's idle at bystander scale, with no line (`run-whole.md` R12).
   - Opening, the scab foreman: "Coffee's for working men. You working, mister?"
   - First wave: a Goon shown as "the scab foreman" and a Precinct Dick. Wave 2, turn 2: a Sandhog the scabs brought.
   - Steps in order: *Ask the old man* (4 of lips or book, lips facing left to him), then *Off the scabs' wagon* (5 of boot or lens, on the reverse shot).
   - Optional: *Share the coffee* (1 of lips), heal 5.
   - Last wave: two Goons and a Flatfoot.
   - Question: ask the old man, or lean on the foreman?
8. **Rye on the Trolley** (a step that grows at a story stop).
   - Place: `bg/case/dips_on_the_trolley_act1`. The motorman's voice: "Next stop, the car barn. End of the line."
   - First wave: two Bootleggers with suitcases.
   - Steps in order: *Which suitcases* (4 of lens or lips), then *Before the next stop* (5 of key or book).
   - Last wave: the dry agents board at the car barn, a Precinct Dick and a Flatfoot. As they board, the wave's `onIn` rewrites the last step to *Off at the car barn*, 6 of key or book (ruling 27: tied to people, never to a turn).
   - Question: find the rye before the stop, or settle it at the barn?

## 9. The leads

Hint symbols are computed by rule 113 and checked against each case's steps above. Lifespans are on Regular; Hard is 1 less (rule 131). A hook is the board's one line, at most 12 words (`act1/hooks.ts`).

| Lead | Kind | Hint | Open | Cold | Follow-ups | Sets | Reads | Hook |
|---|---|---|---|---|---|---|---|---|
| Midpoint: Union Hall, Thursday Night | midpoint | lips | (never cold) | | | *lapel_lamp* (optional) | *cave_in_unanswered*, calendar | Local 12 votes tonight on walking out. Dunne's men line the walls. |
| A2-1 Crates Off the *Molly B.* | pool | boot | 4 | vanishes | | | calendar | The *Molly B.* unloads Canadian fish that doesn't smell like fish. |
| A2-1b The Fish Trucks | pool, same case | boot | 4 | vanishes | | | calendar | Fish trucks drive into the subway dig every Tuesday night. |
| A2-2 The Steward in the Footing | pool, starts a chain | key | 6 | vanishes | A2-8 | *survey_read* | calendar | A shop steward filed a safety report and vanished that week. |
| A2-3 Rosa Hears Things | pool | lips | 4 | vanishes | | *payroll_figure* | calendar | Coyle's bookkeeper plays stud tonight, and Rosa pours. Keep up. |
| A2-3b The Sergeant's Game | pool, same case | lips | 4 | vanishes | | *payroll_figure* | calendar | A precinct sergeant loses to Coyle's bookkeeper every Thursday night. |
| A2-4 The Hill Account | pool | book | 4 | vanishes | | | *letter_found*, calendar | Coyle pays an account called the Hill, in silver, every Friday. |
| A2-8 Glass Plates | follow-up | lens | 4 | vanishes | | *plates_read* | calendar | The city's tunnel inspector photographed Section Four. Dunne wants the plates. |
| A2-9 Section Four | pool | key | 2 | consequence: *cave_in_unanswered* | | | | Section Four caved in this morning. Men are still tapping. |
| A2-5 The Deacon's Furnace | elite, early | lens | 4 | sours | | | | Coyle burns his books tonight, a page at a time, reading Lamentations. |
| A2-6 Pour Night | elite, late | boot | 2 | sours | | | | Gus pours footings at night. Three Treasury talkers are on the roster. |
| A2-7 Benny's Envelope | elite, Hard | key | 4 | sours | | | | Benny Lusk wants to buy you a drink. His treat. |
| 8 street leads | street | (computed) | 2 | vanishes | | | calendar (not the truck) | one each, below |

**Story texts** stand word for word for A2-1 to A2-7 and the midpoint (`02-story.md` section 8). With *letter_found*, A2-4 shows its second line. The new texts are in the story's voice:

> **A2-1b. The Fish Trucks.** Every Tuesday night three trucks marked COYLE BROS. FRESH FISH drive past the fish market without stopping and down the ramp into the Crown Line dig. Nobody digging a subway eats that much fish. The trucks load off Pier Nine, where the dock lights go out at ten.

> **A2-3b. The Sergeant's Game.** A precinct sergeant has lost his pension to Coyle's bookkeeper one Thursday at a time, in the back room of the Gilded Bell. The bookkeeper keeps the Bell's books in his head and gets them wrong after the fourth drink. Rosa Quill pours. She says the chair across from him is empty tonight.

> **A2-8. Glass Plates.** Emil Ostrow photographs every heading on the Crown Line for the city, on glass, the old way. He photographed Section Four the week before it caved in, and the week Walt Pacek went missing. Dunne's men have been asking at the camera shop where Ostrow keeps his darkroom. The plates are still wet.

> **A2-9. Section Four.** The heading on Section Four of the Crown Line came down at six this morning with four men under it. The company has posted a guard and called it an act of God. The men on the surface can hear tapping on the pipe. Nobody has been sent down, because the company is still deciding whose fault it is.

**Street hooks**:
- The Policy Writer: "A policy writer on Lantern Row pays sixty to one. Nobody collects."
- The Tunnel Mouth: "Crates come up out of the subway dig every night."
- Rye Under the Bread: "A bakery truck went off Pier Nine, heavy with rye."
- The Wake at the Anchor: "A sandhog died of bathtub gin. His brother found the seller."
- The Raid Wagon: "The dry squad has Rosa Quill against the wagon."
- The Bag Man: "Coyle's bag man walks Friday's money down Lantern Row."
- Coffee on the Picket Line: "Scabs took the strikers' coffee. Somebody ought to say something."
- Rye on the Trolley: "Two men ride the Cable Street trolley with suitcases that clink."

Each street lead's text is two or three sentences in the same voice, written at the build from the case's paragraph above.

**The board.** Rule 114's flow is 3 leads on day 2 and one on each of days 3 to 10. Day 4's is the midpoint, two are elites, and the six pool texts plus the follow-up fill the rest. The street comes up only when the pool runs out or collides (rule 149).

**Chains and consequences.** There is one chain (A2-2 to A2-8) and one consequence lead (A2-9). Part 1 section 5 allows two of each. A2-8 is a follow-up only, as A1-4 and A1-5 are.

### 9.1 Flags

| Flag | Set by | Read by | Meaning |
|---|---|---|---|
| *coyle_asking* | day 5 (calendar) | every ordinary case with people | Coyle's people are asking who Sloane works for. |
| *dunne_paying* | day 9 (calendar) | the same | Dunne thinks Augie Sloane has the book, and has put fifty dollars on his head. |
| *survey_read* | closing A2-2 (story) | Sluice Gate Nine (*To the valve wheel* +1); the Act 3 boss (story) | Augie read Walt Pacek's survey: the tunnel bends under Crown Hill. |
| *payroll_figure* | closing A2-3 | Sluice Gate Nine (*The payroll book* +2) | Augie knows the dig's payroll figure from Coyle's bookkeeper. |
| *plates_read* | closing A2-8 | Sluice Gate Nine (*Close it* +1) | Augie has read Ostrow's plates of Section Four. |
| *cave_in_unanswered* | A2-9 going cold | the midpoint | Nobody went down for the men under Section Four. |
| *lapel_lamp* | the midpoint's optional step (story) | the Act 3 cold open (story) | Augie picked up a brass lamp pin under the union hall's seats. |
| *letter_found* | Act 1 (A1-2) | A2-4 | as Act 1 |

Lint 6 holds: every read has a writer, and every write has a reader after it. Every boss flag is set by an Act 2 case a run can close before day 12.

### 9.2 Cards and relics

**None new.** Act 2 brings its texture through enemies and rooms that use the existing pool:
- the Bootlegger's Drunk (rule 143);
- Rosa's Shot of Rye and Benny's and the wake's Bourbon (rule 144, temporary);
- the Precinct Dick's Bruise.

The reward and relic pools are the whole run's (part 1 section 5, part 4), and Act 2's offers come upgraded at 25% (rule 125). The run needs no act-locked card. An act card would be a card a player cannot plan a build around, against the owner's "a card that will be useful later ... often bad" (BRIEF 5.3), which asks the pool to be readable across acts. One junk card was considered, a Hangover-like "Marked Man" from *dunne_paying*, and rejected, because the calendar already makes late cases harder and a second tax would make the day count twice.

## 10. Art

Style B "pulp", as the owner set it (BRIEF 5.1):
- B's saturated hot light and cold shadows, with fewer things in a picture and quieter brushwork.
- The upper two thirds carry the place, and the lower third is a calm, dark, nearly empty band where the figures stand.
- The colour is a real pulp cover of the period. No one hue carries both the light and the cast's clothes, and orange and black are not the default.
- Rain only where it is raining, and none of Act 2's new plates is.
- One image per pose, never sheets. Keys follow the manifest (`art-runs/yard-noir/final/B/manifest.json`).

### 10.1 Plates: 9 new (the story bible's 9 for Act 2)

1. `bg/case/last_call_at_the_gilded_bell`. A speakeasy floor at last call. The ceiling is jade green with two brass chandeliers. At the right, a bandstand under a hanging bronze bell. At the left, a coat-check half-door with a hat rack behind it and a kitchen swing door with a round porthole at the very edge. The floor is a calm band of deep plum with a few empty tables pushed back.
2. `bg/case/rosa_hears_things`. A back room. A green-shaded lamp hangs low over a round card table at the centre-left, and its cone of light is the brightest thing in the picture. A short mahogany bar with three bottles and a cathedral radio sits at the left. At the right, a squat black safe and a door with a lit peephole. The walls are oxblood, and the floor band is dark and empty.
3. `bg/case/union_hall_thursday_night`. A union hall at night under bare bulbs. At the right, a plank dais with a lectern, and above it three gilt-framed portraits of the same silver-haired man in three generations' collars. A cloth banner reads LOCAL 12. Rows of folding chairs hold men painted as dark seated silhouettes low in the frame. At the left, a floor microphone on a stand. The walls are cold blue and the bulbs are warm.
4. `bg/case/sluice_gate_nine`. A brick vault under a subway dig. At the left, an iron sluice door with a valve wheel as tall as a man, and depth marks 1 to 4 chalked on the brick beside it. A small paymaster's desk with a ledger stands on a stone ledge at the centre-left. At the right, an iron catwalk with a second, upstream wheel. A dark channel runs across the floor. Teal-green brick and sodium-yellow work lamps on wires. The floor band is left dry and plain, because the water is drawn over it in code.
5. `bg/case/the_hill_account`. A small bank after hours. At the left, a marble counter and a brass teller's cage, and a green banker's lamp on the counter. At the right, a round vault door standing open on silver bars. Cream marble walls in cool shadow and one warm lamp.
6. `bg/case/the_deacons_furnace`. A bottling plant at night. At the left, a corrugated roller door half up on a loading dock. Across the middle, a bottling line of empty brown bottles on a belt. At the right, a furnace mouth, its glow the hottest light in the picture, with charred paper at its lip. Steel-blue girders above.
7. `bg/case/pour_night`. A subway dig at night under two floodlights on poles. At the left, a board site fence. At the left-centre, timber footing forms with rebar standing out, and the grey surface of wet concrete in them. At the right, the long chute of a concrete truck swung out over the forms. A violet night sky over the Cut's crane.
8. `bg/case/glass_plates`. A darkroom. At the left, a single red safelight bathing a bench of three developing trays. At the right, a clothesline strung with square glass plates, a few showing ghostly negatives, and at the right edge a door hanging off its broken lock. Everything else is deep blue-black under the red. Restraint matters here: this is the only red-lit plate in the act.
9. `bg/case/section_four`. A tunnel heading. Square timber sets recede into the dark at the left. At the centre, one set is cracked and sagging. At the right, a fall of earth and broken timber fills the tunnel to the roof, with a carbide lamp still burning half-buried in it, and a sandhog's arm and helmet lamp showing from the fall. Ochre clay and white lamplight, the dark cold.

District plates used as they are:
- `bg/district/narrows`, mirrored, for the *Molly B.*;
- `bg/district/cut` for the Steward, the Tunnel Mouth and Coffee on the Picket Line;
- `bg/district/lantern_row` for the Policy Writer and the Bag Man.

Act 1 case plates reused by the street:
- the truck at Pier Nine;
- the paddy wagon;
- the trolley;
- the Anchor.

### 10.2 Enemies: 8 regulars × 3 poses (idle, attack, hit), 3 elites × 3, the boss × 5

Each is one full figure at Augie's scale, facing left toward him, with a silhouette distinct from every Act 1 figure (story section 10).

- **Bootlegger.** A stocky man in oil-stained coveralls carrying a wooden crate of bottles at chest height: a box on legs. Attack: he swings a bottle from the crate. Hit: bottles spilling.
- **Torpedo.** A lean gunman in a double-breasted chalk-stripe suit and a snap-brim hat, a Thompson held at the hip so its drum reads as a disc. Attack: the muzzle flashing. Hit: thrown back a step, the hat askew.
- **Sandhog.** A big tunnel worker caked in grey mud to the chest, a carbide lamp on his helmet, a pick on his shoulder, a tired honest face. Attack: the pick coming down. Hit: a stagger, the lamp swinging.
- **Picket Captain.** A man in shirtsleeves with a union armband, holding high a picket sign on a two-by-four: a flag shape. Attack: the sign swung like an axe. Hit: the sign splintering.
- **Flatfoot on the Take.** A beat cop in a uniform a size too tight, a white envelope sticking out of the breast pocket, nightstick in hand. Attack: the nightstick. Hit: the envelope fluttering out.
- **Precinct Dick.** A plainclothes detective in a derby and a belted raincoat, leaning back with a notebook out. Attack: a short rabbit punch. Hit: the notebook dropped.
- **Bouncer.** A shaved-headed giant in a tight tuxedo with folded arms and no neck: a block. Attack: a shove with both hands. Hit: barely moved, a grimace.
- **Bookkeeper.** A narrow clerk in sleeve garters and a green eyeshade, a ledger held like a shield. Attack: the ledger swatted. Hit: papers flying.
- **Leland Coyle, the Deacon.** A tall gaunt man in a preacher's black frock coat and a flat-brimmed hat, a Bible open in one hand and a long revolver in the other. Attack: the revolver levelled. Hit: the Bible falling.
- **Gus the Bricklayer.** Short and enormous, bare forearms like hams, a bricklayer's trowel in one fist and a hod of bricks on his shoulder. Attack: the trowel. Hit: bricks tumbling off the hod.
- **Benny Lusk.** A thick-necked police sergeant in a tight uniform with a gold tooth, a revolver drawn, an envelope half out of his pocket, matching `bust.benny`. Attack: a pistol-whip. Hit: the cap knocked off.
- **Harlan Dunne** (idle, two attacks, hit, defeat). A florid union boss in a three-piece suit tucked into rubber hip waders, carrying a valve key as long as his leg. Attack 1: the valve key swung. Attack 2: both hands heaving on a wheel (Open the Sluice). Hit: staggering in water. Defeat: on his knees in the water, the key gone.

### 10.3 People (bystanders, full length at about 85%, procedural sway only)

- `person.dot`. Dot Pruitt, small, in a coat-check girl's black dress, a black bob wig not quite hiding red hair, a little black book held to her chest, matching `bust.dot`. Act 3's Reading Room uses the same figure (`run-whole.md` R1, R12).
- `person.rosa`. Rosa Quill, in her thirties, Marcel waves, green beaded dress, a barman's apron and a bar towel on her shoulder, matching `bust.rosa`.
- `person.chairman`. An old union chairman, bald with white side-whiskers, in shirtsleeves and braces, a gavel in hand.
- `person.inspector`. Emil Ostrow, a thin bald man in his fifties, sleeve garters, wire spectacles, hands raised and stained with developer.
- `person.men_in_the_forms`. Three working men standing shin-deep in grey wet concrete inside timber forms, hands bound, one image.

Not painted (`run-whole.md` R12): the trapped sandhog is painted into the Section Four plate; the old sandhog at the picket line is the Sandhog's idle at bystander scale; Benny at the Bell's door is his elite idle at bystander scale.

### 10.4 Busts (speaking portraits)

New busts: `bust.ostrow`, `bust.chairman` and `bust.shift_boss`. The shift boss is a voice: a foreman in a hard hat streaked with clay, a lantern under his chin. Coyle, Gus and Dunne have none: an enemy's line bubble shows him as drawn, as Act 1's Sal, Peacoat, Professor and Ragman have none (`run-whole.md` R12).

Existing busts used as they are: `bust.dot`, `bust.rosa`, `bust.benny`, `bust.hale` (the radio), `bust.strand` (the cold open) and `bust.doc`.

### 10.5 Augie

The story gives his tie a colour per act: "dried-blood red, then bottle green, then lamp gold". Ruled in `run-whole.md` R12: 16 tie masks, one per painted image, cut by a script that keys the tie's red and checked by eye, and a hue swap by act in code. Act 3 uses the same masks.

### 10.6 Code, not art

- **The flood plane.** A translucent teal water surface drawn over the floor band at four heights, rising with the meter and draining over one enemy turn after *Close it*.
- **The concrete in the forms.** Rising grey with Gus's meter.
- **The pours.** The tells' faces at doors, rails and ladders, as Act 1 has them.
- **The Torpedo's drum.** His idle carries it.
- **New glyphs.** `earth` for the Fall (section 13), and the wheel-and-rising-water intent on Dunne's Open the Sluice, a pair of existing glyphs if the UI design prefers.

**Count.**
- 9 plates.
- 38 enemy images (24 + 9 + 5).
- 5 people (7 before `run-whole.md` R12).
- 3 busts (6 before R12).
- 16 tie masks, made by script, shared with Act 3.
- Painted: 55. The whole run's merged list is `run-whole.md` section 7.

## 11. Checks

### 11.1 The owner's sentences, one by one

| The owner | How Act 2 meets it |
|---|---|
| "I don't want a timer." (5.4) | Nothing moves on a turn number. Three things grow, and each is a person's act shown a turn ahead: the flood rises only on Dunne's Open the Sluice, the concrete only on Gus's Pour, and the trolley's stop only as the dry agents board. Hazard damage changes only when a step fills (Section Four, the street's truck). No meter is filled by a room (lint 18). |
| "Maybe around turn 5, more or harder enemies show up." | Every ordinary case's last wave is due on turn 4 or 5, and every elite's on 5 or 6. Each holds at least the first wave's HP or hits harder (lint 25). Six of them do it with a Torpedo, the act's harder man. |
| The tell, a turn ahead (rules 178, 179) | Every wave names where it comes in and what the tell shows: a face at the ship's rail, headlights, a shaking ladder, the peephole, the bell over a side door, a whistle at the front door. |
| "If you beat them you don't get anything extra but you can pass just by fighting." | Every ordinary case with enemies can be passed, for the same pay. Section Four has no enemies and no fight path (lint 19). Elites and the boss are never passed (rule 182). |
| "Whether the actions need to be done concurrently or they can be done in parallel." | Every case says in order or together, and why. Three have together beats that are a real choice: the boss's wheel or book, Section Four's shore or listen, and Glass Plates' tray or line. |
| "The characters will need to change their positions relative to what they're doing." | Each step gives Augie's spot, pose and facing. People move with the beat: Dot leaves, the chairman crosses on the reverse shot, the men appear in the fall. |
| "If someone's mentioned in the background ... slight animation ... not interactable." | Every person a step names stands in its picture: Dot, the men in the forms, the trapped sandhog, Rosa in the Raid Wagon. Speakers with no figure are voices with busts (Strand in the cold open, Hale on the radio, the shift boss, the motorman). Benny stands at the Bell's door, a bystander with no line. |
| "Start the confrontation afterwards." | Each talk that would not happen in a fight is an opening line: Strand's warning, the dock boss's warning, the night man, Benny's "Sit down" (the story's *Hear him out*), Coyle's sermon. The talks left in steps are talks in a fight: a hall shouting, men leaned on, a drunk at stud. |
| "Often this might mean changing the background." | Reverse shots bring the office (Steward), the dais (midpoint) and the furnace (Coyle) to Augie's side. The boss changes by its water, not its plate. |
| "Way too many words" / combat by eye | Lines are at most 12 words, one a beat. Step names are 2 to 5 words. Every intent is a glyph and a number, including the new ones: a bullet "3×4", a wheel with rising water, a bar across a step. Statuses are under people. Sentences go to the log (the twist included). |
| "An example shows a mechanism, not its numbers." (5.5) | The story's step counts are starting values, and all of them moved (section 12). |
| Elites are the risk a strong player chooses (5.2) | The elites are about double Act 1's, at 72 to 84 HP, 10 symbols and a Defeat, with incoming of 14 to 22. Each asks a question no ordinary case asks: a buffer, a race, an old friend's drink. |
| The expert is the baseline (5.2) | The numbers are scaled from the expert's measured Act 1 and its leaving deck (section 2), not from a newcomer. |
| "Ordinary cases ... should always have the potential" to cost health | First waves are sized so that one grown Block card does not cover a turn: the floor of 9. Enemies left standing grow (the Torpedo, Bootlegger, Flatfoot and Bouncer), and the calendar makes late cases harder. |
| Drinking: "play now, pay later" (5.1, 5.3) | Rosa and Benny pour, as choices. The Bootlegger's bottle adds Drunk, read next turn. One step is worked in the drink pose. |
| Story and theme first (1.3) | Every case is the story's, or plants its truths (11.2). Dot is met and lost on day 1. The twist sends the run up the Hill. |
| Every case different | Each case's "What only it asks" names its one idea, and no two are the same. The street keeps Act 1's eight shapes, as the plan intends. |

### 11.2 Section 6's foreshadowing plan

Act 2 carries these plants:
- **Hale is one man.** The union hall's three portraits (story), and new in Act 2, Ostrow's 1889 plate ("Spitting image.") and Hale on the radio in A2-3 (`run-whole.md` R3).
- **The tunnel leads to the chamber.** Pacek's survey, *survey_read* (story). The buried safety reports (story). Ostrow's bearings and Section Four's heading turning north (new). Dunne's twist (story).
- **Silver mirrors are doors.** The Hill Account paid in silver and now signed by Ashworth for the C.I.L. (story, sharpened).
- **The lamps are the working.** The lapel lamp under the union hall's seats (story), and Augie's line over the Hill Account's slip, "Rich men who like the old lamps" (`run-whole.md` R3).

The other three truths are planted in Act 1, and Act 2 adds nothing against them. No ghost appears, and every odd detail has a grounded cover story: family resemblance, graft on a private spur, silver for soup kitchens.

### 11.3 Section 9's every archetype, every act

| Hint | Act 2 |
|---|---|
| boot | *Molly B.*, Pour Night (elite) |
| lens | Glass Plates (new), Deacon's Furnace (elite) |
| lips | Rosa, Union Hall (midpoint) |
| key | Steward in the Footing, Section Four (new), Benny (Hard) |
| book | Hill Account |

Every archetype has an ordinary lead. The *Molly B.* is the case a pure combat deck closes by fighting. Book has one lead, as in the story. The Hill Account asks for book alone on its largest step, so a book deck is served.

### 11.4 The content lints, designed to

| Lint | How Act 2 meets it |
|---|---|
| 1 (a one-symbol deck closes every case) | Every ordinary step accepts two symbols, except three that take one: *Get the floor* and *The men who won't say his name* (lips), and Section Four's *Shore the set* (key). The first two are in cases a deck can pass by fighting. All three are small enough for the Floor's wild to fill. The build's Tier 0 bot proves it. |
| 2 (a last beat of 2+ symbols or a Defeat) | Every case meets it. |
| 4 (Rewrites once, at a step still open) | Bar the Door and Cook the Books open the pattern and aim at later beats. The pour's and the water's results aim at steps of later or open beats. |
| 8 (incoming in the band) | The first three turns are given per case, inside 9 to 18, 14 to 28 and 16 to 26. Goons stay out of first waves beside another hitter, because the Grab's Exposed spikes the next turn. |
| 14 (the last wave's turn, one wave a turn) | Met as written. |
| 15 (step shapes) | Ordinary steps all have a symbol way. The one Defeat way (the Bag Man) names one enemy who comes once. Elite Defeat steps sit beside a symbol step and never in beat 1. The Bookkeeper's runtime Defeat way names him once. |
| 16 (no harmless enemy; a first wave acts on turn 1) | The patterns are in section 7. Every first wave holds a Bootlegger, Precinct Dick, Sandhog or Picket Captain, each acting on turn 1. |
| 17 (elites and the boss grow) | Section 7. |
| 18 (meters by enemies only) | Gus and Dunne. |
| 19 (an empty room burns) | Section Four and Rye Under the Bread. |
| 20 (staging) | Lines are at most 12 words. Named people are in the picture. Spots meet each case's largest row. Faces point at the subject, and every key step faces right, because no left-facing key pose is painted. |
| 21 (a step that names an enemy fills on his defeat) | No ordinary step names an enemy, except the Bag Man's, which has the Defeat way. |
| 22 (nothing grows the player without bound) | No new card or relic. |
| 25 (the last wave more or harder) | Section 11.1, row 2. |
| Hooks (at most 12 words, at most 2 sentences) | Section 9. |
| 5 (hints computed) | The table's hints are rule 113's, worked from each case's steps. The build computes them. |

## 12. What changed from the story bible, and why

1. **Every "Defeat all enemies" way and every Scene that brings someone each turn is gone** (encounter v2 2.5, 2.2). A case is passed by fighting (rule 181), and people come in waves with a tell.
2. **The cold open.**
   - *Rosa points her out* becomes Rosa's opening line, a talk before the fight.
   - *Get Dot talking* asks 4, not 3.
   - *Out the back* asks 4 of key or boot, not "Defeat all or 3 of key".
   - The Flatfoot a turn becomes a wave on turn 2, and the last wave is a sergeant and Coyle's gun.
   - Dot's slipping away is now the step's on-fill, with her line.
3. **The midpoint.**
   - 2 Captains and 2 Sandhogs became one of each, because two calls on turn 1 put turn 2 at 36.
   - *Hold the floor* lost its Defeat way and now opens beside the reports. The reports send the men home and silence the Captains' calls.
   - The portraits' "Family resemblance" is the chairman's line.
   - *cave_in_unanswered* is new.
4. **The boss.** The story's flood dealt 4 a turn, 1 less per filled step, and brought a haul each turn.
   - A haul every turn is a fuse, and damage falling by steps is a counter. Both go against "no timer" and "never a counter".
   - The water is now a meter only Dunne fills, drawn as water, and the gate's closing drains it.
   - The crate haul is folded into Dunne's Grit. The climbing Sandhog is his Men in the Water. The payroll sack's Bruise went to the Precinct Dick.
   - The five steps are kept in three beats, with three flag reads. Dry Land is gone, and Sinker is his pattern once the gate is shut.
5. **A2-1.**
   - Restaged on the Narrows plate with no new painting: the gangway became the loading door, the lead truck a cracked crate, and "Where it's bound" the stencil.
   - The turn-2 Torpedo is a wave.
6. **A2-2.**
   - Together, then in order, and the survey asks 4.
   - The men's talk is kept, and their leaving silences the delegate's calls.
   - It starts a chain to A2-8.
7. **A2-3.**
   - The Flatfoot "shown as Benny Lusk" is an unnamed sergeant, a Precinct Dick. Benny is the Hard elite with his own sprite, and a person is one person (rule 146).
   - The Precinct Dick is also there because a first wave of Bouncer, Bookkeeper and Flatfoot does nothing on turn 1 (lint 16).
   - *Buy in* became *Keep up with him*, worked in the drink pose.
   - Rosa pours every other turn, not every turn.
   - It sets *payroll_figure*.
8. **A2-4.**
   - *The night man* (a Defeat-all-or-talk step) became his opening line and a key step at the teller's cage.
   - The deposit books ask 4.
   - The signature now names Ashworth for the C.I.L., planting silver.
9. **A2-5.**
   - Coyle waits at the furnace and comes on turn 2. Two Torpedoes and a Bookkeeper on turn 1 would show 0 (lint 16), and Coyle with them goes over the band.
   - His Torpedoes are the last wave.
   - Execution Shot is 14, not 16. *Out of the fire* asks 3.
   - It is restaged on a reverse shot.
10. **A2-6.** The Scene-run concrete truck became Gus's own Pour (lint 18). The meter is 3, not 5, at Gus's pace of one Pour in two actions. The rewrite is 6. Lay a Course gave way to Pour. The roster's on-fill sends the Sandhogs home.
11. **A2-7.** *Hear him out* became Benny's opening line. He waits in his booth. Have a Drink, Augie hands you a temporary Bourbon instead of Hesitating, per drinking's third design.
12. **New cases.**
    - A2-8 *Glass Plates* (lens), because the story's only lens case was an elite.
    - A2-9 *Section Four* (key, no enemies), the cave-in the midpoint names, and the act's one consequence.
    - Two second texts (A2-1b, A2-3b), and the eight street cases restaged.
13. **New flags.** *payroll_figure*, *plates_read*, *cave_in_unanswered*, and the calendar's *coyle_asking* and *dunne_paying*.
14. **Enemy numbers.** All are scaled in section 2 and moved for lints 16 and 17:
    - The Torpedo sprays first, with Grit.
    - The Bootlegger, Flatfoot and Bouncer gain Grit.
    - The Picket Captain gains Rally.
    - The Bookkeeper's Hesitates became Send for the Boys and Ledger Swat.
    - Benny gains Count the Envelope.
    - Dunne gains Open the Sluice.
    - Story section 10's ops are otherwise kept.
15. **Story section 9's table** gains Glass Plates (lens) and Section Four (key).
16. **Story section 13's plates.** The *Molly B.* and the Steward use district plates. Rosa's back room, Glass Plates and Section Four are new. The count stays 9.
17. **The twist** is told in the log and on the Act 3 title card, because a case ends the moment its last step fills (rule 39) and the combat screen carries no sentences.
18. **From the whole-run pass** (`run-whole.md`, 2026-12-06), applied here:
    - **The cold open** (R1, R2). Strand's warning is the opening, a voice, with a profile variant naming the Cut after an Act 2 death. Rosa's tip goes. Dot holds the black book she has just lifted back. Benny stands at the front door as a bystander, and the last wave's "raid sergeant" loses the cast name.
    - ***dunne_paying*'s sentence** says the fifty is for the book (R1).
    - **A2-2's on-fill** no longer silences the delegate (R10). As written it staged the midpoint's mechanism a second time, against the case's own "What only it asks".
    - **Two plants** (R3): Hale on the radio in A2-3's beat 3, and Augie's line in A2-4's beat 3.
    - **The twist's last sentence** is the Act 3 act card's line (R8).
    - **Art** (R12): Dot's figure holds the book and is reused in Act 3. The trapped sandhog is painted into his plate. The old sandhog reuses the Sandhog's idle and loses his line to the scab foreman. Coyle's, Gus's and Dunne's busts are cut. The tie is masks by script.
    - **Section 14's open decisions** are ruled.

## 13. What the build needs

The build needs little beyond content, and none of it is a new rule:
- **One amount, `meterFilled`** (the rival's boxes filled), so the flood's damage reads the water. Without it the water could only change at the meter's result, once.
- **A client drawing for a rival as a level.** Water over the floor, concrete in the forms. Act 1's meter stays boxes.
- **`how: "earth"`** in the glyph list, for the Fall, or `club` as the fallback.
- **Lint 8 bands per act** in `test/incoming.ts`: Act 2 normal 9 to 18, elite 14 to 28, boss 16 to 26. `CALENDAR_TOP` gets *coyle_asking* 40 and *dunne_paying* 55.
- **Rule 185's text** generalised: "each act's calendar sets its flags". Act 2's are day 5 and day 9, and `ActDef.calendar` already holds them per act.
- **An Act 2 counts test** like `content-plan.test.ts`'s Act 1 block:
  - 8 regular types and 3 elites;
  - 3 spine cases and 9 variant cases;
  - 8 street cases;
  - 1 chain and 1 consequence lead.
- **The rest is existing data:** `fleeAll` and `fleeCast` on fill, `call`, Rewrites with a Defeat way (rule 37), `addCard` temporary, `addDrunk`, a wave's `onIn` Rewrite, an `if` on a flag inside an on-fill (the midpoint), Scene swaps on a step (rule 139), and `ifFlag` slots for the calendar.

## 14. Open decisions

Each is ruled in `run-whole.md` section 9 (2026-12-06). The ruling follows each item.

1. **One cold open and one boss form** for Act 2, against Act 1's three each, as the plan's spine budget and Act 2's exposure suggest. If variants are wanted, the cheapest second cold open is the Bell's front door the same night: the doorman's line, then the raid from the street side, on `bg/district/lantern_row`. *Ruled: one of each.*
2. **Augie's green tie.** A tie mask and a hue swap (16 masks), a repaint of 16 poses, or the red tie kept. *Ruled: 16 masks by script, shared with Act 3.*
3. **`meterFilled`** for the flood, against a cruder flood whose damage steps up only at the meter's full result. *Ruled: build it.*
4. **The Act 2 bands** in section 2 are proposals for lint 8. The Act 1 retune's measure, "the top third gets by on about half of what the bottom third pays", is the check once Act 2 is played. *Ruled: first-pass bands, monotone with Acts 1 and 3. Act 2's elite HP is pinned to Act 1's retuned elites times 1.4 (R6).*
5. **The Sandhog never grows.** He is the act's honest man, answered by talk, and the one ordinary enemy outside ruling 17. If measurement shows him held up cheaply, he gains a Grit on Shore Up. *Ruled: kept.*
6. **Act 1's plates reused by the street.** A run sees the bakery truck, the wagon, the trolley and the Anchor in both acts, each with a new story. If that reads as repetition, the street's Act 2 shapes can move to the Act 2 districts, with three more plates. *Ruled: kept, each shown under its act's grade.*
