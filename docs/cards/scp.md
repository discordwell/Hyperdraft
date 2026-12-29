# SCP

One side guards a site where impossible things are kept. The other breaks in to steal them. The two sides have different cards, different turns and different ways to win.

The rules are in `src/engine/scp_core.py`, the cards in `src/cards/scp/guards.py` and `thieves.py`, the decks in `site.py`. The port and the bots are in `src/ai/scp`, the seat at the table in `src/table/games/scp.py`.

## The rules

**The site.** Four cells and an office. In front of each stands a corridor for up to three doors.

**The guards win with 6 points, the thieves with 9.** A monster is worth its points to whichever side ends up with it.

**The guards** have 4 actions a turn. They lay cards face down in cells: any card, a monster or not. A laid card that is not a monster is a lie. They put heat on laid cards, 1 for each action and 5 at most on one card. When a monster has as much heat as it needs, and has lain there since an earlier turn, they lock it up: it leaves the cell and scores. They set doors face down in the corridors, also before the office.

**The thieves** have 3 actions a turn. They play crew, who break doors, and gear and jobs. For 1 action they break into a cell with a card in it, or once a turn into the office.

**The break-in** goes door by door, from the outside in.

1. An open door is face down. The guards may close it now, for its price. Then it is turned up and stays closed.
2. Before a closed door the thieves choose:
   - Break it. A member of the crew who can break that kind pays the difference between the door's strength and their own power. The door is still there afterwards.
   - Walk on, if it is not a wall. A shot burns their cards. An alarm puts heat on what is behind it.
   - Turn back.
3. Behind the last door lies the card. If they met a closed door they may still turn back. If they met none, it is turned up at once.
   - A monster is stolen: it leaves the cell and scores for the thieves.
   - A lie burns 1 of the thieves' cards, and 1 more for each heat on it, from their hand, at random. Then the lie is thrown away.

**The office** is the guards' hand. Its wall, the Front Desk, is always closed. Behind it the thieves see one card of the hand at random: a monster is stolen, anything else stays.

**The thieves' hand is their life.** If they must burn a card and have none, the guards have won.

**The rest.** A turn begins with a card from the deck. For 1 action either side draws a card or gains 2 money. Whoever ends a turn with more than 6 cards throws some away. An empty deck is made again from the discard pile. Guards who have not won by the end of round 30 have lost.

## What a turn asks

**The guards:** which cell gets a monster and which a lie, how hot to make each, and which door to pay for when somebody stands before it. Heat locks a monster up sooner. On a lie it burns more, and it looks the same.

**The thieves:** which cell is worth opening. A hot card that has waited a round is either nearly locked up or a trap. Every card in hand is one more lie they can survive.

## The decks

| Site | Boss | What it wants |
|---|---|---|
| The Long Corridor | Warden Vela Cross: the first door closed each turn costs 2 less | One cell behind three doors, and the big monsters in it |
| The Black Files | Director Ana Vale: a lie that is opened brings 2 money, one that is only looked at a card | Full cells, and lies hot enough to burn the thieves out |
| The Night Shift | Captain Nora Rem: each break-in puts 1 heat on every other laid card | Small monsters in every cell, locked up the next turn |
| The Second Chance | Chairwoman Inez Salt: when a monster is stolen, 2 money and a card | To lose a monster early, get strong on it (the Aftercare Ward warms what it lays), and take it back |

| Crew | Boss | What it wants |
|---|---|---|
| The Graves Job | Felicity Graves: a stolen monster brings 3 money | A breaker for every kind of door, and then several cells in one turn |
| The Red Rite | Sister Redline: once a turn, burn 2 cards to walk through any closed door | Cards that like to burn |
| The Wrecking Crew | Captain Ferro Kane: the first door broken each turn is wrecked | A site without doors and guards without money |
| The Serpent's Hand | Serpent-Speaker Ilya: once a turn, for 1 money, look at a laid card | To know which cell to open |

## What the board must show

- For each cell: its heat, how many of the guards' turns the card has lain there, and how many cards it burns if it is a lie.
- For each door: open or closed; closed, its kind, its strength and the cheapest price to break it; to the guards, the price to close it.
- Both purses, both scores with their targets, the actions left.
- The thieves' hand as their life: the number of cards, next to what the cell in question would burn.
- In a break-in: the door they stand before at full size, the doors still to come, both purses, the price of every way on.
- The last door opening on the painting and the name of what lay behind it.
- Whether the office can still be broken into this turn.
- What the thieves have seen: a laid card they have looked at is face up to them, and marked as seen to the guards.

