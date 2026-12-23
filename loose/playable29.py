import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: The blow alone changes the number, in every game. New: 1. What a move will do stands small beside the number while you aim and until it lands; the number itself changes once, when it is hit (it used to jump down, up again and down). 2. Cats: theirs come over the hedge, and two fight large in the middle of the garden. 3. Magic: every creature is sewn on light cloth and stands large while there is room; what they play is one card, clear of your life. 4. Pokemon: the painting of the two Active Pokemon fills the whole card, with the attacks as bands on it. 5. Clankers: a crowd sets out one by one and strikes faster and faster; the losing side goes down on its knees. Minecraft: a Creeper is gone in its own blast. 6. Yu-Gi-Oh!: Pot of Greed is out of all five decks, each holds a card with a choice instead; Nine Fires: Smoke Drinker is 1/3. Weak: 7. The last page is the same paper sheet in every game (each gets its own picture now), and a card of theirs still stands still too long in some. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
