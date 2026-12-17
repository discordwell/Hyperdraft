"""Depths' bot (DEP-10 step 5): it gets right what the legacy medium bot gets wrong (PLAN §4.12 items 65 to 67,
DEP-8; ``docs/draft-door/games/depths.md`` §3 "Decisions it gets wrong"), the same view gets the same choice,
and a Hard game on both seats plays through the registry with no error.

Each behaviour is a built position: the seat's hand, both boards and the pools set by hand on a seeded game at
its first decision. A failure prints the bot's choices beside what was expected."""
from __future__ import annotations

import copy

import pytest

from src.ai.core import bench
from src.ai.core.fork import fork
from src.ai.core.seeds import bot_rng
from src.ai.depths import registry as R
from src.ai.depths.bot import Bot
from src.ai.depths.port import PORT
from src.cards.depths import DEPTHS_CARDS
from src.engine import depths
from src.engine import depths_actions as A
from src.engine.depths import DepthBand
from src.engine.types import ZoneType
from tests.test_depths_actions import new_game

S, P, M, D, C = (DepthBand.SURFACE, DepthBand.PERISCOPE, DepthBand.MID, DepthBand.DEEP, DepthBand.CRUSH)


def _make(game, seat: str, name: str, zone=ZoneType.HAND, band=None):
    card_def = DEPTHS_CARDS[name]
    obj = game.create_object(name=card_def.name, owner_id=seat, zone=zone,
                             characteristics=copy.deepcopy(card_def.characteristics), card_def=card_def)
    if zone == ZoneType.BATTLEFIELD and depths.is_vessel(obj):
        obj.state.depth_band, obj.state.summoning_sickness = band or depths.default_band(obj), False
    return obj


def position(*, hand=(), mine=(), theirs=(), tc=0, sc=0, their_sc=0, seed=3, decks=("SUBS_wolfpack", "SUBS_carrier")):
    """A game at the seat's first Maneuver: its hand replaced by ``hand``, ``mine`` and ``theirs`` in play as
    (name, band) pairs, ready, and the pools set. Returns (game, seat, other, {name: object})."""
    game = new_game(seed, *decks)
    seat = A.decision(game).seat
    other = next(p for p in game.state.players if p != seat)
    state = game.state
    for oid in list(state.zones[f"hand_{seat}"].objects):
        state.zones[f"hand_{seat}"].objects.remove(oid)
        state.zones[f"library_{seat}"].objects.append(oid)
        state.objects[oid].zone = ZoneType.LIBRARY
    made = {}
    for name in hand:
        made[name] = _make(game, seat, name)
    for owner, cards in ((seat, mine), (other, theirs)):
        for name, band in cards:
            made.setdefault(name, _make(game, owner, name, ZoneType.BATTLEFIELD, band))
    state.players[seat].tc, state.players[seat].sc = tc, sc
    state.players[other].sc = their_sc
    return game, seat, other, made


def play_turn(game, seat: str, difficulty: str = "hard", seed: int = 0) -> list:
    """The bot's actions over its whole turn, the other seat's defence answered with nothing."""
    bot = Bot(seat, difficulty, bot_rng(seed))
    taken, turn = [], game.state.turn_number
    while (d := A.decision(game)) is not None and game.state.turn_number == turn:
        if d.seat != seat:
            done = {A.DETECT: "detect_done", A.INTERCEPT: "intercept_done", A.PAY: "decline"}[d.kind]
            assert A.apply(game, next(a for a in A.legal_actions(game, d.seat) if a.kind == done))[0]
            continue
        action = bot.decide(game, PORT.decision(game), PORT)
        taken.append(action)
        assert PORT.apply(game, action).ok, action.id
    return taken


def _show(taken) -> list:
    return [(a.kind, a.label) for a in taken]


def _volley(taken):
    return next((a for a in taken if a.kind == "volley"), None)


# ---------------------------------------------------------------------------
# What the legacy bot gets wrong
# ---------------------------------------------------------------------------

