"""Hearthstone's random effects draw from the game state's RNG, never from the global `random`.

A seeded game then replays the same in any process, and a bot's re-deal, which
replaces `state._rng`, changes every random effect that follows it.

Run as a module, this file plays the replay cases and writes their digests to a file:
    python3 -m tests.test_hearthstone_rng <out.json> <rng seed offset> <perturbation>
"""
from __future__ import annotations

import ast
import asyncio
import json
import os
import random
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
CASES = 20
HALF_TURNS = 40


def test_no_hearthstone_module_imports_random():
    paths = sorted(REPO.glob("src/engine/hearthstone_*.py")) + sorted(REPO.glob("src/cards/hearthstone/*.py"))
    imports = []
    for path in paths:
        for node in ast.walk(ast.parse(path.read_text())):
            if isinstance(node, ast.Import):
                imports += [f"{path.relative_to(REPO)}:{node.lineno} import {a.name}" + (f" as {a.asname}" if a.asname else "")
                            for a in node.names if a.name == "random"]
            elif isinstance(node, ast.ImportFrom) and node.module == "random":
                imports.append(f"{path.relative_to(REPO)}:{node.lineno} from random import ...")

    assert paths
    assert imports == []


def _ragnaros_position():
    """Ragnaros the Firelord on P1's battlefield; three minions on P2's."""
    from src.cards.hearthstone.classic import BOULDERFIST_OGRE, CHILLWIND_YETI, RAGNAROS_THE_FIRELORD, WISP
    from src.cards.hearthstone.hero_powers import HERO_POWERS
    from src.cards.hearthstone.heroes import HEROES
    from src.engine.game import Game
    from src.engine.types import ZoneType

    game = Game(mode="hearthstone")
    p1 = game.add_player("Player1", life=30)
    p2 = game.add_player("Player2", life=30)
    game.setup_hearthstone_player(p1, HEROES["Mage"], HERO_POWERS["Mage"])
    game.setup_hearthstone_player(p2, HEROES["Warrior"], HERO_POWERS["Warrior"])

    def put(card, owner):
        return game.create_object(name=card.name, owner_id=owner.id, zone=ZoneType.BATTLEFIELD,
                                  characteristics=card.characteristics, card_def=card).id

    ragnaros = put(RAGNAROS_THE_FIRELORD, p1)
    targets = [p2.hero_id] + [put(card, p2) for card in (CHILLWIND_YETI, BOULDERFIST_OGRE, WISP)]
    return game, p1, ragnaros, targets


def _ragnaros_hit(state_seed: int, global_seed: int) -> int:
    """Index in [P2's hero, minion 1, 2, 3] of what Ragnaros hits at the end of P1's turn."""
    from src.engine.turn_state import _get_rng
    from src.engine.types import Event, EventType

    game, p1, ragnaros, targets = _ragnaros_position()
    _get_rng(game.state)
    game.state._rng = random.Random(state_seed)
    random.seed(global_seed)
    game.emit(Event(type=EventType.TURN_END, payload={"player": p1.id}, source="test"))
    hits = [e.payload["target"] for e in game.state.event_log
            if e.type == EventType.DAMAGE and e.source == ragnaros and e.payload.get("amount") == 8]
    assert len(hits) == 1
    return targets.index(hits[0])


def test_a_card_draws_from_the_state_rng_when_it_fires():
    saved = random.getstate()
    try:
        first = [_ragnaros_hit(a, 1000 + a) for a in range(20)]
        second = [_ragnaros_hit(a, 5000 + a) for a in range(20)]
    finally:
        random.setstate(saved)

    followed_the_global_seed = [a for a in range(20) if first[a] != second[a]]
    assert followed_the_global_seed == [], f"hits {first} vs {second}"
    assert len(set(first)) >= 2


async def _play_case(case: int, rng_offset: int, perturbation: int) -> list[str]:
    """Case ``case``: seed ``case + 1``, class decks ``case % 9`` against ``(case + 4) % 9``,
    both seats on the legacy bot at ``ultra``, ``state.rng_seed`` the seed plus ``rng_offset``.

    The library shuffles and the first-player shuffle still draw from the global
    `random` (they live in `game.py` and `mode_adapter.py`), so it is seeded with
    the case seed for setup, then reseeded with ``perturbation``: what follows must
    depend only on ``state.rng_seed``. Returns ``state_digest`` after each half-turn.
    """
    from src.ai.core.fork import state_digest
    from src.ai.hearthstone_adapter import HearthstoneAIAdapter
    from src.cards.hearthstone.decks import HEARTHSTONE_DECKS
    from src.cards.hearthstone.hero_powers import HERO_POWERS
    from src.cards.hearthstone.heroes import HEROES
    from src.engine.game import Game

    classes = list(HEARTHSTONE_DECKS)
    first, second = classes[case % len(classes)], classes[(case + 4) % len(classes)]
    seed = case + 1
    random.seed(seed)
    game = Game(mode="hearthstone")
    game.state.rng_seed = seed + rng_offset
    p1, p2 = game.add_player("P1", life=30), game.add_player("P2", life=30)
    game.setup_hearthstone_player(p1, HEROES[first], HERO_POWERS[first])
    game.setup_hearthstone_player(p2, HEROES[second], HERO_POWERS[second])
    for card in HEARTHSTONE_DECKS[first]:
        game.add_card_to_library(p1.id, card)
    for card in HEARTHSTONE_DECKS[second]:
        game.add_card_to_library(p2.id, card)
    game.shuffle_library(p1.id)
    game.shuffle_library(p2.id)
    game.turn_manager.hearthstone_ai_handler = HearthstoneAIAdapter(difficulty="ultra")
    game.turn_manager.ai_players = {p1.id, p2.id}
    game.get_mulligan_decision = lambda pid, hand, count: True
    await game.start_game()
    if not game.state.active_player:
        game.state.active_player = p1.id
    random.seed(perturbation)

    digests = []
    for _ in range(HALF_TURNS):
        if game.is_game_over():
            break
        await game.turn_manager.run_turn()
        digests.append(state_digest(game))
    return digests


def _write_cases(out: str, rng_offset: int, perturbation: int) -> None:
    cases = [asyncio.run(_play_case(case, rng_offset, perturbation)) for case in range(CASES)]
    Path(out).write_text(json.dumps(cases))


def test_seeded_games_replay_identically_in_two_processes(tmp_path):
    runs = {"A": ("1", 0, 1001), "B": ("2", 0, 2002), "C": ("1", 10_000, 1001)}
    procs = {
        name: subprocess.Popen(
            [sys.executable, "-m", "tests.test_hearthstone_rng", str(tmp_path / f"{name}.json"), str(offset), str(perturbation)],
            cwd=REPO, env={**os.environ, "PYTHONPATH": str(REPO), "PYTHONHASHSEED": hash_seed},
            stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True,
        )
        for name, (hash_seed, offset, perturbation) in runs.items()
    }
    for name, proc in procs.items():
        _, err = proc.communicate(timeout=600)
        assert proc.returncode == 0, f"run {name} failed:\n{err[-3000:]}"
    a, b, c = (json.loads((tmp_path / f"{name}.json").read_text()) for name in "ABC")

    a_differs_from_b = [i for i in range(CASES) if a[i] != b[i]]
    c_differs_from_a = [i for i in range(CASES) if c[i] != a[i]]
    assert not a_differs_from_b and c_differs_from_a, (
        f"A and B differ in cases {a_differs_from_b}; C differs from A in cases {c_differs_from_a}"
    )


if __name__ == "__main__":
    _write_cases(sys.argv[1], int(sys.argv[2]), int(sys.argv[3]))
