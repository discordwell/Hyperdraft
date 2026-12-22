import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: In Nine Fires no deck is lost from the start. New: 1. All nine decks win 46 to 55 of 100 (4,290 matches, Hard on both sides); the five worst pairings stood at 67 to 73 and are now at 39 to 66. 2. The Moon Queen becomes a stone in your hearth when she dies; Everything Burns also melts their face-down stones; Open Heart gets cheaper with every enemy minion. 3. Twin Knives said "any target" and could never hit a hero: now it can, for 2. 4. Seven decks changed one card, and what their pages say was counted again. Weak: 5. Shaman beats Rogue 68 of 109. 6. Hard in Nine Fires still misses 4 of 10 wins it could see, the worst of the twelve games: being mended now. 7. In Depths the new Hard makes the Wolfpack too strong (about 66 of 100): being mended. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
