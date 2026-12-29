# Card games: ideas that wait

Nobody asked for these. They wait here until somebody does; nothing on this page is begun because there is room for it.
Take a line out when it is done or no longer true.

## What the tenth match of a game could bring
Each who mended a game while new players played it (28 December 2026) was asked for the one large thing they would build for somebody's tenth match. None is begun.
- **The turn that cost the match, in the other games.** Nine Fires has it since 29 December 2026 ([TABLE.md](TABLE.md), "The turn that cost a lost match"): the last page names the turn, and plays it again on the table, as it was and as it would have been better. Four of those who mended a
  game had named it, each by itself (Depths, Yu-Gi-Oh!, Finance, Nine Fires). Each game needs its own count first (`scripts/table/dearest.py`): the page there needs nothing. **Not Kindling yet, counted on 29 December 2026:** its search (`Bot.ranked`, bounded by its effort and not by a clock) takes 8 to 160 s of a core for one lost match, where Nine Fires takes 5 to 20, and it is not right often enough: in 63 fresh matches it named a turn in 30, the dearest itself in 22 (56 to 86 of 100),
  it or one within 5 wins of 100 in 26 (70 to 95). It wants a search of a second a turn first, and then at least 100 whole matches a turn, which are cheap there (0.03 to 0.12 s). **Nor SCP: 80 to 250 s for one match, since each of its three actions turns something up and is a choice of its own, and a whole match takes 0.1 to 0.3 s. Finance and Depths are quick enough on the page (12 to 76 s on a full machine, 40 in Depths) and only slow to count, since Hard plays the matches to be lost without a clock: 5 and 1 of 150 in a quarter of an hour. `python scripts/table/dearest.py finance --matches 150 --out FILE` goes on whenever there is a night for it. Nor Clankers (28 s of search), Minecraft (48) and Magic (163, and 2 to 6 s for one whole match).** **In Nine Fires the page is silent where a better turn leaves nothing but more mana:** 26 of the 142 turns counted (29 December 2026), and the stone that pays every turn is the lesson of this game most worth teaching. When the turn is over the number stands beside the hearth (6, and 8 the better
  way), 69 px at a desk and 32 on a phone held sideways, but as next turn's mana it is the darkest thing on the board, while in 24 of the 26 a louder number is lower than before. Light it in the last still of "Better", look at it with somebody new, and put `mana_next_turn` back into `seen_better`: then they come back. **In Cats most rounds that cost a match are not named, for one cannot see why:** of 98 that the measure is sure of, "Better" ends 10 with every number the same and 45 with a lower score and no better couch, since what is better about it is a cat kept for later. **And those ends really are better:** played on to the end from both by Hard on both sides (24 deals each, 44 of the 45; Hard as it was before it was made a step weaker that day), the end with the lower score wins 50 of 100 matches and the player's own 21, 30 +-10 more; it was better in 33, as good in 9, worse in 2.
  So nothing is wrong with the measure there. What is missing is a sentence that says what is kept for later, and for what. **"No turn lost this. They drew better." cannot be said yet:** of 180 lost matches of Nine Fires 46 had no turn that seemed dear, and in only 24 of these 160 whole matches a turn agreed that none cost 6 wins of 100. The second half can be shown
  (both hands and decks dealt anew win half the time and more, the cards as they lay none: 8 of the 46, 7 of them again in 160 deals), the first cannot, so the page is silent there. Not begun: playing on from that turn; a won match's own dearest turn, for whoever looks; the way back to it from the door: the server keeps the moves and what came out, and `/play/<match>` opens on that last page, so the browser's record (`record.ts`) would only have to keep the match's id beside its result, and the sign of a lost match lead there (it holds until that game's rules change).
- **The road** in the other games (`ROAD.md`): waits for the owner's word. Minecraft's would keep what one has built: base and damage go along from one opponent to the next.
- **A level between Regular and Hard** (Pokémon): Regular took no Prize card in three matches and Hard won all three, so one goes from bored to beaten with nothing between.
- **A house of its own for each guards' deck** (SCP): a cell with two ways in, an office deep inside. "The same turn four times", said a player of the guards. It needs new rules and a fresh count.
- **Opponents who remember you** (the draft): they draft against the colours you favour and bring back the card you took from them. Today they forget you after every draft.
- **Eight cards for one turn** (the draft): whoever won a card and goes second discards one at the end of the first turn, five of six new players did. A hand of eight for that turn would keep what the prize promises. The page says it beforehand, behind the "+1".
- **A small creature that comes too late** joins one of its kind on the bench and leaves its haunt there (Kindling): all three new players named such dead cards.

