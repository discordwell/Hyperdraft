"""A person plays every Depths card type, uses abilities and reads true costs (DEP-7).

Regressions, each through ``session.handle_action`` with the server's game
loop running:

- A hand-made attack whose ``attacker_id`` was a list reached the turn
  manager, which used it as a dictionary key and raised ``TypeError`` inside
  the game loop, so the game stopped. The server now refuses an id that is not
  a string, and the game goes on.
- The board's Play sends ``DEPTHS_PLAY_CARD``, which the server mapped to
  "deploy a Vessel" for every card, so an Action, a Doctrine, a Crew, a Weapon
  or a Mine was refused "Card is not a Vessel" (``depths.play.md`` break 6).
  The server now plays the card by its type.
"""

from __future__ import annotations

import copy
from types import SimpleNamespace
from typing import Optional

import pytest

from src.engine import depths
from src.engine.types import EventType, ZoneType
from src.server.models import PlayerActionRequest

from tests.test_depths_human_combat import _vessel
from tests.test_depths_turn_server import _end, _prompt, _run, _running


def _put(game, owner_id: str, name: str, zone: ZoneType = ZoneType.HAND):
    """A card from the whole Depths pool, served decks or not."""
    from src.cards.depths import DEPTHS_CARDS

    card_def = DEPTHS_CARDS[name]
    return game.create_object(
        name=card_def.name,
        owner_id=owner_id,
        zone=zone,
        characteristics=copy.deepcopy(card_def.characteristics),
        card_def=card_def,
    )


# ---------------------------------------------------------------------------
# Step 1: ids that are not strings are refused
# ---------------------------------------------------------------------------

async def _list_attacker_then_end():
    async with _running() as (session, human, bot, loop_task):
        assert await _prompt(session, human, loop_task)
        tm = session.game.turn_manager
        turn = tm.turn_number
        raider = _vessel(session.game, human, "Coastal Raider", depths.DepthBand.DEEP)
        enemy = depths.get_flagship(bot, session.game.state)
        lines = len(session._game_log)

        refused = await session.handle_action(PlayerActionRequest(
            action_type="DEPTHS_DECLARE_ATTACKERS", player_id=human,
            attackers=[{"attacker_id": [raider.id], "target_id": enemy.id}],
        ))
        running = not loop_task.done()
        logged = len(session._game_log) - lines

        ended = await session.handle_action(_end(human))
        back = await _prompt(session, human, loop_task)
        return refused, running, logged, ended, back, tm.turn_number - turn


def test_a_list_attacker_id_is_refused_and_the_game_goes_on():
    refused, running, logged, ended, back, turns = _run(_list_attacker_then_end())

    assert refused == (False, "attacker_id must be an object id")
    assert running and logged == 0
    # The End is taken, the bot plays its turn and the person is asked again.
    assert ended == (True, "Turn ended")
    assert back and turns == 2


async def _answer(request_fields: dict):
    async with _running() as (session, human, _bot, loop_task):
        assert await _prompt(session, human, loop_task)
        answer = await session.handle_action(PlayerActionRequest(player_id=human, **request_fields))
        return answer, not loop_task.done()


def test_each_answer_id_and_band_must_be_a_string():
    cases = [
        ({"action_type": "DEPTHS_DECLARE_ATTACKERS", "attackers": [{"attacker_id": "x", "target_id": {"id": "y"}}]},
         "target_id must be an object id"),
        ({"action_type": "DEPTHS_DECLARE_ATTACKERS", "attackers": [{"attacker_id": "x", "firing_band": 3}]},
         "firing_band must be a band name"),
        ({"action_type": "DEPTHS_DECLARE_INTERCEPTORS", "interceptors": [{"attacker_id": "x", "interceptor_id": 7}]},
         "interceptor_id must be an object id"),
        ({"action_type": "DEPTHS_DETECT", "attackers": [{"attacker_id": ["x"]}]},
         "attacker_id must be an object id"),
    ]
    for fields, reason in cases:
        assert _run(_answer(fields)) == ((False, reason), True), fields


# ---------------------------------------------------------------------------
# Step 2: Play plays a card by its type
# ---------------------------------------------------------------------------

async def _play_from_hand(name: str, *, band: Optional[str] = None, aim: Optional[str] = None,
                          pools: tuple[int, int] = (10, 10)):
    """At the person's Maneuver, put ``name`` in their hand with ``pools`` and
    send ``DEPTHS_PLAY_CARD`` for it, with ``depth_band`` ``band`` and, when
    ``aim`` is "mine" or "theirs", ``targets`` naming a Coastal Raider of
    that seat."""
    async with _running() as (session, human, bot, loop_task):
        assert await _prompt(session, human, loop_task)
        game = session.game
        card = _put(game, human, name)
        aimed = {"mine": human, "theirs": bot}.get(aim)
        host = _vessel(game, aimed, "Coastal Raider") if aimed else None
        player = game.state.players[human]
        player.tc, player.sc = pools
        lines, events = len(session._game_log), len(game.state.event_log)

        answer = await session.handle_action(PlayerActionRequest(
            action_type="DEPTHS_PLAY_CARD", player_id=human, card_id=card.id,
            depth_band=band, targets=[[host.id]] if host else [],
        ))
        casts = [ev.payload for ev in game.state.event_log[events:]
                 if ev.type == EventType.SPELL_CAST and ev.payload.get("object_id") == card.id]
        return SimpleNamespace(
            answer=answer,
            running=not loop_task.done(),
            zone=card.zone,
            band=getattr(card.state.depth_band, "name", None),
            attached_to=card.state.attached_to,
            paid=(pools[0] - player.tc, pools[1] - player.sc),
            lines=[entry.text for entry in session._game_log[lines:]],
            casts=casts,
            host=host,
        )


