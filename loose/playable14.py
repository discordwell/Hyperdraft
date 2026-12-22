import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: Hard in Nine Fires takes the win that lies there. New: 1. Hard in Nine Fires missed a third of the wins it could see, the worst of the twelve games; in fresh matches it now takes 80 of 82 (it was 66 of 98), and stops 114 of 123 last blows it can see coming (it was 90 of 103). 2. It beats the Hard you know 57 to 43 (602 matches) and thinks no longer. 3. Connect your own AI there and a win that nothing can stop is told first. With this, Hard takes the wins it can see in all twelve games. Weak: 4. In Depths the new Hard makes the Wolfpack too strong, in Minecraft the Builder beats the Horrors 68 of 100, in Finance a few pairings lean: all three are being mended. 5. In Nine Fires Shaman beats Rogue 68 of 109. 6. Nobody has listened to the nine sounds. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
