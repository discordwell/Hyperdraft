"""The bot does nothing a person at the table would laugh at."""
from __future__ import annotations

import random

import pytest

from src.ai.pokemon import registry
from src.ai.pokemon.bot import Bot
from src.ai.pokemon.port import PORT
from src.engine import pokemon_core as C
from src.table.games.pokemon import GAME
from tests.cards.pokemon.test_printed_cards import position


def turn(g: C.Game, level: str = "hard") -> list[tuple[str, ...]]:
    """What the bot in seat 0 does with its turn."""
    bot, made, begun = Bot("p1", level, random.Random(1)), [], g.turn
    while not g.over and g.turn == begun and C.mover(g) == 0:
        made.append(bot.move(g))
        C.make(g, made[-1])
    return made


@pytest.mark.parametrize("level", ("regular", "hard"))
def test_it_does_not_pay_its_only_energy_to_retreat_and_then_not_attack(level):
    g = position([("Charmander", "R", 60), "Pidgeot ex"], [("Dragapult ex", "RP")], deck=("Pidgey",) * 10)
    assert "retreat" not in [m[0] for m in turn(g, level)]


def test_it_retreats_to_attack():
    g = position([("Pidgey", "R", 50), ("Charizard ex", "RR")], [("Dragapult ex", "RP", 150)], deck=("Pidgey",) * 10)
    made = [m[0] for m in turn(g)]
    assert "retreat" in made and "attack" in made


def test_it_takes_the_win_that_is_there():
    g = position([("Charizard ex", "RR"), "Pidgey"], [("Drakloak", ""), "Dragapult ex"], prizes=(1, 6),
                 hand=("Boss's Orders", "Iono", "Pidgey"))
    turn(g)
    assert g.over and g.winner == 0


@pytest.mark.parametrize("deck", ("Miraidon", "Festival"))
def test_a_match_of_bots_ends(deck):
    match = registry.build_match(5, "Charizard", deck, registry.BOTS["regular"](1, ""), registry.BOTS["regular"](2, ""))
    g = match.game
    while (d := PORT.decision(g)) is not None:
        assert g.turn < 200
        assert PORT.apply(g, match.bots[d.seat].decide(g, d, PORT)).ok


def test_a_dealt_match_is_played_out_from_any_point():
    match = registry.build_match(6, "Dragapult", "Gardevoir", registry.BOTS["regular"](1, ""), registry.BOTS["regular"](2, ""))
    g = match.game
    for n in range(40):
        d = PORT.decision(g)
        if n % 13 == 0:
            assert GAME.play_out(g.copied(), "p1", 1) in (0.0, 0.5, 1.0)
        PORT.apply(g, match.bots[d.seat].decide(g, d, PORT))
