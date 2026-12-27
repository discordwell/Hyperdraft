import sys, pytest
import src.ai.mtg.port as P
P.placed = lambda game, seat: P._cursor(game)["people"][seat]["placed"]
sys.exit(pytest.main(["-q", "tests/table/test_mtg.py", "-k", "no_longer or nobody_is"]))
