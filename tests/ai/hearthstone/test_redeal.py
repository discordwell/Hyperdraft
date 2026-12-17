"""Hearthstone's redeal (HS-9 step 4; PLAN §1.3): a world keeps nothing the seat cannot see.

- Over 50 redeals of a mid-game position neither library's top five nor the state RNG's next three draws match
  the true game's more often than chance.
- An opposing Secret slot's dealt name matches the true one no more often than chance, and a Secret dealt into
  play springs on its trigger in that world.
- Two true games the seat cannot tell apart (the opponent holds Fireball in one and Frostbolt in the other, the
  rest the same) deal the same world from one rng.
- A minion returned to the opponent's hand, and The Coin, stay in that hand in every world.
- The redeal's cost is printed (``-s``).
"""
from __future__ import annotations

import copy
import random
import statistics
from collections import Counter

import pytest

from src.ai.core.calibration import REFERENCE_CALIBRATION_MS, calibration, cpu_ms
from src.ai.core.fork import fork, fork_for_seat, state_digest
from src.ai.core.port import Decision
from src.ai.core.seeds import bot_rng, seed_for
from src.ai.hearthstone.port import PORT, opponent
from src.ai.hearthstone.registry import deal
from src.engine.types import CardType, Event, EventType, ZoneType
from tests.ai.hearthstone.test_port import enabled, played

REDEALS = 50


def digest(game):
    return state_digest(game, PORT.facts(game))


def top5(game, key):
    return game.state.zones[key].objects[:5]  # a library's top is its first id (DRAW takes index 0)


def _rng_draws(game):
    rng = copy.deepcopy(game.state._rng)
    return [rng.random() for _ in range(3)]


@pytest.fixture(scope="module")
def table():
    return played(13, "Mage", "Warrior", 8)


@pytest.mark.parametrize("seat_index", [0, 1])
def test_no_world_keeps_a_librarys_top_five_or_the_rng(table, seat_index):
    seat = list(table.state.players)[seat_index]
    libraries = [f"library_{pid}" for pid in table.state.players]
    true_top = {lib: top5(table, lib) for lib in libraries}
    true_draws = _rng_draws(table)
    plain = fork(table)
    assert {lib: top5(plain, lib) for lib in libraries} == true_top and _rng_draws(plain) == true_draws

    same_top = {lib: 0 for lib in libraries}
    same_draws = 0
    for i in range(REDEALS):
        world = fork_for_seat(table, seat, PORT, bot_rng(seed_for(13, "hs-redeal", i)))
        for lib in libraries:
            same_top[lib] += top5(world, lib) == true_top[lib]
        same_draws += _rng_draws(world) == true_draws
    assert max(same_top.values()) <= 2 and same_draws == 0, (same_top, same_draws)


def _put(game, card, owner, zone=ZoneType.BATTLEFIELD):
    obj = game.create_object(card.name, owner, zone, characteristics=copy.deepcopy(card.characteristics),
                             card_def=card)
    obj.state.summoning_sickness = False
    return obj


def _move(game, oid, key, zone_type):
    """Move ``oid`` to the end of zone ``key`` with no event, as a position is set up."""
    state = game.state
    for zone in state.zones.values():
        if oid in zone.objects:
            zone.objects.remove(oid)
    state.zones[key].objects.append(oid)
    state.objects[oid].zone = zone_type


def _hunter_secret_position():
    """Warrior to act, a ready Chillwind Yeti on its board; the Hunter's Explosive Trap in play, its Freezing
    Trap in its library."""
    from src.cards.hearthstone.classic import CHILLWIND_YETI

    game = played(21, "Warrior", "Hunter", 6)
    seats = list(game.state.players)
    if PORT.decision(game).seat != seats[0]:
        PORT.apply(game, next(a for a in enabled(game) if a.kind == "end_turn"))
    seat, hunter = seats[0], seats[1]
    state = game.state
    for oid in list(state.zones["battlefield"].objects):
        if state.objects[oid].controller == hunter and CardType.HERO not in state.objects[oid].characteristics.types:
            _move(game, oid, f"graveyard_{hunter}", ZoneType.GRAVEYARD)
    traps = {}
    for key in (f"hand_{hunter}", f"library_{hunter}", f"graveyard_{hunter}"):
        for oid in state.zones[key].objects:
            if CardType.SECRET in state.objects[oid].characteristics.types:
                traps.setdefault(state.objects[oid].name, []).append(oid)
    _move(game, traps["Explosive Trap"][0], "battlefield", ZoneType.BATTLEFIELD)
    for oid in traps["Freezing Trap"]:
        _move(game, oid, f"library_{hunter}", ZoneType.LIBRARY)
    yeti = _put(game, CHILLWIND_YETI, seat)
    return game, seat, hunter, yeti


def _slot_names(game, hunter):
    state = game.state
    return [state.objects[o].name for o in state.zones["battlefield"].objects
            if state.objects[o].controller == hunter and CardType.SECRET in state.objects[o].characteristics.types]


