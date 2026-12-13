"""MTG bot regressions from Draft-door wave 1 (unit MTG-1).

Fixed: a graveyard activation (unearth, embalm, eternalize) offered without a
``mana_cost`` crashed ``AIEngine.get_action``. The scorer called
``self._get_mana_value``, which ``AIEngine`` never defined.

Not fixed yet (strict xfail): the bot spends priority windows tapping lands for
mana it has nothing to spend on. Dropping land mana abilities from its
candidates is right only once the engine charges for what it offers. Today an
ability whose cost needs floating mana plus lands is offered, and then it
resolves without payment (``test_activation_needing_floating_mana_and_lands_is_paid``).
The bot's random land taps were what topped up the pool and ended that loop.
"""

import asyncio
import random

import pytest

from src.ai import AIEngine
from src.cards.interceptor_helpers import make_activated_ability
from src.engine import (
    ActionType,
    CardType,
    Characteristics,
    Game,
    LegalAction,
    ManaType,
    Phase,
    PlayerAction,
    ZoneType,
    make_creature,
    make_land,
)

MOUNTAIN = make_land("Mountain", text="({T}: Add {R}.)", subtypes={"Mountain"}, supertypes={"Basic"})
FOREST = make_land("Forest", text="({T}: Add {G}.)", subtypes={"Forest"}, supertypes={"Basic"})
SWAMP = make_land("Swamp", text="({T}: Add {B}.)", subtypes={"Swamp"}, supertypes={"Basic"})
GRIZZLY = make_creature("Grizzly Bears", power=2, toughness=2, mana_cost="{1}{G}", colors=set())


def _idol_setup(obj, state):
    make_activated_ability(obj, cost="{4}", effect_fn=lambda o, st, targets: [], description="Do nothing.")
    return []


IDOL = make_land("Idle Idol", text="{4}: Do nothing.", setup_interceptors=_idol_setup)

LAND_TAPS_BLOCKED = (
    "Dropping land mana abilities from the bot's candidates waits on the engine "
    "charging for what it offers: see test_activation_needing_floating_mana_and_lands_is_paid."
)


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


@pytest.mark.xfail(strict=True, reason=LAND_TAPS_BLOCKED)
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


@pytest.mark.xfail(strict=True, reason=LAND_TAPS_BLOCKED)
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


@pytest.mark.xfail(
    strict=True,
    reason=(
        "engine: legality counts floating mana plus untapped lands, but ManaSystem.pay_cost "
        "pays from the pool alone or from lands alone, and pay_activation_cost ignores the "
        "failure, so the ability resolves for free"
    ),
)
def test_activation_needing_floating_mana_and_lands_is_paid():
    game, p1, _ = _main_phase_game()
    swamps = [_put(game, p1.id, SWAMP, ZoneType.BATTLEFIELD) for _ in range(2)]
    idol = _put(game, p1.id, IDOL, ZoneType.BATTLEFIELD)
    game.mana_system.produce_mana(p1.id, ManaType.COLORLESS, 2)
    legal = game.priority_system.get_legal_actions(p1.id)
    offered = [a for a in legal if a.source_id == idol.id and str(a.ability_id).startswith("activated:")]
    assert offered, "the {4} ability is offered with 2 floating mana and 2 untapped Swamps"

    asyncio.run(game.priority_system._execute_action(PlayerAction(
        type=ActionType.ACTIVATE_ABILITY,
        player_id=p1.id,
        source_id=idol.id,
        ability_id=offered[0].ability_id,
    )))

    assert all(s.state.tapped for s in swamps)
    assert game.mana_system.get_pool(p1.id).total() == 0
