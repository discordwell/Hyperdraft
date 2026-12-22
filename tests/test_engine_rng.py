"""The shared engine's random draws come from the game's own RNG, never from the global `random`.

`turn_state._get_rng(state)` is that RNG: `random.Random(state.rng_seed)`, or, with
no seed, one seeded by a single draw from the global `random` the first time the
state needs it. Every library shuffle in `Game` and the shared engine files reads it,
so a seeded game deals the same in any process, and a fork re-dealt by
`fork.redeal_pools` shuffles from the RNG the re-deal gave it.

Run as a module, this file plays the replay cases and writes their digests to a file:
    python3 -m tests.test_engine_rng <out.json> <rng seed offset> <global seed>
"""
from __future__ import annotations

import ast
import asyncio
import hashlib
import json
import os
import random
import subprocess
import sys
from pathlib import Path

from src.engine.turn_state import _get_rng
from src.engine.types import Event, EventType, GameState, ZoneType

REPO = Path(__file__).resolve().parents[1]
VALUES = 20
CASES = 8
TURNS = 10

# The shared engine files whose random draws this file holds to the state's RNG.
SHARED_ENGINE_FILES = (
    "src/engine/game.py",
    "src/engine/turn_state.py",
    "src/engine/turn.py",
    "src/engine/library_search.py",
    "src/engine/lander.py",
    "src/engine/replacements.py",
    "src/engine/pipeline/handlers/library.py",
)


# --- Step 1: an unseeded state's RNG ---------------------------------------

def _ten_draws_after_global_seed(global_seed: int) -> list[float]:
    random.seed(global_seed)
    state = GameState()
    return [_get_rng(state).random() for _ in range(10)]


def test_an_unseeded_state_follows_the_global_seed_at_first_use():
    saved = random.getstate()
    try:
        first = _ten_draws_after_global_seed(11)
        again = _ten_draws_after_global_seed(11)
        other = _ten_draws_after_global_seed(12)

        random.seed(11)
        state = GameState()
        rng = _get_rng(state)
        head = [rng.random() for _ in range(5)]
        random.seed(99)
        random.random()
        tail = [_get_rng(state).random() for _ in range(5)]
    finally:
        random.setstate(saved)

    assert first == again
    assert first != other
    assert head + tail == first


def test_a_seeded_state_ignores_the_global_seed():
    saved = random.getstate()
    try:
        draws = []
        for global_seed in (1, 2):
            random.seed(global_seed)
            state = GameState()
            state.rng_seed = 5
            draws.append([_get_rng(state).random() for _ in range(10)])
    finally:
        random.setstate(saved)

    reference = random.Random(5)
    assert draws[0] == draws[1] == [reference.random() for _ in range(10)]


# --- Step 2: each shuffle site reads the state's RNG ------------------------

def _served_deck(index: int = 0):
    from src.cards import ALL_CARDS
    from src.decks.deck import load_deck
    from src.decks.served import ALL_DECKS

    return load_deck(ALL_CARDS, list(ALL_DECKS.values())[index])


def _card(name: str):
    from src.cards import ALL_CARDS

    return ALL_CARDS[name]


def _dealt_game(rng_seed: int):
    """A Magic game whose first seat holds served deck 0, unshuffled; the seed set before any card."""
    from src.engine.game import Game

    game = Game()
    game.state.rng_seed = rng_seed
    seat = game.add_player("P1").id
    game.add_player("P2")
    for card in _served_deck():
        game.add_card_to_library(seat, card)
    return game, seat


def _names(game, zone_key: str) -> list[str]:
    return [game.state.objects[oid].name for oid in game.state.zones[zone_key].objects]


def _assert_follows_the_state_rng(site) -> None:
    """``site(a, global_seed)`` builds a position with the state RNG set from ``a``, seeds the
    global ``random`` with ``global_seed``, applies the site and returns card names in order.
    Over 20 values of ``a`` the order must not move with the global seed, and must vary."""
    saved = random.getstate()
    try:
        first = [site(a, 1000 + a) for a in range(VALUES)]
        second = [site(a, 5000 + a) for a in range(VALUES)]
    finally:
        random.setstate(saved)

    followed_the_global_seed = [a for a in range(VALUES) if first[a] != second[a]]
    assert followed_the_global_seed == []
    assert len({tuple(order) for order in first}) >= 2


def test_shuffle_library_draws_from_the_state_rng():
    def site(a, global_seed):
        game, seat = _dealt_game(a)
        random.seed(global_seed)
        game.shuffle_library(seat)
        return _names(game, f"library_{seat}")

    _assert_follows_the_state_rng(site)


