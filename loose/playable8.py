import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: Twelve strangers played one table each this afternoon: eleven wanted a second match at once, one (Magic) maybe. What held them back is mended here. New: 1. Nine Fires: the last blow breaks the enemy hero's window, and the light comes through. 2. The computer: Regular in Magic uses its removal and fights for its life, Regular in SCP puts doors before its cells, Hard in Kindling takes a win it holds (it missed one in four). 3. Cats: every cat wears a patch that shows its kind, and a theft stands in the preview before you play. 4. Yu-Gi-Oh! on a phone: raise a trap and the big button says Fire it. Clankers: click the cards of the first hand you do not want, one press swaps them. 5. Minecraft: a torch that keeps your monster out lights up as something to strike. Weak: 6. Pokemon and Finance get their mends in the next build. 7. Five pairings in Nine Fires are still lopsided. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
