"""A person's Hearthstone request carries every choice the engine takes, and the
state the person is sent offers exactly the engine's moves.

Each test plays a real human-vs-bot match made by the match route, waits for
the human's turn, places the cards it needs and sends requests through the
server (``GameSession.handle_action`` or the ``/action`` route).

Regression tests (each failed at 8ea9e5a81): the request had no ``choice`` or
``slot`` field, so a Choose One card was refused "Choose an option" and a
minion always landed at the right end; the person's ``mode_state`` held only
the seats, with no offers, costs or refusals. The tests per action type
(``test_each_kind_of_move_is_taken_from_its_offer``) send each move from its
offer's ``request``.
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


# --- Step 2: the offers, the costs and the refusals --------------------------------------------

def _position(session, human, bot):
    """The person's turn with Fireball, Druid of the Claw, Fire Elemental and Mind Control in hand,
    6 mana, Fireblast, a Fiery War Axe, a Thrallmar Farseer that attacked once and a frozen
    Bloodfen Raptor; the bot holds a Chillwind Yeti."""
    _clear_hand(session, human)
    state = session.game.state
    for oid in list(state.zones["battlefield"].objects):
        obj = state.objects[oid]
        if CardType.MINION in obj.characteristics.types or CardType.WEAPON in obj.characteristics.types:
            state.zones["battlefield"].objects.remove(oid)
    cards = {
        "fireball": _in_hand(session, human, classic.FIREBALL),
        "claw": _in_hand(session, human, druid.DRUID_OF_THE_CLAW),
        "elemental": _in_hand(session, human, shaman.FIRE_ELEMENTAL),
        "mind_control": _in_hand(session, human, classic.MIND_CONTROL),
    }
    farseer = put_on_battlefield(session, human, classic.THRALLMAR_FARSEER)
    farseer.state.attacks_this_turn = 1
    raptor = put_on_battlefield(session, human, classic.BLOODFEN_RAPTOR)
    raptor.state.frozen = True
    yeti = put_on_battlefield(session, bot, classic.CHILLWIND_YETI)
    put_on_battlefield(session, human, classic.FIERY_WAR_AXE)
    player = _mana(session, human, 6)
    player.weapon_attack, player.weapon_durability = 3, 2
    power = _give_power(session, human, FIREBLAST)
    return {**cards, "farseer": farseer, "raptor": raptor, "yeti": yeti, "power": power,
            "hero": state.objects[player.hero_id], "enemy_hero": state.objects[state.players[bot].hero_id]}


def test_the_offers_are_exactly_the_legal_list_and_each_request_is_taken():
    async def first(session, human, bot):
        _position(session, human, bot)
        offers = _offers(session, human)
        listed = legal_hearthstone_actions(session.game, human)
        assert [o["id"] for o in offers] == [a["debug_id"] for a in listed]
        assert [o["label"] for o in offers] == [a["label"] for a in listed]
        assert [o["request"] for o in offers] == [_request_of(a) for a in listed]
        kinds = {(o["type"], "target_id" in o, "choice" in o, "slot" in o) for o in offers}
        # A target, an option and a place each reach the offers; a Windfury minion's second
        # attack and the hero's weapon attack are there too.
        assert ("HS_PLAY_CARD", True, False, False) in kinds   # Fireball
        assert ("HS_PLAY_CARD", False, True, True) in kinds    # Druid of the Claw
        assert ("HS_PLAY_CARD", True, False, True) in kinds    # Fire Elemental
        assert ("HS_HERO_POWER", True, False, False) in kinds  # Fireblast
        return [(o["label"], o["request"]) for o in offers]

    labelled = []

    async def collect(session, human, bot):
        labelled.extend(await first(session, human, bot))

    _run(collect)
    assert len(labelled) > 10

    # Each request, sent on a fresh session built the same way, is taken. Ids differ between
    # sessions, so each offer is found by its label and its place in the list.
    for index, (label, _) in enumerate(labelled):
        async def send(session, human, bot, index=index, label=label):
            _position(session, human, bot)
            offer = _offers(session, human)[index]
            assert offer["label"] == label
            response = await _send(session, human, offer)
            assert response.success, (label, response.message)

        _run(send)


def test_each_offer_names_what_the_board_needs_and_its_request():
    async def test(session, human, bot):
        p = _position(session, human, bot)
        offers = _offers(session, human)

        fireball = _one(offers, type="HS_PLAY_CARD", card_id=p["fireball"].id, target_id=p["yeti"].id)
        assert fireball["request"] == {"action_type": "HS_PLAY_CARD", "card_id": p["fireball"].id,
                                       "targets": [[p["yeti"].id]]}
        claw = _one(offers, type="HS_PLAY_CARD", card_id=p["claw"].id, choice=1, slot=0)
        assert claw["option"] == "+2 Health and Taunt"
        assert claw["request"] == {"action_type": "HS_PLAY_CARD", "card_id": p["claw"].id,
                                   "choice": 1, "slot": 0}
        elemental = _one(offers, type="HS_PLAY_CARD", card_id=p["elemental"].id,
                         target_id=p["enemy_hero"].id, slot=2)
        assert elemental["request"] == {"action_type": "HS_PLAY_CARD", "card_id": p["elemental"].id,
                                        "targets": [[p["enemy_hero"].id]], "slot": 2}
        power = _one(offers, type="HS_HERO_POWER", target_id=p["yeti"].id)
        assert power["request"] == {"action_type": "HS_HERO_POWER", "targets": [[p["yeti"].id]]}
        second = _one(offers, type="HS_ATTACK", attacker_id=p["farseer"].id, target_id=p["yeti"].id)
        assert second["request"] == {"action_type": "HS_ATTACK", "source_id": p["farseer"].id,
                                     "targets": [[p["yeti"].id]]}
        _one(offers, type="HS_ATTACK", attacker_id=p["hero"].id, target_id=p["enemy_hero"].id)
        assert _one(offers, type="HS_END_TURN")["request"] == {"action_type": "HS_END_TURN"}
        # No offer for the card the mana does not cover or the frozen minion.
        assert not [o for o in offers if o.get("card_id") == p["mind_control"].id]
        assert not [o for o in offers if o.get("attacker_id") == p["raptor"].id]

    _run(test)


def test_the_costs_are_what_the_rule_charges():
    async def test(session, human, bot):
        p = _position(session, human, bot)
        preparation = _in_hand(session, human, rogue.PREPARATION)
        costs = _mode_state(session, human)["costs"]
        assert costs[p["fireball"].id] == 4
        assert costs[p["mind_control"].id] == 10
        assert costs[preparation.id] == 0

        response = await _send(session, human, _one(_offers(session, human), card_id=preparation.id))

        assert response.success, response.message
        assert response.new_state.mode_state["costs"][p["fireball"].id] == 1
        assert _mode_state(session, human)["costs"][p["fireball"].id] == 1

    _run(test)


def test_the_refusals_give_the_rules_reasons():
    async def test(session, human, bot):
        p = _position(session, human, bot)
        refusals = _mode_state(session, human)["refusals"]
        assert refusals[p["mind_control"].id] == "Needs 10 mana"
        assert refusals[p["raptor"].id] == "It is Frozen"
        # A control with an offer has no refusal.
        for obj in ("fireball", "claw", "elemental", "farseer", "hero", "power"):
            assert p[obj].id not in refusals, obj

        # Fireblast used: its control says so.
        session.game.state.players[human].hero_power_used = True
        assert _mode_state(session, human)["refusals"][p["power"].id] == "Hero Power already used this turn"

    _run(test)


def test_off_turn_every_control_reads_not_your_turn():
    async def test(session, human, bot):
        p = _position(session, human, bot)
        state = session.game.state
        state.active_player = bot
        session.game.turn_manager.hs_turn_state.active_player_id = bot

        mine = _mode_state(session, human)
        assert mine["legal"] == []
        assert mine["costs"][p["fireball"].id] == 4
        for obj in ("fireball", "claw", "elemental", "mind_control", "farseer", "raptor", "hero", "power"):
            assert mine["refusals"][p[obj].id] == "Not your turn", obj

    _run(test)


def test_the_bot_seat_and_a_spectator_get_no_offers_costs_or_refusals():
    async def test(session, human, bot):
        _position(session, human, bot)
        for viewer in (bot, None):
            state = _mode_state(session, viewer)
            assert set(state) == {"seats"}, (viewer, sorted(state))
        assert {"seats", "legal", "costs", "refusals"} <= set(_mode_state(session, human))

    _run(test)


# --- Step 3: each kind of move, sent as its offer's request ------------------------------------
#
# Each move is the one of the engine's legal list that the test names, sent as its offer's request
# (``_request_of``; the offers' requests are these, ``test_the_offers_are_exactly_...``). The moves
# the base already took (a target, an attack, a Hero Power, Attune, End Turn) are guards.

def _card(new_state, object_id):
    return next((c for c in new_state.battlefield if c.id == object_id), None)


def _mine(new_state, human):
    return [c.name for c in new_state.battlefield if c.controller == human and "MINION" in c.types]


def _clear_board(session, human):
    state = session.game.state
    for oid in list(state.zones["battlefield"].objects):
        obj = state.objects[oid]
        if obj.controller == human and CardType.MINION in obj.characteristics.types:
            state.zones["battlefield"].objects.remove(oid)


async def _fireball_at_a_minion(session, human, bot):
    yeti = put_on_battlefield(session, bot, classic.CHILLWIND_YETI)
    fireball = _in_hand(session, human, classic.FIREBALL)
    _mana(session, human, 4)
    response = await _send_request(session, human, _listed(session, human, card_id=fireball.id, target_id=yeti.id))
    assert response.success, response.message
    assert _card(response.new_state, yeti.id) is None
    assert fireball.id not in [c.id for c in response.new_state.hand]


async def _druid_of_the_claw_option(session, human, bot):
    _clear_board(session, human)
    claw = _in_hand(session, human, druid.DRUID_OF_THE_CLAW)
    _mana(session, human, 5)
    response = await _send_request(session, human, _listed(session, human, card_id=claw.id, choice=1, slot=0))
    assert response.success, response.message
    sent = _card(response.new_state, claw.id)
    assert "taunt" in sent.keywords and sent.toughness == 6


async def _wrath_option_and_target(session, human, bot):
    yeti = put_on_battlefield(session, bot, classic.CHILLWIND_YETI)
    wrath = _in_hand(session, human, druid.WRATH)
    _mana(session, human, 2)
    response = await _send_request(session, human, _listed(session, human, card_id=wrath.id, choice=0,
                                                           target_id=yeti.id))
    assert response.success, response.message
    assert _card(response.new_state, yeti.id).damage == 3


async def _keeper_option_and_target(session, human, bot):
    _clear_board(session, human)
    yeti = put_on_battlefield(session, bot, classic.CHILLWIND_YETI)
    keeper = _in_hand(session, human, druid.KEEPER_OF_THE_GROVE)
    _mana(session, human, 4)
    response = await _send_request(session, human, _listed(session, human, card_id=keeper.id, choice=0,
                                                           target_id=yeti.id, slot=0))
    assert response.success, response.message
    assert _card(response.new_state, yeti.id).damage == 2
    assert _card(response.new_state, keeper.id) is not None


async def _minion_at_slot_0(session, human, bot):
    _clear_board(session, human)
    put_on_battlefield(session, human, classic.WISP)
    raptor = _in_hand(session, human, classic.BLOODFEN_RAPTOR)
    _mana(session, human, 2)
    response = await _send_request(session, human, _listed(session, human, card_id=raptor.id, slot=0))
    assert response.success, response.message
    assert _mine(response.new_state, human) == ["Bloodfen Raptor", "Wisp"]


async def _fire_elemental_at_slot_1_and_a_target(session, human, bot):
    _clear_board(session, human)
    for _ in range(2):
        put_on_battlefield(session, human, classic.WISP)
    yeti = put_on_battlefield(session, bot, classic.CHILLWIND_YETI)
    elemental = _in_hand(session, human, shaman.FIRE_ELEMENTAL)
    _mana(session, human, 6)
    response = await _send_request(session, human, _listed(session, human, card_id=elemental.id,
                                                           target_id=yeti.id, slot=1))
    assert response.success, response.message
    assert _card(response.new_state, yeti.id).damage == 3
    assert _mine(response.new_state, human) == ["Wisp", "Fire Elemental", "Wisp"]


async def _fireblast_at_a_minion(session, human, bot):
    yeti = put_on_battlefield(session, bot, classic.CHILLWIND_YETI)
    _give_power(session, human, FIREBLAST)
    _mana(session, human, 2)
    response = await _send_request(session, human, _listed(session, human, action_type="HS_HERO_POWER",
                                                           target_id=yeti.id))
    assert response.success, response.message
    assert _card(response.new_state, yeti.id).damage == 1
    assert response.new_state.players[human].hero_power_used


async def _armor_up(session, human, bot):
    _give_power(session, human, ARMOR_UP)
    player = _mana(session, human, 2)
    armor = player.armor
    response = await _send_request(session, human, _listed(session, human, action_type="HS_HERO_POWER"))
    assert response.success, response.message
    assert response.new_state.players[human].armor == armor + 2


async def _a_minion_attacks(session, human, bot):
    raptor = put_on_battlefield(session, human, classic.BLOODFEN_RAPTOR)
    yeti = put_on_battlefield(session, bot, classic.CHILLWIND_YETI)
    response = await _send_request(session, human, _listed(session, human, source_id=raptor.id, target_id=yeti.id))
    assert response.success, response.message
    assert _card(response.new_state, yeti.id).damage == 3


async def _the_hero_attacks_with_a_weapon(session, human, bot):
    put_on_battlefield(session, human, classic.FIERY_WAR_AXE)
    player = session.game.state.players[human]
    player.weapon_attack, player.weapon_durability = 3, 2
    enemy = session.game.state.players[bot]
    life, armor = enemy.life, enemy.armor
    response = await _send_request(session, human, _listed(session, human, source_id=player.hero_id,
                                                           target_id=enemy.hero_id))
    assert response.success, response.message
    sent = response.new_state.players[bot]
    assert sent.life + (sent.armor or 0) == life + armor - 3
    assert response.new_state.players[human].weapon_durability == 1


async def _windfury_attacks_twice(session, human, bot):
    farseer = put_on_battlefield(session, human, classic.THRALLMAR_FARSEER)
    enemy = session.game.state.players[bot]
    life = enemy.life + enemy.armor
    for _ in range(2):
        request = _listed(session, human, source_id=farseer.id, target_id=enemy.hero_id)
        response = await _send_request(session, human, request)
        assert response.success, response.message
    assert enemy.life + enemy.armor == life - 4
    assert not [a for a in legal_hearthstone_actions(session.game, human)
                if a["payload"].get("attacker_id") == farseer.id]


async def _end_turn(session, human, bot):
    response = await _send_request(session, human, _listed(session, human, action_type="HS_END_TURN"))
    assert response.success, response.message
    assert response.message == "Turn ended"


@pytest.mark.parametrize("move", [
    _fireball_at_a_minion, _druid_of_the_claw_option, _wrath_option_and_target, _keeper_option_and_target,
    _minion_at_slot_0, _fire_elemental_at_slot_1_and_a_target, _fireblast_at_a_minion, _armor_up,
    _a_minion_attacks, _the_hero_attacks_with_a_weapon, _windfury_attacks_twice, _end_turn,
], ids=lambda move: move.__name__.strip("_"))
def test_each_kind_of_move_is_taken_from_its_offer(move):
    _run(move)


def test_attune_is_taken_from_its_offer_in_frierenrift():
    async def test(session, human, bot):
        attune = next(a for a in legal_hearthstone_actions(session.game, human) if a["type"] == "HS_ATTUNE_CARD")
        request = _request_of(attune)
        player = session.game.state.players[human]
        before = player.attunements_this_turn
        response = await _send_request(session, human, request)
        assert response.success, response.message
        assert player.attunements_this_turn == before + 1
        assert request["card_id"] not in [c.id for c in response.new_state.hand]
        assert not [a for a in legal_hearthstone_actions(session.game, human) if a["type"] == "HS_ATTUNE_CARD"]

    _run(test, variant="frierenrift")
