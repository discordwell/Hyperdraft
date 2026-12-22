"""MTG bot and mana-payment regressions from Draft-door wave 1 (unit MTG-1).

- A graveyard activation (unearth, embalm, eternalize) offered without a
  ``mana_cost`` crashed ``AIEngine.get_action``: the scorer called
  ``self._get_mana_value``, which ``AIEngine`` never defined.
- The bot spent priority windows tapping lands for mana it had nothing to spend
  on. Land mana abilities are no longer bot actions; lands are tapped when a
  spell or ability is paid for.
- That needs auto-pay to charge whatever legality offers. Legality counted
  floating mana plus untapped lands, but ``ManaSystem.pay_cost`` paid from the
  pool alone or from lands alone, and its lands-only solver skips hybrid
  symbols, so such costs were paid with nothing. With the bot no longer
  topping up its pool, one free {4} ability looped 177 times in a turn.
- Legality also read a multi-colour land as its first colour only, so with
  land taps gone a spell needing the land's other colour was never offered.
- Auto-pay tapped lands only, so the bot still spent actions tapping mana
  creatures and rocks, and a mana ability legality offered from the hand was
  still a bot action.
- A {2/W} symbol was paid with nothing.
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
    ManaCost,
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
PLAINS = make_land("Plains", text="({T}: Add {W}.)", subtypes={"Plains"}, supertypes={"Basic"})
UB_DUAL = make_land("Murky Ford", text="{T}: Add {U} or {B}.")
ELF = make_creature("Llanowar Elves", power=1, toughness=1, mana_cost="{G}", colors=set(), text="{T}: Add {G}.")
GRIZZLY = make_creature("Grizzly Bears", power=2, toughness=2, mana_cost="{1}{G}", colors=set())
NIGHT_HERON = make_creature("Night Heron", power=2, toughness=2, mana_cost="{1}{B}", colors=set())


def _idol(cost):
    def setup(obj, state):
        make_activated_ability(obj, cost=cost, effect_fn=lambda o, st, targets: [], description="Do nothing.")
        return []

    return make_land(f"Idle Idol {cost}", text=f"{cost}: Do nothing.", setup_interceptors=setup)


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


def _execute(game, action):
    asyncio.run(game.priority_system._execute_action(action))


def _offered_ability(game, player_id, source):
    legal = game.priority_system.get_legal_actions(player_id)
    return [a for a in legal if a.source_id == source.id and str(a.ability_id).startswith("activated:")]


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


def test_activation_needing_floating_mana_and_lands_is_paid():
    game, p1, _ = _main_phase_game()
    swamps = [_put(game, p1.id, SWAMP, ZoneType.BATTLEFIELD) for _ in range(2)]
    idol = _put(game, p1.id, _idol("{4}"), ZoneType.BATTLEFIELD)
    game.mana_system.produce_mana(p1.id, ManaType.COLORLESS, 2)
    offered = _offered_ability(game, p1.id, idol)
    assert offered, "the {4} ability is offered with 2 floating mana and 2 untapped Swamps"

    _execute(game, PlayerAction(
        type=ActionType.ACTIVATE_ABILITY, player_id=p1.id, source_id=idol.id, ability_id=offered[0].ability_id,
    ))

    assert all(s.state.tapped for s in swamps)
    assert game.mana_system.get_pool(p1.id).total() == 0
    assert not _offered_ability(game, p1.id, idol)


def test_spell_needing_floating_mana_and_a_land_is_paid():
    game, p1, _ = _main_phase_game()
    swamp = _put(game, p1.id, SWAMP, ZoneType.BATTLEFIELD)
    bears = _put(game, p1.id, GRIZZLY, ZoneType.HAND)
    game.mana_system.produce_mana(p1.id, ManaType.GREEN, 1)
    legal = game.priority_system.get_legal_actions(p1.id)
    assert any(a.type == ActionType.CAST_SPELL and a.card_id == bears.id for a in legal)

    _execute(game, PlayerAction(type=ActionType.CAST_SPELL, player_id=p1.id, card_id=bears.id))

    assert bears.zone == ZoneType.STACK
    assert swamp.state.tapped
    assert game.mana_system.get_pool(p1.id).total() == 0


def test_hybrid_cost_is_paid_from_a_land():
    game, p1, _ = _main_phase_game()
    mountain = _put(game, p1.id, MOUNTAIN, ZoneType.BATTLEFIELD)
    idol = _put(game, p1.id, _idol("{R/G}"), ZoneType.BATTLEFIELD)
    offered = _offered_ability(game, p1.id, idol)
    assert offered

    _execute(game, PlayerAction(
        type=ActionType.ACTIVATE_ABILITY, player_id=p1.id, source_id=idol.id, ability_id=offered[0].ability_id,
    ))

    assert mountain.state.tapped
    assert not _offered_ability(game, p1.id, idol)


def test_spell_needing_a_multicolour_lands_second_colour_is_offered_and_paid():
    game, p1, _ = _main_phase_game()
    fords = [_put(game, p1.id, UB_DUAL, ZoneType.BATTLEFIELD) for _ in range(2)]
    heron = _put(game, p1.id, NIGHT_HERON, ZoneType.HAND)
    legal = game.priority_system.get_legal_actions(p1.id)
    assert any(a.type == ActionType.CAST_SPELL and a.card_id == heron.id for a in legal)

    _execute(game, PlayerAction(type=ActionType.CAST_SPELL, player_id=p1.id, card_id=heron.id))

    assert heron.zone == ZoneType.STACK
    assert all(f.state.tapped for f in fords)
    assert game.mana_system.get_pool(p1.id).total() == 0


def test_bot_casts_with_a_mana_creature_without_tapping_it_first():
    game, p1, _ = _main_phase_game()
    forest = _put(game, p1.id, FOREST, ZoneType.BATTLEFIELD)
    elf = _put(game, p1.id, ELF, ZoneType.BATTLEFIELD)
    bears = _put(game, p1.id, GRIZZLY, ZoneType.HAND)
    game.state.turn_start_timestamp = game.state.next_timestamp()
    legal = game.priority_system.get_legal_actions(p1.id)
    assert any(a.type == ActionType.CAST_SPELL and a.card_id == bears.id for a in legal)

    chosen = _choices(AIEngine(difficulty="medium"), p1.id, game, legal)
    assert not [a for a in chosen if a.type == ActionType.ACTIVATE_ABILITY]
    assert (ActionType.CAST_SPELL, bears.id) in {(a.type, a.card_id) for a in chosen}

    _execute(game, PlayerAction(type=ActionType.CAST_SPELL, player_id=p1.id, card_id=bears.id))

    assert bears.zone == ZoneType.STACK
    assert forest.state.tapped and elf.state.tapped
    assert game.mana_system.get_pool(p1.id).total() == 0


def test_summoning_sick_mana_creature_is_not_tapped_to_pay():
    game, p1, _ = _main_phase_game()
    _put(game, p1.id, FOREST, ZoneType.BATTLEFIELD)
    game.state.turn_start_timestamp = game.state.next_timestamp()
    elf = _put(game, p1.id, ELF, ZoneType.BATTLEFIELD)
    game.state.next_timestamp()

    assert not game.mana_system.can_cast(p1.id, ManaCost.parse("{1}{G}"))
    assert not game.mana_system.pay_cost(p1.id, ManaCost.parse("{1}{G}"))
    assert not elf.state.tapped


def test_bot_ignores_a_mana_ability_offered_from_the_hand():
    game, p1, _ = _main_phase_game()
    land_in_hand = _put(game, p1.id, FOREST, ZoneType.HAND)
    from_hand = LegalAction(
        type=ActionType.ACTIVATE_ABILITY,
        source_id=land_in_hand.id,
        ability_id="mana:0",
        description="Activate Forest: {T}: Add {G}.",
    )

    chosen = _choices(AIEngine(difficulty="medium"), p1.id, game, [LegalAction(type=ActionType.PASS), from_hand])

    assert [a.type for a in chosen] == [ActionType.PASS] * len(chosen)


def test_two_generic_hybrid_symbol_is_paid():
    twobrid = ManaCost.parse("{2/W}")
    game, p1, _ = _main_phase_game()
    assert not game.mana_system.can_cast(p1.id, twobrid)

    plains = _put(game, p1.id, PLAINS, ZoneType.BATTLEFIELD)
    assert game.mana_system.pay_cost(p1.id, twobrid)
    assert plains.state.tapped

    game, p1, _ = _main_phase_game()
    swamps = [_put(game, p1.id, SWAMP, ZoneType.BATTLEFIELD) for _ in range(2)]
    assert game.mana_system.pay_cost(p1.id, twobrid)
    assert all(s.state.tapped for s in swamps)


@pytest.mark.parametrize("text, auto_paid", [
    ("{T}: Add {G}.", True),
    ("Reach\n{T}: Add {R} or {G}.", True),
    ("When this creature enters, look at the top card of your library. {T}: Add one mana of any color.", True),
    ("{T}: Add {G}{G}{G}. Activate only if you control three or more untapped Elves.", False),
    ("{T}, Tap an untapped permanent you control: Add one mana of any color.", False),
    ("{T}: Add {G}. Spend this mana only to cast creature spells.", False),
    ("Nonbasic lands are Mountains. (They have \"{T}: Add {R}.\")", False),
])
def test_auto_pay_taps_a_creature_only_for_a_plain_one_mana_ability(text, auto_paid):
    game, p1, _ = _main_phase_game()
    _put(game, p1.id, FOREST, ZoneType.BATTLEFIELD)
    dork = _put(game, p1.id, make_creature("Dork", power=1, toughness=1, mana_cost="{G}", text=text), ZoneType.BATTLEFIELD)
    game.state.turn_start_timestamp = game.state.next_timestamp()

    assert game.mana_system.can_cast(p1.id, ManaCost.parse("{1}{G}")) is auto_paid
    assert game.mana_system.pay_cost(p1.id, ManaCost.parse("{1}{G}")) is auto_paid
    assert dork.state.tapped is auto_paid