def test_it_names_no_defender_vessel_as_an_attacker():
    game, seat, other, made = position(mine=[("Listening Post", P), ("Coastal Raider", S)], tc=0)
    taken = play_turn(game, seat)
    volley = _volley(taken)
    assert volley is not None, _show(taken)
    assert made["Listening Post"].id not in volley.attackers, _show(taken)


def test_with_only_the_flagship_opposite_it_plays_something_else_than_crush_depth_charges():
    game, seat, other, made = position(hand=["Crush-Depth Charges", "Coastal Raider"], tc=4, sc=2)
    taken = play_turn(game, seat)
    assert not [a for a in taken if a.kind == "cast"], _show(taken)
    assert any(a.kind == "deploy" and a.source == made["Coastal Raider"].id for a in taken), _show(taken)


def test_it_does_not_save_from_turn_1_when_it_can_play():
    """A Carrier seat holding Fleet Admiral Yamamoto (6T, 2S) and a Pilot Cadet at 1T plays the Cadet."""
    game, seat, other, made = position(hand=["Fleet Admiral Yamamoto", "Pilot Cadet"], tc=1,
                                       decks=("SUBS_carrier", "SUBS_wolfpack"))
    taken = play_turn(game, seat)
    assert any(a.kind == "deploy" and a.source == made["Pilot Cadet"].id for a in taken), _show(taken)


def test_it_fires_from_the_targets_band():
    """A 3-power Vessel at Deep firing at the Flagship (Periscope) fires from Periscope, for 3."""
    game, seat, other, made = position(mine=[("Snorkel Stalker", D)])
    taken = play_turn(game, seat)
    volley = _volley(taken)
    assert volley is not None and volley.placement == "PERISCOPE", _show(taken)


def test_it_attacks_the_flagship_for_1_when_nothing_better_is_open():
    """A 2/1 Wolf-cub at Surface deals 1 to the Flagship at Periscope; the medium bot never swings under 2."""
    game, seat, other, made = position(mine=[("U-Boat Wolf-cub", S)])
    flagship = depths.get_flagship(other, game.state)
    taken = play_turn(game, seat)
    volley = _volley(taken)
    assert volley is not None and volley.targets == (flagship.id,), _show(taken)
    assert flagship.state.damage == 1


def test_it_dives_an_attacker_with_idle_sonar():
    """A 3/1 Coastal Raider at Surface with 2S and nothing to buy dives to Periscope to hit the Flagship for 3."""
    game, seat, other, made = position(mine=[("Coastal Raider", S)], sc=2)
    flagship = depths.get_flagship(other, game.state)
    taken = play_turn(game, seat)
    assert any(a.kind == "dive" and a.source == made["Coastal Raider"].id for a in taken), _show(taken)
    assert flagship.state.damage == 3, _show(taken)


def test_it_does_not_overkill():
    """Two attackers, an opposing 2/1 Wolf-cub at Surface: one sinks it, the other goes at the Flagship."""
    game, seat, other, made = position(mine=[("Coastal Raider", S), ("Surface Skirmisher", S)],
                                       theirs=[("U-Boat Wolf-cub", S)])
    taken = play_turn(game, seat)
    volley = _volley(taken)
    assert volley is not None and len(set(volley.targets)) == len(volley.targets), _show(taken)


def test_it_keeps_the_sonar_a_better_play_needs():
    """4T 4S, Black Demon X-7 (4T 4S) in hand and a Coastal Raider at Surface: a dive of the Raider (1S) would
    leave Black Demon X-7 unpaid. The medium bot spends from its Sonar reserve; this bot deploys the Demon."""
    game, seat, other, made = position(hand=["Black Demon X-7"], mine=[("Coastal Raider", S)], tc=4, sc=4,
                                       decks=("SUBS_deep_strike", "SUBS_wolfpack"))
    taken = play_turn(game, seat)
    assert any(a.kind == "deploy" and a.source == made["Black Demon X-7"].id for a in taken), _show(taken)


