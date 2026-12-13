"""MTG bot regressions fixed in Draft-door wave 1 (unit MTG-1).

1. A graveyard activation (unearth, embalm, eternalize) offered without a
   ``mana_cost`` crashed ``AIEngine.get_action``: the scorer called
   ``self._get_mana_value``, which ``AIEngine`` never defined.
2. The bot spent priority windows tapping lands for mana it had nothing to
   spend on. Auto-pay taps lands when a spell is cast, so a land's mana ability
   is never an action for the bot.
"""

import random

from src.ai import AIEngine
from src.engine import (
    ActionType,
    CardType,
    Characteristics,
    Game,
    LegalAction,
    Phase,
    ZoneType,
    make_creature,
    make_land,
)

MOUNTAIN = make_land("Mountain", text="({T}: Add {R}.)", subtypes={"Mountain"}, supertypes={"Basic"})
FOREST = make_land("Forest", text="({T}: Add {G}.)", subtypes={"Forest"}, supertypes={"Basic"})
GRIZZLY = make_creature("Grizzly Bears", power=2, toughness=2, mana_cost="{1}{G}", colors=set())


def _main_phase_game():
    game = Game()
    p1 = game.add_player("Bot")
    p2 = game.add_player("Opponent")
    game.state.active_player = p1.id
    game.turn_manager.turn_state.active_player_id = p1.id
    game.turn_manager.turn_state.phase = Phase.PRECOMBAT_MAIN
    return game, p1, p2


def _put(game, owner, card_def, zone):
    obj = game.create_object(
        name=card_def.name,
        owner_id=owner,
        zone=zone,
        characteristics=card_def.characteristics,
        card_def=card_def,
    )
    obj.state.summoning_sickness = False
    return obj


def _choices(ai, player_id, game, legal, times=20, seed=1):
    saved = random.getstate()
    random.seed(seed)
    try:
        return [ai.get_action(player_id, game.state, legal) for _ in range(times)]
    finally:
        random.setstate(saved)


def test_graveyard_activation_without_mana_cost_is_scored():
    game, p1, _ = _main_phase_game()
    raider = game.create_object(
        name="Unearth Raider",
        owner_id=p1.id,
        zone=ZoneType.GRAVEYARD,
        characteristics=Characteristics(
            types={CardType.CREATURE}, power=3, toughness=3, mana_cost="{2}{R}"
        ),
    )
    unearth = LegalAction(
        type=ActionType.ACTIVATE_ABILITY,
        source_id=raider.id,
        ability_id="graveyard:unearth",
        description="Unearth Unearth Raider",
    )
    assert unearth.mana_cost is None

    action = AIEngine(difficulty="hard").get_action(
        p1.id, game.state, [LegalAction(type=ActionType.PASS), unearth]
    )

    assert action.type == ActionType.ACTIVATE_ABILITY
    assert action.source_id == raider.id


def test_bot_passes_when_only_land_mana_abilities_are_legal():
    game, p1, _ = _main_phase_game()
    _put(game, p1.id, MOUNTAIN, ZoneType.BATTLEFIELD)
    _put(game, p1.id, FOREST, ZoneType.BATTLEFIELD)
    legal = game.priority_system.get_legal_actions(p1.id)
    assert sorted(str(a.ability_id) for a in legal if a.type == ActionType.ACTIVATE_ABILITY) == [
        "mana:0",
        "mana:0",
    ]

    chosen = _choices(AIEngine(difficulty="medium"), p1.id, game, legal)

    assert [a.type for a in chosen] == [ActionType.PASS] * len(chosen)


def test_bot_casts_from_untapped_lands_without_tapping_them_first():
    game, p1, _ = _main_phase_game()
    _put(game, p1.id, FOREST, ZoneType.BATTLEFIELD)
    _put(game, p1.id, FOREST, ZoneType.BATTLEFIELD)
    bears = _put(game, p1.id, GRIZZLY, ZoneType.HAND)
    legal = game.priority_system.get_legal_actions(p1.id)
    assert any(a.type == ActionType.CAST_SPELL and a.card_id == bears.id for a in legal)

    chosen = _choices(AIEngine(difficulty="medium"), p1.id, game, legal)

    assert not [a for a in chosen if a.type == ActionType.ACTIVATE_ABILITY]
    assert (ActionType.CAST_SPELL, bears.id) in {(a.type, a.card_id) for a in chosen}
