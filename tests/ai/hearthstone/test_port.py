"""Hearthstone's port (HS-9 step 2): the legal list as actions, ``apply`` without the async loop, the view.

Positions come from seeded games played through the port by random-legal bots (``played``), on a Vanilla,
a Riftclash and a Frierenrift pairing. Other test files of this folder import ``played`` and ``normalized``.
"""
from __future__ import annotations

import copy
import random

import pytest

from src.ai.core.bench import RandomLegal
from src.ai.core.fork import fork, state_digest
from src.ai.core.planner import PortError
from src.ai.core.port import Decision
from src.ai.hearthstone.port import KINDS, PORT, by_hero, opponent, run_sync, served
from src.ai.hearthstone.registry import deal, pairings
from src.engine.types import CardType, ZoneType

PAIRINGS = (("Mage", "Warrior"), ("Riftclash Pyromancer", "Riftclash Cryomancer"),
            ("Frierenrift Frieren", "Frierenrift Macht"))


def digest(game) -> str:
    return state_digest(game, PORT.facts(game))


def played(seed: int, deck_a: str, deck_b: str, turn: int, bot_seed: int = 0):
    """A seeded game played by random-legal bots through the port until ``turn`` starts (or the game ends)."""
    game = deal(seed, deck_a, deck_b)
    PORT.start(game)
    bots = {pid: RandomLegal(pid, random.Random(bot_seed * 10 + k)) for k, pid in enumerate(game.state.players)}
    while (d := PORT.decision(game)) is not None and game.state.turn_number < turn:
        result = PORT.apply(game, bots[d.seat].decide(game, d, PORT))
        assert result.ok, result.reason
    return game


def normalized(action) -> dict:
    """PUZ-schema's normalized action, with each hero as its seat's ``@p1``/``@p2`` left to the caller."""
    return {"kind": action.kind, "source": None if action.kind == "hero_power" else action.source,
            "targets": tuple(action.targets), "modes": tuple(action.modes),
            "placement": None if action.placement is None else int(action.placement), "x": None,
            "attackers": frozenset(), "blocks": {}}


def enabled(game):
    d = PORT.decision(game)
    return [a for a in PORT.legal(game, d) if a.disabled_reason is None]


def test_every_served_hero_names_one_deck():
    assert len(served()) == 15
    assert len(by_hero()) == 15
    assert sorted(len(deck.cards) for deck in served().values()) == [30] * 15


@pytest.mark.parametrize("pairing", PAIRINGS, ids=["vanilla", "riftclash", "frierenrift"])
def test_every_listed_action_applied_on_a_fresh_fork_answers_ok(pairing):
    checked = 0
    for turn in (3, 6, 9, 12):
        game = played(11, *pairing, turn)
        if PORT.decision(game) is None:
            break
        for action in enabled(game):
            copy_ = fork(game)
            result = PORT.apply(copy_, action)
            assert result.ok, (turn, action.id, action.label, result.reason)
            checked += 1
    assert checked > 20


def test_the_actions_carry_the_lists_ids_kinds_and_fields():
    game = played(11, "Mage", "Warrior", 8)
    d = PORT.decision(game)
    from src.engine.hearthstone_legal_actions import legal_hearthstone_actions
    listed = legal_hearthstone_actions(game, d.seat)
    actions = [a for a in PORT.legal(game, d) if a.disabled_reason is None]
    assert [a.id for a in actions] == [raw["debug_id"] for raw in listed]
    assert {a.kind for a in actions} <= set(KINDS)
    assert actions[-1].kind == "end_turn" and actions[-1].chance
    for action, raw in zip(actions, listed):
        payload = raw["payload"]
        if action.kind == "play_card":
            assert action.source == payload["card_id"] and list(action.targets) == payload["targets"]
            assert action.placement == (str(payload["slot"]) if "slot" in payload else None)
        if action.kind == "attack":
            assert (action.source, action.targets) == (payload["attacker_id"], (payload["target_id"],))


