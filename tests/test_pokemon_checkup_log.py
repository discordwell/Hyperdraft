"""The Pokémon events that reached no log line: a Burn's flip at the Checkup, Paralysis ending, a deck-out.

``run_checkup`` returned the Burn's ``PKM_COIN_FLIP`` (reason "burn_cure"), the ``PKM_REMOVE_STATUS`` a heads
makes and the one that ends Paralysis without emitting them, and ``_run_draw_phase`` returned a deck-out's
``PLAYER_LOSES`` the same way, so none was in ``state.event_log`` and the log wrote nothing. Each is emitted now,
once, and writes its line: "Charmander flipped heads: Burn ended.", "Charmander flipped tails: still Burned.",
"Lapras is no longer Paralyzed.", "AI Opponent could not draw.".

Each test drives a served match (``tests.test_pokemon_log``'s table) and reads the person's ``game_log``.
"""

from __future__ import annotations

import random

import pytest

from src.engine.types import Event, EventType, GameState, ZoneType
from src.server.modes.pkm_log import pokemon_line
from src.cards.pokemon.sv_starter import CHARMANDER, LAPRAS
from tests.test_pokemon_log import SEAT_NAMES, _on_table, _words


class _Flip(random.Random):
    """An RNG whose coin always lands ``result``."""

    def __init__(self, result: str):
        super().__init__(0)
        self.result = result

    def choice(self, seq):
        return self.result if self.result in seq else super().choice(seq)


def _active(t, card_def, seat):
    for obj_id in list(t.zone(seat, "active_spot")):
        t.zone(seat, "active_spot").remove(obj_id)
        t.zone(seat, "bench").append(obj_id)
        t.state.objects[obj_id].zone = ZoneType.BENCH
    return t.put(seat, card_def, ZoneType.ACTIVE_SPOT)


def _logged(t, kind):
    return [e for e in t.state.event_log if e.type == kind]


@pytest.mark.parametrize("result,text,still_burned", [
    ("heads", "Charmander flipped heads: Burn ended.", False),
    ("tails", "Charmander flipped tails: still Burned.", True),
])
def test_a_burn_flip_writes_one_line_that_says_what_it_did(result, text, still_burned):
    async def test(t):
        charmander = _active(t, CHARMANDER, t.human)
        charmander.state.status_conditions.add("burned")
        t.state._rng = _Flip(result)
        t.log()
        t.game.turn_manager._run_checkup()
        lines = [(line.text, line.icon) for line in t.log()[-2:]]
        assert lines[-1] == (text, "coin"), lines
        assert ("burned" in charmander.state.status_conditions) is still_burned
        flips = [e for e in _logged(t, EventType.PKM_COIN_FLIP) if e.payload.get("reason") == "burn_cure"]
        assert len(flips) == 1
        removals = [e for e in _logged(t, EventType.PKM_REMOVE_STATUS) if e.payload.get("pokemon_id") == charmander.id]
        assert len(removals) == (0 if still_burned else 1)
        assert sum(1 for line in t.log() if "flipped" in line.text) == 1

    _on_table(test)


def test_paralysis_ending_at_the_checkup_writes_its_line():
    async def test(t):
        lapras = _active(t, LAPRAS, t.human)
        lapras.state.status_conditions.add("paralyzed")
        lapras.state.paralyzed_on_turn = t.state.turn_number - 1
        t.log()
        t.game.turn_manager._run_checkup()
        assert "paralyzed" not in lapras.state.status_conditions
        assert [(line.text, line.icon) for line in t.log()][-1] == ("Lapras is no longer Paralyzed.", "status")
        assert len([e for e in _logged(t, EventType.PKM_REMOVE_STATUS) if e.payload.get("pokemon_id") == lapras.id]) == 1

    _on_table(test)


def test_a_deck_out_writes_its_line_and_ends_the_game():
    async def test(t):
        t.zone(t.bot, "library").clear()
        turns = t.game.turn_manager
        turns.pkm_turn_state.active_player_id = t.bot
        t.log()
        await turns._run_draw_phase()
        losses = _logged(t, EventType.PLAYER_LOSES)
        assert [(e.payload["player"], e.payload["reason"]) for e in losses] == [(t.bot, "deck_out")]
        assert t.state.players[t.bot].has_lost and t.game.is_game_over()
        line = t.log()[-1]
        assert (line.text, line.icon, line.event_type, line.player) == ("AI Opponent could not draw.", "end", "loss", t.bot)

    _on_table(test)


@pytest.mark.parametrize("name", SEAT_NAMES)
def test_the_deck_out_line_fits_with_every_seat_name(name):
    event = Event(type=EventType.PLAYER_LOSES, payload={"player": "seat", "reason": "deck_out"})
    line = pokemon_line(GameState(), {"seat": name}, [event], 0)
    assert line is not None and line.text == f"{name} could not draw." and _words(line.text) <= 8
