import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: Hard is awake in Finance and SCP too, and your own AI reads three more games. New: 1. Finance: Hard strikes when you are open (134 of 136 such turns, it was 83) and stops every loss it can see coming (78 of 78, it was 68). 2. SCP: Hard no longer walks into a loss that lies in plain sight (it stops 102 of 106, it was 80), and looks two rounds ahead instead of one. 3. Connect your own AI to Clankers and it is told of a win that nothing can stop: Haiku, the smallest model, beat Hard in 18 of 24. In SCP it reads the closed cells from what you have shown, in Depths it sees the volley that sinks it. Weak: 4. In Depths your own AI is only even with Hard (11 of 24); Magic and Yu-Gi-Oh! are not measured yet. 5. Nine Fires' Hard is the last one not mended this way, and a few of its pairings are lopsided: both are being worked on. 6. Whether the decks of Depths, SCP, Minecraft and Clankers are still even under the new Hard is being measured. 7. Nobody has listened to the nine sounds. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
