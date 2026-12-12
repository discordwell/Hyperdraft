# Counts a reference fight keeps on screen, how a new player learns each, and beast v0.5's beside them

This file reads, for rows LN171 to LN175 and the maintainer's LN188 (3)(d), how many counts a reference fight keeps on
the screen at once, whose each is, what raises it, and how a new player learns it; then every count the fight screen of
beast v0.5 keeps, from the tag `beast-v0.5`, with the owner's word on each. It was read on 2026-12-12. It adopts the
screens and words at rest of `docs/yard/research/reference-parity.md` section 5, the SCP games' screens of `genre.md`
section 5, and what the player reads at a glance in `docs/yard/beast/mechanic/synthesis.md` section 2.8, and repeats
none of them [read: docs/yard/research/reference-parity.md §5; read: docs/yard/beast/mechanic/synthesis.md §2.8].
No picture was fetched this round (the architect's rule 8), so each reference fight is put together from its game's
pages and, for Slay the Spire, from its decompiled render code [judged].

## 1. Findings

- **v0.5 keeps more counts at once than any reference read.** A starter fight of v0.5 keeps 17 kinds of count on the
  screen, and a grown deck with every route, a dare and a burst keeps 24. Each Slay the Spire fight read keeps 13,
  Balatro's round 9, Monster Train's battle 8, and Wildfrost's fight and Into the Breach's mission 7 each [counted: kinds
  of count by the rule of section 2, over the fights of sections 3, 4 and 7; the table in section 8].
- **Slay the Spire scripts three counts and tooltips the rest; v0.5 scripts none.** Slay the Spire's first fight opens a
  tutorial of three pages: Energy, Block (and that it wears off), and the enemy's Intent [read R1]. Every other count is
  taught by a keyword box on a card or a hover on the body [read R1, R2, R5]. In v0.5 every count is taught by a hover,
  and no fight runs a script [read: beast-v0.5 yard/games/beast/client/pen.tsx; read: beast-v0.5
  yard/games/beast/client/fight.tsx].
- **The reference draws each core mechanic's count where it pays.** Slay the Spire draws Poison as a number under the
  foe and again as a green length inside the foe's health bar, the health the next tick takes [read R3]. Its exhaust
  pile gets a count only once a card is exhausted [read R4]. A relic that pays for Attacks, as Kunai does for Shivs,
  keeps its counter on the relic [read R7]. v0.5 draws the days, the pot and Hype on the pen's plate by the play disc,
  away from the things they act on [read: beast-v0.5 yard/games/beast/client/pen.tsx].
- **Two reference counts on one thing answer two questions; the pot and the bars answer one.** Block lasts a turn and
  health the run; Strength adds to every hit and Vigor to the next; Wildfrost's Block stops one hit of any size and its
  Shell stops damage point for point [read R12, R15, R21, R20; read: docs/yard/research/reference-parity.md §5]. The pot lowers the push the bars must meet at the press,
  which is the bars' question, and it brings in a thing short of its nerve, which is Fright's job [read: beast-v0.5
  yard/games/beast/client/fight.tsx; read: docs/yard/beast/mechanic/synthesis.md §2.4; inferred: from section 6].
- **No reference count read pays nothing until one far number.** Poison takes health every turn, Strength adds to
  every hit, Kunai pays every third Attack, a Wildfrost counter fires each time it reaches zero and starts again, and
  Green Joker grows with every hand [read R6, R7, R18, R34]. v0.5's days pay only at a hundred, rise only while a held thing rattles bars
  off (or a day card is played with someone behind the door), and their chalk drawing stops changing at ten marks
  [read: beast-v0.5 yard/games/beast/client/pen.tsx; read: docs/yard/beast/mechanic/synthesis.md §4.1; inferred: from
  sections 6 and 7].
- **Hype has the shape of Slay the Spire's Strength.** It has one way up (a card that says "gain Hype"), no way down
  in a fight, and named cards that turn it into numbers the screen already shows, Fright and bars [read: beast-v0.5
  yard/games/beast/client/pen.tsx; read: beast-v0.5 yard/games/beast/mechanics/pen/cards.ts; read R6]. That is the
  count the owner understood (LN175) [inferred: from the comparison in section 7].
- **The makers' reasons favour showing the outcome over describing it.** Mega Crit showed exact attack numbers once
  their testers proved hiding them tested only memory, and the numbers let players stop blocking "in case" [read R16].
  Subset Games cut weapons it could not show clearly, and showed weapons by animation instead of sentences [read R42].
  Wildfrost's makers kept everything around the cards simple and their words consistent [read R26]. Balatro's maker
  capped a Joker's text at four lines and twenty words, and added tooltips once players could not see what he knew
  [read R37].

## 2. How this file counts

- A **count** is a number the fight screen draws at rest that can change during the fight: a number, or a bar that
  stands for one. Counted by kind: Block on three foes is one kind. A flag with no number (Megaphone on, a tick that
  says a thing runs in) is not a count. Numbers printed on cards (a cost, a damage, a Loud number) are the cards' text,
  and the run bar's counts (gold, the deck's size, the floor) change little in a fight; both are listed apart in
  section 7 and not in the totals [judged].
- **Raised by the player** is "yes" when the player's own plays raise the count in the fight, wanted or not ("yes,
  unwanted" when it hurts him), "lowered" for a count he brings down (a foe's health), "spent" for a budget he uses
  up, and "no" when only the foes or the clock move it. Only "yes" is totalled in section 8 [judged].