def test_a_refused_action_changes_nothing():
    game = played(11, "Mage", "Warrior", 6)
    d = PORT.decision(game)
    before = digest(game)
    disabled = [a for a in PORT.legal(game, d) if a.disabled_reason is not None]
    assert disabled
    for action in disabled:
        result = PORT.apply(game, action)
        assert not result.ok and result.reason == action.disabled_reason
    hand = game.state.zones[f"hand_{d.seat}"].objects
    for action in [a for a in enabled(game) if a.kind == "play_card"][:3]:
        stale = type(action)(**{**action.__dict__, "targets": ("nobody",)})
        assert not PORT.apply(game, stale).ok
    other = opponent(game, d.seat)
    theirs = game.state.zones[f"hand_{other}"].objects[0]
    assert not PORT.apply(game, type(disabled[0])(f"play:{theirs}", "", "play_card", source=theirs)).ok
    assert digest(game) == before and game.state.zones[f"hand_{d.seat}"].objects == hand


def test_disabled_actions_give_the_rules_reason():
    game = played(11, "Mage", "Warrior", 2)
    d = PORT.decision(game)
    player = game.state.players[d.seat]
    player.mana_crystals_available = 0
    actions = PORT.legal(game, d)
    hand = game.state.zones[f"hand_{d.seat}"].objects
    costly = [a for a in actions if a.kind == "play_card" and a.disabled_reason]
    assert {a.source for a in costly} == {oid for oid in hand if game.state.objects[oid].name != "The Coin"}
    assert all(a.disabled_reason.startswith("Needs ") for a in costly)
    assert [a.disabled_reason for a in actions if a.kind == "hero_power"] == ["Needs 2 mana"]


def test_end_turn_gives_the_next_seats_main_with_its_mana_and_draw_done():
    game = played(11, "Mage", "Warrior", 6)
    d = PORT.decision(game)
    other = opponent(game, d.seat)
    player = game.state.players[other]
    hand, library = len(game.state.zones[f"hand_{other}"].objects), len(game.state.zones[f"library_{other}"].objects)
    crystals = player.mana_crystals
    end = next(a for a in enabled(game) if a.kind == "end_turn")
    result = PORT.apply(game, end)
    assert result.ok
    assert PORT.decision(game) == Decision(other, "main")
    assert player.mana_crystals == min(10, crystals + 1) and player.mana_crystals_available == player.mana_crystals
    assert len(game.state.zones[f"library_{other}"].objects) == library - 1
    assert len(game.state.zones[f"hand_{other}"].objects) == min(10, hand + 1)
    assert result.events[:2] == ("PHASE_END", "TURN_END") and "TURN_START" in result.events and "DRAW" in result.events


def test_frierenrift_attunes_through_apply():
    game = played(11, "Frierenrift Frieren", "Frierenrift Macht", 1)
    d = PORT.decision(game)
    player = game.state.players[d.seat]
    attunes = [a for a in enabled(game) if a.kind == "attune_card"]
    assert attunes, [a.id for a in enabled(game)]
    crystals = player.mana_crystals
    result = PORT.apply(game, attunes[0])
    assert result.ok and result.events == ("ZONE_CHANGE",)
    assert game.state.objects[attunes[0].source].zone == ZoneType.EXILE
    assert player.mana_crystals == crystals + 1 and player.attunements_this_turn == 1
    assert not [a for a in enabled(game) if a.kind == "attune_card"]


def test_run_sync_raises_when_a_coroutine_suspends():
    import asyncio

    async def waits():
        await asyncio.sleep(0)

    with pytest.raises(PortError):
        run_sync(waits())
    assert run_sync(_done()) == 3


async def _done():
    return 3


