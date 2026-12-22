import sys; sys.path.insert(0,"~/wt/mtg"); import src.ai; src.ai.__path__.append('~/lab/sure-draft/old')
from src.ai.draft_old import player as O
import tests.draft.test_bot as T; T.Player=O.Player
for n in ("test_hard_takes_a_win_that_its_attack_on_paper_does_not_show","test_hard_stays_home_when_its_attack_leaves_it_dead"):
    try: getattr(T,n)(); print("old passes",n)
    except AssertionError as e: print("old fails",n)