def test_a_mulligan_shuffles_the_hand_back_with_the_state_rng():
    def site(a, global_seed):
        game, seat = _dealt_game(a)
        game.draw_cards(seat, 7)
        random.seed(global_seed)
        game._shuffle_hand_into_library(seat)
        assert game.state.zones[f"hand_{seat}"].objects == []
        return _names(game, f"library_{seat}")

    _assert_follows_the_state_rng(site)


def test_a_library_search_shuffles_with_the_state_rng():
    def site(a, global_seed):
        game, seat = _dealt_game(a)
        random.seed(global_seed)
        game.emit(Event(type=EventType.SEARCH_LIBRARY, payload={
            "player": seat, "filter": "basic_land", "destination": "hand", "shuffle_after": True,
        }))
        choice = game.state.pending_choice
        assert choice is not None and choice.choice_type == "library_search"
        ok, error, _ = game.submit_choice(choice.id, seat, [choice.options[0]])
        assert ok, error
        assert _names(game, f"hand_{seat}") in (["Island"], ["Plains"])
        return _names(game, f"library_{seat}")

    _assert_follows_the_state_rng(site)


def test_a_lander_search_shuffles_with_the_state_rng():
    from src.engine.lander import make_lander_search_event

    def site(a, global_seed):
        game, seat = _dealt_game(a)
        random.seed(global_seed)
        game.emit(make_lander_search_event(seat))
        assert _names(game, "battlefield") in (["Island"], ["Plains"])
        return _names(game, f"library_{seat}")

    _assert_follows_the_state_rng(site)


def test_progenitus_is_shuffled_into_its_library_with_the_state_rng():
    def site(a, global_seed):
        game, seat = _dealt_game(a)
        progenitus = _card("Progenitus")
        obj = game.create_object(name=progenitus.name, owner_id=seat, zone=ZoneType.BATTLEFIELD,
                                 characteristics=progenitus.characteristics, card_def=progenitus)
        random.seed(global_seed)
        game.destroy(obj.id)
        library = _names(game, f"library_{seat}")
        assert obj.zone == ZoneType.LIBRARY and library.count("Progenitus") == 1
        return library

    _assert_follows_the_state_rng(site)


def test_discover_bottoms_its_misses_with_the_state_rng():
    misses = ["Plains", "Island", "Swamp", "Mountain", "Forest"]

    def site(a, global_seed):
        game, seat = _dealt_game(a)
        game.add_card_to_library(seat, _card("Lightning Bolt"))
        for name in reversed(misses):
            game.add_card_to_library(seat, _card(name))
        assert _names(game, f"library_{seat}")[:6] == misses + ["Lightning Bolt"]
        random.seed(global_seed)
        game.emit(Event(type=EventType.DISCOVER, payload={"player": seat, "value": 3}))
        choice = game.state.pending_choice
        assert choice is not None and choice.choice_type == "discover_cast_or_hand"
        ok, error, _ = game.submit_choice(choice.id, seat, ["hand"])
        assert ok, error
        assert _names(game, f"hand_{seat}") == ["Lightning Bolt"]
        bottom = _names(game, f"library_{seat}")[-len(misses):]
        assert sorted(bottom) == sorted(misses)
        return bottom

    _assert_follows_the_state_rng(site)


def test_a_redealt_fork_shuffles_from_its_own_rng():
    """`redeal_pools` gives a fork its own RNG: the fork's next shuffle depends on the re-deal's
    seed alone, and the true game's library and RNG are untouched."""
    from src.ai.core.fork import fork, redeal_pools
    from src.engine.game import Game

    game = Game()
    game.state.rng_seed = 7
    seat, opponent = game.add_player("P1").id, game.add_player("P2").id
    for pid, deck in ((seat, 0), (opponent, 3)):
        for card in _served_deck(deck):
            game.add_card_to_library(pid, card)
        game.shuffle_library(pid)
        game.draw_cards(pid, 7)
    true_library = _names(game, f"library_{opponent}")
    true_rng = _get_rng(game.state).getstate()

    def site(r, global_seed):
        world = fork(game)
        redeal_pools(world, seat, random.Random(r), [[f"library_{seat}"], [f"hand_{opponent}", f"library_{opponent}"]])
        random.seed(global_seed)
        world.shuffle_library(opponent)
        return _names(world, f"library_{opponent}")

    _assert_follows_the_state_rng(site)
    assert _names(game, f"library_{opponent}") == true_library
    assert _get_rng(game.state).getstate() == true_rng


