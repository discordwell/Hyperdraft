import sys; sys.path.insert(0, '.')
from collections import Counter
from src.table.games import *
from src.table import games
from src.table.game import Setup
import importlib
for g in 'hearthstone mtg draft yugioh cats pokemon depths kindling scp finance minecraft clankers'.split():
    try:
        G = importlib.import_module(f'src.table.games.{g}').GAME
        a, b = G.first_match()
        d = G.deal(Setup(game=g, decks=(a, b), you=0, level='regular', seed=7))
        game = d.game if hasattr(d, 'game') else d[0]
        dec = G.port.decision(game); acts = G.hand.legal(game, dec)
        print(g, dec.seat, dec.kind, dict(Counter((x.kind, 'src' if x.source else '-', 'to' if x.targets else '-') for x in acts)), [x.label[:60] for x in acts[:3]])
    except Exception as e:
        print(g, 'ERR', repr(e)[:200])