- A choice the player makes at the press counts as his play: holding the door, shutting it, or ending the turn with
  the bars short of the push, as D4 counts Wildfrost's Redraw Bell, charged by his waiting. Cards that move by the
  ordinary flow (the draw and discard piles, v0.5's cards played this turn) are "no", as D4 reads Slay the Spire's
  piles [judged].
- **Core mechanic** names the core mechanic a count belongs to, or "no". v0.5's is the pen with its counts: Fright,
  the bars, the days, the pot and Hype, the five the share count reads, and what they make (panic, the push, cells,
  bursts, Shaken and Riled). A dare is its own module, not the pen [read:
  docs/yard/research/reference-mechanic-share.md §9.1; judged].
- A relic's counter in the top bar is counted when it moves within a fight, as Kunai's does [judged].
- **How a new player learns it** names what the game itself does: a first-fight script (a tutorial that plays before
  or during the first fight), a tooltip (words on a hover or on inspecting), a glossary (a list of terms), or nothing.
  A game's wiki is not the game's teaching [judged].

## 3. Slay the Spire: one fight of the Ironclad's and one of the Silent's

Each fight is put together from the wiki's page for the foe, the cards' and relics' texts, and the decompiled render
code; it is not a screenshot. The Ironclad starts with 80 health and the Silent with 70, both with 3 Energy and five
cards a turn [read R8]. A creature's health bar shows "current/max"; with Block the bar turns blue and a shield with
its number sits at its left; with Poison a green length at the bar's end shows what the next tick takes; powers stand
under the bar as icons with their amounts [read R3].

**The Ironclad against Gremlin Nob,** Act 1's elite, on turn 3: the Ironclad has played Bash and Feel No Pain and
exhausted one card; Nob has used Bellow (gain 2 Enrage) and Skull Bash (6 damage and 2 Vulnerable), and now shows Rush
for 14. The table holds every count on the screen at that moment [read R9; inferred: a turn chosen to show each count
at once].

| Game and character | The fight read | Count | Whose: player, foe, room | Raised by the player | Core mechanic | How a new player learns it: tutorial, tooltip, first-fight script, glossary, nothing | Cite |
|---|---|---|---|---|---|---|---|
| Slay the Spire, the Ironclad | Gremlin Nob, Act 1, turn 3 | Health, current of max (bar and top bar) | player | no | no | tooltip: "If you run out of HP, you die." | [read R1, R3, R8] |
| Slay the Spire, the Ironclad | Gremlin Nob, Act 1, turn 3 | Block (shield on the bar) | player | yes | no | first-fight script, page 2 of 3: Block "wears off at the start of your next turn"; keyword tooltip; a one-time Block tip | [read R1, R2, R5] |
| Slay the Spire, the Ironclad | Gremlin Nob, Act 1, turn 3 | Energy (the orb by the hand, n of 3) | player | spent | no | first-fight script, page 1 of 3; tooltip on the orb | [read R1, R8] |
| Slay the Spire, the Ironclad | Gremlin Nob, Act 1, turn 3 | Feel No Pain (a power, its amount) | player | yes | exhaust: turns each exhaust into Block | tooltip on the card and the power; a one-time tip: "Powers are passive abilities that remain for the duration of the combat." | [read R1, R2, R6] |
| Slay the Spire, the Ironclad | Gremlin Nob, Act 1, turn 3 | Vulnerable on the Ironclad (turns left) | player | no | no | keyword tooltip: "take 50% more damage from Attacks" | [read R5, R9] |
| Slay the Spire, the Ironclad | Gremlin Nob, Act 1, turn 3 | Draw pile | player | no | no | tooltip: "At the start of each turn, 5 cards are drawn from here." | [read R1] |
| Slay the Spire, the Ironclad | Gremlin Nob, Act 1, turn 3 | Discard pile | player | no | no | tooltip; a one-time tip: "If there are no cards to draw, your discard pile is shuffled into the draw pile." | [read R1, R2] |
| Slay the Spire, the Ironclad | Gremlin Nob, Act 1, turn 3 | Exhaust pile, drawn only once a card is exhausted | player | yes | exhaust | tooltip: "View cards Exhausted this combat"; keyword tooltip: "Removed until end of combat." | [read R1, R4, R5] |
| Slay the Spire, the Ironclad | Gremlin Nob, Act 1, turn 3 | Nob's health, current of max | foe | lowered by the player | no | nothing beyond the bar and its number | [read R3, R9; inferred: no tip in R1 names a foe's health] |
| Slay the Spire, the Ironclad | Gremlin Nob, Act 1, turn 3 | Nob's intent (a weapon icon and 14) | foe | no | no | first-fight script, page 3 of 3; a tip; hover | [read R1, R2, R11] |
| Slay the Spire, the Ironclad | Gremlin Nob, Act 1, turn 3 | Nob's Enrage (its amount) | foe | no | no | tooltip on the foe's power: "Whenever you play a Skill, gains 2 Strength." | [read R6, R9] |
| Slay the Spire, the Ironclad | Gremlin Nob, Act 1, turn 3 | Nob's Strength | foe | yes, unwanted: every Skill he plays | no | keyword tooltip: "Strength adds additional damage to attacks." | [read R5, R9] |
| Slay the Spire, the Ironclad | Gremlin Nob, Act 1, turn 3 | Nob's Vulnerable (turns left) | foe | yes | no | keyword tooltip | [read R5] |

**The Silent against a Jaw Worm,** Act 1, on turn 3: she has played Deadly Poison (5 Poison), Accuracy (Shivs deal 4
more) and Blade Dance (three Shivs into her hand), and holds Kunai (every third Attack in a turn gives 1 Dexterity);
the worm has used Bellow (3 Strength, 6 Block) and now shows Thrash, 7 damage and 5 Block [read R6, R7, R10, R14;
inferred: a turn chosen to show each count at once]. The Shivs are cards in her hand, not a number the screen keeps
[read R14].

| Game and character | The fight read | Count | Whose: player, foe, room | Raised by the player | Core mechanic | How a new player learns it: tutorial, tooltip, first-fight script, glossary, nothing | Cite |
|---|---|---|---|---|---|---|---|
| Slay the Spire, the Silent | Jaw Worm, Act 1, turn 3 | Health, current of max | player | no | no | tooltip | [read R1, R3, R8] |
| Slay the Spire, the Silent | Jaw Worm, Act 1, turn 3 | Block | player | yes | no | first-fight script; keyword tooltip | [read R1, R5] |
| Slay the Spire, the Silent | Jaw Worm, Act 1, turn 3 | Energy | player | spent | no | first-fight script | [read R1] |
| Slay the Spire, the Silent | Jaw Worm, Act 1, turn 3 | Accuracy (a power, its amount) | player | yes | Shivs: scales every Shiv | tooltip: "Shivs deal 4 additional damage." | [read R6, R14] |
| Slay the Spire, the Silent | Jaw Worm, Act 1, turn 3 | Kunai's counter (on the relic in the top bar) | player | yes: each Attack, each Shiv | Shivs: turns Attacks into Dexterity | tooltip on the relic | [read R7, R14] |
| Slay the Spire, the Silent | Jaw Worm, Act 1, turn 3 | Draw pile | player | no | no | tooltip | [read R1] |
| Slay the Spire, the Silent | Jaw Worm, Act 1, turn 3 | Discard pile | player | no | no | tooltip | [read R1] |
| Slay the Spire, the Silent | Jaw Worm, Act 1, turn 3 | Exhaust pile (each Shiv played goes there) | player | yes | Shivs | tooltip; keyword tooltip: Shivs are "0 cost Attack cards which Exhaust" | [read R4, R5] |
| Slay the Spire, the Silent | Jaw Worm, Act 1, turn 3 | The worm's health, with Poison's next tick drawn green at the bar's end | foe | lowered by the player | no (Poison's next tick is drawn into it) | nothing beyond the bar | [read R3, R10; inferred: no tip in R1 names the green length] |
| Slay the Spire, the Silent | Jaw Worm, Act 1, turn 3 | Poison (under the worm, its stacks) | foe | yes | Poison | keyword tooltip: "lose HP at the start of their turn. Each turn, Poison is reduced by 1." | [read R5, R13] |
| Slay the Spire, the Silent | Jaw Worm, Act 1, turn 3 | The worm's Block | foe | no | no (Poison goes through it) | keyword tooltip | [read R12, R13] |
| Slay the Spire, the Silent | Jaw Worm, Act 1, turn 3 | The worm's Strength | foe | no | no | keyword tooltip | [read R5, R10] |
| Slay the Spire, the Silent | Jaw Worm, Act 1, turn 3 | The worm's intent (7, and a shield) | foe | no | no | first-fight script; hover | [read R1, R11] |