## The board

`frontend/src/table/games/scp`. A house cut open: the guards' rooms above, the office and four cells behind curtains, shafts with doors, and the thieves in the drain below. Both sides look at the same house; only what they know of it differs. A break-in leaves the house and stands before one door at its full size, and what lies behind the last door is torn open across the whole screen.

- `plan.ts` holds the places (from `scripts/scp-house`, which also bakes the light), for the desk and for the phone.
- `glow.ts` lights the house and the corridor in WebGL from the baked pictures. It draws only when something changes. Without a graphics card it draws coarsely first and finely once nothing has moved for 0.7 s.
- `House.tsx`, `Near.tsx` (what is yours), `Corridor.tsx` (a break-in), `Reveal.tsx` (the curtain torn open), `Blow.tsx` (how each of the thieves gets past a door), `words.ts` (what a sign or a number says to whoever points at it), `manual.tsx` (every sign in the middle of a sentence, for the wiki's chapter "The signs").
- `words.ts` turns the rules' account of a move into what is shown. Its `TERMS` are the wiki's glossary, word for word (`tests/table/test_scp_rules.py`).

## For whoever builds on

- **Counted in whole matches (28 December 2026, [count.md](count.md)):** the decks are even as far as 254 matches can tell (44 to 57 of 100), and no game stays open longer: 45 ±10 of 100 matches to the last turn. The Defector in Blue and Agent No-Name are hardly ever anything but fuel, played in 7 to 20 of 100.
- **Nothing in the repository can teach the bots' three nets again** (`net.json`, `guest.json`, `read.json` in `src/ai/scp`). They were fitted on matches of a copy of the game in C++, which is on the branch `saved/cards-labs`, `coordinator/reports/next/kept/scp/`; that the fits beside it are the very ones is not proved. Each reads a fixed row of numbers (`facts` and `more` in `value.py`, `facts` in `read.py`): another row or order there makes it wrong without an error.
- **A lie has to cost the one who opens it** (`LIE_BURNS`, and one more card for each heat). When it cost nothing the thieves opened every cell and the guards won none. Now guards who never lie win 32 of 100 and those who lie 49: count these two again after a change to the rules.
- **The thieves need 9 points and both sides start with 5 cards:** with 8 and 6 the guards won 39 of 100, with these 49 (320 matches each).
- **Three lists are as they are on purpose.** The Black Files hold one Black Vault: with it they won 11 to 32 more of 100 against each deck of thieves, and with two more still. The Red Rite has no Red-String Office, which is the card against the Black Files (37 against it, 62 without). The Wrecking Crew has nobody who breaks an alarm: with Agent No-Name the Black Files won 26 against it.
- **A move that points at a hidden card names its place, never the card's number,** as The Burning Elevator does. The bot thinks in dealt worlds, where another card lies in that place; with a number Hard thought the move did nothing.

- **New players take the thieves' hand for cards to play and not for their life** (six matches of three new players, 28 December 2026, [hands/scp.md](hands/scp.md)). Both who lost as thieves were burned out in round 4 by the guards' own turn (The Amnestic Broadcast, The Helpful Knife) with one or two cards in hand, not in a break-in. "End turn" warns of it now. No number was changed.
- **The guards can be stuck ahead.** One new player had 4 of 6 locked up after turn 3 and lost in round 12: The Basement Ocean needs a second turn to be locked up, and in the hand it is worth 3 points to a break-in into the office. Not counted yet over many matches.

- **What newcomers do to Hard that our bots do not do to one another** (29 December 2026; AI models that saw the game for the first time won 7 of 8 matches against Hard, five as thieves and two of three as guards). As thieves they broke into the
  office 5.4 times a match and took 5.0 points there; in 37 matches of Hard against Hard it is 1.3 times and 1.3 points. Hard's guards locked up 1.4 points against them and 4.3 against Hard, and 1.6 of their four cells were dead for 0.7: a lie the
  thieves have seen, or one that is two rounds old, is hardly ever opened, and no guard can take it out again but by the Archivist, Rotation Drill or Witness Relocation. Once all four were dead with four monsters in the hand.
- **How strong the two levels are (29 December 2026).** Newcomers without a memory (Sonnet; the school, branch `cards/school`), every pairing of guards against thieves, rules of `1ee491b0ad`; meant are about 67 and 33, a wish and no law (decided by the coordinator). **What is off is the computer as a thief, on Regular most:** its thieves lose nearly every match, and 14 of their 56 lost ones by burning themselves out; Hard's lose 47 to locked cells and 9 by burning out. Nothing was changed for it, for it came an hour before the end of the round and no measure of our own had foretold what newcomers do (`pokemon.md`). Whoever takes it up asks newcomers again.

  | Newcomers win, of 100 | Regular | Hard |
  |---|---|---|
  | all | 78 ±7 (100 of 128) | 40 ±6 (102 of 256) |
  | as guards | 88 ±8 (56 of 64) | 44 ±9 (56 of 128) |
  | as thieves | 69 ±11 (44 of 64) | 36 ±8 (46 of 128) |

  **Hard guards two of its four decks badly.** A newcomer as thief wins 18 of 32 against its Long Corridor and 17 of 32 against its Second Chance, but 5 of 32 against its Black Files and 6 of 32 against its Night Shift. Between our own bots the four are nowhere near so far apart (the Long Corridor is the strongest there, [count.md](count.md)), so it is more likely the play than the lists; nobody has counted the pairings again for it. By the newcomer's own deck, won against Hard of 32 and Regular of 16: Long Corridor 18 and 14, Night Shift 17 and 15, Second Chance 11 and 15, Black Files 10 and 12; Red Rite 14 and 15, Serpent's Hand 12 and 8, Graves Job 11 and 10, Wrecking Crew 9 and 11. The 102 matches Hard lost lie as setup and moves in `docs/school/data/scp-hard-lost.tar.gz` on `cards/school`.

- **Hard's guards believe that thieves burn themselves out, and against newcomers they are right.** Played on from the rounds of two of those matches by the quick players Hard thinks with, 42 of 100 end with the thieves burned out (the middle of 23 rounds, from 7 to 84): they take a Concrete Saint or a Helpful Knife with one card
  in hand, and end their turn with fewer cards than The Amnestic Broadcast burns. Hard's own thieves burn out in 13 of 100 matches, those five people never did. Mending the belief did not help (see below), and it is no fault: of 128 matches that newcomers without a memory played as thieves against Hard (all four decks of thieves, `1ee491b0ad`, 29 December 2026) 50 ended burned out, 39 ±8 of 100, 32 by enough monsters locked up, and 46 were won (36 of 100); against Regular 10 of 64 burned out and 44 were won (69 of 100). They carry 3.4 monsters out of the cells a match against Hard and 0.34 out of the office. The five at our page who never burned out were strong players. So as thieves somebody new stands on both levels where they shall.
- **At the table Hard has about half its 4,000 tries** (processor time, on a machine with twice as much work as processors). It costs little: 75 of 100 of its moves there are those of a Hard with all its time, and two of these agree with each other in 77.

**Tried, and did not work**

- Thieves in the guards' play-outs who mind their last cards (no Saint or Knife with fewer than 2 cards, no end of turn the Broadcast could finish): the guards won 51 of 100 against Hard's thieves before and after (0 ±7, 256 deals), and 66 and 65
  against thieves who play carefully themselves (-2 ±9, 128). On the first 64 deals it had looked like 14 more. For the thieves' own play-outs: -4 ±7 (251).
- Thieves in the guards' play-outs who go for the office three times as eagerly: 38 of 100 for 52 (64 deals each).
- A thief who does what the newcomers did (the office first while it costs 3 or less, no card opened that could burn more than the hand holds, a card drawn before the Broadcast could finish it) wins 34 ±8 of 100 against Hard's guards, Hard's own thieves 49.
  So these habits are not what made those players strong, and eight matches do not say that newcomers are: in Clankers six wins of six at the page became 32 of 100 when it was counted. Count that first, then begin with the matches Hard lost.
- More tries for Hard: four times as many, 49 of 100 (216 matches). One that sees every hidden card wins 61. A search tree over its own turn: 47 to 51.
- Counting decks with few tries: the Corridor won 71 of 100 against the Wreckers at 400 tries and 58 to 60 at 2,000 to 4,000. A count that stands for Hard needs 2,000 at least.
- Letting Regular look further: guards who look one turn on win 45 of 100 against Hard, for 23 without. That is a second Hard.
- Mending Regular's two uneven pairings by one card (Corridor against Red Rite 35, Night Shift against Wreckers 65): some 130 swaps, and the best two made Hard worse.
- Heat that stays in the cell when the guards swap the card, for all: 88 of 100 opened cards were lies then. It lives on in the Night-Shift Archivist.
