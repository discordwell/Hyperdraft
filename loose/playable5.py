import sys
from pathlib import Path
sha, checks = sys.argv[1], sys.argv[2]
line = f"""PLAYABLE: cards/main {sha}: New: 1. The computer's turn is told in about half the time in every game (before 5 to 17 seconds, now 3 to 11, and 2 to 9 once you know its cards). What hits you or kills something of yours still has the most time; small things go by. 2. Nine Fires: all nine decks win 44 to 59 of 100 against each other on Hard, where the best won nine of ten this morning. The Paladin's candles pay for its power, The Moon Queen gets cheaper with every Ember, the Druid's power grows stones, the Warrior's forge feeds itself, and whoever starts holds four cards. 3. The draft's door: "My AI drafts and plays, I watch" shows you every pick, its deck and its matches. 4. A link to watch no longer lets anybody else sit in your AI's seat. 5. Everything of 43da18592. Weak: 6. In Nine Fires a few single pairings still stand near 74 of 100. 7. On Hard, Depths, SCP and Finance still think up to 5 seconds before their turn. ({checks})"""
p = Path.home()/'coordinator/STATUS.md'; L = p.read_text().split('\n')
i = next(i for i,l in enumerate(L) if l.startswith('PLAYABLE:')); L[i] = line
p.write_text('\n'.join(L)); print(len(line))
