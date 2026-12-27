# the name of the first card of the other hand stands somewhere on the board: does the test see it?
import sys
from tests.table import test_what_a_match_promises as T
from src.table.match import Match
true = Match.board
def leaky(self, game=None, *a, **k):
    b = true(self, *( (game,) if game is not None else ()), *a, **k); g = game if game is not None else self.now.game
    foe = next(s for s in ("p1", "p2") if s != self.you) if self.you in ("p1", "p2") else None
    try: full = self.rules.board(g, [x for x in self.seats if x != self.you][0] if hasattr(self, "seats") else foe)
    except Exception: full = self.rules.board(g, foe or ("thieves" if self.you == "guards" else "guards"))
    hand = full["you"].get("hand") or []
    return {**b, "slip": full["cards"][hand[0]].get("name") if hand and hand[0] in full["cards"] else None}
Match.board = leaky
for g in T.GAMES:
    try: T.test_a_board_is_the_same_in_every_deal_of_what_is_hidden(g); print(g, "GREEN")
    except AssertionError: print(g, "red")
    except Exception as e: print(g, "?", type(e).__name__, str(e)[:80])
