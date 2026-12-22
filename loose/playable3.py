import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: New: 1. A match goes on after a new build, in every game and in the draft, from the board you left, even when its cards or rules have changed; the first one it holds for is the build after this. 2. Pokemon: all six decks can beat each other (none better than 59 of 100), and the computer thinks almost three times as fast. 3. Depths: three cards have a better idea, and no two fleets are further apart than 54 to 46. 4. SCP: at a curtain you see which monsters it could be, the last page opens the curtains nobody opened, and on a phone nothing covers the ways on. 5. Magic: what falls comes unwoven where it stands before the row closes. Kindling: the computer sends the right creature forward. 6. If the browser loses the picture of a board (a laptop that wakes up), it is painted again. Weak: 7. Nine Fires' decks are still uneven in single pairings (a Priest beats a Warrior eight times in ten). ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
