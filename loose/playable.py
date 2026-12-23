p='$LEAD/STATUS.md'
L=open(p).read().split('\n')
assert L[0].startswith('PLAYABLE: cards/main e3860a8355036e2a50f7b47a96ab5cf2945b80ae')
L[0]=("PLAYABLE: cards/main fa5fe4d2738d4aeb9de4819c561026a697b34d9e: New: "
"1. Nine Fires' Hard is a far better player: it tries whole turns out before it takes one and beats Regular 88 times in 100; an empty deck gives you your oldest stone back, and before you play into a face-down trap you see which ones it could be and what each would do. "
"2. A card says why it cannot go where you hold it, nothing is played by an accidental double click, and End turn answers while your last blow is still being shown. "
"3. Depths has a door that is the sea itself, a wiki, and a Flagship that breaks and goes down; every attack in Pokemon strikes in its own way; Clankers' workshops show holes and smoke where they were hit. "
"4. Magic's three weakest decks, Minecraft, Kindling, Yu-Gi-Oh! and SCP have better cards or better opponents; Magic's introduction plays through (it froze the page of a new player after a minute and a half). "
"5. Pages load quicker, and no board slides to one side on a phone any more. "
"Weak: 6. Nine Fires' decks are still uneven. "
"7. In SCP on a phone the large picture of a card you have tapped covers End turn until you tap elsewhere. "
"(Takes the place of e3860a835, which has the frozen introduction. Ran after: 679 of 680 server and table tests pass or are skipped as always; test_guest.py::test_a_game_with_a_search_of_its_own_is_asked_for_its_odds fails on the busy test machines, where a search of one second does not get far enough, and passes by itself. All 808 client tests pass. Whole matches with a real pointer: Magic, Minecraft and Clankers on the desk, Magic and Cats on the phone; 40 moves of Finance and 30 of Pokemon on the phone; 10 of SCP on the phone, where End turn was covered once as in 7. Magic's introduction read in a fresh browser and left open two minutes, desk and phone: the page answers at once. Server looked at up to 8e66776fa, its finding mended in d3b8c3f7f, nothing in src/server changed since. 17 names gone, nearly all of them lines with new words: the SCP deck The Wreckers is now called The Wrecking Crew, and Rogue's power Draw Steel became another one; no card is gone.)")
open(p,'w').write('\n'.join(L))