def test_it_deploys_bodies_under_the_medium_bots_ratio():
    """Black Demon X-7 ((6+4)/8 = 1.25, under the medium bot's 1.5) is deployed when it can be paid."""
    game, seat, other, made = position(hand=["Black Demon X-7"], tc=4, sc=4, decks=("SUBS_deep_strike", "SUBS_wolfpack"))
    taken = play_turn(game, seat)
    assert any(a.kind == "deploy" and a.source == made["Black Demon X-7"].id for a in taken), _show(taken)


def test_it_uses_an_ability_that_deals_no_damage_when_that_scores():
    """Battery Reroute's "{2T}: gain 1 SC." with 4T, no Sonar and a Coastal Raider (3/1) at Surface: the Sonar
    buys the Raider's dive to Periscope, where it hits the Flagship for 3, not 2. (The brief's example, Frogman
    Squad's tap, does nothing at this engine: its TAP_TARGET event has no handler, and it is not served.)"""
    game, seat, other, made = position(mine=[("Battery Reroute", None), ("Coastal Raider", S)], tc=4,
                                       decks=("SUBS_carrier", "SUBS_wolfpack"))
    flagship = depths.get_flagship(other, game.state)
    taken = play_turn(game, seat)
    assert any(a.kind == "activate" and a.source == made["Battery Reroute"].id for a in taken), _show(taken)
    assert any(a.kind == "dive" and a.source == made["Coastal Raider"].id for a in taken), _show(taken)
    assert flagship.state.damage == 3, _show(taken)


def test_the_defender_commits_no_sonar_to_an_attacker_the_engine_refused():
    """The defender's answer names only attackers of the volley the engine took."""
    from src.ai.depths.bot import reply

    game, seat, other, made = position(mine=[("Coastal Raider", S), ("Listening Post", P)],
                                       theirs=[("Escort Frigate", S)], their_sc=3)
    flagship = depths.get_flagship(other, game.state)
    assert A.apply(game, A.DepthsAction("end_phase", seat))[0]
    named = [(made["Coastal Raider"].id, flagship.id, "PERISCOPE"), (made["Listening Post"].id, flagship.id, "PERISCOPE")]
    assert A.apply(game, A.DepthsAction("attack_done", seat, answer=tuple(named)))[0]
    answer = reply(game, other)
    assert set(answer.targets) <= {made["Coastal Raider"].id}


# ---------------------------------------------------------------------------
# The same view, the same choice; a whole game
# ---------------------------------------------------------------------------

def test_two_states_with_one_view_get_the_same_action_at_hard():
    from tests.ai.depths.test_port import _swap_their_hidden_cards

    game, seat, other, made = position(hand=["Coastal Raider", "U-Boat Wolf-cub"], mine=[("Sea Wolf Scout", S)],
                                       theirs=[("Pack Runner", S)], tc=3, sc=1)
    twin = fork(game)
    _swap_their_hidden_cards(twin, seat)
    assert PORT.view(twin, seat) == PORT.view(game, seat)
    first = Bot(seat, "hard", bot_rng(7)).decide(game, PORT.decision(game), PORT)
    second = Bot(seat, "hard", bot_rng(7)).decide(twin, PORT.decision(twin), PORT)
    assert first.id == second.id


@pytest.mark.parametrize("decks", [("SUBS_wolfpack", "SUBS_carrier"), ("SUBS_deep_strike", "SUBS_silent_hunter")])
def test_a_hard_game_on_both_seats_plays_through_the_registry(decks):
    """Cut short at 12 turns (about 30 s here)."""
    match = R.build_match(5, *decks, R.BOTS["hard"](1, decks[0]), R.BOTS["hard"](2, decks[1]))
    played = R.play(match, bench.Caps(turns=12, decisions=R.CAPS.decisions),
                    bench.Meter(["hard", "hard2"], {"hard": [], "hard2": []}))
    assert played.cause and sum(played.calls) > 0
