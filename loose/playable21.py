import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: Pokemon's six damage counters are laid out first and placed with one button. New: 1. Pokemon: Phantom Dive's counters (and Energy that comes several at once) go down with one press each, can be taken back, and one button places them; with a mouse, pressing an attack and then their Active attacks wherever on the card you press. 2. Finance: two Cash on your first day: with nothing to do on day 1 were 43 of 100 deals of Bull Run, now 1. 3. Minecraft: Lost Soul comes into the light and puts out the torch of its lane. 4. Decks closer to even on Hard: Kindling's worst pairing is 64 to 36 (before 79 to 21), Clankers' 57 to 43 (before 64 to 36). Weak: 5. On Hard Cats' Snack Rush beats Shadow Cats 76 of 100 and Magic's Jeskai Control wins 33; builders are at both. 6. Finance on Regular: Quick Money and Vulture Fund win about a third; a builder is at it. 7. Nine Fires: Shaman beats Rogue 68 of 109; a builder makes the decks even under a stronger Hard. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
