"""Lifelink and deathtouch apply once, whatever card carries them.

The engine applies both keywords itself (``pipeline/handlers/damage.py``), and
``has_ability`` reads them from rules text. A card that also applies the
keyword with its own damage trigger applies it twice. Wave 2's merge met three:
FBM Eirdu, Carrier of Dawn and Duskmourn's Enduring Innocence gained 4 life
for 2 damage, and Jujutsu Kaisen's Reverse Technique Master did in combat.

Regression test for that class (it failed for those three cards, which are gone
since): every Magic card whose object has lifelink or deathtouch is put
on the battlefield and deals damage, combat and not.
"""

import pytest

from mtg_small_cards import CARDS
from src.engine.game import Game
from src.engine.queries import has_ability
from src.engine.types import CardType, Characteristics, Event, EventType, ZoneType


def _game_with(card):
    game = Game()
    you, opponent = game.add_player("You"), game.add_player("Opponent")
    obj = game.create_object(name=card.name, owner_id=you.id, zone=ZoneType.BATTLEFIELD,
                             characteristics=card.characteristics, card_def=card)
    return game, you, opponent, obj


def _creature(game, owner, power, toughness):
    return game.create_object(
        name=f"Vanilla {power}/{toughness}", owner_id=owner.id, zone=ZoneType.BATTLEFIELD,
        characteristics=Characteristics(types={CardType.CREATURE}, power=power, toughness=toughness))


def _deal(game, source, target_id, amount, combat):
    payload = {'source': source.id, 'target': target_id, 'amount': amount}
    if combat:
        payload['is_combat'] = True
    return game.emit(Event(type=EventType.DAMAGE, payload=payload, source=source.id))


# The events that take a permanent off the battlefield.
_REMOVALS = {EventType.OBJECT_DESTROYED, EventType.DESTROY, EventType.ZONE_CHANGE,
             EventType.EXILE, EventType.SACRIFICE}


def _cards_with(keyword):
    cards = []
    for card in CARDS.values():
        try:
            game, _, _, obj = _game_with(card)
        except Exception:
            continue  # a setup that cannot build is another test's finding
        if has_ability(obj, keyword, game.state):
            cards.append(card)
    return cards


@pytest.fixture(scope="module")
def lifelink_cards():
    return _cards_with('lifelink')


@pytest.fixture(scope="module")
def deathtouch_cards():
    return _cards_with('deathtouch')


def test_lifelink_gains_life_once_per_damage_event(lifelink_cards):
    assert lifelink_cards
    doubled = []
    for card in lifelink_cards:
        for combat in (False, True):
            for target in ('player', 'creature'):
                game, you, opponent, obj = _game_with(card)
                target_id = opponent.id if target == 'player' else _creature(game, opponent, 10, 10).id
                events = _deal(game, obj, target_id, 2, combat)
                gains = [e.payload.get('amount') for e in events
                         if e.type == EventType.LIFE_CHANGE
                         and e.payload.get('player') == you.id and e.payload.get('amount', 0) > 0]
                if len(gains) != 1:
                    doubled.append(f"{card.name} ({'combat' if combat else 'noncombat'} to {target}): gains {gains}")
    assert not doubled, "lifelink applied other than once:\n" + "\n".join(doubled)


def test_deathtouch_destroys_a_creature_once(deathtouch_cards):
    assert deathtouch_cards
    wrong = []
    for card in deathtouch_cards:
        for combat in (False, True):
            game, you, opponent, obj = _game_with(card)
            victim = _creature(game, opponent, 5, 5)
            events = _deal(game, obj, victim.id, 1, combat) + game.check_state_based_actions()
            removals = [e.type.name for e in events if e.type in _REMOVALS
                        and e.payload.get('object_id') == victim.id]
            if len(removals) != 1 or victim.zone == ZoneType.BATTLEFIELD:
                wrong.append(f"{card.name} ({'combat' if combat else 'noncombat'}): "
                             f"{removals}, ends in {victim.zone.name}")
    assert not wrong, "deathtouch applied other than once:\n" + "\n".join(wrong)
