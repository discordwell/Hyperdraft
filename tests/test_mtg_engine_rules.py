"""Engine rules the Magic cards rely on: deathtouch, lifelink, a blocker that
is gone, graveyard abilities after a death, tokens from every payload shape,
counter costs and cost parts the engine cannot read.

Each case runs through the engine's own path: ``CombatManager.run_combat``,
``Game.emit``, ``register_activated_ability`` and
``PrioritySystem.get_legal_actions``. Creatures carry keyword abilities, not
rules text.
"""
from src.engine import AttackDeclaration, BlockDeclaration, Game
from src.engine.types import CardType, Characteristics, Event, EventType, ZoneType


def _creature(game, owner_id, name, power, toughness, *keywords):
    obj = game.create_object(
        name=name,
        owner_id=owner_id,
        zone=ZoneType.BATTLEFIELD,
        characteristics=Characteristics(
            types={CardType.CREATURE},
            power=power,
            toughness=toughness,
            abilities=[{'keyword': k} for k in keywords],
        ),
    )
    obj.entered_zone_at = -1  # may attack this turn
    obj.state.summoning_sickness = False  # may pay {T} this turn
    return obj


def _game():
    game = Game()
    attacker_player = game.add_player("Attacker")
    defender = game.add_player("Defender")
    game.turn_manager.turn_state.active_player_id = attacker_player.id
    return game, attacker_player, defender


async def _fight(game, defender, attacker, blockers):
    """One combat: ``attacker`` attacks ``defender``, each of ``blockers`` blocks it."""
    game.set_attack_handler(lambda pid, legal: [AttackDeclaration(attacker.id, defender.id)])
    game.set_block_handler(
        lambda pid, attacks, legal: [BlockDeclaration(b.id, attacker.id) for b in blockers]
    )
    return await game.combat_manager.run_combat()


def _damage_to(events, target_id):
    return sum(
        e.payload['amount'] for e in events
        if e.type == EventType.DAMAGE and e.payload['target'] == target_id
    )


def _damage(game, source, target, amount):
    game.emit(Event(
        type=EventType.DAMAGE,
        payload={'target': target.id, 'amount': amount, 'source': source.id},
        source=source.id,
    ))


def _in_graveyard(game, obj):
    return obj.zone == ZoneType.GRAVEYARD and obj.id in game.state.zones[f"graveyard_{obj.owner}"].objects


def _life(game, player):
    return game.state.players[player.id].life


# --- Deathtouch ------------------------------------------------------------

async def test_deathtouch_attacker_kills_its_bigger_blocker():
    game, a, d = _game()
    attacker = _creature(game, a.id, "Viper", 1, 1, 'deathtouch')
    bear = _creature(game, d.id, "Bear", 3, 3)

    events = await _fight(game, d, attacker, [bear])

    assert _in_graveyard(game, bear)
    assert _damage_to(events, attacker.id) == 3


async def test_deathtouch_blocker_and_its_attacker_both_die():
    game, a, d = _game()
    attacker = _creature(game, a.id, "Brute", 4, 4)
    blocker = _creature(game, d.id, "Viper", 1, 1, 'deathtouch')

    await _fight(game, d, attacker, [blocker])

    assert _in_graveyard(game, attacker)
    assert _in_graveyard(game, blocker)


def test_deathtouch_damage_outside_combat_is_lethal():
    game, a, d = _game()
    viper = _creature(game, a.id, "Viper", 1, 1, 'deathtouch')
    giant = _creature(game, d.id, "Giant", 5, 5)

    _damage(game, viper, giant, 1)
    game.check_state_based_actions()

    assert _in_graveyard(game, giant)


def test_damage_without_deathtouch_is_not_lethal():
    game, a, d = _game()
    bear = _creature(game, a.id, "Bear", 1, 1)
    giant = _creature(game, d.id, "Giant", 5, 5)

    _damage(game, bear, giant, 1)
    game.check_state_based_actions()

    assert giant.zone == ZoneType.BATTLEFIELD
    assert giant.state.damage == 1
