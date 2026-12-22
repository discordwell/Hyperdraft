import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: Hard is awake in four more games. New: 1. Depths: Hard sinks your Flagship in a turn when it can (220 of 222 such turns, it was 167), no longer leaves its own to boats that lie in sight, and beats the Hard you know 60 to 40. 2. Clankers: it takes a win of several steps and keeps robots home when it must (241 of 244, it was 211). 3. Magic and the draft: it takes 208 of 228, it was 187, and answers in seconds on a full board, where one move could take minutes. 4. Your own AI is no longer told that a card is gone when it only may be. Weak: 5. In Clankers and Magic the new Hard wins no more matches against the old one than half: it only stops giving them away in plain sight. 6. SCP and Finance are still being counted; five pairings in Nine Fires are lopsided and wait for new cards. 7. Nobody has listened to the nine sounds. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
