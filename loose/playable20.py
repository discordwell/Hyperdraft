import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: What only goes back to a hand is no longer called dead. New: 1. Nine Fires: the last blow of a match can no longer break and be taken back (it did in about one match in eighty, and is live now). 2. Finance: a Debt taken today wears a lock and says when it can be paid back; one touch pays back one. 3. Minecraft, Finance, Magic, Yu-Gi-Oh!, Kindling: a card sent back to a hand wears an arrow and is told so (it wore the skull); in Minecraft a Bed about to fall wears the skull at last. 4. Yu-Gi-Oh!: on Hard no pairing of decks is worse than 59 to 41 (before 78 to 22). 5. The draft: a hand of ninjas no longer keeps the computer thinking for half a minute. Weak: 6. Finance: Bull Run, the first deck you are given, has nothing to do on day 1 in 43 of 100 deals; a builder is at it. 7. On Hard Cats' Snack Rush beats Shadow Cats 76 of 100, in Clankers Ethos beats Forge 64, Magic's Jeskai Control wins 33: builders are at all three. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