def _global_random_reads(rel: str) -> list[str]:
    """Every attribute read on the `random` module, or a name it is imported as, other than
    `random.Random`, as "<file> <enclosing function> <name>.<attribute>"; and each `from random import`."""
    tree = ast.parse((REPO / rel).read_text())
    aliases = {a.asname or a.name for node in ast.walk(tree) if isinstance(node, ast.Import)
               for a in node.names if a.name == "random"}
    reads = [f"{rel} from random import" for node in ast.walk(tree)
             if isinstance(node, ast.ImportFrom) and node.module == "random"]

    def visit(node: ast.AST, scope: str) -> None:
        for child in ast.iter_child_nodes(node):
            inner = child.name if isinstance(child, (ast.FunctionDef, ast.AsyncFunctionDef)) else scope
            if (isinstance(child, ast.Attribute) and isinstance(child.value, ast.Name)
                    and child.value.id in aliases and child.attr != "Random"):
                reads.append(f"{rel} {inner} {child.value.id}.{child.attr}")
            visit(child, inner)

    visit(tree, "<module>")
    return reads


def test_no_shared_engine_file_calls_the_global_random():
    reads = [read for rel in SHARED_ENGINE_FILES for read in _global_random_reads(rel)]
    assert reads == ["src/engine/turn_state.py _get_rng random.getrandbits"]


# --- Step 3: a seeded game replays in another process -----------------------

def _random_legal_policy(game, rngs: dict):
    """Both seats play uniformly at random among the legal actions, each from its own RNG.

    An action is a uniform pick from the legal list; attacks are a uniform random subset of
    the legal attackers; no blocks; every opening hand is kept. A pending choice of an AI
    seat is answered by the engine's fixed first-option rule.
    """
    from src.engine.combat import AttackDeclaration
    from src.engine.priority import PlayerAction

    def act(pid, state, legal):
        pick = rngs[pid].choice(legal)
        return PlayerAction(type=pick.type, player_id=pid, card_id=pick.card_id, ability_id=pick.ability_id,
                            source_id=pick.source_id, x_value=pick.x_value or 0)

    def attack(pid, legal):
        opponent = next(p for p in game.state.players if p != pid)
        return [AttackDeclaration(attacker_id=a, defending_player_id=opponent) for a in legal if rngs[pid].random() < 0.5]

    game.set_ai_action_handler(act)
    game.set_attack_handler(attack)
    game.set_block_handler(lambda pid, attackers, legal: [])
    game.set_mulligan_handler(lambda pid, hand, count: True)


async def _play_case(case: int, rng_offset: int, global_seed: int) -> list[list[str]]:
    """Case ``case``: served deck ``case`` against ``(case + 3) % 8``, ``state.rng_seed`` set to
    ``seed_for(0, "eng-rng", case) + rng_offset`` before any card enters a library, the global
    ``random`` seeded with ``global_seed`` before the game is built. Returns, after each turn,
    ``state_digest`` and the event types the turn appended to the log."""
    from src.ai.core.fork import state_digest
    from src.ai.core.seeds import bot_rng, seed_for
    from src.cards import ALL_CARDS
    from src.decks.deck import load_deck
    from src.decks.served import ALL_DECKS
    from src.engine.game import Game

    decks = list(ALL_DECKS.values())
    random.seed(global_seed)
    game = Game()
    game.state.rng_seed = seed_for(0, "eng-rng", case) + rng_offset
    seats = [game.add_player("P1").id, game.add_player("P2").id]
    for pid, deck in zip(seats, (decks[case], decks[(case + 3) % len(decks)])):
        for card in load_deck(ALL_CARDS, deck):
            game.add_card_to_library(pid, card)
        game.shuffle_library(pid)
        game.set_ai_player(pid)
    _random_legal_policy(game, {pid: bot_rng(seed_for(0, "eng-rng-bot", case)) for pid in seats})
    await game.start_game()

    turns, logged = [], len(game.state.event_log)
    for _ in range(TURNS):
        if game.is_game_over():
            break
        await game.turn_manager.run_turn()
        types = [event.type.name for event in game.state.event_log[logged:]]
        logged = len(game.state.event_log)
        turns.append([state_digest(game), hashlib.sha256(" ".join(types).encode()).hexdigest()])
    return turns


def _write_cases(out: str, rng_offset: int, global_seed: int) -> None:
    cases = [asyncio.run(_play_case(case, rng_offset, global_seed)) for case in range(CASES)]
    Path(out).write_text(json.dumps(cases))


def test_seeded_magic_games_replay_identically_in_two_processes(tmp_path):
    """A and B differ in ``PYTHONHASHSEED`` and in the global seed; C is A with every
    ``rng_seed`` moved. A seeded game must not follow the global stream, and must follow its seed."""
    runs = {"A": ("1", 0, 1001), "B": ("2", 0, 2002), "C": ("1", 10_000, 1001)}
    procs = {
        name: subprocess.Popen(
            [sys.executable, "-m", "tests.test_engine_rng", str(tmp_path / f"{name}.json"), str(offset), str(global_seed)],
            cwd=REPO, env={**os.environ, "PYTHONPATH": str(REPO), "PYTHONHASHSEED": hash_seed},
            stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True,
        )
        for name, (hash_seed, offset, global_seed) in runs.items()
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
