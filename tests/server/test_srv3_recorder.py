"""The recorder plays as a person can.

It answered every choice with the first ``min_choices`` options, so a choice
whose own check refuses that answer was refused again and again (Winternight
Stories' discard 18 times in the Magic recording). And its Depths person sent
``DEPTHS_DEPLOY_VESSEL`` for every hand card, so every Mine, Action, Crew and
Weapon was refused ("Card is not a Vessel") and the recording covered Vessels
only. It now answers a choice with the first selection the choice's check
takes, and plays each Depths card as the client does (``DEPTHS_PLAY_CARD``).
"""

from __future__ import annotations

from types import SimpleNamespace

from src.cards.tarkir_dragonstorm import WINTERNIGHT_STORIES
from src.cards.test_cards import TEST_CARDS
from src.engine.game import Game
from src.engine.types import ZoneType
from src.server.models import CardData
from tests.server import snapshot_recorder as recorder


def _winternight_discard():
    """Winternight Stories resolving: a non-creature first in the hand, creatures later."""
    game = Game(mode="mtg")
    me = game.add_player("Me")
    game.add_player("Other")
    for name in ("Forest", "Lightning Bolt"):
        card = TEST_CARDS[name]
        game.create_object(name=name, owner_id=me.id, zone=ZoneType.HAND,
                           characteristics=card.characteristics, card_def=card)
    for _ in range(3):
        card = TEST_CARDS["Grizzly Bears"]
        game.create_object(name=card.name, owner_id=me.id, zone=ZoneType.LIBRARY,
                           characteristics=card.characteristics, card_def=card)
    game.create_object(name=WINTERNIGHT_STORIES.name, owner_id=me.id, zone=ZoneType.STACK,
                       characteristics=WINTERNIGHT_STORIES.characteristics, card_def=WINTERNIGHT_STORIES)
    WINTERNIGHT_STORIES.resolve([], game.state)
    choice = game.get_pending_choice_for_player(me.id)
    assert choice is not None and choice.choice_type == "discard"
    return game, choice


def test_a_discard_is_answered_with_a_set_the_card_takes():
    game, choice = _winternight_discard()
    first = [option["id"] for option in choice.options[: choice.min_choices]]
    assert game.state.objects[first[0]].name == "Forest"
    assert choice.validate_selection(first) == (False, "Discard two cards, or one creature card")

    answer = recorder._choice_answer(choice)

    assert choice.validate_selection(answer) == (True, "")
    assert [game.state.objects[oid].name for oid in answer] == ["Grizzly Bears"]


def test_a_choice_the_first_options_satisfy_is_answered_as_before():
    _, choice = _winternight_discard()
    choice.callback_data["validator"] = None
    assert recorder._choice_answer(choice) == [choice.options[0]["id"]]


def _card(card_id, controller, *, flagship=False, types=("DEPTHS_VESSEL",)):
    return CardData(id=card_id, name=card_id, mana_cost=None, types=list(types),
                    subtypes=["Flagship"] if flagship else ["Submarine"], power=None, toughness=None,
                    text="", tapped=False, counters={}, damage=0, controller=controller, owner=controller)


def test_the_depths_person_plays_every_card_as_the_client_does():
    me, them = "me", "them"
    hand = ["vessel", "mine", "action", "crew", "doctrine", "dud"]
    entries = {
        "vessel": {"play": "deploy", "default_band": "SURFACE", "target": None},
        "mine": {"play": "mine", "default_band": "DEEP", "target": None},
        "action": {"play": "cast", "target": {"side": "opp", "flagship": False, "count": 1}},
        "crew": {"play": "attach", "target": None},
        "doctrine": {"play": "cast", "target": None},
        "dud": {"play": None, "target": None},
    }
    battlefield = [
        _card("my-flagship", me, flagship=True), _card("my-sub", me),
        _card("their-flagship", them, flagship=True), _card("their-sub", them), _card("their-other", them),
        _card("their-mine", them, types=("DEPTHS_MINE",)),
    ]
    session = SimpleNamespace(game=SimpleNamespace(
        get_active_player=lambda: me,
        turn_manager=SimpleNamespace(turn_number=3),
        state=SimpleNamespace(game_mode="depths", zones={f"hand_{me}": SimpleNamespace(objects=hand)}),
    ))
    states = {"human": SimpleNamespace(mode_state={"depths_cards": entries}, battlefield=battlefield)}
    tried = recorder._Tried()

    sent = [recorder._depths_move(session, me, states, tried) for _ in range(6)]

    assert [(r.action_type, r.card_id, r.depth_band, r.targets) for r in sent] == [
        ("DEPTHS_PLAY_CARD", "vessel", None, []),
        ("DEPTHS_PLAY_CARD", "mine", None, []),
        ("DEPTHS_PLAY_CARD", "action", None, [["their-sub"]]),
        ("DEPTHS_PLAY_CARD", "crew", None, [["my-sub"]]),
        ("DEPTHS_PLAY_CARD", "doctrine", None, []),
        ("DEPTHS_END_TURN", None, None, []),
    ]


def test_the_depths_person_attaches_to_its_flagship_when_it_has_no_other_vessel():
    battlefield = [_card("their-sub", "them"), _card("my-flagship", "me", flagship=True)]
    request = recorder._depths_play("me", "crew", {"play": "attach"}, battlefield)
    assert request.targets == [["my-flagship"]]
