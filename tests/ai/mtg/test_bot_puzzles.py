"""The new Magic bot on every position of ``tests/ai/mtg/puzzles.yaml`` (MTG-11 step 10).

Each position is built by the loader, adopted by the port at its decision, and the bot (``src.ai.mtg.bot.Bot``)
is asked once, at Hard over bot seeds ``seed_for(1, <position id>, k)`` for k in 0 to 4 and at Regular with
k = 0. Its action is normalized to the loader's pattern (``port_to_loader``) and judged by PUZ-schema's rule: it
matches one ``expect`` pattern when there is one and no ``avoid`` pattern, and within a ``twin`` group every
position gets the same action (compared through labels). Only the first action counts.

Gated here (the row's proof): ``mtg-holds-no-more-lies``, ``mtg-curves-out`` and ``mtg-lynx-waits-for-nonbasics``
pass at Hard on all five seeds. Every other position is played and printed (``-rA``: the action, its time), and
a failure there is reported, not gated: criterion 4 is MTG-12's bar.
"""
from __future__ import annotations

import time

import pytest

from src.ai.core.seeds import bot_rng, seed_for
from src.ai.mtg import port as mtg_port
from src.ai.mtg.bot import Bot
from src.ai.mtg.port import PORT, selection
from tests.ai.mtg.puzzle_setup import _player_ref, build, load_positions, matches

POSITIONS = load_positions()
GATED = ("mtg-holds-no-more-lies", "mtg-curves-out", "mtg-lynx-waits-for-nonbasics")
HARD_SEEDS = range(5)
DECKS = {"p1": None, "p2": None}


def port_to_loader(built, action) -> dict:
    """A port ``Action`` as the loader's normalized action."""
    out = {"kind": None, "source": None, "targets": (), "modes": (), "placement": None, "x": None,
           "attackers": frozenset(), "blocks": {}, "ability": None, "selected": None}
    if action.id == "pass":
        out["kind"] = "pass"
    elif action.id in ("keep", "mulligan"):
        out["kind"] = action.id
    elif action.id.startswith("attack:"):
        out.update(kind="declare_attackers", attackers=frozenset(action.attackers))
    elif action.id.startswith("block:"):
        out.update(kind="declare_blockers", blocks=dict(action.blocks))
    elif action.id.startswith("choose:"):
        out.update(kind="choose", selected=selection(action.id))
    else:
        prefix, _main, fields = mtg_port._decode(action.id)
        out.update(kind=mtg_port._TYPE_OF[prefix].name.lower(), source=action.source,
                   targets=tuple(_player_ref(built, t) for t in action.targets), modes=tuple(action.modes),
                   x=action.x, ability=fields.get("ab") or None)
    return out


def first_action(position: dict, tier: str, k: int):
    """(the bot's action, as the loader reads it, and the seconds of CPU it took) at the position's decision."""
    built = build(position)
    game = built.game
    PORT.adopt(game, built.decision)
    decision = PORT.decision(game)
    assert decision.seat == built.seat, (decision, built.seat)
    deck = position["setup"]["players"][position["seat"]]["deck"]
    bot = Bot(built.seat, tier, bot_rng(seed_for(1, position["id"], k)), deck=deck)
    start = time.process_time()
    action = bot.decide(game, decision, PORT)
    return built, action, port_to_loader(built, action), time.process_time() - start


def passes(position: dict, built, normalized: dict) -> bool:
    expect, avoid = position.get("expect"), position.get("avoid", [])
    if expect and not any(matches(normalized, p, built) for p in expect):
        return False
    return not any(matches(normalized, p, built) for p in avoid)


def _labelled(built, normalized: dict) -> tuple:
    """The action with object ids replaced by labels (or names), for comparing a twin group's actions."""
    names = {oid: label for label, oid in built.labels.items()}
    state = built.game.state

    def ref(x):
        return names.get(x) or (state.objects[x].name if x in state.objects else x)
    return (normalized["kind"], ref(normalized["source"]) if normalized["source"] else None,
            tuple(sorted(ref(t) for t in normalized["targets"])), normalized["ability"], normalized["x"],
            tuple(sorted(ref(a) for a in normalized["attackers"])),
            tuple(sorted((ref(b), ref(a)) for b, a in normalized["blocks"].items())),
            tuple(str(ref(s)) if isinstance(s, str) else s for s in normalized["selected"] or ()))


def _describe(built, normalized: dict) -> str:
    return repr(_labelled(built, normalized))


RUNS = [(p, "hard", k) for p in POSITIONS for k in HARD_SEEDS] + [(p, "regular", 0) for p in POSITIONS]


@pytest.mark.parametrize("position,tier,k", RUNS, ids=[f"{p['id']}-{t}-{k}" for p, t, k in RUNS])
def test_the_bot_on_the_position(position, tier, k):
    built, action, normalized, seconds = first_action(position, tier, k)
    ok = passes(position, built, normalized)
    print(f"\n{position['id']} {tier} seed {k}: {'pass' if ok else 'FAIL'} {_describe(built, normalized)} "
          f"({action.label}) in {seconds:.2f} s of CPU")
    if position["id"] in GATED and tier == "hard":
        assert ok, f"{position['id']}: the bot chose {action.label}"


_TWINS: dict[str, list[dict]] = {}
for _p in POSITIONS:
    if "twin" in _p:
        _TWINS.setdefault(_p["twin"], []).append(_p)


@pytest.mark.parametrize("twin", sorted(_TWINS))
def test_a_twin_group_gets_one_action(twin):
    """Reported, not gated (criterion 4 is MTG-12's): the positions of one view get the same action per seed."""
    for k in HARD_SEEDS:
        seen = set()
        for position in _TWINS[twin]:
            built, _action, normalized, _s = first_action(position, "hard", k)
            seen.add(_labelled(built, normalized))
        print(f"\ntwin {twin} seed {k}: {sorted(seen)}")
