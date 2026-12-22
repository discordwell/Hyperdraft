import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: Hard plays like somebody who is awake. New: 1. In Pokemon, Yu-Gi-Oh! and Minecraft Hard takes nearly every win that lies on the table, and hardly ever ends its turn dead to what it could see (such wins taken: Pokemon 168 of 168, it was 146; Yu-Gi-Oh! 1052 of 1072, it was 816; Minecraft 116 of 119, it was 159 of 189 in other matches). 2. On a phone a quick second tap never plays the card you have just lifted; in Pokemon, Cats and Clankers it could. 3. Magic: Iroh's Demonstration, Three Steps Ahead and Insatiable Avarice did nothing whenever the other side could answer; now they do what you chose. 4. Your own AI weighs whole turns in Depths and no longer goes in circles in Finance's opening. Weak: 5. The same mend for Hard in Depths, Clankers, SCP and Finance is still being made; Magic's is done and comes next. 6. Five pairings in Nine Fires are lopsided; new cards are being measured. 7. Nobody has listened to the nine sounds. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