- Slay the Spire keeps no clock at rest: the turn's number shows on the banner as each turn begins and then goes
  [read R1; read: the decompiled `PlayerTurnEffect`, in R1's copy].
- Each core mechanic adds one or two counts: exhaust adds the exhaust pile and the power that pays it; Shivs add a scaler
  and a relic's counter; Poison adds its stacks and draws itself into the health bar [counted: the "Core mechanic" cells
  of the two tables above].
- The Shiv itself is never a number: it is a card in the hand, so its count is the hand [read R14; inferred: from the
  two tables].

## 4. Three more games, and one for how a game teaches

Each fight below is put together from the game's wiki pages; delve's `deckbuilders.md` section 2 holds each game's
basics, and this section adds only what it lacks [read: docs/yard/delve/research/deckbuilders.md R3, R14, R16; judged].

**Wildfrost, a first-act fight of the Snowdwellers:** the leader and two companions on the player's rows, three
enemies on theirs, Snow on one enemy, Shell on a companion [inferred: a fight put together from R22, R23]. A card shows
its health top left, its attack top right and its counter at the foot [read R23].

| Game and character | The fight read | Count | Whose: player, foe, room | Raised by the player | Core mechanic | How a new player learns it: tutorial, tooltip, first-fight script, glossary, nothing | Cite |
|---|---|---|---|---|---|---|---|
| Wildfrost, the Snowdwellers | first act, one wave | Health (on each card) | player and foe | lowered on foes | no | not read | [read R23, R44] |
| Wildfrost, the Snowdwellers | first act, one wave | Attack (on each card) | player and foe | no in a fight | no | not read | [read R23] |
| Wildfrost, the Snowdwellers | first act, one wave | Counter: turns until the card acts, then it resets | player and foe | no (some cards count it down) | yes: the game's clock | tooltip: hovering the counter shows its maximum | [read R18, R23] |
| Wildfrost, the Snowdwellers | first act, one wave | Snow: the counter cannot count down; Snow falls by 1 each turn | foe (and player) | yes | yes: it stalls a foe | not read (the wiki lists it as a stat with an icon) | [read R19, R22] |
| Wildfrost, the Snowdwellers | first act, one wave | Shell: an extra layer of health | player | yes | no | not read (the wiki lists it as a stat with an icon) | [read R20, R22] |
| Wildfrost, the Snowdwellers | first act, one wave | The Wave Bell: turns until reinforcements arrive | room | no | no | tooltip on the bells | [read R23, R24] |
| Wildfrost, the Snowdwellers | first act, one wave | The Redraw Bell: charged after 4 turns unused, then a free redraw | room | yes, by waiting | no | tooltip on the bells | [read R23, R24] |

- A reviewer played a tutorial first and found the card combat "easy to pick up and understand, with frequent
  reminders to use features that you may be ignoring" [read R46]. Which counts the tutorial scripts was not read
  [judged].

**Monster Train, a first-ring battle:** units on the lower three floors, enemies entering at the bottom each turn,
the Pyre on the fourth floor [read R27; inferred: a battle put together from R27 to R31].

| Game and character | The fight read | Count | Whose: player, foe, room | Raised by the player | Core mechanic | How a new player learns it: tutorial, tooltip, first-fight script, glossary, nothing | Cite |
|---|---|---|---|---|---|---|---|
| Monster Train | ring 1 | Pyre health (the run's health; it does not refill between battles) | player | no | no | not read | [read R27, R28] |
| Monster Train | ring 1 | Pyre attack (it strikes every enemy in its room) | player | no | no | not read | [read R28] |
| Monster Train | ring 1 | Ember (refilled each turn, 3 at the start of a run) | player | spent | no | not read | [read R29] |
| Monster Train | ring 1 | Floor capacity (each floor holds so many units) | room | yes: cards raise it | yes: the floors | not read | [read R31; read: docs/yard/delve/research/deckbuilders.md R3] |
| Monster Train | ring 1 | Attack (each unit) | player and foe | yes: Rage and other cards | no | not read | [read R30] |
| Monster Train | ring 1 | Health (each unit) | player and foe | lowered on foes | no | not read | [read R27, R30] |
| Monster Train | ring 1 | Armor: damage taken before health, point for point | player and foe | yes | no | not read | [read R30] |
| Monster Train | ring 1 | Rage: +2 attack a stack, falling each turn | player | yes | no | not read | [read R30] |

- The wiki's status page names 59 effects, buffs, debuffs and triggered abilities a unit can carry [counted: the bold
  names in the tables of R30, read 2026-12-12].

**Balatro, one round:** a blind's score to reach, hands and discards to reach it with, the hand played scored as chips
times mult [read R32, R33, R35; read: docs/yard/delve/research/deckbuilders.md R13, R14].

| Game and character | The fight read | Count | Whose: player, foe, room | Raised by the player | Core mechanic | How a new player learns it: tutorial, tooltip, first-fight script, glossary, nothing | Cite |
|---|---|---|---|---|---|---|---|
| Balatro | a round of ante 1 | The blind's score to reach | room | no | no | first-fight script: a tutorial run in which Jimbo explains the interfaces; which counts it names, not read | [read R35, R45] |
| Balatro | a round of ante 1 | The round's score | player | yes | no | the tutorial run (not itemized) | [read R35] |
| Balatro | a round of ante 1 | Chips of the hand played | player | yes: the hand chosen, cards, Jokers | yes | the tutorial run (not itemized) | [read R32, R35] |
| Balatro | a round of ante 1 | Mult of the hand played, added to or multiplied | player | yes | yes | the tutorial run (not itemized) | [read R33, R35] |
| Balatro | a round of ante 1 | Hands left | player | spent | no | the tutorial run (not itemized) | [read R35; read: docs/yard/delve/research/deckbuilders.md R14] |
| Balatro | a round of ante 1 | Discards left | player | spent | no | the tutorial run (not itemized) | [read R35; read: docs/yard/delve/research/deckbuilders.md R14] |
| Balatro | a round of ante 1 | Money (lower left) | player | no in a round: it is paid at the round's end, a dollar for each hand left and interest | no | the tutorial run (not itemized) | [read R35, R36] |
| Balatro | a round of ante 1 | Ante | room | no in a round | no | the tutorial run (not itemized) | [read R35] |
| Balatro | a round of ante 1 | Round | room | no in a round | no | the tutorial run (not itemized) | [read R35] |

- A Joker that grows keeps its count in its own words, as Green Joker's "Currently +0 Mult", read on a hover, not at
  rest [read R34].
- The tutorial's run is one example run led by the mascot; which counts it names one by one was not read [read R35;
  judged].

**Into the Breach, one mission,** for how a game teaches what it shows: three mechs, Vek that move and then show the
attack they will make, a fixed number of turns, buildings that feed the Grid Power [read R43, R41].

