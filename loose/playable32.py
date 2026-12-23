import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: The last build of the morning. New: 1. Nine Fires: what they play stands as a lit pane before their half of the window, no longer over your own hero, and that same pane acts; their burning takes 0.6 seconds instead of 2.3; "End turn" and "Burn a card" are carved in the stone, and numbers and names have letters of their own. 2. Yu-Gi-Oh!: a card is seen once, from the hand to its hollow or the graveyard; a storm lifts what lies there. 3. The draft: what is thrown at you is gone as it lands and your lamp jumps; a creature that steps out to fight keeps its painting. 4. Pokemon: a coin falls first, cameras flash last. 5. Yu-Gi-Oh!, Finance, Nine Fires and Kindling need a third to two thirds less work for each picture and look the same. Weak: 6. Nobody here can hear the sounds or see it on a graphics card: Minecraft, and their turn in Nine Fires, are the ones to look at. 7. A new card of theirs stands about 2.3 seconds in most games. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
