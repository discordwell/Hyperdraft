"""A person's Hearthstone request carries every choice the engine takes.

Each test plays a real human-vs-bot match made by the match route, waits for
the human's turn, places the cards it needs and sends requests through the
server (``GameSession.handle_action`` or the ``/action`` route).

Regression tests (each failed at 8ea9e5a81): the request had no ``choice`` or
``slot`` field, so a Choose One card was refused "Choose an option" and a
minion always landed at the right end.
"""

from __future__ import annotations

import asyncio
import copy

import pytest

from src.cards.hearthstone import classic, druid, rogue, shaman
from src.cards.hearthstone.hero_powers import ARMOR_UP, FIREBLAST
from src.engine.hearthstone_legal_actions import legal_hearthstone_actions
from src.engine.queries import get_toughness, has_ability
from src.engine.types import CardType, ZoneType
from src.server.models import PlayerActionRequest
from src.server.routes.match import submit_action

from tests.server.test_mode_loop import new_match, put_on_battlefield, wait_for_human_turn


# --- The match ---------------------------------------------------------------------------------

async def _human_turn(**fields):
    """A match at the human's first turn, the loop task still running."""
    session, human, bot = await new_match("hearthstone", **fields)

    async def play():
        await session.start_game()
        await session.run_until_human_input()

    loop_task = asyncio.ensure_future(play())
    await wait_for_human_turn(session, human, loop_task)
    return session, human, bot, loop_task


def _run(test, **fields):
    async def run():
        session, human, bot, loop_task = await _human_turn(**fields)
        try:
            await test(session, human, bot)
        finally:
            loop_task.cancel()

    asyncio.run(run())


def _in_hand(session, owner, card_def):
    return session.game.create_object(
        name=card_def.name, owner_id=owner, zone=ZoneType.HAND,
        characteristics=copy.deepcopy(card_def.characteristics), card_def=card_def,
    )


def _clear_hand(session, pid):
    session.game.state.zones[f"hand_{pid}"].objects.clear()


def _give_power(session, pid, power_def):
    """``pid``'s Hero Power becomes ``power_def``, unused."""
    power = session.game.create_object(
        name=power_def.name, owner_id=pid, zone=ZoneType.COMMAND,
        characteristics=copy.deepcopy(power_def.characteristics), card_def=power_def,
    )
    player = session.game.state.players[pid]
    player.hero_power_id = power.id
    player.hero_power_used = False
    return power


def _mana(session, pid, amount):
    player = session.game.state.players[pid]
    player.mana_crystals = max(player.mana_crystals, amount)
    player.mana_crystals_available = amount
    return player


def _minions(session, pid):
    state = session.game.state
    return [state.objects[oid].name for oid in state.zones["battlefield"].objects
            if state.objects[oid].controller == pid
            and CardType.MINION in state.objects[oid].characteristics.types]


def _mode_state(session, viewer):
    return session.get_client_state(viewer).mode_state or {}


def _offers(session, human):
    return _mode_state(session, human)["legal"]


def _one(offers, **fields):
    """The one offer whose fields are ``fields``."""
    found = [o for o in offers if all(o.get(k) == v for k, v in fields.items())]
    assert len(found) == 1, (fields, [o["id"] for o in offers])
    return found[0]


def _request_of(action):
    """The request a person sends for a move of the legal list: what its offer's ``request`` holds."""
    payload = action["payload"]
    request = {"action_type": action["type"]}
    if "card_id" in payload:
        request["card_id"] = payload["card_id"]
    if "attacker_id" in payload:
        request["source_id"] = payload["attacker_id"]
    target = next(iter(payload.get("targets") or []), None) or payload.get("target_id")
    if target:
        request["targets"] = [[target]]
    for key in ("choice", "slot"):
        if key in payload:
            request[key] = payload[key]
    return request


def _listed(session, human, **fields):
    """The request of the one move of the engine's legal list whose request holds ``fields``
    (``target_id`` for its target)."""
    found = []
    for action in legal_hearthstone_actions(session.game, human):
        request = _request_of(action)
        flat = {**request, "target_id": next(iter(request.get("targets") or [[None]]))[0]}
        if all(flat.get(k) == v for k, v in fields.items()):
            found.append(request)
    assert len(found) == 1, (fields, len(found))
    return found[0]


async def _send(session, human, offer):
    """Send ``offer``'s request as the client sends it: as written, with the player id."""
    return await _send_request(session, human, offer["request"])


async def _send_request(session, human, request):
    return await submit_action(session.id, PlayerActionRequest(player_id=human, **request))


# --- Step 1: the request carries the option and the place (regressions) ------------------------

@pytest.mark.parametrize("choice", [0, 1])
def test_druid_of_the_claw_takes_the_option_the_request_names(choice):
    async def test(session, human, bot):
        claw = _in_hand(session, human, druid.DRUID_OF_THE_CLAW)
        _mana(session, human, 5)

        ok, message = await session.handle_action(PlayerActionRequest(
            action_type="HS_PLAY_CARD", player_id=human, card_id=claw.id, choice=choice))

        assert (ok, message) == (True, "")
        assert claw.zone == ZoneType.BATTLEFIELD
        state = session.game.state
        if choice == 0:
            assert has_ability(claw, "charge", state) and not has_ability(claw, "taunt", state)
            assert get_toughness(claw, state) == 4
        else:
            assert has_ability(claw, "taunt", state) and not has_ability(claw, "charge", state)
            assert get_toughness(claw, state) == 6

    _run(test)


def test_defender_of_argus_goes_to_the_place_the_request_names():
    async def test(session, human, bot):
        for oid in list(session.game.state.zones["battlefield"].objects):
            obj = session.game.state.objects[oid]
            if obj.controller == human and CardType.MINION in obj.characteristics.types:
                session.game.state.zones["battlefield"].objects.remove(oid)
        wisp = put_on_battlefield(session, human, classic.WISP)
        yeti = put_on_battlefield(session, human, classic.CHILLWIND_YETI)
        defender = _in_hand(session, human, classic.DEFENDER_OF_ARGUS)
        _mana(session, human, 4)

        ok, message = await session.handle_action(PlayerActionRequest(
            action_type="HS_PLAY_CARD", player_id=human, card_id=defender.id, slot=1))

        assert (ok, message) == (True, "")
        assert _minions(session, human) == ["Wisp", "Defender of Argus", "Chillwind Yeti"]
        state = session.game.state
        assert has_ability(wisp, "taunt", state) and has_ability(yeti, "taunt", state)

    _run(test)


def test_wrath_takes_its_option_and_its_target():
    async def test(session, human, bot):
        yeti = put_on_battlefield(session, bot, classic.CHILLWIND_YETI)
        wrath = _in_hand(session, human, druid.WRATH)
        _mana(session, human, 2)
        hand = len(session.game.state.zones[f"hand_{human}"].objects)

        ok, message = await session.handle_action(PlayerActionRequest(
            action_type="HS_PLAY_CARD", player_id=human, card_id=wrath.id, choice=1, targets=[[yeti.id]]))

        assert (ok, message) == (True, "")
        assert yeti.state.damage == 1
        # Wrath left the hand and one card was drawn.
        assert len(session.game.state.zones[f"hand_{human}"].objects) == hand

    _run(test)
