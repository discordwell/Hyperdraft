"""Finance's planner bot (``src/ai/finance/bot.py``).

- The same view, the same choice (CORE-3's test on Finance): the Hard bot gets one action from one bot seed in two
  true states with one view: the opponent's hand swapped with its library; and the opponent's staged Dark Pool
  Order swapped for another of its list.
- A seeded Hard game against ``random`` and one against ``legacy``, through the registry, finish with no error.
- Replay: one seeded ``hard`` against ``random`` game in two interpreters under different ``PYTHONHASHSEED`` values
  gives one digest of its event log.
"""
from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

from src.ai.core.bench import Meter
from src.ai.core.fork import fork
from src.ai.core.seeds import bot_rng
from src.ai.finance import registry as R
from src.ai.finance.bot import Bot
from src.ai.finance.port import ENGINE_PORT, PORT, is_dark_pool_order
from src.engine import finance
from src.engine.types import ZoneType

REPO = Path(__file__).resolve().parents[3]


def _at_main(seed: int, deck_a: str, deck_b: str, turn: int):
    match = R.build_match(seed, deck_a, deck_b, R.BOTS["random"](seed, ""), R.BOTS["random"](seed + 1, ""))
    game, bots = match.game, match.bots
    while not (game.state.turn_number >= turn and ENGINE_PORT.decision(game).kind == "main"):
        d = ENGINE_PORT.decision(game)
        assert ENGINE_PORT.apply(game, bots[d.seat].decide(game, d, ENGINE_PORT)).ok
    return game


def _ask(game, seed: int):
    d = PORT.decision(game)
    assert len([a for a in PORT.legal(game, d) if a.disabled_reason is None]) >= 2
    return Bot(d.seat, "hard", bot_rng(seed)).decide(game, d, PORT).id


def test_the_same_view_gets_the_same_choice_with_the_opponents_hand_and_library_swapped():
    game = _at_main(61, "FINA_quant", "FINA_high_frequency", 6)
    seat = PORT.decision(game).seat
    opp = next(pid for pid in game.state.players if pid != seat)
    other = fork(game)
    hand = other.state.zones[f"hand_{opp}"].objects
    library = other.state.zones[f"library_{opp}"].objects
    names = other.state.objects
    j = next(j for j, oid in enumerate(library) if names[oid].name != names[hand[0]].name)
    hand[0], library[j] = library[j], hand[0]
    names[hand[0]].zone, names[library[j]].zone = ZoneType.HAND, ZoneType.LIBRARY
    assert PORT.view(game, seat) == PORT.view(other, seat)
    for seed in range(2):
        assert _ask(game, seed) == _ask(other, seed)


def test_the_same_view_gets_the_same_choice_with_the_opponents_staged_order_swapped():
    game = _at_main(62, "FINA_quant", "FINA_dark_arbitrage", 7)
    seat = PORT.decision(game).seat
    opp = next(pid for pid in game.state.players if pid != seat)
    objects = game.state.objects
    orders = [(key, oid) for key in (f"hand_{opp}", f"library_{opp}") for oid in game.state.zones[key].objects
              if is_dark_pool_order(objects[oid])]
    first = orders[0]
    second = next(o for o in orders[1:] if objects[o[1]].name != objects[first[1]].name)
    a = fork(game)
    for copy, (key, oid) in ((a, first),):
        copy.state.zones[key].objects.remove(oid)
        copy.state.objects[oid].zone = ZoneType.EXILE
        finance.set_dark_pool(copy.state, oid)
    b = fork(a)
    key, oid = second
    zone = b.state.zones[key].objects
    zone[zone.index(oid)] = first[1]
    b.state.objects[first[1]].zone, b.state.objects[oid].zone = b.state.zones[key].type, ZoneType.EXILE
    finance.set_dark_pool(b.state, oid)
    assert PORT.facts(a)["dark_pool"] != PORT.facts(b)["dark_pool"]
    assert PORT.view(a, seat) == PORT.view(b, seat)
    for seed in range(2):
        assert _ask(a, seed) == _ask(b, seed)


def _meter():
    return Meter(["a", "b"], {"a": [], "b": []})


def test_a_hard_game_against_random_and_one_against_legacy_finish():
    for other, seed in (("random", 3), ("legacy", 4)):
        match = R.build_match(seed, "FINA_derivatives", "FINM_risk_hedge", R.BOTS["hard"](seed, ""),
                              R.BOTS[other](seed + 1, ""))
        played = R.play(match, R.CAPS, _meter())
        assert played.cause == "bankruptcy" or played.cause.startswith(("monopoly", "win")), played


CHILD = r'''
import sys
from src.ai.core.bench import Meter
from src.ai.finance import registry as R
match = R.build_match(int(sys.argv[1]), "FINA_quant", "FINA_high_frequency", R.BOTS["hard"](7, ""), R.BOTS["random"](8, ""))
played = R.play(match, R.CAPS, Meter(["a", "b"], {"a": [], "b": []}))
print(played.winner, played.turns, R.digest(match))
'''


def _digest(seed: int, hash_seed: str) -> str:
    env = dict(os.environ, PYTHONHASHSEED=hash_seed, PYTHONPATH=str(REPO))
    proc = subprocess.run([sys.executable, "-c", CHILD, str(seed)], cwd=REPO, env=env, capture_output=True, text=True,
                          timeout=900)
    assert proc.returncode == 0, proc.stderr[-3000:]
    return proc.stdout.strip().splitlines()[-1]


def test_a_hard_game_replays_under_two_hash_seeds():
    first, second = _digest(71, "1"), _digest(71, "2")
    print("\nhard against random, seed 71:", first, "|", second)
    assert first == second
