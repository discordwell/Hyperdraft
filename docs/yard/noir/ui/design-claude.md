# YARD noir: the browser client, designed before it is built

> **Superseded on drinking (2026-12-03).** The spend penalty this draft draws for Drunk (a lower spend limit past 2) is retired. The bill replaced it (`../bible/01-mechanics.md` rules 165 to 172), and `SPEC.md` §6.5 says how the client shows it. The rest of this draft is kept as written.

This file designs every screen of the noir game's browser client, the one the owner plays at review stop 2. It starts from what the core shows and decides, not from other games' screens. The client brief is `../bible/03-build-and-evals.md` section 5. The research behind it is `../../research/tech-core.md`, `art-pipeline.md`, `art-lessons-local.md` and `audio.md`. Words a player reads follow `../../../design/brand.md`.

The owner wants a game that works and is fun on the first try, and will not have time to playtest it. Two complaints about earlier work shape this design. Cards were samey, and mechanics did not do what their text promised. So the client never computes a rule. It draws what `observe` returns, it animates what `step` returns, and every preview it shows comes from running the core.

Items marked **(owner)** come from `../../BRIEF.md` and stay as written until the owner changes them.

## Contents

0. [How the client reads the core](#0-how-the-client-reads-the-core)
1. [Screen inventory](#1-screen-inventory)
2. [The encounter layout](#2-the-encounter-layout)
3. [The interaction model](#3-the-interaction-model)
4. [Animation and sound](#4-animation-and-sound)
5. [The other screens](#5-the-other-screens)
6. [Tokens for skin A](#6-tokens-for-skin-a)
7. [What a first-time player is taught](#7-what-a-first-time-player-is-taught)
8. [Ten ways this UI fails a first-time player](#8-ten-ways-this-ui-fails-a-first-time-player)
9. [Requests to the core](#9-requests-to-the-core)
10. [Checks that keep this design true](#10-checks-that-keep-this-design-true)
11. [Forks to settle with a prototype](#11-forks-to-settle-with-a-prototype)

## What playing showed

I played the wine cellar example with `pnpm play --example wine-cellar` and 8 seeded runs with the greedy bot through a scratch driver that dumped every screen and every event tree. These facts drive the layout.

- Spending is not an action of its own. It rides on `endTurn`, as `{ t: "endTurn", spend, optionalFirst }`. So a player stages spends during the turn and commits them with the end of the turn. Staging is client state, free to change, and needs no undo.
- One `endTurn` step returns three things: the spend, the whole enemy turn, and the next turn's draw. The client replays all three from one event log.
- An enemy turn held 5 to 8 events at the median, 10 to 13 at the 90th percentile and 19 at most, over 210 enemy turns. One step returned at most 41 events.
- Card text runs to 113 characters ("Clear Your Head"), with a median of 43. Relic text runs to 141. Lead text runs to 356, with a median of 249. Step names run to 30 characters. A case has at most 5 steps.
- The text game prints a warning the observation does not carry: "The current step takes no symbols: symbols spent now are lost". The client needs the same warning, and it gets it from the spend preview (section 3.3).
- Some cards print a "Spent:" clause (Index Cards: "Spent: gain 2 Block."). Spending can do something, so the spend preview has to show it.
- A relic, Ahead of the Story, lets the front card of the window be spent. The client must take the set of spendable cards from the legal actions, never from "the hand".
- The `shuffled` event carries the new draw order, and `View.encounter.unseen` holds the unseen pile in true order. The client receives hidden information and must never draw it.

## 0. How the client reads the core

The client runs the core in the browser. It holds four things and draws from them.

| Holder | What it is | Who reads it |
|---|---|---|
| `Session` | `GameState`, the latest `Observation`, the run journal (every committed action with its step's narration), and the undo stack | the decision layer: what is legal, card faces, intents, Incoming |
| `Timeline` | a cursor over the last step's `EventBlock[]`, and the presented `View` it folds event by event (`foldEvents` in `core/src/view.ts`) | every number that animates: HP, Block, energy, Drunk, statuses, step progress, meter, pile counts, gold |
| `Preview` | pure functions that run `step` on `publicSample(state)` and keep only the events a player could already compute | ghost placements, damage previews, the Drink warning |
| `Layout` | one pure function from viewport size and counts (steps, enemies, hand size) to rectangles | React and Pixi both, so a sprite and its plate never disagree |

Three rules follow from this split.

1. **The core decides, the client draws.** Every button, drop zone and key maps to a `LegalAction` by its `key`. A card is playable when a `play` action names its uid. A card is spendable when some legal `endTurn` set holds its uid. A target is legal when a `play` action names that enemy. The client keeps no rule of its own.
2. **Decisions read the newest observation at once.** When the player plays a card, the decision layer moves to the new observation immediately, and the drawing catches up within the play's animation. Input is never blocked on the player's own turn.
3. **Between replays the two layers agree.** Tier 0 already proves `foldEvents(projectView(old), events)` equals `projectView(new)`. The client adds one check of its own. After every replay, the presented `View` must equal `projectView(state)` (section 10).

Saves are free. `GameState` is plain data, so the client writes state, journal and profile to IndexedDB after every committed step. A reload returns to the exact moment, a pending scry included.

## 1. Screen inventory

The core shows six views (`ScreenView` in `core/src/observe.ts`): `encounter`, `board`, `reward`, `fence`, `study` and `over`. `RunView` rides beside every one of them. The client adds four screens with no view of their own: the title, the Rest scene, Room 9 between runs, and the guided wine cellar.

Two rules govern every table below.

- **Nothing a player needs sits in a tooltip.** Hover and long-press only enlarge what is already drawn, or open reference that no decision this turn depends on (an enemy's whole pattern, a pile's contents, relic texts).
- **Nothing is shown twice.** Each fact has one place on each screen. Where a field could appear in two places, the table names the one place it goes.

### 1.1 `RunView`, on every screen

| Field | On screen | Where |
|---|---|---|
| `act` | "ACT 1" and the act's name from content ("The Pruitt Girl"), and the spot colour of the whole screen (section 6) | run bar, left |
| `day` | the day strip: 12 ticks, today lit | run bar on encounter screens, the calendar on the board |
| `difficulty` | a "HARD" stamp beside the act, and nothing on Regular | run bar |
| `hp`, `maxHp` | "HP 62/70" | run bar on every screen except the encounter, where the player plate owns it |
| `gold` | "GOLD 114" | run bar |
| `relics` | a shelf of relic icons in the order gained. Clicking the shelf opens the relic list with every name and text. A relic that fires flashes in place (event `triggered`) | run bar, middle |
| `deck` | "DECK 13", which opens the deck view: every card face, sortable by symbol, type and cost | run bar, right |
| `flags` | "CASEBOOK 2", which opens the casebook: each set flag with its `meaning` from content (`content-noir/src/flags.ts`) | run bar, right |

The run bar also holds **LOG**, the journal's narration lines for this encounter or day, and the settings menu. Neither is a field.

### 1.2 `EncounterView`

| Field | On screen | Where | Layer |
|---|---|---|---|
| `case.name` | the case title in display type | case band, title block | React |
| `case.id` | not shown. It keys the background plate in the asset catalog | stage | Pixi |
| `turn`, `heatTurn` | the turn fuse: numbered boxes from 1 to the Heat turn, the current box lit and labelled "TURN 2". From the Heat turn on, the fuse reads "HEAT" with a count of Heat turns so far | case band, title block | React |
| `energy` | the energy disc, a struck match with the number. Pips under it count up to the energy the turn started with, read from the `turnStart` block's `energy` event | bottom left | React |
| `energyCarry` | "KEEPS 2" under the energy disc, only when not null | bottom left | React |
| `drunk` | four glasses beside the spend slots, filled to Drunk. Glasses past the free amount carry a slash | spend clip | React |
| `spendLimit` | the number of open spend slots. A slot lost to Drunk shows locked with a glass ring (needs request R2) | spend clip | React |
| `block` | a Block badge on the player plate, absent at 0 | player plate | React |
| `statuses` | one chip per status above 0, with the word and the stacks: "SHAKEN 1" | player plate | React |
| `hand` | the hand row, left to right as the core orders it. Each card is drawn from `CardView` (section 2.4). `paired` is a "PAIRED" tab on the card. `playable: false` knocks out the cost disc and leaves the spend band alone, because an unplayable card is often still spendable | bottom centre | React |
| `window` | the window list, front first, one row per card: cost, name, symbols. Clicking a row enlarges the card. Rule 85 says it is always visible, so it never collapses | bottom left | React |
| `unseenCount` | "3 UNSEEN" on the face-down draw pile. Clicking it lists the unseen cards sorted by name, never in draw order | bottom left | React |
| `discard` | "DISCARD 5", which opens the pile in order | bottom left | React |
| `exhausted` | "EXHAUSTED 1", which opens the pile. Absent at 0 | bottom left | React |
| `habits` | the "IN PLAY" rail: each Habit as a compact card with its full text | stage, top left | React |
| `enemies[]` | one sprite per enemy in a row, with an intent bubble above and a plate below. The plate holds `name` (with `cast` as the name and the type below it, "LEON HATCH · Mack"), `hp`/`maxHp` as a bar and numbers, `block` as a badge, `statuses` as chips. `uid` keys the sprite and the targeting number. `enemy` keys the sprite art | stage | Pixi sprite, React bubble and plate |
| `enemies[].intent` | the intent bubble: an icon per kind (needs request R5) and the observation's `text` verbatim ("Club: 8 damage and 2 Shaken on you"). `name` and `attack` are not drawn apart, because `text` already holds them. `action` keys nothing on screen. `hesitate` shows a "…" bubble with the text "Hesitate". `null` shows no bubble | stage, above the enemy | React |
| `scene` | the Scene plaque: `name`, and `intent.text` when there is one, with an arrow at the stage's right edge for arrivals (rule 54 puts arrivals at the right end) | stage, top right | React |
| `steps[]` | one step card each (section 2.5), keyed by `key`: `name`, `text` as words with symbol glyphs, `placed`/`size` as pips, `survived` as clock ticks (needs request R1), `filled` as a DONE stamp, `current` as the lit card | case band | React |
| `optional` | the optional card: `name`, `text`, pips, `reward` text, and the "Take symbols first" toggle when a legal `endTurn` has `optionalFirst: true` | case band, side column | React |
| `meter` | the rival strip: `name`, boxes for `filled` of `size`, and "When full:" with `result` | case band, side column | React |
| `pending` | the choice tray for a scry, a topdeck or an Exhaust (section 3.5) | over the bottom left and the hand | React |
| `intentsHidden` | every enemy bubble shows "?" and Incoming carries the word "SCENE ONLY" | stage, player plate | React |
| `nextTurn` | a "NEXT TURN" list under the player plate, one line per stored effect | player plate | React |
| `nextPlayHasBoth` | a "NEXT CARD HAS BOTH" token in the spend clip | spend clip | React |
| `bothSpends` | a "BOTH" row in the spend clip: each played Both card's name and symbols, outside the slots | spend clip | React |
| `floorOff` | the Floor line in the spend clip reads "NO FLOOR THIS TURN" when two or more cards are staged and this is true | spend clip | React |
| `stalling` | with no enemy on the board, a plaque stands where the enemies would: "NO ONE HERE" and `stalling.text` | stage, centre | React |
| `incoming` | "INCOMING 6" and "1 PAST BLOCK" beside HP, and the HP bar marks the HP that `afterBlock` would take | player plate | React |

### 1.3 `BoardView`

| Field | On screen |
|---|---|
| `leads[]` | one lead card each, in board order (section 5.1) |
| `lead` | not shown. It keys the card and its portrait inset |
| `title`, `text` | the title, and the text in typewriter type. Flags the lead reads are already part of `text` |
| `hints` | one symbol glyph in a spot disc at the card's corner. A split lead puts one glyph on each route button instead |
| `routes` | two route buttons, each with the route name and its hint glyph |
| `lastDay` | "OPEN TO DAY 5" and "3 days left", and the lead's letter tag on that day of the calendar |
| `reward` | "PAYS" and the text |
| `cold` | "IF COLD" and the text |
| `redPencil` | a scrawled ring around the title in spot ink, and the words "RED PENCIL" under the title, so it never relies on colour |
| `soured` | a "SOURED" stamp across the card, and a torn edge |
| `offDutyLeft` | that many off-duty tokens beside the calendar, with "2 off-duty days left in this act" |

### 1.4 `RewardView`

| Field | On screen |
|---|---|
| `choice: "card"`, `options` | three card faces at reading size (section 2.4), each a button, and **SKIP**. Above them, the case-closed summary read from the `encounterEnd` and `reward` blocks: turns, HP healed, gold, any relic gained |
| `choice: "bossRelic"`, `options` | three relic tiles: icon, `name`, `text` |

The reward screen also shows the deck's symbol counts (section 5.3), which no view carries. The client counts printed symbols in `run.deck`. That count is arithmetic on observed data, not a rule.

### 1.5 `FenceView`

| Field | On screen |
|---|---|
| `cards[]` | six card faces with a price tag each, "SOLD" stamped across a sold one |
| `relics[]` | three relic tiles with `name`, `text` and price, "SOLD" when sold |
| `removalPrice`, `removalUsed` | a "REMOVE A CARD" tile with the price, or "DONE THIS VISIT" |

### 1.6 `StudyView`

| Field | On screen |
|---|---|
| `left` | "2 UPGRADES LEFT" |
| `upgrades[]` | each upgradeable card as a pair: the deck card's face from `run.deck` and the upgraded face from `upgrades`, side by side, with changed words underlined |

### 1.7 `OverView`

| Field | On screen |
|---|---|
| `result` | "The run is won." or "The run is lost.", then the run summary from the journal (section 5.7) |

### 1.8 Screens with no view

| Screen | Shown when | Draws from |
|---|---|---|
| Title | the client opens | the save and the profile |
| Rest | the player picks **REST** on the board | the `day` block's `hp` event with cause `heal` |
| Room 9 | a run is lost, before the next cold open | the profile (rule 150) and the story's Room 9 scenes (`../bible/02-story.md` section 12) |
| The guided wine cellar | the player picks it on the title screen | `wineCellarExample` (`content-noir/src/examples/wine-cellar.ts`) |

## 2. The encounter layout

### 2.1 The idea in one paragraph

Each card goes one of two ways, and the screen gives each way a place. Up is the fight. Drop a card on the stage, or on an enemy, to play it. Right is the case. Drop a card in the spend clip, or on the case band, to spend it at the end of the turn. The hand sits between them at the bottom. The case band runs across the top, so the steps read left to right the way the rules say (rule 30). The spend clip sits at the bottom right, beside the End Turn button, because a spend happens when the turn ends.

### 2.2 1440 by 900

One character is 16 pixels wide and one line is 25 pixels tall. The boxes show arrangement. The rectangle table under it gives the starting pixel values.

```
+----------------------------------------------------------------------------------------+
|ACT 1  DAY 5 OF 12  [1][2][3][4][5][ ][ ][ ][ ][ ][ ][B]  relics [o][o][o]  GOLD 114  ..|
+--------------+--------------+--------------+--------------+--------------+-------------+
|DOWN IN THE   |1 CALM HER    |2 FIND THE    |3 THE LOCKED  |4 GET HER OUT |OPTIONAL     |
|WINE CELLAR   |  1 of lips   |  BOTTLE      |  DOOR        |  1 of boot   |Pocket the   |
|              |   +------+   |  2 of lens   |  2 of key    |  or lips     |cufflink     |
|TURN 2        |   | DONE |   |  or book     |              |              |1 of key     |
|[1][2][ ][ ]H5|   +------+   |  (#)( )  LIT |  ( )( )      |  ( )         |[ ]fill first|
+--------------+--------------+--------------+--------------+--------------+-------------+
|IN PLAY                                                     THE CELLAR                  |
|+------------+                                              1 Sewer Rat arrives     >>> |
||Con Artist  |                          BITE 2       BITE 2       BITE 2                |
||Whenever you|                                                                          |
||apply a ... |         o                                                                |
|+------------+        /|\              r            r            r       enemies join   |
|                      / \             (rat)        (rat)        (rat)     at the right  |
|                     AUGIE                                                              |
|                                                                                        |
|               STAGE: the background plate, Augie and the enemies are Pixi              |
|                                                                                        |
|  +-------------------------------------+   +-------------+-------------+-------------+ |
|  |AUGIE HP 68/70 [#########:::] BLOCK 5|   |SEWER RAT 1  |SEWER RAT 2  |SEWER RAT 3  | |
|  |SHAKEN 1        INCOMING 6, 1 PAST   |   |5/5 [#######]|5/5 [#######]|5/5 [#######]| |
|  +-------------------------------------+   +-------------+-------------+-------------+ |
+---------------+--------------------------------------------------+---------------------+
| ENERGY   (2)  |+--------++--------++--------++--------++--------+|SPEND AT END OF TURN |
|               ||1 JAB   ||1 DUCK  ||2 ROUGH ||1 SNOOP ||0 SHOT  ||+--------++--------+ |
| WINDOW, NEXT  ||attack  ||skill   ||  UP    ||skill   ||OF RYE  |||        ||        | |
| 1 Duck   key  ||[art]   ||[art]   ||[art]   ||[art]   ||[art]   ||| slot 1 || slot 2 | |
| 2 Case File   ||Deal 6  ||Gain 5  ||Deal 9. ||Scry 3. ||Gain 1  |||        ||        | |
|   lens book   ||damage. ||Block.  ||Apply 1 ||Draw 1  ||energy. ||+--------++--------+ |
|               ||        ||        ||Exposed.||card.   ||Drink.  ||DRUNK  [ ][ ] [ ][ ] |
| DRAW 3 UNSEEN ||========||========||========||========||========||HUNCH  kinds 0 of 4  |
| DISCARD 0     || boot   || key    || boot   || lens   || lips   ||[UNDO]  [END TURN   ]|
| EXHAUSTED 0   |+--------++--------++--------++--------++--------+|   spend 0  take 1   |
+---------------+--------------------------------------------------+---------------------+
```

| Region | Rectangle (x, y, width, height) | Layer |
|---|---|---|
| Run bar | 0, 0, 1440, 36 | React |
| Case band | 0, 36, 1440, 148. Title block 16, 44, 216, 132. Steps share 240 to 1240, each 192 wide with 10 between at 5 steps, up to 240 wide at fewer. Side column 1248, 44, 176, 132, present only with an optional step or a rival | React |
| Stage | 0, 184, 1440, 424. The background plate fills it | Pixi canvas, with React overlays |
| In-play rail | 16, 196, 200, up to 280 | React over the stage |
| Augie | feet at 300, 560. Idle height 280 | Pixi |
| Enemy row | 600 to 1400, feet at y 560. Slot width is 800 divided by the enemy count, at most 220. Sprite height 260 for a person, 110 for a rat | Pixi |
| Intent bubbles | above each enemy's head, top edge near y 232, as wide as the slot | React |
| Scene plaque | 1104, 196, 320, 56 | React |
| Player plate | 32, 536, 528, 68 | React |
| Enemy plates | under each enemy slot, 536 to 604 | React |
| Bottom panel | 0, 608, 1440, 292 | React |
| Left column | 16, 616, 224, 276: energy, window list, piles | React |
| Hand | 256, 616, 816, 276. Cards 152 by 212, bottom edge at 888 | React |
| Spend clip | 1088, 616, 336, 276: slots, Drunk, Hunch and Floor lines, Undo and End Turn | React |
| Effects overlay | the whole window, no pointer events: card flights, glyph flights, stamps | React and SVG |

### 2.3 1024 by 768, and tablets

```
+--------------------------------------------------------------+
|ACT 1 DAY 5/12 [#####.......B]  [o][o][o]   GOLD 114 DECK 13 .|
+---------+-----------+-----------+-----------+-----------+----+
|WINE     |1 CALM HER |2 FIND THE |3 THE      |4 GET HER  |OPT.|
|CELLAR   | 1 of lips |  BOTTLE   |  LOCKED   |  OUT      |1 of|
|TURN 2   |  +-----+  | 2 of lens |  DOOR     | 1 of boot |key |
|H5 ##..  |  |DONE |  | or book   | 2 of key  | or lips   |[ ] |
|         |  +-----+  | (#)( ) LIT| ( )( )    | ( )       |1st |
+---------+-----------+-----------+-----------+-----------+----+
|IN PLAY                                 THE CELLAR            |
|[Con Artist]                            1 Sewer Rat arrives >>|
|                          BITE 2    BITE 2    BITE 2          |
|         o                                                    |
|        /|\                 r         r         r             |
|        / \                (rat)     (rat)     (rat)          |
|       AUGIE                                                  |
|                                                              |
| +---------------------------+ +---------+---------+--------+ |
| |AUGIE 68/70 [###::] BLOCK 5| |RAT 1 5/5|RAT 2 5/5|RAT3 5/5| |
| |SHAKEN 1  INCOMING 6,1 PAST| |[######] |[######] |[######]| |
| +---------------------------+ +---------+---------+--------+ |
+----------+------------------------------------+--------------+
|ENERGY (2)|+-----++-----++-----++-----++-----+ |SPEND AT END  |
|          ||1 JAB||1 DCK||2 RUP||1 SNP||0 SHT| |+----++----+  |
|WINDOW    ||attck||skill||attck||skill||skill| ||slot||slot|  |
|1 Duck key||Deal ||Gain ||Deal ||Scry ||Gain | |+----++----+  |
|2 CaseFile||6 dmg||5 Blk||9 ...||3 ...||1 ...| |DRUNK [][][][]|
|          ||=====||=====||=====||=====||=====| |HUNCH 0 of 4  |
|DRAW 3    ||boot ||key  ||boot ||lens ||lips | |[UNDO][END   ]|
|DISC 0 EX0|+-----++-----++-----++-----++-----+ |       [TURN ]|
+----------+------------------------------------+--------------+
```

The abbreviations in the box only save columns. The real cards print full names.

| Region | Rectangle | Notes |
|---|---|---|
| Run bar | 0, 0, 1024, 30 | the relic shelf scrolls when it holds more than 8 |
| Case band | 0, 30, 1024, 120. Title block 12, 36, 136. Steps share 156 to 896, each 140 wide at 5 steps. Side column 904, 36, 108 | step names wrap to 2 lines at 12 px |
| Stage | 0, 150, 1024, 350. Augie's feet at 200, 470. Enemy row 400 to 1000 | sprite height 200 for a person |
| Bottom panel | 0, 500, 1024, 268. Left column 12, 148 wide. Hand 168 to 784. Spend clip 792 to 1012 | cards 120 by 180 |

On a tablet in landscape the same layout holds, with three changes. Every tap target is at least 44 by 44 pixels. A tap selects and a long press of 400 ms inspects, because there is no hover. The run bar's LOG and CASEBOOK collapse into one menu button.

Below 1024 wide the client shows a "Turn the device to landscape, or widen the window" card. The game is desktop first, and a phone layout is out of scope.

### 2.4 The card face

A card has two halves, one per use. The top half is the play. The bottom band is the spend.

```
+------------------------+
|(1) JAB+          RARE  |   cost disc, name with + when upgraded, a rarity notch from content
|ATTACK                  |   type line
|[ illustration, 3 : 1 ] |   catalog art, or a code-drawn silhouette
|Deal 9 damage.          |   the observation's text, keywords in small caps
|                        |
|PAIRED                  |   a tab, only when paired
|========================|
|   [boot]               |   symbols as glyphs, paper on ink, 28 px
|   Spent: gain 2 Block. |   a Spent: clause, when the card has one (request R4)
+------------------------+
```

- The text is the observation's `text`, untouched. In an encounter it already carries combat numbers.
- Keywords (Attack, Skill, Habit, Exhaust, Both, Drink, Pocket, Junk) print in small caps where the text already says them. The face adds no keyword badge, so nothing is said twice.
- A "Paired:" clause gets a spot underline while the card is paired, and a plain underline while it is not.
- Junk has no spend band. A Junk card's frame is torn along the bottom, which shows it cannot be spent.
- A temporary card carries a "TEMPORARY" corner tag. The engine adds these through `addCard` (rule 144).
- Card sizes: 152 by 212 at 1440 wide, 120 by 180 at 1024 wide. Hover or long press lifts the card and scales it to 1.6 times, for reading.
- A hand of more than 5 cards overlaps evenly to fit its region. At 10 cards each card shows its left 74 px at 1440 and 55 px at 1024: the cost disc, the start of the name, and the first symbol of the spend band. A selected card lifts whole.
- Text sets at 13 px at 1440 and 12 px at 1024. The face shrinks text one step, to 11 px, for the few texts over 90 characters. The lifted card shows every text at full size.

### 2.5 The case band and the step card

The case band is the case file. Each step is an index card on an ink rail.

```
 lit (current)          done                  waiting                two ways
+----------------+   +----------------+    +----------------+    +--------------------+
|2 FIND THE      |   |1 CALM HER      |    |3 THE LOCKED    |    |3 OVER THE FENCE    |
|  BOTTLE        |   |  1 of lips     |    |  DOOR          |    |  DEFEAT ALL ENEMIES|
|  2 of lens     |   |    [DONE]      |    |  2 of key      |    |  or 3 of boot      |
|  or book       |   |                |    |                |    |  or key            |
|  (#)( )        |   |                |    |  ( )( )        |    |  (#)( )( )         |
+----------------+   +----------------+    +----------------+    +--------------------+
 paper card, a        paper card, a          ink card, paper        each way on its
 spot lamp over it    rubber stamp           text and outline       own line
```

- Only the current step is paper with the lamp over it. Every other unfilled step is ink with paper text, so it reads as "not yet" without being hard to read.
- Pips are hollow rings. A placed symbol fills one ring with paper. A ghost from the spend preview fills a ring with a dotted paper outline.
- A Survive step shows clock ticks in place of pips: "SURVIVE 2 ENEMY TURNS", one tick filled per survived turn (needs request R1 for the count).
- A Defeat step prints its words and nothing more. The enemies it names stand on the stage, and counting them is rule 35's job, which the client does not copy.
- A step that was rewritten keeps a "REWRITTEN" tag until the encounter ends. The client tracks this from the `rewritten` event.
- The title block holds the case name and the turn fuse. The side column holds the optional card and the rival strip.

### 2.6 The spend clip

```
+-----------------------------------+
| SPEND AT END OF TURN              |
| +-------------+ +-------------+   |
| | SHOT OF RYE | | SNOOP       |   |   staged cards, drawn as their spend bands
| |   [lips]    | |   [lens]    |   |
| +-------------+ +-------------+   |
| BOTH  Smoking Gun  boot lens      |   only after a Both card is played
| DRUNK  [#][ ] / [ ][ ]            |   glasses past the slash cost a spend
| HUNCH  boot lens lips             |   only when staged cards show 3 or more kinds
| FLOOR  +1 wild                    |   only when 2 or more are staged
| [UNDO 1]   [ END TURN           ] |
|            fills 2 steps, take 4  |
+-----------------------------------+
```

- The clip holds as many slots as `spendLimit`. A Grease Palm slides a third slot out. Drunk past the free amount locks a slot with a glass ring and the words "DRUNK 3: 1 FEWER" (request R2).
- A staged card is still in the hand as far as the core knows. It sits in the clip, drawn as its spend band, and the clip's frame joins the hand's rail at its left edge. The label "SPEND AT END OF TURN" says when it happens. A card such as Theory, which counts "the other cards in your hand", still counts a staged card, and its printed number already says so, because the observation computed it.
- The HUNCH line names the kinds the staged cards and Both cards show. The badge "+1 WILD" appears when the spend preview reports a `hunch` event. The line shows the threshold when the observation carries it (request R3).
- The FLOOR line appears with 2 or more cards staged. It shows "+1 WILD" when the preview reports a `floor` event, and "NO FLOOR THIS TURN" when `floorOff` is true.
- The End Turn button's second line names the steps the preview fills, and "take N" from `incoming.afterBlock`. When the staged spend closes the case, the button reads **CLOSE THE CASE** and the take is dropped, because nothing acts after a victory (rule 39).

### 2.7 What React draws and what Pixi draws

- **Pixi draws the world:** the background plate, Augie, enemies, the Scene's image when a case has one, hit flashes, smears, shakes, knockback, and the lamp light on the stage. Pixi never draws text.
- **React draws everything with words or input:** the run bar, the case band, intents, plates, the Scene plaque, the hand, the clip, piles, panels and every button.
- **The effects overlay** is one SVG layer over everything, with no pointer events. It draws card flights between DOM regions, glyph flights from the clip to the pips, and stamps. GSAP drives both the overlay and the Pixi tweens from one timeline.
- `Layout` hands both sides the same rectangles, so an intent bubble sits over its sprite at every size.
- Other screens are React with plain `<img>` art from the same catalog. Pixi runs only on the encounter screen and the Rest scene.

## 3. The interaction model

### 3.1 Playing a card

1. Press a card and drag it. Two drop zones light at once: the stage with "PLAY" and the card's effect, and the case band with the clip, "SPEND" and the card's symbols.
2. For a card without a target, drop it anywhere on the stage. The card plays.
3. For a card with a target, drop it on an enemy. Each legal target's plate lights while the card is held over it, with 24 px of slop around sprite and plate. A drop on the empty stage plays the card when exactly one target is legal, and returns it to the hand with "Pick a target" otherwise.
4. While the card hovers over a target, the preview draws what the play does to that enemy. The HP the hit removes shows as a cut in its HP bar. The statuses it applies show as ghost chips. When the enemy would die before acting, Incoming shows its new total.
5. A card that cannot be played (`playable: false`) returns to the hand with a short shake and a reason: "Needs 2 energy", "No one to target", or "Too drunk to drink" (request R6).

Tap play works the same on every device. Tap a card to select it. It lifts, and two buttons appear above it: **PLAY** and **SPEND**. **PLAY** on a targeted card arms targeting, numbers each legal enemy plate, and waits for a tap on an enemy. Tap the card again, or press Esc, to cancel.

### 3.2 Spending a card

1. Drag a card into the spend clip, or onto any part of the case band. Either drop stages it. A drop on the band sends the card into the clip, so the clip is the one place staged cards live.
2. The card snaps into the next free slot with a paper-clip sound and a 4 degree tilt.
3. The case band shows the preview at once: dotted ghost pips where its symbols will land, a ghost DONE stamp on each step it would fill, and the leftover symbols drawn falling off the band's right end with the word "LOST".
4. Drag a staged card out of the clip and back to the hand to unstage it. Drag it to the stage to play it instead. It unstages first.
5. A full clip refuses another card. The card returns with "2 of 2 spends used". A Junk card refuses with "Junk cannot be spent".

Staging is client state. The client checks the staged set against the legal `endTurn` keys after every step. If a play makes the set illegal, for example a Drink that drops the spend limit, the most recently staged card returns to the hand with a glass clink, and the locked slot shows why. The Drink's own drag preview warns first, as section 3.4 says.

### 3.3 Previews come from the core

The client never places a symbol itself. Two pure functions run the core on a public sample and keep only what the player could compute already.

- `previewSpend(state, spend, optionalFirst)` runs `step` on `publicSample(state, fixedSeed)` with the `endTurn` action. It keeps the `spend` block inside the `endTurn` block, which holds `spent`, `hunch`, `floor`, `placed`, `symbolsLost`, `stepFilled`, `rewritten`, `meter` and any Spent: effects, and the `encounterEnd` block when the spend closes the case. It drops the `enemyTurn` and `turnStart` blocks, and it never keeps a `cardMoved` out of `unseen`, so the sample's invented draw order never shows.
- `previewPlay(state, action)` runs the play the same way and keeps unit and case events (`hit`, `hp`, `block`, `status`, `defeated`, `energy`, `drunk`, `spendLimit`, `placed`, `stepFilled`) up to the first event that reveals something: a draw from `unseen`, a `shuffled`, a scry reveal, or a new `intent`. Effects after that point are not previewed, and the card shows "then draws" or "then scries" in their place.

The preview runs on every drag hover and every staging change. A spend preview, `publicSample` plus an `endTurn` step with its event log, took 44 microseconds on average over 4,515 states from random play, measured in Node on this machine on 2026-12-03 while other runs shared it. That is far inside one frame. The client caches by state hash and action key.

### 3.4 Drinking

A Drink card plays like any other card. Its drag preview adds one warning. When the play would lower the spend limit, the slot that would lock cracks while the card is held over the stage, with "DRINK: 1 FEWER SPEND". The number comes from `previewPlay`, which reads `spendLimit` from the sampled result.

### 3.5 Pending choices

A pending choice owns the screen until it is made. The tray gets a heavy spot frame and a label. The rest of the screen keeps its picture and ignores input, and a status line under the hand says what to do. There is no dimming scrim, because skin A has no grey.

- **Scry** (`pending.choice: "scryPlace"`). The window list opens into the scry tray, a horizontal strip of the window's cards, front at the left, with a gap before, between and after them. The revealed card stands above the strip at reading size, with "2 MORE TO REVEAL" from `remaining`. Drag the card into a gap, or onto the DISCARD bin at the strip's right end. Keys: Left and Right move a caret between gaps, Enter places, Backspace discards. Each placement sends `{ t: "scryPlace", at }`. A stacked scry (rule 87) opens the tray again with the cards already placed.
- **Topdeck** (`"topdeck"`). The banner reads "PUT 2 CARDS ON TOP OF YOUR DRAW PILE". Hand cards become choosable. Tap one, or drag it to the draw pile. It lands at the front of the window. Each choice sends `chooseCard`.
- **Exhaust from hand** (`"exhaustFromHand"`). The banner reads "EXHAUST UP TO 2 CARDS", with a **DONE** button that sends `doneChoosing`. Each choice sends `chooseCard`, and the card burns.

A staged card that a topdeck or Exhaust choice takes unstages first.

### 3.6 The optional step

The optional card in the side column carries a toggle, "TAKE SYMBOLS FIRST", when a legal `endTurn` has `optionalFirst: true`. The toggle is staging state, like the clip, and the preview redraws on change. The key is O.

### 3.7 Ending the turn

The **END TURN** button sits at the bottom right of the clip. It sends `endTurn` with the staged set in ascending uid order and the optional toggle.

- The button needs a press and release on itself. A card dropped on it does not count, and the button ignores input for 250 ms after any drop. This stops a hurried drop from ending the turn.
- When `incoming.afterBlock` plus the player's Bleeding stacks would bring HP to 0, the button arms in two presses. The first press turns it into "THIS KILLS YOU. PRESS AGAIN" for 3 seconds.
- In the player's first encounter only, ending a turn with nothing staged, while a staged card would have placed a symbol on the current step, asks inline: "End without spending? Your hand is discarded." with **END ANYWAY** and **BACK**. After the first encounter the client never asks again.
- The button is disabled during a pending choice, with "Finish the choice above first" under it.

### 3.8 Undo

The core is pure and the client keeps the state before each step, so the client can undo. It allows undo only for steps that revealed nothing the player could not compute before taking them.

- A step is undoable when its events hold no `cardMoved` out of `unseen`, no move into `revealed`, no `shuffled`, no `intent`, no `turnStarted` and no `encounterEnded`, and when the action is a `play`, `chooseCard` or `doneChoosing`.
- The undo stack clears at the first step that is not undoable. Undo never crosses a draw, a scry, a shuffle, a newly shown intent, or the end of a turn.
- **UNDO** shows how many steps it can take back, "UNDO 2". Ctrl+Z or Z does the same.
- An undo snaps the presented view back with a 120 ms wipe. It does not play anything in reverse.
- The journal drops undone actions, so a replay of the journal stays valid.

Rolls are keyed by what they decide (rule 129), so undoing and replaying a play gives the same result. Undo cannot fish for a better roll. It only takes back a misclick.

### 3.9 Inspecting

Right-click, or long press on a tablet, opens a reference panel. Nothing in it is needed for this turn.

- An enemy: its name, HP, statuses with their rule sentences (rules 73 to 77), and its pattern in plain sentences, imported from the wiki's behaviour writer (`packages/wiki/src/behaviour.ts`) so the client and the wiki say the same thing. A link opens the enemy's wiki page.
- A card anywhere: the card at reading size, its upgraded face, and a link to its wiki page.
- A pile: its cards. The draw pile lists the window in order, then the unseen cards sorted by name under "ORDER UNKNOWN".
- A step: its rule sentence and the rules it uses, linked to the wiki.

### 3.10 Keyboard

Every action has a key. The key help opens with **?**.

| Key | In an encounter |
|---|---|
| 1 to 9, 0 | select hand card 1 to 10, left to right |
| P or Enter | play the selected card. For a targeted card, enemy plates show numbers |
| 1 to 6 while targeting | pick that enemy |
| Left, Right while targeting | move between targets, Enter confirms |
| S | stage or unstage the selected card |
| O | toggle "take symbols first" |
| E | end the turn |
| Z or Ctrl+Z | undo |
| Space | speed up the replay, and a second press jumps to its end |
| Esc | cancel the selection, close a panel, or jump to the end of a replay |
| D, X, K, C, L | draw pile, discard pile, deck, casebook, log |
| Tab, Shift+Tab | move focus between the hand, the enemies, the case band, the clip and the buttons |

| Key | On the board and other screens |
|---|---|
| 1 to 6 | select a lead |
| Enter | follow the selected lead. A split lead asks for Left or Right, then Enter |
| R, S, F | Rest, Study, the Fence |
| 1 to 3, then Enter | pick a reward card or relic. N skips a card reward |

### 3.11 Hooks for model players and screen readers

BRIEF phase 6 has model players finish runs in the real client through browser automation. So every element that sends an action carries `data-action-key` with the `LegalAction.key`, and an accessible name built from the same words the text game prints (`packages/protocol/src/names.ts`). An ARIA live region reads out the narration lines that `packages/protocol/src/narrate.ts` writes for each step. A model player and a screen reader see what the text game shows, with no second description to drift.

## 4. Animation and sound

### 4.1 Rules

- A step's events play in log order, depth first, as `foldEvents` reads them. A block is a unit of timing. An `hp` or `block` event that follows a `hit` plays in parallel with the hit.
- Poses swap hard, with no crossfade. A crossfade of two inked poses makes a brown double exposure (packet A, Animation).
- A hit flash fills the target's own silhouette with paper. A smear is a few ink speed lines, never a blur.
- Breathing is a vertical scale of 1.2% over 3.2 seconds. Pull-back, lunge, shake and knockback are plain transforms.
- Times below are at normal speed. The settings offer Normal, Fast (2 times) and Instant enemy turns. Reduced motion replaces every move with a cut and an 80 ms hold.
- At most 3 sound effects play at once. The same cue fired twice within 40 ms plays once.
- Hidden things stay hidden in motion. A card that leaves `unseen` flies face down until it clears the pile. A shuffle animates face-down backs. No animation reveals draw order.

### 4.2 Augie's poses

The story gives Augie 8 poses: idle, boot, lens, lips, key, book, drink and hurt (`../bible/02-story.md` section 2). Playing a card shows Augie doing it **(owner)**, and spending one shows him working the case. That second half is what makes a spend as physical as a play.

| Moment | Pose | Fallback while the art is missing |
|---|---|---|
| Play an Attack | boot | `detective_punch` from packet A |
| Play a Drink card | drink | `detective_idle` with a tilt tween |
| Play a card aimed at an enemy that is not an Attack (Sweet Talk, Bluff, Mark) | lips | `detective_idle` |
| Play a scry card | lens | `detective_examine` |
| Play any other card | book | `detective_examine` |
| Spend a card | the pose of the symbol that landed. A wild uses the pose of the step's first accepted symbol | as above |
| Take a hit that gets past Block | hurt, for the hit-stop | a 6 px knockback on idle |
| Drunk 3 or more | idle with a code sway of 2 degrees | the same sway |

The table lives in the theme as data (`theme.poses`), keyed by card type, first operation, and target kind.

### 4.3 Block timings

| Block | Budget at normal speed | Shape |
|---|---|---|
| `encounterStart` | 900 ms | the plate cuts in, steps are dealt left to right 80 ms apart, enemies stand in place with a 300 ms wipe, intents flip together |
| `turnStart` | 800 ms | Block drops, Bleeding ticks, Drunk empties a glass, energy relights, then 5 draws 90 ms apart |
| `play` | 500 to 700 ms | the card flies to the play point over Augie, Augie poses, the effects play, the card leaves for its pile |
| `trigger` | 250 ms | the source flashes in place, in parallel with what follows |
| `endTurn` with its `spend` | at most 1,400 ms | the payoff of the turn. Each spent card lifts from the clip, Augie takes that symbol's pose, glyphs fly to their pips, each filled step is stamped |
| the rest of `endTurn` | 200 ms | the unspent hand slides to the discard pile together, Pocket cards slide to the left end |
| `enemyTurn` | at most 3,000 ms in all | section 4.5 |
| `enemyAct` | 450 to 600 ms for an attack, 300 ms otherwise | wind-up 100, lunge 120, hit 80 plus hit-stop, return 150 |
| `sceneAct` | 400 ms | the plaque pulses, then its effect |
| `deaths` | 400 ms | |
| `caseStep` | 500 ms | the stamp |
| `encounterEnd` | 1,200 ms on victory, 1,600 ms on loss | |
| `day` | 600 ms | the calendar page tears |
| `reward`, `fence`, `study` | 300 to 600 ms | |

### 4.4 Every event

| Event | What moves | Time | Sound |
|---|---|---|---|
| `cardMoved` unseen or window to hand | a draw: the card flies from the pile, face down until it clears it when it came from `unseen`, face up from the window, and lands at `index` | 160 flight, 90 apart | `card.draw`, a short swish that rises in pitch with `index` |
| `cardMoved` hand to resolving | the card lifts to the play point over Augie | 140 | `card.play`, a dry snap |
| `cardMoved` resolving to discard | the card shrinks into the discard pile | 180 | `card.discard`, a soft swish |
| `cardMoved` resolving or hand to exhausted | the card burns: an ink edge eats it from the bottom up | 300 | `card.exhaust`, a match flare and a crumple |
| `cardMoved` resolving to habits | the card shrinks into the in-play rail and pins | 250 | `card.pin` |
| `cardMoved` hand to discard | inside a `spend` block, a spent card flies from the clip to the discard pile once its glyphs leave it. Otherwise, at the end of a turn, the unspent cards slide off together | 200 | `card.gather` |
| `cardMoved` hand to window or unseen | a topdeck: the card flies to the front of the window list | 200 | `card.tap` |
| `cardMoved` unseen to revealed | a scry reveal: the card flips up into the scry tray | 220 | `card.flick` |
| `cardMoved` revealed to window or discard | the card slides into its gap, or into the bin | 160 | `card.tap` |
| `cardMoved` deck to any pile | a created card. Junk is slapped onto its pile from the enemy whose act made it. A temporary card wipes in where it lands | 300 | `card.slap` for Junk, `card.draw` otherwise |
| `cardMoved` to gone | a temporary card wipes out | 150 | none |
| `cardMoved` exhausted or habits to deck | none, because the encounter is ending | 0 | none |
| `cardMoved` any other pair of zones | the card flies from its zone to the new one, face down if either end is `unseen` | 200 | `card.discard` |
| `shuffled` | face-down backs riffle from the discard pile into the draw pile. At the encounter's start the deck squares into a stack | 400, or 300 at the start | `card.shuffle`, 20 to 40 swish grains |
| `paired` | a PAIRED tab snaps onto each card and a short ink tie joins them | 160 | `card.pair`, a two-tone click |
| `handFull` | the hand bumps and "HAND FULL" shows at the draw pile | 400 | `ui.thud` |
| `cardGained` | outside an encounter, the card flies to the DECK button | 350 | `card.slide` |
| `cardRemoved` | the card tears in two and drops | 400 | `card.rip` |
| `cardUpgraded` | a "+" stamp hits the card and the changed words retype | 450 | `ui.stamp` and a typewriter bell |
| `hit` | the target flashes paper, shakes 4 px, is knocked back 20 px and eases back. Hit-stop runs 40 ms plus 6 ms per point, at most 100 ms. The amount pops over the target. `absorbed` pops a separate Block number that cracks | 220 plus hit-stop | `hit.attack` (thump and crack) when `attack`, `hit.other` (dull) otherwise, louder with the amount. `hit.blocked` (a wood knock) for the absorbed part |
| `hp` cause damage | the HP number ticks down and the bar shortens | 200, in parallel with the hit | none of its own |
| `hp` cause bleeding | a drip mark and "-N" over the unit | 250 | `status.bleed`, a drip |
| `hp` cause stalling | a clock face and "-N" over Augie | 300 | `clock.tick` |
| `hp` cause heal | "+N" rises and the bar fills | 300 | `heal`, a warm two-note chord |
| `block` | a gain slams the Block badge in. A loss to a hit cracks it. The loss at turn start empties it in silence | 180 | `block.gain`, a wood block, on gains only |
| `status` | a gain stamps the chip in. A drop at a turn's end shrinks it in silence | 180 | one per status on gains: `status.grit` (knuckle crack), `status.exposed` (cloth rip), `status.shaken` (tremolo), `status.bleed` (drip) |
| `energy` | the match disc relights on a gain and dims on a spend | 150 | `energy.gain`, a match strike, on gains outside `turnStart` |
| `drunk` | a glass fills or empties. Crossing above the free amount cracks the slot it locks | 250 | `drink.pour` on gains, plus `glass.crack` and a music detune when a slot locks |
| `spendLimit` | a slot slides out of the clip, or a padlock closes one | 300 | `ui.drawer` or `ui.lock` |
| `arrived` | the enemy walks in from the stage's right edge into the new right-end slot. The others slide left to make room | 350 | `step.foot`, or `step.scurry` for a rat |
| `defeated` how killed | the enemy holds its hit pose, knocks out to solid ink, and wipes away. Its plate folds | 400 | `body.fall` |
| `defeated` how fled | the enemy turns and leaves to the right | 350 | `step.away` |
| `triggered` | the source flashes with a spot ring: a relic icon on the shelf, a Habit card on the rail, or an enemy plate. The log adds the relic's or Habit's name | 250 | `relic.tick` for a relic, `card.pin` for a Habit, none for an enemy |
| `intent` | the bubble flips to its new face. At the end of an enemy turn every bubble flips at once | 150 | one `paper.flick` per group |
| `spent` | the staged cards lift from the clip and their glyphs detach | 200 | none of its own |
| `hunch` | a "HUNCH" stamp in the clip, and 1 or 2 wild glyphs appear | 400 | `case.hunch`, a rising four-note figure |
| `floor` | a "FLOOR" stamp in the clip, and 1 wild glyph appears | 350 | `case.floor`, a low two-note figure |
| `placed` | glyphs fly from the clip to the step's pips, each pip filling as it lands | 120 per glyph, 60 apart | one note of that symbol's motif per glyph: boot, lens, lips, key and book each have a pitched five-note motif, and a wild plays the step's |
| `symbolsLost` | the leftover glyphs drop off the band's right end and crumble | 300 | `case.lost`, a low falling blip |
| `survived` | a clock tick fills on the Survive step | 200 | `clock.tick` |
| `stepFilled` | a rubber stamp hits "DONE", the card turns to paper, and the lamp swings to the next step. The optional step takes a smaller stamp | 500 | `case.stamp`, a thump and a short chord |
| `rewritten` | the step card tears off the rail and a new card types itself in place | 600 | `case.typewriter`, a burst |
| `meter` | the rival's boxes fill one at a time | 200 per box | `pen.scratch` per box |
| `meterFull` | a banner with the rival's result drops over the case band | 800 | `case.sting.low`, and the music ducks |
| `encounterStarted` | the case band deals its steps | inside `encounterStart` | `case.open`, a door and a short sting |
| `turnStarted` | the turn fuse advances its lit box | 300 | `clock.tick` |
| `heat` | the fuse lights "HEAT" and enemies gain Grit, through their own `status` events | 500 | `heat.whistle`, rising |
| `encounterEnded` victory | "CASE CLOSED" stamps across the case band | 1,200 | `case.closed`, the case sting, and the music ducks 9 dB |
| `encounterEnded` loss | Augie holds the hurt pose and an ink wipe closes the stage | 1,600 | `run.lost`, a low chord, music out |
| `gold` | the gold number counts | 300 | `coins` |
| `flag` | a casebook line types itself under the case band: "Noted: Augie pocketed the cufflink in the Ashworth study." from the flag's `meaning` | 900, not blocking | `pencil.scratch` |
| `relic` | the relic icon flies to the shelf | 600 | `relic.set` |
| `day` | the calendar's page tears off | 600 | `paper.tear` |
| `leadArrived` | the lead card slides onto the board and pins, 120 ms apart | 400 | `card.pin` |
| `leadGone` followed | the card lifts away | 300 | none |
| `leadGone` vanish | the card burns | 400 | `card.exhaust` |
| `leadGone` sour | the card crumples and pins back with a SOURED stamp | 500 | `paper.crumple` |
| `leadGone` consequence | the card burns and a casebook line types itself | 600 | `card.exhaust`, `pencil.scratch` |
| `leadGone` closedRoute | a pen line strikes the card through, then it lifts away | 400 | `pen.scratch` |
| `leadGone` pushedOut | the card slides off the board's edge | 350 | `card.slide` |
| `runEnded` | won: the ending panel. Lost: the cut to Room 9 | 2,000 | `run.won` or the Room 9 room tone |

The cue table is typed as `{ [K in GameEventKind]: Cue<Extract<GameEvent, { e: K }>> }`. A new event kind in `events.ts` then fails to compile until it has a cue, and the empty sound is written `silent`, never left out.

### 4.5 How fast an enemy turn may be, and how to skip it

**The budget.** An enemy turn, from the start of its `enemyTurn` block to its last `intent` flip, takes at most 3.0 seconds at normal speed, whatever the enemy count. Three enemies fit in 2.4 seconds without help.

**The rule when it does not fit.** Acts start in order, left to right, as rule 51 says. When the acts' natural times add up to more than the budget, each act starts before the one before it ends. The gap between starts shrinks evenly, down to a floor of 150 ms. Hits on Augie still land one after another, so the HP number counts down in readable steps. The final intent flip always happens at once for every enemy.

**Skipping.** A click, a tap or Space during a replay plays the rest at 4 times speed. A second press, or Esc, jumps to the end. The client folds the remaining events at once and plays only the final intent flips. Holding Shift plays at 4 times while held. The **Instant enemy turns** setting skips every enemy turn this way.

**What a skip never loses.** The LOG keeps every narration line of the last step, and the live region reads them. The presented numbers end exactly where the state is. A skip changes timing only.

### 4.6 Music and ambience

The audio research's shortlist (`../../research/audio.md` section 2) supplies the tracks.

| Where | Track |
|---|---|
| Title | Once In a While |
| Board | Stay Around |
| The Fence | Drunken Saloon |
| Act 1 encounters | Moil |
| Act 1 elites and the boss | Spy Loop |
| Act 2 | Passenger |
| Act 3 | Ambient Horror Track 01, with When the Shadows Gather for elites and bosses |
| Room 9 | room tone only |

Music runs on the music bus at -18 LUFS. Case stamps and boss intents duck it 6 to 9 dB with a 30 ms attack and a 300 ms release. Drunk 3 detunes the music bus by 15 cents and Drunk 4 by 30. Rain and bar ambience come from the CC0 Freesound beds on the ambience bus. The audio context starts on the first click on the title screen, which the browser's autoplay policy requires.

## 5. The other screens

### 5.1 The lead board and the calendar

```
+----------------------------------------------------------------------------------------+
|ACT 1  THE PRUITT GIRL   HP 62/70   GOLD 114   relics [o][o]   DECK 13  CASEBOOK 1  LOG |
+----------------------------------------------------------------------------------------+
| 1     2     3     4      5    6    7    8    9    10   11    12      OFF DUTY          |
|[cold][fire][STDY][TODAY][ 2 ][   ][ 1 ][   ][   ][   ][mid ][BOSS]     [x][x][ ][ ]    |
|[open][bell][    ][     ][pin][   ][pin][   ][   ][   ][ due][    ]     2 left          |
+---------------------+---------------------+---------------------+----------------------+
|CHALK ON THE WATER   |DOWN IN THE WINE     |BIG SAL'S BACK       |HER EMPLOYER'S LETTER |
|TOWER          (lens)|CELLAR         (lips)|OFFICE   (key) [ring]|             FOLLOW-UP|
|                     |                     |RED PENCIL           |                      |
|Old Tuesday says     |The Ashworths' maid, |Sal's collector came |Bridget owes Fritz    |
|somebody's been      |Bridget, went down   |by the laundry ...   |Haller eleven ...     |
|chalking marks on    |for a bottle of the  |                     |                      |
|the water tower ...  |'09 an hour ago ...  |                     |                      |
|                     |                     |                     |ROUTE The Anchor boot |
|OPEN TO DAY 5        |OPEN TO DAY 7        |OPEN TO DAY 6        |ROUTE The study  key  |
|3 days left          |5 days left          |4 days left          |OPEN TO DAY 6         |
|PAYS 15 gold, a card |PAYS 15 gold, a card |PAYS 30 gold, relic, |PAYS 15 gold, a card  |
|IF COLD vanishes     |IF COLD vanishes     |a card. IF COLD sours|IF COLD sets a flag   |
|      [ FOLLOW ]     |      [ FOLLOW ]     |      [ FOLLOW ]     |[ANCHOR]  [ STUDY ]   |
+---------------------+---------------------+---------------------+----------------------+
| YOUR DECK  boot 4  lens 3  lips 2  key 3  book 1  wild 0                               |
+-----------------------------+-----------------------------+----------------------------+
| REST                        | STUDY                       | THE FENCE                  |
| Doc's morgue. Heal 8,       | Upgrade 2 cards.            | Rosa's counter. Buy cards, |
| to 70 of 70.                | Uses the day and 1 off duty | relics, a removal.         |
| Uses the day and 1 off duty |                             | Uses the day and 1 off duty|
+-----------------------------+-----------------------------+----------------------------+
```

The text in the lead cards is cut short here. The real cards show the whole text.

**The calendar** runs across the top: 12 day cells.

- A past day shows what was done, from the journal: the case's short name, or REST, STUDY or FENCE.
- Today is lit with the spot colour.
- Each open lead gets a letter printed on its card. The same letter sits in the cell of its last day, so a crowded day reads at a glance.
- Day 12 reads "BOSS". The midpoint lead's last day reads "DUE", because rule 120 makes it compulsory then.
- The off-duty tokens sit at the right: one per `offDutyLeft`, with "2 off-duty days left in this act".

**The lead cards** sit in one row of up to 4, and wrap to a second row for follow-ups, which do not count toward the 4 (rule 117). Each card is 336 by 400 at 1440 wide.

- The title in display type, and the hint symbol in a spot disc at the top right **(owner: the text hints)**.
- The portrait inset of the lead's character, when the catalog has one.
- The text in Courier Prime at 14 px, about 35 characters a line, so the longest text runs 11 lines.
- The fields in a fixed order with labels: OPEN TO DAY, days left, PAYS, IF COLD. Every card uses the same order, so a player compares down a column.
- The red pencil ring and its words, and the SOURED stamp, as section 1.3 says **(owner: the map shows whether an encounter is elite)**.
- **FOLLOW**, or one button per route on a split lead.

**The deck strip** under the leads counts the deck's printed symbols, with wilds apart. A player matches a lead's hint against it **(owner: even a themed deck needs symbol balance)**.

**The off-duty row** has three tiles. Each tile says what it costs in the same words: "Uses the day and 1 off duty".

- **REST** shows the heal it would give, `floor(30% of maxHp)` capped by missing HP. At 62 of 70 it reads "Heal 8, to 70 of 70". At full HP the tile reads "You are at full HP", and it stays enabled, because resting at full HP is legal.
- **STUDY** reads "Upgrade 2 cards".
- **THE FENCE** shows the gold on hand.

The Rest heal figure is the one place the client computes a number. Rule 110 is one line, and the `day` block that follows confirms it. If the core later exposes it, the client reads it instead (request R7).

**Walk the beat** replaces the lead row when it is the only legal action, with the rule's words: "No lead is open and no off-duty day is left, so you walk the beat."

The board is React over a still district plate.

### 5.2 Following a lead

Following a lead plays a 600 ms beat. The card lifts toward the camera, the calendar tears today's page, and the encounter cuts in. There is no loading screen. The core is local, and the art is preloaded per act.

### 5.3 Rewards

The reward screen shows the case-closed summary, then the choice.

- **The summary**, from the `encounterEnd` and `reward` blocks: the case name, "CLOSED ON TURN 3", "HEALED 2, TO 70" with the amount that actually landed, "+15 GOLD", and any relic gained, shown as a tile with its text.
- **The card choice:** three faces at reading size, 1.4 times the hand size, and **SKIP**. Hovering a card adds its symbols to the deck strip as ghosts, so the change to symbol balance shows before the pick.
- **The boss relic choice:** three relic tiles, each with its name and text. Boss relics change rules, so the text sets at 16 px.

After a pick, the `day` block plays, the follow-up leads arrive, and the board returns.

### 5.4 The Fence

Rosa's counter. Her bust stands at the left. Six cards sit in a row of six at 1440 wide, and in two rows of three at 1024. Three relic tiles and the removal tile sit below them.

- Each card has its price tag. The half-price card's tag shows the price struck through and the new price, read from content's price for its rarity. That comparison is arithmetic on observed data.
- An item the player cannot afford keeps its face and its knocked-out price tag, with "NEED 25 MORE". A sold item is stamped SOLD.
- **REMOVE A CARD** opens the deck view as a picker. A pick sends `removeCard`.
- **LEAVE THE FENCE** ends the day, so it says so: "Leave. This ends the day."

### 5.5 Study

The study shows every upgradeable card as a pair: the current face and the upgraded face, side by side, with the changed words underlined in spot ink. "2 UPGRADES LEFT" sits at the top. A pick stamps a "+" on the card. **DONE STUDYING** sends `finishStudy`, and it reads "Done. 1 upgrade unused." when one is left.

### 5.6 Rest

Rest has no view. Picking **REST** plays Doc's morgue for 1.2 seconds: Doc's bust, a hanging bulb, the heal number rising in the run bar. A click skips it. Then the day turns.

### 5.7 The end of a run

**Lost.** The encounter ends on Augie's hurt pose and an ink wipe. Then Room 9: one panel with no spot colour, green walls drawn as paper on ink, and Strand's line for this death from the story's Room 9 scenes, picked by the profile. A click moves on to the summary.

**The summary**, from the journal:

- the act and day reached, and the case and turn that ended the run
- each case closed, with its turns and the HP it cost
- the deck and the relics, as they stood
- the seed, with a copy button

The button **AGAIN, FROM THE FOUR DOLLARS** starts a new run. Strand's own words name it.

**Won.** The ending panel, then the same summary, and **NEW RUN**.

### 5.8 Title

- The Act 1 alley plate, still, with rain drawn in code.
- "HYPERDRAFT YARD" in small capitals over the game's title. The working title is "Harrow, 1931" until the owner names the game. The title is a theme token, so changing it is one line.
- **CONTINUE**, when a save exists, with the act, day and HP of that save.
- **NEW RUN**, then **REGULAR** or **HARD**.
- **THE WINE CELLAR, GUIDED**, with "5 minutes. The rules beside you." This button sits first on the very first launch (section 7).
- **WIKI**, which opens the hosted wiki in a new tab.
- **SETTINGS**: volume per bus, animation speed, Instant enemy turns, reduced motion, margin notes on or off, reset margin notes.
- **CREDITS**: the CC0 music and sound sources with their licence evidence, from the audio manifest.

The first click on the title screen starts the audio context.

## 6. Tokens for skin A

Skin A is ink and one lamp (`../style/packet-A.md`). Every colour, face, texture and motion the client draws comes from a token. Components never hold a literal colour. A lint fails any hex, `rgb()` or `hsl()` literal outside `src/theme/` (section 10). Another style pick then changes token values, the glyph set and the catalog, and nothing else.

One source, `src/theme/skin-a.ts`, exports the tokens. A build step writes them as CSS custom properties for React, and Pixi imports the same object. The root element carries `data-act="1"`, `"2"` or `"3"`, which switches the spot.

### 6.1 Colour

| Token | Act 1 | Act 2 | Act 3 | Use |
|---|---|---|---|---|
| `--ink` | `#0F0D0C` | same | same | panels, outlines, shadows, text on paper |
| `--paper` | `#EFE4CB` | same | same | cards, lit steps, text on ink |
| `--spot` | `#E8931C` | `#A3161A` | `#8FC43A` | the act's one colour: the lamp, today, selection, the red pencil ring |
| `--on-spot` | `--ink` | `--paper` | `--ink` | text and glyphs on a spot fill |
| `--spot-on-ink` | `--spot` | `--paper` | `--spot` | spot-coloured text or thin marks on ink |
| `--key` | `#0000FF` | same | same | never drawn. It is the matte key for sprites |

The contrast ratios behind `--on-spot` and `--spot-on-ink`, computed with the WCAG formula, are these.

| Pair | Ratio |
|---|---|
| paper on ink | 15.35 |
| ink on amber | 7.96 |
| paper on amber | 1.93, so amber fills take ink text |
| ink on red | 2.48, so Act 2 marks on ink are paper, as packet A says |
| paper on red | 6.19, so red fills take paper text |
| ink on green | 9.35 |
| paper on green | 1.64, so green fills take ink text |

Only one spot colour is ever on screen, the current act's. Room 9 uses no spot colour. The title uses Act 1's.

### 6.2 States, without grey

Skin A has no grey and no tint, so a state is a shape, never a shade.

| Token | Value |
|---|---|
| `--state-hover` | a 2 px `--spot` outline |
| `--state-focus` | a 3 px `--paper` outline offset 3 px, with a 1 px `--ink` gap, so it shows on paper and on ink |
| `--state-selected` | a `--spot` fill with `--on-spot` text |
| `--state-disabled` | knocked out: an `--ink` fill, a 1.5 px `--paper` outline and `--paper` text |
| `--state-ghost` | a dotted 1.5 px `--paper` outline, for previews |
| `--state-danger` | the element inverts, paper to ink and ink to paper, and its frame doubles to 5 px. "THIS KILLS YOU" uses it. No hue carries danger |

Healing and damage have no colour either. Damage numbers fall and heal numbers rise.

### 6.3 Type

| Token | Value | Use |
|---|---|---|
| `--font-display` | League Gothic, OFL | names, titles, numbers, stamps, buttons |
| `--font-body` | Source Serif 4, OFL | card text, relic text, intents, rules sentences |
| `--font-type` | Courier Prime, OFL | lead text, step names, the casebook, the log |
| `--fs-2xs` | 11 px | the shrink step for long card texts, and nothing else |
| `--fs-xs` | 12 px | chips, pile counts, card text at 1024 |
| `--fs-sm` | 13 px | card text at 1440 |
| `--fs-md` | 14 px | lead text, intents, panel text |
| `--fs-lg` | 18 px | card names, step names at 1440 |
| `--fs-xl` | 24 px | case title, End Turn |
| `--fs-num` | 40 px | energy, Incoming |
| `--fs-title` | 64 px | stamps, the title |
| `--lh-body` | 1.25 | |
| `--track-display` | 0.02 em | |

All three faces ship as self-hosted WOFF2 files, so the static site makes no external requests. A number that counts sits in a box of fixed width, so its neighbours do not shift while it changes.

### 6.4 Shape, line and texture

| Token | Value |
|---|---|
| `--stroke-hair` | 1.5 px |
| `--stroke` | 3 px |
| `--stroke-heavy` | 5 px |
| `--corner-cut` | 6 px, a chamfer drawn with `clip-path`. Skin A has no rounded corners |
| `--shadow-hard` | 4 px right, 5 px down, `--ink`, no blur |
| `--edge-rough` | 1.2 px of seeded jitter on frame edges, drawn as an SVG path, the cut-paper edge of the mock screens |
| `--texture-surface` | `none`. Packet A forbids paper texture. Skin B sets an image here |
| `--grain` | `none`. Skin B or C may set a film-grain filter |

### 6.5 Glyphs and icons

Glyph sets are code-drawn SVG path tables, one per skin.

| Token | Set |
|---|---|
| `glyphs.symbols` | boot, lens, lips, key, book, wild |
| `glyphs.status` | Grit (a taped fist), Exposed (an open coat), Shaken (tremor lines), Bleeding (a drop) |
| `glyphs.intent` | attack, damage, block, buff, debuff, summon, flee, junk, rewrite, advance, drink, card, hesitate, hidden |
| `glyphs.ui` | energy (a struck match), Block (a hat brim), Drunk (a glass), gold (a coin), HP (a pulse line), Heat (a fuse), the clip, the lamp |

### 6.6 Motion and layout

| Token | Value |
|---|---|
| `--t-cut` | 0 ms |
| `--t-fast` | 120 ms |
| `--t-base` | 200 ms |
| `--t-slow` | 350 ms |
| `--t-beat` | 600 ms |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `--ease-in` | `cubic-bezier(0.7, 0, 0.84, 0)` |
| `--ease-snap` | `cubic-bezier(0.2, 1.4, 0.4, 1)`, a small overshoot for snaps into slots |
| `motion.hitStop` | 40 ms plus 6 ms per point, at most 100 ms |
| `motion.shake` | 4 px |
| `motion.knockback` | 20 px, eased back over 300 ms |
| `motion.breath` | 1.2% vertical, 3.2 s period |
| `motion.enemyTurnCap` | 3,000 ms |
| `--gutter` | 16 px |
| `--card-w`, `--card-h` | 152 by 212 at 1440, 120 by 180 at 1024 |
| `--tap-min` | 44 px |

### 6.7 The asset catalog

One catalog, `src/assets/catalog.ts`, generated from content by `tools/art`, maps every content id to a file name. The client asks the catalog for an asset and never builds a path itself.

| Kind | File name | Fallback when the file is missing |
|---|---|---|
| Augie | `augie.<pose>.png`, 8 poses | packet A's `detective_idle`, `detective_punch` and `detective_examine` (section 4.2) |
| Enemy | `enemy.<id>.<pose>.png`: idle, attack, hit | Act 1 and Act 2 people: `hoodlum_idle` and `hoodlum_attack`, with their red recolour in Act 2. Act 3 people: `cultist_idle`. Act 3 summons: `summoned_idle`. Rats and anything else: a code-drawn silhouette by the enemy's `role` |
| Boss | `boss.<id>.<pose>.png`: idle, two attacks, hit, defeat | the enemy fallback |
| Bust | `bust.<character>.png` | a code-drawn hat-and-shoulders silhouette |
| Background | `bg.case.<caseId>.png`, then `bg.district.<district>.png`, then `bg.act.<act>.png` | `bg_alley` for Acts 1 and 2, with its red recolour in Act 2. `bg_lodge` for Act 3 |
| Card art | `card.<cardId>.png` | `card_haymaker` for Attacks, `card_rye` for Drink cards, with their act recolours. A code-drawn glyph plate of the card's first symbol otherwise |
| Relic | `relic.<relicId>.png` | a code-drawn emblem: the relic's initial in a cut-paper medallion |
| Panel | `panel.<id>.png`: Room 9, the ball, the ending | a typeset card with the panel's caption |

The code-drawn silhouettes follow packet A: flat ink with paper cut lines and one spot accent. A role sets the silhouette's height, width and hat. The plate under every enemy prints its name, so a stand-in never hides who is who. Real art drops in by file name, and the catalog's status comes from the files on disk, as the bible says.

## 7. What a first-time player is taught

The brand's player wants "a calm room and an interesting box", not a tutorial. The owner wants the game to work the first time with no playtest. So teaching is offered, never forced, and it is made of the executable examples that the wiki already runs. A lesson cannot drift from the rules, because the build already checks every example.

### 7.1 The guided wine cellar

On the very first launch, the title screen puts **THE WINE CELLAR, GUIDED** first, with "5 minutes. The rules beside you." A player can skip it and start a run.

The guided case is the owner's encounter, built with `buildExampleState(noir, wineCellarExample.setup)`, so the draws and the arrivals are the bible's stated ones (`../bible/01-mechanics.md` section 7). The real encounter screen runs it. Three things change.

- **The script suggests.** The example's next action pulses: the card to move and where to drop it. The player makes every move.
- **The checks caption.** After each action, the example's checks become captions, written by the same caption writer the wiki uses: "Calm her is filled. Your lens moves on to Find the bottle."
- **Leaving the script ends the suggestions.** If the player does something else, the pulse stops and one line says so: "You are off the notes now. The rats keep coming." The stated rolls still hold, and the encounter plays out.

The beats follow the example's own turns.

| Beat | What the player does | What the screen points at |
|---|---|---|
| 1 | reads the case band | the lit step, "1 of lips", and that steps fill left to right |
| 2 | drags Jab onto Sewer Rat 1 | playing a card on an enemy |
| 3 | drags Rough Up onto Sewer Rat 2 | the energy disc going to 0 |
| 4 | drags Shot of Rye and Snoop into the clip | spending: the ghost pips, lips on Calm her, lens moving on to Find the bottle |
| 5 | ends the turn | Incoming 2, the bite landing, the rat arriving from the right |
| 6 | plays Case File | the shuffle, and Sweet Talk and Shot of Rye becoming Paired |
| 7 | plays Shot of Rye | energy up, Drunk 1, and "Drunk up to 2 is free" |
| 8 | plays Jab, Duck and Sweet Talk | Block, and Shaken turning "Bite 2" into "Bite 1" |
| 9 | stages Gumshoe and Duck, ends the turn | two steps filling from one spend |
| 10 | stages Sweet Talk, ends the turn | **CLOSE THE CASE**: the case ends before the rats act |

The guided case grants nothing and does not count as a run. Its end screen offers **START A RUN**.

### 7.2 Margin notes

During real runs, the first time each idea matters, a margin note appears beside the element it is about. A note is one or two plain sentences, the rule number, and two links: **WATCH THE EXAMPLE** and the wiki page. It never blocks input and never pauses the game. At most one new note appears per turn. When two are due, the one about the current decision wins and the other waits.

**WATCH THE EXAMPLE** plays the matching wiki example in a small theatre over the stage: the real renderer, a sandboxed state built by `buildExampleState`, the example's actions applied one by one at reading pace, and captions from its checks. It runs 20 to 60 seconds, and Esc closes it.

| Idea | First shown when | Note | Example |
|---|---|---|---|
| Spending | the first turn of the first run, if the guided case was skipped | "A card you do not play can go in the clip. When you end the turn, its symbols go on the case." (rules 21, 22) | `hunch-and-floor` |
| The current step | the first spend preview that loses a symbol | "Only the lit step takes symbols. When it fills, the rest move on, and what no step can take is lost." (rules 31, 33, 28) | `hunch-and-floor` |
| Intent numbers | the first enemy with Grit, or the first Shaken applied | "An intent shows the hit as it will land if you end your turn now." (rule 47) | `grit-and-shaken` |
| Exposed and arrivals | the first Exposed, or the first arrival during an enemy turn | "Exposed adds half again, rounded down. An enemy that arrives during the enemy turn first acts in the next one." (rules 65, 54) | `exposed-rounds-down` |
| The Floor and Hunch | the first Floor, or the first staged set showing 3 kinds | "Two spends that place nothing still earn one wild. Four different symbols in one spend earn a wild too." (rules 29, 26) | `hunch-and-floor` |
| Bleeding and Exhaust | the first Bleeding, or the first Exhaust card in hand | "Bleeding costs HP as its owner's turn starts, past Block. An Exhausted card is gone until the encounter ends." (rules 77, 6) | `bleeding-and-exhaust` |
| Drinking | the first time a Drink would take Drunk past the free amount | "Drunk past 2 costs a spend for each point. It drops by 1 each turn." (rules 84, 82) | `drinking` |
| Scry and the window | the first scry | "Place each revealed card in your window or discard it. You draw from the front of the window." (rules 86, 88) | `scry-and-the-window` |
| Both and Pocket | the first Both or Pocket card in hand | "A Both card's symbols are spent too, outside your limit. A Pocket card you keep stays in your hand." (rules 7, 8) | `both-and-pocket` |
| Optional steps, rivals, Rewrites | the first case with an optional step or a rival | "The side step is optional. The rival's meter fills from its intents, and when it is full its result happens." (rules 41, 60, 61) | `optional-rival-rewrite` |
| Arrivals | the first arrival from the Scene | "The Scene keeps sending enemies until the case closes. Closing the case ends the encounter, whoever is still standing." (rules 39, 49) | `wine-cellar` |
| Heat and Stalling | the first Heat turn | "From the Heat turn, enemies gain Grit each turn. With no enemy on the board, you lose HP at the end of each enemy turn instead." (rules 51, 153) | none yet |
| Paired | the first "Paired:" card in hand | "A drawn card that shares a symbol with the card to its left makes both Paired." (rule 91) | `wine-cellar` |
| Leads | the first board | "Each day you follow one lead or take a day off duty. A lead goes cold after its last day. Its symbol hints at what its case asks for." (rules 106, 108, 112, 113) | none, because run-level examples do not exist yet |
| Off-duty days | the first board | "You have 4 off-duty days an act: Rest, Study or the Fence. Each uses a day." (rules 109, 110) | none yet |
| Rewards | the first reward | "Take one of these cards into your deck, or skip." (rule 96) | none |

The note texts are first drafts in the brand's voice: plain, exact, no praise. The guard for drift is structural. Each note names its rules, and a check fails when a named rule's sentence changes in the bible (section 10). The run-level notes have no example, because `DESIGN.md` section 2.9 says no run-level example format exists yet. Request R8 asks for one.

### 7.3 What is not taught

Strategy. The wiki carries none, by the owner's ask, and neither do the notes. Settings can turn margin notes off and reset them.

## 8. Ten ways this UI fails a first-time player

Ordered by how likely each is, and how much it costs, in my judgment.

1. **The player never spends.** They play every card, the case stalls, and enemies keep arriving. The guards:
    - The clip is always on screen with empty labelled slots.
    - Every card's bottom band shows its symbols.
    - Every drag lights both drop zones.
    - The guided case teaches spending at beat 4.
    - The first encounter asks before ending a turn with nothing staged when a spend would place a symbol (section 3.7).

    The measure is the share of newcomer turns with no spend, in Tier 2 browser runs.
2. **The player thinks a staged card is gone, or already spent.** The guards:
    - The clip is joined to the hand rail and labelled "SPEND AT END OF TURN".
    - Ghost pips are dotted until the turn ends.
    - The End Turn line names what the spend will do.
    - The spend animation plays only at the end of the turn.
3. **The player expects symbols to go on any step.** The guards:
    - Only the current step is lit.
    - The preview draws exactly where each symbol lands and draws the lost ones falling off with "LOST".
    - The "current step" note fires on the first lost symbol.
4. **The player misses Incoming and dies.** The guards:
    - Incoming sits beside HP in display size.
    - The HP bar marks the coming loss.
    - Every intent sits on its enemy with the observation's exact number.
    - The End Turn button asks twice when the turn would kill.
5. **The player chases kills in a case that does not need them.** Enemies keep coming, so this never ends. The guards:
    - The case band says what ends the encounter.
    - The Scene plaque says each turn who arrives.
    - A two-way step shows the Defeat way as one way of two.
    - The arrivals note fires at the first arrival from the Scene.
6. **The player drinks away their spends without seeing it.** The guards:
    - The glasses sit beside the slots.
    - A Drink's drag cracks the slot it would lock.
    - A locked slot says "DRUNK 3: 1 FEWER".
    - The drinking note fires the first time it matters.
7. **The player misdrops on a tablet, or ends the turn by accident.** The guards:
    - Targets light with 24 px of slop.
    - Tap-select works everywhere.
    - Undo takes back plays that revealed nothing.
    - End Turn ignores drops and input for 250 ms after any drop.
8. **The enemy turn is too slow to sit through, or too fast to follow.** The guards:
    - The 3-second cap with overlapping acts.
    - Skip on any press.
    - Every narration line kept in the log.
    - Numbers that end exactly where the state is.
9. **The lead board overwhelms.** Long texts, deadlines, cold outcomes and off-duty days all compete, and days slip away. The guards:
    - Every lead card uses the same field order.
    - Deadlines show as days left and as letters on the calendar.
    - The deck strip sits under the hint symbols.
    - Each off-duty tile states its cost and, for Rest, its heal.
10. **Too many numbers on the first screen.** The guards:
    - Anything at zero or absent is not drawn (statuses, Block, Both, the optional card, the rival strip, the Hunch and Floor lines, the next-turn list).
    - The gauges a player needs every turn (HP, Incoming, energy, the slots, the glasses) keep fixed places, so the eye learns them once.

## 9. Requests to the core

Each request keeps a rule in the core that the client would otherwise compute. None changes a rule. The client works without them, with the fallback named.

| # | Request | Why | Fallback until then |
|---|---|---|---|
| R1 | `StepView.survive: number \| null`, the N of "Survive N enemy turns" | to draw the Survive step's clock ticks | ticks drawn from `survived` alone, with the step's text |
| R2 | `EncounterView.drunkFree`, the Drunk a turn may reach before spends are lost (2, or 3 with Iron Liver), and `drunkPenalty`, the spends lost now | to draw the slash between the glasses and the locked slots | the slash after glass 2, and no locked slots |
| R3 | `EncounterView.hunchAt: number \| null`, the kinds a Hunch needs (V29), null when Hunch is off | to print "3 of 4 kinds" | the kinds alone, and the badge from the preview |
| R4 | `CardFaceView.spent: string \| null`, the Spent: clause apart from `text` | to print it in the spend band | the clause stays in the rules text |
| R5 | `IntentView.kinds`, the kinds of operation the action holds | to pick intent icons | the attack icon when `attack` is set, the generic icon otherwise |
| R6 | `HandCardView.unplayable: "energy" \| "noTarget" \| "drunk" \| null` | to say why a card will not play | "Cannot play this now" |
| R7 | the heal Rest would give, on `BoardView` | to print it without a formula in the client | the client computes `floor(30% of maxHp)` capped by missing HP |
| R8 | a run-level example format (board, reward, Fence, Study) | to give the board notes an example to play | notes without an example |
| R9 | `EnemyView.actsNext: boolean`, false when the enemy dies before it acts (Bleeding) | to strike through an intent Incoming already leaves out | none. The intent shows plainly |

`observe.ts` is in `core`. The client run asks whoever owns it, and adds nothing to `core` itself.

## 10. Checks that keep this design true

The client run builds these as tests, so a later change cannot quietly break the design.

- **Every legal action has a control.** For sampled states of every view, every `LegalAction.key` appears on exactly one enabled element's `data-action-key`. Section 3.11 needs this anyway.
- **Every event kind has a cue.** The cue table's mapped type fails to compile on a new event kind.
- **The drawing ends where the state is.** After every replay in a recorded run, the presented `View` equals `projectView(state)`.
- **Previews show nothing hidden.** Across sampled states, no preview contains a `cardMoved` out of `unseen`, a `shuffled` or an `intent`, and a preview's case events equal the real step's case events.
- **Draw order never reaches the screen.** The draw pile panel lists unseen cards sorted by name, and a test compares its order against a shuffled state.
- **An enemy turn fits its budget.** For every enemy turn in 50 recorded runs, the timeline's length at normal speed is at most 3,000 ms.
- **No literal colours outside the theme.** A lint fails any hex, `rgb()` or `hsl()` literal in `src/` outside `src/theme/`.
- **Contrast holds.** A test computes every text-on-fill pair the tokens allow and fails below 4.5 for body text and 3.0 for display text.
- **The layout holds at three sizes.** Rectangle snapshots at 1440 by 900, 1280 by 800 and 1024 by 768, with 1, 3 and 6 enemies, 3 and 5 steps, and 5 and 10 cards. No region of section 2 overlaps another, and no text is below 11 px.
- **Notes match the rules.** Each margin note names its rule numbers. A test fails when the bible's sentence for a named rule changes after the note was last reviewed.
- **Undo never crosses a reveal.** A property test applies random legal actions with undo, and checks that no undone step held a reveal.

## 11. Forks to settle with a prototype

Two parts of this design are new interactions with no precedent in this repository. Each gets two throwaway prototypes before the client commits.

| Fork | Option A (this design) | Option B | Measure | Decide by |
|---|---|---|---|---|
| Where staged spends live | the spend clip at the bottom right, beside End Turn | slots at the left end of the case band, beside step 1 | Tier 2 browser players and two human runs: misdrops, turns that end with nothing staged when a spend would have placed, and time per turn | fewer zero-spend turns wins. A tie goes to A, which keeps the commit beside the button that commits it |
| How the case band reads | a horizontal row of step cards across the top | a vertical checklist in a folder on the right | the same players: how often a symbol is spent on a step that cannot take it, and wrong answers to "which step is current" at a random pause | B must win clearly to beat A, because the rules and the wiki say "left to right" (rule 30) |

The rest of the design follows from the data and needs no prototype to choose.
