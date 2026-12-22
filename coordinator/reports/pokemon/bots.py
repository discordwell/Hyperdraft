"""Bots for scripts/yardstick.py: `yardstick pokemon hard bots.py:first` etc."""
import json, os
from src.ai.core.seeds import bot_rng
from src.ai.pokemon.bot import Bot, EFFORTS
from src.ai.pokemon.value import Value, first_weights
from src.ai.pokemon.search import Effort
QUICK = Effort(worlds=2, width=5, nodes=250, ends=2, reply_width=2, reply_nodes=60)
def _of(weights, effort=QUICK):
    v = Value(weights)
    return lambda seed, deck: lambda seat: Bot(seat, "hard", bot_rng(seed), v, effort)
def first(seed, deck): return _of(first_weights())(seed, deck)
_kept = {}
def _file(p):
    if p not in _kept: _kept[p] = Value(json.loads(open(p).read()))
    return _kept[p]
def fitted(seed, deck):
    v = _file(os.environ.get("PKM_W", "~/wt/pokemon/src/ai/pokemon/weights.json"))
    return lambda seat: Bot(seat, "hard", bot_rng(seed), v, QUICK)
def other(seed, deck):
    v = _file(os.environ["PKM_W2"])
    return lambda seat: Bot(seat, "hard", bot_rng(seed), v, QUICK)
import dataclasses
def _ahead(n):
    e = dataclasses.replace(QUICK, ahead=n)
    v = Value(first_weights())
    return lambda seed, deck: lambda seat: Bot(seat, "hard", bot_rng(seed), v, e)
ahead2, ahead3, ahead5, ahead99 = _ahead(2), _ahead(3), _ahead(5), _ahead(99)