def test_a_vessel_deploys_at_its_default_band_or_the_band_sent():
    default = _run(_play_from_hand("Coastal Raider"))
    # Above its own DEEP, so the printed cost is the whole price (DEP-6 prices a deeper band).
    chosen = _run(_play_from_hand("Salvage Diver", band="PERISCOPE"))

    assert default.answer == (True, "Vessel deployed") and default.running
    assert (default.zone, default.band, default.paid) == (ZoneType.BATTLEFIELD, "SURFACE", (2, 0))
    assert default.lines == ["Human deployed Coastal Raider."]
    assert (chosen.answer[0], chosen.band, chosen.paid) == (True, "PERISCOPE", (0, 2))


def test_a_mine_is_laid_at_the_band_sent_or_its_own():
    sent = _run(_play_from_hand("Magnetic Mine", band="MID"))
    printed = _run(_play_from_hand("Magnetic Mine"))

    assert sent.answer == (True, "Mine laid")
    assert (sent.zone, sent.band, sent.paid) == (ZoneType.BATTLEFIELD, "MID", (1, 1))
    assert sent.lines == ["Human laid a mine."]
    assert (printed.answer[0], printed.band) == (True, "PERISCOPE")


def test_an_action_with_no_target_is_cast():
    played = _run(_play_from_hand("Saturation Strike"))

    assert played.answer == (True, "Spell cast")
    assert (played.zone, played.paid) == (ZoneType.GRAVEYARD, (2, 0))
    assert played.lines == ["Human cast Saturation Strike."]
    assert [cast["targets"] for cast in played.casts] == [[]]


def test_a_targeted_action_is_cast_with_its_target():
    played = _run(_play_from_hand("Crush-Depth Charges", aim="theirs"))

    assert played.answer == (True, "Spell cast")
    assert (played.zone, played.paid) == (ZoneType.GRAVEYARD, (2, 2))
    assert [cast["targets"] for cast in played.casts] == [[played.host.id]]
    assert played.lines == ["Human cast Crush-Depth Charges."]


def test_a_doctrine_is_cast_onto_the_battlefield():
    played = _run(_play_from_hand("Battery Reroute"))

    assert played.answer == (True, "Spell cast")
    assert (played.zone, played.paid) == (ZoneType.BATTLEFIELD, (0, 1))
    assert played.lines == ["Human cast Battery Reroute."]


def test_a_crew_is_attached_to_the_vessel_sent():
    played = _run(_play_from_hand("Veteran Squadron Lead", aim="mine"))

    assert played.answer == (True, "Attached") and played.running
    assert (played.zone, played.attached_to, played.paid) == (ZoneType.BATTLEFIELD, played.host.id, (2, 1))
    assert played.lines == ["Human attached Veteran Squadron Lead to Coastal Raider."]


async def _attach_weapon():
    async with _running() as (session, human, _bot, loop_task):
        assert await _prompt(session, human, loop_task)
        game = session.game
        tube = _put(game, human, "Forward Torpedo Tube")
        host = _vessel(game, human, "Coastal Raider")
        game.state.players[human].tc = 3
        before = len(host.state.activated_abilities)
        answer = await session.handle_action(PlayerActionRequest(
            action_type="DEPTHS_PLAY_CARD", player_id=human, card_id=tube.id, targets=[[host.id]],
        ))
        return answer, tube.state.attached_to == host.id, before, len(host.state.activated_abilities)


def test_a_weapon_attached_gives_its_host_an_ability():
    answer, attached, before, after = _run(_attach_weapon())

    assert answer == (True, "Attached") and attached
    assert (before, after) == (0, 1)


def test_a_crew_with_no_vessel_named_is_refused_and_costs_nothing():
    played = _run(_play_from_hand("Veteran Squadron Lead"))

    assert played.answer == (False, "Choose a Vessel for Veteran Squadron Lead")
    assert (played.zone, played.paid, played.lines, played.running) == (ZoneType.HAND, (0, 0), [], True)


@pytest.mark.parametrize("name, aim, shortfall", [
    ("Coastal Raider", None, "Needs 2T, you have 1T"),
    ("Magnetic Mine", None, "Needs 1T 1S, you have 1T 0S"),
    ("Saturation Strike", None, "Needs 2T, you have 1T"),
    ("Battery Reroute", None, "Needs 1S, you have 0S"),
    ("Veteran Squadron Lead", "mine", "Needs 2T 1S, you have 1T 0S"),
])
def test_a_card_the_person_cannot_pay_for_is_refused_with_the_shortfall(name, aim, shortfall):
    played = _run(_play_from_hand(name, aim=aim, pools=(1, 0)))

    assert played.answer == (False, shortfall)
    assert (played.zone, played.paid, played.lines) == (ZoneType.HAND, (0, 0), [])


async def _play_another_seats_card():
    async with _running() as (session, human, bot, loop_task):
        assert await _prompt(session, human, loop_task)
        theirs = _put(session.game, bot, "Coastal Raider")
        return await session.handle_action(PlayerActionRequest(
            action_type="DEPTHS_PLAY_CARD", player_id=human, card_id=theirs.id,
        )), theirs.id


def test_a_card_outside_your_hand_is_refused_without_its_name():
    answer, card_id = _run(_play_another_seats_card())

    # The other seat's hand is hidden, so the refusal names the id, not the card.
    assert answer == (False, f"{card_id}: not in your hand")
