import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: New: 1. SCP: new decks, and on Hard every pairing can be won from both sides; Hard judges a position far better. 2. Magic: half as many stops in their turn, names under the creatures, stops on the phone too, and Hard keeps its blockers when it is nearly dead. 3. Depths and Yu-Gi-Oh! say beforehand what may hit you: Depths before you fire, Yu-Gi-Oh! beside each life. 4. Minecraft: Hard sees your strike coming, what you hold lights up every place it can reach, and on a phone the cards lie free. 5. Kindling: their turn is a quarter shorter, the bench shows how hard each creature would hit; Finance: nine cards have a better idea. 6. In every game a second click on a card puts it back, and a restart of the site in the other side's turn forgets nothing. Weak: 7. A new build still ends a match when it changes that game's rules (being built now), and Nine Fires' decks are uneven in single pairings. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
