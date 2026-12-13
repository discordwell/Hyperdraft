"""Magic engine rules the human seat relies on (MTG-5): one turn-start rule for
attackers, awaited combat handlers, costs that ask which permanent or card
pays them, loyalty counted once, and indestructible.

Each test runs the engine's own path (``CombatManager.run_combat``,
``PrioritySystem.get_legal_actions`` and ``_execute_action``, the
state-based-action check) on a bare MTG ``Game``.
"""
from src.engine import AttackDeclaration, BlockDeclaration, Game
from src.engine.types import CardType, Characteristics, ZoneType


# ---------------------------------------------------------------------------
# Harness
# ---------------------------------------------------------------------------


def _game():
    game = Game()
    a = game.add_player("A")
    b = game.add_player("B")
    game.turn_manager.turn_order = [a.id, b.id]
    game.turn_manager.turn_state.active_player_id = a.id
    game.state.turn_start_timestamp = game.state.next_timestamp()
    return game, a, b


def _creature(game, owner_id, name, power=2, toughness=2, *keywords, new=False, types=None):
    """A creature on the battlefield since before this turn, or (``new``)
    since after it began."""
    obj = game.create_object(
        name=name, owner_id=owner_id, zone=ZoneType.BATTLEFIELD,
        characteristics=Characteristics(
            types=set(types or {CardType.CREATURE}), power=power, toughness=toughness,
            abilities=[{"keyword": k} for k in keywords]),
    )
    obj.entered_zone_at = game.state.next_timestamp() if new else -1
    obj.state.summoning_sickness = new
    return obj


# ---------------------------------------------------------------------------
# One turn-start rule for attackers, and awaited combat handlers
# ---------------------------------------------------------------------------


async def test_a_creature_that_entered_this_turn_cannot_attack_and_one_with_haste_can():
    game, a, b = _game()
    old = _creature(game, a.id, "Old Bear")
    fresh = _creature(game, a.id, "Fresh Bear", new=True)
    hasty = _creature(game, a.id, "Hasty Bear", 2, 2, "haste", new=True)
    offered = []

    def attack_with_everything(pid, legal):
        offered.extend(legal)
        return [AttackDeclaration(cid, b.id) for cid in legal]
    game.set_attack_handler(attack_with_everything)
    game.set_block_handler(lambda pid, attacks, legal: [])
    await game.combat_manager.run_combat()
    assert sorted(offered) == sorted([old.id, hasty.id])
    assert sorted(d.attacker_id for d in game.combat_manager.combat_state.attackers) == sorted([old.id, hasty.id])
    assert fresh.state.attacking is False


async def test_an_async_attack_and_block_handler_is_awaited():
    """A person's declaration is a pending request, so the handler is async;
    its declarations are the ones combat uses."""
    game, a, b = _game()
    first = _creature(game, a.id, "First", 3, 3)
    second = _creature(game, a.id, "Second", 3, 3)
    wall = _creature(game, b.id, "Wall", 0, 4)

    async def attack(pid, legal):
        return [AttackDeclaration(first.id, b.id)]

    async def block(pid, attacks, legal):
        return [BlockDeclaration(wall.id, first.id)]
    game.set_attack_handler(attack)
    game.set_block_handler(block)
    await game.combat_manager.run_combat()
    state = game.combat_manager.combat_state
    assert [d.attacker_id for d in state.attackers] == [first.id]
    assert [(d.blocker_id, d.blocking_attacker_id) for d in state.blockers] == [(wall.id, first.id)]
    assert first.state.tapped and not second.state.tapped
    assert wall.state.damage == 3
