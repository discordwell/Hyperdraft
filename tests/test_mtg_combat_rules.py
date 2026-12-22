"""MTG combat rules: trample damage assignment and menace block legality.

Each fight runs the engine's own combat phase (``CombatManager.run_combat``)
on a bare MTG ``Game``, with attack and block declarations fed through the
same handlers the server session sets.
"""
from src.engine import AttackDeclaration, BlockDeclaration, Game
from src.engine.types import CardType, Characteristics, EventType, ZoneType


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
    obj.entered_zone_at = -1  # not summoning sick
    return obj


def _game():
    game = Game()
    attacker_player = game.add_player("Attacker")
    defender = game.add_player("Defender")
    game.turn_manager.turn_state.active_player_id = attacker_player.id
    return game, attacker_player, defender


async def _fight(game, attacker_player, defender, attacker, blockers):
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


# --- Trample ---------------------------------------------------------------

async def test_trampler_blocked_by_a_1_1_deals_4_to_the_player():
    game, a, d = _game()
    trampler = _creature(game, a.id, "Trampler", 5, 5, 'trample')
    chump = _creature(game, d.id, "Chump", 1, 1)

    events = await _fight(game, a, d, trampler, [chump])

    assert _damage_to(events, chump.id) == 1
    assert _damage_to(events, d.id) == 4
    assert game.state.players[d.id].life == 16


async def test_deathtouch_trampler_needs_only_1_per_blocker():
    game, a, d = _game()
    trampler = _creature(game, a.id, "Trampler", 5, 5, 'trample', 'deathtouch')
    bear = _creature(game, d.id, "Bear", 3, 3)

    events = await _fight(game, a, d, trampler, [bear])

    assert _damage_to(events, bear.id) == 1
    assert game.state.players[d.id].life == 16


async def test_trample_counts_damage_already_marked_on_the_blocker():
    game, a, d = _game()
    trampler = _creature(game, a.id, "Trampler", 4, 4, 'trample')
    hurt = _creature(game, d.id, "Hurt", 3, 3)
    hurt.state.damage = 2

    events = await _fight(game, a, d, trampler, [hurt])

    assert _damage_to(events, hurt.id) == 1
    assert game.state.players[d.id].life == 17


async def test_trample_over_two_blockers_gives_each_lethal_then_the_player():
    game, a, d = _game()
    trampler = _creature(game, a.id, "Trampler", 6, 6, 'trample')
    first = _creature(game, d.id, "First", 2, 2)
    second = _creature(game, d.id, "Second", 1, 1)

    events = await _fight(game, a, d, trampler, [first, second])

    assert (_damage_to(events, first.id), _damage_to(events, second.id)) == (2, 1)
    assert game.state.players[d.id].life == 17


async def test_trampler_short_of_lethal_deals_nothing_to_the_player():
    game, a, d = _game()
    trampler = _creature(game, a.id, "Trampler", 3, 3, 'trample')
    wall = _creature(game, d.id, "Wall", 0, 5)

    events = await _fight(game, a, d, trampler, [wall])

    assert _damage_to(events, wall.id) == 3
    assert game.state.players[d.id].life == 20


async def test_double_strike_trampler_hits_the_player_in_full_once_its_blocker_is_gone():
    # First-strike step: 1 to the 1/1 (it dies), 4 to the player. Regular
    # step: no blocker left, so all 5 go to the player (CR 702.19e).
    game, a, d = _game()
    trampler = _creature(game, a.id, "Trampler", 5, 5, 'trample', 'double_strike')
    chump = _creature(game, d.id, "Chump", 1, 1)

    await _fight(game, a, d, trampler, [chump])

    assert chump.zone != ZoneType.BATTLEFIELD
    assert game.state.players[d.id].life == 11


async def test_attacker_without_trample_still_deals_nothing_past_its_blocker():
    game, a, d = _game()
    brute = _creature(game, a.id, "Brute", 5, 5)
    chump = _creature(game, d.id, "Chump", 1, 1)

    events = await _fight(game, a, d, brute, [chump])

    assert _damage_to(events, chump.id) == 5
    assert game.state.players[d.id].life == 20


# --- Menace ----------------------------------------------------------------

async def test_lone_blocker_on_a_menace_attacker_is_refused_with_a_reason():
    game, a, d = _game()
    menacer = _creature(game, a.id, "Menacer", 2, 2, 'menace')
    lone = _creature(game, d.id, "Lone", 1, 1)

    events = await _fight(game, a, d, menacer, [lone])

    assert not [e for e in events if e.type == EventType.BLOCK_DECLARED]
    assert not game.combat_manager.is_blocked(menacer.id)
    assert lone.state.blocking is False
    assert game.state.players[d.id].life == 18

    accepted, refused = game.combat_manager.check_blocks(
        d.id, [BlockDeclaration(lone.id, menacer.id)]
    )
    assert accepted == []
    assert [(decl.blocker_id, reason) for decl, reason in refused] == [
        (lone.id, "Menacer has menace: block it with two or more creatures")
    ]


async def test_two_blockers_on_a_menace_attacker_are_allowed():
    game, a, d = _game()
    menacer = _creature(game, a.id, "Menacer", 2, 2, 'menace')
    left = _creature(game, d.id, "Left", 1, 1)
    right = _creature(game, d.id, "Right", 1, 1)

    blocks = [BlockDeclaration(left.id, menacer.id), BlockDeclaration(right.id, menacer.id)]
    accepted, refused = game.combat_manager.check_blocks(d.id, blocks)
    assert (accepted, refused) == (blocks, [])

    events = await _fight(game, a, d, menacer, [left, right])

    assert len([e for e in events if e.type == EventType.BLOCK_DECLARED]) == 2
    assert game.combat_manager.get_blockers_of(menacer.id) == [left.id, right.id]
    assert game.state.players[d.id].life == 20


def test_menace_counts_only_the_blockers_that_may_block():
    # Two declared, but the ground creature can't block a flyer, which leaves
    # the flyer blocking a menace attacker alone: both are refused.
    game, a, d = _game()
    dragon = _creature(game, a.id, "Dragon", 4, 4, 'flying', 'menace')
    bird = _creature(game, d.id, "Bird", 1, 1, 'flying')
    bear = _creature(game, d.id, "Bear", 2, 2)

    accepted, refused = game.combat_manager.check_blocks(
        d.id, [BlockDeclaration(bird.id, dragon.id), BlockDeclaration(bear.id, dragon.id)]
    )

    assert accepted == []
    assert {decl.blocker_id: reason for decl, reason in refused} == {
        bear.id: "Dragon has flying: only a creature with flying or reach can block it",
        bird.id: "Dragon has menace: block it with two or more creatures",
    }