## How the computer plays, and how even the decks are
Wins of 100, the computer against itself, unless it says otherwise; about 5 to 7 either way is luck.
- Finance on Hard: Bear Raid wins 34 and 37 in its two worst pairings.
- Yu-Gi-Oh!: Burn against Goat Control 62 on Regular, 45 on Hard; Burn against Dragons 60 on Regular.
- Kindling on Hard: 64 to 36 in the worst pairing.
- Nine Fires: on Hard Priest wins 40 and Shaman 42; on Regular Paladin 60, and Warlock loses 70 of 100 against Paladin.
- Magic on Hard: 15 of the 28 pairings of the eight decks lie beyond 60 to 40. They are real lists; other lists tried were no better.
- The draft: Spells beats Ninjas 64 of 100. Its Hard now and then gives a good creature away for a small one.
- Cats on Regular: Shadow Cats win 38. SCP on Regular: the Corridor won 35 against the Red Rite, counted before the Red Rite got its fourth Bell.
- SCP on Hard: no pairing lies beyond 60 to 40; nearest to it are the Wreckers' two, 59 against the Black Files and 41 against the Long Corridor.
- Clankers on Hard: Mirth can take a workshop from 40 to 0 in one attack on its fourth turn, and wins 10 of 100 matches by then. Whether the page warns of it before one ends the turn was not looked at. Bulwark, when it begins, has nothing to play on its first turn in 40 of 100 openings.
- SCP: at the end of what Hard thinks ahead it is too hopeful for the side that is behind, so its last turns before a loss look aimless.
- Yu-Gi-Oh!: Sinister Serpent asks at each draw whether it may come back.

## Seen on the page
- All games: with a mouse the big button says only "Put back" while a card is held; under a finger it says what it would do (`fires` in `frontend/src/table/play.tsx`).
- Minecraft: the red corners under a figure (it can be struck there) explain themselves only when one points at them. A mob they play is shown without its price.
- Nine Fires: Stone Spirit, Star Charts, Powder Keg and Silver Lancer have the weakest paintings. While the other side plays a card a red frame stands round its half and looks like an attack.
- Magic: on the desk a flyer over a full row stands a tenth smaller than the rest. On a phone on its side the door keeps its old order.
- Minecraft: on a phone eight cards and more in the hand show a strip of about 30 px each.
- All games: a phone on its side under 700 px of width gets the upright door.
- Yu-Gi-Oh! on a phone: the tray of a search (Sangan, Reinforcement of the Army) covers the hand one picks for, and D.D. Warrior Lady's two answers lie over the hand's foot. On a slow line the first card the opponent holds up has no picture for a third of a second.
- Cats: on phones of 360 by 600 ten cats and more at one bowl have faces 16 to 25 px wide.
- Depths: while a shot hangs and both boats touch, the torpedo is cut off by a straight upright edge (`fish` in `scene/stage.ts`). On a phone the numbers of a full depth hide most of the small shapes.
- Minecraft: without a graphics card the tutorial's land takes 3 to 7 s to stand (0.4 to 1 s on Hard). The "1 more card" tab does not show that the card behind it can be played. On a phone, what a mob in front of the Bed would become is written behind the Bed's health.
- Nine Fires: 1.2 to 1.9 s lie between the board being there and the page turning, and nothing in the page asks for that wait.
- SCP: with the guard at the left, the right half of the lit cell is empty. On phones of 360 by 640 and less the thief stands half behind the ways to begin until one scrolls.
- All games: "That did not work. Try it again." is put away at once when the match had moved on without the move, as after an update; only the strip then says that the game was updated.
- Cats on a phone 360 px wide: with a match to go on with, Continue lies over the second line of the lower decks' names.
- Clankers: that a repair mends a robot's outermost layer first stands only in the code; neither a card nor the wiki says it.

## In the code
- `Ctx._one_by_one` in `src/engine/draft_core.py` serves drafts that were begun before 24 December 2026; it can go after 30 December.
- The answers with status 422 name the fields the server expected.
- After traffic the server had not stopped 8 seconds after SIGTERM, in build 98 as before it; a deploy may have to end it by force. The cause was not looked for. An old Pokémon match given up in the computer's first turn keeps its loop waiting for up to five minutes.
- Read by nothing: `_SHOWING` in `src/ai/mtg/port.py`, `OTHER_MINE` in `src/cards/cube/kit.py`, `HURT` in `src/wiki/about/scp.py`, `BREED_SHORT` in `src/cards/cats/house.py`, `LeaveSign` in `frontend/src/table/kit/icons.tsx`.
- A build's run with the rules compiled takes about 7 minutes on a busy machine, and only 70 seconds of them are tests; the rest is copying and compiling.

## What the tests do not see
Thinned out on 25 December 2026: what is left holds bugs a player met, what was ruled and what a game promises.
- Magic and the draft: one card drawn or one counter too many that hides behind something else in the same moment, and a cost reduction. Nine of 40 wrong figures planted at random stayed green. 56 cards of `tests/mtg_small_cards.py` are used by no test.
- How things look, where they stand and how long they last: pictures and films show it, and nobody looks at them at every build. In Cats 42 of 45 faults planted at random on the page stayed green before the second reading.
- SCP: most of the wiki's answers (`src/wiki/about/scp.py`) are not played, so one that a new card makes untrue would stand.
- Minecraft: crowded lanes on a phone on its side and on the smallest phone.
- Yu-Gi-Oh!: Cards of Consonance at its exact limit of 1000 Attack.
- All games: numbers that come at once where the system asks for less motion, and a card focused by the keys before any mouse had moved.
- `C.do` in Clankers' tests makes a move without asking whether it is offered; `play` in `tests/table/test_depths_cards.py` asks first.
- Some tests of `frontend/src/table/magic/board.test.tsx` wait up to a second in real time; the clock in `frontend/src/test/table.tsx` could take that away.
