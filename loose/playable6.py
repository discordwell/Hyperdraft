import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: New: 1. Depths: the four fleets are even (each wins 47 to 54 of 100 on Hard, the worst pairing 41 to 59). A lost Drone now pays Aurora a Torpedo, depth charges cannot reach the Surface, and both Admirals are worth playing. 2. Clankers: seven cards have a better idea: Foundryman fetches a gun, Heavy Assembly attacks at once, nobody steals from a Drudge; every pairing is within 60 to 40. 3. On a phone a second quick tap never plays the card you lifted. 4. The computer's turn: you see what its last blow took from you before your own turn is called, and a torpedo hits when its number changes. 5. A deploy in the middle of your move no longer leaves the page at "is thinking". Weak: 6. In Finance two pairings of fifteen are still wide; the mend is being measured. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
