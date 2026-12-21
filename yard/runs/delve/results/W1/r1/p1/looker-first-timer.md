# W1 r1 p1: looker, first-timer

Stage W1 (wiki, manual) of `delve`, round 1. Lens: a first-time player who has read nothing. I read only the wiki's
front page, played the first act in the text game, and counted the rules that surprised me. I changed no code and
filed no asks. Paths are from the words lane's root (`yard/...`) or the run folder (`run/...`). Lane head `39eac48e9c`
plus p0's uncommitted wiki.

**In one line.** The front page reads well and every term on it is linked, but five rules I met in Act 1 on Hard are
missing from it or contradict it, against the target `front-page.surprises` in `yard/harness/targets.ts`. Two of its
links explain the wrong thing.

## What I did

- Built the wiki into my scratch folder: `pnpm wiki:build --game delve --out <scratch>/site`. Exit 0, 313 pages, all 13
  of the build's own checks ok.
- Read the front page: `index.html` (the hook and the "First run · Quick start" tile) and the tile's page `differ.html`
  (635 words). I hovered its links by reading `assets/tips.js`, which holds the text each tooltip shows.
- Played `pnpm play --game delve --hard --seed 1000003` (the first dev seed) through Act 1. I took Drive Home and won
  Under the Floor (turn 4). At the Tinker event I traded a Brace for Loud Hammer, then won The Ice Cave, a hard fight
  (turn 8, down to 14 health), and An Old Tunnel (turn 2). I passed the Trader and the Rest, then beat The Great Tor
  (turn 6, 25 health). I quit on Act 2's first screen.

## Surprises against the front page

A surprise here is a rule of play I met in Act 1 that the front page left out or said otherwise. It does not count a
card's, keepsake's or foe's own words.

| # | What happened | What the front page says | Finding |
|---|---|---|---|
| 1 | The run opened with "deck 11", and a Rubble that is never laid came into my hand | "You start with a deck of ten cards" | F4 |
| 2 | "Clear the room and 1 Digger comes in", then "Digger 2 arrives" | "When the room is cleared, what has not come in never comes" | F1 |
| 3 | Every won fight healed me: "You heal 12, to 26" | "Your health carries over" | F5 |
| 4 | Seven cards a turn on the boss's four blocks, with no reason given | "each turn you draw two more cards than it has blocks" | F6 |
| 5 | The boss opened with "Something stirs out in the dark, and it is coming" on turn 1. I had dug 10 ore in the act | "a noise level higher for every 12 noise", counting only ore and rings | F7 |

That makes 5 surprises, over `front-page.surprises`. I did not count the snap (rule 23): the fight screen states it every
turn before it can land. I did not count the face's tier (F8) either: I met it on Act 2's first screen.

## Findings

Worst runs from 1 to 4, higher is worse. None stops a player from going on.

**F1 (2). Front page item 8 is false for a fight's own foes.** "When the room is cleared, what has not come in never
comes." Rule 34 says this only of what the noise told. A fight's own later foes still come: the fight page of Under the
Floor says "More come in: Turn 2, or sooner if the room is cleared: 1 Digger comes in". The front page never says that
a fight can have more foes on the way. To see it: the seed above, first fight, "Clear the room and 1 Digger comes in"
on the turn 1 screen, then "More come in. Digger 2 arrives (health 23)". The front page is in
`yard/games/delve/wiki/index.ts`.

