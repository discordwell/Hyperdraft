"""The bots think inside the live server: a turn may take only so many positions, however the cards lie."""
from __future__ import annotations

import random

import pytest

from src.ai.minecraft import bot, win
from src.ai.minecraft.port import SEATS
from src.engine import minecraft_core as C
from tests.ai.minecraft.test_world import DAY, hold, put, world


@pytest.fixture
def copied(monkeypatch):
    """How many positions were copied so far. It is a failure, and not a wait, when there are far too many."""
    count, copy = [0], C.World.copy

    def counted(w):
        count[0] += 1
        assert count[0] < 40_000, "thinks without an end"
        return copy(w)

    monkeypatch.setattr(C.World, "copy", counted)
    return count


@pytest.mark.parametrize("dice", range(6))
def test_help_for_a_guest_ends_with_its_time_when_a_card_to_come_would_win(copied, dice):
    """Nine of ten cards in the deck win at once if Fog Roll draws them. Each such deal ended a look before it had begun, so
    the next was twice as wide, till a deal without one met a search that took minutes (2026-12-23). The clock here
    goes by the positions copied, a thousand a second."""
    w = world(DAY)
    me, foe = w.seats
    for p in list(w.pieces):
        C._leave(w, w.pieces[p])
    hold(w, "Fog Roll")
    foe.hp, foe.hand, me.acted, me.mined = 1, [], True, [True] * 3
    cards = ["Cave Dweller"] * 9 + ["Zombie"]
    w.names = {**w.names, **{f"d{n}": name for n, name in enumerate(cards)}}
    me.library = tuple(f"d{n}" for n in range(len(cards)))
    assert win.winning(win.seen(w, 0), 6000) is None
    assert bot.Bot(SEATS[0], "hard", random.Random(dice)).lines(w, 3.0, lambda: copied[0] / 1000)
    assert copied[0] < 10_000


def test_a_turn_is_looked_through_only_so_far(copied, monkeypatch):
    monkeypatch.setattr(bot, "LOOKS", 1000)
    w = world(DAY)
    for lane in range(3):
        put(w, 0, "Wolf Pack", f"lane{lane}")
        put(w, 1, "Zombie", f"lane{lane}")
    for name in ("Iron Golem", "Wolf Pack", "Furnace", "Chest", "Alex's Scout"):
        hold(w, name)
    lines = bot._lines(w, 0, 5000, float)
    assert 1000 <= copied[0] < 1000 + 200  # the acts of the position it was at are tried to the end
    assert lines and all(line[-1] == ("end",) for _, line, _ in lines)
