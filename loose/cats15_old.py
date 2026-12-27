import sys; sys.path[:0]=['~/wt/cats','~/wt/cats/tests/ai/cat_house']
import src.ai.cat_house.bot as B; B.Judge=lambda h: None
import test_bot as T
try: T.test_hard_does_not_give_points_away_that_cost_it_nothing(); print('passes with the old one: no good')
except AssertionError as e: print('fails with the old one, as it should')
