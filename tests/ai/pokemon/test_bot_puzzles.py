"""The planner bot on Pokémon's puzzle file (PUZ-schema, "How a bot passes a position").

Every position of ``puzzles.yaml`` (each one's ``after`` units have landed) is built with the loader and its
decision asked of ``Bot`` through ``PORT``: at Hard over bot seeds 0 to 4, and at Regular. The bot's action is
mapped to the normalized action and must match an ``expect`` pattern (when there is one) and no ``avoid``; the
twins of a group get one action. Each position's action and its time, CPU ms on the reference machine through
``tests.time_bounds.Meter``, are printed (``-rA`` shows them).
"""
from __future__ import annotations

import pytest

from src.ai.core.port import Action
from src.ai.core.seeds import bot_rng
from src.ai.pokemon.bot import Bot
from src.ai.pokemon.port import PORT
from src.engine.types import ZoneType
from tests.ai.pokemon.puzzle_setup import Built, build, load_positions, matches
from tests.time_bounds import Meter

POSITIONS = load_positions()
HARD_SEEDS = range(5)


def _same_named(built: Built, oid):
    """A card in a hand by the label of a same-named card in that hand, if one has a label: two such cards are
    one move (``PORT.legal`` lists the first)."""
    state = built.game.state
    obj = state.objects.get(oid)
    if obj is None or obj.zone != ZoneType.HAND:
        return oid
    hand = state.zones[f"hand_{obj.owner}"].objects
    labelled = [i for i in built.labels.values() if i in hand and state.objects[i].name == obj.name]
    return oid if oid in labelled or not labelled else labelled[0]


def normalize(built: Built, action: Action) -> dict:
    """The port's ``Action`` as the puzzle file's normalized action: a retreat's and an attack's Energy to discard
    are left out of ``targets``."""
    targets = action.targets
    if action.kind == "retreat":
        targets = targets[:1]
    elif action.kind == "attack":
        targets = ()
    return {"kind": action.kind, "source": _same_named(built, action.source) if action.source else None,
            "targets": tuple(_same_named(built, t) for t in targets), "modes": tuple(action.modes),
            "placement": None, "x": None, "attackers": frozenset(), "blocks": {}}


def ask(position: dict, tier: str, seed: int) -> tuple[Built, Action, float]:
    built = build(position)
    d = PORT.decision(built.game)
    assert (d.seat, d.kind) == (built.seat, built.decision), d
    bot = Bot(built.seat, tier, bot_rng(seed))
    meter = Meter()
    with meter.part():
        action = bot.decide(built.game, d, PORT)
    return built, action, meter.reference_ms


def _label(built: Built, normalized: dict) -> str:
    names = {v: k for k, v in built.labels.items()}
    state = built.game.state
    ref = lambda oid: names.get(oid) or (state.objects[oid].name if oid in state.objects else str(oid))  # noqa: E731
    parts = [normalized["kind"]] + ([ref(normalized["source"])] if normalized["source"] else []) + \
        [f"-> {ref(t)}" for t in normalized["targets"]] + [f"mode {m}" for m in normalized["modes"]]
    return " ".join(parts)


def passes(built: Built, position: dict, normalized: dict) -> bool:
    if position.get("expect") and not any(matches(normalized, p, built) for p in position["expect"]):
        return False
    return not any(matches(normalized, p, built) for p in position.get("avoid") or [])


@pytest.mark.parametrize("position", POSITIONS, ids=[p["id"] for p in POSITIONS])
def test_hard_passes_the_position_over_bot_seeds_0_to_4(position):
    seen = []
    for seed in HARD_SEEDS:
        built, action, ms = ask(position, "hard", seed)
        normalized = normalize(built, action)
        seen.append((seed, _label(built, normalized), round(ms), passes(built, position, normalized)))
    print(f"\n{position['id']} hard: " + "; ".join(f"seed {s}: {a} ({t} ms) {'pass' if ok else 'FAIL'}"
                                                 for s, a, t, ok in seen))
    assert all(ok for *_rest, ok in seen), seen


@pytest.mark.parametrize("position", POSITIONS, ids=[p["id"] for p in POSITIONS])
def test_regular_passes_the_position(position):
    built, action, ms = ask(position, "regular", 0)
    normalized = normalize(built, action)
    print(f"\n{position['id']} regular: {_label(built, normalized)} ({ms:.0f} ms)")
    assert passes(built, position, normalized), _label(built, normalized)


def test_the_twins_get_one_action():
    groups: dict[str, list[dict]] = {}
    for position in POSITIONS:
        if position.get("twin"):
            groups.setdefault(position["twin"], []).append(position)
    assert groups
    for twins in groups.values():
        for tier in ("hard", "regular"):
            labels = set()
            for position in twins:
                built, action, _ms = ask(position, tier, 0)
                labels.add(_label(built, normalize(built, action)))
            assert len(labels) == 1, (tier, labels)
