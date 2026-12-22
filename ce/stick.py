import os, sys; sys.path.insert(0, os.getcwd())
from tests.table.test_match import begin
from src.engine.steady import steady
from src.ai.core.fork import fork
m = begin("mtg", 1)
with steady(m.game.state):
    m.legal(); f = fork(m.game)
print("original", m.game.state.known, "| fork made meanwhile keeps", None if f.state.known is None else len(f.state.known), "answers for good")
