import subprocess, sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: New: 1. Depths: before you fire you see what may hit you back and what you may lose. 2. Yu-Gi-Oh!: beside each life stands what the monsters there can take, their attack shows what is still to come after this blow, and the last page draws both lives turn by turn. 3. Minecraft: Hard sees your strike coming and plans against it, and what you hold lights up every place it can reach. 4. Kindling: their turn is a quarter shorter, the bench shows how hard each creature would hit, and the last page shows who took each candle. 5. Finance: nine cards have a better idea (Monopoly takes rent from attackers, a dead Zombie Company bills them), and SCP's Press Conference puts both answers side by side. 6. In every game a second click on a card puts it back, the line at the top says who is thinking, and a restart of the site in the other side's turn forgets nothing. Weak: 7. A new build still ends a match when it changes that game's rules (being built now), and Nine Fires' decks are uneven in single pairings. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
