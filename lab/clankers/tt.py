import lite, sys, time
sys.path.insert(0,'~/wt/clankers')
import src.table.game as G; G.GAME_IDS=('clankers',)
from tests.table import test_match as T
for f in (T.test_a_preview_is_what_happens,T.test_undo_gives_back_the_board_and_the_same_future,T.test_a_match_is_its_setup_and_its_moves,T.test_steps_only_grow_and_each_has_a_board):
    t=time.time(); f('clankers'); print(f.__name__, round(time.time()-t,2))
