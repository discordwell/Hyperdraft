import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: The rest of what the twelve strangers found. New: 1. Pokemon: a pull on your Active always means the Pokemon, and its Ability takes a press and a second one; an attack that Safeguard stops says 0 and why; Regular spends no card for nothing; the first match is Miraidon against Gardevoir. 2. Finance: every bill you see beforehand is played out by the rules, so a block no longer bills you for a Debt that dies with its Trader. 3. Yu-Gi-Oh!: the last blow cracks the loser's half of the court and their cards break one after another; Scapegoat works as it is printed. 4. All tables: a press on End turn is never lost, however soon after a card it comes, and on a phone a creature that already blocks can be sent to another attacker. 5. All of the second evening build is in it: the window that breaks in Nine Fires, Cats' patches, Clankers' first hand. Weak: 6. Five pairings in Nine Fires are still lopsided; new cards for them are being measured. 7. Nobody has listened to the nine sounds. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
