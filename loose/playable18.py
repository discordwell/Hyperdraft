import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: You see the blow coming, and who it is meant for. New: 1. Nine Fires: beside the sword at your hero a small fire says how much one card lying open in their hearth can add. The dead you may call back are seen as cards, and on a phone a burn asks for its target at the first tap. 2. The draft: while a spell of theirs waits for your answer, a line shows what it is aimed at (it was drawn outside the window before). 3. Magic: every card of two full graveyards is in view and leaves the fight free; Izzet Lessons, the weakest deck, wins 43 of 100 (before 23). 4. Cats: while it is open who wins a trick, the ticket says what your win brings you and what their win does. 5. Minecraft: no pairing is worse than 58 to 42 on Hard (before 68 to 32). Kindling: a full shadow answers a click, and Lullaby has a painting of its own. Weak: 6. Magic's Jeskai Control wins only 34 of 100; a builder looks whether Hard plays slow decks badly. 7. Finance: Bear Raid loses 65 to 35 against Old Money and Vulture Fund; Yu-Gi-Oh!'s Goat Control still loses to Burn. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
