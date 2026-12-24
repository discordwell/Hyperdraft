"""A card that has left the battlefield is a new object (CR 400.7): nothing that was laid on it there is on it in the hand, the
library, the graveyard or exile, nor when it is played again."""
import pytest

from mtg_small_cards import CARDS
from src.ai.mtg import registry
from src.ai.mtg.port import PORT
from src.cards.interceptor_helpers import becomes_creature
from src.engine import Event, EventType, Game
from src.engine.bending import earthbend
from src.engine.queries import get_colors, get_power, get_subtypes, get_types, has_ability, is_creature
from src.engine.turn import Phase, Step
from src.engine.types import ZoneType

AWAY = (ZoneType.HAND, ZoneType.LIBRARY, ZoneType.GRAVEYARD, ZoneType.EXILE)


def _game(*names):
    game = Game()
    a, _ = game.add_player("A"), game.add_player("B")
    turn = game.turn_manager.turn_state
    turn.active_player_id, turn.phase, turn.step = a.id, Phase.PRECOMBAT_MAIN, Step.MAIN
    game.state.active_player = a.id
    laid = [game.create_object(name=name, owner_id=a.id, zone=ZoneType.BATTLEFIELD, characteristics=CARDS[name].characteristics,
                               card_def=CARDS[name]) for name in names]
    return game, laid


def _moves(game, obj, to):
    game.emit(Event(type=EventType.ZONE_CHANGE, source=obj.id, payload={"object_id": obj.id, "from_zone_type": obj.zone, "to_zone_type": to}))


def _awake(game, land):
    earthbend(land, game.state, 2)
    if game.state.pending_choice is not None:
        game.submit_choice(game.state.pending_choice.id, land.owner, [land.id])
    assert (get_power(land, game.state), is_creature(land, game.state)) == (2, True)


@pytest.mark.parametrize("to", [ZoneType.HAND, ZoneType.LIBRARY])
def test_a_land_that_was_awake_comes_back_as_a_plain_one(to):
    """Reported 2026-12-24: it lay in the hand as "Forest 3/3" with haste, and played again it died of its toughness 0 and came
    back tapped: one Forest, two landfalls."""
    game, (forest,) = _game("Forest")
    _awake(game, forest)
    _moves(game, forest, to)
    assert not is_creature(forest, game.state) and not has_ability(forest, "haste", game.state)
    since = len(game.state.event_log)
    _moves(game, forest, ZoneType.BATTLEFIELD)
    game.check_state_based_actions()
    came = [e for e in game.state.event_log[since:] if e.payload.get("to_zone_type") == ZoneType.BATTLEFIELD]
    assert (len(came), forest.zone, forest.state.tapped, is_creature(forest, game.state)) == (1, ZoneType.BATTLEFIELD, False, False)
    # What brings it back when it dies was laid on it as well.
    _moves(game, forest, ZoneType.GRAVEYARD)
    assert forest.zone == ZoneType.GRAVEYARD


def test_a_land_that_is_awake_still_comes_back_when_it_dies():
    game, (forest,) = _game("Forest")
    _awake(game, forest)
    _moves(game, forest, ZoneType.GRAVEYARD)
    assert (forest.zone, forest.state.tapped, is_creature(forest, game.state)) == (ZoneType.BATTLEFIELD, True, False)


def test_a_land_that_wakes_twice_in_a_turn_sleeps_as_it_was():
    game, (reef,) = _game("Restless Reef")
    for _ in range(2):
        becomes_creature(reef, game.state, power=4, toughness=4, subtypes={"Shark"})
    import asyncio
    asyncio.run(game.turn_manager._do_cleanup_step())
    assert get_subtypes(reef, game.state) == set()


def test_an_enchantment_that_comes_again_begins_again():
    """Its open doors and its level are of the table it left."""
    game, (annex, talent) = _game("Unholy Annex", "Stormchaser's Talent")
    annex.state.unlocked_doors, talent.state.class_level = ["Ritual Chamber"], 3
    for card in (annex, talent):
        _moves(game, card, ZoneType.HAND)
        _moves(game, card, ZoneType.BATTLEFIELD)
    assert "Ritual Chamber" not in (getattr(annex.state, "unlocked_doors", None) or [])
    assert getattr(talent.state, "class_level", 1) == 1


def test_nothing_of_the_table_is_on_a_card_that_has_left_it():
    """Over played matches, every card off the battlefield reads as it is printed. How large it was stays with it for as long as
    something may ask (its counters), and is gone when it is played again."""
    left = 0
    decks = ("golgari_midrange_netdeck", "sc64_2026_02_02_7th_ub_netdeck", "azorius_simulacrum_netdeck",
             "sc32_2026_02_03_1st_mono_green_landfall_netdeck", "simic_ouroboroid_netdeck", "jeskai_control_netdeck")
    for seed, pair in enumerate(zip(decks, decks[1:] + decks[:1])):
        match = registry.build_match(seed, *pair, *[registry.BOTS["random"](seed, deck) for deck in pair])
        game, was_there = match.game, set()
        PORT.start(game)
        while (decision := PORT.decision(game)) is not None and game.state.turn_number < 30:
            was_there |= set(game.state.zones["battlefield"].objects)
            PORT.apply(game, match.bots[decision.seat].decide(game, decision, PORT))
            for card in map(game.state.objects.get, was_there):
                if card.zone in AWAY and not card.state.is_token:
                    left += 1
                    _is_as_printed(card, game.state)
                elif card.zone == ZoneType.STACK:
                    assert not card.state.counters and not getattr(card.state, "pt_modifiers", None), card.name
    assert left > 200


def _is_as_printed(card, state):
    printed = card.card_def.characteristics
    assert get_types(card, state) == printed.types, card.name
    assert get_subtypes(card, state) == printed.subtypes, card.name
    assert get_colors(card, state) == printed.colors, card.name
    assert [a.get("keyword") for a in card.characteristics.abilities] == [a.get("keyword") for a in printed.abilities], card.name
    assert not (card.state.tapped or card.state.attacking or card.state.blocking), card.name
    assert not getattr(card.state, "unlocked_doors", None) and getattr(card.state, "class_level", 1) == 1, card.name
    assert not [i for i in state.interceptors.values() if i.laid_on == card.id], card.name
