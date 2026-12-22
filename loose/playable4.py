import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: New: 1. Depths: Hard is a much stronger captain (it wins 68 to 75 of 100 against the old Hard) and no longer sits on its cards. On a phone you pull a boat into a torpedo's way, a boat that cannot fire at something says why, and staying dark is chosen from two portholes. 2. Clankers: Hard plays its best turns on before it chooses, and knows which cards to keep in its opening hand. 3. The draft: your own AI can draft for you, build its deck and play the three matches, with one code. 4. Magic: of several cards each is chosen by a click and let go by another; when you win, the loser's half of the tapestry comes off the loom; fewer needless questions. 5. If a match goes on under cards that have changed, the board says so. 6. The site is back sooner after each deploy. Weak: 7. Nine Fires' decks are still uneven in single pairings (a Priest beats a Warrior eight times in ten), and the computer's turn takes too long to watch in every game; both are being mended. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
