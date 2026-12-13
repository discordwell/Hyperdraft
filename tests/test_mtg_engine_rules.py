"""Engine rules the Magic cards rely on: deathtouch, lifelink, a blocker that
is gone, graveyard abilities after a death, tokens from every payload shape,
counter costs and cost parts the engine cannot read.

Each case runs through the engine's own path: ``CombatManager.run_combat``,
``Game.emit``, ``register_activated_ability`` and
``PrioritySystem.get_legal_actions``. Creatures carry keyword abilities, not
rules text.
"""
import pytest

from src.cards import ALL_CARDS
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


# --- Lifelink --------------------------------------------------------------

async def test_unblocked_double_strike_lifelink_gains_each_time_it_deals_damage():
    game, a, d = _game()
    attacker = _creature(game, a.id, "Lifelinker", 5, 5, 'double_strike', 'lifelink')

    await _fight(game, d, attacker, [])

    assert (_life(game, a), _life(game, d)) == (30, 10)


async def test_lifelink_damage_to_a_blocker_gains_that_much():
    game, a, d = _game()
    attacker = _creature(game, a.id, "Lifelinker", 3, 3, 'lifelink')
    wall = _creature(game, d.id, "Wall", 0, 5)

    await _fight(game, d, attacker, [wall])

    assert wall.state.damage == 3
    assert (_life(game, a), _life(game, d)) == (23, 20)


def test_lifelink_damage_outside_combat_gains_that_much():
    game, a, d = _game()
    lifelinker = _creature(game, a.id, "Lifelinker", 2, 2, 'lifelink')
    giant = _creature(game, d.id, "Giant", 5, 5)

    _damage(game, lifelinker, giant, 2)

    assert _life(game, a) == 22


def test_damage_without_lifelink_gains_nothing():
    game, a, d = _game()
    bear = _creature(game, a.id, "Bear", 2, 2)

    game.emit(Event(
        type=EventType.DAMAGE,
        payload={'target': d.id, 'amount': 2, 'source': bear.id},
        source=bear.id,
    ))

    assert (_life(game, a), _life(game, d)) == (20, 18)


# --- A blocker that is gone --------------------------------------------------

async def test_double_striker_deals_nothing_once_its_blocker_is_gone():
    # First-strike step: 3 to the 2/2, which dies. Regular step: the attacker
    # is still blocked, has no blocker left and no trample, so it deals no
    # combat damage (CR 510.1c).
    game, a, d = _game()
    attacker = _creature(game, a.id, "Double", 3, 3, 'double_strike')
    blocker = _creature(game, d.id, "Bear", 2, 2)

    events = await _fight(game, d, attacker, [blocker])

    from_attacker = [
        (e.payload['target'], e.payload['amount']) for e in events
        if e.type == EventType.DAMAGE and e.payload['source'] == attacker.id
    ]
    assert from_attacker == [(blocker.id, 3)]
    assert _in_graveyard(game, blocker)
    assert _life(game, d) == 20


async def test_attacker_splits_damage_among_its_blockers_still_there():
    game, a, d = _game()
    attacker = _creature(game, a.id, "Double", 4, 4, 'double_strike')
    small = _creature(game, d.id, "Small", 1, 1)
    wall = _creature(game, d.id, "Wall", 0, 9)

    events = await _fight(game, d, attacker, [small, wall])

    # First strike: 2 and 2; the 1/1 dies. Regular step: all 4 to the wall.
    assert _damage_to(events, small.id) == 2
    assert _damage_to(events, wall.id) == 6
    assert _life(game, d) == 20


# --- Graveyard abilities after a death ----------------------------------------

def _skeleton_with_two_swamps(game, player):
    for _ in range(2):
        swamp = game.create_object(
            name="Swamp", owner_id=player.id, zone=ZoneType.BATTLEFIELD,
            characteristics=ALL_CARDS["Swamp"].characteristics, card_def=ALL_CARDS["Swamp"],
        )
        swamp.entered_zone_at = -1
    card = ALL_CARDS["Reassembling Skeleton"]
    return game.create_object(
        name=card.name, owner_id=player.id, zone=ZoneType.BATTLEFIELD,
        characteristics=card.characteristics, card_def=card,
    )


def _offered(game, player, obj):
    return [
        la.description for la in game.priority_system.get_legal_actions(player.id)
        if la.source_id == obj.id
    ]


RETURN_SKELETON = (
    "Activate Reassembling Skeleton: "
    "Return this card from your graveyard to the battlefield tapped"
)


@pytest.mark.parametrize("event_type", [EventType.OBJECT_DESTROYED, EventType.SACRIFICE])
def test_skeleton_that_dies_offers_its_graveyard_ability(event_type):
    game, a, _ = _game()
    skeleton = _skeleton_with_two_swamps(game, a)

    game.emit(Event(type=event_type, payload={'object_id': skeleton.id}, controller=a.id))

    assert _in_graveyard(game, skeleton)
    assert _offered(game, a, skeleton) == [RETURN_SKELETON]


def test_skeleton_killed_by_damage_offers_its_graveyard_ability():
    game, a, d = _game()
    skeleton = _skeleton_with_two_swamps(game, a)
    bear = _creature(game, d.id, "Bear", 2, 2)

    _damage(game, bear, skeleton, 2)
    game.check_state_based_actions()

    assert _in_graveyard(game, skeleton)
    assert _offered(game, a, skeleton) == [RETURN_SKELETON]
