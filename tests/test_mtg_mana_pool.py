"""Unspent mana leaves every pool when a step or phase ends (CR 500.4).

Each test runs a real ``Game`` with real card definitions. The turn tests go
through ``TurnManager.run_turn``, with an action handler that plays like a
person: it taps every land it may in its first main phase and passes
otherwise.
"""
from src.cards import ALL_CARDS
from src.engine import ActionType, Event, EventType, Game, PlayerAction
from src.engine.mana import ManaType
from src.engine.turn import Phase, Step
from src.engine.types import ZoneType


def _game():
    game = Game()
    a, b = game.add_player("A"), game.add_player("B")
    game.turn_manager.set_turn_order([a.id, b.id])
    for player in (a, b):
        for _ in range(10):
            _card(game, player, "Island", ZoneType.LIBRARY)
    return game, a, b


def _card(game, player, name, zone):
    card_def = ALL_CARDS[name]
    obj = game.create_object(
        name=card_def.name, owner_id=player.id, zone=zone,
        characteristics=card_def.characteristics, card_def=card_def,
    )
    obj.entered_zone_at = -1  # on the battlefield since an earlier turn
    return obj


class _TapOutThenPass:
    """Taps every land ``tapper`` may in its own first main phase, then passes.

    ``seen`` records, at each priority ``tapper`` gets, the turn, step and
    what is in its pool.
    """

    def __init__(self, game, tapper):
        self.game, self.tapper = game, tapper
        self.seen = []

    async def __call__(self, player_id, legal_actions):
        turn = self.game.turn_manager.turn_state
        if player_id == self.tapper.id:
            pool = self.game.mana_system.get_pool(player_id)
            self.seen.append((turn.turn_number, turn.step, pool.total()))
            if turn.active_player_id == player_id and turn.phase == Phase.PRECOMBAT_MAIN:
                tap = next((la for la in legal_actions if (la.ability_id or "").startswith("mana:")), None)
                if tap is not None:
                    return PlayerAction(
                        type=ActionType.ACTIVATE_ABILITY, player_id=player_id,
                        source_id=tap.source_id, ability_id=tap.ability_id,
                    )
        return PlayerAction(type=ActionType.PASS, player_id=player_id)


async def test_mana_tapped_in_the_main_phase_is_gone_when_combat_begins():
    game, a, b = _game()
    for _ in range(5):
        _card(game, a, "Mountain", ZoneType.BATTLEFIELD)
    handler = _TapOutThenPass(game, a)
    game.set_human_action_handler(handler)

    await game.turn_manager.run_turn(a.id)

    main = [total for turn, step, total in handler.seen if step == Step.MAIN and turn == 1]
    combat = [total for turn, step, total in handler.seen if step == Step.BEGINNING_OF_COMBAT]
    assert max(main) == 5  # it did tap all five
    assert combat == [0]


async def test_mana_tapped_on_one_turn_is_gone_on_the_next():
    """The probe game's fault: banked mana cast Ugin ({7}) off two lands."""
    game, a, b = _game()
    mountains = [_card(game, a, "Mountain", ZoneType.BATTLEFIELD) for _ in range(5)]
    ugin = _card(game, a, "Ugin, Eye of the Storms", ZoneType.HAND)
    handler = _TapOutThenPass(game, a)
    game.set_human_action_handler(handler)

    await game.turn_manager.run_turn(a.id)
    assert all(m.state.tapped for m in mountains)
    for mountain in mountains:
        game.emit(Event(type=EventType.ZONE_CHANGE, payload={
            "object_id": mountain.id, "from_zone_type": ZoneType.BATTLEFIELD,
            "to_zone_type": ZoneType.GRAVEYARD,
        }))
    _card(game, a, "Island", ZoneType.BATTLEFIELD)
    _card(game, a, "Island", ZoneType.BATTLEFIELD)
    await game.turn_manager.run_turn(b.id)

    offered = []

    async def record_then_pass(player_id, legal_actions):
        turn = game.turn_manager.turn_state
        if player_id == a.id and turn.phase == Phase.PRECOMBAT_MAIN:
            offered.append(any(la.card_id == ugin.id for la in legal_actions))
            offered.append(game.mana_system.get_pool(a.id).total())
        return PlayerAction(type=ActionType.PASS, player_id=player_id)

    game.set_human_action_handler(record_then_pass)
    await game.turn_manager.run_turn(a.id)

    assert offered[:2] == [False, 0]


def test_every_players_pool_empties_at_a_step_change():
    game, a, b = _game()
    for player in (a, b):
        game.mana_system.produce_mana(player.id, ManaType.RED, 2)

    game.turn_manager._set_step(Step.BEGINNING_OF_COMBAT)

    assert game.mana_system.get_pool(a.id).total() == 0
    assert game.mana_system.get_pool(b.id).total() == 0


def test_every_players_pool_empties_at_a_phase_change():
    game, a, b = _game()
    for player in (a, b):
        game.mana_system.produce_mana(player.id, ManaType.GREEN, 1)

    game.turn_manager._set_phase(Phase.POSTCOMBAT_MAIN)

    assert game.mana_system.get_pool(a.id).total() == 0
    assert game.mana_system.get_pool(b.id).total() == 0