| Game and character | The fight read | Count | Whose: player, foe, room | Raised by the player | Core mechanic | How a new player learns it: tutorial, tooltip, first-fight script, glossary, nothing | Cite |
|---|---|---|---|---|---|---|---|
| Into the Breach | a mission | Grid Power (5 at the start, 7 at most; the run ends at 0) | room | no in a mission | yes | not read | [read R39] |
| Into the Breach | a mission | Grid Defense (a building's chance to resist, 15% at the start) | room | no in a mission | no | not read | [read R39] |
| Into the Breach | a mission | Turns left to hold | room | no | no | not read | [read R43] |
| Into the Breach | a mission | A mech's health | player | no (a mech can idle to repair) | no | not read | [read R43] |
| Into the Breach | a mission | A Vek's health | foe | lowered | no | not read | [read R41, R43] |
| Into the Breach | a mission | A Vek's moves | foe | no | no | not read | [read R43] |
| Into the Breach | a mission | The attack a Vek shows, on the tile it will hit | foe | no | yes: every attack shown | damage indicators on the map; animated tooltips for each weapon | [read R42, R43] |

- Its status effects (Fire, Frozen, A.C.I.D., Smoke, Webbed, Armored, Shield) are marks on a unit, mostly with no
  number [read R40].

## 5. How a new player learns each count, and why the makers chose it

- **Slay the Spire scripts the three counts a first fight turns on.** The tutorial's three pages: play cards with
  Energy and end the turn; Block "reduces incoming attack damage but wears off at the start of your next turn"; watch
  the enemy's Intent and Block when it attacks [read R1]. A tracker keeps one-time tips by name (combat, Block, Power,
  Energy use, shuffle, potion, card reward, intent, relic), each shown until it is marked never to show again [read
  R2]. Every keyword on a card opens a box with its line ("Exhaust: Removed until end of combat.") [read R5]. Its PC tips say "Useful information can be
  revealed by hovering over most objects" [read R1].
- **Mega Crit's reason for the numbers.** The first version hid attack values behind weapon sizes, a range each, so
  players would not be "drowning in information"; it was "actually worse and required more thinking", and the range
  read as random damage [read R16]. Testers with hundreds of hours had memorised every number, so showing them took
  away "this artificial memory barrier and that's not a skill I was interested in testing anyway" (Giovannetti) [read
  R16]. With exact numbers players blocked only what was coming and spent more on powers [read R16]. They wanted
  everything "visible at a glance, which would make it both easy to play and streamable" [read R16]. Wikipedia sums up
  the same account: Giovannetti feared too many numbers would put players off, and testers found the numbers more
  engaging and free of memorising [read R17].
- **Into the Breach shows where words fail.** "As a game design principle, we would sacrifice cool ideas for the sake
  of clarity every time" (Justin Ma) [read R42]. The team cut weapons and firing patterns testers could not read, and
  showed each weapon by a short animation: "You could type out a hundred times, 'Damages a tile and pushes adjacent
  tiles,' but showing that little animation of them moving is a thousand times more effective" [read R42].
- **Wildfrost keeps the frame simple and the words consistent.** Its makers named "simplicity and consistency" as the
  two rules, refused a skip-turn button that "would just clutter the UI", and fixed what counts as a "hit" across every
  card [read R26]. They say easing players in is something they wish they had planned from the start [read R26]. A
  card's keywords stand in orange in its text and are spelled out in full when the card is inspected [read R25].
- **Balatro borrowed a theme for its teaching and capped its words.** Its maker put the poker theme on "mainly as an
  onboarding tool" [read R38]. He gave each Joker at most four lines and twenty words, and had "very few tooltips before
  because I knew what every Joker did", until players showed him what they could not see [read R37]. The first run is a
  tutorial run led by the mascot [read R35].
- **The SCP games keep few counts.** Containment Breach's play view keeps a blink bar and a stamina bar, and Lobotomy
  Corporation one gauge at the top left [read: genre R34, R51].
- **v0.5 teaches by hovers and a forecast.** Each count has a tooltip; a NAMES setting writes each glyph's name under
  it; the play disc's tooltip says what the press will do in sentences; no fight runs a script, and the game holds no
  glossary [read: beast-v0.5 yard/games/beast/client/pen.tsx; read: beast-v0.5 yard/games/beast/client/fight.tsx].
  synthesis 2.8 put the sentences behind a hover by design [read: docs/yard/beast/mechanic/synthesis.md §2.8].
- **The pattern.** The references script what the first fight turns on and show outcomes in the board's own marks
  (a number over a foe, a length on a bar, a tile lit); sentences explain a keyword once it is met [inferred: from R1,
  R3, R16, R42].

## 6. Two counts on one thing, and the decision each asks (LN174)

