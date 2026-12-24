"""Which test plays which question of `src/wiki/about/<game>.py`."""
from __future__ import annotations

import importlib
import random
from collections import defaultdict

from src.wiki import about

PLAYED: dict[str, set[str]] = defaultdict(set)


def plays(game: str, *asks: str):
    """The test under it plays the answers to these questions."""
    def keep(test):
        PLAYED[game].update(asks)
        return test
    return keep


def unplayed(game: str) -> tuple[list[str], list[str]]:
    """What nothing plays, and what is played and not asked any more."""
    asked = {a.ask for a in about.read(game)}
    return sorted(asked - PLAYED[game]), sorted(PLAYED[game] - asked)


#: Whose turn it is, in the state of each game: 0 or 1.
TURN = {"scp": lambda f: f.site.seat, "clankers": lambda f: f.state.active, "minecraft": lambda f: f.world.me, "finance": lambda f: f.active,
        "hearthstone": lambda f: f.core.seat, "pokemon": lambda f: f.mover}


def asked_out_of_turn(game: str, matches: int = 6) -> set[str]:
    """What a side is asked in the other side's turn, over whole matches of random moves."""
    registry, port = (importlib.import_module(f"src.ai.{game}.{part}") for part in ("registry", "port"))
    port = getattr(port, "PORT", None) or {"finance": "FinancePort", "hearthstone": "HearthPort", "scp": "ScpPort"}[game]
    port = getattr(importlib.import_module(f"src.ai.{game}.port"), port)() if isinstance(port, str) else port
    rng, kinds = random.Random(1), set()
    for k, (a, b) in enumerate(registry.pairings()[:matches]):
        match = registry.build_match(k, a, b, str, str)  # nobody has to think here
        seats = list(match.bots)
        while (d := port.decision(match.game)) is not None:
            if seats.index(d.seat) != TURN[game](match.game):
                kinds.add(d.kind)
            port.apply(match.game, rng.choice(list(port.legal(match.game, d))))
    return kinds
