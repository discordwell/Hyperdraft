# Card games: ideas that wait

Nobody asked for these. They wait here until somebody does; nothing on this page is begun because there is room for it.
Take a line out when it is done or no longer true.

## How the computer plays, and how even the decks are
Wins of 100, the computer against itself, unless it says otherwise; about 5 to 7 either way is luck.
- Finance on Hard: Bear Raid wins 34 and 37 in its two worst pairings.
- Yu-Gi-Oh!: Burn against Goat Control 37 on Hard, 68 on Regular.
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
- Nine Fires: Stone Spirit, Star Charts, Powder Keg and Silver Lancer have the weakest paintings. On a phone "Once more" lies over the first line of a label of two lines.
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