def test_swipe_is_listed_at_every_enemy_character():
    game = played(5, "Druid", "Mage", 6)
    d = PORT.decision(game)
    from src.cards.hearthstone.druid import SWIPE
    swipe = game.create_object("Swipe", d.seat, ZoneType.HAND, characteristics=copy.deepcopy(SWIPE.characteristics),
                               card_def=SWIPE)
    game.state.players[d.seat].mana_crystals_available = 10
    other = opponent(game, d.seat)
    enemies = {m for m in game.state.zones["battlefield"].objects
               if game.state.objects[m].controller == other
               and CardType.MINION in game.state.objects[m].characteristics.types
               and not game.state.objects[m].state.stealth} | {game.state.players[other].hero_id}
    listed = {a.targets for a in enabled(game) if a.source == swipe.id}
    assert listed == {(t,) for t in enemies}


def _view_after(game, seat, change):
    copy_ = fork(game)
    change(copy_)
    return PORT.view(copy_, seat)


def test_the_view_holds_no_hidden_card():
    game = played(11, "Mage", "Warrior", 8)
    seat = PORT.decision(game).seat
    other = opponent(game, seat)
    before = PORT.view(game, seat)

    def swap_hand_and_library(g):
        hand, library = g.state.zones[f"hand_{other}"].objects, g.state.zones[f"library_{other}"].objects
        hand[0], library[0] = library[0], hand[0]
        g.state.objects[hand[0]].zone, g.state.objects[library[0]].zone = ZoneType.HAND, ZoneType.LIBRARY

    def shuffle_libraries(g):
        for pid in g.state.players:
            random.Random(3).shuffle(g.state.zones[f"library_{pid}"].objects)

    def rename_a_secret(g):
        from src.cards.hearthstone.mage import COUNTERSPELL, MIRROR_ENTITY
        for card in (COUNTERSPELL, MIRROR_ENTITY):
            g.create_object(card.name, other, ZoneType.BATTLEFIELD,
                            characteristics=copy.deepcopy(card.characteristics), card_def=card)

    def other_secrets(g):
        from src.cards.hearthstone.mage import ICE_BLOCK, VAPORIZE
        for card in (ICE_BLOCK, VAPORIZE):
            g.create_object(card.name, other, ZoneType.BATTLEFIELD,
                            characteristics=copy.deepcopy(card.characteristics), card_def=card)

    assert _view_after(game, seat, swap_hand_and_library) == before
    assert _view_after(game, seat, shuffle_libraries) == before
    assert _view_after(game, seat, rename_a_secret) == _view_after(game, seat, other_secrets)
    assert _view_after(game, seat, rename_a_secret) != before
    hand_names = {game.state.objects[o].name for o in game.state.zones[f"hand_{seat}"].objects}
    assert set(before.data["players"][list(game.state.players).index(seat)]["hand"]) == hand_names


def test_outcome_names_a_hero_at_0_and_fatigue():
    game = played(11, "Mage", "Warrior", 4)
    assert PORT.outcome(game) is None
    d = PORT.decision(game)
    other = opponent(game, d.seat)
    killed = fork(game)
    from src.engine.types import Event, EventType
    killed.emit(Event(type=EventType.DAMAGE, payload={"target": killed.state.players[other].hero_id, "amount": 99},
                      source=killed.state.players[d.seat].hero_id))
    killed.turn_manager.check_state_based_actions()
    assert PORT.outcome(killed).winner == d.seat and PORT.outcome(killed).cause == "hero at 0"
    assert PORT.decision(killed) is None

    tired = fork(game)
    tired.state.zones[f"library_{other}"].objects.clear()
    tired.state.players[other].life = 1
    tired.state.players[other].armor = 0
    PORT.apply(tired, next(a for a in enabled(tired) if a.kind == "end_turn"))
    assert PORT.outcome(tired).winner == d.seat and PORT.outcome(tired).cause == "fatigue"


def test_known_lists_are_the_served_lists_of_the_heroes():
    game = deal(3, "Rogue", "Shaman")
    lists = PORT.known_lists(game)
    seats = list(game.state.players)
    assert lists[seats[0]] == sorted(c.name for c in served()["Rogue"].cards)
    assert lists[seats[1]] == sorted(c.name for c in served()["Shaman"].cards)


def test_the_pairings_are_the_served_ones():
    assert len(pairings()) == 39
    assert all(served()[a].variant == served()[b].variant and a != b for a, b in pairings())
