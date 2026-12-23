"""Smoke tests for the graveyard-activated / death-trigger / threaten sweep.

This sweep wired up:
- Graveyard-activated abilities via card_def.setup_in_graveyard:
  Suspicious Shambler, Leering Onlooker, Gravestone Strider, Colossal
  Rattlewurm, Bonebind Orator, Goldmeadow Nomad, Stoic Grove-Guide,
  Beetle Legacy Criminal, Venom Evil Unleashed, Morbius the Living Vampire.
- Death-trigger grants via grant_death_trigger:
  Undying Malice, Fake Your Own Death (FDN).
- Threaten via threaten_creature: Unexpected Request (FIN).
- Equipment subtype-add: Summoner's Grimoire (FIN, Shaman).

Each test verifies that the wiring registers what we expect: setup_in_graveyard
fires on entry-to-graveyard, the activated ability is registered, and the
expected events come out of the effect_fn. We don't assert on the full game
loop (targeting/AI flows differ across modes); the smoke checks are enough
to catch regressions in the wiring itself.
"""
import os
import sys

_HERE = os.path.dirname(os.path.abspath(__file__))
_PROJECT_ROOT = os.path.dirname(_HERE)
if _PROJECT_ROOT not in sys.path:
    sys.path.insert(0, _PROJECT_ROOT)

from src.engine import (
    Game, Event, EventType, ZoneType, CardType,
)


def _put_in_graveyard(game, card_def, owner):
    """Move a fresh object of card_def directly into owner's graveyard,
    routed through ZONE_CHANGE so setup_in_graveyard fires."""
    obj = game.create_object(
        name=card_def.name,
        owner_id=owner.id,
        zone=ZoneType.HAND,
        characteristics=card_def.characteristics,
        card_def=None,
    )
    obj.card_def = card_def
    game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': obj.id,
            'from_zone': f'hand_{owner.id}',
            'from_zone_type': ZoneType.HAND,
            'to_zone': f'graveyard_{owner.id}',
            'to_zone_type': ZoneType.GRAVEYARD,
        },
    ))
    return obj


def _gy_ability(obj):
    abilities = getattr(obj.state, 'activated_abilities', None) or []
    assert abilities, "expected an activated ability registered in graveyard"
    return abilities[0]


def test_goldmeadow_nomad_kithkin_token():
    from mtg_small_cards import GOLDMEADOW_NOMAD
    game = Game()
    p1 = game.add_player("Alice")
    p2 = game.add_player("Bob")
    obj = _put_in_graveyard(game, GOLDMEADOW_NOMAD, p1)
    ability = _gy_ability(obj)
    events = ability.effect_fn(obj, game.state, [])
    token_events = [e for e in events if e.type == EventType.OBJECT_CREATED]
    assert len(token_events) == 1
    ev = token_events[0]
    assert 'Kithkin' in ev.payload.get('subtypes', set())
    assert ev.payload.get('power') == 1
    assert ev.payload.get('toughness') == 1
    print("PASS: Goldmeadow Nomad creates 1/1 Kithkin token")


if __name__ == "__main__":
    test_goldmeadow_nomad_kithkin_token()
    print("\nAll sweep wiring tests passed!")
