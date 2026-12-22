import json
from src.table.game import Setup, table_game
from src.table.match import Match
for game in ('hearthstone', 'minecraft', 'kindling'):
    r = table_game(game); you, foe = r.first_match(); m = Match('0'*16, Setup(game, (you, foe), 0, 'regular', 3, {}, None))
    c = [c for c in m.steps[-1].board['cards'].values() if len(c) > 5]
    print(game, json.dumps(max(c, key=len))[:900])