The rules in the third column are read from the sources in the last; the decision in the fourth is my reading of
those rules [inferred: from each row's sources].

| Thing | Two counts | What each answers | The decision each asks | Cite |
|---|---|---|---|---|
| A Slay the Spire body | Block and health | Block lasts until the next turn and stops attack damage only; health stays from fight to fight, on the top bar of every screen | Block: how much of this turn goes to the hit shown. Health: how much hit can be taken to spend the turn on something else (the wiki's Nob tip: leave Skills unplayed and take the damage) | [read R12, R9, R16; read: docs/yard/research/reference-parity.md §5] |
| A Slay the Spire foe | Poison and health | Poison takes health at the start of the foe's turn, falls by 1, goes through Block; the bar shows its next tick | Poison: damage later, read against how long the fight lasts (its total x(x+1)/2 is rarely all dealt). Health: what is left to take | [read R13, R3] |
| A Slay the Spire attacker | Strength and Vigor | Strength adds to every attack for the fight; Vigor adds to the next attack only | Strength: many hits (it "works fully for Shivs"). Vigor: one big hit | [read R5, R15, R14] |
| A Wildfrost card | Block, Shell and health | Block stops one hit of any size and falls by 1; Shell takes damage point for point and comes back only by more Shell; health can be restored | Block: which hit to spend it on ("well-spent tanking a dangerous hit or wasted on a measly one"). Shell: how much damage to soak. Health: what to heal | [read R21, R20, R44] |
| A Wildfrost card | Counter and Snow | The counter is the card's clock; Snow stops it and falls by 1 a turn | Snow: which foe's clock to stop and when ("target powerful enemies or enemies that will trigger soon") | [read R18, R19] |
| A Balatro hand | Chips and Mult | The score is chips times mult; mult is added or multiplied | Which factor to raise; a multiplier after the additions | [read R32, R33] |
| A Monster Train unit | Armor and health; Damage Shield | Armor takes damage point for point before health; a Damage Shield nullifies the next source of damage | Armor: how much to soak. Shield: none of its own; it takes the next hit, whatever its size | [read R30] |
| A v0.5 pen | Bars and the pot | Bars meet the push at the press and stay while the pen stands; the pot is spent at the press on loose things short of their nerve, nearest first, and each pushes less by what it took | Bars: how much to hold. The pot: the same comparison at the same press, through the push instead of the bars; whom it pays is not the player's to choose | [read: beast-v0.5 yard/games/beast/client/pen.tsx; read: docs/yard/beast/mechanic/synthesis.md §2.4; inferred: from the rows above] |

- In every reference pair the second count differs from the first in when it ends, in the size of what it answers (one
  hit, or point for point), or in how it scales (every hit, or the next) [inferred: from the table's first seven rows].
- Where a reference count asks a choice of target, the player makes it: Snow goes on the foe he picks, and a Blocked
  card is kept back "until the time is right to take a big hit" [read R19, R21]. The pot picks its own targets [read: beast-v0.5 yard/games/beast/client/pen.tsx; inferred:
  from the table].
- The pot does two other counts' jobs: lowering the push is a job the bars do, and bringing in a thing short of its
  nerve is a job Fright does [read: docs/yard/beast/mechanic/synthesis.md §2.4; inferred: from the table]. That is the
  owner's "basically just bars, but a slightly different version" (LN173) in the screen's terms [judged].

## 7. Beast v0.5 beside them

Every count the fight screen of v0.5 keeps, read from the tag `beast-v0.5` under `yard/games/beast/`: `client/pen.tsx`
(the pen's plate, the door, the hits, the dares), `client/fight.tsx` (a thing's plate, the piles, the run bar),
`content/statuses.ts` and `mechanics/pen/cards.ts` [read: beast-v0.5 yard/games/beast/client/pen.tsx; read: beast-v0.5
yard/games/beast/client/fight.tsx]. The days are drawn on every pen from the first fight; the pot and Hype only once
the deck holds a card that names them [read: beast-v0.5 yard/games/beast/client/pen.tsx]. The second column says
whether a count is on the screen with the starter deck or only with a grown one; "Raised by the player" and "Core
mechanic" are read by section 2's rules, from the "What raises it" cell and the tag's cards [judged].

| Count | In a starter fight, or a grown deck only | Where the fight screen draws it | What raises it | Raised by the player | What it does for the player | Core mechanic | What the screen says of it, at rest and in its tooltip | The owner's word (LN171, LN173, LN175, or none) | Source |
|---|---|---|---|---|---|---|---|---|---|
| Fright of nerve ("7/8" and a bar) | starter | each thing's plate | every card's Loud number (on every loose thing), an aimed scare, the pen's scare at the next turn (1 a thing held) | yes: every Loud number, an aimed scare, the pen's scare while a door is held | at its nerve the thing runs into the pen at the press; at half its nerve it is Shaken | yes: Fright | "Fright 7 out of 8. At 8 it runs into the pen." | none | [read: beast-v0.5 yard/games/beast/client/fight.tsx] |
| Panic ("+n" past the nerve, in hazard yellow) | starter | each thing's plate | Fright past the nerve: any Loud card after a thing reaches it | yes, unwanted: a Loud card after a thing reaches its nerve | nothing good: the thing pushes that much harder | yes: Fright past the nerve | "it's n past its nerve, and pushes that much harder in the pen. Duck calms it back down to its nerve." | none | [read: beast-v0.5 yard/games/beast/client/fight.tsx] |
| A thing's push (its class mark and a number) | starter | each thing's plate | its kind's strain, its panic, Indoor Voice; less what the pot paid it | yes, unwanted: its panic; Indoor Voice | what it will push the bars with in the pen | yes: the pen | "Push: 6. Once it's in the pen, it will push on the bars with 6. ... While you hold the door, it rattles 1 bar off each turn." | none | [read: beast-v0.5 yard/games/beast/client/fight.tsx] |
| A thing's intent (a glyph and its hit) | starter | over each thing | the foe | no | the hit it will make; Shaken softens it | no | the shell's intent chip; Riled's note on the intent | none | [read: beast-v0.5 yard/games/beast/client/fight.tsx; read: beast-v0.5 yard/games/beast/content/statuses.ts] |
| A thing's Block | grown deck only | each thing's plate, when above 0 | the foe | no | none for the player | no | "Block n. Taken off a hit before health." | none | [read: beast-v0.5 yard/games/beast/client/fight.tsx; read: beast-v0.5 yard/packages/shell/src/ui/plate/Plate.tsx] |
| Shaken (a status) | starter | each thing's plate | his Fright to half its nerve | yes: his Fright | it hits a quarter softer | yes: Fright at half the nerve | "Shaken: with its Fright at half its nerve or more, it hits a quarter softer" | none | [read: beast-v0.5 yard/games/beast/content/statuses.ts] |
| Riled (a status) | grown deck only | each thing's plate; its note on the intent | his bursts | yes, unwanted: his bursts | nothing good: each of its hits that turn lands harder by the count | yes: the pen's bursts | "Riled: a burst at the press lets it out riled, and each of its hits that turn lands harder by the count; each burst of a fight riles more than the last" | none | [read: beast-v0.5 yard/games/beast/content/statuses.ts] |
| Counted (a status, the last boss's own; left out of section 8) | the last boss only | each thing's plate | the boss's turns | no: the boss's turns | nothing good: every hit lands harder by the count | no | "Counted: every hit lands harder by the count, which never comes down" | none | [read: beast-v0.5 yard/games/beast/content/statuses.ts] |
| Bars | starter | the pen's plate | Put Up Bars, Lean on It, Steel Bars, Crowd Barrier, Squeeze In and others; they fall to the rattle, to a foe's Cut the Bars, to none at a burst, and go with a shut cell | yes | the pen holds while the bars are at least the push | yes: the bars | "Bars: n. The pen holds as long as its bars are at least as strong as the push of what's inside." | none | [read: beast-v0.5 yard/games/beast/client/pen.tsx; read: beast-v0.5 yard/games/beast/mechanics/pen/cards.ts] |
| The push at the press ("bars / push") | starter | the pen's plate | what is in the pen and what runs in; panic raises it, the pot lowers it | yes, unwanted: each thing his Fright brings in; panic | what the bars must meet when he ends the turn; drawn in hazard yellow when it will burst | yes: the pen | "Push when you end the turn: n. How hard everything in the pen will push on the bars once you end the turn" | none | [read: beast-v0.5 yard/games/beast/client/pen.tsx] |
| The days on the door (the tally) | starter | the pen's plate, a number beside a chalk tally drawn with at most ten marks | a day for each bar a held thing rattles off; A Week Goes By (+7), Tally (+2) and Jump Cut (doubles) only while someone is behind the door; the days stay when a door shuts | yes: a door he holds (a day for each bar a held thing rattles off), and the day cards | at a hundred the door locks by itself on whatever is in the pen, whatever the bars; nothing before | yes: the days | "Days on the door: n. You chalk a day on the door for each bar a thing in the pen rattles off. At 100 days, the door locks by itself on whatever is in the pen." | LN171: "I still don't understand what the tallies do." | [read: beast-v0.5 yard/games/beast/client/pen.tsx; read: docs/yard/beast/mechanic/synthesis.md §4.1] |
| The pot | grown deck only | the pen's plate, once the deck names it | A Prize Nobody Wanted (+8), Raise the Stakes (doubles) | yes | at the press it pays loose things what they are short of their nerve, nearest first; each comes in and pushes less by what it took; And the Prize Is... frightens by it without spending it | yes: the pot | "The pot: n. When you end the turn, it pays a loose thing what it is still short of its nerve, nearest first, and that thing comes into the pen." | LN173: "Pot, it feels like it's basically just bars, but a slightly different version." | [read: beast-v0.5 yard/games/beast/client/pen.tsx; read: beast-v0.5 yard/games/beast/mechanics/pen/cards.ts] |
| Hype | grown deck only | the pen's plate, once the deck names it | Turn It Up (+3), Hype Man (+5), Wait For It (+4); never falls in a fight | yes | the cards that read it grow: The Unboxing (3 Fright a Hype), Crowd Barrier (3 bars a Hype), Megaphone (Hype on every aimed card) | yes: Hype | "Hype: n. A card that says "gain Hype" adds to it, and it lasts the fight. The cards that read Hype grow with it." | LN175: "The hype, I do understand" | [read: beast-v0.5 yard/games/beast/client/pen.tsx; read: beast-v0.5 yard/games/beast/mechanics/pen/cards.ts] |
| Everybody Back In's number | grown deck only | the pen's plate, once played | the card (2, or 3 upgraded) | yes: the card | each thing that runs in frightens every loose thing by it for each thing in the pen | yes: Fright | "For the rest of the fight, each thing that runs in frightens every loose thing 2 for each thing in the pen." | none | [read: beast-v0.5 yard/games/beast/client/pen.tsx] |
| Cells locked this fight | starter | the pen's plate, after the first shut | shutting the door | yes: a door he sets to shut | a count of what is done | yes: the pen | "Cells locked this fight: n. Things locked up in them: m." | none | [read: beast-v0.5 yard/games/beast/client/pen.tsx] |
| Bursts so far | starter | the pen's plate, after the first burst | each burst | yes, unwanted: a press with the bars short of the push | each burst riles what gets out harder than the last | yes: the pen | "The pen has burst once. Each time it bursts, everything in it gets out riled and hits harder than the time before. Next time, each of them hits twice as hard." | none | [read: beast-v0.5 yard/games/beast/client/pen.tsx] |
| Hits coming (all of it, and what gets past his Block) | starter | by the play disc | the foes' intents with the door in force | no: the foes' intents (a held door takes the held things' hits away) | what the press will cost him | no | "Hits coming", and "When you end the turn, they hit you for 15, and 8 gets past your Block." | none | [read: beast-v0.5 yard/games/beast/client/pen.tsx] |
| His health, of its most | starter | his plate | no card in the pack; a Rest between fights | no | the run ends at none | no | "Health 70 of 70.", the number only | none | [read: beast-v0.5 yard/games/beast/client/fight.tsx; read: beast-v0.5 yard/packages/shell/src/ui/plate/Plate.tsx; read: beast-v0.5 yard/games/beast/mechanics/pen/cards.ts] |
| His Block | starter | his plate | Lean on It, Duck, Take Cover, Wait For It, A Week Goes By | yes | stops the hits | no | "Block n. Taken off a hit before health."; a card held shows what it would make | none | [read: beast-v0.5 yard/games/beast/client/fight.tsx; read: beast-v0.5 yard/packages/shell/src/ui/plate/Plate.tsx] |
| An open dare: its bet, its forfeit, its pay | grown deck only | a chip beside his plate | a dare card played | yes: a dare card | prize money if the door shuts on that many in time | no: the dares | "Dare: shut the door on two by the end of next turn. Do it and you get n prize money. Miss it and you lose m health." | none | [read: beast-v0.5 yard/games/beast/client/pen.tsx] |
| A forfeit due | grown deck only | a chip beside his plate | a dare lost | yes, unwanted: a dare he lost | health lost at the next turn's start | no: the dares | "A forfeit of n health lands at the start of next turn." | none | [read: beast-v0.5 yard/games/beast/client/pen.tsx] |
| Draw pile | starter | the band by the hand | none | no | cards still to draw | no | "Cards still to draw. Each turn you draw half your deck." | none | [read: beast-v0.5 yard/games/beast/client/fight.tsx] |
| Discard pile | starter | the band by the hand | none | no | cards from earlier turns | no | "Cards from earlier turns. It is shuffled into a new draw pile when that runs out." | none | [read: beast-v0.5 yard/games/beast/client/fight.tsx] |
| Cards played this turn | starter | the band by the hand | each card played | no: the ordinary flow of cards, as D4 reads the draw and discard piles | none; no card is played twice in a turn | no | "A card you play stays out until the turn ends, then goes to the discard pile. No card is played twice in a turn." | none | [read: beast-v0.5 yard/games/beast/client/fight.tsx] |
| A shut cell's days | starter | a chalk tally drawn on each cage | the days on the door when it shut | no: fixed when its door shuts | none in the fight | yes: the days | no words: the tally is a picture, and the cage's hover says "Caged. It's out of the fight for good." | none | [read: beast-v0.5 yard/games/beast/client/fight.tsx] |

- Apart from the counts: the run bar keeps the prize money, the deck's size, the hard rooms walked past and the
  trophies; each hand card shows its Loud number and its numbers as chips [read: beast-v0.5
  yard/games/beast/client/fight.tsx].
- A starter fight keeps 17 kinds at once: on a thing, Fright of nerve, panic, push, intent and Shaken; on the pen,
  bars, the push at the press, the days, cells and bursts; the hits coming; his health and Block; the three piles; a
  cell's days [counted: the rows above marked starter, beast-v0.5].
- A grown deck adds seven: the pot, Hype, Everybody Back In's number, an open dare, a forfeit due, a thing's Block and
  Riled, for 24 [counted: the rows above marked grown deck only, beast-v0.5; Counted, the last boss's own, not
  included].
- The days are on the plate from the first fight, at 0, though the starter holds no day card, and they move only while
  something is held [read: beast-v0.5 yard/games/beast/client/pen.tsx; read: beast-v0.5
  yard/games/beast/mechanics/pen/cards.ts].
- The intro has the Beast count his own days in his cell ("That's ninety-nine days in here, and tomorrow makes a
  hundred!"): the story's hundred days and the door's tally share a word and are two counts [read: beast-v0.5
  yard/games/beast/client/intro.ts; inferred: from the days row].
- The first-timer of the slice's round 7 read the push chip's class word "Safe" as "harmless", and met "knocks off"
  before "rattle" for one thing [read: yard/runs/beast/results/T7/r7/p0/looker-first-timer.md, findings 7 and 10].
- Every v0.5 count's tooltip says what it does, the days' included; the owner still could not say what the days do
  after playing (LN171) [read: beast-v0.5 yard/games/beast/client/pen.tsx; inferred: a tooltip alone did not teach it].

## 8. The references side by side

The totals of sections 3, 4 and 7, by the rule of section 2: a fight's rows in D4, and D4v's rows marked starter (a
starter fight) or every row but the last boss's (a grown deck). "Raised by the player" counts the cells that begin
"yes"; "Core-mechanic counts" the cells that do not begin "no". The teaching columns count each row once: by a
script if its cell names one, else by a tooltip if it names a tooltip or a hover, else by nothing; a v0.5 row is taught
by a tooltip unless its screen says "no words" [counted: the D4 and D4v rows above; each reference fight put together
from its pages, read 2026-12-12; v0.5 from the tag `beast-v0.5`].

| Game and character | Counts at once | Raised by the player | Core-mechanic counts | Taught by a script | By a tooltip | By nothing |
|---|---|---|---|---|---|---|
| Slay the Spire, the Ironclad (Gremlin Nob) | 13 | 5 | 2 (Feel No Pain, the exhaust pile) | 3 (Energy, Block, intent) | 9 | 1 (Nob's health) |
| Slay the Spire, the Silent (Jaw Worm) | 13 | 5 | 4 (Poison, Accuracy, Kunai's counter, the exhaust pile) | 3 | 9 | 1 (the worm's health) |
| Wildfrost, the Snowdwellers | 7 | 3 | 2 (counter, Snow) | a tutorial run; which counts, not read | 3 read (counter, both bells) | not read |
| Monster Train | 8 | 4 | 1 (floor capacity) | not read | not read | not read |
| Balatro | 9 | 3 | 2 (chips, mult) | a tutorial run that explains the interfaces | Joker counts on a hover | not read |
| Into the Breach | 7 | 0 | 2 (Grid Power, the attacks shown) | not read | weapons by animation | not read |
| beast v0.5, a starter fight | 17 | 10 | 10 | 0 | 16 | 1 (a cell's days) |
| beast v0.5, a grown deck | 24 | 16 | 14 | 0 | 23 | 1 (a cell's days) |

- v0.5's starter fight keeps four more kinds than a Slay the Spire fight, and its grown deck eleven more [counted: the
  table].
- More than half of v0.5's counts are its core mechanic's, where Slay the Spire's core mechanics take two to four of
  thirteen [counted: the table's fourth column].
- The share count, with its "Checked" section, finds the same five counts sharing the probe pack's 32 card kinds:
  bars and Fright 11 each (strict), Hype 6, the days 4 and the pot 3 [read: docs/yard/research/reference-mechanic-share.md
  §9.1]. The maintainer's reading of it: the reference's characters keep one or two core mechanics, and one count done
  whole reads deeper than five done thin [read: yard/runs/beast/late-notes.md LN189].

## 9. Questions for the mechanic stage

- **Q-counts-1** (LN172; every count): Which of the counts in section 7 must a first-time player be able to explain
  after a run, and which can go, merge, or wait behind a hover? The references keep 7 to 13 kinds at once; v0.5 keeps
  17 to 24 [inferred: from section 8].
- **Q-counts-2** (LN172, LN189; every count): Should each core mechanic add at most one or two counts, drawn on the thing it
  acts on, as Poison, Shivs and exhaust do in Slay the Spire? Each of those adds one or two, drawn where it pays
  [inferred: from section 3].
- **Q-counts-3** (LN171, LN172; the pen, the bars, the push): Which counts does the first fight teach by a script, if
  any? Slay the Spire scripts the three its first fight turns on (Energy, Block, intent) and leaves the rest to keyword
  boxes; v0.5 scripts none [inferred: from section 5, R1].
- **Q-counts-4** (LN171; the days on the door, the hundred days, LN7): What does a day do for the player before the
  hundredth? No reference count read waits for one far number: each pays at every step or on a short cycle [inferred:
  from section 1, R6, R7, R18, R34].
- **Q-counts-5** (LN171; the days on the door): Should a day mark something the player chooses to do, rather than a
  bar he lost to a held thing's rattle? As built, the count rises from a cost and from day cards that work only while
  someone is held [inferred: from the days row of section 7].
- **Q-counts-6** (LN171; the days on the door): Where are the days drawn so they read as working: on the door over the
  things held, and with a drawing that keeps changing past ten marks? Slay the Spire draws Poison into the bar it acts
  on [inferred: from section 3, R3, and the days row of section 7].
- **Q-counts-7** (LN171, LN174; the days on the door and the intro): Is the Beast's own hundred days in the intro the
  same count as the door's tally, or a second count under the same word? [inferred: from section 7, intro.ts]
- **Q-counts-8** (LN173, LN174; the pot): What decision does the pot ask that the bars do not? In every reference pair
  the second count differs in when it ends, the size of what it answers, or how it scales; the pot answers the bars'
  question at the same press [inferred: from section 6].
- **Q-counts-9** (LN173, LN174; the pot): Should the player choose whom the pot pays? Snow and Wildfrost's Block each
  ask which foe or which hit; the pot pays nearest first by itself [inferred: from section 6, R19, R21].
- **Q-counts-10** (LN174; the pot, the days): If the pot or the days keep no job of their own, which goes, and what
  becomes of the route each carries? LN174 allows either [inferred: from sections 6 and 7].
- **Q-counts-11** (LN175; Hype): Should every new count of the pen keep what made Hype read: one way up, named cards
  that read it, and a payoff in a number the screen already shows? Slay the Spire's Strength has the same shape
  [inferred: from section 7, R5, R6].
- **Q-counts-12** (LN172; Fright, nerve, panic, the push): Should a thing's push and panic be drawn into its nerve bar,
  as Poison's next tick is drawn into a health bar, so one bar answers "will it run, and how hard will it push"?
  [inferred: from section 3, R3, and section 7]
- **Q-counts-13** (LN172; the dares, cells, bursts): Do the open dare's three numbers, the cells locked and the bursts
  so far need to be counts at rest, or can each be a line said when it changes? Slay the Spire keeps a count of what is
  done only where it pays next, as Kunai's counter pays every third Attack [inferred: from sections 3 and 7, R7].

## Not reached

- Monster Train's teaching: tried the wiki's Tutorial page (it does not exist), the wiki's search API (no page on it),
  and two interviews with its makers (Digitally Downloaded, 2020; GamingBolt on the sequel), which say nothing of it.
  The browser slot was free, but no page was found that states it, so the browser was not tried.
- Into the Breach's tutorial: the wiki's Tutorial page does not exist; the Rock Paper Shotgun interview Game Developer
  quotes was not fetched; its makers' GDC talk of 2019 is a video and was not read.
- Wildfrost's tutorial: the wiki holds no Tutorial page; only a reviewer's mention was read.
- Balatro's round screen beyond the money's place: no page lays out the rest of the round's panel; the counts in
  section 4 are those the gameplay page names.
- The Ars Technica "War Stories" video on Slay the Spire's interface (2019): a video, not read; Wikipedia's account of
  it and the Rock Paper Shotgun interview stand in.
- Rock Paper Shotgun's page refused the fetch tool; the page itself was read over a plain request.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | Slay the Spire's desktop build (Mega Crit), its own files, read in a third party's decompiled copy on a public code host; the copy is not Mega Crit's, and its owner and path are left out | `localization/eng/tutorials.json`, with `vfx/PlayerTurnEffect.java` | 2026-12-12, raw file | The first fight's three-page tutorial, the tips' words, the turn banner |
| R2 | Slay the Spire's desktop build (Mega Crit), its own files, in the copy R1 describes | `helpers/TipTracker.java` | 2026-12-12, raw file | Which tips play once, and when |
| R3 | Slay the Spire's desktop build (Mega Crit), its own files, in the copy R1 describes | `core/AbstractCreature.java` (`renderHealth`) | 2026-12-12, raw file | Health bar, Block on the bar, Poison's green length, power icons |
| R4 | Slay the Spire's desktop build (Mega Crit), its own files, in the copy R1 describes | `ui/panels/ExhaustPanel.java` | 2026-12-12, raw file | The exhaust pile's count, drawn only when not empty |
| R5 | Slay the Spire's desktop build (Mega Crit), its own files, in the copy R1 describes | `localization/eng/keywords.json` | 2026-12-12, raw file | Keyword boxes: Block, Poison, Shiv, Exhaust, Strength, Vigor, Vulnerable |
| R6 | Slay the Spire's desktop build (Mega Crit), its own files, in the copy R1 describes | `localization/eng/powers.json` | 2026-12-12, raw file | Powers' words: Poison, Strength, Vigor, Accuracy, Feel No Pain, Anger |
| R7 | Slay the Spire's desktop build (Mega Crit), its own files, in the copy R1 describes | `relics/AbstractRelic.java` (`renderCounter`) and `relics/Kunai.java` | 2026-12-12, raw file | A relic's counter on the relic; Kunai's count of Attacks |
| R8 | the Slay the Spire Wiki | Ironclad; Silent; Mechanics | 2026-12-12, API (wikitext) | Starting health 80 and 70; Energy 3 and five cards a turn by default |
| R9 | the Slay the Spire Wiki (Fandom) | Gremlin Nob | 2026-12-12, API | Nob's health, moves, Enrage, the tip on Skills |
| R10 | the Slay the Spire Wiki (Fandom) | Jaw Worm | 2026-12-12, API | The worm's health and moves |
| R11 | the Slay the Spire Wiki (Fandom) | Intent | 2026-12-12, API | Intents: icon, damage and hits |
| R12 | the Slay the Spire Wiki (Fandom) | Block | 2026-12-12, API | Block lasts a turn; what ignores it |
| R13 | the Slay the Spire Wiki (Fandom) | Poison | 2026-12-12, API | Poison's rule, its total, its makers and readers |
| R14 | the Slay the Spire Wiki (Fandom) | Shiv | 2026-12-12, API | Shivs as cards, their makers and readers |
| R15 | the Slay the Spire Wiki (Fandom) | Vigor | 2026-12-12, API | Vigor: the next Attack only |
| R16 | Rock Paper Shotgun | Why revealing all is the secret of Slay The Spire's success (Alex Wiltshire, 2018-02-19) | 2026-12-12, page | The makers' reasons for intents and exact numbers |
| R17 | English Wikipedia | Slay the Spire (Development) | 2026-12-12, API | The intent system's history, summed up |
| R18 | Wildfrost Wiki | Counter | 2026-12-12, API | The counter's rule |
| R19 | Wildfrost Wiki | Snow | 2026-12-12, API | Snow's rule and its use |
| R20 | Wildfrost Wiki | Shell | 2026-12-12, API | Shell's rule |
| R21 | Wildfrost Wiki | Block | 2026-12-12, API | Wildfrost's Block |
| R22 | Wildfrost Wiki | Stats | 2026-12-12, API | Stats, buffs, debuffs |
| R23 | Wildfrost Wiki | Getting Started | 2026-12-12, API | Where a card shows its numbers; the bells |
| R24 | Wildfrost Wiki | Bells | 2026-12-12, API | Bells explained on a hover; the redraw and wave bells' counters |
| R25 | Wildfrost Wiki | Keywords | 2026-12-12, API | Keywords expanded on inspecting a card |
| R26 | MCV/Develop | When We Made… Wildfrost (2023-06-27) | 2026-12-12, page | The makers' rules: simplicity, consistency; easing players in |
| R27 | Monster Train Wiki (Fandom) | Battle | 2026-12-12, API | Floors, the Pyre, card flow |
| R28 | Monster Train Wiki (Fandom) | Pyre | 2026-12-12, API | The Pyre's health and attack |
| R29 | Monster Train Wiki (Fandom) | Ember | 2026-12-12, API | Ember |
| R30 | Monster Train Wiki (Fandom) | Armor (the status effects page) | 2026-12-12, API | Armor, Rage, Damage Shield; the 59 effects |
| R31 | Monster Train Wiki (Fandom) | Floor Overstacking | 2026-12-12, API | Floor capacity |
| R32 | Balatro Wiki (Fandom) | Chips | 2026-12-12, API | Chips |
| R33 | Balatro Wiki (Fandom) | Mult | 2026-12-12, API | Mult, added and multiplied |
| R34 | Balatro Wiki (Fandom) | Green Joker | 2026-12-12, API | A Joker's count in its own words |
| R35 | Balatro Wiki | Gameplay loop | 2026-12-12, API | The round, the tutorial run |
| R36 | Balatro Wiki | Money | 2026-12-12, API | Money's place on the screen |
| R37 | Game Informer | Balatro Was Almost Called Joker Poker And Other Details From Its Creator (March 2024) | 2026-12-12, page | Joker text capped; tooltips added after release |
| R38 | Rogueliker | Balatro Interview: LocalThunk (2024) | 2026-12-12, page | The poker theme as onboarding |
| R39 | Into the Breach Wiki (Fandom) | Power Grid | 2026-12-12, API | Grid Power and Grid Defense |
| R40 | Into the Breach Wiki (Fandom) | Status Effects | 2026-12-12, API | Status marks |
| R41 | Into the Breach Wiki (Fandom) | Vek | 2026-12-12, API | The Vek's moves and shown attacks |
| R42 | Game Developer | Into the Breach dev on UI design: 'Sacrifice cool ideas for the sake of clarity every time' (2018-03-05) | 2026-12-12, page | The makers' reasons: clarity, animated tooltips |
| R43 | English Wikipedia | Into the Breach (Gameplay) | 2026-12-12, API | A mission's counts: turns, health, moves, the grid |
| R44 | Wildfrost Wiki | Health | 2026-12-12, API | Health, Shell and Block in order |
| R45 | Balatro Wiki (Fandom) | Blinds and Antes | 2026-12-12, API | The blind's score to reach |
| R46 | PC Gamer | Wildfrost's cute art disguises a deckbuilder that's cold as ice (2022-10-12) | 2026-12-12, page | A tutorial and reminders, in a reviewer's words |
