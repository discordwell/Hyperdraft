import sys, os; sys.path.insert(0, os.getcwd())
from src.table.game import Setup
from src.table.match import Match
import re
for game, decks in (("mtg", None), ("draft", ("UB", "BR"))):
    for seed in range(1, 7):
        if decks is None:
            from src.table.games.mtg import GAME
            decks = tuple(d.id for d in GAME.decks()[:2])
        m = Match("a"*16, Setup(game, decks, seed % 2, "hard", seed))
        b = m.board(seat=m.you)
        print(game, seed, b["step"], b["active"], (b["ask"] or {}).get("kind"), (b["ask"] or {}).get("prompt"))