def test_a_secret_slot_is_dealt_from_the_unseen_secrets():
    game, seat, hunter, _ = _hunter_secret_position()
    assert _slot_names(game, hunter) == ["Explosive Trap"]
    dealt = Counter()
    for i in range(REDEALS):
        world = fork_for_seat(game, seat, PORT, bot_rng(seed_for(13, "hs-secret", i)))
        names = _slot_names(world, hunter)
        assert len(names) == 1
        dealt[names[0]] += 1
        counts = {k: len(world.state.zones[k].objects) for k in game.state.zones}
        assert counts == {k: len(game.state.zones[k].objects) for k in game.state.zones}
    # Pooled: one Explosive Trap in play and the two Freezing Traps unseen; the slot takes a name, each about
    # half the time (the pool is shuffled and the first name dealt).
    assert set(dealt) == {"Explosive Trap", "Freezing Trap"}
    assert dealt["Explosive Trap"] <= REDEALS * 0.5 + 3 * (REDEALS * 0.25) ** 0.5, dealt


def test_a_secret_dealt_into_play_springs_on_its_trigger():
    game, seat, hunter, yeti = _hunter_secret_position()
    hero = game.state.players[hunter].hero_id
    seen = set()
    for i in range(20):
        world = fork_for_seat(game, seat, PORT, bot_rng(i))
        name = _slot_names(world, hunter)[0]
        hit = next(a for a in enabled(world) if a.kind == "attack" and a.source == yeti.id and a.targets == (hero,))
        assert hit.chance  # an opposing Secret is in play
        assert PORT.apply(world, hit).ok
        attacker = world.state.objects[yeti.id]
        if name == "Freezing Trap":  # the attacker goes back to its owner's hand
            assert attacker.zone == ZoneType.HAND
        else:  # Explosive Trap: 2 damage to every enemy, the attacker included
            assert attacker.zone == ZoneType.BATTLEFIELD and attacker.state.damage >= 2
        seen.add(name)
    assert seen == {"Explosive Trap", "Freezing Trap"}


def test_two_games_the_seat_cannot_tell_apart_deal_one_world():
    """The opponent holds Fireball in one game and Frostbolt in the other; the seat's own library is rotated."""
    from src.cards.hearthstone.mage import FIREBALL, FROSTBOLT

    a = played(13, "Mage", "Warrior", 6)
    mage, seat = list(a.state.players)  # seat 0 plays the Mage deck
    fireball = _put(a, FIREBALL, mage, ZoneType.HAND)
    frostbolt = _put(a, FROSTBOLT, mage, ZoneType.LIBRARY)
    b = fork(a)
    hand, library = b.state.zones[f"hand_{mage}"].objects, b.state.zones[f"library_{mage}"].objects
    i, j = hand.index(fireball.id), library.index(frostbolt.id)
    hand[i], library[j] = library[j], hand[i]
    b.state.objects[hand[i]].zone, b.state.objects[library[j]].zone = ZoneType.HAND, ZoneType.LIBRARY
    own = b.state.zones[f"library_{seat}"].objects
    own.append(own.pop(0))
    assert digest(b) != digest(a)
    assert PORT.view(a, seat) == PORT.view(b, seat)
    for s in range(5):
        assert digest(fork_for_seat(a, seat, PORT, bot_rng(s))) == digest(fork_for_seat(b, seat, PORT, bot_rng(s)))


def test_a_returned_minion_and_the_coin_stay_in_the_opponents_hand():
    from src.cards.hearthstone.classic import CHILLWIND_YETI

    game = deal(5, "Rogue", "Druid")
    PORT.start(game)
    first = PORT.decision(game).seat
    second = opponent(game, first)
    coin = next(o for o in game.state.zones[f"hand_{second}"].objects if game.state.objects[o].name == "The Coin")
    yeti = _put(game, CHILLWIND_YETI, second)
    game.emit(Event(type=EventType.RETURN_TO_HAND, payload={"object_id": yeti.id}, source=first))
    assert yeti.zone == ZoneType.HAND
    hand = game.state.zones[f"hand_{second}"].objects
    drawn = [o for o in hand if o not in (coin, yeti.id)]
    moved = 0
    for s in range(20):
        world = fork_for_seat(game, first, PORT, bot_rng(s))
        theirs = world.state.zones[f"hand_{second}"].objects
        assert theirs.index(coin) == hand.index(coin) and theirs.index(yeti.id) == hand.index(yeti.id)
        moved += [o for o in theirs if o not in (coin, yeti.id)] != drawn
    assert moved >= 15


def test_the_redeal_cost(table):
    seat = PORT.decision(table).seat
    samples = []
    for s in range(30):
        world = fork(table)
        cal = cpu_ms(calibration)
        samples.append(cpu_ms(lambda: PORT.redeal(world, seat, random.Random(s))) * REFERENCE_CALIBRATION_MS / cal)
    ordered = sorted(samples)
    print(f"\nredeal at turn {table.state.turn_number}: p50 {statistics.median(samples):.3f} ms, "
          f"p95 {ordered[int(0.95 * (len(ordered) - 1))]:.3f} ms of CPU on the reference machine")
    assert len(samples) == 30


def test_a_decision_is_the_active_seats_main(table):
    assert PORT.decision(table) == Decision(table.state.active_player, "main")