**F2 (2). "reaches" links to the Reach keyword where it means something else.** On the front page, item 4 ("built when
the Work reaches it") and item 8 ("the fight's noise reaches a multiple of 3") both open "Reach, Keyword: A hit that
reaches passes Wren's walls." The site has about 120 such links. They sit on the card pages through the fire,
Stays on its block, noise and "the dark hears you" entries, in rules 5 and 30, and in the manual. Only the links where a hit
reaches are right, such as "a hit that reaches passes them" and the foes' "(reaches past your walls)". The cause is the reach row in
`yard/games/delve/wiki/terms.ts` (forms `reach`, `reaches`), and the game's words use the root for three things
(LN450). To see it: in `differ.html`, find each `data-tip="t:reach"`.

**F3 (2). "Guard is this game's Block" links the genre's Block to the course's block.** The front page's second basic
links "Block" to `t:block`, which reads "A place on the course." A newcomer is told Guard is Block, hovers Block, and
learns about squares of the row. The glossary's Guard entry does not give the genre's word at all, though the
keepsake and Width entries do.

**F4 (1). Hard's Rubble is not on the front page.** The front page says "a deck of ten cards". On Hard the run shows
"deck 11" before the first choice, and a Rubble keeps coming into the hand and can never be laid. The manual says "On
Hard the deck also holds Rubble". The front page does not.

**F5 (1). The heal after each fight is not on the front page.** It says only "After a fight you take a card from three
or skip it. Your health carries over." Every fight page says "heal 18 health (Hard 12)". To see it: The Ice Cave ends
with "You heal 12, to 26."

**F6 (1). Rule 19's extra draw is not on the front page.** Item 1 says "each turn you draw two more cards than it has
blocks". After five different cards were found, The Great Tor dealt 7 cards a turn on 4 blocks, and neither the text
game nor the front page said why.

**F7 (1). Item 9 leaves out two clauses of rule 35.** Rule 35 also says "Each fight won adds 1 more noise to it, and a
harder fight 2" and that a later fight opens "with a tell on its first turn". Without them, 10 dug ore reads as no
level. With them it is 14, and the boss opened a level higher with something already on its way. A Starving Wolf came in
on turn 2.

**F8 (1). Item 6 says any digging card digs the face. The face's own term limits that.** The glossary's face entry adds
"if its tier is no more than one below the seam's metal". Act 2's first screen shows it: "dig it with Pick on block 5
once Chisel is laid to its left." The front page states a card's effect more widely than it holds.

**F9 (1). The quick start's first lines say the rest will be familiar.** "If you have played a deckbuilder before, the
rest will be familiar." Nine numbered ways it is not come right after (LN2: it is not a clone). The sentence can go.

**F10 (1). The front page names none of Edge, Cairn and Cracks.** Five of the ten starter cards say "Edge.". The first
choice offers Drive Home ("more with Cairns standing") and Temper ("Each edge to its right"). Cracks first shows on a
reward card ("Every foe gains 5 Cracks") with no gloss in the text game. The wiki explains each term once you hover
it. The front page's main mechanics leave out the words the first screen uses.

**F11 (1). The tooltip of "the dark hears you" explains it in words the game never shows.** It reads "the dark has
heard you: a mark", and its glossary page says "A Work that passes a mark owes a tell". No screen shows a mark, and
"owes a tell" is the rules' wording, not a player's (WORDS rule 3, LN450's second clause). These are the mark and tell
rows of `yard/games/delve/wiki/terms.ts`.

**F12 (1, harness's text game). The text game's first line is the pack's id, not the title.** It says
"HYPERDRAFT YARD, delve-probe." `yard/packages/protocol/bin/play.ts` prints `game.content.name`, where it should print
the manifest's "Delve!" (LN672). The id is workshop text (WORDS rule 7).

**F13 (1, harness's text game). A keepsake's words are never shown.** Gaining one prints only "Keepsake: Loud Hammer."
Its effect later prints with no name: "The dark heard you. You gain 10 Guard, to 20." Sheepskin Vest's effect does name
it: "Sheepskin Vest triggers." A first-timer cannot learn what Loud Hammer does.

**F14 (1, gameplay or harness, text game). A foe whose intent is hidden has its next move named.** Under the Floor,
turn 2: Digger 2 reads "intent hidden", yet its line says "Moves: Strike (next), ..." and the summary says "Incoming:
12, 12 after your Guard and walls; Digger 2 will Strike". The front page says these foes hide their intents.

**F15 (1, harness's text game). Two chassis lines a newcomer cannot place.** The trader's screen is headed "The Shop:",
while the map, the front page and the wiki say Trader. An Old Tunnel prints "Not in the fight: Marl." before Marl has
been shown (WORDS rule 3).

**F16 (1, content). Drive Home's text points to where Cairns are found.** It ends "You find Cairns among the rewards."
That says nothing of what the card does (LN495, WORDS rule 2). The wiki shows it as written, on
`cards/delve-drive.html` and on the card list.

## The owner's rows

- L51, L101, L104: the front page's tiles lead with card, foe and keepsake pictures. I read no other page for these.
- L103, LN473: every term on the front page is linked with a tooltip. Three of those links explain the wrong thing (F2,
  F3).
- L54: F1 states when foes stop coming, and it is not exact.
- LN449, LN450: no page or act 1 screen says "worked", and "Work" is only the turn's act. The root "reach" means three
  things (F2), "Block" means two (F3), and "mark" is a word the screen never shows (F11).
- LN670, LN672: all 313 page titles and the brand read "Delve!". "DELVE" and "King Below" appear nowhere in the site.
  The text game's header does not read "Delve!" (F12).
- LN671: the site names the mountain only in the fight "Bear in Slop Mountain". Nothing names it otherwise.
- LN495: F16. Other card text in Act 1 says what the card does.
- LN238: the front page names no synergy.
- LN534: the hook is the manifest's own line. The quick start says one thing per item.
- B5.14-tone: nothing on the front page or in Act 1's lines dwells on dark material.
- L84, L112, B5.26-licence, LN4001: outside this lens (fight pages, the starter page, credits and makers). Not read.

## What was done

I built the wiki and read its front page as a newcomer. I played Act 1 on Hard in the text game and won it. Five rules
surprised me against the front page, over `front-page.surprises` (F1, F4 to F7). Three links on the front page explain
the wrong thing (F2, F3). In all there are sixteen findings: eleven in the wiki, five in the text game or the content.

## What is open

All sixteen findings, for the fixer.
- F1 to F11 are in the words lane's `yard/games/delve/wiki/` (index.ts, terms.ts).
- F2's rule sentences (rules 5 and 30) are in `yard/games/delve/bible/rules.json`, which is A1's.
- F12, F13 and F15 are the harness's text game. F14 is the gameplay lane's or the harness's. F16 is the content's. Each
  is an ask for the fixer to file.
