import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: Two games are closer fights now, and in Depths you see who can fire. New: 1. Depths: a gold edge marks a boat that can fire now, a sandglass one launched this turn; End turn says how many can still fire; on a phone a line says which tap does it; the bar says "They fire" when they do. 2. SCP: six of the eight decks have new cards; every pairing stands between 41 and 61 of 100 on Hard (before 28 to 83). 3. Finance: Old Money holds its own against Quick Money (44 of 100, before 26); five decks hold one other card. 4. What hurts you asks first in three more games: Mirror Maiden, Last Rites and Ring of the Hammer in Nine Fires, a Skinwalker in Minecraft, Groundhog in Finance. 5. Yu-Gi-Oh!: Hard could think without an end about a full table and would have stopped the site; it cannot any more. Weak: 6. In Finance Bear Raid still wins only 36 of 100 against Vulture Fund, and Regular plays two of the decks badly. 7. In Minecraft the Builder beats the Horrors 65 of 100, in Yu-Gi-Oh! Burn beats Goat Control 65 to 78; both are being mended. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
