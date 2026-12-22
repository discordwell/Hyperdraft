"""Seeds for measured games and bots.

A game's seed is a function of the run seed, the matchup and the game index
alone, by ``zlib.crc32`` over canonical JSON, so it is the same in every
process (``hash()`` is salted per process) and adding a deck re-seeds no other
game. Each bot owns its ``random.Random``; nothing in ``src.ai.core`` calls the
global ``random`` functions.
"""
from __future__ import annotations

import json
import random
import zlib


def seed_for(run_seed: int, matchup: str | tuple[str, ...], index: int) -> int:
    canonical = json.dumps([run_seed, matchup, index], separators=(",", ":"), ensure_ascii=True)
    return zlib.crc32(canonical.encode("ascii"))


def bot_rng(seed: int) -> random.Random:
    return random.Random(seed)
